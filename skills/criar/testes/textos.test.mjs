import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILLS = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CRIAR = join(SKILLS, 'criar');
function mds(d) {
  return readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) return f === 'node_modules' || f === 'testes' ? [] : mds(p);
    return f.endsWith('.md') ? [p] : [];
  });
}
// Cada texto e a pasta que ${CLAUDE_SKILL_DIR} representa nele (a da sua skill).
const TEXTOS = mds(SKILLS).map((arq) => ({ arq, nome: relative(SKILLS, arq).replace(/\\/g, '/'), skill: join(SKILLS, relative(SKILLS, arq).split(/[\\/]/)[0]), txt: readFileSync(arq, 'utf8') }));

test('há textos para conferir', () => { assert.ok(TEXTOS.length >= 15, `só ${TEXTOS.length}`); });

test('nenhum texto tem marcador sem preencher', () => {
  for (const t of TEXTOS) assert.ok(!t.txt.includes('{{'), `${t.nome} tem {{`);
});

test('todo caminho ${CLAUDE_SKILL_DIR}/... existe', () => {
  for (const t of TEXTOS) {
    for (const m of t.txt.matchAll(/\$\{CLAUDE_SKILL_DIR\}\/([A-Za-z0-9_./-]+[A-Za-z0-9_-])/g)) {
      const p = resolve(t.skill, m[1]);
      assert.ok(existsSync(p), `${t.nome}: não existe ${m[1]}`);
    }
  }
});

test('toda ferramenta citada existe', () => {
  for (const t of TEXTOS) {
    for (const m of t.txt.matchAll(/rodar\.mjs"? +([a-z][a-z-]+)/g)) {
      assert.ok(existsSync(join(CRIAR, 'ferramentas', `${m[1]}.mjs`)), `${t.nome}: ferramenta ${m[1]} não existe`);
    }
  }
});

test('nenhum texto cita caminho do projeto do kit', () => {
  for (const t of TEXTOS) {
    for (const ruim of ['design/modelo', 'posts/<slug>', 'estilo/visual.md', 'quadro/', 'node ferramentas/']) {
      assert.ok(!t.txt.includes(ruim), `${t.nome} cita ${ruim}`);
    }
  }
});

test('cada SKILL.md tem name e description', () => {
  const skills = TEXTOS.filter((t) => t.nome.endsWith('/SKILL.md'));
  assert.ok(skills.length >= 1);
  for (const s of skills) {
    const fm = s.txt.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(fm, `${s.nome} sem frontmatter`);
    assert.match(fm[1], /^name: \S+/m, `${s.nome} sem name`);
    assert.match(fm[1], /^description: .{40,}/m, `${s.nome} sem description`);
  }
});

test('a skill criar aciona pelos pedidos de peça estática', () => {
  const d = readFileSync(join(CRIAR, 'SKILL.md'), 'utf8').match(/^description: (.*)$/m)[1].toLowerCase();
  for (const p of ['carrossel', 'post', 'capa', 'story', 'criativo', 'arte para instagram', 'anúncio estático']) assert.ok(d.includes(p), `description sem "${p}"`);
});

test('receita e visual têm as seções que as ferramentas leem', () => {
  const receita = readFileSync(join(CRIAR, 'modelos', 'receita.md'), 'utf8');
  assert.match(receita, /^## Assinatura de estilo$/m);
  for (const e of ['capa', 'estrutura', 'layout', 'destaque', 'imagem', 'cor', 'elementos', 'cta']) assert.match(receita, new RegExp(`^- ${e}:`, 'm'));
  const visual = readFileSync(join(CRIAR, 'modelos', 'visual.md'), 'utf8');
  for (const s of ['A ficha em código', 'O que NÃO aparece', 'Profundidade, luz e acabamento', 'Foto da pessoa', 'Regras que vieram dos seus ajustes']) assert.ok(visual.includes(`## ${s}`), `visual.md sem ## ${s}`);
});
