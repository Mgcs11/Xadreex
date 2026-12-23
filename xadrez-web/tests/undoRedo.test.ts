import { describe, expect, it } from 'vitest';
import { ChessController } from '../src/chess/chessController';

describe('Undo / Redo e navegação de snapshots', () => {
  it('desfaz e refaz lances em modo 2 jogadores (1 ply por vez)', () => {
    const ctrl = new ChessController();
    ctrl.makeMove('e2', 'e4');
    ctrl.makeMove('e7', 'e5');
    ctrl.makeMove('g1', 'f3');
    expect(ctrl.getPlyCount()).toBe(3);

    expect(ctrl.undo(1)).toBe(1);
    expect(ctrl.getPlyCount()).toBe(2);
    expect(ctrl.getTurn()).toBe('w');
    expect(ctrl.canRedo()).toBe(true);

    expect(ctrl.redo(1)).toBe(1);
    expect(ctrl.getPlyCount()).toBe(3);
    expect(ctrl.getHistory()[2]?.san).toBe('Nf3');
    expect(ctrl.canRedo()).toBe(false);
  });

  it('desfaz e refaz par de lances (modo contra IA)', () => {
    const ctrl = new ChessController();
    ctrl.makeMove('d2', 'd4');
    ctrl.makeMove('d7', 'd5');
    ctrl.makeMove('c2', 'c4');
    ctrl.makeMove('e7', 'e6');

    expect(ctrl.undo(2)).toBe(2);
    expect(ctrl.getPlyCount()).toBe(2);
    expect(ctrl.getTurn()).toBe('w');
    expect(ctrl.getHistory().map((m) => m.san)).toEqual(['d4', 'd5']);

    expect(ctrl.redo(2)).toBe(2);
    expect(ctrl.getPlyCount()).toBe(4);
    expect(ctrl.getHistory().map((m) => m.san)).toEqual(['d4', 'd5', 'c4', 'e6']);
  });

  it('limpa a pilha de redo ao jogar uma variante diferente', () => {
    const ctrl = new ChessController();
    ctrl.makeMove('e2', 'e4');
    ctrl.makeMove('e7', 'e5');
    ctrl.undo(1);
    expect(ctrl.canRedo()).toBe(true);

    ctrl.makeMove('c7', 'c5');
    expect(ctrl.canRedo()).toBe(false);
    expect(ctrl.getHistory().map((m) => m.san)).toEqual(['e4', 'c5']);
  });

  it('preserva snapshots para navegação histórica', () => {
    const ctrl = new ChessController();
    const initialFen = ctrl.getFen();
    ctrl.makeMove('e2', 'e4');
    const afterE4 = ctrl.getFen();
    ctrl.makeMove('e7', 'e5');

    ctrl.setViewIndex(0);
    expect(ctrl.isViewingLatest()).toBe(false);
    expect(ctrl.getSnapshot().fen).toBe(initialFen);

    ctrl.setViewIndex(1);
    expect(ctrl.getSnapshot().fen).toBe(afterE4);

    ctrl.setViewIndex(2);
    expect(ctrl.isViewingLatest()).toBe(true);
  });
});
