# Xadreex

Jogo de xadrez visual para navegador, com modo contra IA e modo 2 jogadores.

## Como executar (em qualquer computador)

### Opção 1 (mais simples)
1. Baixe/clone este projeto.
2. Abra a pasta `xadrez-web`.
3. Dê duplo clique em `index.html`.

### Opção 2 (VS Code)
- Abra a pasta no VS Code e use a extensão **Live Server** (opcional).

> Não precisa instalar dependências, Node, Python ou servidor. O jogo roda localmente no navegador.

## Compatibilidade

- Funciona em navegadores modernos (Chrome, Edge, Firefox).
- Também funciona offline (sem internet) — a fonte usa a fonte padrão do sistema caso não haja internet.

## Recursos

- **Modo contra IA** (Fácil, Médio, Difícil)
- **Modo 2 jogadores** (mesmo PC)
- **Animações** das peças ao mover
- **Sons** (movimento, captura, roque, xeque, promoção, fim de jogo)
- **Histórico de lances** com navegação (voltar/avançar e clicar em um lance)
- **Tempo personalizado** por partida (minutos/segundos + incremento)
- Personalização da interface (tema do tabuleiro, tamanho, estilo das peças, fundo, coordenadas, destaques)
- Roque, en passant, promoção, xeque, xeque-mate e afogamento

## Estrutura

```text
xadrez-web/
  index.html
  style.css
  script.js
  README.md
```

## Publicar no GitHub Pages (opcional)

Se quiser compartilhar um link para jogar online:

1. Suba a pasta/projeto no GitHub.
2. No repositório, vá em **Settings > Pages**.
3. Selecione a branch (ex.: `main`) e a pasta raiz (`/`).
4. Salve. O GitHub vai gerar um link para o jogo.

## Como usar no celular Android (fácil)

### Opção 1 (recomendada): instalar como app pelo link
1. Abra este link no **Chrome (Android)**: `https://mgcs11.github.io/Artificial-Inteligence/xadrez-web/`
2. Toque em **⋮ (menu)** > **Instalar app** (ou **Adicionar à tela inicial**).
3. Pronto: o Xadreex fica com ícone na tela inicial e abre em tela cheia.

> Dica: depois de abrir uma vez com internet, os arquivos do jogo ficam em cache e ele abre mais fácil/offline (o modo online continua precisando de internet).

### Opção 2: usar sem instalar
- Basta abrir o mesmo link no Chrome e jogar.

### Opção 3: arquivo local (offline manual)
- Copie a pasta `xadrez-web` para o celular e abra o `index.html`.
- Funciona para jogar localmente, mas para **multiplayer online** use o link em **HTTPS** (GitHub Pages).

## Atualizações

### v1.5.2
- **Botão Ocultar/Mostrar painel** corrigido (funciona no desktop e mobile) para focar no tabuleiro.
- **Bug crítico corrigido**: tabuleiro/cliques não carregavam em alguns casos.
- **Arrastar peças** (drag and drop) no estilo chess.com, mantendo clique para mover.
- **Conta local com cadastro/login e senha** no próprio dispositivo (perfil, Elo e estatísticas).
- **Relógio** só inicia quando as **brancas fazem o primeiro lance**.
- Ao **trocar de modo** durante uma partida iniciada, conta como abandono/derrota.
- **Aba Atualizações** com novidades e link da versão mais nova.
- Botão **Atualizar app** verifica a versão mais recente publicada no GitHub Pages.
- Melhorias anteriores: desfazer/refazer, modo treino, copiar PGN/FEN, PWA/mobile, personalização.

### v1.2 / v1.1
- IA com níveis, relógio, temas/skins, perfis locais, modo online por sala (P2P), instalação PWA.

