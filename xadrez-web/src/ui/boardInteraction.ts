import { getPieceSvg, type PieceCode, type PieceStyleId } from '../assets/pieces';
import { coordsToSquare, squareToCoords } from '../chess/chessController';
import type { BoardPiece, Color, Square } from '../chess/types';
import type { BoardRenderer } from './boardRenderer';

export interface InteractionCallbacks {
  canInteract: () => boolean;
  isFlipped: () => boolean;
  getTurn: () => Color;
  getPieceAt: (square: Square) => BoardPiece | null;
  getPieceStyle: () => PieceStyleId;
  getSelected: () => Square | null;
  isLegalTarget: (from: Square, to: Square) => boolean;
  areAnimationsEnabled?: () => boolean;
  onSelect: (square: Square | null) => void;
  onAttemptMove: (from: Square, to: Square, viaDrag: boolean) => void;
  onDragStateChange: (source: Square | null, target: Square | null) => void;
  onFocusChange: (square: Square) => void;
}

const DRAG_THRESHOLD_PX = 5;
const TOUCH_OFFSET_Y = -28;

/**
 * Unified Pointer Events drag-and-drop + click-to-move + keyboard navigation controller.
 * - Multi-touch safe (locks onto single pointerId)
 * - Uses setPointerCapture so fast mouse/finger exits never drop the piece
 * - Cleans up ghost & state unconditionally on pointercancel, lostpointercapture, blur, or Escape
 */
export class BoardInteraction {
  private activePointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private pointerType = 'mouse';
  private sourceSquare: Square | null = null;
  private sourcePiece: BoardPiece | null = null;
  private targetSquare: Square | null = null;
  private isDragging = false;
  private wasSelectedOnDown = false;
  private ghostEl: HTMLDivElement | null = null;
  private focusedSquare: Square = 'e2';
  private suppressClickUntil = 0;

  constructor(
    private readonly boardEl: HTMLElement,
    private readonly renderer: BoardRenderer,
    private readonly cb: InteractionCallbacks,
  ) {
    this.bind();
  }

  public getFocusedSquare(): Square {
    return this.focusedSquare;
  }

  public setFocusedSquare(square: Square): void {
    this.focusedSquare = square;
  }

  public cancelActiveDrag(): void {
    this.cleanupDrag();
  }

  private bind(): void {
    this.boardEl.addEventListener('pointerdown', this.onPointerDown);
    this.boardEl.addEventListener('pointermove', this.onPointerMove);
    this.boardEl.addEventListener('pointerup', this.onPointerUp);
    this.boardEl.addEventListener('pointercancel', this.onPointerCancel);
    this.boardEl.addEventListener('lostpointercapture', this.onPointerCancel);
    this.boardEl.addEventListener('click', this.onClick);
    this.boardEl.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('blur', this.onWindowBlur);
    document.addEventListener('keydown', this.onGlobalKeyDown);
  }

  public destroy(): void {
    this.cleanupDrag();
    this.boardEl.removeEventListener('pointerdown', this.onPointerDown);
    this.boardEl.removeEventListener('pointermove', this.onPointerMove);
    this.boardEl.removeEventListener('pointerup', this.onPointerUp);
    this.boardEl.removeEventListener('pointercancel', this.onPointerCancel);
    this.boardEl.removeEventListener('lostpointercapture', this.onPointerCancel);
    this.boardEl.removeEventListener('click', this.onClick);
    this.boardEl.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('blur', this.onWindowBlur);
    document.removeEventListener('keydown', this.onGlobalKeyDown);
  }

  private onWindowBlur = (): void => {
    this.cleanupDrag();
  };

  private onGlobalKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.activePointerId !== null) {
      this.cleanupDrag();
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    // Only primary mouse button or touch/pen
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Ignore additional fingers while one drag is active (multi-touch protection)
    if (this.activePointerId !== null) return;
    if (!this.cb.canInteract()) return;

    const sq = this.renderer.getSquareFromPoint(e.clientX, e.clientY, this.cb.isFlipped());
    if (!sq) return;

    this.focusedSquare = sq;
    this.cb.onFocusChange(sq);

    const piece = this.cb.getPieceAt(sq);
    const turn = this.cb.getTurn();
    const selected = this.cb.getSelected();

    // Tapping a legal target when another piece is already selected executes click-to-move
    if (selected && selected !== sq && this.cb.isLegalTarget(selected, sq)) {
      e.preventDefault();
      this.suppressClickUntil = performance.now() + 250;
      this.cb.onAttemptMove(selected, sq, false);
      return;
    }

    if (!piece || piece.color !== turn) {
      this.suppressClickUntil = performance.now() + 250;
      this.cb.onSelect(null);
      return;
    }

    e.preventDefault();
    this.activePointerId = e.pointerId;
    this.pointerType = e.pointerType;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.sourceSquare = sq;
    this.sourcePiece = piece;
    this.targetSquare = sq;
    this.isDragging = false;
    this.wasSelectedOnDown = selected === sq;

    try {
      this.boardEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable (synthetic events in unit tests)
    }

    this.cb.onSelect(sq);
  };

  private getDragTargetPoint(clientX: number, clientY: number): { x: number; y: number } {
    const offsetY = this.pointerType === 'touch' ? TOUCH_OFFSET_Y : 0;
    return { x: clientX, y: clientY + offsetY };
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (this.activePointerId === null || e.pointerId !== this.activePointerId) return;
    if (!this.sourceSquare || !this.sourcePiece) return;

    const dx = e.clientX - this.startX;
    const dy = e.clientY - this.startY;
    if (!this.isDragging) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      this.isDragging = true;
      this.spawnGhost(this.sourcePiece, e.clientX, e.clientY);
      this.cb.onDragStateChange(this.sourceSquare, this.sourceSquare);
    }

    e.preventDefault();
    this.positionGhost(e.clientX, e.clientY);

    const pt = this.getDragTargetPoint(e.clientX, e.clientY);
    const overSquare = this.renderer.getSquareFromPoint(pt.x, pt.y, this.cb.isFlipped());
    if (overSquare !== this.targetSquare) {
      this.targetSquare = overSquare;
      this.cb.onDragStateChange(this.sourceSquare, overSquare);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.activePointerId === null || e.pointerId !== this.activePointerId) return;
    const from = this.sourceSquare;
    const wasDragging = this.isDragging;
    const wasSelected = this.wasSelectedOnDown;
    const pt = wasDragging
      ? this.getDragTargetPoint(e.clientX, e.clientY)
      : { x: e.clientX, y: e.clientY };
    const dropSquare =
      this.renderer.getSquareFromPoint(pt.x, pt.y, this.cb.isFlipped()) ??
      this.targetSquare;
    const isIllegalOrReturn =
      wasDragging &&
      from !== null &&
      (!dropSquare || dropSquare === from || !this.cb.isLegalTarget(from, dropSquare));

    if (isIllegalOrReturn && from) {
      this.animateSnapBack(from, e.clientX, e.clientY);
    }

    this.cleanupDrag();
    this.suppressClickUntil = performance.now() + 250;

    if (!from) return;

    if (wasDragging && dropSquare && dropSquare !== from) {
      this.cb.onAttemptMove(from, dropSquare, true);
    } else if (!wasDragging && wasSelected && dropSquare === from) {
      this.cb.onSelect(null);
    }
  };

  private onPointerCancel = (e: PointerEvent): void => {
    if (this.activePointerId === null || e.pointerId !== this.activePointerId) return;
    this.cleanupDrag();
  };

  private onClick = (e: MouseEvent): void => {
    // Pointer events already handled real taps/clicks; guard against duplicate fire
    if (performance.now() < this.suppressClickUntil) return;
    if (!this.cb.canInteract()) return;

    const target = e.target instanceof Element ? e.target.closest<HTMLElement>('.square[data-square]') : null;
    const sq = (target?.dataset.square as Square | undefined) ??
      this.renderer.getSquareFromPoint(e.clientX, e.clientY, this.cb.isFlipped());
    if (!sq) return;

    this.handleSquareActivate(sq);
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    const flipped = this.cb.isFlipped();
    const { r, c } = squareToCoords(this.focusedSquare);
    let nextR = r;
    let nextC = c;

    switch (e.key) {
      case 'ArrowUp':
        nextR = flipped ? Math.min(7, r + 1) : Math.max(0, r - 1);
        break;
      case 'ArrowDown':
        nextR = flipped ? Math.max(0, r - 1) : Math.min(7, r + 1);
        break;
      case 'ArrowLeft':
        nextC = flipped ? Math.min(7, c + 1) : Math.max(0, c - 1);
        break;
      case 'ArrowRight':
        nextC = flipped ? Math.max(0, c - 1) : Math.min(7, c + 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (this.cb.canInteract()) {
          this.handleSquareActivate(this.focusedSquare);
        }
        return;
      case 'Escape':
        e.preventDefault();
        this.cb.onSelect(null);
        return;
      default:
        return;
    }

    e.preventDefault();
    const nextSq = coordsToSquare(nextR, nextC);
    if (nextSq) {
      this.focusedSquare = nextSq;
      this.cb.onFocusChange(nextSq);
      this.renderer.focusSquare(nextSq);
    }
  };

  private handleSquareActivate(sq: Square): void {
    const selected = this.cb.getSelected();
    if (selected && selected !== sq && this.cb.isLegalTarget(selected, sq)) {
      this.cb.onAttemptMove(selected, sq, false);
      return;
    }
    const piece = this.cb.getPieceAt(sq);
    if (piece && piece.color === this.cb.getTurn()) {
      this.cb.onSelect(selected === sq ? null : sq);
      return;
    }
    this.cb.onSelect(null);
  }

  private spawnGhost(piece: BoardPiece, clientX: number, clientY: number): void {
    this.removeGhost();
    const size = Math.max(44, this.renderer.getSquareSizePx() * 1.12);
    const code = `${piece.color}${piece.type.toUpperCase()}` as PieceCode;
    const ghost = document.createElement('div');
    ghost.id = 'drag-ghost';
    ghost.className = 'drag-ghost';
    ghost.style.width = `${size}px`;
    ghost.style.height = `${size}px`;
    ghost.innerHTML = getPieceSvg(code, this.cb.getPieceStyle());
    document.body.appendChild(ghost);
    this.ghostEl = ghost;
    this.positionGhost(clientX, clientY);

    const inner = ghost.firstElementChild as HTMLElement | null;
    if (inner && typeof inner.animate === 'function') {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!reduced && (!this.cb.areAnimationsEnabled || this.cb.areAnimationsEnabled())) {
        inner.animate(
          [
            { transform: 'scale(0.92)' },
            { transform: 'scale(1.06)' },
          ],
          {
            duration: 110,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          },
        );
      }
    }
  }

  private positionGhost(clientX: number, clientY: number): void {
    if (!this.ghostEl) return;
    const size = parseFloat(this.ghostEl.style.width) || 64;
    const offsetY = this.pointerType === 'touch' ? TOUCH_OFFSET_Y : 0;
    const x = clientX - size / 2;
    const y = clientY - size / 2 + offsetY;
    this.ghostEl.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.14)`;
  }

  private animateSnapBack(from: Square, clientX: number, clientY: number): void {
    if (!this.ghostEl) return;
    if (this.cb.areAnimationsEnabled && !this.cb.areAnimationsEnabled()) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const originRect = this.renderer.getSquareRect(from);
    if (!originRect) return;

    const size = parseFloat(this.ghostEl.style.width) || 64;
    const offsetY = this.pointerType === 'touch' ? TOUCH_OFFSET_Y : 0;
    const startX = clientX - size / 2;
    const startY = clientY - size / 2 + offsetY;
    const endX = originRect.left + originRect.width / 2 - size / 2;
    const endY = originRect.top + originRect.height / 2 - size / 2;
    if (Math.hypot(endX - startX, endY - startY) < 4) return;

    const clone = this.ghostEl.cloneNode(true) as HTMLDivElement;
    clone.removeAttribute('id');
    clone.classList.add('drag-ghost-snap');
    clone.style.transform = `translate3d(${startX}px, ${startY}px, 0) scale(1.14)`;
    document.body.appendChild(clone);

    if (typeof clone.animate !== 'function') {
      clone.remove();
      return;
    }

    const anim = clone.animate(
      [
        { transform: `translate3d(${startX}px, ${startY}px, 0) scale(1.14)` },
        { transform: `translate3d(${endX}px, ${endY}px, 0) scale(1)` },
      ],
      {
        duration: 190,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      },
    );
    const remove = (): void => clone.remove();
    anim.onfinish = remove;
    anim.oncancel = remove;
    setTimeout(remove, 280);
  }

  private removeGhost(): void {
    if (this.ghostEl) {
      this.ghostEl.remove();
      this.ghostEl = null;
    }
  }

  private cleanupDrag(): void {
    const pointerId = this.activePointerId;
    const wasDragging = this.isDragging;
    this.activePointerId = null;
    this.sourceSquare = null;
    this.sourcePiece = null;
    this.targetSquare = null;
    this.isDragging = false;
    this.wasSelectedOnDown = false;
    this.removeGhost();

    if (pointerId !== null) {
      try {
        if (this.boardEl.hasPointerCapture(pointerId)) {
          this.boardEl.releasePointerCapture(pointerId);
        }
      } catch {
        // ignore release errors
      }
    }

    if (wasDragging) {
      this.cb.onDragStateChange(null, null);
    }
  }
}
