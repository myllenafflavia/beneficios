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

## Área do parceiro (confirmação com serviço e valores)
Segunda página, separada da dos clientes: `portal/area-parceiro.html`, para colar em **outra Landing Page** do RD.

1. O atendente entra com o **código de acesso do estabelecimento** (um por marca, lembrado no celular).
2. Digita o **código que aparece na tela do cliente** (ex.: DG-4K7P).
3. O script da planilha confere: o código existe, foi gerado **hoje**, é **daquele parceiro** e ainda não foi confirmado. A página mostra o nome do cliente e o desconto anunciado (o CPF nunca vai para essa tela).
4. O atendente informa serviço, valor sem desconto e valor pago. A economia e o percentual efetivo são calculados.
5. A confirmação entra na aba **Confirmações** da planilha, ligada ao código.

### Instalação
1. Atualize o script (`scripts/planilha-usos.gs`) no Apps Script e crie uma **nova versão** da implantação (o endereço continua o mesmo).
2. Gere os códigos de acesso: `python3 scripts/gerar_acessos.py acessos-parceiros.csv` (já gerado e enviado a você). Esse arquivo tem segredos: não o coloque no repositório.
3. Na planilha, crie a aba **Acessos** e importe o CSV (Arquivo, Importar, Inserir novas linhas). Só quem estiver nessa aba entra. Para desativar um parceiro, troque "sim" por "não" na coluna Ativo.
4. Cole `portal/area-parceiro.html` em uma LP separada e publique.
5. Entregue a cada parceiro do teste o link da LP e o código de acesso dele.

Parceiros com várias unidades compartilham um código por marca (ex.: Drogasil, Óticas Diniz).

### Limites
O código de acesso é compartilhado entre os atendentes de uma marca, então a planilha mostra qual parceiro confirmou, não qual atendente (o campo "Seu nome" é opcional e digitado por eles). Não há bloqueio automático por tentativas erradas: o código de acesso tem 6 caracteres sorteados entre 31 opções (cerca de 887 milhões de combinações).
