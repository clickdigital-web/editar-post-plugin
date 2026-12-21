// imagem.mjs: gera a imagem do assunto pelos motores que rodam por script, ou espera a imagem entregue à mão.
// Os motores por conector ou navegador (magnific, heygen, navegador) o Claude segue pelos guias em
// skills/imagem/motores/ e registra com o mesmo formato (lib/motores.mjs).
//
//   node rodar.mjs imagem checar [--motor codex|gemini-api|openai-api]        o que está pronto (não gasta nada)
//   node rodar.mjs imagem gerar <cliente>/post-N --motor gemini-api|openai-api|codex --prompt-arquivo <txt>
//        [--ref img]... [--formato 4x5] [--modelo apelido-ou-id] [--saida nome] [--uso rosto] [--pode]
//   node rodar.mjs imagem esperar <cliente>/post-N --nome <saida> [--tempo 1800]   (modo entrega)
//
// gerar mostra a estimativa (linha "CUSTO ...") e só gera com --pode: sem ele, sai com código 4.
// Recusa (código 6, antes do custo) motor proibido no brand.json do cliente, desligado no motores.json, ou foto do
// cliente (referência em <cliente>/marca/fotos/, ou --uso rosto) fora do motor de rosto que ele autorizou.
// Imagem com o mesmo nome não se perde: a anterior vai para imagens/anteriores/<nome>-<n>.png.
// Resultado: <peça>/imagens/<saida>.png, registrado em imagens/registro.json e creditos.md.
// Falhou: registra a falha, imprime "FALHOU <motor>: <motivo>" e "PROXIMO <motor|nenhum>", código 1.
// esperar: observa <peça>/imagens/entrada/; tempo esgotado → "ESPERANDO_AINDA", código 5.
//
// A chave das APIs pagas fica no .env da pasta de trabalho. Este script lê dali e nunca mostra o valor.
// Testes: EDITAR_POST_SEM_REDE=1 proíbe qualquer acesso à rede; EDITAR_POST_FALHA_SIMULADA=<motivo> finge a falha.
import { executar } from '../lib/executar.mjs';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, extname, isAbsolute, join, relative, resolve } from 'node:path';
import { acharTrabalho, resolverPeca } from '../lib/caminhos.mjs';
import { importarDep } from '../lib/dep.mjs';
import { formato as lerFormato } from '../lib/formatos.mjs';
import { lerMotores, ordemPara, proximoMotor, registrar } from '../lib/motores.mjs';

if (process.env.EDITAR_POST_SEM_REDE === '1') {
  globalThis.fetch = async () => { throw new Error('rede proibida (EDITAR_POST_SEM_REDE=1)'); };
}

const sair = (msg, cod = 1) => { console.error(msg); process.exit(cod); };
const args = process.argv.slice(2);
const refs = [];
const valores = {};
const flags = new Set();
const soltos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (['--pode', '--ajuda'].includes(a)) flags.add(a);
  else if (a === '--ref') refs.push(args[++i]);
  else if (a.startsWith('--')) valores[a.slice(2)] = args[++i];
  else soltos.push(a);
}
const [acao, alvo] = soltos;
const USO = 'Uso:\n  node rodar.mjs imagem checar [--motor X]\n  node rodar.mjs imagem gerar <cliente>/post-N --motor gemini-api|openai-api|codex --prompt-arquivo <txt> [--ref img]... [--formato 4x5] [--modelo m] [--saida nome] [--pode]\n  node rodar.mjs imagem esperar <cliente>/post-N --nome <saida> [--tempo 1800]';
if (!['checar', 'gerar', 'esperar'].includes(acao)) sair(USO);

let trabalho;
try { trabalho = acharTrabalho(); } catch (e) { sair(e.message); }

// ---------------------------------------------------------------- as chaves (do .env, nunca na tela)
const NOMES_CHAVE = { 'gemini-api': ['GEMINI_API_KEY', 'GOOGLE_API_KEY'], 'openai-api': ['OPENAI_API_KEY'] };
function lerChave(motor) {
  const nomes = NOMES_CHAVE[motor];
  const arq = join(trabalho, '.env');
  if (existsSync(arq)) {
    for (const linha of readFileSync(arq, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
      const m = linha.match(/^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*)\s*$/);
      if (!m || !nomes.includes(m[1])) continue;
      const valor = m[2].trim().replace(/^['"]|['"]$/g, '').trim();
      if (valor && !/^cole-a-sua-chave|^a-sua-chave/.test(valor)) return { valor, nome: m[1] };
    }
  }
  for (const n of nomes) if (process.env[n]) return { valor: process.env[n], nome: n };
  return null;
}

// ---------------------------------------------------------------- os motores por script
// Gemini (Nano Banana): tabela de modelos e preços do kit (gerar-imagem.mjs), US$ por imagem, out/2026.
// Documentação: https://ai.google.dev/gemini-api/docs/generate-content/image-generation · preços: .../pricing
const GEMINI = {
  barato: { id: 'gemini-nano-banana-2.1', nome: 'Nano Banana 2.1', preco: { '1K': 0.0336, '2K': 0.0504, '4K': 0.113 } },
  pro: { id: 'gemini-3-pro-image', nome: 'Nano Banana Pro', preco: { '1K': 0.134, '2K': 0.134, '4K': 0.24 } },
};
// OpenAI Images API (POST /v1/images/generations e /v1/images/edits), conferida em 2026-12-21 em
// developers.openai.com/api/reference/resources/images. Os modelos GPT image sempre devolvem base64.
// Tamanho: largura e altura divisíveis por 16, proporção entre 1:3 e 3:1.
const OPENAI_MODELO = 'gpt-image-2';
const TAMANHO_OPENAI = { '4:5': '1024x1280', '1:1': '1024x1024', '9:16': '1024x1824' };
const PROPORCAO = { '4x5': '4:5', '1x1': '1:1', '9x16': '9:16', reels: '9:16' };
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

const MOTORES = {
  'gemini-api': {
    custo({ modelo }) {
      const m = GEMINI[modelo] || GEMINI.barato;
      return { modelo: m.id, texto: `cerca de US$ ${m.preco['2K'].toFixed(3).replace('.', ',')} por imagem (${m.nome}, 2K; tabela de out/2026, confira em ai.google.dev/gemini-api/docs/pricing)` };
    },
    async gerar({ prompt, refs, proporcao, modelo }) {
      const chave = lerChave('gemini-api');
      if (!chave) throw new Error('falta a chave GEMINI_API_KEY no .env da pasta de trabalho');
      const m = GEMINI[modelo] || { id: modelo || GEMINI.barato.id };
      const partes = [{ text: prompt }, ...refs.map((r) => ({ inlineData: { mimeType: MIME[extname(r).toLowerCase()], data: readFileSync(r).toString('base64') } }))];
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m.id)}:generateContent`, {
        method: 'POST',
        headers: { 'x-goog-api-key': chave.valor, 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ role: 'user', parts: partes }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: proporcao, imageSize: '2K' } } }),
        signal: AbortSignal.timeout(240000),
      });
      const corpo = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(explicar(r.status, corpo?.error?.message));
      const imgs = (corpo.candidates?.[0]?.content?.parts || []).filter((p) => (p.inlineData || p.inline_data) && !p.thought);
      if (!imgs.length) throw new Error(`nenhuma imagem voltou (${corpo.promptFeedback?.blockReason || corpo.candidates?.[0]?.finishReason || 'sem motivo'})`);
      const img = imgs.at(-1).inlineData || imgs.at(-1).inline_data;
      return { buffer: Buffer.from(img.data, 'base64'), modelo: m.id };
    },
  },
  'openai-api': {
    custo({ modelo }) {
      return { modelo: modelo || OPENAI_MODELO, texto: `cobrado por token de imagem na conta da OpenAI (${modelo || OPENAI_MODELO}, qualidade média; confira em platform.openai.com/docs/pricing)` };
    },
    async gerar({ prompt, refs, proporcao, modelo }) {
      const chave = lerChave('openai-api');
      if (!chave) throw new Error('falta a chave OPENAI_API_KEY no .env da pasta de trabalho');
      const id = modelo || OPENAI_MODELO;
      const cab = { Authorization: `Bearer ${chave.valor}` };
      let r;
      if (refs.length) {
        const form = new FormData();
        form.append('model', id);
        form.append('prompt', prompt);
        form.append('size', TAMANHO_OPENAI[proporcao]);
        form.append('quality', 'medium');
        for (const ref of refs) form.append('image[]', new Blob([readFileSync(ref)], { type: MIME[extname(ref).toLowerCase()] }), basename(ref));
        r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: cab, body: form, signal: AbortSignal.timeout(300000) });
      } else {
        r = await fetch('https://api.openai.com/v1/images/generations', {
          method: 'POST',
          headers: { ...cab, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: id, prompt, n: 1, size: TAMANHO_OPENAI[proporcao], quality: 'medium' }),
          signal: AbortSignal.timeout(300000),
        });
      }
      const corpo = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(explicar(r.status, corpo?.error?.message));
      const b64 = corpo.data?.[0]?.b64_json;
      if (!b64) throw new Error('nenhuma imagem voltou');
      return { buffer: Buffer.from(b64, 'base64'), modelo: corpo.model || id };
    },
  },
  codex: {
    custo() {
      return { modelo: 'gpt-image (Codex)', texto: 'consome o limite do plano do ChatGPT (sem custo extra; o plano tem limite por período)' };
    },
    // O Codex CLI gera com a ferramenta de imagem embutida (image_gen) usando o login do ChatGPT, sem chave.
    // Roda numa pasta temporária isolada com as referências copiadas. A imagem sai em $CODEX_HOME/generated_images/
    // (padrão ~/.codex) e o pedido manda copiar para a pasta; procuramos nos dois lugares.
    async gerar({ prompt, refs, proporcao }) {
      if (process.env.EDITAR_POST_SEM_REDE === '1') throw new Error('rede proibida (EDITAR_POST_SEM_REDE=1): o Codex não é chamado');
      const pasta = mkdtempSync(join(tmpdir(), 'editar-post-codex-'));
      const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex');
      const geradas = join(codexHome, 'generated_images');
      const inicio = Date.now();
      const copias = refs.map((r, i) => { const d = join(pasta, `ref-${i + 1}${extname(r).toLowerCase()}`); copyFileSync(r, d); return d; });
      const pedido = [
        'Use a ferramenta de geração de imagem (image_gen) para criar UMA imagem, proporção ' + proporcao + '.',
        copias.length ? `As imagens anexadas são as referências (a primeira é a que deve ser editada, se o pedido for edição).` : '',
        'Não escreva código e não crie outros arquivos. Quando a imagem estiver pronta, copie o PNG final para ./resultado.png nesta pasta.',
        '', 'PEDIDO:', prompt,
      ].filter((l) => l !== null).join('\n');
      // O pedido vai pela entrada padrão ("-" logo depois de exec): na linha de comando, o cmd do Windows cortaria
      // tudo depois da 1ª quebra de linha, e o --image (que aceita vários valores) poderia engolir o texto.
      const a = ['exec', '-', '--skip-git-repo-check', '--sandbox', 'workspace-write', '-C', pasta];
      if (copias.length) a.push('--image', copias.join(','));
      let r;
      try { r = executar('codex', a, { timeout: 900000, entrada: pedido }); }
      catch (e) { throw new Error(`não deu para chamar o Codex: ${e.message}`); }
      const procurar = () => {
        if (existsSync(join(pasta, 'resultado.png'))) return join(pasta, 'resultado.png');
        if (!existsSync(geradas)) return null;
        const achadas = [];
        const andar = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); const s = statSync(p); if (s.isDirectory()) andar(p); else if (/\.png$/i.test(f) && s.mtimeMs >= inicio) achadas.push([s.mtimeMs, p]); } };
        andar(geradas);
        return achadas.sort((x, y) => y[0] - x[0])[0]?.[1] || null;
      };
      const arq = procurar();
      try {
        if (!arq) {
          const texto = `${r.stdout || ''}\n${r.stderr || ''}`;
          if (r.error?.code === 'ENOENT') throw new Error('o Codex CLI não está instalado (npm install -g @openai/codex)');
          if (/log ?in|not logged|unauthori[sz]ed|401/i.test(texto)) throw new Error('login do Codex vencido ou não feito (rode: codex login)');
          if (/usage limit|rate limit|limit reached|429/i.test(texto)) throw new Error('limite do plano do ChatGPT atingido');
          throw new Error(`o Codex terminou sem imagem (código ${r.status ?? r.signal}). Pode ser que o plano não tenha geração de imagem`);
        }
        return { buffer: readFileSync(arq), modelo: 'gpt-image (Codex)' };
      } finally { rmSync(pasta, { recursive: true, force: true }); }
    },
  },
};

function explicar(status, msg = '') {
  const dica = {
    400: 'o pedido foi recusado (opção errada ou chave inválida)', 401: 'chave inválida', 402: 'saldo da API acabou',
    403: 'a chave não tem permissão para este modelo', 404: 'modelo não existe ou saiu do ar', 429: 'limite atingido',
    500: 'erro do lado do serviço', 503: 'serviço sobrecarregado',
  }[status] || `erro ${status}`;
  return `${dica}${msg ? ` (${String(msg).slice(0, 200)})` : ''}`;
}

// ================================================================ checar
if (acao === 'checar') {
  const quais = valores.motor ? [valores.motor] : ['codex', 'gemini-api', 'openai-api'];
  for (const m of quais) {
    if (m === 'codex') {
      const v = executar('codex', ['--version']);
      if (v.status !== 0) { console.log('codex: FALTA (o Codex CLI não está instalado: npm install -g @openai/codex)'); continue; }
      const s = executar('codex', ['login', 'status']);
      const logado = s.status === 0 && !/not logged/i.test(`${s.stdout}${s.stderr}`);
      console.log(`codex: ${v.stdout.trim()} · ${logado ? `logado (${`${s.stdout}${s.stderr}`.trim().split('\n')[0]})` : 'SEM LOGIN (rode: codex login)'}`);
    } else if (NOMES_CHAVE[m]) {
      const c = lerChave(m);
      console.log(`${m}: ${c ? `chave presente (${c.nome}, ${c.valor.length} caracteres)` : `sem chave (${NOMES_CHAVE[m][0]} no .env)`} · pago por imagem`);
    } else console.log(`${m}: não roda por script (veja skills/imagem/motores/${m.split(':')[0]}.md)`);
  }
  process.exit(0);
}

let peca;
try { peca = resolverPeca(alvo); } catch (e) { sair(e.message); }

// Antes de gravar imagens/<nome>.png: a que já existe vai para imagens/anteriores/ e o registro passa a apontar para lá.
function guardarAnterior(nome) {
  const atual = join(peca.imagens, `${nome}.png`);
  if (!existsSync(atual)) return;
  const pasta = join(peca.imagens, 'anteriores');
  mkdirSync(pasta, { recursive: true });
  let n = 1;
  while (existsSync(join(pasta, `${nome}-${n}.png`))) n++;
  renameSync(atual, join(pasta, `${nome}-${n}.png`));
  if (existsSync(peca.registro)) {
    const reg = JSON.parse(readFileSync(peca.registro, 'utf8').replace(/^\uFEFF/, ''));
    for (const item of reg) if (item.arquivo === `imagens/${nome}.png`) item.arquivo = `imagens/anteriores/${nome}-${n}.png`;
    writeFileSync(peca.registro, JSON.stringify(reg, null, 2));
  }
}

// ================================================================ esperar (modo entrega)
if (acao === 'esperar') {
  const nome = valores.nome || sair('Diga o nome da imagem: --nome capa');
  const tempo = Math.max(1, Number(valores.tempo) || 1800) * 1000;
  const entrada = peca.entrada;
  mkdirSync(entrada, { recursive: true });
  console.log(`Esperando a imagem em ${entrada} (até ${tempo >= 60000 ? `${Math.round(tempo / 60000)} min` : `${tempo / 1000} s`})...`);
  const fim = Date.now() + tempo;
  const EXT = /\.(png|jpe?g|webp)$/i;
  let achada = null, tamanho = -1, pronta = false;
  while (Date.now() < fim) {
    const f = existsSync(entrada) ? readdirSync(entrada).filter((x) => EXT.test(x)).map((x) => join(entrada, x)).find((p) => statSync(p).isFile()) : null;
    if (f) {
      const s = statSync(f).size;
      if (f === achada && s === tamanho && s > 0) { pronta = true; break; } // parou de crescer: terminou de baixar
      achada = f; tamanho = s;
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  if (!pronta) { console.log('ESPERANDO_AINDA'); process.exit(5); }
  const destino = join(peca.imagens, `${nome}.png`);
  mkdirSync(peca.imagens, { recursive: true });
  guardarAnterior(nome);
  if (/\.png$/i.test(achada)) copyFileSync(achada, destino);
  else {
    const sharp = await importarDep('sharp');
    if (!sharp) sair('Falta o sharp para converter a imagem. Rode: node rodar.mjs preparar');
    await sharp(achada).png().toFile(destino);
  }
  // O original fica guardado (nada se perde): imagens/entrada/recebidas/
  const recebidas = join(entrada, 'recebidas');
  mkdirSync(recebidas, { recursive: true });
  renameSync(achada, join(recebidas, basename(achada)));
  registrar(peca, { motor: 'entrega', modelo: valores.modelo || 'entregue à mão', prompt: existsSync(join(peca.prompts, `${nome}.txt`)) ? relative(peca.peca, join(peca.prompts, `${nome}.txt`)).replace(/\\/g, '/') : null, refs: [], custo: 'a assinatura que o usuário usou', arquivo: `imagens/${nome}.png`, ok: true });
  console.log(`RECEBIDA ${destino}`);
  process.exit(0);
}

// ================================================================ gerar
const motor = valores.motor;
if (!MOTORES[motor]) sair(`Motor por script: gemini-api, openai-api ou codex (veio ${motor || 'nada'}). Os outros seguem o guia em skills/imagem/motores/.`);
if (!valores['prompt-arquivo']) sair('Falta --prompt-arquivo <peça>/prompts/<nome>.txt (o prompt fica gravado antes de gerar).');
const arqPrompt = resolve(trabalho, valores['prompt-arquivo']);
if (!existsSync(arqPrompt)) sair(`Não achei o prompt: ${arqPrompt}`);
const prompt = readFileSync(arqPrompt, 'utf8').replace(/^\uFEFF/, '').trim();
if (!prompt) sair(`O prompt está vazio: ${arqPrompt}`);
const refsAbs = refs.map((r) => resolve(trabalho, r));
for (const r of refsAbs) {
  if (!existsSync(r)) sair(`Não achei a referência: ${r}`);
  if (!MIME[extname(r).toLowerCase()]) sair(`Referência em formato não aceito: ${r} (use PNG, JPG ou WEBP)`);
}
let brand = {};
try { brand = JSON.parse(readFileSync(join(peca.marca, 'brand.json'), 'utf8').replace(/^\uFEFF/, '')); } catch { /* sem brand.json: sem restrição */ }
const regrasCliente = brand?.post?.motores || {};
const fotos = join(peca.marca, 'fotos');
const uso = valores.uso === 'rosto' || refsAbs.some((r) => { const x = relative(fotos, r); return !!x && !x.startsWith('..') && !isAbsolute(x); }) ? 'rosto' : 'geral';
if ((regrasCliente.proibidos || []).includes(motor)) sair(`RECUSADO: o motor ${motor} é proibido para este cliente (brand.json › post.motores.proibidos). Use outro da ordem.`, 6);
if (lerMotores(trabalho).motores?.[motor]?.ativo === false) sair(`RECUSADO: o motor ${motor} está desligado no motores.json. Só ligue com o ok do usuário (/editar-post:imagem configurar).`, 6);
if (uso === 'rosto' && regrasCliente.rosto && regrasCliente.rosto !== motor) sair(`RECUSADO: foto/rosto do cliente só vai para o motor autorizado (${regrasCliente.rosto}, brand.json › post.motores.rosto). Use esse, ou pergunte ao usuário antes de mudar.`, 6);
let fmt;
try { fmt = lerFormato(valores.formato || '4x5'); } catch (e) { sair(e.message); }
const proporcao = PROPORCAO[fmt.id];
const saida = valores.saida || basename(arqPrompt, extname(arqPrompt));
const estimativa = MOTORES[motor].custo({ modelo: valores.modelo });
console.log(`Motor: ${motor} · ${estimativa.modelo} · ${proporcao} · ${refsAbs.length} referência(s) → ${join(peca.imagens, `${saida}.png`)}`);
console.log(`CUSTO ${estimativa.texto}`);
if (!flags.has('--pode')) {
  console.log('Nada foi gerado. Mostre o custo ao usuário e, com o "pode?" dele, rode de novo com --pode.');
  process.exit(4);
}

const base = { motor, modelo: estimativa.modelo, prompt: relative(peca.peca, arqPrompt).replace(/\\/g, '/'), refs: refsAbs.map((r) => relative(peca.peca, r).replace(/\\/g, '/')), custo: estimativa.texto };
try {
  if (process.env.EDITAR_POST_FALHA_SIMULADA) throw new Error(process.env.EDITAR_POST_FALHA_SIMULADA);
  const r = await MOTORES[motor].gerar({ prompt, refs: refsAbs, proporcao, modelo: valores.modelo });
  mkdirSync(peca.imagens, { recursive: true });
  const destino = join(peca.imagens, `${saida}.png`);
  guardarAnterior(saida);
  const sharp = await importarDep('sharp');
  if (sharp) await sharp(r.buffer).png().toFile(destino); else writeFileSync(destino, r.buffer);
  registrar(peca, { ...base, modelo: r.modelo || base.modelo, arquivo: `imagens/${saida}.png`, ok: true });
  console.log(`GERADA ${destino}`);
} catch (e) {
  const motivo = e.name === 'TimeoutError' ? 'o serviço demorou demais para responder' : e.message;
  registrar(peca, { ...base, arquivo: null, ok: false, erro: motivo });
  const proximo = proximoMotor(ordemPara(lerMotores(trabalho), brand, uso), motor);
  console.log(`FALHOU ${motor}: ${motivo}`);
  console.log(`PROXIMO ${proximo || 'nenhum'}`);
  if (proximo) console.log('(pergunte ao usuário antes de usar o próximo se ele custar diferente)');
  process.exit(1);
}
