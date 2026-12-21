# Fase 0 — Diagnóstico e preparação do ambiente

Objetivo: deixar tudo pronto **sozinho**, antes de tocar na peça.

## Passos

1. `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" diagnostico`, rodado da pasta de trabalho. Pasta nova ("Não achei a pasta de trabalho"): com o ok do usuário de que esta é a pasta, `diagnostico --aqui` cria `.editar-post/` nela. Ele grava `.editar-post/diagnostico.json`; se ele tem menos de 1 dia e estava `PRONTO`, siga direto).
2. Para cada `XX` (obrigatório faltando), resolva você mesmo, na ordem:
   - **Node 22+**: winget no Windows (`winget install OpenJS.NodeJS.LTS`), brew no macOS. No Windows, depois do winget o PATH só atualiza num shell novo: rode o próximo comando com o caminho completo.
   - **puppeteer / sharp / onnxruntime-node**: `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" preparar` (instala em `.editar-post/` da pasta de trabalho; o puppeteer baixa um Chrome de algumas centenas de MB na 1ª vez — rode em segundo plano e avise o usuário).
3. **Modelos de recorte e profundidade** não são baixados aqui: só quando uma peça precisar (fase 5). A ferramenta responde `MODELO_FALTA <arquivo> <MB>` e sai com código 3; aí diga o tamanho e peça "pode?" antes de `recortar --baixar` ou `profundidade --baixar`.
4. **Motores de imagem**: `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" imagem checar` diz o que roda por script (Codex instalado e logado, chaves presentes — sem mostrar valor). Conectores (Magnific, HeyGen) e o Claude in Chrome você vê pela lista de ferramentas desta sessão (ToolSearch). Não peça nada agora: a configuração é na primeira imagem (fase 5, `/editar-post:imagem configurar`).
5. Rode o diagnóstico de novo até `PRONTO`. Registre no `projeto.md` (quando existir) o que foi instalado.

## Se algo falhar
Leia o erro, procure na documentação oficial da ferramenta, tente a alternativa oficial. Só depois de 2 tentativas diferentes explique ao usuário o que falta, com o passo a passo.
