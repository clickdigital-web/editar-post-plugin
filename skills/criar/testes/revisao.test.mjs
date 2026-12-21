// Achados da revisão final: restrições do cliente, imagem que não se perde, backup da marca, prévia por formato.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { importarDep } from '../lib/dep.mjs';
import { criarTrabalhoTemp, criarPeca, rodar, MODELO } from './ajudantes.mjs';

const SEM_REDE = { EDITAR_POST_SEM_REDE: '1' };
const temNavegador = !!(await importarDep('puppeteer')) && !!(await importarDep('sharp'));

function pecaComPrompt(brand) {
  const t = criarTrabalhoTemp();
  const p = criarPeca(t, 'j2', 'post-1');
  mkdirSync(join(p, 'prompts'), { recursive: true });
  writeFileSync(join(p, 'prompts', 'capa.txt'), 'uma scooter amarela');
  if (brand) writeFileSync(join(t, 'j2', 'marca', 'brand.json'), JSON.stringify(brand));
  return { t, p };
}
const gerar = (t, motor, ...extra) => rodar('imagem', ['gerar', 'j2/post-1', '--motor', motor, '--prompt-arquivo', 'j2/post-1/prompts/capa.txt', ...extra], t, SEM_REDE);

test('gerar recusa motor proibido pelo cliente, antes de mostrar custo', () => {
  const { t } = pecaComPrompt({ post: { motores: { proibidos: ['codex'] } } });
  const r = gerar(t, 'codex', '--pode');
  assert.equal(r.status, 6, r.stdout + r.stderr);
  assert.match(r.stderr, /proibido/);
  assert.doesNotMatch(r.stdout, /CUSTO/);
});

test('gerar recusa motor desligado no motores.json', () => {
  const { t } = pecaComPrompt();
  writeFileSync(join(t, 'motores.json'), JSON.stringify({ ordem: ['entrega', 'gemini-api'], motores: { entrega: { ativo: true }, 'gemini-api': { ativo: false } } }));
  const r = gerar(t, 'gemini-api');
  assert.equal(r.status, 6, r.stdout + r.stderr);
  assert.match(r.stderr, /desligado/);
});

test('foto do cliente como referência só vai para o motor de rosto autorizado', () => {
  const { t } = pecaComPrompt({ post: { motores: { rosto: 'magnific' } } });
  mkdirSync(join(t, 'j2', 'marca', 'fotos'), { recursive: true });
  writeFileSync(join(t, 'j2', 'marca', 'fotos', 'frente.png'), 'x');
  const r = gerar(t, 'codex', '--ref', 'j2/marca/fotos/frente.png', '--pode');
  assert.equal(r.status, 6, r.stdout + r.stderr);
  assert.match(r.stderr, /rosto/);
  assert.match(r.stderr, /magnific/);
});

test('esperar de novo com o mesmo nome guarda a imagem anterior', async () => {
  const { t, p } = pecaComPrompt();
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  for (let i = 0; i < 2; i++) {
    mkdirSync(join(p, 'imagens', 'entrada'), { recursive: true });
    writeFileSync(join(p, 'imagens', 'entrada', `baixada-${i}.png`), png);
    const r = rodar('imagem', ['esperar', 'j2/post-1', '--nome', 'capa', '--tempo', '5'], t);
    assert.equal(r.status, 0, r.stdout + r.stderr);
  }
  assert.ok(existsSync(join(p, 'imagens', 'capa.png')));
  const anteriores = readdirSync(join(p, 'imagens', 'anteriores'));
  assert.deepEqual(anteriores, ['capa-1.png']);
  const reg = JSON.parse(readFileSync(join(p, 'imagens', 'registro.json'), 'utf8'));
  assert.equal(reg[0].arquivo, 'imagens/anteriores/capa-1.png', 'o registro antigo aponta para onde a imagem foi');
  assert.equal(reg[1].arquivo, 'imagens/capa.png');
});

test('substituir a marca duas vezes guarda os dois backups', () => {
  const t = criarTrabalhoTemp();
  const raiz = mkdtempSync(join(tmpdir(), 'kit '));
  const m = join(raiz, 'J2', 'marca');
  mkdirSync(m, { recursive: true });
  writeFileSync(join(m, 'brand.json'), '{"nome":"J2"}');
  writeFileSync(join(m, 'marca.md'), '# Marca\n');
  assert.equal(rodar('kit-marca', ['importar', m], t).status, 0);
  writeFileSync(join(t, 'j2', 'marca', 'visual.md'), 'original');
  assert.equal(rodar('kit-marca', ['importar', m, '--substituir'], t).status, 0);
  assert.equal(rodar('kit-marca', ['importar', m, '--substituir'], t).status, 0);
  const baks = readdirSync(join(t, 'j2')).filter((d) => d.startsWith('marca.bak'));
  assert.equal(baks.length, 2, baks.join(', '));
  assert.ok(baks.some((b) => existsSync(join(t, 'j2', b, 'visual.md'))), 'a ficha original não se perde');
});

test('prévia de carrossel 1x1 sai na proporção 1:1', { skip: !temNavegador }, async () => {
  const t = criarTrabalhoTemp();
  mkdirSync(join(t, 'j2', 'marca'), { recursive: true });
  copyFileSync(join(MODELO, 'estilo-neutro.css'), join(t, 'j2', 'marca', 'estilo.css'));
  assert.equal(rodar('preparar-peca', ['j2/novo', '--formato', '1x1'], t).status, 0);
  const r = rodar('exportar', ['j2/post-1'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const sharp = await importarDep('sharp');
  const { height } = await sharp(join(t, 'j2', 'post-1', 'conferir', 'previa.png')).metadata();
  assert.equal(height, 80 + 360);
});

test('EDITAR_POST_SEM_REDE=1 nunca chama o Codex de verdade', () => {
  const { t } = pecaComPrompt();
  const bin = mkdtempSync(join(tmpdir(), 'bin '));
  const marca = join(bin, 'chamado.txt');
  writeFileSync(join(bin, 'codex-falso.js'), `require('fs').writeFileSync(${JSON.stringify(marca)}, 'sim')`);
  if (process.platform === 'win32') writeFileSync(join(bin, 'codex.cmd'), `@"${process.execPath}" "%~dp0codex-falso.js"\r\n`);
  else writeFileSync(join(bin, 'codex'), `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/codex-falso.js"\n`, { mode: 0o755 });
  const r = rodar('imagem', ['gerar', 'j2/post-1', '--motor', 'codex', '--prompt-arquivo', 'j2/post-1/prompts/capa.txt', '--pode'], t,
    { ...SEM_REDE, PATH: `${bin}${process.platform === 'win32' ? ';' : ':'}${process.env.PATH}` });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /FALHOU codex: rede proibida/);
  assert.ok(!existsSync(marca), 'o Codex foi chamado');
});

test('diagnostico reconhece o Chrome do puppeteer (executablePath pode ser assíncrono)', { skip: !temNavegador }, () => {
  const t = criarTrabalhoTemp();
  const r = rodar('diagnostico', ['--json'], t);
  const d = JSON.parse(r.stdout);
  assert.equal(d.puppeteer.chrome, true, r.stderr);
  assert.doesNotMatch(r.stderr, /DEP0187/);
});
