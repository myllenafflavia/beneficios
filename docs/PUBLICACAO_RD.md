# Portal de Benefícios Digna: como publicar e configurar

Tudo roda na Landing Page do RD Station. Não há login, servidor nem banco de dados.

## O que o portal faz
- **Parceiros:** busca por nome ou categoria, filtros por estado, cidade, bairro, área e categoria, página do parceiro com mapa, telefone e Instagram.
- **Descontômetro:** simula a economia. Não gera registro.
- **Usar benefício (fluxo principal):** o cliente escolhe o parceiro, informa nome, CPF, e-mail e WhatsApp (lembrados no celular para as próximas vezes) e gera um código Digna (ex.: DG-4K7P) para mostrar ao atendente. O código vale até o fim do dia e mostra um relógio ao vivo. O uso é registrado no momento em que o código é gerado (tipo "Código gerado").
- **Já usei e não gerei o código:** formulário de registro posterior, com serviço e valores (tipo "Informado depois").

Os registros vão para:
  1. **RD Station**, como conversão `uso-beneficio-digna` no contato (com celular e consentimento de comunicação).
  2. **Planilha de usos** no Google Sheets, uma linha por uso (histórico completo).

## Publicar
1. No RD: Landing Pages > página em branco > bloco **HTML personalizado** na largura toda.
2. Colar todo o conteúdo de `portal/digna-portal.html` e publicar.

## Configurar o envio dos registros (topo do script do portal)
| Variável | Onde pegar |
|---|---|
| `RD_TOKEN_PUBLICO` | RD Station Marketing > Configurações > Integrações > Tokens: **token público** |
| `PLANILHA_USOS_URL` | Endereço do App da Web gerado ao instalar `scripts/planilha-usos.gs` |
| `PLANILHA_CHAVE` | A mesma `CHAVE` escrita no script da planilha |

Sem essas variáveis o portal fica em modo demonstração e guarda os registros só no navegador.

### Campos personalizados no RD
Crie em Configurações > Campos personalizados, com estes identificadores: `cf_cpf`, `cf_uso_parceiro`, `cf_uso_cidade`, `cf_uso_servico`, `cf_uso_data`, `cf_uso_desconto`, `cf_uso_valor_pago`, `cf_uso_economia`, `cf_uso_codigo`, `cf_uso_tipo`. Sem eles, a conversão chega só com nome, e-mail e WhatsApp. O contato guarda os dados do último uso; o histórico completo fica na planilha.

## Atualizar a base de parceiros pela planilha
1. Salvar a planilha atualizada (mesmas colunas, primeira aba).
2. Rodar `python3 scripts/atualizar_parceiros.py caminho/Site_Parceiros.xlsx`.
3. Mudar `BASE_VERSION` no portal para uma data nova.
4. Colar o novo `portal/digna-portal.html` no bloco do RD e publicar.

## Limitação conhecida
Sem servidor, a validação acontece só na página. Alguém com conhecimento técnico conseguiria enviar registros falsos direto para o RD ou para a planilha. Se isso acontecer, dá para voltar a usar um servidor.

## Logos dos parceiros
Adicione na planilha uma 12ª coluna chamada **Logo** com o endereço (URL) da imagem de cada parceiro. Parceiros com várias unidades herdam a logo da primeira linha que a tiver. Sem logo, o portal mostra as iniciais na cor do segmento. Para hospedar as imagens, pode-se usar a área de arquivos do próprio RD Station. Depois rode `scripts/atualizar_parceiros.py`, mude o `BASE_VERSION` e republique.

## Segmentos
A coluna Área é normalizada para Saúde, Comércio, Serviços e Pet (inclui o ajuste de "SAÙDE" com acento errado e "SERVIÇOS JURÍDICOS" em Serviços).
