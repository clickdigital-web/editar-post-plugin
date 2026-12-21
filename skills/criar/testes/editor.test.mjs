import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { criarTrabalhoTemp, criarPeca, MODELO, rodar } from './ajudantes.mjs';

test('editor: gerar faz a página e aplicar grava a posição no conteúdo', () => {
  const t = criarTrabalhoTemp();
  const peca = criarPeca(t, 'j2', 'post-1');
  copyFileSync(join(MODELO, 'estilo-neutro.css'), join(t, 'j2', 'marca', 'estilo.css'));
  const p = rodar('preparar-peca', ['j2/post-1'], t);
  assert.equal(p.status, 0, p.stdout + p.stderr);
  const g = rodar('editor-carrossel', ['gerar', 'j2/post-1'], t);
  assert.equal(g.status, 0, g.stdout + g.stderr);
  const pagina = join(peca, 'editor', 'editor.html');
  assert.ok(existsSync(pagina));
  const id = readFileSync(pagina, 'utf8').match(/"id":"(\d+:[a-z0-9-]+)"/)[1];
  const ajustes = join(peca, 'editor', 'ajustes.txt');
  writeFileSync(ajustes, `Terminei.\n${JSON.stringify({ carrossel: 'conteudo', blocos: [{ id, nome: id, dx: 40, dy: -20, escala: 1, rot: 0, centro: { x: 540, y: 400 } }] })}`);
  const a = rodar('editor-carrossel', ['aplicar', 'j2/post-1', ajustes], t);
  assert.equal(a.status, 0, a.stdout + a.stderr);
  const conteudo = readFileSync(join(peca, 'peca', 'conteudos', 'conteudo.js'), 'utf8');
  assert.match(conteudo, />>> ajustes do Editor do carrossel/);
  assert.ok(conteudo.includes(id), 'o bloco ajustado está no conteúdo');
});

test('editor recusa peça sem o modelo de arte', () => {
  const t = criarTrabalhoTemp();
  const r = rodar('editor-carrossel', ['gerar', 'j2/post-9'], t);
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /preparar-peca/);
});
