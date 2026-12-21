// preparar-peca.mjs: cria (ou atualiza) a pasta de uma peça e a mesa do modelo de arte dentro dela.
//
//   node preparar-peca.mjs <cliente>/novo [--exemplo editorial|infinito|classico] [--formato 4x5]
//   node preparar-peca.mjs <cliente>/post-N            atualiza os arquivos do modelo (nunca o conteúdo)
//
// Monta <peca>/peca/: modelo.html/js/css, larga.js, mapas.js, blocos-editor.js e exemplo/ (sempre atualizados a partir do
// plugin), estilo.css (um @import do estilo.css da marca, que é a ficha de estilo em código) e conteudos/conteudo.js
// (só se ainda não existe: é o trabalho da peça). As imagens da peça ficam em <peca>/imagens/ (o modelo procura lá).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { acharTrabalho, copiarPasta, proximaPeca, resolverPeca, slugCliente } from '../lib/caminhos.mjs';
import { formato as lerFormato } from '../lib/formatos.mjs';

const MODELO = join(dirname(fileURLToPath(import.meta.url)), '..', 'modelo');
const MOTOR = ['modelo.html', 'modelo.js', 'modelo.css', 'larga.js', 'mapas.js', 'blocos-editor.js'];
const EXEMPLOS = { editorial: 'exemplo-editorial.js', infinito: 'exemplo-infinito.js', classico: 'exemplo.js' };

const args = process.argv.slice(2);
const opcao = (k, padrao) => { const i = args.indexOf(k); return i < 0 ? padrao : args[i + 1]; };
const sair = (msg, cod = 2) => { console.error(msg); process.exit(cod); };
const alvo = args.find((a) => !a.startsWith('--') && !Object.keys(EXEMPLOS).includes(a) && a !== opcao('--formato'));
if (!alvo) sair('Uso: node preparar-peca.mjs <cliente>/novo|<cliente>/post-N [--exemplo editorial|infinito|classico] [--formato 4x5]');
const exemplo = opcao('--exemplo', 'editorial');
if (!EXEMPLOS[exemplo]) sair(`Exemplo desconhecido: ${exemplo} (use editorial, infinito ou classico).`);
const formato = opcao('--formato', null);
if (formato) { try { lerFormato(formato); } catch (e) { sair(e.message); } }

let trabalho;
try { trabalho = acharTrabalho(); } catch (e) { sair(e.message); }
let [cliente, nome] = alvo.replace(/\\/g, '/').split('/');
cliente = slugCliente(cliente);
if (!nome || nome === 'novo') nome = proximaPeca(trabalho, cliente);
const marca = join(trabalho, cliente, 'marca');
if (!existsSync(join(marca, 'estilo.css'))) {
  sair(`${cliente}: a ficha de estilo do cliente não está pronta (fase 2). Falta ${join(marca, 'estilo.css')}.`);
}

mkdirSync(join(trabalho, cliente, nome), { recursive: true });
const p = resolverPeca(`${cliente}/${nome}`, trabalho);
for (const d of [p.pastaModelo, join(p.pastaModelo, 'conteudos'), p.imagens, p.entrada, p.prompts, p.conferir, p.exportacao, join(p.peca, 'referencias')]) mkdirSync(d, { recursive: true });
for (const f of MOTOR) copyFileSync(join(MODELO, f), join(p.pastaModelo, f));
copiarPasta(join(MODELO, 'exemplo'), join(p.pastaModelo, 'exemplo'));
const rel = relative(p.pastaModelo, join(marca, 'estilo.css')).replace(/\\/g, '/');
writeFileSync(join(p.pastaModelo, 'estilo.css'), `/* O estilo do cliente: a ficha de estilo em código fica na marca. Não edite aqui. */\n@import url("${rel}");\n`);
if (!existsSync(p.conteudo)) {
  let txt = readFileSync(join(MODELO, 'conteudos', EXEMPLOS[exemplo]), 'utf8');
  if (formato) txt = txt.replace(/window\.CARROSSEL = \{/, (m) => `${m}
  formato: '${formato}', // 4x5, 1x1, 9x16 ou reels (jogo de anúncio: a chave formatos, com a lista dos tamanhos)`);
  writeFileSync(p.conteudo, txt);
  console.log(`conteúdo criado a partir de ${EXEMPLOS[exemplo]}`);
}
console.log(p.peca);
