// kit-marca.mjs: importa, exporta e confere o kit de marca de um cliente.
//
//   node rodar.mjs kit-marca importar <zip | pasta | URL git> [--cliente nome] [--substituir]
//   node rodar.mjs kit-marca exportar <cliente>/marca [--com-fotos]
//   node rodar.mjs kit-marca conferir <cliente>/marca
//
// importar de uma marca do edit-vid (tem brand.json e padrao.md com "Padrão de edição"): traz a identidade
//   (brand.json, marca.md, prancha.png, assets/logo*, assets/fontes/) e deixa o que é de vídeo (padrao.md, efeitos/,
//   assets/audio/). De um kit do próprio editar-post (zip, pasta ou git): traz tudo.
//   Se o cliente já tem marca: sai com código 2. Com --substituir, a antiga vira <cliente>/marca.bak.
// exportar: <trabalho>/<cliente>-marca.zip, sem fotos/ (rostos de pessoas reais) a menos que --com-fotos.
// conferir: lista o que falta para produzir; código 1 se faltar algo.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { acharTrabalho, copiarPasta, slugCliente } from '../lib/caminhos.mjs';

const sair = (msg, cod = 1) => { console.error(msg); process.exit(cod); };
const args = process.argv.slice(2);
const opcao = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const flag = (k) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
const clienteDito = opcao('--cliente');
const substituir = flag('--substituir');
const comFotos = flag('--com-fotos');
const [acao, alvo] = args;
const USO = 'Uso:\n  node rodar.mjs kit-marca importar <zip|pasta|URL git> [--cliente nome] [--substituir]\n  node rodar.mjs kit-marca exportar <cliente>/marca [--com-fotos]\n  node rodar.mjs kit-marca conferir <cliente>/marca';
if (!['importar', 'exportar', 'conferir'].includes(acao) || !alvo) sair(USO);

let trabalho;
try { trabalho = acharTrabalho(); } catch (e) { sair(e.message); }

// No Windows, o tar do sistema (bsdtar) faz e abre zip; o tar do Git Bash, não. Tudo roda numa pasta temporária
// sem acento (o tar do Windows erra caminhos com acento) e o Node copia o resultado.
const WIN = process.platform === 'win32';
const TAR = WIN ? join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
const rodar = (cmd, a, cwd) => {
  const r = spawnSync(cmd, a, { cwd, encoding: 'utf8' });
  if (r.status !== 0) sair(`Falhou: ${cmd} ${a.join(' ')}\n${r.stderr || r.error?.message || ''}`);
};
const temp = () => mkdtempSync(join(tmpdir(), 'kit-marca-'));

function pastaDaMarca(arg) {
  const p = resolve(trabalho, arg.replace(/[\\/]+$/, ''));
  const m = basename(p) === 'marca' ? p : join(p, 'marca');
  if (!existsSync(m)) sair(`Não achei a marca em ${m}`);
  return m;
}

// ================================================================ conferir
if (acao === 'conferir') {
  const m = pastaDaMarca(alvo);
  const faltas = [];
  for (const f of ['brand.json', 'marca.md', 'estilo.css', 'padrao.md']) if (!existsSync(join(m, f))) faltas.push(f);
  if (!existsSync(join(m, 'visual.md'))) faltas.push('visual.md');
  else if (!/^## A ficha em código/m.test(readFileSync(join(m, 'visual.md'), 'utf8'))) faltas.push('visual.md (falta a seção "A ficha em código")');
  const refs = join(m, 'referencias');
  if (!existsSync(refs) || !readdirSync(refs).some((f) => /\.(png|jpe?g|webp)$/i.test(f))) faltas.push('referencias/ (sem imagens)');
  if (faltas.length) {
    console.log(`FALTA na marca ${m}:`);
    for (const f of faltas) console.log(`  - ${f}`);
    process.exit(1);
  }
  console.log(`PRONTA: ${m}`);
  process.exit(0);
}

// ================================================================ exportar
if (acao === 'exportar') {
  const m = pastaDaMarca(alvo);
  const cliente = basename(dirname(m));
  const t = temp();
  const palco = join(t, 'marca');
  copiarPasta(m, palco);
  if (!comFotos) rmSync(join(palco, 'fotos'), { recursive: true, force: true });
  const zipTemp = join(t, 'kit.zip');
  if (WIN) rodar(TAR, ['-a', '-cf', zipTemp, 'marca'], t);
  else rodar('zip', ['-rq', zipTemp, 'marca'], t);
  const destino = join(trabalho, `${cliente}-marca.zip`);
  copyFileSync(zipTemp, destino);
  rmSync(t, { recursive: true, force: true });
  console.log(`${destino}${comFotos ? '' : '  (sem fotos/; use --com-fotos para incluir)'}`);
  process.exit(0);
}

// ================================================================ importar
const t = temp();
let origem;
if (/^(https?:\/\/|git@)/.test(alvo)) {
  rodar('git', ['clone', '--depth', '1', alvo, 'repo'], t);
  origem = join(t, 'repo');
} else {
  const p = resolve(alvo);
  if (!existsSync(p)) sair(`Não achei ${p}`);
  if (statSync(p).isDirectory()) origem = p;
  else if (extname(p).toLowerCase() === '.zip') {
    copyFileSync(p, join(t, 'kit.zip'));
    mkdirSync(join(t, 'aberto'));
    rodar(TAR, ['-xf', join(t, 'kit.zip'), '-C', join(t, 'aberto')], t);
    origem = join(t, 'aberto');
  } else sair('Passe um .zip, uma pasta ou uma URL git.');
}
// O kit pode vir com a pasta marca/ dentro (zip do exportar, repositório) ou ser a própria marca.
if (!existsSync(join(origem, 'brand.json')) && existsSync(join(origem, 'marca', 'brand.json'))) origem = join(origem, 'marca');
if (!existsSync(join(origem, 'brand.json'))) sair(`Não achei brand.json em ${origem}: isso não parece um kit de marca.`);

const doVideo = existsSync(join(origem, 'padrao.md')) && /Padrão de edição/i.test(readFileSync(join(origem, 'padrao.md'), 'utf8'));
let nome = clienteDito;
if (!nome) {
  if (basename(origem) === 'marca') nome = basename(dirname(origem));
  else if (/-marca\.zip$/i.test(alvo)) nome = basename(alvo).replace(/-marca\.zip$/i, '');
  else sair('Diga o cliente: --cliente "Nome do cliente"');
}
const cliente = slugCliente(nome);
const destino = join(trabalho, cliente, 'marca');
if (existsSync(destino)) {
  if (!substituir) sair(`${cliente} já tem marca (${destino}). Para trocar, rode de novo com --substituir (a atual vira marca.bak, ou marca.bak-2, -3... sem apagar backup antigo).`, 2);
  let bak = join(trabalho, cliente, 'marca.bak');
  for (let n = 2; existsSync(bak); n++) bak = join(trabalho, cliente, `marca.bak-${n}`);
  renameSync(destino, bak);
  console.log(`A marca anterior foi guardada em ${bak}`);
}

if (doVideo) {
  mkdirSync(destino, { recursive: true });
  for (const f of ['brand.json', 'marca.md', 'prancha.png']) if (existsSync(join(origem, f))) copyFileSync(join(origem, f), join(destino, f));
  const assets = join(origem, 'assets');
  if (existsSync(assets)) {
    mkdirSync(join(destino, 'assets'), { recursive: true });
    for (const f of readdirSync(assets)) {
      const o = join(assets, f);
      if (/^logo/i.test(f) && statSync(o).isFile()) copyFileSync(o, join(destino, 'assets', f));
      else if (/^logo/i.test(f) || f === 'fontes') copiarPasta(o, join(destino, 'assets', f));
    }
  }
  console.log(`Identidade importada do edit-vid para ${destino}`);
  console.log('  Ficou de fora (é de vídeo): padrao.md, efeitos/, assets/audio/. A ficha de estilo estática (visual.md, estilo.css) é feita na fase 2.');
} else {
  copiarPasta(origem, destino);
  rmSync(join(destino, '.git'), { recursive: true, force: true });
  console.log(`Kit de marca importado para ${destino}`);
}
rmSync(t, { recursive: true, force: true });
