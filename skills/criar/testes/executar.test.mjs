import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { executar } from '../lib/executar.mjs';
import { criarTrabalhoTemp } from './ajudantes.mjs';

// Um programa que devolve, em JSON, os argumentos e a entrada padrão que recebeu.
function eco(pasta) {
  writeFileSync(join(pasta, 'eco.js'), "let e='';process.stdin.on('data',d=>e+=d);process.stdin.on('end',()=>console.log(JSON.stringify({args:process.argv.slice(2),entrada:e})));");
  if (process.platform === 'win32') writeFileSync(join(pasta, 'eco.cmd'), `@"${process.execPath}" "%~dp0eco.js" %*\r\n`);
  else writeFileSync(join(pasta, 'eco'), `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/eco.js" "$@"\n`, { mode: 0o755 });
}
const ARGS = ['-C', 'C:\\Temp\\edição post\\x y', 'uma scooter & cia | 4:5 > (teste)', '--image=a.png,b c.jpg'];

test('executar passa argumentos com espaço, acento e símbolos intactos (pelo .cmd no Windows)', () => {
  const t = criarTrabalhoTemp();
  eco(t);
  const r = executar('eco', ARGS, { env: { ...process.env, PATH: `${t}${delimiter}${process.env.PATH}` }, entrada: 'PEDIDO:\nlinha 2' });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout), { args: ARGS, entrada: 'PEDIDO:\nlinha 2' });
});

test('executar recusa quebra de linha e aspas em argumento que passaria pelo cmd', { skip: process.platform !== 'win32' }, () => {
  const t = criarTrabalhoTemp();
  eco(t);
  assert.throws(() => executar('eco', ['a\nb'], { env: { ...process.env, PATH: `${t}${delimiter}${process.env.PATH}` } }), /quebra de linha/);
  assert.throws(() => executar('eco', ['a "b"'], { env: { ...process.env, PATH: `${t}${delimiter}${process.env.PATH}` } }), /aspas/);
});

test('executar roda um .exe direto, sem shell: quebra de linha e aspas chegam intactas', () => {
  const t = criarTrabalhoTemp();
  eco(t);
  const r = executar(process.execPath, [join(t, 'eco.js'), 'linha 1\nlinha 2 & "x"'], { entrada: '' });
  assert.deepEqual(JSON.parse(r.stdout).args, ['linha 1\nlinha 2 & "x"']);
});

test('executar acha o npm sem shell', () => {
  const r = executar('npm', ['--version']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout.trim(), /^\d+\.\d+\.\d+$/);
});
