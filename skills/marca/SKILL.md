---
name: marca
description: Cria, atualiza, importa (inclusive do edit-vid, a pasta do plugin de vídeo), exporta ou confere o kit de marca e a ficha visual de um cliente para peças estáticas — identidade (cores, fontes, logo, tom), a ficha de estilo medida nas referências (visual.md e estilo.css), as fotos reais para o rosto e o padrão de peças. Use quando o usuário pedir para montar, refazer, conferir, compartilhar ou trazer a marca, a identidade visual ou o estilo de um cliente, sem pedir uma peça.
argument-hint: "[criar|atualizar|importar|exportar|conferir] [cliente ou arquivo]"
---

# /marca — kit de marca e ficha visual do cliente

**Antes de tudo, leia `${CLAUDE_SKILL_DIR}/../criar/regras.md`.** Nesta skill, onde os guias dizem `${CLAUDE_SKILL_DIR}`, use `${CLAUDE_SKILL_DIR}/../criar`. As ferramentas rodam por `node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" <ferramenta> ...`.

Faça a "Base do cliente ao iniciar" de `regras.md`. Depois, conforme o pedido:

## criar / atualizar
É a fase 2 do `/criar`: siga `${CLAUDE_SKILL_DIR}/../criar/fases/2-marca.md` inteiro (identidade, referências medidas com `ler-referencia`, fontes e cores lado a lado, `visual.md` pelo modelo, `estilo.css` a partir do `estilo-neutro.css`, fotos reais para o rosto). Atualizar = refazer só a parte que mudou, com a data em `visual.md` › Confirmado; correção antiga não se apaga, vira "substituída em AAAA-MM-DD".

## importar
`node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" kit-marca importar <zip | pasta | URL git> [--cliente "Nome"] [--substituir]`
- **Do edit-vid (atalho):** se o usuário diz "pega a marca do vídeo" ou o cliente não tem pasta aqui, procure `../edit-vid/<cliente>/marca` (ao lado da pasta de trabalho; na Click, `C:\Users\Click\Documents\edit-vid`). A ferramenta reconhece a marca do vídeo e traz só a identidade (`brand.json`, `marca.md`, `prancha.png`, logo, fontes) — o `padrao.md`, os efeitos e o áudio são de vídeo e ficam lá. Depois diga o que falta para peças estáticas (a ficha visual: fase 2).
- Kit do próprio editar-post (zip do `exportar`, pasta ou repositório git): traz tudo.
- O cliente já tem marca aqui: a ferramenta sai com código 2. Pergunte se substitui; com o sim, `--substituir` guarda a antiga em `<cliente>/marca.bak` (se já existe, `marca.bak-2`, `-3`…; nenhum backup é apagado).

## exportar
`kit-marca exportar <cliente>/marca` → `<trabalho>/<cliente>-marca.zip`. **Sem** `fotos/` (rostos reais): só com `--com-fotos` e o sim explícito do usuário, porque o zip vai para outra pessoa.

## conferir
`kit-marca conferir <cliente>/marca` lista o que falta (`brand.json`, `marca.md`, `visual.md` com "A ficha em código", `estilo.css`, `padrao.md`, referências). Para cada falta, diga em uma linha como resolver (quase sempre: a fase 2, ou a 3 para o `padrao.md`).

Fale com o usuário em português simples, uma pergunta por vez, e mostre as folhas de medida e o lado a lado sempre que a decisão for visual.
