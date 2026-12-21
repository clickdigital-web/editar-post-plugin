import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formato, formatosDoConteudo, ANUNCIO } from '../lib/formatos.mjs';
import { importarDep } from '../lib/dep.mjs';
import { criarTrabalhoTemp, rodar, MODELO } from './ajudantes.mjs';

const temNavegador = !!(await importarDep('puppeteer')) && !!(await importarDep('sharp'));
const altura = async (png) => (await (await importarDep('sharp'))(png).metadata()).height;

function pecaNova(...extra) {
  const t = criarTrabalhoTemp();
  mkdirSync(join(t, 'j2', 'marca'), { recursive: true });
  copyFileSync(join(MODELO, 'estilo-neutro.css'), join(t, 'j2', 'marca', 'estilo.css'));
  const r = rodar('preparar-peca', ['j2/novo', ...extra], t);
  assert.equal(r.status, 0, r.stderr);
  return { t, p: join(t, 'j2', 'post-1') };
}

test('tabela de formatos', () => {
  assert.equal(formato('9x16').altura, 1920);
  assert.equal(formato('4x5').altura, 1350);
  assert.equal(formato('1x1').altura, 1080);
  assert.deepEqual(formato('reels').seguro, { topo: 250, base: 340 });
  assert.throws(() => formato('3x2'), /formato desconhecido: 3x2 \(use 4x5, 1x1, 9x16, reels\)/);
  assert.deepEqual(ANUNCIO, ['1x1', '4x5', '9x16']);
});

test('formatosDoConteudo lê o conteúdo', () => {
  assert.deepEqual(formatosDoConteudo("window.CARROSSEL = {\n  formatos: ['1x1', \"4x5\"],"), ['1x1', '4x5']);
  assert.deepEqual(formatosDoConteudo("window.CARROSSEL = { formato: '9x16', slides: [] }"), ['9x16']);
  assert.deepEqual(formatosDoConteudo('window.CARROSSEL = { slides: [] }'), ['4x5']);
});

test('preparar-peca --formato grava o formato no conteúdo', () => {
  const { p } = pecaNova('--formato', '9x16');
  assert.deepEqual(formatosDoConteudo(readFileSync(join(p, 'peca', 'conteudos', 'conteudo.js'), 'utf8')), ['9x16']);
});

test('exportar 9x16 sai em 1080x1920', { skip: !temNavegador }, async () => {
  const { t, p } = pecaNova('--formato', '9x16');
  const r = rodar('exportar', ['j2/post-1', '--so', '1'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(await altura(join(p, 'exportacao', '01.png')), 1920);
});

test('exportar jogo de anúncio sai em três pastas', { skip: !temNavegador }, async () => {
  const { t, p } = pecaNova();
  const c = join(p, 'peca', 'conteudos', 'conteudo.js');
  writeFileSync(c, readFileSync(c, 'utf8').replace('window.CARROSSEL = {', "window.CARROSSEL = {\n  formatos: ['1x1', '4x5', '9x16'],"));
  const r = rodar('exportar', ['j2/post-1', '--so', '1'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(await altura(join(p, 'exportacao', '1x1', '01.png')), 1080);
  assert.equal(await altura(join(p, 'exportacao', '4x5', '01.png')), 1350);
  assert.equal(await altura(join(p, 'exportacao', '9x16', '01.png')), 1920);
});

test('conferir acusa texto na área de interface do 9x16', { skip: !temNavegador }, () => {
  const { t } = pecaNova('--formato', '9x16');
  const r = rodar('conferir', ['j2/post-1', '--so', '1', '--json'], t);
  const d = JSON.parse(r.stdout);
  assert.ok(d.erros.some((e) => e.id === 'fora-da-area-segura'), JSON.stringify(d.erros));
});

test('formatosDoConteudo ignora comentários', () => {
  assert.deepEqual(formatosDoConteudo("window.CARROSSEL = {\n  formato: '9x16', // ou formatos: ['1x1']\n  /* formatos: ['4x5'] */"), ['9x16']);
});

test('exportar reels sai em 1080x1920 e o conferir roda no formato', { skip: !temNavegador }, async () => {
  const { t, p } = pecaNova('--formato', 'reels');
  const r = rodar('exportar', ['j2/post-1', '--so', '1'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(await altura(join(p, 'exportacao', '01.png')), 1920);
  const c = rodar('conferir', ['j2/post-1', '--so', '1', '--json'], t);
  assert.ok([0, 1].includes(c.status), c.stderr);
  assert.ok(Array.isArray(JSON.parse(c.stdout).erros));
});

test('1x1: exporta e o conferir do exemplo sai sem erro', { skip: !temNavegador }, async () => {
  const { t, p } = pecaNova('--formato', '1x1');
  assert.equal(rodar('exportar', ['j2/post-1'], t).status, 0);
  assert.equal(await altura(join(p, 'exportacao', '01.png')), 1080);
  const r = rodar('conferir', ['j2/post-1', '--json'], t);
  const d = JSON.parse(r.stdout);
  assert.deepEqual(d.erros, [], JSON.stringify(d.erros));
});

test('cliente com acento e espaço, do começo ao PNG, e "." de dentro da peça', { skip: !temNavegador }, async () => {
  const t = criarTrabalhoTemp();
  mkdirSync(join(t, 'padaria-sao-joao', 'marca'), { recursive: true });
  copyFileSync(join(MODELO, 'estilo-neutro.css'), join(t, 'padaria-sao-joao', 'marca', 'estilo.css'));
  const prep = rodar('preparar-peca', ['Padaria São João/novo'], t);
  assert.equal(prep.status, 0, prep.stdout + prep.stderr);
  const p = join(t, 'padaria-sao-joao', 'post-1');
  assert.ok(existsSync(join(p, 'peca', 'conteudos', 'conteudo.js')));
  const r = rodar('exportar', ['.', '--so', '1'], p);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(await altura(join(p, 'exportacao', '01.png')), 1350);
});
