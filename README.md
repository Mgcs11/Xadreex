# Artificial-Inteligence
# Projetos Futuros — Python & IA

Repositório dedicado aos meus próximos estudos e experimentos com **Python** e **Inteligência Artificial**. Aqui você vai encontrar desde scripts de nível iniciante até pequenos protótipos que eu for construindo na prática.

## O que vai aparecer por aqui
- Fundamentos de Python e automações simples
- Primeiros testes com APIs e modelos de IA
- Mini-projetos para consolidar lógica e boas práticas

> Em constante evolução: os códigos podem ter soluções simples ou incompletas enquanto eu avanço nos estudos.

## Xadreex (jogo de xadrez web)

Aplicação web de xadrez reconstruída em **Vite + TypeScript** com visual verde estilo Chess.com, regras oficiais FIDE via `chess.js`, IA local em Web Worker e contas locais com PBKDF2-SHA256.

### Jogar online (GitHub Pages)
- **Site oficial:** [https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/](https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/)
- **Link curto da raiz:** [https://mgcs11.github.io/Artificial-Inteligence/](https://mgcs11.github.io/Artificial-Inteligence/)
- **Tabuleiro (arena):** [https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/xadrez.html](https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/xadrez.html)
- **Conta / Login:** [https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/conta.html](https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/conta.html)

### Como rodar localmente
```bash
cd xadrez-web
npm install
npm run dev
```

### Recursos
- Contra o computador (5 níveis offline em Web Worker), 2 jogadores local e sala online P2P via WebRTC
- Drag-and-drop, clique e teclado com animações suaves (GPU/FLIP) e 60 SVGs oficiais do Lichess/Wikimedia Commons
- Regras oficiais FIDE (`chess.js`): xeque, xeque-mate, afogamento, roque, *en passant*, promoção, repetição tripla e regra dos 50 lances
- Revisador pós-jogo com 11 classificações de lance, barra e gráfico de avaliação e seta do melhor lance
- Tema verde estilo Chess.com + estúdio com 8 temas de tabuleiro e 6 conjuntos de peças
- Relógios independentes (livre, 1, 3, 5, 10, 15, 30 min e personalizado)
- Criação de conta local (PBKDF2-SHA256), Elo e histórico de partidas + modo convidado
