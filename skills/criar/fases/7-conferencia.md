# Fase 7 — Conferência e prévia

Nada vai para o usuário antes disto. Siga `${CLAUDE_SKILL_DIR}/references/verificacao.md` (as listas de cada etapa, "Lado a lado" e "Mapas e conferência").

1. **Mapas**: `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" exportar <cliente>/post-N --mapas` e olhe cada tira (margens, construção, profundidade, desfoque, luz).
2. **Conferência**: `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" conferir <cliente>/post-N` → **zero erro**. Cada aviso se conserta ou se explica. Ela mede no DOM: texto cortado ou fora da margem, contraste, imagem que não carregou, fonte que não carregou, área segura do 9:16, grade do Reels. Jogo de anúncio: confere os três tamanhos.
3. **Carrossel contínuo**: a `larga.png` com `--zoom` em cada divisa.
4. **Teste de estilo com a capa final**: `teste-de-estilo <cliente>/post-N/exportacao/01.png <cliente>/marca/referencias` (grava em `conferir/`). Item "longe" que não é escolha da receita: volte à fase 6.
5. Depois de duas tentativas sem zerar erro ou sem explicar um "longe": diga ao usuário o que sobrou, com a linha do relatório.

## Mostrar
Mostre a folha do teste de estilo e a prévia (`conferir/previa.png`; no contínuo, também a `larga.png`). Diga em 3 linhas o que fez e por quê (a tese, o que veio da capa-base, o que mudou e por quê), o resultado da conferência e o que o teste ainda acha diferente. Pergunte o que ele mudaria, uma correção por vez.
- Correção de **lugar, tamanho ou giro**: ofereça o editor de arrastar (`/editar-post:ajustar`) em vez de adivinhar.
- Correção de estilo que vale sempre: regra 9, na hora (`visual.md`/`estilo.css` e `padrao.md`).

Prévia aprovada: registre em `projeto.md` e siga para a fase 8.
