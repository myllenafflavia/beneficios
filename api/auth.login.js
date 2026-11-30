// POST {email} -> confere no RD Station se o contato tem a tag de cliente Digna e abre a sessão (cookie HttpOnly assinado).
const { sign, rdClientePorEmail, cors, normEmail } = require('../lib/comum');

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  try {
    const email = normEmail(req.body && req.body.email);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Informe um e-mail válido' });
    const cliente = await rdClientePorEmail(email);
    if (!cliente) return res.status(404).json({ error: 'E-mail não encontrado como cliente Digna' });
    const session = { role: 'cliente', clientId: cliente.id, email, name: cliente.name };
    const token = sign(Object.assign({}, session, { exp: Date.now() + 7 * 24 * 3600 * 1000 }));
    res.setHeader('Set-Cookie', 'digna_sessao=' + token + '; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=604800');
    res.status(200).json({ session });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Não foi possível entrar agora. Tente novamente.' }); }
};
