/**
 * Shared DOM helpers: XSS-safe escaping, accessible modal lifecycle (focus trap + Escape + restore),
 * async confirm dialog, and aria-live toast notifications.
 */

import { icons } from '../assets/icons';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalState {
  modal: HTMLElement;
  opener: HTMLElement | null;
  onKeyDown: (e: KeyboardEvent) => void;
  onBackdropClick: (e: MouseEvent) => void;
  onClose?: () => void;
  closeTimer: ReturnType<typeof setTimeout> | null;
}

const openModals = new Map<HTMLElement, ModalState>();

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

export function isModalOpen(modal: HTMLElement): boolean {
  return openModals.has(modal);
}

export function openModal(modal: HTMLElement, options?: { onClose?: () => void; initialFocus?: HTMLElement | null }): void {
  const existing = openModals.get(modal);
  if (existing?.closeTimer) {
    clearTimeout(existing.closeTimer);
    existing.closeTimer = null;
  }

  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const onKeyDown = (e: KeyboardEvent): void => {
    // Only top-most open modal handles Escape and Tab trap
    const stack = Array.from(openModals.keys());
    if (stack[stack.length - 1] !== modal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeModal(modal);
      return;
    }

    if (e.key === 'Tab') {
      const items = getFocusable(modal);
      if (items.length === 0) return;
      const first = items[0] as HTMLElement;
      const last = items[items.length - 1] as HTMLElement;
      if (e.shiftKey) {
        if (document.activeElement === first || !modal.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !modal.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  };

  const onBackdropClick = (e: MouseEvent): void => {
    if (e.target === modal) {
      closeModal(modal);
    }
  };

  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  modal.addEventListener('click', onBackdropClick);
  document.addEventListener('keydown', onKeyDown, true);

  openModals.set(modal, {
    modal,
    opener,
    onKeyDown,
    onBackdropClick,
    onClose: options?.onClose,
    closeTimer: null,
  });
  document.documentElement.classList.add('modal-open');

  requestAnimationFrame(() => {
    modal.classList.add('is-open');
    const target = options?.initialFocus ?? getFocusable(modal)[0];
    target?.focus();
  });
}

export function closeModal(modal: HTMLElement, notifyOnClose = true): void {
  const entry = openModals.get(modal);
  if (!entry) {
    modal.classList.add('hidden');
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    return;
  }

  openModals.delete(modal);
  if (openModals.size === 0) {
    document.documentElement.classList.remove('modal-open');
  }
  modal.removeEventListener('click', entry.onBackdropClick);
  document.removeEventListener('keydown', entry.onKeyDown, true);
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');

  if (notifyOnClose && entry.onClose) {
    entry.onClose();
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const hideDelay = prefersReduced ? 0 : 160;

  setTimeout(() => {
    if (!openModals.has(modal)) {
      modal.classList.add('hidden');
    }
  }, hideDelay);

  if (entry.opener && document.contains(entry.opener)) {
    entry.opener.focus();
  }
}

/* ==========================================================================
   Toast Notifications
   ========================================================================== */

let toastRoot: HTMLElement | null = null;

function ensureToastRoot(): HTMLElement {
  if (toastRoot && document.contains(toastRoot)) return toastRoot;
  const existing = document.getElementById('toast-container');
  if (existing) {
    toastRoot = existing;
    return existing;
  }
  const root = document.createElement('div');
  root.id = 'toast-container';
  root.className = 'toast-container';
  root.setAttribute('role', 'status');
  root.setAttribute('aria-live', 'polite');
  document.body.appendChild(root);
  toastRoot = root;
  return root;
}

export type ToastTone = 'info' | 'success' | 'warn' | 'error';

export function showToast(message: string, tone: ToastTone = 'info', durationMs = 3200): void {
  const root = ensureToastRoot();
  const toast = document.createElement('div');
  toast.className = `toast toast-${tone}`;
  toast.textContent = message;
  root.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('is-visible');
  });

  setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 220);
  }, durationMs);
}

/* ==========================================================================
   Accessible Confirm Dialog (replaces window.confirm)
   ========================================================================== */

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export function confirmAction(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: boolean): void => {
      if (settled) return;
      settled = true;
      closeModal(modal, false);
      setTimeout(() => modal.remove(), 200);
      resolve(value);
    };

    const modal = document.createElement('div');
    modal.className = 'modal modal-confirm hidden';
    modal.setAttribute('role', 'alertdialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'confirm-dialog-title');
    modal.setAttribute('aria-describedby', 'confirm-dialog-desc');

    modal.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h2 class="modal-title" id="confirm-dialog-title">${escapeHtml(options.title)}</h2>
            <p class="modal-desc" id="confirm-dialog-desc">${escapeHtml(options.description)}</p>
          </div>
          <button type="button" class="btn btn-icon btn-ghost btn-sm" data-confirm-cancel aria-label="Fechar">${icons.close()}</button>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-confirm-cancel>${escapeHtml(options.cancelLabel ?? 'Cancelar')}</button>
          <button type="button" class="btn ${options.danger ? 'btn-danger-solid' : 'btn-primary'}" data-confirm-ok>${escapeHtml(options.confirmLabel ?? 'Confirmar')}</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.querySelectorAll('[data-confirm-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => finish(false));
    });
    const okBtn = modal.querySelector<HTMLButtonElement>('[data-confirm-ok]');
    okBtn?.addEventListener('click', () => finish(true));

    openModal(modal, {
      onClose: () => finish(false),
      initialFocus: okBtn,
    });
  });
}
