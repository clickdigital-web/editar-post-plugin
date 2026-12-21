# Fase 1 — Briefing

## Estrutura
A peça mora em `<cliente>/post-N/` (o próximo número livre do cliente). Se a pasta ainda não existe, crie só `post-N/` e o `projeto.md` (modelo em `${CLAUDE_SKILL_DIR}/modelos/projeto.md`); o modelo de arte entra na fase 6 com `preparar-peca`. Fotos ou arquivos que o usuário mandou: **copie** (não mova) para `post-N/imagens/entrada/`.

## Base do cliente (regra 9) — antes de qualquer pergunta
Leia `padrao-geral.md`, `<cliente>/marca/marca.md`, `brand.json`, `visual.md` e `padrao.md`. O que estiver lá **não se pergunta de novo** (formatos de costume, CTA, tom, o que não fazer): confirme em uma linha que vai seguir o padrão e pergunte só o que é novo nesta peça. Anote no `projeto.md` (seção Base do cliente) o que existe e o que falta.

## Pergunte só o que o pedido não responde (uma por vez)
- Cliente (se já há pastas de clientes, ofereça a lista). Cliente novo com kit de marca de outra pessoa (zip, pasta, repositório) ou com pasta no `edit-vid`? Importe com `kit-marca importar` antes da fase 2.
- **Tipo e formato**: carrossel (quantos slides; cards separados ou contínuo, como a ficha disser), post único, story, capa de Reels, criativo de anúncio.
  | Tipo | Formato | Tamanho |
  |---|---|---|
  | carrossel / post | `4x5` (padrão) ou `1x1` | 1080×1350 / 1080×1080 |
  | story | `9x16` (área segura: 250 px em cima, 340 embaixo) | 1080×1920 |
  | capa de Reels | `reels` (9:16 com o título dentro do recorte 4:5 e 1:1 da grade do perfil) | 1080×1920 |
  | anúncio estático | jogo `formatos: ['1x1','4x5','9x16']` (o mesmo conteúdo nos três) | os três |
- Objetivo (alcance, comentário com palavra-chave, venda, anúncio) e a **ação final** (CTA).
- Texto: o usuário já tem (copie como veio) ou é para escrever (fase 4)? Tem número? Precisa de fonte.
- Prazo e referências que ele quer seguir (arquivos ou links).

Escreva a **tese em uma frase** ("a peça mostra que…"): tudo na arte serve a ela. Registre tudo em `projeto.md` (seção Briefing) e siga para a fase 2.
