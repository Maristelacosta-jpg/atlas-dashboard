# Atlas Analytics

Dashboard interativo de vendas com oito gráficos e dados fictícios de janeiro a dezembro de 2025.

## Prévia dos gráficos

![Prévia dos oito gráficos do Atlas Analytics](docs/previa.svg)

## Abrir o dashboard

[Abrir no GitHub Pages](https://maristelacosta-jpg.github.io/atlas-dashboard/) após a ativação do Pages.

Também é possível abrir `index.html` diretamente em um navegador moderno. Mantenha `style.css` e `app.js` na mesma pasta. Não é necessário instalar bibliotecas.

## Recursos

- Indicadores de receita, pedidos, ticket médio e atingimento da meta
- Linha de receita e meta, gráfico de rosca, barras regionais e mensais
- Margens por categoria, participação dos canais, dispersão e mapa de calor
- Filtros por região e período, detalhes ao passar o ponteiro ou focar os pontos
- Tema claro e escuro, tabela mensal e exportação CSV dos dados filtrados

## Publicação

Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**. O fluxo `pages.yml` verifica o JavaScript e os gráficos e publica o site a cada alteração na branch `main`. A execução e o endereço publicado aparecem em [Actions](https://github.com/Maristelacosta-jpg/atlas-dashboard/actions).

## Estrutura

- `index.html` contém a estrutura da página
- `style.css` define o visual e a adaptação a telas menores
- `app.js` gera os dados demonstrativos e desenha os gráficos em SVG
- `test.js` verifica a renderização e os filtros com Node.js
- `docs/previa.svg` contém a prévia estática dos gráficos

## Verificação local

Com Node.js instalado, execute `node test.js` nesta pasta.

Os dados são gerados de forma determinística em `app.js`. O período de 3 ou 6 meses corresponde aos meses finais da série de 2025. Para integrar dados reais, substitua a geração de `records` mantendo os campos m, region, cat, channel, orders, revenue, target e profit.

## Aplicativo instalável

O Atlas também funciona como aplicativo web instalável (PWA). Abra o site publicado em HTTPS e use **Instalar app**. No iPhone ou iPad, use **Compartilhar → Adicionar à Tela de Início** no Safari.

Após a primeira visita online e a ativação do service worker, os gráficos e dados demonstrativos ficam disponíveis offline. Cada publicação atualiza a versão do cache. Para testar os arquivos do aplicativo, execute `node test-pwa.js`.

Os arquivos `manifest.webmanifest`, `pwa.js`, `sw.js` e `icons/` definem a instalação e o funcionamento offline. Para testar offline localmente, sirva a pasta em `localhost`.
