// preparar.mjs: instala o ambiente do editar-post em <trabalho>/.editar-post/ (puppeteer, sharp, onnxruntime-node).
//   node preparar.mjs                         instala o que falta
//   node preparar.mjs --so puppeteer,sharp    só esses
// Os modelos do recorte (~930 MB) e da profundidade (99 MB) NÃO baixam aqui: baixam na primeira vez que forem usados,
// depois do "pode?" do usuário (recortar.mjs --baixar / profundidade.mjs --baixar).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { executar } from '../lib/executar.mjs';
import { join } from 'node:path';
import { acharTrabalho } from '../lib/caminhos.mjs';
import { importarDep, pastaAmbiente } from '../lib/dep.mjs';

const TODOS = ['puppeteer', 'sharp', 'onnxruntime-node'];
const i = process.argv.indexOf('--so');
const pedidos = i > 0 ? process.argv[i + 1].split(',') : TODOS;
let trabalho;
try { trabalho = acharTrabalho(); } catch (e) {
  console.error(`${e.message}\nNa primeira vez, marque a pasta de trabalho: rode "diagnostico --aqui" dentro dela.`);
  process.exit(2);
}
const amb = pastaAmbiente(trabalho);
mkdirSync(amb, { recursive: true });
if (!existsSync(join(amb, 'package.json'))) writeFileSync(join(amb, 'package.json'), JSON.stringify({ private: true, type: 'module' }, null, 2));
const faltam = [];
for (const p of pedidos) if (!(await importarDep(p, trabalho))) faltam.push(p);
if (!faltam.length) { console.log('Nada a instalar: o ambiente já tem ' + pedidos.join(', ') + '.'); process.exit(0); }
console.log(`Instalando em ${amb}: ${faltam.join(', ')} (o puppeteer baixa um Chrome próprio, algumas centenas de MB)...`);
const r = executar('npm', ['install', '--no-fund', '--no-audit', '--prefix', amb, ...faltam], { stdio: 'inherit' });
process.exit(r.status ?? 1);
