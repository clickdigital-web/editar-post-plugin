// variar-estilo.mjs: a identidade fica, o estilo varia (regra 10).
// Lê a "Assinatura de estilo" das receitas das peças do cliente e diz se a peça atual repete a anterior.
//
//   node rodar.mjs variar-estilo <cliente> --atual post-N [--ultimos 3]            histórico + opções ainda não usadas
//   node rodar.mjs variar-estilo <cliente> --atual post-N --conferir               VARIADO ou PARECIDO_DEMAIS (código 1)
//
// A assinatura fica em <cliente>/post-N/receita.md:
//   ## Assinatura de estilo
//   - capa: tipografica
//   - estrutura: lista
//   - elementos: seta, selo          (lista: separada por vírgula)
//
// Parecido demais: mesma capa E mesma estrutura da peça anterior, ou metade ou mais dos eixos iguais à anterior.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { acharTrabalho, slugCliente } from '../lib/caminhos.mjs';

const EIXOS = ['capa', 'estrutura', 'layout', 'destaque', 'imagem', 'cor', 'elementos', 'cta'];
const LISTAS = new Set(['elementos']);
// Opções conhecidas para sugerir o que ainda não foi usado (spec §10). Cor e cta dependem da marca: sem catálogo.
const CATALOGO = {
  capa: ['tipografica', 'foto recortada atravessando o titulo', 'foto inteira', 'objeto', 'colagem'],
  estrutura: ['lista', 'problema→solucao', 'antes/depois', 'mito x verdade', 'passo a passo', 'historia'],
  layout: ['grade', 'centralizado', 'assimetrico', 'continuo'],
  destaque: ['cor', 'sublinhado', 'caixa', 'tamanho', 'italico'],
  imagem: ['recorte', 'foto cheia', 'desfoque', 'duotone'],
};

const sair = (msg, cod = 1) => { console.error(msg); process.exit(cod); };
const args = process.argv.slice(2);
const opcao = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const conferir = args.includes('--conferir');
const atual = opcao('--atual');
const ultimos = Math.max(1, Number(opcao('--ultimos')) || 3);
const clienteDito = args.find((a, i) => !a.startsWith('--') && !['--atual', '--ultimos'].includes(args[i - 1]));
if (!clienteDito || !atual) sair('Uso: node rodar.mjs variar-estilo <cliente> --atual post-N [--conferir] [--ultimos 3]');

let trabalho;
try { trabalho = acharTrabalho(); } catch (e) { sair(e.message); }
const pastaCliente = join(trabalho, slugCliente(clienteDito));
if (!existsSync(pastaCliente)) sair(`Não achei o cliente ${pastaCliente}`);

const normal = (v) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function assinatura(peca) {
  const arq = join(pastaCliente, peca, 'receita.md');
  if (!existsSync(arq)) return null;
  const txt = readFileSync(arq, 'utf8');
  const sec = txt.match(/^## Assinatura de estilo\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m);
  if (!sec) return null;
  const a = {};
  for (const m of sec[1].matchAll(/^- *([a-zç]+) *: *(.+)$/gm)) {
    const eixo = normal(m[1]);
    if (!EIXOS.includes(eixo)) continue;
    a[eixo] = LISTAS.has(eixo) ? m[2].split(',').map(normal).filter(Boolean).sort().join(', ') : normal(m[2]);
  }
  return a;
}

const numero = (p) => Number(p.match(/^post-(\d+)$/)?.[1]);
const nAtual = numero(atual);
if (!nAtual) sair(`--atual precisa ser post-N (veio ${atual})`);
const anteriores = readdirSync(pastaCliente).filter((p) => numero(p) && numero(p) < nAtual).sort((a, b) => numero(b) - numero(a));
const historico = anteriores.map((p) => ({ peca: p, a: assinatura(p) })).filter((x) => x.a).slice(0, ultimos);

if (conferir) {
  const eu = assinatura(atual);
  if (!eu) sair(`A ${atual} não tem a seção "## Assinatura de estilo" na receita.md.`);
  const anterior = historico[0];
  if (!anterior) { console.log('VARIADO (primeira peça com assinatura)'); process.exit(0); }
  const iguais = EIXOS.filter((e) => eu[e] && anterior.a[e] && eu[e] === anterior.a[e]);
  const comparados = EIXOS.filter((e) => eu[e] && anterior.a[e]).length || 1;
  const capaEstrutura = iguais.includes('capa') && iguais.includes('estrutura');
  if (capaEstrutura || iguais.length / comparados >= 0.5) {
    console.log(`PARECIDO_DEMAIS: ${iguais.join(', ')}`);
    console.log(`(comparado com a ${anterior.peca}; mude ${capaEstrutura ? 'a capa ou a estrutura' : 'pelo menos um destes eixos'})`);
    process.exit(1);
  }
  console.log(`VARIADO (iguais à ${anterior.peca}: ${iguais.join(', ') || 'nenhum'})`);
  process.exit(0);
}

console.log(`Últimas peças de ${slugCliente(clienteDito)} (da mais recente):`);
if (!historico.length) console.log('  (nenhuma com assinatura ainda)');
for (const h of historico) console.log(`  ${h.peca}: ${EIXOS.filter((e) => h.a[e]).map((e) => `${e} ${h.a[e]}`).join(' · ')}`);
console.log('\nAinda não usadas nessas peças:');
for (const [eixo, opcoes] of Object.entries(CATALOGO)) {
  const usadas = new Set(historico.map((h) => h.a[eixo]).filter(Boolean));
  const livres = opcoes.filter((o) => !usadas.has(normal(o)));
  console.log(`  ${eixo}: ${livres.join(', ') || '(todas já usadas: repita a mais antiga)'}`);
}
