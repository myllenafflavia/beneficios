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

## Registro de uso do benefício (sem login)
O cliente abre "Registrar uso" (ou "Usei este benefício" na página do parceiro) e informa parceiro, serviço ou produto, data, valores (opcionais), nome, CPF de quem usou, e-mail e WhatsApp, além do aceite opcional para receber comunicações (enviado ao RD como base legal de consentimento). A rota `/api/uso` grava em dois lugares:

1. **RD Station**: conversão `uso-beneficio-digna` no contato do e-mail. Para os detalhes aparecerem no contato, crie no RD (Configurações > Campos personalizados) os campos com estes identificadores: `cf_cpf`, `cf_uso_parceiro`, `cf_uso_cidade`, `cf_uso_servico`, `cf_uso_data`, `cf_uso_desconto`, `cf_uso_valor_pago`, `cf_uso_economia`. Sem eles, a conversão é registrada só com nome e e-mail. O contato guarda os dados do último uso; o histórico completo fica na planilha.
2. **Planilha de usos (Google Sheets)**: uma linha por uso, com todos os detalhes. Instalação em `scripts/planilha-usos.gs`. Variáveis na Vercel: `USOS_PLANILHA_URL` e `USOS_PLANILHA_CHAVE`.

O registro só falha para o cliente se nenhum dos dois destinos aceitar.
