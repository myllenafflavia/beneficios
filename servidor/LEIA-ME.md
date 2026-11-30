# Servidor de login do Portal Digna

Login do cliente por e-mail, conferido no RD Station Marketing.

1. Cliente digita o e-mail no portal.
2. O servidor busca o contato no RD (`/platform/contacts/email:{email}`) e confere se ele tem a tag de cliente Digna.
3. Se tiver, envia um código de 6 dígitos para esse e-mail (validade de 10 minutos).
4. Cliente digita o código e entra. A sessão vale 7 dias.

Se o e-mail não for de cliente, a resposta é a mesma (para não revelar quem é cliente), mas nenhum código é enviado.

## Hospedagem (Vercel, plano gratuito)
Importar o repositório na Vercel com **Root Directory = `servidor`** e cadastrar as variáveis abaixo em Settings > Environment Variables.

| Variável | O que é |
|---|---|
| `RD_CLIENT_ID`, `RD_CLIENT_SECRET`, `RD_REFRESH_TOKEN` | Credenciais do app OAuth do RD Station Marketing |
| `RD_TAG_CLIENTE` | Opcional. Expressão da tag. Padrão: começa com "cliente digna" (aceita cliente-digna, cliente_digna, maiúsculas) |
| `SESSION_SECRET` | Texto aleatório longo, usado para assinar códigos e sessões |
| `RESEND_API_KEY`, `EMAIL_FROM` | Envio do e-mail com o código (Resend) |
| `ALLOWED_ORIGIN` | Endereço da LP no RD, ex.: `https://lp.digna.com.br` |

Depois, preencher `AUTH_URL` no topo do script do portal com o endereço gerado pela Vercel.

## Pendências antes de produção
- Limitar tentativas de código por e-mail (precisa de um armazenamento simples, ex.: Vercel KV).
- Histórico e utilizações ainda ficam no navegador até o banco de dados ser ligado.
