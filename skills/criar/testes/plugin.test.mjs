import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const json = (p) => JSON.parse(readFileSync(join(RAIZ, p), 'utf8'));

test('manifesto válido', () => {
  const m = json('.claude-plugin/plugin.json');
  assert.equal(m.name, 'editar-post');
  assert.equal(m.version, '1.0.0');
  assert.equal(m.license, 'MIT');
});

test('marketplace aponta para o plugin', () => {
  const m = json('.claude-plugin/marketplace.json');
  assert.equal(m.name, 'click-post');
  assert.equal(m.plugins[0].name, 'editar-post');
  assert.equal(m.plugins[0].source, './');
});
