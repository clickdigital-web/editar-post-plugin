# Motor `gemini-api` — API do Google (pago por imagem)

O Nano Banana pela API do Google. **Cobra cada imagem** (os modelos de imagem não têm faixa grátis) e a chave é separada da assinatura do Google AI. Fica `"ativo": false` até o usuário decidir usar.

## A chave (o usuário faz; você nunca vê o valor)
1. Confira a documentação atual em ai.google.dev/gemini-api/docs (criar chave, faturamento, preços) e passe o passo a passo curto: criar a chave no Google AI Studio (aistudio.google.com), ativar o faturamento no projeto da chave, e **pôr um teto de gasto** no Google Cloud (orçamento com alerta).
2. O usuário cola a chave no `.env` da pasta de trabalho, numa linha `GEMINI_API_KEY=...` (modelo em `.env.example` do plugin). Você **não abre, não lê e não mostra** o `.env`.
3. `node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" imagem checar --motor gemini-api` diz se a chave está lá (só o tamanho, nunca o valor).

## Gerar
```
node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" imagem gerar <cliente>/post-N --motor gemini-api --prompt-arquivo <cliente>/post-N/prompts/<nome>.txt [--ref <foto>]... --formato 4x5 [--modelo barato|pro]
```
- `barato` (Nano Banana 2.1) ou `pro` (Nano Banana Pro, o mais fiel para rosto e edição). Sem `--pode`: só a linha `CUSTO cerca de US$ …` (tabela de out/2026 do kit; confira o preço atual) e código 4. Diga o valor e peça "pode?".
- Até 14 referências; a primeira é a editada.
- `FALHOU gemini-api: <motivo>`: chave inválida, saldo acabou, limite por minuto (429), modelo saiu do ar (404: confira o nome atual na documentação e passe `--modelo <id>`).

No fim da peça, some o que foi gasto e anote no `projeto.md`.
