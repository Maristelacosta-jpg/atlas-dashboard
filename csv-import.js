'use strict';
function parseAtlasCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const first = text.split(/\r?\n/, 1)[0];
  const delimiter = first.includes(';') ? ';' : ',';
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"' && cell === '') quoted = true;
    else if (ch === delimiter) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); if (row.some(v => v.trim())) rows.push(row);
      row = []; cell = '';
      if (rows.length > 50001) throw new Error('O limite é de 50.000 registros.');
    } else cell += ch;
  }
  if (quoted) throw new Error('Há aspas não fechadas no CSV.');
  row.push(cell); if (row.some(v => v.trim())) rows.push(row);
  if (rows.length < 2) throw new Error('O CSV precisa de cabeçalho e pelo menos uma linha.');
  if (rows.length > 50001) throw new Error('O limite é de 50.000 registros.');
  const normalize = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(r\$\)/g, '').trim();
  const headers = rows[0].map(normalize);
  const fields = ['data','regiao','categoria','canal','pedidos','receita','meta','lucro'];
  const indexes = fields.map(field => headers.indexOf(field));
  if (indexes.some(i => i < 0)) throw new Error('Faltam colunas. Use Data, Região, Categoria, Canal, Pedidos, Receita, Meta e Lucro.');
  const number = (raw, line) => {
    let s = String(raw ?? '').trim().replace(/^R\$\s*/, '').replace(/\s/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    if (!/^-?\d+(\.\d+)?$/.test(s) || !Number.isFinite(Number(s))) throw new Error('Número inválido na linha ' + line + '.');
    return Number(s);
  };
  let year = null;
  const records = rows.slice(1).map((values, i) => {
    const line = i + 2;
    if (values.length !== headers.length) throw new Error('Quantidade de colunas inválida na linha ' + line + '.');
    const v = indexes.map(j => values[j].trim());
    let y, m, d, match;
    if ((match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v[0]))) [y,m,d] = match.slice(1).map(Number);
    else if ((match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v[0]))) [d,m,y] = match.slice(1).map(Number);
    else throw new Error('Data inválida na linha ' + line + '. Use AAAA-MM-DD ou DD/MM/AAAA.');
    const date = new Date(Date.UTC(y, m - 1, d));
    if (y < 1900 || y > 2100 || date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) throw new Error('Data inválida na linha ' + line + '.');
    if (year === null) year = y;
    if (year !== y) throw new Error('Importe um único ano por arquivo.');
    if (v.slice(1, 4).some(s => !/^[\p{L}\p{N} ._-]{1,24}$/u.test(s))) throw new Error('Região, categoria e canal devem ter até 24 letras, números, espaços ou sinais . _ - (linha ' + line + ').');
    const [orders, revenue, target, profit] = v.slice(4).map(s => number(s, line));
    if (!Number.isSafeInteger(orders) || orders <= 0 || revenue <= 0 || target <= 0) throw new Error('Pedidos, receita e meta devem ser positivos (linha ' + line + ').');
    return { m: m - 1, region: v[1], cat: v[2], channel: v[3], orders, revenue, target, profit };
  });
  const unique = key => [...new Set(records.map(r => r[key]))];
  const regions = unique('region'), cats = unique('cat'), channels = unique('channel');
  if (regions.length > 8 || cats.length > 8 || channels.length > 5) throw new Error('Use até 8 regiões, 8 categorias e 5 canais por arquivo.');
  return { year, records, regions, cats, channels };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { parseAtlasCsv };
if (typeof document !== 'undefined') {
  (() => {
    const demo = { year: dataYear, records: records.map(r => ({...r})), regions: [...regions], cats: [...cats], channels: [...channels] };
    const dialog = $('csv-dialog'), input = $('csv-file'), error = $('csv-error');
    const replace = (target, values) => { target.length = 0; for (const value of values) target.push(value); };
    function apply(data, label) {
      dataYear = data.year;
      replace(records, data.records); replace(regions, data.regions); replace(cats, data.cats); replace(channels, data.channels);
      const select = $('region');
      select.replaceChildren();
      for (const value of ['all', ...regions]) {
        const option = document.createElement('option');
        option.value = value; option.textContent = value === 'all' ? 'Todas as regiões' : value; select.appendChild(option);
      }
      $('period').value = '12';
      $('data-source').textContent = 'Fonte: ' + label;
      render();
    }
    $('import-open').addEventListener('click', () => { error.hidden = true; input.value = ''; dialog.showModal(); });
    $('csv-close').addEventListener('click', () => dialog.close());
    $('csv-restore').addEventListener('click', () => { apply(demo, 'dados demonstrativos'); dialog.close(); });
    input.addEventListener('change', async () => {
      const file = input.files[0]; if (!file) return;
      error.hidden = true;
      try {
        if (file.size > 5 * 1024 * 1024) throw new Error('O arquivo deve ter até 5 MB.');
        const data = parseAtlasCsv(await file.text());
        apply(data, file.name + ' (' + data.records.length + ' registros)');
        dialog.close();
      } catch (e) { error.textContent = e.message; error.hidden = false; input.value = ''; }
    });
  })();
}
