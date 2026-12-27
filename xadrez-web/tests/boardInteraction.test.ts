import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChessController } from '../src/chess/chessController';
import type { Square } from '../src/chess/types';
import { BoardInteraction } from '../src/ui/boardInteraction';
import { BoardRenderer } from '../src/ui/boardRenderer';

function mockBoardRect(boardEl: HTMLElement): void {
  vi.spyOn(boardEl, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: 400,
    bottom: 400,
    width: 400,
    height: 400,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  });
}

function centerOf(square: Square, flipped = false): { x: number; y: number } {
  const file = square.charCodeAt(0) - 97;
  const rank = 8 - parseInt(square[1] ?? '1', 10);
  const colIdx = flipped ? 7 - file : file;
  const rowIdx = flipped ? 7 - rank : rank;
  return { x: colIdx * 50 + 25, y: rowIdx * 50 + 25 };
}

function createPointer(
  type: string,
  coords: { x: number; y: number },
  pointerId = 1,
  pointerType = 'mouse',
): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId,
    pointerType,
    button: 0,
    clientX: coords.x,
    clientY: coords.y,
  });
}

describe('BoardInteraction — Drag-and-drop e clique', () => {
  let boardEl: HTMLDivElement;
  let ctrl: ChessController;
  let renderer: BoardRenderer;
  let selected: Square | null;
  let onAttemptMove: ReturnType<typeof vi.fn>;
  let interaction: BoardInteraction;

  beforeEach(() => {
    document.body.innerHTML = '';
    boardEl = document.createElement('div');
    boardEl.id = 'board';
    document.body.appendChild(boardEl);
    mockBoardRect(boardEl);

    ctrl = new ChessController();
    renderer = new BoardRenderer(boardEl);
    selected = null;
    onAttemptMove = vi.fn((from: Square, to: Square) => {
      ctrl.makeMove(from, to);
      selected = null;
    });

    const sync = (): void => {
      renderer.render({
        fen: ctrl.getFen(),
        flipped: false,
        selected,
        focusedSquare: 'e2',
        legalMoves: selected ? ctrl.getLegalMovesFrom(selected) : [],
        lastMove: null,
        hintMove: null,
        dragTarget: null,
        dragSource: null,
        inCheckKing: null,
        pieceStyle: 'classic',
        showLegalMoves: true,
        highlightLastMove: true,
        showCoords: true,
        animations: false,
      });
    };

    interaction = new BoardInteraction(boardEl, renderer, {
      canInteract: () => true,
      isFlipped: () => false,
      getTurn: () => ctrl.getTurn(),
      getPieceAt: (sq) => {
        const m = ctrl.getBoardMatrix();
        const r = 8 - parseInt(sq[1] ?? '1', 10);
        const c = sq.charCodeAt(0) - 97;
        return m[r]?.[c] ?? null;
      },
      getPieceStyle: () => 'classic',
      getSelected: () => selected,
      isLegalTarget: (f, t) => ctrl.getLegalMovesFrom(f).some((m) => m.to === t),
      onSelect: (sq) => {
        selected = sq;
        sync();
      },
      onAttemptMove: (f, t, viaDrag) => {
        onAttemptMove(f, t, viaDrag);
        sync();
      },
      onDragStateChange: () => {},
      onFocusChange: () => {},
    });

    sync();
  });

  it('executa movimento via drag-and-drop e remove o drag-ghost após soltar', () => {
    const start = centerOf('e2');
    const end = centerOf('e4');

    boardEl.dispatchEvent(createPointer('pointerdown', start, 1));
    boardEl.dispatchEvent(createPointer('pointermove', { x: start.x, y: start.y - 20 }, 1));
    expect(document.getElementById('drag-ghost')).not.toBeNull();

    boardEl.dispatchEvent(createPointer('pointermove', end, 1));
    boardEl.dispatchEvent(createPointer('pointerup', end, 1));

    expect(document.getElementById('drag-ghost')).toBeNull();
    expect(onAttemptMove).toHaveBeenCalledWith('e2', 'e4', true);
    expect(ctrl.getHistory()[0]?.san).toBe('e4');
  });

  it('executa movimento por clique na peça e clique no destino', () => {
    const from = centerOf('d2');
    const to = centerOf('d4');

    boardEl.dispatchEvent(createPointer('pointerdown', from, 1));
    boardEl.dispatchEvent(createPointer('pointerup', from, 1));
    expect(selected).toBe('d2');

    boardEl.dispatchEvent(createPointer('pointerdown', to, 2));
    boardEl.dispatchEvent(createPointer('pointerup', to, 2));
    expect(onAttemptMove).toHaveBeenCalledWith('d2', 'd4', false);
    expect(ctrl.getHistory()[0]?.san).toBe('d4');
  });

  it('ignora segundo toque simultâneo (proteção multi-toque) e limpa ghost no cancelamento', () => {
    const e2 = centerOf('e2');
    const a2 = centerOf('a2');

    boardEl.dispatchEvent(createPointer('pointerdown', e2, 1));
    boardEl.dispatchEvent(createPointer('pointermove', { x: e2.x, y: e2.y - 30 }, 1));
    expect(document.getElementById('drag-ghost')).not.toBeNull();

    // Segundo dedo tenta iniciar outro arraste
    boardEl.dispatchEvent(createPointer('pointerdown', a2, 2));
    boardEl.dispatchEvent(createPointer('pointercancel', e2, 1));

    expect(document.getElementById('drag-ghost')).toBeNull();
    expect(onAttemptMove).not.toHaveBeenCalled();
    interaction.destroy();
  });

  it('mapeia coordenadas corretamente quando o tabuleiro está invertido (flipped)', () => {
    const pt = centerOf('e2', true);
    expect(renderer.getSquareFromPoint(pt.x, pt.y, true)).toBe('e2');
  });

  it('alinha soltura touch com o deslocamento visual do dedo (TOUCH_OFFSET_Y)', () => {
    const start = centerOf('e2');
    const targetVisual = centerOf('e4');
    // Dedo está 28px abaixo da peça elevada visualmente sobre e4
    const fingerPos = { x: targetVisual.x, y: targetVisual.y + 28 };

    boardEl.dispatchEvent(createPointer('pointerdown', start, 1, 'touch'));
    boardEl.dispatchEvent(createPointer('pointermove', fingerPos, 1, 'touch'));
    boardEl.dispatchEvent(createPointer('pointerup', fingerPos, 1, 'touch'));

    expect(document.getElementById('drag-ghost')).toBeNull();
    expect(onAttemptMove).toHaveBeenCalledWith('e2', 'e4', true);
    expect(ctrl.getHistory()[0]?.san).toBe('e4');
  });

  it('desmarca a peça ao tocar novamente na mesma casa sem arrastar', () => {
    const e2 = centerOf('e2');

    boardEl.dispatchEvent(createPointer('pointerdown', e2, 1, 'touch'));
    boardEl.dispatchEvent(createPointer('pointerup', e2, 1, 'touch'));
    expect(selected).toBe('e2');

    boardEl.dispatchEvent(createPointer('pointerdown', e2, 2, 'touch'));
    boardEl.dispatchEvent(createPointer('pointerup', e2, 2, 'touch'));
    expect(selected).toBeNull();
  });
});
