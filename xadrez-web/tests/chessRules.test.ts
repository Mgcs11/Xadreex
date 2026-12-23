import { describe, expect, it } from 'vitest';
import { ChessController } from '../src/chess/chessController';

describe('ChessController — Regras oficiais do xadrez', () => {
  it('permite movimentação legal inicial e impede movimentos ilegais', () => {
    const ctrl = new ChessController();
    expect(ctrl.makeMove('e2', 'e4')?.record.san).toBe('e4');
    // Não pode mover peça da cor errada
    expect(ctrl.makeMove('d2', 'd4')).toBeNull();
    // Não pode capturar a própria peça
    expect(ctrl.makeMove('a8', 'b8')).toBeNull();
    // Não pode mover peão preto 3 casas
    expect(ctrl.makeMove('e7', 'e4')).toBeNull();
    expect(ctrl.makeMove('e7', 'e5')?.record.san).toBe('e5');
  });

  it('impede deixar o próprio rei em xeque ou capturar o próprio rei', () => {
    // Peão f2 cravado pela dama em h4
    const ctrl = new ChessController('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3');
    expect(ctrl.makeMove('e2', 'e3')).toBeNull();
    expect(ctrl.isInCheck()).toBe(true);
    expect(ctrl.getGameOver()?.type).toBe('checkmate');
    expect(ctrl.getGameOver()?.winner).toBe('b');
  });

  it('impede mover peça cravada que exporia o rei ao ataque', () => {
    // Rei branco em e1, bispo branco em e2, torre preta em e8
    const ctrl = new ChessController('4r2k/8/8/8/8/8/4B3/4K3 w - - 0 1');
    expect(ctrl.makeMove('e2', 'd3')).toBeNull();
    expect(ctrl.makeMove('e2', 'f3')).toBeNull();
    // Pode mover para frente na mesma coluna? Bispo não pode, então só o rei pode sair
    expect(ctrl.makeMove('e1', 'd1')?.record.san).toBe('Kd1');
  });

  it('detecta xeque-mate do pastor (Scholar Mate)', () => {
    const ctrl = new ChessController();
    expect(ctrl.makeMove('e2', 'e4')).not.toBeNull();
    expect(ctrl.makeMove('e7', 'e5')).not.toBeNull();
    expect(ctrl.makeMove('f1', 'c4')).not.toBeNull();
    expect(ctrl.makeMove('b8', 'c6')).not.toBeNull();
    expect(ctrl.makeMove('d1', 'h5')).not.toBeNull();
    expect(ctrl.makeMove('g8', 'f6')).not.toBeNull();
    const mate = ctrl.makeMove('h5', 'f7');
    expect(mate?.record.san).toBe('Qxf7#');
    expect(mate?.gameOver?.type).toBe('checkmate');
    expect(mate?.gameOver?.winner).toBe('w');
  });

  it('detecta afogamento (stalemate)', () => {
    const ctrl = new ChessController('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    expect(ctrl.isInCheck()).toBe(false);
    expect(ctrl.getAllLegalMoves()).toHaveLength(0);
    expect(ctrl.getGameOver()?.type).toBe('stalemate');
  });

  it('implementa roque pequeno e grande e bloqueia quando casa está atacada', () => {
    const ctrl = new ChessController('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    expect(ctrl.makeMove('e1', 'g1')?.record.san).toBe('O-O');
    expect(ctrl.makeMove('e8', 'c8')?.record.san).toBe('O-O-O');

    // Casa f1 atacada por bispo preto impede roque pequeno
    const blocked = new ChessController('4k3/8/8/8/8/3b4/8/R3K2R w KQ - 0 1');
    expect(blocked.makeMove('e1', 'g1')).toBeNull();
    // Roque grande ainda é permitido (e1, d1, c1 não atacadas)
    expect(blocked.makeMove('e1', 'c1')?.record.san).toBe('O-O-O');
  });

  it('implementa en passant e respeita pino horizontal', () => {
    const ctrl = new ChessController();
    ctrl.makeMove('e2', 'e4');
    ctrl.makeMove('a7', 'a6');
    ctrl.makeMove('e4', 'e5');
    ctrl.makeMove('d7', 'd5');
    const ep = ctrl.makeMove('e5', 'd6');
    expect(ep?.record.san).toBe('exd6');
    expect(ep?.record.flags).toContain('e');
    // O peão preto em d5 deve ter sido removido
    const board = ctrl.getBoardMatrix();
    expect(board[3]?.[3]).toBeNull();

    // Pino horizontal: rei em a5, peão branco em e5, peão preto recém-avançado em d5, torre preta em h5
    const pinnedEp = new ChessController('4k3/8/8/K2pP2r/8/8/8/8 w - d6 0 1');
    expect(pinnedEp.makeMove('e5', 'd6')).toBeNull();
  });

  it('suporta promoção de peões para Q, R, B e N', () => {
    for (const promo of ['q', 'r', 'b', 'n'] as const) {
      const ctrl = new ChessController('7k/P7/8/8/8/8/8/7K w - - 0 1');
      expect(ctrl.isPromotionMove('a7', 'a8')).toBe(true);
      const res = ctrl.makeMove('a7', 'a8', promo);
      expect(res?.record.promotion).toBe(promo);
      expect(res?.record.san.includes(`=${promo.toUpperCase()}`)).toBe(true);
    }
  });

  it('detecta empate por repetição tripla', () => {
    const ctrl = new ChessController();
    const seq: Array<['g1' | 'f3' | 'g8' | 'f6' | 'b1' | 'c3', 'f3' | 'g1' | 'f6' | 'g8' | 'c3' | 'b1']> = [];
    void seq;
    // Ciclo completo de cavalos repetindo a posição inicial 3 vezes
    for (let i = 0; i < 2; i++) {
      ctrl.makeMove('g1', 'f3');
      ctrl.makeMove('g8', 'f6');
      ctrl.makeMove('f3', 'g1');
      ctrl.makeMove('f6', 'g8');
    }
    expect(ctrl.getGameOver()?.type).toBe('threefold');
  });

  it('detecta empate pela regra dos 50 lances', () => {
    // Halfmove clock em 99: próximo lance sem captura/peão dispara regra dos 50 lances
    const ctrl = new ChessController('4k3/8/8/8/8/8/R7/4K3 w - - 99 60');
    const res = ctrl.makeMove('a2', 'b2');
    expect(res?.gameOver?.type).toBe('fifty-move');
  });

  it('detecta empate por material insuficiente', () => {
    const ctrl = new ChessController('4k3/8/8/8/8/8/8/4KB2 w - - 0 1');
    expect(ctrl.getGameOver()?.type).toBe('insufficient');
  });

  it('exporta PGN válido com cabeçalhos e notação SAN desambiguada', () => {
    const ctrl = new ChessController();
    ctrl.makeMove('e2', 'e4');
    ctrl.makeMove('e7', 'e5');
    ctrl.makeMove('g1', 'f3');
    ctrl.makeMove('b8', 'c6');
    const pgn = ctrl.getPgn({ white: 'Alice', black: 'Bob', event: 'Teste' });
    expect(pgn).toContain('[White "Alice"]');
    expect(pgn).toContain('[Black "Bob"]');
    expect(pgn).toContain('1. e4 e5 2. Nf3 Nc6');
  });

  it('suporta abandono e derrota por tempo explícitos', () => {
    const ctrl = new ChessController();
    ctrl.makeMove('e2', 'e4');
    const resign = ctrl.resign('w');
    expect(resign?.type).toBe('resign');
    expect(resign?.winner).toBe('b');

    const ctrl2 = new ChessController();
    const timeout = ctrl2.timeout('b', { w: 15000, b: 0 });
    expect(timeout?.type).toBe('timeout');
    expect(timeout?.winner).toBe('w');
  });
});
