// O RD volta para cá depois da autorização. Mostra o refresh token UMA vez para ser copiado para a Vercel.
const { verify } = require('../lib/comum');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (!verify(req.query.state)) return res.status(403).send('<p>Autorização expirada ou inválida. Comece de novo pelo link /api/rd-autorizar.</p>');
  if (!req.query.code) return res.status(400).send('<p>O RD não enviou o código de autorização.</p>');
  const r = await fetch('https://api.rd.services/auth/token', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: process.env.RD_CLIENT_ID, client_secret: process.env.RD_CLIENT_SECRET, code: req.query.code }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.refresh_token) return res.status(502).send('<p>O RD recusou a troca do código (' + r.status + '). Confira Client ID, Client Secret e a URL de callback.</p>');
  res.send('<meta name="viewport" content="width=device-width,initial-scale=1"><div style="font-family:sans-serif;max-width:560px;margin:40px auto;padding:16px">' +
    '<h2>App autorizado</h2><p>Copie o valor abaixo e cadastre na Vercel como <b>RD_REFRESH_TOKEN</b>. Depois feche esta página. Não envie este valor por chat ou e-mail.</p>' +
    '<textarea readonly style="width:100%;height:90px;font-size:14px">' + esc(j.refresh_token) + '</textarea></div>');
};
