// Achados da revisão final: argumentos no Windows (codex, npm) e a 1ª rodada numa pasta de trabalho nova.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { criarTrabalhoTemp, criarPeca, rodar } from './ajudantes.mjs';

const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

function codexFalso(pasta, log) {
  writeFileSync(join(pasta, 'codex-falso.js'), `
const fs = require('fs'), path = require('path');
let e = ''; process.stdin.on('data', (d) => e += d); process.stdin.on('end', () => {
  const a = process.argv.slice(2);
  fs.writeFileSync(${JSON.stringify(log)}, JSON.stringify({ args: a, entrada: e }));
  const i = a.indexOf('-C'); if (i >= 0) fs.writeFileSync(path.join(a[i + 1], 'resultado.png'), Buffer.from('${PNG}', 'base64'));
});`);
  if (process.platform === 'win32') writeFileSync(join(pasta, 'codex.cmd'), `@"${process.execPath}" "%~dp0codex-falso.js" %*\r\n`);
  else writeFileSync(join(pasta, 'codex'), `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/codex-falso.js" "$@"\n`, { mode: 0o755 });
}

test('codex: o pedido inteiro chega (pela entrada padrão) e o -C com espaço não se parte', () => {
  const t = criarTrabalhoTemp();
  const p = criarPeca(t, 'j2', 'post-1');
  mkdirSync(join(p, 'prompts'), { recursive: true });
  const pedido = 'Uma scooter amarela (proporção 4:5).\nSegunda linha & "aspas" | > %PATH%';
  writeFileSync(join(p, 'prompts', 'capa.txt'), pedido);
  writeFileSync(join(p, 'imagens', 'ref foto.png'), Buffer.from(PNG, 'base64'));
  const bin = mkdtempSync(join(tmpdir(), 'bin falso '));
  const log = join(bin, 'log.json');
  codexFalso(bin, log);
  const env = { PATH: `${bin}${delimiter}${process.env.PATH}`, CODEX_HOME: join(bin, 'home'), TMP: join(t, 'tmp ç'), TEMP: join(t, 'tmp ç') };
  mkdirSync(env.TMP, { recursive: true });
  const r = rodar('imagem', ['gerar', 'j2/post-1', '--motor', 'codex', '--prompt-arquivo', 'j2/post-1/prompts/capa.txt', '--ref', 'j2/post-1/imagens/ref foto.png', '--pode'], t, env);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const visto = JSON.parse(readFileSync(log, 'utf8'));
  assert.ok(visto.entrada.includes(pedido), `o pedido não chegou inteiro: ${JSON.stringify(visto)}`);
  const c = visto.args.indexOf('-C');
  assert.ok(visto.args[c + 1].includes('tmp ç'), visto.args.join(' | '));
  assert.ok(existsSync(join(p, 'imagens', 'capa.png')));
});

test('preparar instala na pasta certa quando o caminho tem espaço e acento', () => {
  const t = criarTrabalhoTemp();
  const pacote = join(t, 'pacote minúsculo');
  mkdirSync(pacote);
  writeFileSync(join(pacote, 'package.json'), JSON.stringify({ name: 'pacote-minusculo', version: '1.0.0', main: 'index.js' }));
  writeFileSync(join(pacote, 'index.js'), 'module.exports = 1;');
  const r = rodar('preparar', ['--so', `pacote-minusculo@file:${pacote}`], t);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(join(t, '.editar-post', 'node_modules', 'pacote-minusculo', 'package.json')), r.stdout + r.stderr);
});

test('primeira rodada numa pasta nova: diagnostico --aqui marca a pasta de trabalho', () => {
  const nova = mkdtempSync(join(tmpdir(), 'edição nova '));
  const sem = rodar('preparar', [], nova);
  assert.notEqual(sem.status, 0);
  assert.ok(!/\n\s+at /.test(sem.stderr), `preparar despejou o erro do Node: ${sem.stderr}`);
  assert.match(sem.stderr + sem.stdout, /--aqui/);
  const r = rodar('diagnostico', ['--aqui', '--json'], nova);
  assert.notEqual(r.status, 2, r.stdout + r.stderr);
  assert.ok(existsSync(join(nova, '.editar-post')));
});
