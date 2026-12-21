// caminhos.mjs: onde fica cada coisa na pasta de trabalho do editar-post.
//
//   <trabalho>/                  tem padrao-geral.md e .editar-post/ (o ambiente)
//   <trabalho>/<cliente>/marca/  o kit da marca
//   <trabalho>/<cliente>/post-N/ uma peça
//
// As ferramentas recebem a peça como "cliente/post-N", um caminho (absoluto ou relativo) ou "." dentro da peça.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

export function slugCliente(nome) {
  return String(nome)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const ehTrabalho = (p) => existsSync(join(p, '.editar-post')) || existsSync(join(p, 'padrao-geral.md'));

export function acharTrabalho(inicio = process.cwd()) {
  let p = resolve(inicio);
  for (;;) {
    if (ehTrabalho(p)) return p;
    const pai = dirname(p);
    if (pai === p) throw new Error(`Não achei a pasta de trabalho (com padrao-geral.md) a partir de ${resolve(inicio)}.`);
    p = pai;
  }
}

export function resolverPeca(arg, inicio = process.cwd()) {
  if (!arg) throw new Error('Diga a peça: cliente/post-N (ex.: j2-scooters/post-1).');
  const trabalho = acharTrabalho(inicio);
  const local = resolve(inicio, arg);
  // Caminho que existe (ou "." / absoluto) vale como está; senão, "cliente/post-N" a partir da pasta de trabalho.
  const abs = arg === '.' || isAbsolute(arg) || existsSync(local) ? local : join(trabalho, arg);
  const partes = relative(trabalho, abs).split(sep).filter(Boolean);
  if (partes.length < 2 || partes[0] === '..') throw new Error(`A peça precisa estar em <trabalho>/<cliente>/post-N: ${abs}`);
  const [cliente, nome] = partes;
  const peca = join(trabalho, cliente, nome);
  const pastaModelo = join(peca, 'peca');
  return {
    trabalho,
    cliente,
    marca: join(trabalho, cliente, 'marca'),
    peca,
    nome,
    pastaModelo,
    conteudo: join(pastaModelo, 'conteudos', 'conteudo.js'),
    imagens: join(peca, 'imagens'),
    entrada: join(peca, 'imagens', 'entrada'),
    prompts: join(peca, 'prompts'),
    conferir: join(peca, 'conferir'),
    editor: join(peca, 'editor'),
    exportacao: join(peca, 'exportacao'),
    registro: join(peca, 'imagens', 'registro.json'),
  };
}

export function proximaPeca(trabalho, cliente) {
  const pasta = join(trabalho, cliente);
  const nums = existsSync(pasta)
    ? readdirSync(pasta)
      .filter((n) => /^post-\d+$/.test(n) && statSync(join(pasta, n)).isDirectory())
      .map((n) => Number(n.slice(5)))
    : [];
  return `post-${(nums.length ? Math.max(...nums) : 0) + 1}`;
}

// Copia uma pasta inteira. (O fs.cpSync do Node 24 no Windows não copia nada quando o destino tem acento.)
export function copiarPasta(origem, destino) {
  mkdirSync(destino, { recursive: true });
  for (const n of readdirSync(origem)) {
    const o = join(origem, n), d = join(destino, n);
    if (statSync(o).isDirectory()) copiarPasta(o, d); else copyFileSync(o, d);
  }
}
