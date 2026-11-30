# Servidor de login do Portal Digna

Login do cliente por e-mail, conferido no RD Station Marketing (sem código de verificação, por decisão da Digna).

1. Cliente digita o e-mail no portal.
2. O servidor busca o contato no RD (`/platform/contacts/email:{email}`) e confere se ele tem a tag de cliente Digna.
3. Se tiver, a sessão é aberta e vale 7 dias.

Atenção: sem código, quem souber o e-mail de um cliente consegue entrar como ele. Rever essa decisão antes de exibir dados pessoais ou histórico real.

## Hospedagem (Vercel, plano gratuito)
Importar o repositório na Vercel (sem alterar Root Directory) e cadastrar as variáveis abaixo em Settings > Environment Variables.

| Variável | O que é |
|---|---|
| `RD_CLIENT_ID`, `RD_CLIENT_SECRET`, `RD_REFRESH_TOKEN` | Credenciais do app OAuth do RD Station Marketing |
| `RD_TAG_CLIENTE` | Opcional. Expressão da tag. Padrão: começa com "cliente digna" (aceita cliente-digna, cliente_digna, maiúsculas) |
| `SESSION_SECRET` | Texto aleatório longo, usado para assinar as sessões |
| `SETUP_KEY` | Senha sua, usada só para abrir o link de autorização do RD |
| `ALLOWED_ORIGIN` | Endereço da LP no RD, ex.: `https://lp.digna.com.br` |

Depois, preencher `AUTH_URL` no topo do script do portal com o endereço gerado pela Vercel.

## Pendências antes de produção
- Histórico e utilizações ainda ficam no navegador até o banco de dados ser ligado.

## Autorizar o app no RD (uma vez)
1. Na App Store do RD, no app "Portal de Benefícios Digna", a URL de callback deve ser `https://SEU-PROJETO.vercel.app/api/rd-callback`.
2. Cadastre na Vercel `RD_CLIENT_ID`, `RD_CLIENT_SECRET`, `SESSION_SECRET` e `SETUP_KEY`, e faça um novo deploy.
3. Abra `https://SEU-PROJETO.vercel.app/api/rd-autorizar?chave=SUA_SETUP_KEY`, autorize no RD e copie o valor exibido.
4. Cadastre esse valor como `RD_REFRESH_TOKEN` na Vercel e faça um novo deploy.
