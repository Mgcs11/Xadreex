import { Chess } from 'chess.js';
import type {
  BoardPiece,
  Color,
  GameOverState,
  Move,
  MoveRecord,
  PgnMetadata,
  PieceSymbol,
  PositionSnapshot,
  PromotionPiece,
  Square,
} from './types';
import { MATERIAL_VALUES } from './types';

export interface CapturedState {
  byWhite: PieceSymbol[];
  byBlack: PieceSymbol[];
  advantageWhite: number; // >0 white ahead, <0 black ahead
}

const STARTING_COUNTS: Record<PieceSymbol, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

const CAPTURE_ORDER: readonly PieceSymbol[] = ['q', 'r', 'b', 'n', 'p'] as const;

export function otherColor(c: Color): Color {
  return c === 'w' ? 'b' : 'w';
}

export function squareToCoords(square: Square): { r: number; c: number } {
  const file = square.charCodeAt(0) - 97;
  const rank = parseInt(square[1] ?? '1', 10);
  return { r: 8 - rank, c: file };
}

export function coordsToSquare(r: number, c: number): Square | null {
  if (r < 0 || r > 7 || c < 0 || c > 7) return null;
  const file = String.fromCharCode(97 + c);
  const rank = String(8 - r);
  return `${file}${rank}` as Square;
}

export function computeCapturedFromFen(fen: string): CapturedState {
  const temp = new Chess(fen);
  const counts: Record<Color, Record<PieceSymbol, number>> = {
    w: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
    b: { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 },
  };
  let whiteMaterial = 0;
  let blackMaterial = 0;

  for (const row of temp.board()) {
    for (const sq of row) {
      if (!sq) continue;
      counts[sq.color][sq.type] += 1;
      if (sq.color === 'w') whiteMaterial += MATERIAL_VALUES[sq.type];
      else blackMaterial += MATERIAL_VALUES[sq.type];
    }
  }

  const byWhite: PieceSymbol[] = [];
  const byBlack: PieceSymbol[] = [];

  for (const type of CAPTURE_ORDER) {
    const missingBlack = Math.max(0, STARTING_COUNTS[type] - counts.b[type]);
    for (let i = 0; i < missingBlack; i++) byWhite.push(type);

    const missingWhite = Math.max(0, STARTING_COUNTS[type] - counts.w[type]);
    for (let i = 0; i < missingWhite; i++) byBlack.push(type);
  }

  return {
    byWhite,
    byBlack,
    advantageWhite: whiteMaterial - blackMaterial,
  };
}

export class ChessController {
  private chess: Chess;
  private positions: PositionSnapshot[] = [];
  private history: MoveRecord[] = [];
  private redoStack: Move[] = [];
  private forcedGameOver: GameOverState | null = null;
  private viewIndex = 0;

  constructor(initialFen?: string) {
    this.chess = initialFen ? new Chess(initialFen) : new Chess();
    this.positions = [this.buildSnapshot(null, { w: 0, b: 0 })];
    this.viewIndex = 0;
  }

  public reset(options?: { fen?: string; initialClockMs?: number }): void {
    this.chess = options?.fen ? new Chess(options.fen) : new Chess();
    this.history = [];
    this.redoStack = [];
    this.forcedGameOver = null;
    const ms = Math.max(0, options?.initialClockMs ?? 0);
    this.positions = [this.buildSnapshot(null, { w: ms, b: ms })];
    this.viewIndex = 0;
  }

  private buildSnapshot(
    lastMove: { from: Square; to: Square } | null,
    clocks: Record<Color, number>,
  ): PositionSnapshot {
    return {
      fen: this.chess.fen(),
      turn: this.chess.turn(),
      lastMove: lastMove ? { ...lastMove } : null,
      inCheck: this.chess.inCheck(),
      gameOver: this.computeGameOver(),
      clocks: { w: clocks.w, b: clocks.b },
    };
  }

  private computeGameOver(): GameOverState | null {
    if (this.forcedGameOver) return this.forcedGameOver;
    if (this.chess.isCheckmate()) {
      return {
        type: 'checkmate',
        winner: otherColor(this.chess.turn()),
        reason: 'Xeque-mate',
      };
    }
    if (this.chess.isStalemate()) {
      return {
        type: 'stalemate',
        reason: 'Afogamento',
      };
    }
    if (this.chess.isInsufficientMaterial()) {
      return {
        type: 'insufficient',
        reason: 'Material insuficiente',
      };
    }
    if (this.chess.isThreefoldRepetition()) {
      return {
        type: 'threefold',
        reason: 'Empate por repetição tripla',
      };
    }
    if (this.chess.isDrawByFiftyMoves()) {
      return {
        type: 'fifty-move',
        reason: 'Empate pela regra dos 50 lances',
      };
    }
    return null;
  }

  public getTurn(): Color {
    return this.chess.turn();
  }

  public getFen(): string {
    return this.chess.fen();
  }

  public isInCheck(): boolean {
    return this.chess.inCheck();
  }

  public getGameOver(): GameOverState | null {
    return this.computeGameOver();
  }

  public isGameOver(): boolean {
    return this.computeGameOver() !== null;
  }

  public getPlyCount(): number {
    return this.history.length;
  }

  public getHistory(): readonly MoveRecord[] {
    return this.history;
  }

  public getViewIndex(): number {
    return this.viewIndex;
  }

  public getLatestIndex(): number {
    return Math.max(0, this.positions.length - 1);
  }

  public isViewingLatest(): boolean {
    return this.viewIndex >= this.positions.length - 1;
  }

  public setViewIndex(index: number): number {
    const max = this.getLatestIndex();
    this.viewIndex = Math.max(0, Math.min(max, index));
    return this.viewIndex;
  }

  public getSnapshot(index = this.viewIndex): PositionSnapshot {
    const clamped = Math.max(0, Math.min(this.getLatestIndex(), index));
    const snap = this.positions[clamped];
    if (!snap) {
      return this.buildSnapshot(null, { w: 0, b: 0 });
    }
    return snap;
  }

  public updateLatestClocks(clocks: Record<Color, number>): void {
    const lastIdx = this.positions.length - 1;
    const lastSnap = this.positions[lastIdx];
    if (lastSnap) {
      lastSnap.clocks = { w: clocks.w, b: clocks.b };
    }
  }

  public getBoardMatrix(fen?: string): (BoardPiece | null)[][] {
    const target = fen ? new Chess(fen) : this.chess;
    return target.board().map((row) =>
      row.map((cell) => (cell ? { color: cell.color, type: cell.type } : null)),
    );
  }

  public getKingSquare(color: Color, fen?: string): Square | null {
    const target = fen ? new Chess(fen) : this.chess;
    const board = target.board();
    for (let r = 0; r < 8; r++) {
      const row = board[r];
      if (!row) continue;
      for (let c = 0; c < 8; c++) {
        const cell = row[c];
        if (cell && cell.type === 'k' && cell.color === color) {
          return coordsToSquare(r, c);
        }
      }
    }
    return null;
  }

  public getCapturedAndAdvantage(fen?: string): CapturedState {
    return computeCapturedFromFen(fen ?? this.getSnapshot().fen);
  }

  public getLegalMovesFrom(square: Square): Move[] {
    if (this.isGameOver()) return [];
    return this.chess.moves({ square, verbose: true });
  }

  public getAllLegalMoves(): Move[] {
    if (this.isGameOver()) return [];
    return this.chess.moves({ verbose: true });
  }

  public isPromotionMove(from: Square, to: Square): boolean {
    const moves = this.getLegalMovesFrom(from);
    return moves.some((m) => m.to === to && Boolean(m.promotion));
  }

  public makeMove(
    from: Square,
    to: Square,
    promotion?: PromotionPiece,
    clocksSnapshot?: Record<Color, number>,
  ): { move: Move; record: MoveRecord; gameOver: GameOverState | null } | null {
    if (this.isGameOver()) return null;

    let executed: Move;
    try {
      executed = this.chess.move({
        from,
        to,
        ...(promotion ? { promotion } : {}),
      });
    } catch {
      return null;
    }

    const plyIndex = this.history.length;
    const moveNumber = Math.floor(plyIndex / 2) + 1;
    const record: MoveRecord = {
      plyIndex,
      moveNumber,
      color: executed.color,
      san: executed.san,
      from: executed.from,
      to: executed.to,
      flags: executed.flags,
      ...(executed.captured ? { captured: executed.captured } : {}),
      ...(executed.promotion ? { promotion: executed.promotion } : {}),
    };

    this.history.push(record);
    this.redoStack = [];
    this.forcedGameOver = null;

    const prevClocks = clocksSnapshot ?? this.positions[this.positions.length - 1]?.clocks ?? { w: 0, b: 0 };
    const snap = this.buildSnapshot({ from: executed.from, to: executed.to }, prevClocks);
    this.positions.push(snap);
    this.viewIndex = this.positions.length - 1;

    return { move: executed, record, gameOver: snap.gameOver };
  }

  public canUndo(): boolean {
    return this.history.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public undo(steps = 1): number {
    let undone = 0;
    const count = Math.max(1, Math.floor(steps));
    while (undone < count && this.history.length > 0) {
      const m = this.chess.undo();
      if (!m) break;
      this.redoStack.push(m);
      this.history.pop();
      this.positions.pop();
      undone += 1;
    }
    if (undone > 0) {
      this.forcedGameOver = null;
      const latest = this.positions[this.positions.length - 1];
      if (latest) latest.gameOver = this.computeGameOver();
      this.viewIndex = Math.max(0, this.positions.length - 1);
    }
    return undone;
  }

  public redo(steps = 1): number {
    let redone = 0;
    const count = Math.max(1, Math.floor(steps));
    while (redone < count && this.redoStack.length > 0) {
      const next = this.redoStack.pop();
      if (!next) break;
      try {
        const executed = this.chess.move({
          from: next.from,
          to: next.to,
          ...(next.promotion ? { promotion: next.promotion } : {}),
        });
        const plyIndex = this.history.length;
        this.history.push({
          plyIndex,
          moveNumber: Math.floor(plyIndex / 2) + 1,
          color: executed.color,
          san: executed.san,
          from: executed.from,
          to: executed.to,
          flags: executed.flags,
          ...(executed.captured ? { captured: executed.captured } : {}),
          ...(executed.promotion ? { promotion: executed.promotion } : {}),
        });
        const prevClocks = this.positions[this.positions.length - 1]?.clocks ?? { w: 0, b: 0 };
        this.positions.push(this.buildSnapshot({ from: executed.from, to: executed.to }, prevClocks));
        redone += 1;
      } catch {
        break;
      }
    }
    if (redone > 0) {
      this.forcedGameOver = null;
      this.viewIndex = Math.max(0, this.positions.length - 1);
    }
    return redone;
  }

  public resign(loserColor: Color): GameOverState | null {
    if (this.isGameOver()) return this.computeGameOver();
    this.forcedGameOver = {
      type: 'resign',
      winner: otherColor(loserColor),
      reason: loserColor === 'w' ? 'Brancas abandonaram' : 'Pretas abandonaram',
    };
    const latest = this.positions[this.positions.length - 1];
    if (latest) latest.gameOver = this.forcedGameOver;
    return this.forcedGameOver;
  }

  public timeout(loserColor: Color, clocksSnapshot?: Record<Color, number>): GameOverState | null {
    if (this.isGameOver()) return this.computeGameOver();
    this.forcedGameOver = {
      type: 'timeout',
      winner: otherColor(loserColor),
      reason: loserColor === 'w' ? 'Tempo das brancas esgotado' : 'Tempo das pretas esgotado',
    };
    const latest = this.positions[this.positions.length - 1];
    if (latest) {
      latest.gameOver = this.forcedGameOver;
      if (clocksSnapshot) latest.clocks = { ...clocksSnapshot };
    }
    return this.forcedGameOver;
  }

  public loadFromOnline(pgn: string, fen: string, clocks: Record<Color, number>, gameOver: GameOverState | null): boolean {
    const fresh = new Chess();
    let loaded = false;
    if (pgn.trim()) {
      try {
        fresh.loadPgn(pgn);
        loaded = true;
      } catch {
        loaded = false;
      }
    }
    if (!loaded && fen) {
      try {
        fresh.load(fen);
        loaded = true;
      } catch {
        return false;
      }
    }
    if (!loaded) return false;

    this.chess = fresh;
    this.redoStack = [];
    this.forcedGameOver = gameOver ? { ...gameOver } : null;

    // Rebuild snapshots from PGN history so navigation works seamlessly online
    const replay = new Chess();
    const moves = fresh.history({ verbose: true });
    this.history = [];
    this.positions = [
      {
        fen: replay.fen(),
        turn: replay.turn(),
        lastMove: null,
        inCheck: replay.inCheck(),
        gameOver: null,
        clocks: { w: clocks.w, b: clocks.b },
      },
    ];

    moves.forEach((m, idx) => {
      try {
        const applied = replay.move({
          from: m.from,
          to: m.to,
          ...(m.promotion ? { promotion: m.promotion } : {}),
        });
        this.history.push({
          plyIndex: idx,
          moveNumber: Math.floor(idx / 2) + 1,
          color: applied.color,
          san: applied.san,
          from: applied.from,
          to: applied.to,
          flags: applied.flags,
          ...(applied.captured ? { captured: applied.captured } : {}),
          ...(applied.promotion ? { promotion: applied.promotion } : {}),
        });
        this.positions.push({
          fen: replay.fen(),
          turn: replay.turn(),
          lastMove: { from: applied.from, to: applied.to },
          inCheck: replay.inCheck(),
          gameOver: null,
          clocks: { w: clocks.w, b: clocks.b },
        });
      } catch {
        // skip invalid replay entry
      }
    });

    const lastSnap = this.positions[this.positions.length - 1];
    if (lastSnap) {
      lastSnap.gameOver = this.computeGameOver();
      lastSnap.clocks = { w: clocks.w, b: clocks.b };
    }
    this.viewIndex = Math.max(0, this.positions.length - 1);
    return true;
  }

  public getPgn(meta: PgnMetadata = {}): string {
    const today = new Date();
    const defaultDate = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
    const over = this.computeGameOver();
    let result = '*';
    if (over) {
      if (over.winner === 'w') result = '1-0';
      else if (over.winner === 'b') result = '0-1';
      else result = '1/2-1/2';
    }

    const pgnChess = new Chess();
    try {
      const srcMoves = this.chess.history({ verbose: true });
      for (const m of srcMoves) {
        pgnChess.move({ from: m.from, to: m.to, ...(m.promotion ? { promotion: m.promotion } : {}) });
      }
    } catch {
      // keep headers-only fallback
    }

    pgnChess.setHeader('Event', meta.event ?? 'Partida Xadreex');
    pgnChess.setHeader('Site', meta.site ?? 'Xadreex Web');
    pgnChess.setHeader('Date', meta.date ?? defaultDate);
    pgnChess.setHeader('Round', '-');
    pgnChess.setHeader('White', meta.white ?? 'Brancas');
    pgnChess.setHeader('Black', meta.black ?? 'Pretas');
    pgnChess.setHeader('Result', result);

    return pgnChess.pgn();
  }
}
