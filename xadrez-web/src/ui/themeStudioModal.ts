import { icons } from '../assets/icons';
import { getPieceSvg } from '../assets/pieces';
import {
  BOARD_THEMES,
  DEFAULT_SETTINGS,
  getThemeMeta,
  PIECE_THEMES,
  type BoardSizeId,
  type UserSettings,
} from '../services/settings';
import { renderPreviewBoard } from './boardRenderer';
import { closeModal, escapeHtml, openModal, showToast } from './dom';

export interface ThemeStudioCallbacks {
  getSettings: () => UserSettings;
  onApply: (next: UserSettings) => void;
}

/**
 * Interactive Theme Studio modal with a live 4x4 preview board.
 * Changes stay in draft until the user clicks "Aplicar tema".
 */
export class ThemeStudioModal {
  private readonly modalEl: HTMLElement;
  private draft: UserSettings;

  constructor(private readonly cb: ThemeStudioCallbacks) {
    this.draft = { ...cb.getSettings() };
    this.modalEl = this.buildDom();
    document.body.appendChild(this.modalEl);
    this.bindEvents();
  }

  private buildDom(): HTMLElement {
    const modal = document.createElement('div');
    modal.id = 'theme-studio-modal';
    modal.className = 'modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'theme-studio-title');

    const themeButtons = BOARD_THEMES.map(
      (t) => `
      <button type="button" class="theme-option" data-theme-id="${t.id}">
        <span class="theme-swatch" aria-hidden="true">
          <span style="background:${t.light}"></span>
          <span style="background:${t.dark}"></span>
          <span style="background:${t.dark}"></span>
          <span style="background:${t.light}"></span>
        </span>
        <span class="theme-option-name">${escapeHtml(t.name)}</span>
      </button>`,
    ).join('');

    const pieceButtons = PIECE_THEMES.map(
      (p) => `
      <button type="button" class="piece-option" data-piece-id="${p.id}">
        <span class="piece-option-preview">${getPieceSvg('wN', p.id)}</span>
        <span>${escapeHtml(p.name)}</span>
      </button>`,
    ).join('');

    modal.innerHTML = `
      <div class="modal-card modal-card-lg">
        <div class="modal-header">
          <div>
            <h2 class="modal-title" id="theme-studio-title">Temas e aparência</h2>
            <p class="modal-desc">Teste cores, peças e destaques na prévia antes de aplicar</p>
          </div>
          <button type="button" class="btn btn-icon btn-ghost btn-sm" data-theme-cancel aria-label="Fechar">${icons.close()}</button>
        </div>

        <div class="modal-body">
          <div class="theme-studio-grid">
            <div class="preview-pane">
              <div class="preview-board" data-preview-board aria-label="Prévia do tabuleiro"></div>
              <p class="preview-caption" data-preview-caption>Verde tradicional · Clássico</p>
              <div class="field">
                <label class="field-label" for="studio-board-size">Tamanho do tabuleiro</label>
                <select id="studio-board-size" class="select">
                  <option value="small">Pequeno</option>
                  <option value="medium">Médio</option>
                  <option value="large">Grande</option>
                </select>
              </div>
            </div>

            <div>
              <h3 class="section-heading">Tema do tabuleiro</h3>
              <div class="theme-swatches-grid" role="group" aria-label="Temas do tabuleiro">
                ${themeButtons}
              </div>

              <div class="divider"></div>

              <h3 class="section-heading">Estilo das peças</h3>
              <div class="piece-options-grid" role="group" aria-label="Estilos de peças">
                ${pieceButtons}
              </div>

              <div class="divider"></div>

              <div class="side-card-head" style="margin-bottom: 10px;">
                <h3 class="section-heading" style="margin: 0;">Cores personalizadas das casas</h3>
                <button type="button" class="btn btn-sm btn-ghost" data-reset-colors>Usar cores do tema</button>
              </div>
              <div class="custom-colors-grid">
                <div class="field">
                  <label class="field-label" for="studio-light-color">Casas claras</label>
                  <div class="color-input-wrap">
                    <input type="color" id="studio-light-color" class="color-input" />
                    <span class="color-hex" data-light-hex>#e9ebd2</span>
                  </div>
                </div>
                <div class="field">
                  <label class="field-label" for="studio-dark-color">Casas escuras</label>
                  <div class="color-input-wrap">
                    <input type="color" id="studio-dark-color" class="color-input" />
                    <span class="color-hex" data-dark-hex>#6f9250</span>
                  </div>
                </div>
              </div>

              <div class="divider"></div>

              <h3 class="section-heading">Exibição no tabuleiro</h3>
              <label class="toggle-row">
                <span class="toggle-text">
                  <span class="toggle-title">Destaque de jogadas possíveis</span>
                  <span class="toggle-desc">Exibe pontos e anéis de captura nas casas legais</span>
                </span>
                <input type="checkbox" class="toggle-input" data-toggle="showLegalMoves" />
                <span class="toggle-track" aria-hidden="true"></span>
              </label>
              <label class="toggle-row">
                <span class="toggle-text">
                  <span class="toggle-title">Destaque do último lance</span>
                  <span class="toggle-desc">Marca origem e destino da última jogada</span>
                </span>
                <input type="checkbox" class="toggle-input" data-toggle="highlightLastMove" />
                <span class="toggle-track" aria-hidden="true"></span>
              </label>
              <label class="toggle-row">
                <span class="toggle-text">
                  <span class="toggle-title">Coordenadas do tabuleiro</span>
                  <span class="toggle-desc">Letras e números nas bordas</span>
                </span>
                <input type="checkbox" class="toggle-input" data-toggle="showCoords" />
                <span class="toggle-track" aria-hidden="true"></span>
              </label>
              <label class="toggle-row">
                <span class="toggle-text">
                  <span class="toggle-title">Efeitos de animação</span>
                  <span class="toggle-desc">Deslize suave das peças ao jogar</span>
                </span>
                <input type="checkbox" class="toggle-input" data-toggle="animations" />
                <span class="toggle-track" aria-hidden="true"></span>
              </label>
            </div>
          </div>
        </div>

        <div class="modal-footer modal-footer-split">
          <button type="button" class="btn" data-theme-default>Restaurar padrão</button>
          <div class="modal-footer-actions">
            <button type="button" class="btn" data-theme-cancel>Cancelar</button>
            <button type="button" class="btn btn-primary" data-theme-apply>Aplicar tema</button>
          </div>
        </div>
      </div>
    `;
    return modal;
  }

  private bindEvents(): void {
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-theme-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.themeId as UserSettings['boardTheme'] | undefined;
        if (!id) return;
        const meta = getThemeMeta(id);
        this.draft.boardTheme = id;
        this.draft.useCustomSquares = false;
        this.draft.customLightSquare = meta.light;
        this.draft.customDarkSquare = meta.dark;
        this.syncView();
      });
    });

    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-piece-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.pieceId as UserSettings['pieceStyle'] | undefined;
        if (!id) return;
        this.draft.pieceStyle = id;
        this.syncView();
      });
    });

    const lightInput = this.modalEl.querySelector<HTMLInputElement>('#studio-light-color');
    const darkInput = this.modalEl.querySelector<HTMLInputElement>('#studio-dark-color');

    lightInput?.addEventListener('input', () => {
      this.draft.useCustomSquares = true;
      this.draft.customLightSquare = lightInput.value.toLowerCase();
      this.syncView();
    });

    darkInput?.addEventListener('input', () => {
      this.draft.useCustomSquares = true;
      this.draft.customDarkSquare = darkInput.value.toLowerCase();
      this.syncView();
    });

    this.modalEl.querySelector('[data-reset-colors]')?.addEventListener('click', () => {
      const meta = getThemeMeta(this.draft.boardTheme);
      this.draft.useCustomSquares = false;
      this.draft.customLightSquare = meta.light;
      this.draft.customDarkSquare = meta.dark;
      this.syncView();
    });

    const sizeSelect = this.modalEl.querySelector<HTMLSelectElement>('#studio-board-size');
    sizeSelect?.addEventListener('change', () => {
      this.draft.boardSize = sizeSelect.value as BoardSizeId;
    });

    const toggles: Array<keyof Pick<UserSettings, 'showLegalMoves' | 'highlightLastMove' | 'showCoords' | 'animations'>> = [
      'showLegalMoves',
      'highlightLastMove',
      'showCoords',
      'animations',
    ];
    for (const key of toggles) {
      const input = this.modalEl.querySelector<HTMLInputElement>(`[data-toggle="${key}"]`);
      input?.addEventListener('change', () => {
        this.draft[key] = input.checked;
        this.syncView();
      });
    }

    this.modalEl.querySelectorAll('[data-theme-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(this.modalEl));
    });

    this.modalEl.querySelector('[data-theme-default]')?.addEventListener('click', () => {
      this.draft = {
        ...this.draft,
        boardTheme: DEFAULT_SETTINGS.boardTheme,
        pieceStyle: DEFAULT_SETTINGS.pieceStyle,
        useCustomSquares: false,
        customLightSquare: DEFAULT_SETTINGS.customLightSquare,
        customDarkSquare: DEFAULT_SETTINGS.customDarkSquare,
        boardSize: DEFAULT_SETTINGS.boardSize,
        showLegalMoves: DEFAULT_SETTINGS.showLegalMoves,
        highlightLastMove: DEFAULT_SETTINGS.highlightLastMove,
        showCoords: DEFAULT_SETTINGS.showCoords,
        animations: DEFAULT_SETTINGS.animations,
      };
      this.syncView();
    });

    this.modalEl.querySelector('[data-theme-apply]')?.addEventListener('click', () => {
      this.cb.onApply({ ...this.draft });
      closeModal(this.modalEl);
      showToast('Tema aplicado e salvo', 'success');
    });
  }

  private syncView(): void {
    const preview = this.modalEl.querySelector<HTMLElement>('[data-preview-board]');
    if (preview) {
      renderPreviewBoard(preview, this.draft);
    }

    const themeMeta = getThemeMeta(this.draft.boardTheme);
    const pieceMeta = PIECE_THEMES.find((p) => p.id === this.draft.pieceStyle);
    const caption = this.modalEl.querySelector('[data-preview-caption]');
    if (caption) {
      const suffix = this.draft.useCustomSquares ? ' · Personalizado' : '';
      caption.textContent = `${themeMeta.name} · ${pieceMeta?.name ?? 'Clássico'}${suffix}`;
    }

    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-theme-id]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.themeId === this.draft.boardTheme);
    });
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-piece-id]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.pieceId === this.draft.pieceStyle);
    });

    const lightVal = this.draft.useCustomSquares ? this.draft.customLightSquare : themeMeta.light;
    const darkVal = this.draft.useCustomSquares ? this.draft.customDarkSquare : themeMeta.dark;

    const lightInput = this.modalEl.querySelector<HTMLInputElement>('#studio-light-color');
    const darkInput = this.modalEl.querySelector<HTMLInputElement>('#studio-dark-color');
    const lightHex = this.modalEl.querySelector('[data-light-hex]');
    const darkHex = this.modalEl.querySelector('[data-dark-hex]');
    if (lightInput) lightInput.value = lightVal;
    if (darkInput) darkInput.value = darkVal;
    if (lightHex) lightHex.textContent = lightVal;
    if (darkHex) darkHex.textContent = darkVal;

    const sizeSelect = this.modalEl.querySelector<HTMLSelectElement>('#studio-board-size');
    if (sizeSelect) sizeSelect.value = this.draft.boardSize;

    const toggles: Array<keyof Pick<UserSettings, 'showLegalMoves' | 'highlightLastMove' | 'showCoords' | 'animations'>> = [
      'showLegalMoves',
      'highlightLastMove',
      'showCoords',
      'animations',
    ];
    for (const key of toggles) {
      const input = this.modalEl.querySelector<HTMLInputElement>(`[data-toggle="${key}"]`);
      if (input) input.checked = this.draft[key];
    }
  }

  public open(): void {
    this.draft = { ...this.cb.getSettings() };
    this.syncView();
    openModal(this.modalEl);
  }
}
