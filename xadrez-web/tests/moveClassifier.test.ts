import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { renderClassificationSymbol } from '../src/assets/icons';
import { reviewGame } from '../src/engine/gameReviewer';
import {
  CLASSIFICATION_META,
  CLASSIFICATION_ORDER,
  classifyMove,
  type ClassifyMoveInput,
  type ReviewInputMove,
} from '../src/engine/moveClassifier';

function baseInput(overrides: Partial<ClassifyMoveInput> = {}): ClassifyMoveInput {
  return {
    san: 'Nf3',
    isBook: false,
    isOnlyLegalMove: false,
    playedIsBest: false,
    bestSan: 'e4',
    bestEvalMover: 80,
    secondBestEvalMover: 50,
    evalAfterMover: 80,
    prevEvalMover: 60,
    isPieceSacrifice: false,
    isTacticalThreat: false,
    opponentReplyGap: 0,
    isMateDelivered: false,
    ...overrides,
  };
}

describe('Classificador de lances — 11 categorias', () => {
  it('define todas as 11 classificações com metadados e ícones distintos', () => {
    expect(CLASSIFICATION_ORDER).toEqual([
      'brilliant',
      'great',
      'best',
      'excellent',
      'good',
      'book',
      'tricky',
      'inaccuracy',
      'mistake',
      'blunder',
      'miss',
    ]);

    const labels = new Set<string>();
    const colors = new Set<string>();
    for (const id of CLASSIFICATION_ORDER) {
      const meta = CLASSIFICATION_META[id];
      expect(meta.label.length).toBeGreaterThan(0);
      expect(renderClassificationSymbol(id).length).toBeGreaterThan(0);
      labels.add(meta.label);
      colors.add(meta.color);
    }
    expect(labels.size).toBe(11);
    expect(colors.size).toBe(11);
  });

  it('classifica corretamente cada uma das 11 categorias', () => {
    expect(classifyMove(baseInput({ isBook: true, san: 'e4' })).classification).toBe('book');

    expect(
      classifyMove(
        baseInput({
          san: 'Bxh7+',
          isPieceSacrifice: true,
          playedIsBest: true,
          bestEvalMover: 320,
          evalAfterMover: 320,
        }),
      ).classification,
    ).toBe('brilliant');

    expect(
      classifyMove(
        baseInput({
          san: 'Qf6',
          playedIsBest: true,
          bestEvalMover: 240,
          secondBestEvalMover: 10,
          evalAfterMover: 240,
        }),
      ).classification,
    ).toBe('great');

    expect(
      classifyMove(
        baseInput({
          san: 'O-O',
          playedIsBest: true,
          bestEvalMover: 90,
          secondBestEvalMover: 60,
          evalAfterMover: 90,
        }),
      ).classification,
    ).toBe('best');

    expect(
      classifyMove(
        baseInput({
          san: 'd3',
          bestEvalMover: 100,
          evalAfterMover: 78,
        }),
      ).classification,
    ).toBe('excellent');

    expect(
      classifyMove(
        baseInput({
          san: 'a3',
          bestEvalMover: 100,
          evalAfterMover: 40,
        }),
      ).classification,
    ).toBe('good');

    expect(
      classifyMove(
        baseInput({
          san: 'Bb5+',
          bestEvalMover: 120,
          evalAfterMover: 60,
          isTacticalThreat: true,
          opponentReplyGap: 240,
        }),
      ).classification,
    ).toBe('tricky');

    expect(
      classifyMove(
        baseInput({
          san: 'h3',
          bestEvalMover: 120,
          evalAfterMover: 0,
        }),
      ).classification,
    ).toBe('inaccuracy');

    expect(
      classifyMove(
        baseInput({
          san: 'Na4',
          bestEvalMover: 120,
          evalAfterMover: -120,
        }),
      ).classification,
    ).toBe('mistake');

    expect(
      classifyMove(
        baseInput({
          san: 'Qxh7',
          bestEvalMover: 100,
          evalAfterMover: -380,
        }),
      ).classification,
    ).toBe('blunder');

    expect(
      classifyMove(
        baseInput({
          san: 'Re1',
          bestEvalMover: 400,
          evalAfterMover: 140,
        }),
      ).classification,
    ).toBe('miss');
  });

  it('revisa uma partida completa (Mate do Pastor) e produz precisão e contagens coerentes', () => {
    const sans = ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'];
    const chess = new Chess();
    const moves: ReviewInputMove[] = [];
    sans.forEach((san, idx) => {
      const fenBefore = chess.fen();
      const m = chess.move(san);
      moves.push({
        plyIndex: idx,
        moveNumber: Math.floor(idx / 2) + 1,
        color: m.color,
        san: m.san,
        from: m.from,
        to: m.to,
        piece: m.piece,
        ...(m.captured ? { captured: m.captured } : {}),
        fenBefore,
        fenAfter: chess.fen(),
      });
    });

    const report = reviewGame(moves);
    expect(report.moves).toHaveLength(7);
    expect(report.evalCurveWhite).toHaveLength(8);
    expect(report.moves[0]?.classification).toBe('book');
    expect(report.moves[1]?.classification).toBe('book');
    // 3...Nf6 permite Qxf7# (mate em 1) => blunder
    expect(report.moves[5]?.classification).toBe('blunder');
    // 4.Qxf7# entrega xeque-mate => best
    expect(report.moves[6]?.classification).toBe('best');

    expect(report.white.accuracy).toBeGreaterThanOrEqual(0);
    expect(report.white.accuracy).toBeLessThanOrEqual(100);
    expect(report.black.accuracy).toBeGreaterThanOrEqual(0);
    expect(report.black.accuracy).toBeLessThanOrEqual(100);

    const whiteTotal = Object.values(report.white.counts).reduce((a, b) => a + b, 0);
    const blackTotal = Object.values(report.black.counts).reduce((a, b) => a + b, 0);
    expect(whiteTotal).toBe(4);
    expect(blackTotal).toBe(3);
  });
});
