'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.scope, './');
for (const icon of manifest.icons) {
  const bytes = fs.readFileSync(icon.src);
  assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
  assert.equal(icon.sizes, bytes.readUInt32BE(16) + 'x' + bytes.readUInt32BE(20));
}
assert.ok(fs.existsSync('icons/apple-touch.png'));
const html = fs.readFileSync('index.html', 'utf8');
assert.ok(html.includes('manifest.webmanifest') && html.includes('pwa.js'));
for (const file of ['pwa.js', 'sw.js']) new vm.Script(fs.readFileSync(file, 'utf8'), { filename: file });
console.log('OK: manifesto, ícones e scripts do aplicativo.');
