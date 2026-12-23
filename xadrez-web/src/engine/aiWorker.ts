import type { DifficultyId } from '../chess/types';
import { findBestMove, type AiSearchResult } from './chessAi';
import { reviewGame } from './gameReviewer';
import type { GameReviewReport, ReviewInputMove } from './moveClassifier';

export type AiWorkerRequest =
  | { kind: 'search'; requestId: number; fen: string; difficulty: DifficultyId }
  | { kind: 'review'; requestId: number; moves: ReviewInputMove[] };

export type AiWorkerResponse =
  | { kind: 'search-result'; requestId: number; result: AiSearchResult | null }
  | { kind: 'review-progress'; requestId: number; done: number; total: number }
  | { kind: 'review-result'; requestId: number; report: GameReviewReport };

self.addEventListener('message', (event: MessageEvent<AiWorkerRequest>) => {
  const data = event.data;
  if (data.kind === 'review') {
    const report = reviewGame(data.moves, (done, total) => {
      const progress: AiWorkerResponse = {
        kind: 'review-progress',
        requestId: data.requestId,
        done,
        total,
      };
      self.postMessage(progress);
    });
    const response: AiWorkerResponse = {
      kind: 'review-result',
      requestId: data.requestId,
      report,
    };
    self.postMessage(response);
    return;
  }

  const result = findBestMove(data.fen, data.difficulty);
  const response: AiWorkerResponse = {
    kind: 'search-result',
    requestId: data.requestId,
    result,
  };
  self.postMessage(response);
});
