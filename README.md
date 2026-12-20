# Atlas Analytics

Dashboard interativo de vendas com oito visualizações e dados fictícios de janeiro a dezembro de 2025.

## Como abrir

Abra `index.html` em um navegador moderno. Os arquivos `style.css` e `app.js` devem permanecer na mesma pasta. Não é necessário instalar bibliotecas ou acessar a internet.

## Recursos

- Indicadores de receita, pedidos, ticket médio e atingimento da meta
- Linha de receita e meta, gráfico de rosca, barras regionais e mensais
- Margens por categoria, participação dos canais, dispersão e mapa de calor
- Filtros por região e período, detalhes ao passar o ponteiro ou focar os pontos
- Tema claro e escuro, tabela mensal e exportação CSV dos dados filtrados

## Estrutura

- `index.html` contém a estrutura da página
- `style.css` define o visual e a adaptação a telas menores
- `app.js` gera os dados demonstrativos e desenha os gráficos em SVG
- `test.js` verifica a renderização e os filtros com Node.js

## Verificação opcional

Com Node.js instalado, execute `node test.js` nesta pasta.

Os dados são gerados de forma determinística em `app.js`. O período de 3 ou 6 meses corresponde aos meses finais da série de 2025. Para integrar dados reais, substitua a geração de `records` mantendo os campos m, region, cat, channel, orders, revenue, target e profit.

