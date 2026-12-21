# editar-post-plugin

Plugin do Claude Code para peças estáticas — carrossel, post, story, capa de Reels e criativo de anúncio — no estilo medido de cada cliente. Irmão do [editar-video](https://github.com/clickdigital-web/editar-video-plugin): mesma organização por cliente, mesmas regras de padrão e variação, e a identidade do cliente é importada de lá.

## Skills

| Comando | Para quê |
|---|---|
| `/editar-post:criar` | Peça completa, do pedido aos PNGs, em fases (diagnóstico, briefing, ficha visual, receita, texto, imagem, montagem em 5 etapas, conferência, exportação) |
| `/editar-post:marca` | Criar, atualizar, importar (inclusive do `edit-vid`), exportar ou conferir o kit de marca e a ficha visual |
| `/editar-post:imagem` | Só a imagem do assunto (gerar, editar, recortar) e a configuração dos motores |
| `/editar-post:ajustar` | Editor de arrastar numa peça pronta; as notas viram regras medidas do cliente |

## Como funciona

- A arte é HTML/CSS em camadas, fotografada em PNG pelo puppeteer e **conferida no DOM** (zero erro antes de mostrar). A IA gera só a imagem do assunto; texto, logo e layout nunca.
- O estilo sai das referências do cliente, medidas (`ler-referencia`, `teste-de-estilo`), e fica em `<cliente>/marca/visual.md` + `estilo.css`.
- Motores de imagem por assinatura primeiro: Magnific (conector), Codex com o plano do ChatGPT, entrega manual (Gemini ou qualquer site), Gemini pelo navegador com o login do usuário; APIs pagas só com o ok e o valor.
- Formatos: 4:5, 1:1, 9:16 (área segura de story), capa de Reels (grade 4:5/1:1) e o jogo de anúncio 1:1 + 4:5 + 9:16 do mesmo conteúdo.

## Pasta de trabalho

```
<trabalho>/            padrao-geral.md, CLAUDE.md, motores.json, .editar-post/ (ambiente e modelos)
  <cliente>/marca/     brand.json, marca.md, visual.md, estilo.css, padrao.md, referencias/, medidas/, fotos/, assets/
  <cliente>/post-N/    projeto.md, receita.md, texto.md, prompts/, imagens/, peca/, conferir/, exportacao/
```

## Requisitos

Node 22+. O plugin instala o resto sozinho na pasta de trabalho (puppeteer, sharp, onnxruntime-node). Modelos de recorte (~930 MB) e profundidade (99 MB) só quando uma peça precisar, com o seu ok.

## Instalação

```
claude plugin marketplace add clickdigital-web/editar-post-plugin
claude plugin install editar-post@click-post
```

## Testes

`npm test` roda os testes (`node:test`).

## Créditos

Partes do modelo de arte, das ferramentas e das técnicas vieram do kit *Posts automáticos com Claude*, com autorização do comprador para reaproveitar. Licença MIT.
