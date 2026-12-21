// executar.mjs: roda um programa externo (npm, codex, git...) sem os problemas do shell:true no Windows.
// Com shell:true o Node junta os argumentos com espaço e não põe aspas: um caminho com espaço se parte em dois,
// tudo depois de uma quebra de linha some e & | > viram comandos. Aqui:
//   - .exe/.com (ou fora do Windows): roda direto, sem shell;
//   - npm: roda o npm-cli.js com o próprio Node, sem shell;
//   - outro .cmd/.bat: passa pelo cmd com cada argumento entre aspas; recusa argumento com quebra de linha, aspas
//     ou % (o cmd não tem como passar esses intactos). Texto longo vai pela entrada padrão (opção entrada).
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { delimiter, dirname, extname, isAbsolute, join } from 'node:path';

function caminhoDe(env) {
  return env.PATH ?? env[Object.keys(env).find((k) => /^path$/i.test(k))] ?? '';
}

// Acha o arquivo do programa no PATH (no Windows, com as extensões de PATHEXT).
export function acharPrograma(nome, env = process.env) {
  const win = process.platform === 'win32';
  const exts = win ? (env.PATHEXT || '.COM;.EXE;.BAT;.CMD').split(';').map((e) => e.toLowerCase()) : [''];
  const candidatos = (base) => (win && !extname(base) ? exts.map((e) => base + e) : [base]);
  if (isAbsolute(nome) || nome.includes('/') || nome.includes('\\')) return candidatos(nome).find(existsSync) || null;
  for (const d of caminhoDe(env).split(delimiter).filter(Boolean)) {
    const achado = candidatos(join(d, nome)).find(existsSync);
    if (achado) return achado;
  }
  return null;
}

// opcoes: { cwd, env, entrada (texto para a entrada padrão), timeout, stdio, encoding }
export function executar(nome, args = [], opcoes = {}) {
  const { entrada, env = process.env, ...resto } = opcoes;
  const base = { encoding: 'utf8', env, ...resto, ...(entrada !== undefined ? { input: entrada } : {}) };
  if (entrada === undefined && !resto.stdio) base.stdio = ['ignore', 'pipe', 'pipe'];
  if (process.platform !== 'win32') return spawnSync(nome, args, base);

  const npmCli = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (nome === 'npm' && existsSync(npmCli)) return spawnSync(process.execPath, [npmCli, ...args], base);

  const arq = acharPrograma(nome, env);
  if (!arq) return { status: null, stdout: '', stderr: '', error: Object.assign(new Error(`${nome} não encontrado`), { code: 'ENOENT' }) };
  if (!/\.(bat|cmd)$/i.test(arq)) return spawnSync(arq, args, base);

  for (const a of args) {
    if (/[\r\n]/.test(a)) throw new Error(`argumento com quebra de linha não passa pelo cmd (${nome}): mande pela entrada padrão`);
    if (/["%]/.test(a)) throw new Error(`argumento com aspas ou % não passa pelo cmd (${nome}): ${a}`);
  }
  const linha = [arq, ...args].map((a) => `"${a}"`).join(' ');
  return spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${linha}"`], { ...base, windowsVerbatimArguments: true });
}
