# Pasta de trabalho de peças estáticas (plugin /editar-post)

Esta pasta é usada pelo plugin `/editar-post:criar`. Antes de criar, refazer ou ajustar qualquer carrossel, post, story, capa ou criativo daqui — com ou sem o plugin — leia:

1. `padrao-geral.md` — regras que valem para todos os clientes.
2. `<cliente>/marca/marca.md` e `brand.json` — identidade aprovada.
3. `<cliente>/marca/visual.md` e `estilo.css` — a ficha visual medida nas referências (o estilo é do cliente, nunca o do modelo).
4. `<cliente>/marca/padrao.md` — padrão de peças do cliente (Fixo e Repertório) e peças de referência aprovadas.

Siga essa base. Toda correção nova do usuário vai na hora para `padrao-geral.md` (se vale para tudo) ou para a marca do cliente (`visual.md`/`estilo.css` se é estilo, `padrao.md` se é do jeito de fazer).

Estrutura: `<cliente>/marca/` (kit da marca, compartilhável com `kit-marca exportar`), `<cliente>/post-N/` (uma peça cada: `projeto.md`, `receita.md`, `texto.md`, `prompts/`, `imagens/`, `peca/`, `conferir/`, `exportacao/`), `motores.json` (a ordem dos motores de imagem da Click), `.editar-post/` (ambiente gerado e modelos de recorte; não editar).

Nunca poste nas redes: o plugin entrega PNG. Nunca leia nem mostre o `.env`.
