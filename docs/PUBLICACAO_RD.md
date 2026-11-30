# Portal de Benefícios Digna: publicação no RD Station

## O que está pronto (prova de conceito)
Arquivo único: `portal/digna-portal.html`. Funciona sozinho em modo demonstração (dados salvos no navegador).

- Início, Parceiros (busca sem acento, filtros encadeados por Estado, Cidade, Bairro, Área e Categoria), página do parceiro (mapa, ligar, Instagram, WhatsApp só se confirmado)
- Descontômetro: calcula só com percentual definido; "Até X%" e "X% a Y%" pedem o percentual confirmado; desconto por serviço pede o serviço; sem percentual orienta a consultar o parceiro. Simulação nunca gera registro.
- Minha conta (CPF demo 000.000.001-91): economia confirmada, histórico com filtro de período, registrar utilização (entra como pendente)
- Área de Parcerias (`#/admin`, demo `parcerias@demo` / `demo`): indicadores, parceiros (editar, ativar/desativar, condições por serviço), importação (arquivo .xlsx/.csv ou colar direto da planilha, mapeamento de colunas, prévia com duplicidades, criar/atualizar/ignorar), utilizações (lançar, confirmar, cancelar com justificativa, exportar CSV), pendências, clientes

## Como publicar
1. No RD Station: Landing Pages > criar página em branco.
2. Adicionar um bloco **HTML personalizado** ocupando a largura toda.
3. Colar todo o conteúdo de `portal/digna-portal.html` e publicar.
4. Testar no celular: navegação, descontômetro, `#/admin`.

Para atualizar: substituir o conteúdo do bloco e publicar novamente.

## Para carregar a base real de parceiros
Em `#/admin/importar`, colar as linhas copiadas da planilha (com o cabeçalho) e seguir as etapas. No modo demonstração os dados ficam apenas no navegador de quem importou.

## O que depende de decisão ou credencial
- **Backend** (obrigatório para produção): os dados precisam ficar em servidor para todos verem a mesma base e para proteger dados pessoais. Toda a comunicação já passa por uma única função `api(acao, dados)`; basta preencher `API_BASE_URL` e implementar as mesmas ações no servidor (sugestão: Supabase ou Firebase, com regras de permissão no servidor).
- **Login do cliente**: hoje é só CPF (demo). Em produção, CPF + código enviado ao contato cadastrado.
- **Fonte de clientes, contratos e dependentes**: ainda não definida.
- **Significado da coluna "Destaque"**: a seção "Parceiros em destaque" está marcada como provisória.
- **Regra de visualização entre titular e dependentes**.

## Atualizar a base de parceiros pela planilha
1. Salvar a planilha atualizada (mesmas colunas, primeira aba).
2. Rodar `python3 scripts/atualizar_parceiros.py caminho/Site_Parceiros.xlsx`.
3. Mudar `BASE_VERSION` no portal (qualquer data nova) para os navegadores recarregarem a base.
4. Colar o novo conteúdo de `portal/digna-portal.html` no bloco do RD e publicar.
