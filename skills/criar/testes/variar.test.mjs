import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { criarTrabalhoTemp, rodar } from './ajudantes.mjs';

function receita(t, peca, eixos) {
  const p = join(t, 'j2', peca);
  mkdirSync(p, { recursive: true });
  writeFileSync(join(p, 'receita.md'), `# Receita\n\n## Assinatura de estilo\n${Object.entries(eixos).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\n## Outra seção\n- capa: ignorar\n`);
}
const BASE = { capa: 'tipografica', estrutura: 'lista', layout: 'grade', destaque: 'sublinhado', imagem: 'recorte', cor: 'amarelo', elementos: 'seta, selo', cta: 'salve' };

test('mesma capa e mesma estrutura da anterior: parecido demais', () => {
  const t = criarTrabalhoTemp();
  receita(t, 'post-1', BASE);
  receita(t, 'post-2', { ...BASE, layout: 'centralizado', destaque: 'cor', imagem: 'foto cheia', cor: 'preto', elementos: 'nenhum', cta: 'comente' });
  const r = rodar('variar-estilo', ['j2', '--atual', 'post-2', '--conferir'], t);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /PARECIDO_DEMAIS: .*capa.*estrutura/);
});

test('só a cor igual: variado', () => {
  const t = criarTrabalhoTemp();
  receita(t, 'post-1', BASE);
  receita(t, 'post-2', { capa: 'foto inteira', estrutura: 'antes/depois', layout: 'assimetrico', destaque: 'caixa', imagem: 'duotone', cor: 'amarelo', elementos: 'nenhum', cta: 'comente' });
  const r = rodar('variar-estilo', ['j2', '--atual', 'post-2', '--conferir'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /VARIADO/);
});

test('metade dos eixos iguais: parecido demais', () => {
  const t = criarTrabalhoTemp();
  receita(t, 'post-1', BASE);
  receita(t, 'post-2', { ...BASE, capa: 'objeto', estrutura: 'mito x verdade', layout: 'continuo', destaque: 'caixa' });
  const r = rodar('variar-estilo', ['j2', '--atual', 'post-2', '--conferir'], t);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /PARECIDO_DEMAIS: imagem, cor, elementos, cta/);
});

test('sem --conferir mostra o histórico e opções ainda não usadas', () => {
  const t = criarTrabalhoTemp();
  receita(t, 'post-1', BASE);
  const r = rodar('variar-estilo', ['j2', '--atual', 'post-2'], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /post-1/);
  assert.match(r.stdout, /antes\/depois/);
});
