// dep.mjs: carrega as dependências pesadas (puppeteer, sharp, onnxruntime-node) do ambiente da pasta de trabalho
// (<trabalho>/.editar-post/node_modules), instalado pelo preparar.mjs. Assim o plugin não precisa de node_modules próprio.
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { acharTrabalho } from './caminhos.mjs';

export function pastaAmbiente(trabalho) {
  return join(trabalho, '.editar-post');
}

export async function importarDep(nome, trabalho) {
  let t = trabalho;
  if (!t) { try { t = acharTrabalho(); } catch { t = null; } }
  if (t) {
    const pkg = join(pastaAmbiente(t), 'package.json');
    if (existsSync(pkg)) {
      try {
        const caminho = createRequire(pkg).resolve(nome);
        const m = await import(pathToFileURL(caminho).href);
        return m.default ?? m;
      } catch { /* não está no ambiente: tenta o import normal */ }
    }
  }
  try { const m = await import(nome); return m.default ?? m; } catch { return null; }
}
