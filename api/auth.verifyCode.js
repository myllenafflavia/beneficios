// POST {challenge, code} -> confere o código e devolve a sessão do cliente (cookie HttpOnly assinado).
const { sign, verify, hash, cors } = require('../lib/comum');

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  const { challenge, code } = req.body || {};
  const ch = verify(challenge);
  if (!ch || !/^\d{6}$/.test(String(code)) || hash(ch.email + ':' + code) !== ch.h) return res.status(401).json({ error: 'Código inválido ou expirado' });
  const session = { role: 'cliente', clientId: ch.rdId, email: ch.email, name: ch.name };
  const token = sign(Object.assign({}, session, { exp: Date.now() + 7 * 24 * 3600 * 1000 }));
  res.setHeader('Set-Cookie', 'digna_sessao=' + token + '; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=604800');
  res.status(200).json({ session });
};
