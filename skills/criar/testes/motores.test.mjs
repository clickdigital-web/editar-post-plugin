import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { lerMotores, ordemPara, proximoMotor, registrar } from '../lib/motores.mjs';
import { resolverPeca } from '../lib/caminhos.mjs';
import { importarDep } from '../lib/dep.mjs';
import { criarTrabalhoTemp, criarPeca, FERRAMENTAS, rodar } from './ajudantes.mjs';

const CONFIG = { ordem: ['magnific', 'codex', 'entrega'], motores: { magnific: { ativo: true }, codex: { ativo: true }, entrega: { ativo: true } } };

test('sem motores.json: só o modo entrega', () => {
  const t = criarTrabalhoTemp();
  assert.deepEqual(lerMotores(t).ordem, ['entrega']);
});

test('ordemPara tira os proibidos e põe o motor do rosto primeiro', () => {
  assert.deepEqual(ordemPara(CONFIG, { post: { motores: { proibidos: ['codex'] } } }, 'geral'), ['magnific', 'entrega']);
  const cfg = { ...CONFIG, ordem: ['codex', 'heygen', 'magnific', 'entrega'], motores: { ...CONFIG.motores, heygen: { ativo: true } } };
  const rosto = ordemPara(cfg, { post: { motores: { rosto: 'magnific' } } }, 'rosto');
  assert.equal(rosto[0], 'magnific');
  assert.ok(!rosto.includes('heygen'), 'heygen não edita por referência');
  assert.ok(!ordemPara({ ...CONFIG, motores: { ...CONFIG.motores, codex: { ativo: false } } }, {}, 'geral').includes('codex'));
});

test('proximoMotor', () => {
  assert.equal(proximoMotor(['magnific', 'codex', 'entrega'], 'codex'), 'entrega');
  assert.equal(proximoMotor(['magnific', 'codex', 'entrega'], 'entrega'), null);
});

test('registrar: falha não entra nos créditos; sucesso entra', () => {
  const t = criarTrabalhoTemp();
  criarPeca(t, 'j2', 'post-1');
  const peca = resolverPeca('j2/post-1', t);
  registrar(peca, { motor: 'codex', modelo: 'gpt-image', prompt: 'p', refs: [], custo: 'plano', arquivo: null, ok: false, erro: 'limite' });
  assert.ok(!existsSync(join(peca.peca, 'creditos.md')));
  registrar(peca, { motor: 'magnific', modelo: 'Nano Banana Pro', prompt: 'p', refs: [], custo: '20 créditos', arquivo: 'imagens/capa.png', ok: true });
  const reg = JSON.parse(readFileSync(peca.registro, 'utf8'));
  assert.equal(reg.length, 2);
  assert.equal(reg[0].ok, false);
  assert.ok(reg[1].data);
  assert.match(readFileSync(join(peca.peca, 'creditos.md'), 'utf8'), /imagem \| magnific\/Nano Banana Pro \| \d{4}-\d{2}-\d{2} \| imagens\/capa\.png/);
});

function pecaComPrompt(t) {
  const p = criarPeca(t, 'j2', 'post-1');
  mkdirSync(join(p, 'prompts'), { recursive: true });
  writeFileSync(join(p, 'prompts', 'capa.txt'), 'uma scooter amarela num estúdio');
  writeFileSync(join(t, '.env'), 'GEMINI_API_KEY=chave-falsa-de-teste-com-mais-de-vinte-caracteres\n');
  return p;
}

test('gerar sem --pode mostra o custo e não gasta (sem rede)', () => {
  const t = criarTrabalhoTemp();
  pecaComPrompt(t);
  const r = rodar('imagem', ['gerar', 'j2/post-1', '--motor', 'gemini-api', '--prompt-arquivo', 'j2/post-1/prompts/capa.txt'], t, { EDITAR_POST_SEM_REDE: '1' });
  assert.equal(r.status, 4, r.stdout + r.stderr);
  assert.match(r.stdout, /^CUSTO /m);
  assert.ok(!(r.stdout + r.stderr).includes('chave-falsa'), 'nunca mostra a chave');
});

test('motor falhando: registra a falha e sugere o próximo', () => {
  const t = criarTrabalhoTemp();
  const p = pecaComPrompt(t);
  writeFileSync(join(t, 'motores.json'), JSON.stringify({ ordem: ['gemini-api', 'entrega'], motores: { 'gemini-api': { ativo: true }, entrega: { ativo: true } } }));
  const r = rodar('imagem', ['gerar', 'j2/post-1', '--motor', 'gemini-api', '--prompt-arquivo', 'j2/post-1/prompts/capa.txt', '--pode'], t, { EDITAR_POST_SEM_REDE: '1', EDITAR_POST_FALHA_SIMULADA: 'limite' });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /FALHOU gemini-api: limite/);
  assert.match(r.stdout, /PROXIMO entrega/);
  const reg = JSON.parse(readFileSync(join(p, 'imagens', 'registro.json'), 'utf8'));
  assert.equal(reg.at(-1).ok, false);
  assert.ok(!existsSync(join(p, 'creditos.md')));
});

const sharp = await importarDep('sharp');

test('esperar recebe a imagem entregue e converte para PNG', { skip: !sharp }, async () => {
  const t = criarTrabalhoTemp();
  const p = criarPeca(t, 'j2', 'post-1');
  const filho = spawn(process.execPath, [join(FERRAMENTAS, 'imagem.mjs'), 'esperar', 'j2/post-1', '--nome', 'capa', '--tempo', '20'], { cwd: t });
  let saida = '';
  filho.stdout.on('data', (d) => { saida += d; });
  filho.stderr.on('data', (d) => { saida += d; });
  const fim = new Promise((r) => filho.on('close', r));
  await new Promise((r) => setTimeout(r, 300));
  mkdirSync(join(p, 'imagens', 'entrada'), { recursive: true });
  await sharp({ create: { width: 64, height: 80, channels: 3, background: '#FFD400' } }).jpeg().toFile(join(p, 'imagens', 'entrada', 'gemini.jpg'));
  const cod = await fim;
  assert.equal(cod, 0, saida);
  const png = join(p, 'imagens', 'capa.png');
  assert.ok(existsSync(png));
  assert.equal((await sharp(png).metadata()).format, 'png');
  assert.equal(JSON.parse(readFileSync(join(p, 'imagens', 'registro.json'), 'utf8')).at(-1).motor, 'entrega');
});

test('esperar sem imagem: ESPERANDO_AINDA e código 5', () => {
  const t = criarTrabalhoTemp();
  criarPeca(t, 'j2', 'post-1');
  const r = rodar('imagem', ['esperar', 'j2/post-1', '--nome', 'capa', '--tempo', '1'], t);
  assert.equal(r.status, 5, r.stdout + r.stderr);
  assert.match(r.stdout, /ESPERANDO_AINDA/);
});
