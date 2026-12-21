---
name: imagem
description: Gera, edita ou recorta a imagem do assunto de uma peça (foto, cenário, objeto, edição de foto real do cliente) pelo motor de imagem que a Click já assina — Magnific, Codex com o plano do ChatGPT, Gemini pelo navegador ou entrega manual, API paga só com ok — e configura a ordem desses motores. Use quando o usuário pedir só uma imagem, tirar o fundo de uma foto, trocar a foto da capa, "gera uma foto de…", ou configurar os motores de imagem.
argument-hint: "[configurar | gerar | editar | recortar] [cliente/post-N] [pedido]"
---

# /imagem — a imagem do assunto, pelos motores da Click

**Antes de tudo, leia `${CLAUDE_SKILL_DIR}/../criar/regras.md`.** As ferramentas rodam por `node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" <ferramenta> ...`. A IA faz **só o assunto**: texto, logo e layout são HTML/CSS na peça.

Cada motor tem um guia em `${CLAUDE_SKILL_DIR}/motores/`: leia o do motor antes de usá-lo.

| id | Guia | Como | Consome |
|---|---|---|---|
| `magnific` | `magnific.md` | conector MCP | créditos da assinatura Magnific |
| `codex` | `codex.md` | `imagem gerar --motor codex` (Codex CLI, login do ChatGPT) | limite do plano ChatGPT |
| `entrega` | `entrega.md` | prompt na área de transferência + `imagem esperar` | a assinatura que o usuário usar |
| `navegador:<site>` | `navegador.md` | Claude in Chrome com o login do usuário | a assinatura do site |
| `gemini-api` | `gemini-api.md` | `imagem gerar --motor gemini-api` | pago por imagem |
| `openai-api` | `openai-api.md` | `imagem gerar --motor openai-api` | pago (não testado) |
| `heygen` | `heygen.md` | conector HeyGen | créditos HeyGen (não testado) |

## configurar (na 1ª imagem ou quando pedirem)
1. Pergunte **uma vez**: "Quais assinaturas de imagem a Click tem? (ChatGPT, Gemini/Google AI, Magnific, HeyGen, outra)".
2. Detecte o que já está ligado, sem gastar: conectores pela lista de ferramentas desta sessão (ToolSearch "magnific", "heygen create_image"), Claude in Chrome (ToolSearch "claude-in-chrome"), e `imagem checar` (Codex instalado e logado; chaves presentes, sem mostrar valor).
3. Grave `motores.json` na pasta de trabalho a partir de `${CLAUDE_SKILL_DIR}/../criar/modelos/motores.json`: a ordem é **assinatura existente → navegador com login → entrega → API paga**; motor que o usuário não tem fica `"ativo": false`; `"testado": true` só depois de uma geração real que deu certo; `verificado_em` com a data.
4. Restrição de um cliente (rosto só no motor que ele autorizou, motor proibido) vai no `brand.json` dele: `post.motores.rosto` e `post.motores.proibidos`.

## gerar / editar
Siga o contrato da fase 5 (`${CLAUDE_SKILL_DIR}/../criar/fases/5-imagem.md`):
1. Referências olhadas escritas na receita (ou, num pedido avulso, no `projeto.md` da peça); prompt gravado em `<cliente>/post-N/prompts/<nome>.txt`.
2. Pegue o primeiro motor da ordem (`motores.json` filtrado pelo `brand.json`; rosto → `post.motores.rosto` primeiro, sem os que não editam por referência). A ferramenta também confere: `RECUSADO` (código 6) = motor proibido para o cliente, desligado no `motores.json`, ou foto do cliente (`marca/fotos/`, ou `--uso rosto`) fora do motor de rosto autorizado. Não contorne: use o motor certo ou pergunte ao usuário.
3. Custo e "pode?" (cada guia diz como estimar). Gere. Resultado em `imagens/<nome>.png` e registrado (`registro.json` + `creditos.md`): as ferramentas registram sozinhas; nos motores por conector ou navegador, depois de baixar, registre com a mesma forma (motor, modelo, prompt, refs, custo, arquivo, ok) acrescentando ao `imagens/registro.json` e uma linha `imagem | motor/modelo | data | arquivo` em `creditos.md`.
4. Gerar de novo com o mesmo nome não apaga a anterior: ela vai para `imagens/anteriores/<nome>-<n>.png` (o registro acompanha), para o usuário poder voltar a ela. Olhe a imagem. Rosto: lado a lado com a foto real (`exportar lado-a-lado`) e pergunte se reconhece.
5. Falhou: registre a falha (ok: false, com o motivo), diga o que houve e qual é o próximo da ordem; **pergunte antes** se ele custa diferente.

## recortar
`recortar <imagem>` (grátis, no computador) e `recortar conferir <recorte.png> --fundo "<cor da arte>"`; `fundo-liso`, `separar` e `esticar` em `${CLAUDE_SKILL_DIR}/../criar/references/recorte.md`. Primeira vez: `MODELO_FALTA` → diga o tamanho (~930 MB; `--leve` ~215 MB), peça "pode?" e rode `recortar --baixar`. Um recorte por vez.
