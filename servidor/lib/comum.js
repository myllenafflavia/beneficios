// Funções compartilhadas do servidor de login do Portal Digna.
// Todas as credenciais vêm de variáveis de ambiente configuradas na hospedagem (nunca no código nem na página do RD).
const crypto = require('crypto');

const env = (k, d) => process.env[k] || d;
const SECRET = () => { const s = env('SESSION_SECRET'); if (!s) throw new Error('SESSION_SECRET não configurado'); return s; };
const b64 = (x) => Buffer.from(x).toString('base64url');
const sign = (obj) => { const body = b64(JSON.stringify(obj)); return body + '.' + crypto.createHmac('sha256', SECRET()).update(body).digest('base64url'); };
const verify = (tok) => {
  const [body, sig] = String(tok || '').split('.');
  if (!body || !sig) return null;
  const exp = crypto.createHmac('sha256', SECRET()).update(body).digest('base64url');
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return null;
  const obj = JSON.parse(Buffer.from(body, 'base64url').toString());
  return obj.exp && obj.exp > Date.now() ? obj : null;
};
const hash = (s) => crypto.createHmac('sha256', SECRET()).update(s).digest('hex');

// Token do RD Station Marketing. Usa refresh token (OAuth) e guarda o access token em memória até expirar.
let rdToken = null, rdExp = 0;
async function rdAccessToken() {
  if (env('RD_ACCESS_TOKEN')) return env('RD_ACCESS_TOKEN');
  if (rdToken && Date.now() < rdExp) return rdToken;
  const r = await fetch('https://api.rd.services/auth/token', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: env('RD_CLIENT_ID'), client_secret: env('RD_CLIENT_SECRET'), refresh_token: env('RD_REFRESH_TOKEN') }),
  });
  if (!r.ok) throw new Error('Falha ao autenticar no RD Station (' + r.status + ')');
  const j = await r.json();
  rdToken = j.access_token; rdExp = Date.now() + (j.expires_in - 300) * 1000;
  return rdToken;
}

// Busca o contato pelo e-mail e confere se tem a tag de cliente Digna.
async function rdClientePorEmail(email) {
  const r = await fetch('https://api.rd.services/platform/contacts/email:' + encodeURIComponent(email), {
    headers: { Authorization: 'Bearer ' + (await rdAccessToken()) },
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('Falha ao consultar o RD Station (' + r.status + ')');
  const c = await r.json();
  const tagOk = new RegExp(env('RD_TAG_CLIENTE', '^cliente[ _-]?digna'), 'i');
  const tags = (c.tags || []).map(String);
  if (!tags.some((t) => tagOk.test(t.trim()))) return null;
  return { id: c.uuid || email, email, name: c.name || email.split('@')[0] };
}

async function enviarCodigo(email, code) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env('RESEND_API_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('EMAIL_FROM'), to: email, subject: 'Seu código de acesso Digna',
      text: 'Seu código de acesso ao Portal de Benefícios Digna é ' + code + '. Ele vale por 10 minutos.',
    }),
  });
  if (!r.ok) throw new Error('Falha ao enviar o e-mail (' + r.status + ')');
}

function cors(req, res) {
  const origin = env('ALLOWED_ORIGIN', '');
  if (origin) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') { res.status(204).end(); return true; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Método não permitido' }); return true; }
  return false;
}
const maskEmail = (e) => { const [a, d] = e.split('@'); return a.slice(0, 2) + '***@' + d; };
const normEmail = (e) => String(e || '').trim().toLowerCase();

module.exports = { sign, verify, hash, rdClientePorEmail, enviarCodigo, cors, maskEmail, normEmail };
