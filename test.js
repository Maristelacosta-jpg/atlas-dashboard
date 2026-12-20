const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, { value: id === 'period' ? '12' : id === 'region' ? 'all' : '', innerHTML: '', style: {}, dataset: {}, addEventListener() {} });
  return elements.get(id);
}
const document = { getElementById: element, documentElement: { dataset: {} }, addEventListener() {} };
const context = { document, localStorage: { getItem() { return null; }, setItem() {} }, console };
vm.runInNewContext(fs.readFileSync('app.js', 'utf8'), context);
for (const id of ['trend','donut','regions','orders','margin','channels','scatter','heat']) assert.match(element(id).innerHTML, /<svg/);
assert.equal((element('rows').innerHTML.match(/<tr>/g) || []).length, 12);
element('period').value = '3';
element('region').value = 'Sul';
vm.runInNewContext('render()', context);
assert.equal((element('rows').innerHTML.match(/<tr>/g) || []).length, 3);
assert.match(element('regions').innerHTML, /Sul/);
element('reset').onclick();
assert.equal(element('region').value, 'all');
assert.equal(element('period').value, '12');
console.log('OK: oito gráficos, filtros e restauração.');

