# Fase 6 — Montagem (regra das 5 etapas)

Resultado: `post-N/peca/conteudos/conteudo.js` montado e exportado em cada etapa.

## Preparar a peça
`node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" preparar-peca <cliente>/post-N --exemplo editorial --formato 4x5`
- `--exemplo editorial` (cards separados, no estilo do cliente) ou `infinito` (carrossel contínuo, se a ficha diz "Continuidade"). `classico` só se a ficha liga os elementos do estilo clássico.
- `--formato 4x5|1x1|9x16|reels`. Jogo de anúncio: troque no conteúdo a linha `formato:` por `formatos: ['1x1', '4x5', '9x16']`; o `exportar` e o `conferir` fazem os três e gravam em `exportacao/<formato>/`.
- Rodar de novo numa peça existente só atualiza os arquivos do motor do modelo: nunca sobrescreve o `conteudo.js` nem as imagens.
- No conteúdo, apague as linhas `fontes:` e o bloco `estilo: {...}` do exemplo (as fontes e o estilo vêm do `estilo.css` do cliente). Imagens: só o nome do arquivo de `post-N/imagens/`. Posições verticais pela altura do formato (`window.FORMATO.altura`), não por 1350 fixo.
- Como cada tipo de slide funciona e as opções de cada um: `${CLAUDE_SKILL_DIR}/references/modelo.md`.

## As 5 etapas
Siga `${CLAUDE_SKILL_DIR}/references/regra-5-etapas.md`, com `references/composicao.md` (capa, miolo, chamada, sequência, margens) e `references/efeitos.md`:
1. **Etapa 1** — `exportar <cliente>/post-N --etapa 1`: o mínimo bem feito, cada elemento no lugar e no tamanho. Olhe cada slide inteiro.
2. **Revisão** — diagramação, margens, a última linha de cada título, a intenção de cada elemento, e a capa ao lado das referências com medida: `teste-de-estilo <cliente>/post-N/conferir/etapa-1/01.png <cliente>/marca/referencias --saida <cliente>/post-N/conferir/etapa-1`. Cada item "longe" se conserta ou se explica pela ficha.
3. **Etapa 3** — `--etapa 3`: efeitos só onde as referências têm (desfoque, luz e vinheta por `references/profundidade.md`).
4. **Revisão** — para cada efeito, diga o motivo; sem motivo, sai. Etapa 1 e 3 lado a lado.
5. **Final** — sem `--etapa`: a textura da ficha (grão, meio-tom, só se as referências têm). Confira com `--zoom`. Leia a prévia em sequência.

Story e 9x16: nada de texto nas faixas de interface (250 px em cima, 340 embaixo) — a conferência acusa `fora-da-area-segura`. Capa de Reels: título e assunto dentro do recorte 4:5 e 1:1 do centro — a conferência acusa `fora-do-grid`.

Um export por vez (regra do PC). Registre no `projeto.md` o que foi decidido em cada etapa.
