import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { importarDep } from '../lib/dep.mjs';
import { criarTrabalhoTemp, rodar } from './ajudantes.mjs';

const sharp = await importarDep('sharp');

async function imagemSintetica(arq) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350"><rect width="1080" height="1350" fill="#0E0E0E"/><rect x="200" y="300" width="680" height="400" fill="#FFD400"/></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(arq);
}

test('ler-referencia mede a paleta e grava em marca/medidas', { skip: !sharp }, async () => {
  const t = criarTrabalhoTemp();
  const refs = join(t, 'j2', 'marca', 'referencias');
  mkdirSync(refs, { recursive: true });
  await imagemSintetica(join(refs, 'ref1.png'));
  const r = rodar('ler-referencia', [join(refs, 'ref1.png'), '--sem-planos'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const arq = join(t, 'j2', 'marca', 'medidas', 'ref1.json');
  assert.ok(existsSync(arq), r.stdout);
  const d = JSON.parse(readFileSync(arq, 'utf8'));
  const hexes = JSON.stringify(d).toLowerCase();
  assert.ok(hexes.includes('#0e0e0e'), 'fundo');
  assert.ok(hexes.includes('#ffd400'), 'destaque');
});

test('recortar sem o modelo pede licença antes de baixar', { skip: !sharp }, async () => {
  const t = criarTrabalhoTemp();
  await imagemSintetica(join(t, 'foto.png'));
  const r = rodar('recortar', [join(t, 'foto.png')], t);
  assert.equal(r.status, 3, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /MODELO_FALTA \S+ \d+/);
});

test('profundidade sem o modelo pede licença antes de baixar', { skip: !sharp }, async () => {
  const t = criarTrabalhoTemp();
  await imagemSintetica(join(t, 'foto.png'));
  const r = rodar('profundidade', ['mapa', join(t, 'foto.png')], t);
  assert.equal(r.status, 3, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /MODELO_FALTA \S+ \d+/);
});
