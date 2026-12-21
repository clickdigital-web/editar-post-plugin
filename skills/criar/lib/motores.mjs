// motores.mjs: a ordem dos motores de imagem (motores.json da pasta de trabalho), as restrições do cliente
// (brand.json → post.motores) e o registro de cada geração (imagens/registro.json e creditos.md).
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';

const PADRAO = { ordem: ['entrega'], motores: { entrega: { ativo: true } } };
// Motores que não editam a partir de uma foto de referência: ficam fora quando a imagem tem rosto de pessoa real.
const SEM_REFERENCIA = new Set(['heygen']);

export function lerMotores(trabalho) {
  const arq = join(trabalho, 'motores.json');
  if (!existsSync(arq)) return structuredClone(PADRAO);
  const cfg = JSON.parse(readFileSync(arq, 'utf8').replace(/^\uFEFF/, ''));
  return { ...cfg, ordem: Array.isArray(cfg.ordem) ? cfg.ordem : PADRAO.ordem, motores: cfg.motores || {} };
}

// Os motores a tentar, na ordem. uso: 'geral' | 'rosto'.
export function ordemPara(config, brand = {}, uso = 'geral') {
  const regras = brand?.post?.motores || {};
  const proibidos = new Set(regras.proibidos || []);
  const ativo = (id) => config.motores?.[id]?.ativo !== false;
  let ordem = config.ordem.filter((id) => ativo(id) && !proibidos.has(id));
  if (uso === 'rosto') {
    ordem = ordem.filter((id) => !SEM_REFERENCIA.has(id));
    if (regras.rosto && !proibidos.has(regras.rosto)) ordem = [regras.rosto, ...ordem.filter((id) => id !== regras.rosto)];
  }
  return ordem;
}

export function proximoMotor(ordem, falhou) {
  const i = ordem.indexOf(falhou);
  if (i < 0) return ordem.find((id) => id !== falhou) ?? null;
  return ordem[i + 1] ?? null;
}

// item: { motor, modelo, prompt, refs, custo, arquivo, ok, erro? }
export function registrar(peca, item) {
  const data = new Date().toISOString();
  mkdirSync(dirname(peca.registro), { recursive: true });
  const lista = existsSync(peca.registro) ? JSON.parse(readFileSync(peca.registro, 'utf8')) : [];
  lista.push({ data, ...item, ...(item.ok ? {} : { erro: item.erro || 'sem motivo informado' }) });
  writeFileSync(peca.registro, `${JSON.stringify(lista, null, 2)}\n`);
  if (!item.ok) return;
  const creditos = join(peca.peca, 'creditos.md');
  if (!existsSync(creditos)) writeFileSync(creditos, '# Créditos\n\ntipo | origem | data | arquivo\n--- | --- | --- | ---\n');
  const arquivo = item.arquivo ? relative(peca.peca, join(peca.peca, item.arquivo)).replace(/\\/g, '/') : '';
  appendFileSync(creditos, `imagem | ${item.motor}/${item.modelo || '?'} | ${data.slice(0, 10)} | ${arquivo}\n`);
}
