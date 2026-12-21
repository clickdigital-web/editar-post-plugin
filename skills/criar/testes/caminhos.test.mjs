import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, sep } from 'node:path';
import { slugCliente, acharTrabalho, resolverPeca, proximaPeca } from '../lib/caminhos.mjs';
import { criarTrabalhoTemp, criarPeca } from './ajudantes.mjs';

test('slugCliente tira acento e símbolo', () => {
  assert.equal(slugCliente('Padaria São João!'), 'padaria-sao-joao');
  assert.equal(slugCliente('  J2   Scooters '), 'j2-scooters');
});

test('acharTrabalho sobe de pasta', () => {
  const t = criarTrabalhoTemp();
  const p = criarPeca(t);
  assert.equal(acharTrabalho(join(p, 'imagens')), t);
});

test('acharTrabalho fora de um trabalho dá erro claro', () => {
  const fora = mkdtempSync(join(tmpdir(), 'fora-'));
  assert.throws(() => acharTrabalho(fora), /padrao-geral\.md/);
});

test('resolverPeca por cliente/post e por "."', () => {
  const t = criarTrabalhoTemp();
  const p = criarPeca(t);
  const a = resolverPeca('j2-scooters/post-1', t);
  assert.ok(a.conteudo.endsWith(['post-1', 'peca', 'conteudos', 'conteudo.js'].join(sep)));
  assert.equal(a.cliente, 'j2-scooters');
  assert.equal(a.nome, 'post-1');
  assert.equal(a.marca, join(t, 'j2-scooters', 'marca'));
  assert.equal(a.entrada, join(p, 'imagens', 'entrada'));
  assert.equal(a.registro, join(p, 'imagens', 'registro.json'));
  const b = resolverPeca('.', p);
  assert.deepEqual(b, a);
});

test('proximaPeca usa o maior número + 1', () => {
  const t = criarTrabalhoTemp();
  criarPeca(t, 'j2-scooters', 'post-1');
  criarPeca(t, 'j2-scooters', 'post-3');
  assert.equal(proximaPeca(t, 'j2-scooters'), 'post-4');
  mkdirSync(join(t, 'novo'), { recursive: true });
  assert.equal(proximaPeca(t, 'novo'), 'post-1');
});

test('copiarPasta copia para destino com acento', async () => {
  const { copiarPasta } = await import('../lib/caminhos.mjs');
  const { writeFileSync, readdirSync } = await import('node:fs');
  const t = criarTrabalhoTemp();
  mkdirSync(join(t, 'origem', 'sub'), { recursive: true });
  writeFileSync(join(t, 'origem', 'sub', 'a.txt'), 'x');
  copiarPasta(join(t, 'origem'), join(t, 'ação destino'));
  assert.deepEqual(readdirSync(join(t, 'ação destino', 'sub')), ['a.txt']);
});
