---
name: ajustar
description: Abre o editor de arrastar numa peça estática pronta (carrossel, post, story, capa, criativo) para o usuário mexer à mão em lugar, tamanho e giro de textos e imagens, aplica exatamente o que ele fez, mostra o antes e depois e transforma as notas dele em regras medidas do estilo do cliente. Use quando o usuário quiser ajustar na mão, "abre o editor", "deixa eu arrastar", "eu mesmo mexo", ou quando a correção for de posição ou tamanho.
argument-hint: "[cliente/post-N]"
---

# /ajustar — o editor de arrastar

**Antes de tudo, leia `${CLAUDE_SKILL_DIR}/../criar/regras.md`.** As ferramentas rodam por `node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" <ferramenta> ...`. Não peça ao usuário para digitar comando: você faz tudo. Usa o mesmo puppeteer do exportar: nada novo para instalar.

1. **Abrir.** A peça precisa estar exportada e com a conferência sem erro (`conferir <cliente>/post-N`). Rode `editor-carrossel gerar <cliente>/post-N --abrir` (30 a 90 s). Ele cria `<cliente>/post-N/editor/editor.html` (um arquivo só) e abre no navegador; se não abrir, abra você (Windows `start "" "<arquivo>"`, Mac `open "<arquivo>"`) e diga o caminho. Jogo de anúncio: o editor mostra o primeiro tamanho; os ajustes valem para os três (confira os três depois).
2. **Explicar em três linhas e esperar.** "Abri o editor no seu navegador. Toque num texto ou numa imagem e arraste; os botões aumentam, giram e invertem. Se der, escreva na nota o porquê de cada mudança. Quando acabar, toque em **Terminei**, confira a lista e toque em **Copiar a mensagem**; depois cole aqui." No celular, o mesmo arquivo abre no navegador do celular.
3. **Receber.** Grave a mensagem inteira, como veio, em `<cliente>/post-N/editor/ajustes.txt`. Rode `editor-carrossel aplicar <cliente>/post-N <cliente>/post-N/editor/ajustes.txt --simular` e leia o relatório (o que andou, cresceu, girou, as notas, os rabiscos em `editor/rabiscos.png` — leia a imagem).
4. **Aplicar.** O mesmo comando sem `--simular`. **A posição dele é a certa:** se o lugar novo bateu em outra coisa, quem cede é o resto (texto do slide, margem), nunca o bloco que ele mexeu; se não der, pergunte. Os ajustes ficam num trecho no fim do conteúdo, entre `// >>> ajustes do Editor` e `// <<<`: apagar o trecho desfaz.
5. **Os pedidos.** Blocos com **Pedir ao Claude** (trocar o texto, trocar a imagem, remover) aparecem em "PEDIDOS PARA O CLAUDE FAZER": cumpra cada um no conteúdo (texto exatamente como ele digitou, sem melhorar; imagem nova pela `/editar-post:imagem`).
6. **Exportar e mostrar.** `exportar <cliente>/post-N`, `conferir <cliente>/post-N` (zero erro) e `editor-carrossel comparar <cliente>/post-N` (faz `editor/antes-e-depois.png`, a fileira de cima é a de antes). Leia, confira se cada bloco foi para onde ele pôs, mostre e diga em uma linha o que mudou.
7. **Nota vira regra medida.** `regras-do-editor <cliente>/post-N` mede antes e depois e propõe, para cada ajuste com nota, uma regra com número (ex.: "Margem de cima do título: pelo menos 370 px (27,4% da altura)"). Mostre **uma proposta por vez**; com o ok, grave em `<cliente>/marca/visual.md` › "Regras que vieram dos seus ajustes" (e o valor em `estilo.css` quando for uma variável) e, se for do jeito de fazer, em `padrao.md` › Não fazer/Fixo. Ajuste sem nota fica no histórico `<cliente>/marca/ajustes-do-editor.json` e vira proposta quando se repetir em outra peça.
8. **Outra rodada?** Gere o editor de novo (ele já mostra a peça ajustada); o ajuste novo soma com o anterior.

O que pode dar errado: o editor não abre (falta o puppeteer: `preparar`); a mensagem colada veio cortada (peça para tocar em **Terminei** de novo, ou usar "Baixar" e arrastar o arquivo); "o conteúdo mudou depois que o editor foi gerado" (aplique, confira bloco por bloco e, se algo caiu no lugar errado, gere o editor de novo).
