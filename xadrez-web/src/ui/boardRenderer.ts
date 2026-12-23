import { Chess } from 'chess.js';
import { icons, renderClassificationSymbol } from '../assets/icons';
import { getPieceSvg, preloadPieceSet, type PieceCode, type PieceStyleId } from '../assets/pieces';
import { coordsToSquare, squareToCoords } from '../chess/chessController';
import { PIECE_NAMES_PT, type Color, type Move, type PieceSymbol, type Square } from '../chess/types';
import { CLASSIFICATION_META, type MoveClassification } from '../engine/moveClassifier';
import { applyThemeToElement, type UserSettings } from '../services/settings';

export interface BoardRenderState {
  fen: string;
  flipped: boolean;
  turn?: Color;
  interactive?: boolean;
  selected: Square | null;
  focusedSquare: Square | null;
  legalMoves: readonly Move[];
  lastMove: { from: Square; to: Square } | null;
  hintMove: { from: Square; to: Square } | null;
  dragTarget: Square | null;
  dragSource: Square | null;
  inCheckKing: Square | null;
  reviewBadge?: { square: Square; classification: MoveClassification } | null;
  bestMoveArrow?: { from: Square; to: Square } | null;
  pieceStyle: PieceStyleId;
  showLegalMoves: boolean;
  highlightLastMove: boolean;
  showCoords: boolean;
  animations: boolean;
}

export interface MoveAnimation {
  from: Square;
  to: Square;
  rookFrom?: Square;
  rookTo?: Square;
  isKnight?: boolean;
  capturedPiece?: PieceCode;
  capturedSquare?: Square;
  isPromotion?: boolean;
  isCheckKing?: Square | null;
  isDropSettle?: boolean;
}

interface SquareSlot {
  el: HTMLDivElement;
  rankLabel: HTMLSpanElement;
  fileLabel: HTMLSpanElement;
  indicator: HTMLSpanElement;
  pieceWrap: HTMLSpanElement;
  badgeEl: HTMLSpanElement;
  renderedPiece: PieceCode | null;
  renderedStyle: PieceStyleId | null;
  renderedBadge: MoveClassification | null;
}

function toPieceCode(color: Color, type: PieceSymbol): PieceCode {
  return `${color}${type.toUpperCase()}` as PieceCode;
}

/**
 * Renders an interactive 8x8 board by creating the 64 square nodes ONCE and updating
 * them in place on every render. Prevents DOM thrashing and keeps Pointer Capture intact.
 */
export class BoardRenderer {
  private readonly slots: SquareSlot[] = [];
  private readonly elBySquare = new Map<Square, SquareSlot>();
  private lastPreloadedStyle: PieceStyleId | null = null;

  constructor(private readonly boardEl: HTMLElement) {
    this.buildGrid();
  }

  private buildGrid(): void {
    this.boardEl.innerHTML = '';
    this.slots.length = 0;

    for (let i = 0; i < 64; i++) {
      const sqEl = document.createElement('div');
      sqEl.className = 'square';
      sqEl.setAttribute('role', 'gridcell');
      sqEl.tabIndex = -1;

      const rankLabel = document.createElement('span');
      rankLabel.className = 'coord-rank';
      rankLabel.setAttribute('aria-hidden', 'true');

      const fileLabel = document.createElement('span');
      fileLabel.className = 'coord-file';
      fileLabel.setAttribute('aria-hidden', 'true');

      const indicator = document.createElement('span');
      indicator.setAttribute('aria-hidden', 'true');
      indicator.className = 'hidden';

      const pieceWrap = document.createElement('span');
      pieceWrap.className = 'piece-el';
      pieceWrap.setAttribute('aria-hidden', 'true');

      const badgeEl = document.createElement('span');
      badgeEl.className = 'move-badge hidden';
      badgeEl.setAttribute('aria-hidden', 'true');

      sqEl.append(rankLabel, fileLabel, indicator, pieceWrap, badgeEl);
      this.boardEl.appendChild(sqEl);

      this.slots.push({
        el: sqEl,
        rankLabel,
        fileLabel,
        indicator,
        pieceWrap,
        badgeEl,
        renderedPiece: null,
        renderedStyle: null,
        renderedBadge: null,
      });
    }
  }

  public getSquareFromPoint(clientX: number, clientY: number, flipped: boolean): Square | null {
    const rect = this.boardEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    if (
      clientX < rect.left ||
      clientX >= rect.right ||
      clientY < rect.top ||
      clientY >= rect.bottom
    ) {
      return null;
    }
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    const colIdx = Math.min(7, Math.max(0, Math.floor(relX * 8)));
    const rowIdx = Math.min(7, Math.max(0, Math.floor(relY * 8)));
    const r = flipped ? 7 - rowIdx : rowIdx;
    const c = flipped ? 7 - colIdx : colIdx;
    return coordsToSquare(r, c);
  }

  public getSquareSizePx(): number {
    const rect = this.boardEl.getBoundingClientRect();
    return rect.width > 0 ? rect.width / 8 : 64;
  }

  public getSquareRect(square: Square): DOMRect | null {
    const slot = this.elBySquare.get(square);
    return slot ? slot.el.getBoundingClientRect() : null;
  }

  public render(view: BoardRenderState, anim?: MoveAnimation | null): void {
    if (this.lastPreloadedStyle !== view.pieceStyle) {
      preloadPieceSet(view.pieceStyle);
      this.lastPreloadedStyle = view.pieceStyle;
    }

    const chess = new Chess(view.fen);
    const matrix = chess.board();
    const legalMap = new Map<Square, Move>();
    if (view.showLegalMoves) {
      for (const m of view.legalMoves) {
        legalMap.set(m.to, m);
      }
    }

    this.elBySquare.clear();

    for (let rowIdx = 0; rowIdx < 8; rowIdx++) {
      for (let colIdx = 0; colIdx < 8; colIdx++) {
        const slotIdx = rowIdx * 8 + colIdx;
        const slot = this.slots[slotIdx];
        if (!slot) continue;

        const r = view.flipped ? 7 - rowIdx : rowIdx;
        const c = view.flipped ? 7 - colIdx : colIdx;
        const sq = coordsToSquare(r, c);
        if (!sq) continue;

        const cell = matrix[r]?.[c] ?? null;
        const isLight = (r + c) % 2 === 0;
        this.elBySquare.set(sq, slot);

        slot.el.dataset.square = sq;
        const classList: string[] = ['square', isLight ? 'light' : 'dark'];

        if (
          view.highlightLastMove &&
          view.lastMove &&
          (view.lastMove.from === sq || view.lastMove.to === sq)
        ) {
          classList.push('last-move');
        }
        if (view.selected === sq) classList.push('selected');
        if (view.hintMove?.from === sq) classList.push('hint-from');
        if (view.hintMove?.to === sq) classList.push('hint-to');
        if (view.inCheckKing === sq) classList.push('in-check');
        if (view.dragTarget === sq) classList.push('drag-target');
        if (view.dragSource === sq) classList.push('is-drag-source');
        if (view.interactive && cell && (!view.turn || cell.color === view.turn)) {
          classList.push('is-movable');
        }
        slot.el.className = classList.join(' ');

        // Roving tabindex for keyboard play (WCAG 2.2 AA drag alternative)
        const isTabStop = view.focusedSquare
          ? view.focusedSquare === sq
          : sq === (view.flipped ? 'h8' : 'e2');
        slot.el.tabIndex = isTabStop ? 0 : -1;

        // Edge coordinates (always placed on left column & bottom row of visual board)
        slot.rankLabel.textContent = view.showCoords && colIdx === 0 ? sq[1] ?? '' : '';
        slot.fileLabel.textContent = view.showCoords && rowIdx === 7 ? sq[0] ?? '' : '';

        // Legal move indicators
        const move = legalMap.get(sq);
        if (move) {
          const isCapture = Boolean(move.captured) || move.flags.includes('e');
          slot.indicator.className = isCapture ? 'capture-ring' : 'move-dot';
        } else {
          slot.indicator.className = 'hidden';
        }

        // Piece SVG (only rewrite innerHTML when piece or style actually changed)
        const nextCode = cell ? toPieceCode(cell.color, cell.type) : null;
        if (slot.renderedPiece !== nextCode || slot.renderedStyle !== view.pieceStyle) {
          if (nextCode) {
            slot.pieceWrap.innerHTML = getPieceSvg(nextCode, view.pieceStyle);
            slot.pieceWrap.classList.remove('hidden');
          } else {
            slot.pieceWrap.innerHTML = '';
            slot.pieceWrap.classList.add('hidden');
          }
          slot.renderedPiece = nextCode;
          slot.renderedStyle = view.pieceStyle;
        }

        // Review classification badge in top-right corner of destination square
        const badgeClass =
          view.reviewBadge && view.reviewBadge.square === sq
            ? view.reviewBadge.classification
            : null;
        if (slot.renderedBadge !== badgeClass) {
          if (badgeClass) {
            const meta = CLASSIFICATION_META[badgeClass];
            slot.badgeEl.innerHTML = renderClassificationSymbol(badgeClass);
            slot.badgeEl.style.backgroundColor = meta.color;
            slot.badgeEl.style.color = meta.ink;
            slot.badgeEl.title = meta.label;
            slot.badgeEl.classList.remove('hidden');
          } else {
            slot.badgeEl.innerHTML = '';
            slot.badgeEl.classList.add('hidden');
          }
          slot.renderedBadge = badgeClass;
        }

        const colorPt = cell ? (cell.color === 'w' ? 'branco' : 'preto') : '';
        const pieceDesc = cell ? `${PIECE_NAMES_PT[cell.type]} ${colorPt}` : 'casa vazia';
        const suffix =
          view.inCheckKing === sq
            ? ', em xeque'
            : move
              ? move.captured || move.flags.includes('e')
                ? ', captura possível'
                : ', movimento legal'
              : '';
        slot.el.setAttribute('aria-label', `${sq}: ${pieceDesc}${suffix}`);
      }
    }

    this.renderBestMoveArrow(view.bestMoveArrow ?? null, view.flipped);

    if (anim && view.animations) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        if (anim.capturedPiece && anim.capturedSquare) {
          this.animateCapturedFade(anim.capturedSquare, anim.capturedPiece, view.pieceStyle);
        }

        if (anim.isDropSettle) {
          this.animateDropSettle(anim.to, Boolean(anim.isPromotion));
        } else {
          this.animateSlide(anim.from, anim.to, Boolean(anim.isKnight), Boolean(anim.isPromotion));
        }

        if (anim.rookFrom && anim.rookTo) {
          this.animateSlide(anim.rookFrom, anim.rookTo, false, false);
        }

        if (anim.isCheckKing) {
          this.animateCheckShake(anim.isCheckKing);
        }
      }
    }
  }

  public focusSquare(sq: Square): void {
    this.elBySquare.get(sq)?.el.focus();
  }

  public animateBoardEntrance(): void {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    this.elBySquare.forEach((slot, sq) => {
      if (slot.pieceWrap.classList.contains('hidden')) return;
      if (typeof slot.pieceWrap.animate !== 'function') return;
      const { r } = squareToCoords(sq);
      const delay = Math.min(80, r * 10);
      slot.pieceWrap.animate(
        [
          { opacity: 0, transform: 'translate3d(0, -10px, 0) scale(0.86)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        {
          duration: 240,
          delay,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards',
        },
      );
    });
  }

  public animateFlip(): void {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof this.boardEl.animate !== 'function') return;
    this.boardEl.animate(
      [
        { transform: 'scale(0.982)' },
        { transform: 'scale(1)' },
      ],
      {
        duration: 180,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    );
  }

  private renderBestMoveArrow(
    arrow: { from: Square; to: Square } | null,
    flipped: boolean,
  ): void {
    const svg = document.getElementById('board-arrows');
    if (!svg) return;
    if (!arrow || arrow.from === arrow.to) {
      svg.innerHTML = '';
      return;
    }

    const pt = (sq: Square): { x: number; y: number } => {
      const { r, c } = squareToCoords(sq);
      const row = flipped ? 7 - r : r;
      const col = flipped ? 7 - c : c;
      return { x: col * 100 + 50, y: row * 100 + 50 };
    };

    const a = pt(arrow.from);
    const b = pt(arrow.to);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) {
      svg.innerHTML = '';
      return;
    }

    const ux = dx / len;
    const uy = dy / len;
    const startX = a.x + ux * 20;
    const startY = a.y + uy * 20;
    const tipX = b.x - ux * 10;
    const tipY = b.y - uy * 10;
    const headLen = 30;
    const headW = 20;
    const shaftEndX = tipX - ux * (headLen - 6);
    const shaftEndY = tipY - uy * (headLen - 6);

    const perpX = -uy;
    const perpY = ux;
    const p1x = tipX - ux * headLen + perpX * headW;
    const p1y = tipY - uy * headLen + perpY * headW;
    const p2x = tipX - ux * headLen - perpX * headW;
    const p2y = tipY - uy * headLen - perpY * headW;

    svg.innerHTML = `
      <line x1="${startX}" y1="${startY}" x2="${shaftEndX}" y2="${shaftEndY}"
            stroke="#81b64c" stroke-width="18" stroke-linecap="round" stroke-opacity="0.88" />
      <polygon points="${tipX},${tipY} ${p1x},${p1y} ${p2x},${p2y}"
               fill="#81b64c" fill-opacity="0.94" />
    `;
    void icons;
  }

  private animateSlide(
    from: Square,
    to: Square,
    isKnight: boolean,
    followWithPromotion: boolean,
  ): void {
    const fromSlot = this.elBySquare.get(from);
    const toSlot = this.elBySquare.get(to);
    if (!fromSlot || !toSlot) return;

    const pieceEl = toSlot.pieceWrap;
    if (typeof pieceEl.animate !== 'function') return;

    const fromRect = fromSlot.el.getBoundingClientRect();
    const toRect = toSlot.el.getBoundingClientRect();
    const dx = fromRect.left - toRect.left;
    const dy = fromRect.top - toRect.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
      if (followWithPromotion) this.animatePromotionPop(pieceEl);
      return;
    }

    const sqSize = Math.max(24, toRect.width || 64);
    const distSquares = Math.hypot(dx, dy) / sqSize;
    const duration = isKnight
      ? 300
      : Math.min(320, Math.max(250, Math.round(230 + distSquares * 18)));

    const prevSlotZ = toSlot.el.style.zIndex;
    const prevZ = pieceEl.style.zIndex;
    toSlot.el.style.zIndex = '25';
    pieceEl.style.zIndex = '26';

    const keyframes: Keyframe[] = isKnight
      ? [
          {
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(1.06)`,
            filter: 'drop-shadow(0 6px 10px rgba(0, 0, 0, 0.36))',
          },
          {
            transform: `translate3d(${dx / 2}px, ${dy / 2 - 22}px, 0) scale(1.18) rotate(-5deg)`,
            filter: 'drop-shadow(0 16px 22px rgba(0, 0, 0, 0.48))',
            offset: 0.48,
          },
          {
            transform: 'translate3d(0, 0, 0) scale(0.96) rotate(0deg)',
            filter: 'drop-shadow(0 2px 2px rgba(0, 0, 0, 0.24))',
            offset: 0.88,
          },
          {
            transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
            filter: 'drop-shadow(0 2px 2px rgba(0, 0, 0, 0.24))',
          },
        ]
      : [
          {
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(1.04)`,
            filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))',
          },
          {
            transform: `translate3d(${dx / 2}px, ${dy / 2 - 4}px, 0) scale(1.09)`,
            filter: 'drop-shadow(0 10px 14px rgba(0, 0, 0, 0.42))',
            offset: 0.5,
          },
          {
            transform: 'translate3d(0, 0, 0) scale(0.97)',
            filter: 'drop-shadow(0 2px 2px rgba(0, 0, 0, 0.24))',
            offset: 0.88,
          },
          {
            transform: 'translate3d(0, 0, 0) scale(1)',
            filter: 'drop-shadow(0 2px 2px rgba(0, 0, 0, 0.24))',
          },
        ];

    const anim = pieceEl.animate(keyframes, {
      duration,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });

    const cleanup = (): void => {
      toSlot.el.style.zIndex = prevSlotZ;
      pieceEl.style.zIndex = prevZ;
    };
    anim.onfinish = () => {
      cleanup();
      if (followWithPromotion) this.animatePromotionPop(pieceEl);
    };
    anim.oncancel = cleanup;
    setTimeout(cleanup, duration + 100);
  }

  private animateCapturedFade(square: Square, piece: PieceCode, style: PieceStyleId): void {
    const slot = this.elBySquare.get(square);
    if (!slot) return;

    const ring = document.createElement('span');
    ring.className = 'capture-impact-ring';
    ring.setAttribute('aria-hidden', 'true');
    slot.el.appendChild(ring);
    if (typeof ring.animate === 'function') {
      const ringAnim = ring.animate(
        [
          { opacity: 0.9, transform: 'scale(0.55)' },
          { opacity: 0, transform: 'scale(1.22)' },
        ],
        {
          duration: 280,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'forwards',
        },
      );
      ringAnim.onfinish = () => ring.remove();
      ringAnim.oncancel = () => ring.remove();
      setTimeout(() => ring.remove(), 360);
    } else {
      ring.remove();
    }

    const ghost = document.createElement('span');
    ghost.className = 'captured-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.innerHTML = getPieceSvg(piece, style);
    slot.el.appendChild(ghost);

    if (typeof ghost.animate !== 'function') {
      ghost.remove();
      return;
    }

    const anim = ghost.animate(
      [
        { opacity: 1, transform: 'scale(1) rotate(0deg)' },
        { opacity: 0, transform: 'scale(0.52) rotate(14deg)' },
      ],
      {
        duration: 250,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      },
    );
    const remove = (): void => ghost.remove();
    anim.onfinish = remove;
    anim.oncancel = remove;
    setTimeout(remove, 340);
  }

  private animateDropSettle(square: Square, withPromotion: boolean): void {
    const slot = this.elBySquare.get(square);
    if (!slot) return;
    const pieceEl = slot.pieceWrap;
    if (typeof pieceEl.animate !== 'function') return;

    if (withPromotion) {
      this.animatePromotionPop(pieceEl);
      return;
    }

    pieceEl.animate(
      [
        { transform: 'translate3d(0, -4px, 0) scale(1.16)' },
        { transform: 'translate3d(0, 0, 0) scale(0.96)', offset: 0.65 },
        { transform: 'translate3d(0, 0, 0) scale(1)' },
      ],
      {
        duration: 180,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    );
  }

  private animatePromotionPop(pieceEl: HTMLElement): void {
    if (typeof pieceEl.animate !== 'function') return;
    pieceEl.animate(
      [
        { transform: 'scale(0.55) rotate(-10deg)' },
        { transform: 'scale(1.2) rotate(4deg)', offset: 0.62 },
        { transform: 'scale(1) rotate(0deg)' },
      ],
      {
        duration: 320,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    );
  }

  private animateCheckShake(kingSquare: Square): void {
    const slot = this.elBySquare.get(kingSquare);
    if (!slot) return;
    const pieceEl = slot.pieceWrap;
    if (typeof pieceEl.animate !== 'function') return;
    pieceEl.animate(
      [
        { transform: 'translate3d(0, 0, 0)' },
        { transform: 'translate3d(-6px, 0, 0)' },
        { transform: 'translate3d(6px, 0, 0)' },
        { transform: 'translate3d(-5px, 0, 0)' },
        { transform: 'translate3d(5px, 0, 0)' },
        { transform: 'translate3d(-2px, 0, 0)' },
        { transform: 'translate3d(0, 0, 0)' },
      ],
      {
        duration: 340,
        easing: 'ease-out',
      },
    );
  }
}

/**
 * Renders the 4x4 live preview mini-board inside the Theme Studio modal.
 * Shows real SVG pieces, selected square, last move, legal move dot, capture ring, and coords.
 */
export function renderPreviewBoard(container: HTMLElement, draft: UserSettings): void {
  applyThemeToElement(container, draft);

  const cells: Array<{
    file: string;
    rank: string;
    light: boolean;
    piece?: PieceCode;
    cls?: string;
    dot?: boolean;
    capture?: boolean;
  }> = [
    { file: 'c', rank: '6', light: true },
    { file: 'd', rank: '6', light: false, piece: 'bN', capture: true },
    { file: 'e', rank: '6', light: true, piece: 'bP' },
    { file: 'f', rank: '6', light: false, piece: 'bK' },

    { file: 'c', rank: '5', light: false, cls: 'is-last' },
    { file: 'd', rank: '5', light: true, dot: true },
    { file: 'e', rank: '5', light: false, piece: 'wB', cls: 'is-selected' },
    { file: 'f', rank: '5', light: true, dot: true },

    { file: 'c', rank: '4', light: true },
    { file: 'd', rank: '4', light: false, piece: 'wP', cls: 'is-last' },
    { file: 'e', rank: '4', light: true },
    { file: 'f', rank: '4', light: false },

    { file: 'c', rank: '3', light: false },
    { file: 'd', rank: '3', light: true, piece: 'wN' },
    { file: 'e', rank: '3', light: false },
    { file: 'f', rank: '3', light: true, piece: 'wR' },
  ];

  container.innerHTML = cells
    .map((cell, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const classes = ['preview-square', cell.light ? 'light' : 'dark'];
      if (cell.cls === 'is-last' && draft.highlightLastMove) classes.push('is-last');
      if (cell.cls === 'is-selected') classes.push('is-selected');
      const rankHtml = draft.showCoords && col === 0 ? `<span class="coord-rank">${cell.rank}</span>` : '';
      const fileHtml = draft.showCoords && row === 3 ? `<span class="coord-file">${cell.file}</span>` : '';
      const indHtml =
        draft.showLegalMoves && cell.dot
          ? '<span class="move-dot"></span>'
          : draft.showLegalMoves && cell.capture
            ? '<span class="capture-ring"></span>'
            : '';
      const pieceHtml = cell.piece
        ? `<span class="piece-el">${getPieceSvg(cell.piece, draft.pieceStyle)}</span>`
        : '';
      return `<div class="${classes.join(' ')}">${rankHtml}${fileHtml}${indHtml}${pieceHtml}</div>`;
    })
    .join('');
}
