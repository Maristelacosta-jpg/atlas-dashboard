# Atlas Analytics

Dashboard interativo de vendas com oito gráficos e dados fictícios de janeiro a dezembro de 2025.

## Prévia dos gráficos

![Prévia dos oito gráficos do Atlas Analytics](docs/previa.svg)

## Abrir o dashboard

[Abrir no GitHub Pages](https://maristelacosta-jpg.github.io/atlas-dashboard/).

O dashboard também abre diretamente em `index.html`. Para instalação e modo offline, use o site HTTPS ou um servidor em `localhost`.

## Recursos

- Indicadores de receita, pedidos, ticket médio e atingimento da meta
- Linha de receita e meta, gráfico de rosca, barras regionais e mensais
- Margens por categoria, participação dos canais, dispersão e mapa de calor
- Filtros por região e período, detalhes ao passar o ponteiro ou focar os pontos
- Tema claro e escuro, tabela mensal e exportação CSV dos dados filtrados

## Publicação

O fluxo `pages.yml` verifica os gráficos e o aplicativo e publica o site a cada alteração na branch `main`. A origem do Pages está configurada como **GitHub Actions**. A execução e o endereço publicado aparecem em [Actions](https://github.com/Maristelacosta-jpg/atlas-dashboard/actions).

## Estrutura

- `index.html` contém a estrutura da página
- `style.css` define o visual e a adaptação a telas menores
- `app.js` gera os dados demonstrativos e desenha os gráficos em SVG
- `test.js` verifica a renderização e os filtros com Node.js
- `docs/previa.svg` contém a prévia estática dos gráficos

## Verificação local

Com Node.js instalado, execute `node test.js` e `node test-pwa.js` nesta pasta.

Os dados são gerados de forma determinística em `app.js`. O período de 3 ou 6 meses corresponde aos meses finais da série de 2025. Para integrar dados reais, substitua a geração de `records` mantendo os campos m, region, cat, channel, orders, revenue, target e profit.

## Aplicativo instalável

O Atlas também funciona como aplicativo web instalável (PWA). Abra o site publicado em HTTPS e use **Instalar app**. No iPhone ou iPad, use **Compartilhar → Adicionar à Tela de Início** no Safari.

Após a primeira visita online e a ativação do service worker, os gráficos e dados demonstrativos ficam disponíveis offline. Cada publicação atualiza a versão do cache. Para testar os arquivos do aplicativo, execute `node test-pwa.js`.

Os arquivos `manifest.webmanifest`, `pwa.js`, `sw.js` e `icons/` definem a instalação e o funcionamento offline. Para testar offline localmente, sirva a pasta em `localhost`.

## Importar vendas

No painel, selecione **Importar CSV** e escolha o arquivo. São aceitas as colunas Data, Região, Categoria, Canal, Pedidos, Receita (R$), Meta (R$) e Lucro (R$). Use datas AAAA-MM-DD ou DD/MM/AAAA de um único ano, até 5 MB e 50.000 linhas. Pedidos, receita e meta devem ser positivos. O painel aceita até 8 regiões, 8 categorias e 5 canais.

A leitura ocorre no navegador. Ao recarregar a página, o exemplo demonstrativo volta a ser exibido. Use **Restaurar exemplo** na janela de importação para voltar antes disso. A exportação do painel gera um resumo mensal, com colunas diferentes das usadas na importação.

Para verificar o leitor CSV, execute `node test-csv.js`.
