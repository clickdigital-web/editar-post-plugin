# editar-post Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Plugin `editar-post` do Claude Code que produz peças estáticas (carrossel, post, story, capa de Reels, criativo de anúncio) por cliente, com ficha de estilo medida, arte em HTML/CSS conferida e imagens pelos motores que a Click já assina.

**Architecture:** Repo irmão do `editar-video` (mesma organização por cliente, regras e fases com aprovação). As ferramentas e o modelo de arte do kit *Posts automáticos* entram em `skills/criar/` e passam a achar tudo por um módulo de caminhos (`lib/caminhos.mjs`) em vez da raiz do projeto do kit. Dependências pesadas (puppeteer, sharp, onnxruntime-node) ficam no ambiente `.editar-post/` da pasta de trabalho e são carregadas por `lib/dep.mjs`. Motores de imagem por script (`codex`, `gemini-api`, `openai-api`, `entrega`) ficam em `imagem.mjs`; os de conector/navegador (`magnific`, `heygen`, `navegador`) são guias que o Claude segue, com o mesmo registro.

**Tech Stack:** Node 22+ (ESM, `node:test`), puppeteer, sharp, onnxruntime-node; Codex CLI; skills em Markdown.

**Spec:** `docs/superpowers/specs/2026-12-21-editar-post-design.md`

**Fonte do kit (somente leitura):** `C:\Users\Click\Downloads\Posts-Automaticos-Kit (1)\Posts-Automaticos-Kit` — abaixo, `KIT/`. Referência de padrão: `C:\Users\Click\Documents\codes\editar-video-plugin` — abaixo, `VIDEO/`.

## Global Constraints

- Node 22+; só ESM (`.mjs`); sem Python neste plugin.
- Tudo grátis por padrão; qualquer custo é mostrado e só gasta com "pode?" do usuário.
- O Claude nunca lê, imprime ou pede o `.env`; scripts conferem chave com `--checar` sem mostrar o valor.
- Nenhum processo pesado em paralelo (PC de 4 núcleos desliga em CPU 100%): recorte, profundidade e render um de cada vez.
- Pasta de trabalho contém `.editar-post/`, `padrao-geral.md`, `CLAUDE.md`, `motores.json`, `<cliente>/marca/`, `<cliente>/post-N/`. Cliente = minúsculas com hífen.
- Textos para o usuário em português simples; nomes de arquivos, funções e mensagens dos scripts em português (como no kit e no vídeo).
- A IA gera só a imagem do assunto; texto, logo e layout são HTML/CSS.
- Rosto de pessoa só editando foto real de `marca/fotos/`.
- Licença MIT; o usuário autorizou reaproveitar código e texto do kit.
- Commits terminam com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Caminhos com espaço e acento (Windows `C:\Users\Click\Documents\edit-post`, cliente "Padaria São João") → o cliente vira `padaria-sao-joao` e o modelo abre por `file://` sem quebrar. Teste na Task 2 e na Task 4.
2. Ferramenta rodada de dentro da pasta do cliente ou da peça → acha a pasta de trabalho subindo de pasta. Teste na Task 2.
3. Marca sem `estilo.css` (ficha ainda não feita) → `preparar-peca` recusa com "a ficha de estilo do cliente não está pronta (fase 2)" em vez de renderizar com o estilo neutro. Teste na Task 4.
4. Rodar `preparar-peca` de novo numa peça existente → nunca sobrescreve `conteudo.js` nem imagens; só atualiza os arquivos do motor do modelo. Teste na Task 4.
5. Motor falhando no meio (limite do plano, login vencido, chave inválida) → nada é registrado como sucesso, e o próximo motor da ordem é sugerido, nunca chamado sozinho se custar diferente. Teste na Task 9.

---

## Estrutura de arquivos

```
.claude-plugin/plugin.json, marketplace.json
package.json                      {"type":"module","scripts":{"test":"node --test skills/criar/testes/"}}
README.md, LICENSE, .gitignore, .env.example, CHANGELOG.md
skills/criar/SKILL.md             fluxo completo (fases 0–8)
skills/criar/regras.md            núcleo comum (todas as skills leem)
skills/criar/fases/0-diagnostico.md … 8-exportacao.md
skills/criar/references/          técnica do kit adaptada (capa-intencional, composicao, regra-5-etapas, efeitos,
                                  profundidade, carrossel-infinito, recorte, verificacao, ler-referencias)
skills/criar/modelos/             padrao.md, padrao-geral.md, CLAUDE-trabalho.md, projeto.md, receita.md, visual.md,
                                  motores.json, brand.json
skills/criar/modelo/              modelo de arte do kit (modelo.html/js/css, estilo-neutro.css, larga.js, mapas.js,
                                  blocos-editor.js, conteudos/exemplo*.js, exemplo/)
skills/criar/lib/caminhos.mjs     achar trabalho, resolver cliente/peça
skills/criar/lib/dep.mjs          importar dependências do ambiente .editar-post/
skills/criar/lib/formatos.mjs     tamanhos e áreas seguras
skills/criar/lib/motores.mjs      ler motores.json, ordem, restrições, registro
skills/criar/ferramentas/         rodar.mjs, diagnostico.mjs, preparar.mjs, preparar-peca.mjs, exportar.mjs,
                                  conferir.mjs, ler-referencia.mjs, ler-texto.mjs, teste-de-estilo.mjs, recortar.mjs,
                                  profundidade.mjs, editor-carrossel.mjs, regras-do-editor.mjs, editor/editor.html,
                                  kit-marca.mjs, variar-estilo.mjs, imagem.mjs
skills/criar/testes/              *.test.mjs, ajudantes.mjs (pasta de trabalho temporária)
skills/marca/SKILL.md, skills/imagem/SKILL.md (+ motores/*.md), skills/ajustar/SKILL.md
```

Nos guias, `${CLAUDE_SKILL_DIR}` = `skills/criar`; nas skills irmãs, `${CLAUDE_SKILL_DIR}/../criar` (como no vídeo).

---

### Task 1: Esqueleto do plugin

**Files:**
- Create: `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `package.json`, `LICENSE`, `.gitignore`, `.env.example`, `CHANGELOG.md`, `README.md` (rascunho)
- Test: `skills/criar/testes/plugin.test.mjs`

**Interfaces:**
- Produces: `npm test` roda `node --test skills/criar/testes/`.

- [ ] **Step 1: Teste que falha** — `plugin.test.mjs`: `manifesto válido` lê `plugin.json` e confere `name === 'editar-post'`, `version === '0.1.0'`, `license === 'MIT'`; `marketplace aponta para o plugin` confere `name === 'click-post'` e `plugins[0].name === 'editar-post'`, `source === './'`.
- [ ] **Step 2:** `npm test` → FAIL (arquivo não existe).
- [ ] **Step 3:** Criar os arquivos espelhando `VIDEO/.claude-plugin/*` (author `Click`, keywords `post, carrossel, instagram, design, imagem`). `.gitignore` do vídeo trocando `.editar-video/`, `vid-*/` por `.editar-post/`, `post-*/`, e acrescentando `*.onnx`. `.env.example` com `GEMINI_API_KEY=` e `OPENAI_API_KEY=` comentadas (opcionais, pagas, com link oficial).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `editar-post 0.1.0: esqueleto do plugin`.

### Task 2: Caminhos (trabalho, cliente, peça)

**Files:**
- Create: `skills/criar/lib/caminhos.mjs`, `skills/criar/testes/ajudantes.mjs`
- Test: `skills/criar/testes/caminhos.test.mjs`

**Interfaces:**
- Produces:
  - `slugCliente(nome: string): string` — minúsculas, sem acento, espaços e símbolos → `-`.
  - `acharTrabalho(inicio = process.cwd()): string` — sobe até a pasta que tem `.editar-post/` ou `padrao-geral.md`; erro `Não achei a pasta de trabalho (com padrao-geral.md) a partir de <inicio>`.
  - `resolverPeca(arg: string, inicio?: string): Peca` onde `Peca = { trabalho, cliente, marca, peca, nome, pastaModelo, conteudo, imagens, entrada, prompts, conferir, editor, exportacao, registro }` (`nome` = `post-N`; `pastaModelo` = `<peca>/peca`; `conteudo` = `<peca>/peca/conteudos/conteudo.js`; `entrada` = `<peca>/imagens/entrada`; `registro` = `<peca>/imagens/registro.json`). `arg` aceita `j2-scooters/post-3`, caminho absoluto ou relativo, ou `.` dentro da peça.
  - `proximaPeca(trabalho, cliente): string` — `post-N` com N = maior existente + 1.
  - `criarTrabalhoTemp(): string` em `ajudantes.mjs` — pasta temporária com espaço e acento no nome, `padrao-geral.md` e `.editar-post/`.

- [ ] **Step 1: Testes que falham:**
  - `slugCliente('Padaria São João!') === 'padaria-sao-joao'`
  - `acharTrabalho` a partir de `<temp>/j2-scooters/post-1/imagens` devolve `<temp>`
  - `acharTrabalho` fora de qualquer trabalho lança erro com `padrao-geral.md` na mensagem
  - `resolverPeca('j2-scooters/post-1', temp).conteudo` termina em `post-1/peca/conteudos/conteudo.js`, e `resolverPeca('.', <temp>/j2-scooters/post-1)` dá o mesmo
  - `proximaPeca` com `post-1` e `post-3` existentes → `post-4`
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar em `caminhos.mjs` (só `node:path`, `node:fs`).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `caminhos: trabalho, cliente e peça`.

### Task 3: Ambiente (dependências, diagnóstico, lançador)

**Files:**
- Create: `skills/criar/lib/dep.mjs`, `skills/criar/ferramentas/rodar.mjs`, `diagnostico.mjs`, `preparar.mjs`
- Test: `skills/criar/testes/ambiente.test.mjs`

**Interfaces:**
- Consumes: `acharTrabalho`.
- Produces:
  - `importarDep(nome: string, trabalho?: string): Promise<any|null>` — resolve com `createRequire(join(trabalho,'.editar-post','package.json')).resolve(nome)` e `import(pathToFileURL(...))`; devolve `m.default ?? m`; `null` se não instalado. Fallback: import normal.
  - `preparar.mjs [--so puppeteer,sharp,onnxruntime-node]` — cria `.editar-post/package.json` (`{"private":true,"type":"module"}`) e roda `npm install --prefix .editar-post <pacotes>`; o modelo do recorte e o de profundidade **não** são baixados aqui (baixam com aviso na 1ª vez, Task 6).
  - `diagnostico.mjs [--json]` — linhas `OK|XX|--` para: Node ≥ 22, npm, puppeteer (+ Chrome dele), sharp, onnxruntime-node, codex CLI (`codex --version`), chaves `GEMINI_API_KEY`/`OPENAI_API_KEY` presentes (só presença, lendo o `.env` dentro do script sem imprimir), `motores.json`. Grava `.editar-post/diagnostico.json` e termina com `PRONTO` ou `FALTA: ...`.
  - `rodar.mjs <ferramenta> [args]` — roda `ferramentas/<ferramenta>.mjs` com `cwd` inalterado; se `.editar-post/node_modules` faltar, roda `preparar.mjs` antes.
- [ ] **Step 1: Testes que falham:** `importarDep('pacote-que-nao-existe', temp)` → `null`; `diagnostico --json` numa pasta temporária devolve objeto com chaves `node`, `puppeteer`, `codex`, `chaves` e `chaves.GEMINI_API_KEY === false` quando o `.env` tem `GEMINI_API_KEY=` vazio; a saída de texto do diagnóstico nunca contém o valor de uma chave preenchida (`.env` de teste com `GEMINI_API_KEY=segredo123` → saída sem `segredo123`).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS. Manual: `node skills/criar/ferramentas/preparar.mjs` numa cópia de `edit-post` instala as 3 dependências (rodar em segundo plano; leva minutos).
- [ ] **Step 5:** Commit `ambiente: dependências em .editar-post, diagnóstico e lançador`.

### Task 4: Modelo de arte, preparar-peca, exportar e conferir

**Files:**
- Create: `skills/criar/modelo/*` (cópia de `KIT/modelo/`, com `estilo.css` renomeado para `estilo-neutro.css`), `skills/criar/ferramentas/preparar-peca.mjs`, `exportar.mjs`, `conferir.mjs` (de `KIT/ferramentas/`)
- Test: `skills/criar/testes/peca.test.mjs`

**Interfaces:**
- Consumes: `resolverPeca`, `importarDep`.
- Produces:
  - `preparar-peca.mjs <cliente>/<post-N|novo> [--exemplo editorial|infinito|classico] [--formato 4x5]` — cria a peça (pastas da spec §6), copia os arquivos do motor do modelo para `<peca>/peca/` (sempre atualiza `modelo.*`, `larga.js`, `mapas.js`, `blocos-editor.js`), escreve `<peca>/peca/estilo.css` = `@import url("<caminho relativo>/marca/estilo.css");`, e cria `conteudos/conteudo.js` a partir do exemplo **só se não existir**. Sem `marca/estilo.css`: sai com código 2 e `a ficha de estilo do cliente não está pronta (fase 2)`. Imprime o caminho da peça.
  - `exportar.mjs <peca> [--etapa 1|3] [--so] [--zoom] [--mapas] [lado-a-lado|grade|cores|fontes ...]` — mesmas opções do kit; entrada pela `Peca`; finais em `exportacao/` (`01.png…`), etapas/zoom/mapas/prévia em `conferir/`. O `?c=` passa a ser `conteudo`.
  - `conferir.mjs <peca> [--so] [--json]` — igual ao kit, relatório em `conferir/conferencia.md`; código de saída 1 se houver erro.
- [ ] **Step 1: Testes que falham** (os que abrem navegador usam `{ skip: !(await importarDep('puppeteer')) }`):
  - `preparar-peca recusa marca sem ficha`: código 2 e a frase exata acima.
  - `preparar-peca não sobrescreve conteúdo`: grava `// meu` em `conteudo.js`, roda de novo, o arquivo continua `// meu`.
  - `exportar exemplo editorial`: com `marca/estilo.css` copiado de `estilo-neutro.css`, `exportar <peca>` gera `exportacao/01.png` de 1080×1350 (ler com `sharp().metadata()`), numa pasta de trabalho com espaço e acento no caminho.
  - `conferir exemplo sem erro`: `conferir <peca> --json` devolve `erros.length === 0`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Adaptar as três ferramentas: trocar `RAIZ`/`pastaModelo`/`base` por `resolverPeca(arg)`, `import('puppeteer'|'puppeteer-core')` por `importarDep`, `arte/` por `exportacao/`, comandos nas mensagens para `node rodar.mjs exportar <cliente>/post-N`.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `modelo de arte, preparar-peca, exportar e conferir por peça`.

### Task 5: Formatos (1:1, 9:16, capa de Reels, anúncio)

**Files:**
- Create: `skills/criar/lib/formatos.mjs`
- Modify: `skills/criar/modelo/modelo.js`, `larga.js`, `mapas.js`, `blocos-editor.js`, `modelo.css`; `ferramentas/exportar.mjs`, `conferir.mjs`, `preparar-peca.mjs`
- Test: `skills/criar/testes/formatos.test.mjs`

**Interfaces:**
- Produces: `FORMATOS` em `formatos.mjs`:
  `{ '4x5': {largura:1080, altura:1350, seguro:{topo:0, base:0}}, '1x1': {1080,1080, seguro 0/0}, '9x16': {1080,1920, seguro:{topo:250, base:340}}, 'reels': {1080,1920, seguro:{topo:250, base:340}, grade:['4x5','1x1']} }` e `ANUNCIO = ['1x1','4x5','9x16']`. `formato(id)` lança `formato desconhecido: <id> (use 4x5, 1x1, 9x16, reels)`.
  No conteúdo: `formato: '9x16'` (padrão `'4x5'`) ou `formatos: ['1x1','4x5','9x16']` (anúncio). O modelo expõe `window.FORMATO = {largura, altura}` e as variáveis CSS `--ed-largura`/`--ed-altura`; todo `1080`/`1350` literal de `modelo/*.js` e das ferramentas passa a vir daí (o `1080` de "escala de medida" em `ler-referencia`/`ler-texto` fica).
  Saída com vários formatos: `exportacao/<formato>/01.png`. `conferir` cobra a área segura como margem extra; `reels` também confere que título e assunto ficam dentro do recorte central 4:5 e 1:1.
- [ ] **Step 1: Testes que falham:** `formato('9x16').altura === 1920`; `formato('3x2')` lança com a mensagem acima; (com puppeteer) exportar o exemplo com `formato:'9x16'` gera PNG 1080×1920; com `formatos: ANUNCIO` gera as três pastas; `conferir` acusa erro quando um texto do exemplo é movido para `y: 100` num 9x16 (dentro da área segura do topo).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS; o teste 4x5 da Task 4 continua passando.
- [ ] **Step 5:** Commit `formatos: 1:1, 9:16, capa de Reels e jogo de anúncio`.

### Task 6: Medida, recorte e profundidade

**Files:**
- Create: `skills/criar/ferramentas/ler-referencia.mjs`, `ler-texto.mjs`, `teste-de-estilo.mjs`, `recortar.mjs`, `profundidade.mjs` (de `KIT/ferramentas/`)
- Test: `skills/criar/testes/medida.test.mjs`

**Interfaces:**
- Consumes: `acharTrabalho`, `resolverPeca`, `importarDep`.
- Produces (mesmas opções do kit; só mudam padrões e dependências):
  - `ler-referencia.mjs <img|pasta> [--saida]` — padrão de saída: `<cliente>/marca/medidas/` quando a entrada está dentro de `<cliente>/marca/`, senão a pasta da imagem.
  - `teste-de-estilo.mjs <capa.png> <refs...> [--saida]` — padrão: `<peca>/conferir/` quando a capa está em `<peca>/exportacao/`.
  - `recortar.mjs` e `profundidade.mjs` — modelos ONNX em `<trabalho>/.editar-post/modelos/`; download só depois de imprimir tamanho e pedir confirmação por `--baixar` (sem `--baixar`, sai com `MODELO_FALTA <nome> <MB>` e código 3, para o Claude pedir "pode?").
- [ ] **Step 1: Testes que falham:** com sharp instalado, gerar uma imagem sintética 1080×1350 (fundo `#0E0E0E`, retângulo `#FFD400`) e conferir que `ler-referencia` grava `<nome>.json` com `paleta[0].hex === '#0e0e0e'` (comparação sem caixa) e a cor de destaque `#ffd400`; `recortar.mjs foto.png` sem modelo baixado sai com código 3 e a linha `MODELO_FALTA`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Adaptar (trocar `RAIZ` e `import()` como na Task 4).
- [ ] **Step 4:** `npm test` → PASS. Manual (uma vez, com o usuário aprovando ~930 MB): `recortar.mjs --baixar` numa foto e `recortar.mjs conferir`.
- [ ] **Step 5:** Commit `medida das referências, teste de estilo, recorte e profundidade`.

### Task 7: Editor de arrastar e regras

**Files:**
- Create: `skills/criar/ferramentas/editor-carrossel.mjs`, `regras-do-editor.mjs`, `editor/editor.html` (de `KIT/ferramentas/`)
- Test: `skills/criar/testes/editor.test.mjs`

**Interfaces:**
- Consumes: `resolverPeca`, `importarDep`, `FORMATOS`.
- Produces: `editor-carrossel.mjs gerar|aplicar|comparar <peca> ...` e `regras-do-editor.mjs <peca>` com as opções do kit; arquivos em `<peca>/editor/`; histórico em `<cliente>/marca/ajustes-do-editor.json`; propostas em `<peca>/editor/regras-propostas.md` apontando para `marca/visual.md` › "Regras que vieram dos seus ajustes".
- [ ] **Step 1: Testes que falham (com puppeteer):** `gerar` no exemplo cria `editor/editor.html`; `aplicar --simular` com a mensagem de exemplo do kit (montar um `ajustes.txt` mínimo movendo o título 60 px para baixo) lista o bloco movido e não altera `conteudo.js`; sem `--simular`, `conteudo.js` ganha o trecho entre `// >>> ajustes do Editor` e `// <<<`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Adaptar.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `editor de arrastar e ajustes que viram regras`.

### Task 8: Kit de marca e variação de estilo

**Files:**
- Create: `skills/criar/ferramentas/kit-marca.mjs`, `variar-estilo.mjs`
- Test: `skills/criar/testes/marca.test.mjs`, `variar.test.mjs`

**Interfaces:**
- Consumes: `acharTrabalho`, `slugCliente`.
- Produces:
  - `kit-marca.mjs importar <zip|pasta|URL git> [--cliente nome] [--substituir]` — de uma pasta `.../edit-vid/<cliente>/marca` (reconhecida por ter `brand.json` e `padrao.md` com "Padrão de edição"): copia `brand.json`, `marca.md`, `prancha.png`, `assets/logo*`, `assets/fontes/`; **não** copia `padrao.md`, `efeitos/`, `assets/audio/`. De zip/git de um kit do próprio editar-post: copia tudo. Já existe e sem `--substituir`: sai com código 2. Com `--substituir`: o antigo vira `marca.bak`.
  - `kit-marca.mjs exportar <cliente>/marca` → `<cliente>-marca.zip` na pasta de trabalho (sem `fotos/` a menos que `--com-fotos`).
  - `kit-marca.mjs conferir <cliente>/marca` — lista faltas entre: `brand.json`, `marca.md`, `visual.md` (com a seção "A ficha em código"), `estilo.css`, `padrao.md`, `referencias/` não vazia; código 1 se faltar.
  - `variar-estilo.mjs <cliente> --atual post-N [--conferir] [--ultimos 3]` — lê `## Assinatura de estilo` (linhas `- eixo: valor`) das `receita.md`. Eixos: `capa, estrutura, layout, destaque, imagem, cor, elementos, cta`; listas: `elementos`. Parecida demais: mesma `capa` **e** mesma `estrutura` da anterior, ou ≥ 50% dos eixos iguais à anterior. Saída `PARECIDO_DEMAIS: <eixos>` e código 1; ok: `VARIADO`. Sem `--conferir`: histórico + catálogo de opções não usadas (catálogo da spec §10).
- [ ] **Step 1: Testes que falham:** importar de uma pasta temporária no formato do `edit-vid` não traz `padrao.md` nem `efeitos/` e traz `assets/fontes/x.ttf`; importar de novo sem `--substituir` → código 2; `conferir` numa marca sem `visual.md` → código 1 com `visual.md` na saída; `variar-estilo --conferir` com a anterior `capa: tipografica, estrutura: lista` e a atual igual → código 1; com só `cor` igual → `VARIADO`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar (zip com `tar -a` no Windows 10+/`zip` no Mac; git com `git clone --depth 1`).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `kit de marca (importa do edit-vid) e variação de estilo`.

### Task 9: Motores de imagem

**Files:**
- Create: `skills/criar/lib/motores.mjs`, `skills/criar/ferramentas/imagem.mjs`, `skills/criar/modelos/motores.json`
- Test: `skills/criar/testes/motores.test.mjs`

**Interfaces:**
- Consumes: `acharTrabalho`, `resolverPeca`.
- Produces:
  - `lerMotores(trabalho): Config` — lê `motores.json` (formato da spec §8; acrescentar por motor `"testado": true|false`); sem arquivo → `{ ordem: ['entrega'], motores: { entrega: { ativo: true } } }`.
  - `ordemPara(config, brand, uso: 'geral'|'rosto'): string[]` — ativos na ordem, sem os de `brand.post.motores.proibidos`; para `rosto`, `brand.post.motores.rosto` (se houver) vem primeiro e motores sem edição por referência (`navegador`, `entrega` continuam; `heygen` sai) seguem.
  - `proximoMotor(ordem, falhou: string): string|null`.
  - `registrar(peca: Peca, item: {motor, modelo, prompt, refs, custo, arquivo, ok, erro?})` — acrescenta em `registro.json` (lista) com `data` ISO; `ok:false` grava o erro e não toca `creditos.md`; `ok:true` acrescenta linha em `<peca>/creditos.md` (`imagem | motor/modelo | data | arquivo`).
  - `imagem.mjs` subcomandos:
    - `checar [--motor X]` — sem gastar: `gemini-api`/`openai-api` presença da chave; `codex` `codex --version` e `codex login status`.
    - `gerar <peca> --motor gemini-api|openai-api|codex --prompt-arquivo <txt> [--ref img]... [--formato 4x5] [--modelo] [--saida nome]` — imprime a estimativa (`CUSTO <texto>`) e só gera com `--pode` (sem ele: sai com código 4 depois da estimativa). Resultado em `<peca>/imagens/<saida>.png`, registrado. Falha → `registrar(ok:false)`, imprime `FALHOU <motor>: <motivo>` e `PROXIMO <motor|nenhum>`, código 1. `gemini-api` = código de `KIT/ferramentas/gerar-imagem.mjs` (tabela de modelos e preços dele); `openai-api` e `codex`: confirmar na documentação oficial atual (Context7/site) o endpoint, o modelo de imagem e as flags do `codex exec` antes de escrever; `codex` roda numa pasta temporária isolada com as referências copiadas e procura o PNG gerado ali.
    - `esperar <peca> --nome <saida> [--tempo 1800]` (motor `entrega`) — observa `<peca>/imagens/entrada/` até chegar `.png|.jpg|.jpeg|.webp`, converte para PNG com sharp se preciso, move para `imagens/<saida>.png`, registra com `motor:'entrega'`; tempo esgotado → `ESPERANDO_AINDA` e código 5.
- [ ] **Step 1: Testes que falham:**
  - `ordemPara` com ordem `['magnific','codex','entrega']` e `proibidos:['codex']` → `['magnific','entrega']`; com `uso:'rosto'` e `rosto:'magnific'` → começa por `magnific`.
  - `proximoMotor(['magnific','codex','entrega'],'codex') === 'entrega'`; do último → `null`.
  - `registrar` com `ok:false` não cria `creditos.md`; com `ok:true` cria a linha.
  - `gerar --motor gemini-api` sem `--pode` e com chave falsa no `.env` → código 4 e `CUSTO` na saída, sem rede (o teste troca `fetch` por um que falha se for chamado, via variável `EDITAR_POST_SEM_REDE=1` que o script respeita).
  - `gerar --motor gemini-api --pode` com `EDITAR_POST_FALHA_SIMULADA=limite` → código 1, `FALHOU gemini-api: limite`, `PROXIMO`, e `registro.json` com `ok:false`.
  - `esperar` com um `.jpg` criado em `entrada/` 300 ms depois do início → sai 0 e `imagens/capa.png` existe; com `--tempo 1` e nada → código 5.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `motores de imagem: ordem, registro, gemini-api, openai-api, codex e entrega`.

### Task 10: Skill `criar`, regras, fases, referências e modelos

**Files:**
- Create: `skills/criar/SKILL.md`, `regras.md`, `fases/0-diagnostico.md` … `8-exportacao.md`, `references/*.md` (de `KIT/skills/design-alto-padrao/references/`), `modelos/padrao.md`, `padrao-geral.md`, `CLAUDE-trabalho.md`, `projeto.md`, `receita.md`, `visual.md`, `brand.json`
- Test: `skills/criar/testes/textos.test.mjs`

**Interfaces:**
- Consumes: todos os comandos das Tasks 2–9 (nomes e opções exatamente como nas Interfaces delas), chamados como `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" <ferramenta> ...`.
- Produces: a descrição do `SKILL.md` aciona por "carrossel", "post", "capa", "story", "criativo", "arte para Instagram", "anúncio estático"; `regras.md` com as regras da spec §10 numeradas como no vídeo (1–10) mais as do kit; fases com os resultados e aprovações da tabela da spec §5; `receita.md` com a seção `## Assinatura de estilo` nos eixos da Task 8; `visual.md` com as seções do kit (por referência, padrão comum, capa-base, "Profundidade, luz e acabamento", "O que NÃO aparece", "A ficha em código", "Foto da pessoa", "Regras que vieram dos seus ajustes"). Conteúdo das fases: fase 2 = `references/ler-referencias.md` do kit; fase 3 = 3.0–3.5 do vídeo trocando vídeo por peça (busca na Biblioteca de Anúncios da Meta para anúncios de **imagem**, em vez de `baixar_referencia`) + "capa-intencional"; fase 5 = contrato da spec §8 apontando para `/editar-post:imagem`; fase 6 = `regra-5-etapas` + `composicao` + `efeitos`; fase 7 = `verificacao` + teste de estilo; fase 8 = exportação + atualização de `padrao.md`/`padrao-geral.md`.
- [ ] **Step 1: Testes que falham** (`textos.test.mjs`, lendo todos os `.md` de `skills/`):
  - nenhum contém `{{`
  - todo `${CLAUDE_SKILL_DIR}/<caminho>` citado existe (resolvendo `../criar` nas irmãs)
  - toda ferramenta citada em `rodar.mjs <nome>` existe em `ferramentas/<nome>.mjs`
  - nenhum cita caminho do projeto do kit (`design/modelo`, `posts/<slug>`, `estilo/visual.md`, `quadro/`)
  - cada `SKILL.md` tem frontmatter com `name` e `description`
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Escrever os textos.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `skill criar: regras, fases, referências e modelos`.

### Task 11: Skills `marca`, `imagem` e `ajustar`

**Files:**
- Create: `skills/marca/SKILL.md`, `skills/imagem/SKILL.md`, `skills/imagem/motores/magnific.md`, `heygen.md`, `codex.md`, `navegador.md`, `entrega.md`, `gemini-api.md`, `openai-api.md`, `skills/ajustar/SKILL.md`
- Test: `textos.test.mjs` (já cobre)

**Interfaces:**
- Consumes: `kit-marca`, `imagem`, `editor-carrossel`, `regras-do-editor`, `lerMotores`.
- Produces: `marca` (criar/atualizar/importar — com o atalho "importar do edit-vid" procurando `../edit-vid/<cliente>/marca` — /exportar/conferir; criar = fase 2). `imagem` (`configurar`: pergunta uma vez quais assinaturas, detecta conectores pelo ToolSearch e `imagem.mjs checar`, grava `motores.json`; `gerar`/`editar`/`recortar` seguindo o contrato da spec §8). Guias por motor: `magnific` (do `KIT/09-magnific.md`: conectar como conector personalizado `https://mcp.magnific.com`, listar modelos sem gastar, estimar custo, Nano Banana Pro para rosto, sem "skin enhancer", baixar o resultado para `imagens/`, `registrar`); `heygen` (ferramentas `get_image_models`/`create_image`, marcado não testado); `codex` (instalar o CLI pelo método oficial, `codex login` feito pelo usuário, aviso de que consome o limite do ChatGPT); `navegador` (Claude in Chrome; usuário logado; colar prompt, subir referências, esperar, pedir "pode?" para baixar; nunca digitar senha; navegador embutido como alternativa); `entrega` (copiar prompt para a área de transferência com `Set-Clipboard`/`pbcopy`, abrir o site, rodar `imagem.mjs esperar` em segundo plano); `gemini-api` (do `KIT/08-nano-banana.md`, chave colada pelo usuário, pré-pago e teto); `openai-api` (equivalente, marcado não testado). `ajustar` = seção "Ajuste na mão" do `KIT/skills/design-alto-padrao/SKILL.md` com caminhos da peça e regras gravadas no `padrao.md`/`visual.md` do cliente.
- [ ] **Step 1:** Escrever os textos.
- [ ] **Step 2:** `npm test` → PASS.
- [ ] **Step 3:** Commit `skills marca, imagem e ajustar`.

### Task 12: Instalação local e motores reais (com o usuário)

**Files:**
- Modify: `README.md` (instalação local e uso), `skills/criar/modelos/motores.json` (`testado` conforme o resultado)

- [ ] **Step 1:** Instalar o plugin localmente (`claude plugin marketplace add C:\Users\Click\Documents\codes\editar-post-plugin` e `claude plugin install editar-post@click-post`; confirmar os comandos na documentação atual) e conferir que as 4 skills aparecem numa sessão nova em `edit-post`.
- [ ] **Step 2:** Em `edit-post`, rodar `/editar-post:imagem configurar` com o usuário: Magnific, ChatGPT, Google, chave do Gemini → `motores.json` com a ordem da spec §12.1.
- [ ] **Step 3:** Com "pode?" do usuário em cada um, gerar uma imagem de teste por motor: `magnific`, `codex`, `entrega` (Gemini), `navegador:gemini`, `gemini-api`. Esperado: PNG em `imagens/`, linha `ok:true` no `registro.json`, custo informado antes. Registrar o que falhou e corrigir antes de seguir.
- [ ] **Step 4:** Commit `motores testados com as assinaturas da Click`.

### Task 13: Peça-piloto supervisionada

- [ ] **Step 1:** Confirmar com o usuário o cliente e o pedido (proposta: carrossel da J2 Scooters).
- [ ] **Step 2:** Rodar `/editar-post:criar` do começo: importar a marca do `edit-vid`, ficha medida, receita, texto, imagem, 5 etapas, conferência zero erro, teste de estilo, exportação. Cada correção do usuário vira regra (no plugin, se for do fluxo; no `padrao.md`, se for do cliente).
- [ ] **Step 3:** Segunda peça do mesmo cliente para provar a variação (`variar-estilo --conferir` → `VARIADO`).
- [ ] **Step 4:** README final, `CHANGELOG.md` `0.1.0`, commit `editar-post 0.1.0: piloto aprovado`. Publicar no GitHub só com o "sim" do usuário.
