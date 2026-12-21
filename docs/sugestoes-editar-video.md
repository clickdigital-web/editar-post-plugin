# Sugestões do kit "Posts automáticos" para o editar-video

Ideias do kit que fariam sentido no `editar-video`. Nada aplicado: cada item é uma proposta, em ordem do que eu faria primeiro.

## 1. Teste de estilo medido nos quadros (alto impacto, médio esforço)
O kit põe a capa ao lado das referências e **mede** item por item (paleta, margens, tamanho do título, nitidez, tom), dizendo o que ficou "longe". No vídeo, a fase 7 confere cortes, legendas, cores e volume, mas a comparação com as referências é no olho.
Proposta: rodar o `ler-referencia`/`teste-de-estilo` em quadros-chave do `render.mp4` (gancho, tela dividida, encerramento) contra quadros das referências e do vídeo aprovado do cliente (`gilson-loubet/vid-1`). Sai uma folha lado a lado e uma lista "longe/perto". Barra o vídeo que saiu com a cara de outro cliente.

## 2. Conferência de legibilidade e margem com zero erro (alto impacto, médio esforço)
O `conferir.mjs` do kit mede no DOM: texto encostando na margem, texto sobre área sem contraste, texto cortado, fonte que não carregou. O vídeo já tem a regra "nada cobre o rosto" e "abaixo do queixo", hoje conferida no olho.
Proposta: no Remotion, exportar as caixas dos elementos por quadro (`getBoundingClientRect` num still) e cruzar com a caixa do rosto (detecção local) e com as margens seguras do Reels. Erro = elemento sobre o rosto, fora da área segura ou com contraste baixo. Zero erro antes da prévia.

## 3. Editor de arrastar para os overlays (médio impacto, alto esforço)
O editor do kit deixa o usuário arrastar blocos, escrever uma nota e devolver uma mensagem que o Claude aplica; as notas viram regras medidas ("título pelo menos 370 px do topo"). No vídeo, "sobe um pouco o card" vira idas e voltas em texto.
Proposta: um editor sobre um still de cada cena com os elementos (`PalavraGigante`, cards, `TelaDividida`), que grava `topo`/`esquerda`/`escala` nas props do `edicao.json`; notas com medida entram no `padrao.md` do cliente.

## 4. Recorte local com BiRefNet + conferência da borda (médio impacto, baixo esforço)
O vídeo usa `hyperframes remove-background` (~5 min por 20 s). O kit tem `recortar.mjs` (BiRefNet, borda com descontaminação de cor e `conferir` que amplia a borda). Para **stills** (foto do cliente em tela final, capa, b-roll estático) o do kit é melhor e grátis. Proposta: usar o do kit para imagens paradas e manter o HyperFrames para vídeo.

## 5. Profundidade para parallax em b-roll estático (médio impacto, médio esforço)
O `profundidade.mjs` separa planos de uma foto. Com isso, uma foto vira efeito 2.5D (fundo e assunto se movendo em velocidades diferentes) no Remotion, em vez de só zoom. Bom para vídeos com pouca filmagem.

## 6. Lições com data e "substituída em" (baixo esforço)
No kit, cada correção entra com a data, as palavras do usuário e a regra; quando uma nova contradiz uma antiga, a antiga ganha "substituída em AAAA-MM-DD". O `padrao.md` do vídeo já registra correções em "Não fazer", mas sem marcar as que caíram. Proposta: adotar o mesmo formato, para o Claude não seguir regra velha.

## 7. Motores de imagem por assinatura (depende do editar-post)
Quando o `editar-post` tiver a camada de motores (`motores.json`: Magnific, HeyGen, Codex/ChatGPT, navegador, entrega, API), o vídeo pode usar a mesma para b-roll estático e capa, no lugar do `GEMINI_API_KEY` do `.env.example`.

## 8. Capa do Reels pelo editar-post (baixo esforço depois do editar-post)
Na fase 8 do vídeo, oferecer "quer a capa do Reels?" e chamar `/editar-post:criar` com formato capa de Reels, usando um quadro do `render.mp4` e a mesma marca.
