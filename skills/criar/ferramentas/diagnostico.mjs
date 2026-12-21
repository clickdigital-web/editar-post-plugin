// diagnostico.mjs: confere o ambiente do editar-post na pasta de trabalho, sem instalar nada.
//   node diagnostico.mjs           relatório em linhas (OK / XX obrigatório faltando / -- opcional faltando)
//   node diagnostico.mjs --json    o mesmo em JSON
//   node diagnostico.mjs --aqui    1ª vez: se nenhuma pasta acima é de trabalho, marca a pasta atual (cria .editar-post/)
// Chaves do .env: só diz se existem e estão preenchidas. Nunca mostra o valor.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { executar } from '../lib/executar.mjs';
import { join } from 'node:path';
import { acharTrabalho } from '../lib/caminhos.mjs';
import { importarDep, pastaAmbiente } from '../lib/dep.mjs';

const comoJson = process.argv.includes('--json');
let trabalho;
try { trabalho = acharTrabalho(); } catch (e) {
  if (!process.argv.includes('--aqui')) { console.error(`${e.message}\nSe esta é a pasta de trabalho, rode de novo com --aqui.`); process.exit(2); }
  trabalho = process.cwd();
  mkdirSync(pastaAmbiente(trabalho), { recursive: true });
}

function chavesDoEnv() {
  const r = { GEMINI_API_KEY: false, OPENAI_API_KEY: false };
  const env = join(trabalho, '.env');
  if (!existsSync(env)) return r;
  for (const linha of readFileSync(env, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (m && m[1] in r) r[m[1]] = m[2].replace(/^["']|["']$/g, '').trim().length > 0;
  }
  return r;
}

function versao(cmd) {
  const s = executar(cmd, ['--version'], { timeout: 20000 });
  return s.status === 0 ? (s.stdout || s.stderr).trim().split(/\r?\n/)[0] : null;
}

const nodeMaior = Number(process.versions.node.split('.')[0]);
const puppeteer = await importarDep('puppeteer', trabalho);
let chrome = false;
if (puppeteer) { try { const ep = await puppeteer.executablePath(); chrome = typeof ep === "string" && existsSync(ep); } catch { chrome = false; } }
const d = {
  trabalho,
  node: { versao: process.versions.node, ok: nodeMaior >= 22 },
  npm: (() => { const v = versao('npm'); return { versao: v, ok: !!v }; })(),
  puppeteer: { ok: !!puppeteer, chrome },
  sharp: { ok: !!(await importarDep('sharp', trabalho)) },
  onnxruntime: { ok: !!(await importarDep('onnxruntime-node', trabalho)) },
  codex: (() => { const v = versao('codex'); return { versao: v, ok: !!v }; })(),
  chaves: chavesDoEnv(),
  motores: { ok: existsSync(join(trabalho, 'motores.json')) },
};
const faltas = [];
if (!d.node.ok) faltas.push('node 22+');
if (!d.npm.ok) faltas.push('npm');
if (!d.puppeteer.ok || !d.puppeteer.chrome) faltas.push('puppeteer');
if (!d.sharp.ok) faltas.push('sharp');
d.pronto = faltas.length === 0;
d.faltas = faltas;

mkdirSync(pastaAmbiente(trabalho), { recursive: true });
writeFileSync(join(pastaAmbiente(trabalho), 'diagnostico.json'), JSON.stringify({ ...d, data: new Date().toISOString() }, null, 2));

if (comoJson) { console.log(JSON.stringify(d, null, 2)); process.exit(0); }
const l = (ok, obrig, txt, como = '') => console.log(`${ok ? 'OK' : obrig ? 'XX' : '--'}  ${txt}${!ok && como ? `  -> ${como}` : ''}`);
console.log(`Pasta de trabalho: ${trabalho}`);
l(d.node.ok, true, `Node ${d.node.versao} (precisa 22+)`, 'instale o Node LTS (winget install OpenJS.NodeJS.LTS / brew install node)');
l(d.npm.ok, true, 'npm', 'vem com o Node');
l(d.puppeteer.ok && d.puppeteer.chrome, true, 'puppeteer + Chrome dele (exportar, conferir, editor)', 'node rodar.mjs preparar');
l(d.sharp.ok, true, 'sharp (imagens)', 'node rodar.mjs preparar');
l(d.onnxruntime.ok, false, 'onnxruntime-node (recorte e profundidade)', 'node rodar.mjs preparar');
l(d.codex.ok, false, `Codex CLI${d.codex.versao ? ` (${d.codex.versao})` : ''} (motor codex: imagem pelo plano do ChatGPT)`, 'só se for usar o motor codex');
l(d.chaves.GEMINI_API_KEY, false, 'GEMINI_API_KEY no .env (motor gemini-api, pago)');
l(d.chaves.OPENAI_API_KEY, false, 'OPENAI_API_KEY no .env (motor openai-api, pago)');
l(d.motores.ok, false, 'motores.json (ordem dos motores de imagem)', '/editar-post:imagem configurar');
console.log(d.pronto ? 'PRONTO' : `FALTA: ${faltas.join(', ')}`);
