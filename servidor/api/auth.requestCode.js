// POST {email} -> confere no RD se é cliente Digna, envia código por e-mail e devolve um "desafio" assinado.
const crypto = require('crypto');
const { sign, hash, rdClientePorEmail, enviarCodigo, cors, maskEmail, normEmail } = require('../lib/comum');

module.exports = async (req, res) => {
  if (cors(req, res)) return;
  try {
    const email = normEmail(req.body && req.body.email);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Informe um e-mail válido' });
    const cliente = await rdClientePorEmail(email);
    // Mesma resposta genérica para não revelar quem é ou não é cliente.
    const generic = { challenge: null, sentTo: maskEmail(email) };
    if (!cliente) return res.status(200).json(generic);
    const code = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
    await enviarCodigo(email, code);
    const challenge = sign({ email, name: cliente.name, rdId: cliente.id, h: hash(email + ':' + code), exp: Date.now() + 10 * 60 * 1000 });
    res.status(200).json({ challenge, sentTo: maskEmail(email) });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Não foi possível enviar o código agora' }); }
};
