# Motor `entrega` — o usuário gera no site que quiser e entrega o arquivo

Modo manual universal: funciona com qualquer assinatura (Gemini/Google AI, ChatGPT, Magnific pelo site, outra) e não precisa de nada instalado. Para quem assina o Gemini, é um dos caminhos: o Nano Banana por linha de comando exige chave de API paga mesmo para assinante do Google AI Pro.

1. O prompt já está em `<cliente>/post-N/prompts/<nome>.txt`. Copie para a área de transferência:
   - Windows (PowerShell): `Get-Content -Raw -Encoding UTF8 "<arquivo>" | Set-Clipboard`
   - Mac: `pbcopy < "<arquivo>"`
2. Abra o site (`motores.json` › entrega.url_padrao, ou o que o usuário disser): Windows `start "" "https://gemini.google.com"`, Mac `open "https://gemini.google.com"`.
3. Diga em 3 linhas: "Colei o pedido na sua área de transferência e abri o Gemini. Cole lá (Ctrl+V), anexe estas referências: <caminhos>. Quando a imagem sair, baixe e arraste o arquivo para a pasta `<cliente>/post-N/imagens/entrada/` (já abri para você)." Abra a pasta (`start "" "<pasta>"` / `open "<pasta>"`).
4. Em segundo plano, espere:
   ```
   node "${CLAUDE_SKILL_DIR}/../criar/ferramentas/rodar.mjs" imagem esperar <cliente>/post-N --nome <nome> --tempo 1800
   ```
   `RECEBIDA <arquivo>` = convertida para PNG em `imagens/<nome>.png`, original guardado em `imagens/entrada/recebidas/`, registrada com `motor: entrega`. `ESPERANDO_AINDA` (código 5) = o tempo acabou: pergunte se ainda vem e rode de novo.
5. Olhe a imagem antes de seguir. Se o usuário disser qual modelo usou ("Nano Banana Pro no Gemini"), corrija o campo `modelo` da última linha do `registro.json`.
