import { icons } from '../assets/icons';
import {
  TIME_PRESETS,
  type TimePresetId,
  type UserSettings,
} from '../services/settings';
import { closeModal, escapeHtml, openModal, showToast } from './dom';

export interface SettingsModalCallbacks {
  getSettings: () => UserSettings;
  onSave: (next: UserSettings, timeChanged: boolean) => void;
}

/**
 * Game & Time Control Settings modal (Sem limite, 1, 3, 5, 10, 15, 30 min, custom, sound & motion).
 */
export class SettingsModal {
  private readonly modalEl: HTMLElement;
  private draft: UserSettings;

  constructor(private readonly cb: SettingsModalCallbacks) {
    this.draft = { ...cb.getSettings() };
    this.modalEl = this.buildDom();
    document.body.appendChild(this.modalEl);
    this.bindEvents();
  }

  private buildDom(): HTMLElement {
    const modal = document.createElement('div');
    modal.id = 'settings-modal';
    modal.className = 'modal hidden';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'settings-modal-title');

    const presetButtons = TIME_PRESETS.map(
      (p) =>
        `<button type="button" class="preset-btn" data-preset-id="${p.id}">${escapeHtml(p.label)}</button>`,
    ).join('');

    modal.innerHTML = `
      <div class="modal-card modal-card-md">
        <div class="modal-header">
          <div>
            <h2 class="modal-title" id="settings-modal-title">Configurações da partida</h2>
            <p class="modal-desc">Controle de tempo, som e preferências de jogo</p>
          </div>
          <button type="button" class="btn btn-icon btn-ghost btn-sm" data-settings-close aria-label="Fechar">${icons.close()}</button>
        </div>

        <div class="modal-body">
          <h3 class="section-heading">Controle de tempo</h3>
          <div class="time-presets-grid" role="group" aria-label="Opções de relógio">
            ${presetButtons}
            <button type="button" class="preset-btn" data-preset-id="custom">Personalizado</button>
          </div>

          <div class="settings-grid-2" style="margin-top: 14px;" data-custom-time-wrap>
            <div class="field">
              <label class="field-label" for="cfg-time-minutes">Minutos</label>
              <input type="number" id="cfg-time-minutes" class="input" min="1" max="180" value="10" />
            </div>
            <div class="field">
              <label class="field-label" for="cfg-time-increment">Incremento (segundos)</label>
              <input type="number" id="cfg-time-increment" class="input" min="0" max="60" value="0" />
            </div>
          </div>
          <p class="field-help" style="margin-top: 8px;">Alterações de tempo valem ao iniciar uma nova partida</p>

          <div class="divider"></div>

          <h3 class="section-heading">Áudio e comportamento</h3>
          <label class="toggle-row">
            <span class="toggle-text">
              <span class="toggle-title">Sons da partida</span>
              <span class="toggle-desc">Efeitos sonoros para lance, captura, xeque e fim de jogo</span>
            </span>
            <input type="checkbox" class="toggle-input" id="cfg-sounds" />
            <span class="toggle-track" aria-hidden="true"></span>
          </label>
          <label class="toggle-row">
            <span class="toggle-text">
              <span class="toggle-title">Animações das peças</span>
              <span class="toggle-desc">Movimentos suaves ao clicar ou quando o computador joga</span>
            </span>
            <input type="checkbox" class="toggle-input" id="cfg-animations" />
            <span class="toggle-track" aria-hidden="true"></span>
          </label>
          <label class="toggle-row">
            <span class="toggle-text">
              <span class="toggle-title">Mostrar coordenadas</span>
              <span class="toggle-desc">Colunas (a–h) e linhas (1–8) dentro do tabuleiro</span>
            </span>
            <input type="checkbox" class="toggle-input" id="cfg-coords" />
            <span class="toggle-track" aria-hidden="true"></span>
          </label>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn" data-settings-close>Cancelar</button>
          <button type="button" class="btn btn-primary" data-settings-save>Salvar configurações</button>
        </div>
      </div>
    `;

    return modal;
  }

  private bindEvents(): void {
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-preset-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.presetId as TimePresetId | undefined;
        if (!id) return;
        this.draft.timePreset = id;
        const preset = TIME_PRESETS.find((p) => p.id === id);
        if (preset) {
          this.draft.timeMinutes = preset.minutes;
          this.draft.timeIncrement = preset.increment;
        } else if (this.draft.timeMinutes <= 0) {
          this.draft.timeMinutes = 10;
        }
        this.syncView();
      });
    });

    const minInput = this.modalEl.querySelector<HTMLInputElement>('#cfg-time-minutes');
    const incInput = this.modalEl.querySelector<HTMLInputElement>('#cfg-time-increment');

    minInput?.addEventListener('input', () => {
      this.draft.timePreset = 'custom';
      this.draft.timeMinutes = Math.max(1, Math.min(180, parseInt(minInput.value, 10) || 1));
      this.syncPresetHighlights();
    });

    incInput?.addEventListener('input', () => {
      this.draft.timePreset = 'custom';
      this.draft.timeIncrement = Math.max(0, Math.min(60, parseInt(incInput.value, 10) || 0));
      this.syncPresetHighlights();
    });

    this.modalEl.querySelectorAll('[data-settings-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(this.modalEl));
    });

    this.modalEl.querySelector('[data-settings-save]')?.addEventListener('click', () => {
      const prev = this.cb.getSettings();
      const soundsEl = this.modalEl.querySelector<HTMLInputElement>('#cfg-sounds');
      const animEl = this.modalEl.querySelector<HTMLInputElement>('#cfg-animations');
      const coordsEl = this.modalEl.querySelector<HTMLInputElement>('#cfg-coords');

      this.draft.sounds = Boolean(soundsEl?.checked);
      this.draft.animations = Boolean(animEl?.checked);
      this.draft.showCoords = Boolean(coordsEl?.checked);

      const timeChanged =
        prev.timePreset !== this.draft.timePreset ||
        prev.timeMinutes !== this.draft.timeMinutes ||
        prev.timeIncrement !== this.draft.timeIncrement;

      this.cb.onSave({ ...this.draft }, timeChanged);
      closeModal(this.modalEl);
      showToast(
        timeChanged ? 'Configurações salvas · Novo tempo na próxima partida' : 'Configurações salvas',
        'success',
      );
    });
  }

  private syncPresetHighlights(): void {
    this.modalEl.querySelectorAll<HTMLButtonElement>('[data-preset-id]').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.presetId === this.draft.timePreset);
    });
  }

  private syncView(): void {
    this.syncPresetHighlights();
    const minInput = this.modalEl.querySelector<HTMLInputElement>('#cfg-time-minutes');
    const incInput = this.modalEl.querySelector<HTMLInputElement>('#cfg-time-increment');
    const isUnlimited = this.draft.timePreset === 'unlimited';
    if (minInput) {
      minInput.value = String(isUnlimited ? 10 : Math.max(1, this.draft.timeMinutes));
      minInput.disabled = isUnlimited;
    }
    if (incInput) {
      incInput.value = String(isUnlimited ? 0 : Math.max(0, this.draft.timeIncrement));
      incInput.disabled = isUnlimited;
    }
    const soundsEl = this.modalEl.querySelector<HTMLInputElement>('#cfg-sounds');
    const animEl = this.modalEl.querySelector<HTMLInputElement>('#cfg-animations');
    const coordsEl = this.modalEl.querySelector<HTMLInputElement>('#cfg-coords');
    if (soundsEl) soundsEl.checked = this.draft.sounds;
    if (animEl) animEl.checked = this.draft.animations;
    if (coordsEl) coordsEl.checked = this.draft.showCoords;
  }

  public open(): void {
    this.draft = { ...this.cb.getSettings() };
    this.syncView();
    openModal(this.modalEl);
  }
}
