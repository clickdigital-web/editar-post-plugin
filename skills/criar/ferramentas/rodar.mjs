// rodar.mjs: roda uma ferramenta do editar-post. Se o ambiente (.editar-post/node_modules) ainda não existe, prepara antes.
//   node rodar.mjs <ferramenta> [args]      ex.: node rodar.mjs exportar j2-scooters/post-1 --etapa 1
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acharTrabalho } from '../lib/caminhos.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url));
const [nome, ...args] = process.argv.slice(2);
if (!nome) { console.log('Uso: node rodar.mjs <ferramenta> [args]'); process.exit(2); }
const script = join(AQUI, `${nome.replace(/\.mjs$/, '')}.mjs`);
if (!existsSync(script)) { console.error(`Ferramenta não encontrada: ${script}`); process.exit(2); }
const SEM_AMBIENTE = new Set(['diagnostico', 'preparar', 'kit-marca', 'variar-estilo']);
if (!SEM_AMBIENTE.has(nome)) {
  try {
    const t = acharTrabalho();
    if (!existsSync(join(t, '.editar-post', 'node_modules'))) {
      console.log('O ambiente ainda não existe: preparando...');
      const p = spawnSync(process.execPath, [join(AQUI, 'preparar.mjs')], { stdio: 'inherit' });
      if (p.status) process.exit(p.status);
    }
  } catch { /* fora de uma pasta de trabalho: a ferramenta explica */ }
}
const r = spawnSync(process.execPath, [script, ...args], { stdio: 'inherit' });
process.exit(r.status ?? 1);
