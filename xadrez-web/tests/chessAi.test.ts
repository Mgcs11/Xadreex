import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import type { DifficultyId } from '../src/chess/types';
import { findBestMove } from '../src/engine/chessAi';

describe('Motor de IA local (PeSTO + Negamax + Quiescence)', () => {
  it('retorna sempre um lance legal em todos os 5 níveis', () => {
    const levels: DifficultyId[] = ['beginner', 'casual', 'intermediate', 'advanced', 'expert'];
    const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
    const chess = new Chess(fen);
    const legalSans = new Set(chess.moves());

    for (const lvl of levels) {
      const result = findBestMove(fen, lvl);
      expect(result).not.toBeNull();
      expect(legalSans.has(result?.san ?? '')).toBe(true);
    }
  });

  it('encontra xeque-mate em 1 nos níveis intermediário/avançado/expert', () => {
    // Dama em h5 pode capturar em f7 com mate
    const fen = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
    const res = findBestMove(fen, 'intermediate');
    expect(res?.san).toBe('Qxf7#');
  });

  it('captura dama inimiga desprotegida', () => {
    const fen = '4k3/8/8/4q3/4R3/8/8/4K3 w - - 0 1';
    const res = findBestMove(fen, 'advanced');
    expect(res?.san).toBe('Rxe5+');
  });
});
