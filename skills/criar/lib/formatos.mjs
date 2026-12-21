// formatos.mjs: os tamanhos das peças. A largura é sempre 1080; muda a altura e a área segura (onde a interface do
// Instagram cobre a peça: no story e no Reels, o topo e a base).
export const FORMATOS = {
  '4x5': { largura: 1080, altura: 1350, seguro: { topo: 0, base: 0 } },
  '1x1': { largura: 1080, altura: 1080, seguro: { topo: 0, base: 0 } },
  '9x16': { largura: 1080, altura: 1920, seguro: { topo: 250, base: 340 } },
  // Capa de Reels: 9:16 no Reels, mas no grid do perfil aparece cortada no meio (4:5 e 1:1).
  reels: { largura: 1080, altura: 1920, seguro: { topo: 250, base: 340 }, grade: ['4x5', '1x1'] },
};
export const ANUNCIO = ['1x1', '4x5', '9x16'];

export function formato(id) {
  const f = FORMATOS[id];
  if (!f) throw new Error(`formato desconhecido: ${id} (use ${Object.keys(FORMATOS).join(', ')})`);
  return { id, ...f };
}

// O conteúdo diz o formato numa linha "formato: '9x16'" ou "formatos: ['1x1', '4x5', '9x16']" (jogo de anúncio).
// Sem nenhum dos dois: 4x5.
export function formatosDoConteudo(conteudo) {
  const texto = conteudo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  const lista = texto.match(/\bformatos\s*:\s*\[([^\]]*)\]/);
  if (lista) return [...lista[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => formato(m[1]).id);
  const um = texto.match(/\bformato\s*:\s*['"]([^'"]+)['"]/);
  return [um ? formato(um[1]).id : '4x5'];
}
