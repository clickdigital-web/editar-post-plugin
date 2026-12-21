import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { importarDep } from '../lib/dep.mjs';
import { criarTrabalhoTemp, rodar, MODELO } from './ajudantes.mjs';

const temNavegador = !!(await importarDep('puppeteer')) && !!(await importarDep('sharp'));

function trabalhoComFicha() {
  const t = criarTrabalhoTemp();
  mkdirSync(join(t, 'j2-scooters', 'marca'), { recursive: true });
  copyFileSync(join(MODELO, 'estilo-neutro.css'), join(t, 'j2-scooters', 'marca', 'estilo.css'));
  return t;
}

test('preparar-peca recusa marca sem ficha', () => {
  const t = criarTrabalhoTemp();
  mkdirSync(join(t, 'j2-scooters', 'marca'), { recursive: true });
  const r = rodar('preparar-peca', ['j2-scooters/novo'], t);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /a ficha de estilo do cliente não está pronta \(fase 2\)/);
});

test('preparar-peca cria a peça e não sobrescreve o conteúdo', () => {
  const t = trabalhoComFicha();
  const r = rodar('preparar-peca', ['j2-scooters/novo', '--exemplo', 'editorial'], t);
  assert.equal(r.status, 0, r.stderr);
  const conteudo = join(t, 'j2-scooters', 'post-1', 'peca', 'conteudos', 'conteudo.js');
  assert.ok(existsSync(conteudo));
  for (const p of ['imagens/entrada', 'prompts', 'conferir', 'exportacao', 'referencias']) assert.ok(existsSync(join(t, 'j2-scooters', 'post-1', p)), p);
  assert.match(readFileSync(join(t, 'j2-scooters', 'post-1', 'peca', 'estilo.css'), 'utf8'), /@import url\(".*marca\/estilo\.css"\)/);
  writeFileSync(conteudo, '// meu');
  const r2 = rodar('preparar-peca', ['j2-scooters/post-1'], t);
  assert.equal(r2.status, 0, r2.stderr);
  assert.equal(readFileSync(conteudo, 'utf8'), '// meu');
});

test('exportar exemplo editorial em 1080x1350', { skip: !temNavegador }, async () => {
  const t = trabalhoComFicha();
  assert.equal(rodar('preparar-peca', ['j2-scooters/novo', '--exemplo', 'editorial'], t).status, 0);
  const r = rodar('exportar', ['j2-scooters/post-1'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const png = join(t, 'j2-scooters', 'post-1', 'exportacao', '01.png');
  assert.ok(existsSync(png), r.stdout);
  const sharp = await importarDep('sharp');
  const m = await sharp(png).metadata();
  assert.equal(m.width, 1080);
  assert.equal(m.height, 1350);
});

test('conferir exemplo sem erro', { skip: !temNavegador }, () => {
  const t = trabalhoComFicha();
  assert.equal(rodar('preparar-peca', ['j2-scooters/novo', '--exemplo', 'editorial'], t).status, 0);
  const r = rodar('conferir', ['j2-scooters/post-1', '--json'], t);
  const d = JSON.parse(r.stdout);
  assert.equal(d.erros.length, 0, JSON.stringify(d.erros));
});
