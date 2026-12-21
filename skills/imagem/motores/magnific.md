# Motor `magnific` — conector MCP do Magnific (créditos da assinatura)

O conector oficial desconta do mesmo saldo da conta Magnific e estima o custo **sem gastar**. É o motor de rosto da Click (Nano Banana Pro, o mais fiel).

## Conectar (uma vez; os cliques são do usuário)
1. Veja se as ferramentas do Magnific já existem nesta sessão (ToolSearch "magnific"). Se sim, pule.
2. Senão, guie um passo por vez e espere "feito": no app do Claude, **Personalização** (*Customize*) › **Conectores** › **+** › procure **Magnific** › **Conectar** e entre na conta (a tela de permissão é o usuário quem lê e aceita). Se não estiver na lista: **Adicionar conector personalizado**, nome "Magnific", endereço `https://mcp.magnific.com`. Confira o passo a passo atual em magnific.com/mcp/claude antes de passar.
3. O Claude só enxerga um conector novo numa **sessão nova**: peça para abrir uma e retomar a peça (o `projeto.md` guarda onde parou).

## Antes de gerar
- **Liste os modelos de imagem** (não gasta) e confirme o identificador do **Google Nano Banana Pro**. Cuidado: "Nano Banana 2" é outro modelo, mais simples. Grave o nome confirmado em `motores.json` › magnific.modelo_rosto.
- **Simule o custo** com a ferramenta de estimativa do conector e diga ao usuário ("2 variações em 2K: X créditos"); só gere com o "pode?".

## Gerar
- Rosto: **edite uma foto real** de `<cliente>/marca/fotos/` — a primeira referência é a foto mais perto da pose; a de frente e mais uma seguram o rosto. Nunca crie rosto do zero. 4:5 (ou a proporção do formato), 2K, 2 variações.
- O pedido em inglês (os geradores seguem melhor): mantenha a pessoa exatamente como na primeira foto (formato do rosto, olhos, nariz, boca, testa, linha do cabelo, pintas, expressão, ângulo) e mude só fundo, luz e roupa conforme a ficha da capa. Pele com poros e textura, sem mancha. Não descreva traço que a ficha de identidade não confirmou (o reflexo da lente já virou "olho verde").
- **Nunca** use o realce automático de pele ("skin enhancer"): muda o rosto.
- Fundo para recorte: liso e contrastante com cabelo e roupa (nunca cabelo escuro em fundo escuro).

## Depois
1. Baixe o resultado para `<cliente>/post-N/imagens/<nome>.png` (a ferramenta de download do conector, ou o link que ela devolve).
2. Lado a lado com a foto real de frente: `node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" exportar lado-a-lado <foto real> <gerada-1> <gerada-2> --saida <cliente>/post-N/conferir/lado-a-lado.png`. Confira item por item da ficha de identidade; escolha a **mais fiel**, não a mais bonita. Na dúvida, mostre antes de montar.
3. Registre (`registro.json` + `creditos.md`, como diz o SKILL.md da `/imagem`) com o custo em créditos que o conector informou.
4. Recorte de graça no computador (`recortar`), não no Magnific, a não ser que o usuário peça.
