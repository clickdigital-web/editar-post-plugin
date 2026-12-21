import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { importarDep } from '../lib/dep.mjs';
import { criarTrabalhoTemp } from './ajudantes.mjs';

const FERR = join(dirname(fileURLToPath(import.meta.url)), '..', 'ferramentas');
const diag = (cwd, ...a) => spawnSync(process.execPath, [join(FERR, 'diagnostico.mjs'), ...a], { cwd, encoding: 'utf8' });

test('importarDep devolve null para pacote ausente', async () => {
  const t = criarTrabalhoTemp();
  assert.equal(await importarDep('pacote-que-nao-existe-xyz', t), null);
});

test('diagnostico --json traz as chaves esperadas e chave vazia é false', () => {
  const t = criarTrabalhoTemp();
  writeFileSync(join(t, '.env'), 'GEMINI_API_KEY=\n');
  const r = diag(t, '--json');
  const d = JSON.parse(r.stdout);
  for (const k of ['node', 'puppeteer', 'codex', 'chaves']) assert.ok(k in d, k);
  assert.equal(d.chaves.GEMINI_API_KEY, false);
});

test('diagnostico nunca mostra o valor de uma chave', () => {
  const t = criarTrabalhoTemp();
  writeFileSync(join(t, '.env'), 'GEMINI_API_KEY=segredo123\nOPENAI_API_KEY="outro456"\n');
  const r = diag(t);
  const j = diag(t, '--json');
  assert.ok(!(r.stdout + r.stderr + j.stdout).includes('segredo123'));
  assert.ok(!(r.stdout + j.stdout).includes('outro456'));
  assert.equal(JSON.parse(j.stdout).chaves.GEMINI_API_KEY, true);
});
