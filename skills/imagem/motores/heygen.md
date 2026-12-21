# Motor `heygen` — conector HeyGen (créditos da assinatura; ainda não testado na Click)

Se a Click tiver o conector HeyGen ligado, ele gera imagem com os créditos da conta (ferramentas `get_image_models` e `create_image`). **Não edita a partir de foto de referência** do jeito que o rosto exige: fica fora para imagens com rosto de pessoa (a ordem de rosto já o tira). Fica `"ativo": false` e `"testado": false` até a primeira geração real dar certo.

1. Confira se as ferramentas existem nesta sessão (ToolSearch "heygen create_image"). Não existem: diga que o conector precisa ser ligado nas configurações do app e siga com o próximo motor.
2. `get_image_models` (não gasta) para ver os modelos e escolher um de foto realista; anote o nome em `motores.json` › heygen.
3. Antes de gerar, veja o custo em créditos (a descrição da ferramenta ou a conta: `get_credits_used`) e peça "pode?".
4. `create_image` com o prompt de `<cliente>/post-N/prompts/<nome>.txt` e a proporção do formato; espere o resultado (`get_image`), baixe para `<cliente>/post-N/imagens/<nome>.png` e registre como diz o SKILL.md da `/imagem`.
5. Primeiro uso bom: `"testado": true`.
