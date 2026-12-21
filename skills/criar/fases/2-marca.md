# Fase 2 — Marca e ficha visual

Resultado: `<cliente>/marca/` com `brand.json`, `marca.md`, `visual.md` (a ficha medida) e `estilo.css` (a ficha em código). **Sem a ficha, a peça não começa**: o `preparar-peca` recusa com "a ficha de estilo do cliente não está pronta (fase 2)".

## Já existe?
`node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" kit-marca conferir <cliente>/marca`. Sem faltas e o usuário não pediu mudança: diga em uma linha que vai seguir a ficha e pule para a fase 3. Faltou só o `padrao.md`: segue (ele nasce na fase 3).

## Identidade (brand.json, marca.md, logo, fontes)
- Cliente com pasta no `edit-vid`: `kit-marca importar <trabalho do vídeo>/<cliente>/marca` traz a identidade e deixa o que é de vídeo.
- Cliente novo: colete do site e do Instagram (cores, fontes, logo, tom), preencha `brand.json` pelo modelo `${CLAUDE_SKILL_DIR}/modelos/brand.json` e escreva `marca.md` (quem é, público, tom, concorrentes, o que nunca fazer). Fontes com arquivo vão para `marca/assets/fontes/` com `origem: "local"`.

## A ficha visual (o estilo medido)
Siga `${CLAUDE_SKILL_DIR}/references/ler-referencias.md` inteiro. Em resumo:
1. **Referências**: 6 a 12 peças estáticas do próprio cliente que foram bem (e, se ele quiser, de perfis que admira) em `<cliente>/marca/referencias/`. Peça os arquivos; não baixe do Instagram com login.
2. **Medir cada uma**: `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" ler-referencia <cliente>/marca/referencias` (grava folhas e medidas em `<cliente>/marca/medidas/`; o modelo de profundidade é opcional — sem ele, use `--sem-planos`). Olhe cada folha.
3. **Fontes lado a lado** (`exportar fontes ...`) e **cores medidas** (`exportar cores ...`) até achar as iguais.
4. Escreva `visual.md` pelo modelo `${CLAUDE_SKILL_DIR}/modelos/visual.md` (capa-base, padrão comum, profundidade, o que NÃO aparece, a ficha em código, foto da pessoa) e `estilo.css` a partir de `${CLAUDE_SKILL_DIR}/modelo/estilo-neutro.css` com os valores medidos (uma variável `--ed-*` por linha, comentada).
5. **Rosto**: se o cliente aparece nas peças, peça 2 a 4 fotos reais recentes para `marca/fotos/`, preencha "Foto da pessoa" e grave em `brand.json` › `post.motores.rosto` o motor que ele autoriza para o rosto (e `proibidos`, se algum não pode).

## Aprovação
Mostre a ficha resumida e uma capa de teste no estilo (fase 6 rápida, etapa 1) ao lado das referências. Pergunte o que não parece com ele, uma coisa por vez. Aprovada: registre a data em `visual.md` › Confirmado e em `projeto.md`.
