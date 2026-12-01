// POST: registro de uso do benefício feito pelo cliente no portal (sem login).
// Grava em dois lugares:
//  1. RD Station Marketing, como conversão "uso-beneficio-digna" no contato (identificado pelo e-mail).
//  2. Planilha de usos (Google Sheets), uma linha por uso, se USOS_PLANILHA_URL estiver configurado.
const { rdAccessToken, cors, normEmail } = require('../lib/comum');

function cpfValido(c) {
  c = String(c || '').replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  for (let t = 9; t < 11; t++) {
    let s = 0; for (let i = 0; i < t; i++) s += Number(c[i]) * (t + 1 - i);
    if (((s * 10) % 11) % 10 !== Number(c[t])) return false;
  }
  return true;
}
const txt = (v, n) => String(v == null ? '' : v).trim().slice(0, n || 200);
const reais = (c) => (c == null || c === '' || isNaN(c) ? '' : (Number(c) / 100).toFixed(2).replace('.', ','));

function camposRD(u) {
  const base = {
    conversion_identifier: process.env.RD_CONVERSAO_USO || 'uso-beneficio-digna', email: u.email, name: u.name,
    mobile_phone: '+55' + u.whatsapp,
    // Base legal LGPD no RD: comunicação de marketing só com consentimento marcado pela pessoa.
    legal_bases: [{ category: 'communications', type: 'consent', status: u.aceiteComunicacao ? 'granted' : 'declined' }],
  };
  const campos = Object.assign({}, base, {
    cf_cpf: u.cpf, cf_uso_parceiro: u.parceiro, cf_uso_cidade: u.cidade, cf_uso_servico: u.item,
    cf_uso_data: u.data, cf_uso_desconto: u.desconto, cf_uso_valor_pago: u.valorPago, cf_uso_economia: u.economia,
  });
  return { campos, base };
}

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  const b = req.body || {};
  const p = b.partner || {};
  const u = {
    email: normEmail(b.email), name: txt(b.name, 100), whatsapp: String(b.whatsapp || '').replace(/\D/g, ''), aceiteComunicacao: b.aceiteComunicacao === true, cpf: String(b.cpf || '').replace(/\D/g, ''),
    parceiro: txt(p.name), cidade: [txt(p.city, 80), txt(p.uf, 2)].filter(Boolean).join('/'), bairro: txt(p.district, 80),
    endereco: txt(p.address), categoria: txt(p.category, 80), area: txt(p.area, 40), desconto: txt(p.discountText, 60),
    item: txt(b.item, 120), data: txt(b.date, 10), valorOriginal: reais(b.orig), valorPago: reais(b.paid), economia: reais(b.economy),
    id: txt(b.idem, 60), registradoEm: new Date().toISOString(),
  };
  if (!u.parceiro || !u.item || !/^\d{4}-\d{2}-\d{2}$/.test(u.data) || !u.name) return res.status(400).json({ error: 'Preencha parceiro, serviço, data e nome' });
  if (!cpfValido(u.cpf)) return res.status(400).json({ error: 'CPF inválido' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(u.email)) return res.status(400).json({ error: 'E-mail inválido' });
  if (!/^[1-9]{2}9?\d{8}$/.test(u.whatsapp)) return res.status(400).json({ error: 'WhatsApp inválido' });

  const resultado = { rd: false, planilha: false };
  try {
    const token = await rdAccessToken();
    const { campos, base } = camposRD(u);
    const post = (payload) => fetch('https://api.rd.services/platform/events?event_type=CONVERSION', {
      method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ event_type: 'CONVERSION', event_family: 'CDP', payload }),
    });
    let r = await post(campos);
    // Se algum campo personalizado ainda não existir no RD, registra ao menos a conversão.
    if (r.status === 400 || r.status === 422) { console.error('RD recusou campos:', await r.text()); r = await post(base); }
    resultado.rd = r.ok;
    if (!r.ok) console.error('RD falhou:', r.status, await r.text());
  } catch (e) { console.error('RD erro:', e.message); }

  if (process.env.USOS_PLANILHA_URL) {
    try {
      const r = await fetch(process.env.USOS_PLANILHA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ chave: process.env.USOS_PLANILHA_CHAVE || '' }, u)), redirect: 'follow' });
      resultado.planilha = r.ok;
    } catch (e) { console.error('Planilha erro:', e.message); }
  }

  if (!resultado.rd && !resultado.planilha) return res.status(502).json({ error: 'Não foi possível registrar agora. Tente novamente.' });
  res.status(200).json({ ok: true });
};
