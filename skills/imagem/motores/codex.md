# Motor `codex` — Codex CLI com o login do ChatGPT (limite do plano)

O Codex CLI da OpenAI gera imagem com a ferramenta embutida (`image_gen`, modelo gpt-image) usando o **login do ChatGPT**, sem chave de API. Consome o limite do plano ChatGPT (Plus ou maior; o plano grátis não tem). Há relatos de o limite acabar cedo: a falha é tratada como qualquer outra (próximo motor, perguntando antes).

## Instalar e logar
1. `node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" imagem checar --motor codex`.
2. Não instalado: instale pelo método oficial (confira em developers.openai.com/codex antes; hoje `npm install -g @openai/codex`). Você instala.
3. Sem login: o **usuário** roda `codex login` num terminal e entra com a conta do ChatGPT no navegador (você nunca digita senha). Rode o `checar` de novo até aparecer "logado".

## Gerar
```
node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" imagem gerar <cliente>/post-N --motor codex --prompt-arquivo <cliente>/post-N/prompts/<nome>.txt [--ref <foto>]... --formato 4x5
```
- Sem `--pode` a ferramenta só mostra `CUSTO consome o limite do plano do ChatGPT…` e sai com código 4: diga isso ao usuário e, com o "pode?", rode de novo com `--pode`.
- Ela roda `codex exec` numa pasta temporária isolada, com as referências copiadas, e recolhe o PNG (`./resultado.png` ou o mais novo em `~/.codex/generated_images/`). Pode levar alguns minutos: rode em segundo plano.
- `GERADA <arquivo>` = pronto e registrado. `FALHOU codex: <motivo>` + `PROXIMO <motor>` = registrado como falha; motivos comuns: "limite do plano do ChatGPT atingido", "login do Codex vencido" (o usuário roda `codex login` de novo), "terminou sem imagem" (o plano pode não ter geração de imagem).

Rosto de pessoa: o Codex edita a partir da foto real anexada, mas a fidelidade não foi medida na Click; use o motor de rosto do cliente (`post.motores.rosto`) quando houver.
