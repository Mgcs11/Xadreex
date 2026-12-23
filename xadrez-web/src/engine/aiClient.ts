import type { DifficultyId } from '../chess/types';
import { findBestMove, type AiSearchResult } from './chessAi';
import { reviewGame } from './gameReviewer';
import type { GameReviewReport, ReviewInputMove } from './moveClassifier';
import type { AiWorkerRequest, AiWorkerResponse } from './aiWorker';

interface PendingSearch {
  resolve: (result: AiSearchResult | null) => void;
}

interface PendingReview {
  resolve: (report: GameReviewReport | null) => void;
  onProgress?: (done: number, total: number) => void;
}

/**
 * Offloads chess AI searches and post-game move reviews to a dedicated Web Worker.
 * Supports independent cancellation for live searches and post-game analysis.
 */
export class AiClient {
  private worker: Worker | null = null;
  private nextRequestId = 1;
  private activeSearchId: number | null = null;
  private activeReviewId: number | null = null;
  private pendingSearches = new Map<number, PendingSearch>();
  private pendingReviews = new Map<number, PendingReview>();

  private ensureWorker(): Worker | null {
    if (this.worker) return this.worker;
    if (typeof Worker === 'undefined') return null;
    try {
      const worker = new Worker(new URL('./aiWorker.ts', import.meta.url), {
        type: 'module',
      });
      worker.addEventListener('message', (event: MessageEvent<AiWorkerResponse>) => {
        const msg = event.data;
        if (msg.kind === 'search-result') {
          const entry = this.pendingSearches.get(msg.requestId);
          if (!entry) return;
          this.pendingSearches.delete(msg.requestId);
          if (msg.requestId === this.activeSearchId) {
            this.activeSearchId = null;
            entry.resolve(msg.result);
          } else {
            entry.resolve(null);
          }
          return;
        }

        if (msg.kind === 'review-progress') {
          const entry = this.pendingReviews.get(msg.requestId);
          if (entry && msg.requestId === this.activeReviewId && entry.onProgress) {
            entry.onProgress(msg.done, msg.total);
          }
          return;
        }

        if (msg.kind === 'review-result') {
          const entry = this.pendingReviews.get(msg.requestId);
          if (!entry) return;
          this.pendingReviews.delete(msg.requestId);
          if (msg.requestId === this.activeReviewId) {
            this.activeReviewId = null;
            entry.resolve(msg.report);
          } else {
            entry.resolve(null);
          }
        }
      });
      worker.addEventListener('error', () => {
        this.cancel();
        this.cancelReview();
      });
      this.worker = worker;
      return worker;
    } catch {
      return null;
    }
  }

  public search(fen: string, difficulty: DifficultyId): Promise<AiSearchResult | null> {
    this.cancel();
    const requestId = this.nextRequestId++;
    this.activeSearchId = requestId;

    const worker = this.ensureWorker();
    if (!worker) {
      return new Promise((resolve) => {
        setTimeout(() => {
          if (this.activeSearchId !== requestId) {
            resolve(null);
            return;
          }
          this.activeSearchId = null;
          resolve(findBestMove(fen, difficulty));
        }, 16);
      });
    }

    return new Promise((resolve) => {
      this.pendingSearches.set(requestId, { resolve });
      const payload: AiWorkerRequest = { kind: 'search', requestId, fen, difficulty };
      worker.postMessage(payload);
    });
  }

  public reviewGame(
    moves: ReviewInputMove[],
    onProgress?: (done: number, total: number) => void,
  ): Promise<GameReviewReport | null> {
    this.cancelReview();
    const requestId = this.nextRequestId++;
    this.activeReviewId = requestId;

    const worker = this.ensureWorker();
    if (!worker) {
      return new Promise((resolve) => {
        setTimeout(() => {
          if (this.activeReviewId !== requestId) {
            resolve(null);
            return;
          }
          this.activeReviewId = null;
          resolve(reviewGame(moves, onProgress));
        }, 16);
      });
    }

    return new Promise((resolve) => {
      this.pendingReviews.set(requestId, { resolve, onProgress });
      const payload: AiWorkerRequest = { kind: 'review', requestId, moves };
      worker.postMessage(payload);
    });
  }

  public cancel(): void {
    this.activeSearchId = null;
    for (const [, entry] of this.pendingSearches) {
      entry.resolve(null);
    }
    this.pendingSearches.clear();
  }

  public cancelReview(): void {
    this.activeReviewId = null;
    for (const [, entry] of this.pendingReviews) {
      entry.resolve(null);
    }
    this.pendingReviews.clear();
  }

  public destroy(): void {
    this.cancel();
    this.cancelReview();
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
  }
}
