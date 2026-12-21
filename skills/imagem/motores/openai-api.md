# Motor `openai-api` — API de imagens da OpenAI (pago; ainda não testado na Click)

A Images API da OpenAI (`POST /v1/images/generations`, e `/v1/images/edits` quando há referência), modelo `gpt-image-2`, qualidade média. **Cobra por token de imagem** na conta da API, que é separada da assinatura do ChatGPT — para usar o plano do ChatGPT sem custo extra, o motor é o `codex`. Fica `"ativo": false` e `"testado": false` até a primeira geração real dar certo.

## A chave (o usuário faz; você nunca vê o valor)
1. Confira na documentação atual (platform.openai.com/docs) como criar a chave, pôr crédito e um limite de gasto mensal; passe o passo a passo curto.
2. O usuário cola no `.env` da pasta de trabalho: `OPENAI_API_KEY=...`. Você não abre nem mostra o `.env`.
3. `node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" imagem checar --motor openai-api`.

## Gerar
```
node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" imagem gerar <cliente>/post-N --motor openai-api --prompt-arquivo <cliente>/post-N/prompts/<nome>.txt [--ref <foto>]... --formato 4x5
```
Sem `--pode`: a linha `CUSTO` e código 4 — consulte o preço atual em platform.openai.com/docs/pricing, diga uma estimativa ao usuário e peça "pode?". Tamanhos: 1024×1280 (4:5), 1024×1024 (1:1), 1024×1824 (9:16); a peça usa a imagem como assunto, então o tamanho basta. Depois do primeiro uso bom, marque `"testado": true` em `motores.json`.
