# O visual do cliente

Base: N referências em `<cliente>/marca/referencias/` (lidas e medidas em DD/MM/AAAA; folhas e medidas em `<cliente>/marca/medidas/`), a entrevista e a leitura do Instagram.

## Em uma frase

[ex.: "Capa clara de revista de luxo: uma palavra enorme em serifa fina itálica que clareia no fim, uma mão recortada atravessando a palavra, micro textos nos cantos e nada mais."]

## A capa-base

Referência: `<cliente>/marca/referencias/02-....png` (e 03, muito parecida). Por quê: [resume o padrão; dá para refazer com as fotos que a pessoa tem].

Estrutura, de cima para baixo (px do slide 1080 x 1350):
- y ...: ...

Planos, de trás para a frente:
- fundo: ...
- título: ...
- assunto: ...
- perto da lente: ... (ou "não tem")
- luz: ...

## Cada referência

### 01-....png (folha: `<cliente>/marca/medidas/01-....-folha.jpg`)
| Item | O que tem |
| --- | --- |
| Caminho do olho | 1º ..., 2º ..., 3º ... |
| Palavra grande | classe, peso, caixa, itálico, contraste, largura, espaço, tamanho (altura das maiúsculas e % da largura), cor (hex), alinhamento |
| Acabamento do título | cor chapada ou degradê (de, para, direção); pontas nítidas ou desfocadas; contorno; sombra; textura; o que passa na frente; linhas em bloco ou não |
| Frase de apoio | idem, e a parte em negrito |
| Micro textos | onde, quantas linhas, tamanho, cor, o que dizem |
| Hierarquia | N níveis; a frase que a capa forma |
| Composição | foto inteira ou recorte; o objeto atravessa a palavra? onde; eixo; margens em px (esquerda, direita, cima, baixo); respiro |
| Planos e profundidade | quantos planos; o que fica em cada um; o que está perto da lente |
| Foco e desfoque | o que é nítido; o que é desfocado e quanto (leve, médio, forte); o desfocado do fundo é mais escuro? |
| Luz | de onde vem; tem fonte visível?; ponto de luz; contraluz; para onde caem as sombras |
| Vinheta e textura | bordas mais escuras? quanto e de que cor; cantos desfocados?; grão, meio-tom, papel |
| Elementos | quantos (fora texto e assunto); de que tipo; onde ficam; nítidos ou desfocados; o que têm a ver com o assunto |
| Anotações e detalhes | escrita à mão, setas, micro textos soltos: tem? com que letra, tamanho, cor e opacidade |
| Cores medidas | fundo #..., palavra #... → #..., texto #..., destaque #... |
| Não tem | ... |

(uma tabela por referência)

### O carrossel inteiro: carrossel-....  (folha: `<cliente>/marca/medidas/carrossel-....png`)
| Item | O que tem |
| --- | --- |
| Continuidade | cena contínua ou cards separados; o que atravessa de um card para o outro, em quais divisas, quanto aparece de cada lado |
| O que liga os cards | nome no topo, número da página, a mesma margem... |
| Fundos ao longo do carrossel | um só; alterna (onde troca) |
| A chamada | como é o último card: estrutura, palavra grande, foto, seta, @ |

## O padrão comum

| Item | Regra (o que se repete) | Opções (o que varia) | Raro (usar com cuidado) |
| --- | --- | --- | --- |
| Palavra grande | | | |
| Acabamento do título | | | |
| Frase de apoio | | | |
| Micro textos | | | |
| Composição e margens | | | |
| Planos e profundidade | | | |
| Foco e desfoque | | | |
| Luz | | | |
| Vinheta e textura | | | |
| Elementos (quantos e onde) | | | |
| Anotações e detalhes | | | |
| Continuidade | | | |
| A chamada | | | |
| Cores | | | |

## Tipografia escolhida (testada lado a lado)

| Papel | Fonte do Google Fonts | Peso | Itálico | Caixa | Espaço | Ajustes | Por que esta | Teste |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Palavra grande | | | | | | | | `<cliente>/marca/medidas/fontes-....png` |
| Frase de apoio | | | | | | | | |
| Micro textos | | | | | | | | |
| Letra à mão (só se as referências têm anotação) | | | | | | | | |

## Cores (medidas)

| Papel | Hex | Onde foi medida |
| --- | --- | --- |
| Fundo (centro, com luz) | | |
| Fundo (meio) | | |
| Fundo (borda) | | |
| Palavra (começo) | | |
| Palavra (fim do degradê) | | |
| Texto | | |
| Micro texto | | |

## Profundidade, luz e acabamento (o padrão das referências)

| Campo | O que as referências fazem |
| --- | --- |
| Planos e profundidade | [ex.: "3 planos: fundo liso, a palavra, a mão na frente da palavra. Nada perto da lente."] |
| Foco e desfoque | [ex.: "Tudo nítido." ou "Assunto nítido; fundo com desfoque médio e mais escuro; um objeto grande e bem desfocado num canto de baixo."] |
| Luz | [ex.: "Chapada, sem fonte." ou "Vem de trás, à direita: borda acesa no cabelo; uma bola de luz quente atrás do assunto."] |
| Vinheta e textura | [ex.: "Sem vinheta. Grão leve."] |
| Acabamento do título | [ex.: "Degradê do escuro para o cinza a partir do meio, pontas nítidas, sem contorno, sem sombra."] |
| Elementos | [ex.: "Um por capa: o quadrado tracejado com rótulo, nítido, em cima do detalhe do assunto."] |
| Continuidade | [ex.: "Cards separados; o nome no topo liga um ao outro." ou "Cena contínua: um objeto atravessa cada divisa."] |
| Anotações e detalhes | [ex.: "Não tem." ou "Um recado à mão por card, pequeno, em caneta fina, quase apagado."] |
| A chamada | [ex.: "A mesma estrutura da capa, com a palavra do Comenta no lugar da palavra grande."] |

## O que NÃO aparece (proibido nas artes até o cliente pedir)

- ...

## A ficha em código (vai para `<cliente>/marca/estilo.css`)

Fontes (`@import`): `family=...&family=...`

| Variável | Valor | De onde veio |
| --- | --- | --- |
| `--ed-fundo` | | |
| `--ed-fundo-luz` | | |
| `--ed-fundo-borda` | | |
| `--ed-fonte-palavra` | | |
| `--ed-palavra-peso` | | |
| `--ed-palavra-estilo` | | |
| `--ed-palavra-caixa` | | |
| `--ed-palavra-espaco` | | |
| `--ed-palavra-ajustes` | | |
| `--ed-palavra-cor` / `--ed-palavra-cor-2` / `--ed-palavra-degrade` | | |
| `--ed-palavra-sombra` / `--ed-contorno` | | |
| `--ed-fonte-texto` / `--ed-texto-peso` / `--ed-negrito-peso` / `--ed-texto-espaco` | | |
| `--ed-apoio-tam` / `--ed-apoio-altura` / `--ed-tinta` / `--ed-apoio-cor-2` | | |
| `--ed-micro-tam` / `--ed-micro-peso` / `--ed-micro-espaco` / `--ed-tinta-suave` | | |
| `--ed-nome-tam` / `--ed-nome-espaco` / `--ed-nome-caixa` | | |
| `--ed-margem-x` / `--ed-margem-y` | | |
| `--ed-marca-cor` / `--ed-marca-traco` | | |
| `--ed-fonte-titulo` / `--ed-titulo-estilo` / `--ed-titulo-tam` / `--ed-titulo-cor` (miolo) | | |
| `--ed-num-cor` / `--ed-divisor` (a lista do miolo) | | Se as referências só têm capas, o miolo não foi medido: escolha cores que contrastem com o fundo (a cor da palavra grande some quando é igual à do fundo, como a rosa no fundo rosa) e escreva "miolo deduzido" |
| `--ed-sombra` / `--ed-grao` / `--ed-grao-modo` / `--ed-meio-tom` | | |
| `--ed-fonte-anotacao` (só se as referências têm anotação à mão) | | |
| `--conf-elementos-max` / `--conf-titulo-bloco` / `--conf-margem-min` / `--conf-texto-min` (só se o estilo pede outro número na conferência; ex.: um elemento só por card = `--conf-elementos-max: 1`) | | |

(A lista completa, com o que cada uma faz, está no `<cliente>/marca/estilo.css`.)

## A profundidade em código (a cola para o conteúdo de cada post)

| O que as referências fazem | Opção do modelo, com o valor | De onde veio |
| --- | --- | --- |
| Vinheta | [ex.: `vinheta: { forca: 0.2, de: 0.45, cor: '#7a5f4e', mistura: 'multiply' }` em todos os cards] ou "não usar" | |
| Cantos desfocados | [`cantos: { blur: 6, de: 0.6 }`] ou "não usar" | |
| Elemento de fundo (longe) | [`z: -0.7`, `luz: 0.9`, no `panorama`] ou "não usar" | |
| Elemento perto da lente | [`z: 0.8`, `acima: true`, na `travessia`, só um pedaço à vista] ou "não usar" | |
| Aviso fora de foco | [`{ vidro: true, ... }`] ou "não usar" | |
| Luz | [`{ halo: true, cor, borda, op }` atrás do assunto; `contorno: '#...'` no recorte] ou "não usar" | |
| Sombra do assunto | [`assunto.sombra`: suave, para baixo e para a direita] ou "não usar" | |
| Anotação à mão | [`anotacoes: [{ tam: 44, op: 0.6, rot: -5 }]`, uma por card, num vazio] ou "não usar" | |
| Carrossel contínuo | ["sim: `panorama` e `travessia`, um elemento por divisa" ou "não: cards separados"] | |
| Quantos elementos por peça | [número] | |
| A conferência, num post só (o que vale para todos vai em "A ficha em código") | [ex.: `conferencia: { palavraSangra: true }` se a palavra das referências sai pela borda] ou "padrão" | |

## Elementos do estilo clássico (janela, selo, cartões, trilho, notificação)

Desligados. [Ou: "ligado só X, porque a referência Y tem algo parecido: ..."]

## Foto da pessoa

(Só se o cliente usa a própria foto nas peças. Rosto só editando foto real de `<cliente>/marca/fotos/`, nunca criado do zero.)
- Fotos de base: `marca/fotos/...` (as 2 a 4 que mais parecem com ela hoje)
- Ficha de identidade: formato do rosto, olhos, nariz, boca, sobrancelhas, cabelo (cor, corte, volume), pele (tom, marcas que ficam), óculos, barba
- O que nunca muda na edição: [ex.: pinta no queixo, fio grisalho, formato do sorriso]
- Motor que ela autorizou para o rosto: [ex.: magnific] (vai também em `brand.json` › post.motores.rosto)
- Conferência: a imagem gerada ao lado das fotos de base; se alguém não reconhece na hora, refaz. Nunca "skin enhancer".

## Confirmado com o cliente

- DD/MM/AAAA: [o que a pessoa confirmou ou mudou, com as palavras dela]

## Três regras para a arte

1. ...
2. ...
3. ...

## Regras que vieram dos seus ajustes

(Começa vazia. Cada linha entra só com o ok do cliente, a partir de `node "${CLAUDE_SKILL_DIR}/ferramentas/rodar.mjs" regras-do-editor <cliente>/post-N` depois de um ajuste no Editor do carrossel.)
- DD/MM/AAAA: [ex.: Margem de cima do título: pelo menos 370 px (27,4% da altura). (do Editor, post ...; "gosto de mais respiro em cima")]
