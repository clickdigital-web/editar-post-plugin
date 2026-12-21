# Fase 3 — Referências e receita

Resultado: `post-N/receita.md` (modelo em `${CLAUDE_SKILL_DIR}/modelos/receita.md`), aprovada pelo usuário.

## 3.0 Padrão do cliente e variação (regras 9 e 10)
A ficha (`visual.md`) e o **Fixo** do `padrao.md` valem sempre. O estilo da peça **não** é copiado da última: rode
`node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" variar-estilo <cliente> --atual post-N`
e veja o que as últimas peças usaram em cada eixo (capa, estrutura, layout, destaque, imagem, cor, elementos, cta) e o que ainda não foi usado. Monte esta peça combinando o **Repertório** do cliente com o que as referências novas trouxerem, de forma que fique visivelmente diferente da anterior — sem sair da ficha.

## 3.1 Referências do usuário
Arquivos em `post-N/referencias/` (ou links que ele mandou: abra a página e peça o arquivo da imagem se ela pedir login; nunca logue por ele). Para cada uma, anote o que levar: estrutura da capa, como a palavra-chave se destaca, onde fica o assunto, quantos slides, como termina.

## 3.2 Referências que você busca
Faça **sempre**, mesmo com referências do usuário. Meta: 3 a 5 peças estáticas boas do mesmo tipo e formato.
1. **Biblioteca de Anúncios da Meta** (a melhor fonte para o nicho): veja se o conector existe (ToolSearch `ads_library_search`). Existe: busque pelo nicho e pelos concorrentes de `marca.md` (`countries: ["BR"]`, `ad_active_status: "ACTIVE"`, `limit` 10–25) e fique com os anúncios **de imagem** (estáticos e carrosséis); os ativos há mais tempo tendem a ser os que dão resultado. Não existe: ofereça **uma vez por cliente** ligar o conector (precisa de conta de anúncios ativa); recusou, anote `Meta: não` em `padrao.md` › Perfis de referência.
2. **Peças que já deram certo para este cliente**: `exportacao/` das peças anteriores e as de `padrao.md` › Peças de referência aprovadas.
3. **Busca na web** (WebSearch) pelo tema do carrossel no nicho, para ver como outros perfis estruturam o mesmo assunto (estrutura e argumento; o visual continua o do cliente).
Mostre ao usuário as escolhidas (lado a lado: `exportar lado-a-lado`) com o que levar de cada uma.

## 3.3 A capa
Leia `${CLAUDE_SKILL_DIR}/references/capa-intencional.md` e preencha a ficha da capa na receita: **Referências olhadas** primeiro (o que se tira de cada uma), depois a estrutura da capa-base, e só então o que muda por causa da tese (palavra grande, frases de apoio, assunto: foto, objeto ou só tipografia). Se a ficha tem profundidade, escreva os planos (`references/profundidade.md`); carrossel contínuo, o que atravessa cada divisa (`references/carrossel-infinito.md`); depois a sequência dos slides (`references/composicao.md`).

## 3.4 Receita
Escreva a receita (formato, slides, capa, imagem do assunto e de onde vem, efeitos só se a ficha tem) e preencha a **Assinatura de estilo** (um valor por eixo). Rode `variar-estilo <cliente> --atual post-N --conferir`: com `PARECIDO_DEMAIS`, troque os eixos apontados antes de mostrar. Mostre a receita com uma linha do que muda em relação à última peça ("última: capa tipográfica + lista; esta: foto recortada atravessando o título + antes/depois") e peça OK. Capa fora da capa-base: **mostre a ficha da capa antes de gerar imagem** — imagem errada é o erro mais caro. Se o usuário pedir para repetir o estilo, registre em `projeto.md` e siga.

## 3.5 Rascunho do padrão do cliente
Receita aprovada e o cliente ainda não tem `<cliente>/marca/padrao.md`? Crie agora a partir de `${CLAUDE_SKILL_DIR}/modelos/padrao.md`: identidade, formatos de costume, CTA e "não fazer" em **Fixo**; capa, estrutura e destaque aprovados em **Repertório**. Ele é finalizado na fase 8.
