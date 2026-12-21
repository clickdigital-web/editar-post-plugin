# Fase 5 — Imagem do assunto

Resultado: as imagens da receita em `post-N/imagens/<nome>.png`, cada uma com uma linha em `imagens/registro.json` e em `creditos.md`. Pule esta fase se a receita não pede imagem (capa só tipográfica) ou se o usuário mandou as fotos prontas.

A geração em si é a skill `/editar-post:imagem` (motores, configuração, recorte): siga o guia dela para cada imagem. O contrato, qualquer que seja o motor:

1. **Antes**: a receita tem "Referências olhadas" escrita. O prompt fica gravado em `post-N/prompts/<nome>.txt` (o assunto, o plano, a luz, a proporção do formato; **nunca** texto, logo ou layout — isso é HTML/CSS).
2. **Ordem dos motores**: a de `motores.json` da pasta de trabalho, filtrada pelo `brand.json` do cliente (`post.motores.proibidos`; para rosto, `post.motores.rosto` vem primeiro). Assinatura existente → navegador com o login do usuário → entrega manual → API paga.
3. **Custo**: diga qual assinatura ou quanto vai consumir (estimativa do conector, linha `CUSTO` do `imagem gerar`, ou "consome o limite do plano") e peça "pode?". Modo entrega e navegador dizem qual assinatura o usuário vai usar.
4. **Resultado**: `imagens/<nome>.png` + registro. Olhe a imagem antes de seguir (regra 7). Não ficou bom: ajuste o prompt (uma mudança por vez) e diga o que mudou.
5. **Falhou** (limite do plano, login vencido, chave inválida): nada é registrado como sucesso; a ferramenta diz `PROXIMO <motor>`. **Pergunte antes** de passar para o próximo se ele custa diferente.

## Rosto de pessoa
Só editando foto real de `<cliente>/marca/fotos/`, no motor que o cliente autorizou (`post.motores.rosto`), com a ficha de identidade de `visual.md` › Foto da pessoa no prompt. Mostre **lado a lado** (`exportar lado-a-lado <foto real> <gerada>`) e pergunte se reconhece. Nunca "skin enhancer", nunca rosto criado do zero, nunca o rosto de outra pessoa.

## Recorte e profundidade
- O assunto atravessa a palavra (como nas referências)? Tire o fundo: `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" recortar <imagem>` e confira a borda com `recortar conferir <recorte.png>` (`${CLAUDE_SKILL_DIR}/references/recorte.md` diz quando usar `fundo-liso`, `separar` e `esticar`). A 1ª vez pede o modelo (~930 MB; `--leve` usa um de ~215 MB): `MODELO_FALTA` → diga o tamanho, peça "pode?", rode `recortar --baixar`.
- Foto com fundo para desfocar ou com planos: `profundidade mapa|foco ...` (`references/profundidade.md`, parte 8). Modelo de 99 MB, mesmo cuidado.
- Um de cada vez, nunca em paralelo com outra ferramenta pesada.

Registre no `projeto.md` cada imagem: motor, custo, tentativas.
