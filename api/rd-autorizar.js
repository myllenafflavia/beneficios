// Abra /api/rd-autorizar?chave=SUA_SETUP_KEY para autorizar o app no RD Station (feito uma única vez).
const { sign } = require('../lib/comum');
module.exports = (req, res) => {
  const k = process.env.SETUP_KEY;
  if (!k || req.query.chave !== k) return res.status(403).send('Chave de configuração inválida.');
  const redirect = 'https://' + req.headers.host + '/api/rd-callback';
  const state = sign({ p: 'rd', exp: Date.now() + 10 * 60 * 1000 });
  res.redirect(302, 'https://api.rd.services/auth/dialog?client_id=' + encodeURIComponent(process.env.RD_CLIENT_ID) +
    '&redirect_uri=' + encodeURIComponent(redirect) + '&state=' + encodeURIComponent(state));
};
