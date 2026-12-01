/**
 * Planilha de usos do Portal Digna (Google Sheets + Apps Script).
 * Cada uso registrado no portal vira uma linha nesta planilha.
 *
 * Como instalar:
 * 1. Crie uma planilha no Google Sheets chamada "Usos Portal Digna".
 * 2. Menu Extensões > Apps Script. Apague o que estiver lá e cole este arquivo inteiro.
 * 3. Troque CHAVE abaixo por uma senha sua (a mesma vai na Vercel como USOS_PLANILHA_CHAVE).
 * 4. Clique em Implantar > Nova implantação > Tipo: App da Web.
 *    Executar como: Eu. Quem pode acessar: Qualquer pessoa. Clique em Implantar e autorize.
 * 5. Copie a URL do App da Web e cadastre na Vercel como USOS_PLANILHA_URL. Faça um Redeploy.
 */
var CHAVE = 'TROQUE-POR-UMA-SENHA';
var COLUNAS = [
  ['registradoEm', 'Registrado em'], ['data', 'Data do uso'], ['tipo', 'Tipo'], ['codigo', 'Código'], ['parceiro', 'Parceiro'], ['cidade', 'Cidade/UF'],
  ['bairro', 'Bairro'], ['endereco', 'Endereço'], ['categoria', 'Categoria'], ['area', 'Área'],
  ['desconto', 'Desconto do parceiro'], ['item', 'Serviço ou produto'], ['valorOriginal', 'Valor sem desconto (R$)'],
  ['valorPago', 'Valor pago (R$)'], ['economia', 'Economia (R$)'], ['name', 'Nome'], ['cpf', 'CPF'],
  ['email', 'E-mail'], ['whatsapp', 'WhatsApp'], ['aceiteComunicacao', 'Aceita comunicações'], ['id', 'ID do registro'],
];

function doPost(e) {
  var d = JSON.parse(e.postData.contents);
  if (d.chave !== CHAVE) return ContentService.createTextOutput('negado');
  var aba = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (aba.getLastRow() === 0) aba.appendRow(COLUNAS.map(function (c) { return c[1]; }));
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    // Evita linha duplicada se o mesmo registro chegar duas vezes.
    var ids = aba.getLastRow() > 1 ? aba.getRange(2, COLUNAS.length, aba.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
    if (d.id && ids.indexOf(d.id) >= 0) return ContentService.createTextOutput('ok');
    aba.appendRow(COLUNAS.map(function (c) { return (c[0] === 'cpf' || c[0] === 'whatsapp') ? "'" + d[c[0]] : (d[c[0]] == null ? '' : d[c[0]]); }));
  } finally { lock.releaseLock(); }
  return ContentService.createTextOutput('ok');
}
