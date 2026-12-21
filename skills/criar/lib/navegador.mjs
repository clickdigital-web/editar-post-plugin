// navegador.mjs: abre o Chrome sem janela para fotografar o modelo de arte (exportar, conferir, editor).
// Usa o puppeteer do ambiente (.editar-post/); sem ele, tenta o puppeteer-core com o Chrome do computador.
import { existsSync } from 'node:fs';
import { importarDep } from './dep.mjs';

const ARGS = ['--allow-file-access-from-files', '--font-render-hinting=none'];

function chromeDoComputador() {
  return process.env.CHROME || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    `${process.env.LOCALAPPDATA || ''}/Google/Chrome/Application/chrome.exe`,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((c) => c && existsSync(c));
}

export async function abrirNavegador(trabalho) {
  const local = chromeDoComputador();
  const puppeteer = await importarDep('puppeteer', trabalho);
  if (puppeteer) {
    try { return await puppeteer.launch({ headless: true, args: ARGS }); } catch (e) {
      if (!local) throw e;
      return puppeteer.launch({ headless: true, args: ARGS, executablePath: local });
    }
  }
  const core = await importarDep('puppeteer-core', trabalho);
  if (core && local) return core.launch({ headless: true, args: ARGS, executablePath: local });
  console.error('Falta o puppeteer. Rode: node rodar.mjs preparar');
  process.exit(1);
}
