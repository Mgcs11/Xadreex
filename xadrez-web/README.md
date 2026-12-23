# Xadreex

Aplicação web de xadrez com página inicial independente, arena exclusiva em `/xadrez.html`, movimentação por drag-and-drop/clique/teclado, regras oficiais via `chess.js`, motor de IA local em Web Worker e sistema de temas com prévia ao vivo.

## Como executar localmente

```bash
cd xadrez-web
npm install
npm run dev
```

Acesse:
- Página inicial: `http://localhost:5173/`
- Página exclusiva do jogo: `http://localhost:5173/xadrez.html` (ou `/xadrez`)

## Scripts disponíveis

| Comando | Função |
|---|---|
| `npm run dev` | Servidor de desenvolvimento Vite |
| `npm run build` | Gera build de produção em `dist/` (`index.html` e `xadrez.html`) |
| `npm run preview` | Serve `dist/` localmente |
| `npm run typecheck` | Checagem estrita de tipos (`tsc --noEmit`) |
| `npm run lint` | Análise estática com ESLint |
| `npm test` | Testes unitários e de integração (Vitest) |
| `npm run test:e2e` | Verificação ponta a ponta em navegador (Playwright) |

## Principais recursos

- **Páginas separadas**: Início (`index.html`) com lançador rápido de partidas e arena dedicada (`xadrez.html`).
- **Drag-and-drop + clique + teclado**: Pointer Events com captura de ponteiro, proteção multi-toque, fantasma flutuante e navegação por setas/Enter.
- **Regras oficiais (`chess.js`)**: xeque, xeque-mate, afogamento, roque pequeno e grande, en passant, promoção com seletor modal, empate por repetição tripla, regra dos 50 lances e material insuficiente.
- **Modos de jogo**: 2 jogadores local, contra o computador (5 níveis em Web Worker com PeSTO + alpha-beta + quiescence + livro de aberturas) e multiplayer P2P real via WebRTC (`peerjs`).
- **Relógios independentes**: Sem limite, 1, 3, 5, 10, 15, 30 minutos e personalizado com incremento, pausa/retomada e detecção de queda de bandeira.
- **Estúdio de temas com prévia ao vivo**: visual verde inspirado em plataformas clássicas de xadrez, 8 temas de tabuleiro, 6 conjuntos de peças (5 conjuntos SVG oficiais do Lichess/Wikimedia Commons + Neon vetorial), cores customizáveis das casas claras e escuras, tamanho e persistência em `localStorage`.
- **Animações de peças**: deslize suave por GPU (FLIP), arco de salto do cavalo, roque simultâneo (rei + torre), fade-out de capturas (inclusive en passant), micro-settle ao soltar peça arrastada, pop-in de promoção, tremor de xeque e snap-back em jogadas ilegais (respeitando `prefers-reduced-motion`).
- **Histórico & PGN**: navegação por lances, desfazer/refazer, copiar e exportar arquivo `.pgn`.

## Créditos e licenças das peças

Os conjuntos de peças vetoriais servidos localmente em `public/pieces/` são provenientes do repositório oficial do [Lichess (`lichess-org/lila`)](https://github.com/lichess-org/lila/tree/master/public/piece) e do [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces):

| Conjunto no Xadreex | Pacote original | Autor | Licença |
|---|---|---|---|
| Clássico (Cburnett) | `cburnett` | Colin M.L. Burnett | GPLv2+ / CC BY-SA 3.0 |
| Neo (Chessnut) | `chessnut` | Alexis Luengas | Apache 2.0 |
| Merida | `merida` | Armando Hernandez Marroquin | GPLv2+ |
| Espacial 3D | `spatial` | Maurizio Monge | MIT |
| Alto contraste | `kiwen-suwi` | neverRare | CC BY 4.0 |
| Neon | Vetor embutido | Xadreex | Local |
