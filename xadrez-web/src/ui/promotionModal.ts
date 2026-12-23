import { icons } from '../assets/icons';
import { getPieceSvg, type PieceCode, type PieceStyleId } from '../assets/pieces';
import type { Color, PromotionPiece } from '../chess/types';
import { closeModal, openModal } from './dom';

const PROMOTION_OPTIONS: readonly { piece: PromotionPiece; label: string }[] = [
  { piece: 'q', label: 'Rainha' },
  { piece: 'r', label: 'Torre' },
  { piece: 'b', label: 'Bispo' },
  { piece: 'n', label: 'Cavalo' },
] as const;

/**
 * Accessible promotion piece picker modal returning a Promise with the chosen piece (or null if canceled).
 */
export class PromotionModal {
  private readonly modalEl: HTMLElement;
  private resolver: ((piece: PromotionPiece | null) => void) | null = null;

  constructor() {
    this.modalEl = document.createElement('div');
    this.modalEl.id = 'promotion-modal';
    this.modalEl.className = 'modal hidden';
    this.modalEl.setAttribute('role', 'dialog');
    this.modalEl.setAttribute('aria-modal', 'true');
    this.modalEl.setAttribute('aria-labelledby', 'promotion-modal-title');
    this.modalEl.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h2 class="modal-title" id="promotion-modal-title">Promover peão</h2>
            <p class="modal-desc">Escolha qual peça entra no tabuleiro</p>
          </div>
          <button type="button" class="btn btn-icon btn-ghost btn-sm" data-promo-cancel aria-label="Cancelar promoção">${icons.close()}</button>
        </div>
        <div class="modal-body">
          <div class="promotion-grid" data-promo-options></div>
        </div>
      </div>
    `;
    document.body.appendChild(this.modalEl);

    this.modalEl.querySelector('[data-promo-cancel]')?.addEventListener('click', () => {
      this.finish(null);
    });
  }

  private finish(choice: PromotionPiece | null): void {
    const fn = this.resolver;
    this.resolver = null;
    closeModal(this.modalEl, false);
    if (fn) fn(choice);
  }

  public pick(color: Color, pieceStyle: PieceStyleId): Promise<PromotionPiece | null> {
    if (this.resolver) {
      this.resolver(null);
      this.resolver = null;
    }

    const optionsEl = this.modalEl.querySelector<HTMLElement>('[data-promo-options]');
    if (optionsEl) {
      optionsEl.innerHTML = '';
      for (const opt of PROMOTION_OPTIONS) {
        const code = `${color}${opt.piece.toUpperCase()}` as PieceCode;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'promo-btn';
        btn.dataset.promoPiece = opt.piece;
        btn.innerHTML = `
          <span class="promo-btn-icon">${getPieceSvg(code, pieceStyle)}</span>
          <span>${opt.label}</span>
        `;
        btn.addEventListener('click', () => this.finish(opt.piece));
        optionsEl.appendChild(btn);
      }
    }

    const firstBtn = this.modalEl.querySelector<HTMLElement>('.promo-btn');
    return new Promise((resolve) => {
      this.resolver = resolve;
      openModal(this.modalEl, {
        onClose: () => {
          const fn = this.resolver;
          this.resolver = null;
          if (fn) fn(null);
        },
        initialFocus: firstBtn,
      });
    });
  }
}
