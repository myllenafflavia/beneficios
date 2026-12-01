# Portal de Benefícios Digna: publicar e configurar

Tudo roda em uma Landing Page do RD Station. Não há servidor, banco de dados nem login.

## O que o portal faz
- **Parceiros:** 718 parceiros da planilha, com busca, abas por segmento (Saúde, Comércio, Serviços, Pet), filtros por cidade, categoria e bairro, e página do parceiro com mapa, telefones e Instagram.
- **Simular:** mostra quanto o cliente economiza em uma compra.
- **Usar benefício:** o cliente escolhe o parceiro, informa nome, CPF, e-mail e WhatsApp (lembrados no celular) e gera um código Digna válido no dia, para mostrar ao atendente. O uso é registrado ao gerar o código.
- **Já usei e não gerei o código:** registro posterior, com serviço e valores.

## Publicar
1. No RD: Landing Pages, página em branco, bloco **HTML personalizado** na largura toda.
2. Colar todo o conteúdo de `portal/digna-portal.html` e publicar.

## Configurar o envio (topo do script)
| Variável | Onde pegar |
|---|---|
| `RD_TOKEN_PUBLICO` | RD Station Marketing, Configurações, Integrações, Tokens: **token público** (pode ficar na página; só cria conversões) |
| `PLANILHA_USOS_URL` | Endereço do App da Web gerado ao instalar `scripts/planilha-usos.gs` |
| `PLANILHA_CHAVE` | Opcional. Vazia por padrão (planilha sem senha) |

Enquanto o token e a planilha não forem preenchidos, o portal não gera código e avisa que o registro não está configurado (não finge que registrou).

### No RD, crie os campos personalizados
`cf_cpf`, `cf_uso_parceiro`, `cf_uso_cidade`, `cf_uso_servico`, `cf_uso_data`, `cf_uso_desconto`, `cf_uso_valor_pago`, `cf_uso_economia`, `cf_uso_codigo`, `cf_uso_tipo`. Sem eles, a conversão chega só com nome, e-mail e WhatsApp. O contato guarda os dados do último uso; o histórico completo fica na planilha.

## Atualizar a base de parceiros
1. Salvar a planilha atualizada (mesmas colunas, primeira aba; coluna 12 opcional **Logo** com o endereço da imagem).
2. Rodar `python3 scripts/atualizar_parceiros.py caminho/Site_Parceiros.xlsx`.
3. Colar o novo `portal/digna-portal.html` no bloco do RD e publicar.

## Limitação conhecida
Sem servidor, a validação acontece só na página: alguém com conhecimento técnico conseguiria enviar registros falsos direto para o RD ou para a planilha. O portal também não verifica se quem gera o código é cliente Digna.
