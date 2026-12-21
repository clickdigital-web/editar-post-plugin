import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { criarTrabalhoTemp, rodar } from './ajudantes.mjs';

// Uma marca no formato do edit-vid (do plugin de vídeo).
function marcaDoVideo() {
  const raiz = mkdtempSync(join(tmpdir(), 'edição vid '));
  const m = join(raiz, 'Padaria São João', 'marca');
  mkdirSync(join(m, 'assets', 'fontes'), { recursive: true });
  mkdirSync(join(m, 'assets', 'audio'), { recursive: true });
  mkdirSync(join(m, 'efeitos'), { recursive: true });
  writeFileSync(join(m, 'brand.json'), '{"nome":"Padaria São João"}');
  writeFileSync(join(m, 'padrao.md'), '# Padrão de edição\n- cortes secos\n');
  writeFileSync(join(m, 'marca.md'), '# Marca\n');
  writeFileSync(join(m, 'prancha.png'), 'png');
  writeFileSync(join(m, 'assets', 'logo.png'), 'png');
  writeFileSync(join(m, 'assets', 'fontes', 'x.ttf'), 'ttf');
  writeFileSync(join(m, 'assets', 'audio', 'trilha.mp3'), 'mp3');
  writeFileSync(join(m, 'efeitos', 'zoom.json'), '{}');
  return m;
}

test('importar do edit-vid traz identidade e deixa o que é de vídeo', () => {
  const t = criarTrabalhoTemp();
  const r = rodar('kit-marca', ['importar', marcaDoVideo()], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const m = join(t, 'padaria-sao-joao', 'marca');
  assert.ok(existsSync(join(m, 'brand.json')));
  assert.ok(existsSync(join(m, 'marca.md')));
  assert.ok(existsSync(join(m, 'assets', 'logo.png')));
  assert.ok(existsSync(join(m, 'assets', 'fontes', 'x.ttf')));
  assert.ok(!existsSync(join(m, 'padrao.md')), 'padrao.md é do vídeo');
  assert.ok(!existsSync(join(m, 'efeitos')), 'efeitos/ é do vídeo');
  assert.ok(!existsSync(join(m, 'assets', 'audio')), 'áudio é do vídeo');
});

test('importar de novo sem --substituir sai com 2; com --substituir guarda marca.bak', () => {
  const t = criarTrabalhoTemp();
  const origem = marcaDoVideo();
  assert.equal(rodar('kit-marca', ['importar', origem], t).status, 0);
  assert.equal(rodar('kit-marca', ['importar', origem], t).status, 2);
  const r = rodar('kit-marca', ['importar', origem, '--substituir'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(t, 'padaria-sao-joao', 'marca.bak', 'brand.json')));
});

test('conferir acusa o que falta na marca', () => {
  const t = criarTrabalhoTemp();
  rodar('kit-marca', ['importar', marcaDoVideo()], t);
  const r = rodar('kit-marca', ['conferir', 'padaria-sao-joao/marca'], t);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /visual\.md/);
  assert.match(r.stdout, /estilo\.css/);
});

test('exportar faz o zip na pasta de trabalho e importar dele traz tudo', () => {
  const t = criarTrabalhoTemp();
  rodar('kit-marca', ['importar', marcaDoVideo()], t);
  const e = rodar('kit-marca', ['exportar', 'padaria-sao-joao/marca'], t);
  assert.equal(e.status, 0, e.stdout + e.stderr);
  const zip = join(t, 'padaria-sao-joao-marca.zip');
  assert.ok(existsSync(zip));
  const t2 = criarTrabalhoTemp();
  const i = rodar('kit-marca', ['importar', zip, '--cliente', 'Padaria São João'], t2);
  assert.equal(i.status, 0, i.stdout + i.stderr);
  assert.ok(existsSync(join(t2, 'padaria-sao-joao', 'marca', 'assets', 'fontes', 'x.ttf')));
});
