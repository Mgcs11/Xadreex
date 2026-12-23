import { icons } from '../assets/icons';
import { getCurrentAccount } from '../services/auth';
import type { ProfileStore } from '../services/profiles';
import { AccountView, type AuthTabId } from './accountView';
import { closeModal, openModal } from './dom';

export interface AccountModalCallbacks {
  getGuestStore: () => ProfileStore;
  onAuthChange: () => void;
}

/**
 * Reusable Account creation / login / dashboard modal mounted cleanly on Home and Arena.
 */
export class AccountModal {
  private readonly modalEl: HTMLElement;
  private readonly titleEl: HTMLElement;
  private readonly descEl: HTMLElement;
  private readonly view: AccountView;

  constructor(private readonly cb: AccountModalCallbacks) {
    this.modalEl = document.createElement('div');
    this.modalEl.id = 'account-modal';
    this.modalEl.className = 'modal hidden';
    this.modalEl.setAttribute('role', 'dialog');
    this.modalEl.setAttribute('aria-modal', 'true');
    this.modalEl.setAttribute('aria-labelledby', 'account-modal-title');

    this.modalEl.innerHTML = `
      <div class="modal-card modal-card-md">
        <div class="modal-header">
          <div>
            <h2 class="modal-title" id="account-modal-title">Sua conta</h2>
            <p class="modal-desc" id="account-modal-desc">Crie sua conta local ou entre para salvar seu Elo e histórico</p>
          </div>
          <button type="button" class="btn btn-icon btn-ghost btn-sm" data-account-close aria-label="Fechar">${icons.close()}</button>
        </div>
        <div class="modal-body" data-account-body></div>
      </div>
    `;

    document.body.appendChild(this.modalEl);
    this.titleEl = this.modalEl.querySelector('#account-modal-title') as HTMLElement;
    this.descEl = this.modalEl.querySelector('#account-modal-desc') as HTMLElement;
    const body = this.modalEl.querySelector('[data-account-body]') as HTMLElement;

    this.view = new AccountView(body, {
      getGuestStore: () => this.cb.getGuestStore(),
      initialTab: 'signup',
      isModal: true,
      onAuthChange: () => {
        this.syncHeader();
        this.cb.onAuthChange();
      },
      onRequestClose: () => this.close(),
    });

    this.modalEl.querySelectorAll('[data-account-close]').forEach((btn) => {
      btn.addEventListener('click', () => this.close());
    });
  }

  private syncHeader(): void {
    const account = getCurrentAccount();
    if (account) {
      this.titleEl.textContent = 'Minha conta';
      this.descEl.textContent = `@${account.username} · Elo e partidas salvos neste navegador`;
    } else {
      this.titleEl.textContent = 'Conta Xadreex';
      this.descEl.textContent = 'Crie sua conta gratuita ou entre para acompanhar seu progresso';
    }
  }

  public open(tab?: AuthTabId): void {
    if (tab && !getCurrentAccount()) {
      this.view.setAuthTab(tab);
    } else {
      this.view.refresh();
    }
    this.syncHeader();
    openModal(this.modalEl);
  }

  public close(): void {
    closeModal(this.modalEl);
  }
}
