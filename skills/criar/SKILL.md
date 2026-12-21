---
name: criar
description: Cria uma peça estática completa (carrossel, post único, story, capa de Reels, criativo ou anúncio estático em 1:1, 4:5 e 9:16, arte para Instagram) no estilo medido do cliente, com o fluxo da Click — ambiente automático, ficha visual tirada das referências, receita que varia das últimas peças, texto, imagem do assunto pelo motor que a Click assina, montagem em HTML/CSS pela regra das 5 etapas, conferência com zero erro e exportação em PNG. Use quando o usuário pedir para criar, montar ou refazer um carrossel, post, capa, story, criativo ou arte para Instagram de um cliente. Se o pedido for só a marca/ficha do cliente, só gerar ou recortar uma imagem, ou só ajustar à mão uma peça pronta, use as skills marca, imagem ou ajustar.
argument-hint: "[cliente e pedido, ex.: j2-scooters carrossel sobre autonomia da bateria]"
---

# /criar — fluxo completo de peça estática

**Antes de tudo, leia `${CLAUDE_SKILL_DIR}/regras.md`** (organização por cliente, ferramentas, as regras e a base do cliente). Elas valem em todas as fases.

Você conduz a peça inteira, em fases, sempre nesta ordem. Cada fase tem um guia em `${CLAUDE_SKILL_DIR}/fases/`: **leia o guia da fase ao entrar nela** (não antes). As ferramentas ficam em `${CLAUDE_SKILL_DIR}/ferramentas/` e rodam pelo lançador `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" <ferramenta> ...`.

| Fase | Guia | Resultado | Aprovação do usuário |
|---|---|---|---|
| 0 Diagnóstico | `0-diagnostico.md` | Node 22+, dependências em `.editar-post/`, motores detectados | só plugins, logins e chaves |
| 1 Briefing | `1-briefing.md` | `post-N/projeto.md` (formato, tamanhos, objetivo, texto, CTA) | — |
| 2 Marca e ficha visual | `2-marca.md` | `marca/brand.json`, `marca.md`, `visual.md` (medida), `estilo.css` | **ficha** (1ª vez ou quando mudar) |
| 3 Referências e receita | `3-referencias.md` | `post-N/receita.md` com Assinatura de estilo diferente das últimas peças | **receita** |
| 4 Texto | `4-texto.md` | `post-N/texto.md` (cada slide + legenda + CTA) | **texto** |
| 5 Imagem | `5-imagem.md` | `post-N/imagens/` + `registro.json` | **motor e custo**; identidade lado a lado se houver rosto |
| 6 Montagem | `6-montagem.md` | `post-N/peca/conteudos/conteudo.js`, as 5 etapas | — |
| 7 Conferência e prévia | `7-conferencia.md` | `conferir/` com zero erro, teste de estilo, mapas | **prévia** |
| 8 Exportação | `8-exportacao.md` | `exportacao/01.png…`, `legenda.txt`, `creditos.md`; `padrao.md`/`padrao-geral.md` atualizados | — |

## Ao iniciar

1. Faça a "Base do cliente ao iniciar" de `regras.md` (diagnóstico, padrão geral, kit do cliente).
2. Descubra a peça: argumento do usuário, ou a `<cliente>/post-N/` mais recente sem `exportacao/` pronta, ou uma nova (`preparar-peca <cliente>/novo`, na fase 6). Se existir `projeto.md`, retome de onde parou: não refaça fase aprovada.
3. Siga as fases.

## Pedidos parciais
Há skills próprias para eles — use-as em vez de rodar o fluxo inteiro:
- só a identidade, a ficha visual ou o kit do cliente (criar, atualizar, importar do `edit-vid`, exportar, conferir) → `/editar-post:marca`
- só gerar, editar ou recortar uma imagem, ou configurar os motores → `/editar-post:imagem`
- só arrastar/ajustar à mão uma peça pronta → `/editar-post:ajustar`

Outros pedidos parciais ("só troca a foto da capa", "refaz o slide 3", "faz a versão 9:16 desse post") pulam direto para a fase certa — a fase 0 roda sempre, a ficha do cliente é lida sempre e a conferência (fase 7) roda de novo em toda peça mexida.
