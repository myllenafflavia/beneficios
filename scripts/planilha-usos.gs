/**
 * Planilha de usos do Portal Digna (Google Sheets + Apps Script).
 *
 * Faz três coisas:
 *  1. Recebe cada código gerado no portal dos clientes e escreve uma linha na primeira aba (Usos).
 *  2. Valida, para a área do parceiro, se um código de cliente é válido (do parceiro certo, gerado hoje).
 *  3. Recebe a confirmação do parceiro (serviço e valores) na aba "Confirmações".
 *
 * Abas da planilha:
 *  - Primeira aba: Usos (criada sozinha com os títulos).
 *  - Confirmações: criada sozinha.
 *  - Acessos: códigos de acesso dos parceiros. Importe o arquivo acessos-parceiros.csv
 *    (colunas: Parceiro, Código de acesso, Ativo). Só quem estiver nessa aba consegue entrar.
 *
 * Como instalar ou atualizar:
 * 1. Planilha do Google > Extensões > Apps Script. Apague tudo e cole este arquivo inteiro. Salve.
 * 2. Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar.
 *    (Se for a primeira vez: Nova implantação > App da Web, executar como "Eu", acesso "Qualquer pessoa".)
 * 3. O endereço do App da Web continua o mesmo.
 */
var CHAVE = '';
var TZ = 'America/Recife';
var ABA_CONF = 'Confirmações';
var ABA_ACESSOS = 'Acessos';

var COLUNAS = [
  ['registradoEm', 'Registrado em'], ['data', 'Data do uso'], ['tipo', 'Tipo'], ['codigo', 'Código'], ['parceiro', 'Parceiro'], ['cidade', 'Cidade/UF'],
  ['bairro', 'Bairro'], ['endereco', 'Endereço'], ['categoria', 'Categoria'], ['area', 'Área'],
  ['desconto', 'Desconto do parceiro'], ['item', 'Serviço ou produto'], ['valorOriginal', 'Valor sem desconto (R$)'],
  ['valorPago', 'Valor pago (R$)'], ['economia', 'Economia (R$)'], ['name', 'Nome'], ['cpf', 'CPF'],
  ['email', 'E-mail'], ['whatsapp', 'WhatsApp'], ['aceiteComunicacao', 'Aceita comunicações'], ['id', 'ID do registro'],
];
var COL_CONF = ['Confirmado em', 'Código', 'Parceiro', 'Cliente', 'Serviço ou produto', 'Valor sem desconto (R$)',
  'Valor pago (R$)', 'Economia (R$)', 'Percentual efetivo (%)', 'Desconto anunciado', 'Atendente'];

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function txt(s, n) { s = String(s == null ? '' : s).trim(); return n ? s.slice(0, n) : s; }
function norm(s) { return txt(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' '); }
// "Prosangue Diagnóstico | unidade Catolé" e "Laboratórios Roseanne Dore - Torre" pertencem à mesma marca.
function marca(n) { return norm(n).split(' | ')[0].split(' - ')[0].trim(); }
function idx(k) { for (var i = 0; i < COLUNAS.length; i++) if (COLUNAS[i][0] === k) return i; return -1; }
function hoje() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
// O Google converte "2026-12-01" em data no fuso da planilha; lemos de volta no mesmo fuso.
function tzPlanilha() { return SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || TZ; }
function dataStr(v) { return v instanceof Date ? Utilities.formatDate(v, tzPlanilha(), 'yyyy-MM-dd') : txt(v).slice(0, 10); }
// Acha a aba pelo nome ignorando maiúsculas, acentos e espaços nas pontas; cria se não existir.
function aba(nome, cab) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), all = ss.getSheets();
  for (var i = 0; i < all.length; i++) if (norm(all[i].getName()) === norm(nome)) return all[i];
  var s = ss.insertSheet(nome); s.appendRow(cab); return s;
}
// A aba de usos é a primeira que não seja Acessos nem Confirmações.
function abaUsos() {
  var all = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  for (var i = 0; i < all.length; i++) { var n = norm(all[i].getName()); if (n !== norm(ABA_ACESSOS) && n !== norm(ABA_CONF)) return all[i]; }
  return all[0];
}
function linhas(s) { return s.getLastRow() > 1 ? s.getRange(2, 1, s.getLastRow() - 1, s.getLastColumn()).getValues() : []; }

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json({ ok: false, erro: 'Pedido inválido' }); }
  if (d.acao === 'entrar') return entrar(d);
  if (d.acao === 'validar') return validar(d);
  if (d.acao === 'confirmar') return confirmar(d);
  return registrar(d);
}

// ---------- 1. Registro vindo do portal dos clientes ----------
function registrar(d) {
  if (CHAVE && d.chave !== CHAVE) return ContentService.createTextOutput('negado');
  var s = abaUsos();
  if (s.getLastRow() === 0) s.appendRow(COLUNAS.map(function (c) { return c[1]; }));
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var ids = s.getLastRow() > 1 ? s.getRange(2, COLUNAS.length, s.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
    if (d.id && ids.indexOf(d.id) >= 0) return ContentService.createTextOutput('ok');
    s.appendRow(COLUNAS.map(function (c) { return (c[0] === 'cpf' || c[0] === 'whatsapp') ? "'" + d[c[0]] : (d[c[0]] == null ? '' : d[c[0]]); }));
  } finally { lock.releaseLock(); }
  return ContentService.createTextOutput('ok');
}

// ---------- 2. Área do parceiro ----------
function acesso(pin) {
  pin = txt(pin).toUpperCase();
  if (!pin) return null;
  var rows = linhas(aba(ABA_ACESSOS, ['Parceiro', 'Código de acesso', 'Ativo']));
  for (var i = 0; i < rows.length; i++) {
    if (txt(rows[i][1]).toUpperCase() === pin && norm(rows[i][2]) !== 'nao') return { nome: txt(rows[i][0]), marca: marca(rows[i][0]) };
  }
  return null;
}
function buscarUso(codigo) {
  var rows = linhas(abaUsos()), ic = idx('codigo'), achado = null;
  for (var i = 0; i < rows.length; i++) {
    if (txt(rows[i][ic]).toUpperCase() === codigo) {
      var r = rows[i];
      achado = { parceiro: txt(r[idx('parceiro')]), cidade: txt(r[idx('cidade')]), desconto: txt(r[idx('desconto')]),
        data: dataStr(r[idx('data')]), nome: txt(r[idx('name')]) };
    }
  }
  return achado;
}
function buscarConf(codigo) {
  var rows = linhas(aba(ABA_CONF, COL_CONF));
  for (var i = 0; i < rows.length; i++) if (txt(rows[i][1]).toUpperCase() === codigo) return rows[i];
  return null;
}
function verificar(d) {
  var ac = acesso(d.pin);
  if (!ac) return { erro: 'Código de acesso inválido', cod: 'pin' };
  var codigo = txt(d.codigo).toUpperCase();
  if (!/^DG-[A-Z0-9]{4}$/.test(codigo)) return { erro: 'Código do cliente inválido. Ele começa com DG-.', cod: 'formato' };
  var u = buscarUso(codigo);
  if (!u) return { erro: 'Código não encontrado. Peça ao cliente para gerar de novo.', cod: 'nao_encontrado' };
  if (marca(u.parceiro) !== ac.marca) return { erro: 'Este código foi gerado para outro parceiro.', cod: 'outro_parceiro' };
  if (u.data !== hoje()) return { erro: 'Este código é de outro dia. Peça ao cliente um código novo.', cod: 'outro_dia' };
  return { ac: ac, uso: u, codigo: codigo, conf: buscarConf(codigo) };
}
function entrar(d) {
  var ac = acesso(d.pin);
  return ac ? json({ ok: true, parceiro: ac.nome }) : json({ ok: false, erro: 'Código de acesso inválido', cod: 'pin' });
}
function validar(d) {
  var v = verificar(d);
  if (v.erro) return json({ ok: false, erro: v.erro, cod: v.cod });
  if (v.conf) return json({ ok: false, cod: 'ja_confirmado', erro: 'Este código já foi confirmado.', cliente: v.uso.nome });
  return json({ ok: true, cliente: v.uso.nome, desconto: v.uso.desconto, parceiro: v.uso.parceiro, cidade: v.uso.cidade });
}

// ---------- 3. Confirmação do parceiro ----------
function confirmar(d) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var v = verificar(d);
    if (v.erro) return json({ ok: false, erro: v.erro, cod: v.cod });
    if (v.conf) return json({ ok: false, cod: 'ja_confirmado', erro: 'Este código já foi confirmado.' });
    var servico = txt(d.servico, 120), orig = Number(d.valorOriginal), pago = Number(d.valorPago);
    if (!servico) return json({ ok: false, erro: 'Informe o serviço ou produto', cod: 'valores' });
    if (!isFinite(orig) || orig <= 0) return json({ ok: false, erro: 'Informe o valor sem desconto', cod: 'valores' });
    if (!isFinite(pago) || pago < 0) return json({ ok: false, erro: 'Informe o valor pago', cod: 'valores' });
    if (pago > orig) return json({ ok: false, erro: 'O valor pago não pode ser maior que o valor sem desconto', cod: 'valores' });
    var economia = Math.round((orig - pago) * 100) / 100, pct = Math.round((economia / orig) * 1000) / 10;
    aba(ABA_CONF, COL_CONF).appendRow([new Date(), v.codigo, v.uso.parceiro, v.uso.nome, servico, orig, pago, economia, pct, v.uso.desconto, txt(d.atendente, 60)]);
    return json({ ok: true, economia: economia, percentual: pct });
  } finally { lock.releaseLock(); }
}
