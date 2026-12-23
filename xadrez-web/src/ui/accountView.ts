import { icons } from '../assets/icons';
import {
  AVATAR_COLORS,
  changeAccountPassword,
  deleteCurrentAccount,
  evaluatePasswordStrength,
  getCurrentAccount,
  INITIAL_SKILL_LEVELS,
  loginAccount,
  logoutAccount,
  registerAccount,
  updateCurrentAccount,
  type AvatarColorId,
  type PublicAccount,
} from '../services/auth';
import { processAvatarFile, renderAvatarElement } from '../services/avatarImage';
import { getCurrentProfile, type ProfileStore } from '../services/profiles';
import {
  formatRatingDisplay,
  getRatingProgress,
  isBeginnerProtected,
  isProvisionalRating,
  PROVISIONAL_GAMES,
} from '../services/rating';
import { confirmAction, escapeHtml, showToast } from './dom';

export type AuthTabId = 'signup' | 'login';
export type AccountSubTabId = 'overview' | 'edit' | 'security';

export interface AccountViewOptions {
  getGuestStore: () => ProfileStore;
  initialTab?: AuthTabId;
  isModal?: boolean;
  onAuthChange: () => void;
  onRequestClose?: () => void;
}

function formatDatePt(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return '';
  }
}

function modeLabel(mode: string): string {
  if (mode === 'ai') return 'Computador';
  if (mode === 'online') return 'Sala online';
  return '2 jogadores';
}

export class AccountView {
  private authTab: AuthTabId;
  private subTab: AccountSubTabId = 'overview';
  private draftColor: AvatarColorId = 'green';
  private draftAvatarImage: string | null = null;
  private draftInitialElo = 800;
  private editColor: AvatarColorId = 'green';
  private editAvatarImage: string | null = null;
  private busy = false;

  constructor(
    private readonly container: HTMLElement,
    private readonly opts: AccountViewOptions,
  ) {
    this.authTab = opts.initialTab ?? 'signup';
    this.render();
  }

  public setAuthTab(tab: AuthTabId): void {
    this.authTab = tab;
    this.render();
  }

  public refresh(): void {
    this.render();
  }

  private render(): void {
    const account = getCurrentAccount();
    if (account) {
      this.editColor = account.avatarColor;
      this.editAvatarImage = account.avatarImage;
      this.renderDashboard(account);
    } else {
      this.renderAuthForms();
    }
  }

  // ========================================================================
  // Signed-out: Sign Up & Sign In Forms
  // ========================================================================

  private renderAuthForms(): void {
    const guest = getCurrentProfile(this.opts.getGuestStore());
    const hasGuestStats = guest.stats.games > 0;
    const isSignup = this.authTab === 'signup';

    const skillCards = INITIAL_SKILL_LEVELS.map(
      (lvl) => `
        <button
          type="button"
          class="skill-option${this.draftInitialElo === lvl.elo ? ' is-selected' : ''}${lvl.elo < 800 ? ' is-beginner' : ''}"
          data-skill-elo="${lvl.elo}"
          aria-pressed="${this.draftInitialElo === lvl.elo}"
        >
          <span class="skill-option-top">
            <span class="skill-option-label">${escapeHtml(lvl.label)}</span>
            <span class="skill-option-elo">${lvl.elo}${lvl.elo < 800 ? ' · Escudo' : ''}</span>
          </span>
          <span class="skill-option-desc">${escapeHtml(lvl.description)}</span>
        </button>
      `,
    ).join('');

    const swatches = (selected: AvatarColorId, attr: string): string =>
      AVATAR_COLORS.map(
        (c) => `
          <button
            type="button"
            class="avatar-swatch${selected === c.id ? ' is-selected' : ''}"
            style="background:${c.bg};color:${c.fg};"
            ${attr}="${c.id}"
            aria-label="Cor ${escapeHtml(c.label)}"
            aria-pressed="${selected === c.id}"
            title="${escapeHtml(c.label)}"
          ></button>
        `,
      ).join('');

    this.container.innerHTML = `
      <div class="account-view account-view-auth">
        <div class="auth-tabs" role="tablist" aria-label="Autenticação">
          <button
            type="button"
            class="auth-tab${isSignup ? ' is-active' : ''}"
            role="tab"
            aria-selected="${isSignup}"
            data-auth-tab="signup"
          >
            ${icons.userPlus()}
            <span>Criar conta</span>
          </button>
          <button
            type="button"
            class="auth-tab${!isSignup ? ' is-active' : ''}"
            role="tab"
            aria-selected="${!isSignup}"
            data-auth-tab="login"
          >
            ${icons.logIn()}
            <span>Entrar</span>
          </button>
        </div>

        <form class="auth-form${isSignup ? '' : ' hidden'}" data-auth-signup-form novalidate>
          <div class="auth-avatar-row">
            <div class="avatar avatar-lg" data-signup-avatar-preview>J</div>
            <div class="auth-avatar-controls">
              <span class="field-label">Foto ou cor do avatar</span>
              <div class="avatar-upload-actions">
                <input id="acc-avatar-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only" />
                <button type="button" class="btn btn-sm" id="acc-avatar-upload">${icons.camera()}<span>Enviar foto</span></button>
                <button type="button" class="btn btn-sm btn-ghost${this.draftAvatarImage ? '' : ' hidden'}" id="acc-avatar-remove">${icons.trash()}<span>Remover</span></button>
              </div>
              <div class="avatar-swatch-row">${swatches(this.draftColor, 'data-signup-color')}</div>
            </div>
          </div>

          <div class="auth-grid-2">
            <div class="field">
              <label class="field-label" for="acc-display-name">Nome de exibição</label>
              <input id="acc-display-name" name="displayName" class="input" type="text" maxlength="24" autocomplete="name" placeholder="Ex.: Ana Silva" required />
            </div>
            <div class="field">
              <label class="field-label" for="acc-username">Usuário</label>
              <div class="input-prefix-wrap">
                <span class="input-prefix" aria-hidden="true">@</span>
                <input id="acc-username" name="username" class="input input-with-prefix" type="text" maxlength="20" autocomplete="username" placeholder="ana_xadrez" required />
              </div>
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="acc-email">E-mail</label>
            <div class="input-prefix-wrap">
              <span class="input-prefix input-prefix-icon" aria-hidden="true">${icons.mail()}</span>
              <input id="acc-email" name="email" class="input input-with-prefix" type="email" maxlength="120" autocomplete="email" placeholder="voce@exemplo.com" required />
            </div>
          </div>

          <div class="auth-grid-2">
            <div class="field">
              <label class="field-label" for="acc-password">Senha</label>
              <div class="input-suffix-wrap">
                <input id="acc-password" name="password" class="input input-with-suffix" type="password" autocomplete="new-password" placeholder="Mín. 6 caracteres" required />
                <button type="button" class="input-eye-btn" data-toggle-pw="acc-password" aria-label="Mostrar senha">${icons.eye()}</button>
              </div>
              <div class="pw-strength" data-pw-strength aria-live="polite">
                <div class="pw-strength-bars">
                  <span class="pw-bar"></span>
                  <span class="pw-bar"></span>
                  <span class="pw-bar"></span>
                </div>
                <span class="pw-strength-label" data-pw-label>Mínimo 6 caracteres</span>
              </div>
            </div>

            <div class="field">
              <label class="field-label" for="acc-password-confirm">Confirmar senha</label>
              <div class="input-suffix-wrap">
                <input id="acc-password-confirm" name="confirmPassword" class="input input-with-suffix" type="password" autocomplete="new-password" placeholder="Repita a senha" required />
                <button type="button" class="input-eye-btn" data-toggle-pw="acc-password-confirm" aria-label="Mostrar confirmação de senha">${icons.eye()}</button>
              </div>
            </div>
          </div>

          <div class="field">
            <span class="field-label">Nível inicial de xadrez</span>
            <div class="skill-options-grid">${skillCards}</div>
          </div>

          ${
            hasGuestStats
              ? `
            <label class="auth-checkbox-row">
              <input type="checkbox" id="acc-import-guest" checked />
              <span>Importar estatísticas atuais de convidado (${guest.elo} Elo · ${guest.stats.games} partidas)</span>
            </label>
          `
              : ''
          }

          <div class="auth-error hidden" role="alert" data-auth-error="signup"></div>

          <button type="submit" class="btn btn-primary btn-lg auth-submit" data-signup-submit>
            ${icons.userPlus()}
            <span>Criar conta</span>
          </button>

          <p class="auth-vault-note">
            ${icons.shield()}
            <span>Conta salva localmente neste navegador com senha criptografada (PBKDF2-SHA256). Nenhum dado é enviado a servidores externos.</span>
          </p>
        </form>

        <form class="auth-form${!isSignup ? '' : ' hidden'}" data-auth-login-form novalidate>
          <div class="field">
            <label class="field-label" for="login-identifier">E-mail ou usuário</label>
            <div class="input-prefix-wrap">
              <span class="input-prefix input-prefix-icon" aria-hidden="true">${icons.user()}</span>
              <input id="login-identifier" name="identifier" class="input input-with-prefix" type="text" autocomplete="username" placeholder="voce@exemplo.com ou @usuario" required />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="login-password">Senha</label>
            <div class="input-suffix-wrap">
              <input id="login-password" name="password" class="input input-with-suffix" type="password" autocomplete="current-password" placeholder="Sua senha" required />
              <button type="button" class="input-eye-btn" data-toggle-pw="login-password" aria-label="Mostrar senha">${icons.eye()}</button>
            </div>
          </div>

          <div class="auth-error hidden" role="alert" data-auth-error="login"></div>

          <button type="submit" class="btn btn-primary btn-lg auth-submit" data-login-submit>
            ${icons.logIn()}
            <span>Entrar</span>
          </button>

          <div class="auth-switch-hint">
            <span>Ainda não tem conta?</span>
            <button type="button" class="link-btn" data-auth-tab="signup">Criar conta agora</button>
          </div>

          <p class="auth-vault-note">
            ${icons.shield()}
            <span>Autenticação local segura com verificação de hash criptográfico neste dispositivo.</span>
          </p>
        </form>
      </div>
    `;

    this.bindAuthEvents();
  }

  private bindAuthEvents(): void {
    this.container.querySelectorAll<HTMLButtonElement>('[data-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.authTab as AuthTabId | undefined;
        if (!next || next === this.authTab) return;
        this.authTab = next;
        this.renderAuthForms();
      });
    });

    this.bindPasswordToggles();

    // Live avatar initial, color & custom photo preview
    const nameInput = this.container.querySelector<HTMLInputElement>('#acc-display-name');
    const preview = this.container.querySelector<HTMLElement>('[data-signup-avatar-preview]');
    const syncSignupPreview = (): void => {
      if (!preview) return;
      renderAvatarElement(preview, {
        displayName: nameInput?.value || 'J',
        avatarColor: this.draftColor,
        avatarImage: this.draftAvatarImage,
      });
    };
    syncSignupPreview();
    nameInput?.addEventListener('input', syncSignupPreview);

    const signupFile = this.container.querySelector<HTMLInputElement>('#acc-avatar-file');
    const signupRemove = this.container.querySelector<HTMLButtonElement>('#acc-avatar-remove');
    this.container.querySelector('#acc-avatar-upload')?.addEventListener('click', () => signupFile?.click());
    signupFile?.addEventListener('change', async () => {
      const file = signupFile.files?.[0];
      if (!file) return;
      const res = await processAvatarFile(file);
      signupFile.value = '';
      if (!res.ok) {
        showToast(res.error, 'warn');
        return;
      }
      this.draftAvatarImage = res.dataUrl;
      syncSignupPreview();
      signupRemove?.classList.remove('hidden');
      showToast('Foto carregada!', 'success');
    });
    signupRemove?.addEventListener('click', () => {
      this.draftAvatarImage = null;
      syncSignupPreview();
      signupRemove.classList.add('hidden');
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-signup-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const color = btn.dataset.signupColor as AvatarColorId | undefined;
        if (!color) return;
        this.draftColor = color;
        syncSignupPreview();
        this.container.querySelectorAll<HTMLButtonElement>('[data-signup-color]').forEach((b) => {
          const active = b.dataset.signupColor === color;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-skill-elo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.dataset.skillElo ?? '', 10);
        if (!Number.isFinite(val)) return;
        this.draftInitialElo = val;
        this.container.querySelectorAll<HTMLButtonElement>('[data-skill-elo]').forEach((b) => {
          const active = parseInt(b.dataset.skillElo ?? '', 10) === val;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    // Live password strength indicator
    const pwInput = this.container.querySelector<HTMLInputElement>('#acc-password');
    const strengthBox = this.container.querySelector<HTMLElement>('[data-pw-strength]');
    const strengthLabel = this.container.querySelector<HTMLElement>('[data-pw-label]');
    pwInput?.addEventListener('input', () => {
      const st = evaluatePasswordStrength(pwInput.value);
      if (strengthBox) {
        strengthBox.dataset.score = pwInput.value ? String(st.score) : '';
      }
      if (strengthLabel) {
        strengthLabel.textContent = pwInput.value ? `Força: ${st.label}` : 'Mínimo 6 caracteres';
      }
    });

    // Sign up submit
    const signupForm = this.container.querySelector<HTMLFormElement>('[data-auth-signup-form]');
    signupForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.busy) return;
      void this.handleSignupSubmit(signupForm);
    });

    // Sign in submit
    const loginForm = this.container.querySelector<HTMLFormElement>('[data-auth-login-form]');
    loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.busy) return;
      void this.handleLoginSubmit(loginForm);
    });
  }

  private async handleSignupSubmit(form: HTMLFormElement): Promise<void> {
    const errEl = form.querySelector<HTMLElement>('[data-auth-error="signup"]');
    const submitBtn = form.querySelector<HTMLButtonElement>('[data-signup-submit]');
    const displayName = (form.querySelector<HTMLInputElement>('#acc-display-name')?.value ?? '').trim();
    const username = (form.querySelector<HTMLInputElement>('#acc-username')?.value ?? '').trim();
    const email = (form.querySelector<HTMLInputElement>('#acc-email')?.value ?? '').trim();
    const password = form.querySelector<HTMLInputElement>('#acc-password')?.value ?? '';
    const confirmPassword = form.querySelector<HTMLInputElement>('#acc-password-confirm')?.value ?? '';
    const importCheck = form.querySelector<HTMLInputElement>('#acc-import-guest');
    const guest = getCurrentProfile(this.opts.getGuestStore());
    const guestImport =
      importCheck && importCheck.checked && guest.stats.games > 0
        ? { elo: guest.elo, stats: guest.stats }
        : undefined;

    this.busy = true;
    if (submitBtn) submitBtn.disabled = true;
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }

    const res = await registerAccount(
      {
        displayName,
        username,
        email,
        password,
        confirmPassword,
        avatarColor: this.draftColor,
        avatarImage: this.draftAvatarImage,
        initialElo: this.draftInitialElo,
      },
      guestImport,
    );

    this.busy = false;
    if (submitBtn) submitBtn.disabled = false;

    if (!res.ok) {
      if (errEl) {
        errEl.textContent = res.error;
        errEl.classList.remove('hidden');
      }
      this.focusField(res.field, form);
      return;
    }

    this.draftAvatarImage = null;
    this.subTab = 'overview';
    this.opts.onAuthChange();
    this.render();
    showToast(`Conta criada! Bem-vindo, ${res.data.displayName}`, 'success');
    if (this.opts.isModal) {
      this.opts.onRequestClose?.();
    }
  }

  private async handleLoginSubmit(form: HTMLFormElement): Promise<void> {
    const errEl = form.querySelector<HTMLElement>('[data-auth-error="login"]');
    const submitBtn = form.querySelector<HTMLButtonElement>('[data-login-submit]');
    const identifier = form.querySelector<HTMLInputElement>('#login-identifier')?.value ?? '';
    const password = form.querySelector<HTMLInputElement>('#login-password')?.value ?? '';

    this.busy = true;
    if (submitBtn) submitBtn.disabled = true;
    if (errEl) {
      errEl.textContent = '';
      errEl.classList.add('hidden');
    }

    const res = await loginAccount(identifier, password);

    this.busy = false;
    if (submitBtn) submitBtn.disabled = false;

    if (!res.ok) {
      if (errEl) {
        errEl.textContent = res.error;
        errEl.classList.remove('hidden');
      }
      this.focusField(res.field, form);
      return;
    }

    this.subTab = 'overview';
    this.opts.onAuthChange();
    this.render();
    showToast(`Olá novamente, ${res.data.displayName}!`, 'success');
    if (this.opts.isModal) {
      this.opts.onRequestClose?.();
    }
  }

  private focusField(field: string | undefined, form: HTMLFormElement): void {
    const map: Record<string, string> = {
      displayName: '#acc-display-name',
      username: '#acc-username',
      email: '#acc-email',
      password: '#acc-password',
      confirmPassword: '#acc-password-confirm',
      identifier: '#login-identifier',
      currentPassword: '#sec-cur-pw',
      newPassword: '#sec-new-pw',
      confirmNewPassword: '#sec-confirm-pw',
      deletePassword: '#sec-del-pw',
    };
    const sel = field ? map[field] : undefined;
    if (sel) form.querySelector<HTMLInputElement>(sel)?.focus();
  }

  // ========================================================================
  // Signed-in: Account Dashboard
  // ========================================================================

  private renderDashboard(account: PublicAccount): void {
    const memberSince = formatDatePt(account.createdAt);
    const prog = getRatingProgress(account.elo);
    const provisional = isProvisionalRating(account.stats.games);
    const shielded = isBeginnerProtected(account.elo);
    const ratingText = formatRatingDisplay(account.elo, account.stats.games);
    const pillLabel = shielded
      ? 'Escudo de iniciante'
      : provisional
        ? `Calibração ${account.stats.games}/${PROVISIONAL_GAMES}`
        : prog.tier.name;
    const pillCls = shielded ? 'is-shield' : provisional ? 'is-calibration' : '';
    const nextText = prog.nextTier
      ? `${prog.pointsToNext} pts para ${prog.nextTier.name}`
      : 'Liga máxima alcançada';

    const matchesHtml =
      account.recentMatches.length === 0
        ? `
          <div class="matches-empty">
            <p>Nenhuma partida registrada ainda nesta conta.</p>
            <a href="./xadrez.html" class="btn btn-sm btn-primary">Jogar uma partida</a>
          </div>
        `
        : account.recentMatches
            .map((m) => {
              const pill = m.result === 'win' ? 'V' : m.result === 'draw' ? 'E' : 'D';
              const deltaText =
                m.mode === 'ai'
                  ? `${m.eloDelta >= 0 ? '+' : ''}${m.eloDelta} Elo`
                  : 'Amistosa';
              const deltaCls =
                m.mode === 'ai'
                  ? m.eloDelta > 0
                    ? 'is-pos'
                    : m.eloDelta < 0
                      ? 'is-neg'
                      : ''
                  : '';
              const noteHtml = m.ratingNote ? ` · ${escapeHtml(m.ratingNote)}` : '';
              return `
                <div class="match-row">
                  <span class="match-pill is-${m.result}" aria-label="${m.result === 'win' ? 'Vitória' : m.result === 'draw' ? 'Empate' : 'Derrota'}">${pill}</span>
                  <div class="match-meta">
                    <span class="match-opp">${escapeHtml(m.opponentName)}</span>
                    <span class="match-sub">${escapeHtml(modeLabel(m.mode))} · ${m.plyCount} lances${noteHtml} · ${escapeHtml(formatDatePt(m.date))}</span>
                  </div>
                  <span class="match-delta ${deltaCls}">${escapeHtml(deltaText)}</span>
                </div>
              `;
            })
            .join('');

    const editSwatches = AVATAR_COLORS.map(
      (c) => `
        <button
          type="button"
          class="avatar-swatch${this.editColor === c.id ? ' is-selected' : ''}"
          style="background:${c.bg};color:${c.fg};"
          data-edit-color="${c.id}"
          aria-label="Cor ${escapeHtml(c.label)}"
          aria-pressed="${this.editColor === c.id}"
          title="${escapeHtml(c.label)}"
        ></button>
      `,
    ).join('');

    this.container.innerHTML = `
      <div class="account-view account-view-dashboard">
        <div class="dash-hero">
          <div class="avatar avatar-xl" data-dash-avatar></div>
          <div class="dash-identity">
            <h3 class="dash-name">${escapeHtml(account.displayName)}</h3>
            <p class="dash-handle">@${escapeHtml(account.username)} · ${escapeHtml(account.email)}</p>
            <p class="dash-meta">${escapeHtml(ratingText)} Elo · ${escapeHtml(prog.tier.name)}${memberSince ? ` · Membro desde ${escapeHtml(memberSince)}` : ''}</p>
          </div>
        </div>

        <div class="rating-tier-card">
          <div class="rating-tier-head">
            <span class="rating-tier-name" style="color:${prog.tier.color};">${escapeHtml(prog.tier.name)}</span>
            <span class="rating-pill ${pillCls}">${escapeHtml(pillLabel)}</span>
          </div>
          <div class="rating-tier-track" aria-hidden="true">
            <div class="rating-tier-fill" style="width:${prog.pct}%;background:${prog.tier.color};"></div>
          </div>
          <span class="rating-tier-next">${escapeHtml(nextText)}${shielded ? ' · Derrotas suavizadas abaixo de 800 Elo' : provisional ? ` · ${PROVISIONAL_GAMES - account.stats.games} partidas restantes para calibrar` : ''}</span>
        </div>

        <div class="profile-stats-row">
          <div class="stat-box"><span class="stat-value">${account.stats.wins}</span><span class="stat-label">Vitórias</span></div>
          <div class="stat-box"><span class="stat-value">${account.stats.draws}</span><span class="stat-label">Empates</span></div>
          <div class="stat-box"><span class="stat-value">${account.stats.losses}</span><span class="stat-label">Derrotas</span></div>
        </div>

        <div class="auth-subtabs" role="tablist" aria-label="Seções da conta">
          <button type="button" class="auth-subtab${this.subTab === 'overview' ? ' is-active' : ''}" role="tab" aria-selected="${this.subTab === 'overview'}" data-sub-tab="overview">Resumo</button>
          <button type="button" class="auth-subtab${this.subTab === 'edit' ? ' is-active' : ''}" role="tab" aria-selected="${this.subTab === 'edit'}" data-sub-tab="edit">Editar perfil</button>
          <button type="button" class="auth-subtab${this.subTab === 'security' ? ' is-active' : ''}" role="tab" aria-selected="${this.subTab === 'security'}" data-sub-tab="security">Segurança</button>
        </div>

        <div class="${this.subTab === 'overview' ? '' : 'hidden'}">
          <h4 class="section-heading">Partidas recentes</h4>
          <div class="matches-list">${matchesHtml}</div>
        </div>

        <form class="auth-form${this.subTab === 'edit' ? '' : ' hidden'}" data-edit-profile-form novalidate>
          <div class="auth-avatar-row">
            <div class="avatar avatar-lg" data-edit-avatar-preview></div>
            <div class="auth-avatar-controls">
              <span class="field-label">Foto ou cor do avatar</span>
              <div class="avatar-upload-actions">
                <input id="edit-avatar-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only" />
                <button type="button" class="btn btn-sm" id="edit-avatar-upload">${icons.camera()}<span>${this.editAvatarImage ? 'Alterar foto' : 'Enviar foto'}</span></button>
                <button type="button" class="btn btn-sm btn-ghost${this.editAvatarImage ? '' : ' hidden'}" id="edit-avatar-remove">${icons.trash()}<span>Remover</span></button>
              </div>
              <div class="avatar-swatch-row">${editSwatches}</div>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="edit-display-name">Nome de exibição</label>
            <input id="edit-display-name" class="input" type="text" maxlength="24" value="${escapeHtml(account.displayName)}" required />
          </div>
          <div class="auth-error hidden" role="alert" data-auth-error="edit"></div>
          <button type="submit" class="btn btn-primary">${icons.edit()}<span>Salvar alterações</span></button>
        </form>

        <div class="security-sections${this.subTab === 'security' ? '' : ' hidden'}">
          <form class="auth-form" data-change-pw-form novalidate>
            <h4 class="section-heading" style="margin:0;">Alterar senha</h4>
            <div class="field">
              <label class="field-label" for="sec-cur-pw">Senha atual</label>
              <div class="input-suffix-wrap">
                <input id="sec-cur-pw" class="input input-with-suffix" type="password" autocomplete="current-password" required />
                <button type="button" class="input-eye-btn" data-toggle-pw="sec-cur-pw" aria-label="Mostrar senha atual">${icons.eye()}</button>
              </div>
            </div>
            <div class="auth-grid-2">
              <div class="field">
                <label class="field-label" for="sec-new-pw">Nova senha</label>
                <div class="input-suffix-wrap">
                  <input id="sec-new-pw" class="input input-with-suffix" type="password" autocomplete="new-password" placeholder="Mín. 6 caracteres" required />
                  <button type="button" class="input-eye-btn" data-toggle-pw="sec-new-pw" aria-label="Mostrar nova senha">${icons.eye()}</button>
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="sec-confirm-pw">Confirmar nova</label>
                <div class="input-suffix-wrap">
                  <input id="sec-confirm-pw" class="input input-with-suffix" type="password" autocomplete="new-password" required />
                  <button type="button" class="input-eye-btn" data-toggle-pw="sec-confirm-pw" aria-label="Mostrar confirmação">${icons.eye()}</button>
                </div>
              </div>
            </div>
            <div class="auth-error hidden" role="alert" data-auth-error="password"></div>
            <button type="submit" class="btn btn-primary">${icons.lock()}<span>Atualizar senha</span></button>
          </form>

          <div class="divider"></div>

          <form class="danger-zone" data-delete-account-form novalidate>
            <h4 class="section-heading" style="color:var(--danger-text);margin:0;">Excluir conta</h4>
            <p class="field-help">Esta ação remove permanentemente esta conta, seu Elo e seu histórico deste navegador.</p>
            <div class="field">
              <label class="field-label" for="sec-del-pw">Confirme sua senha</label>
              <input id="sec-del-pw" class="input" type="password" autocomplete="current-password" placeholder="Digite sua senha para confirmar" required />
            </div>
            <div class="auth-error hidden" role="alert" data-auth-error="delete"></div>
            <button type="submit" class="btn btn-danger">Excluir conta permanentemente</button>
          </form>
        </div>

        <div class="dash-footer">
          ${this.opts.isModal ? `<a href="./conta.html" class="btn btn-sm btn-ghost">${icons.user()}<span>Abrir página da conta</span></a>` : '<span></span>'}
          <button type="button" class="btn btn-sm" data-auth-logout>
            ${icons.logOut()}
            <span>Sair da conta</span>
          </button>
        </div>
      </div>
    `;

    this.bindDashboardEvents();
  }

  private bindDashboardEvents(): void {
    this.container.querySelectorAll<HTMLButtonElement>('[data-sub-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.subTab as AccountSubTabId | undefined;
        if (!next || next === this.subTab) return;
        this.subTab = next;
        this.render();
      });
    });

    this.bindPasswordToggles();

    // Render dashboard & edit avatar safely via DOM properties
    const dashAvatar = this.container.querySelector<HTMLElement>('[data-dash-avatar]');
    const cur = getCurrentAccount();
    if (dashAvatar && cur) {
      renderAvatarElement(dashAvatar, {
        displayName: cur.displayName,
        avatarColor: cur.avatarColor,
        avatarImage: cur.avatarImage,
      });
    }

    // Edit avatar preview + upload/remove
    const editName = this.container.querySelector<HTMLInputElement>('#edit-display-name');
    const editPreview = this.container.querySelector<HTMLElement>('[data-edit-avatar-preview]');
    const syncEditPreview = (): void => {
      if (!editPreview) return;
      renderAvatarElement(editPreview, {
        displayName: editName?.value || cur?.displayName || 'J',
        avatarColor: this.editColor,
        avatarImage: this.editAvatarImage,
      });
    };
    syncEditPreview();
    editName?.addEventListener('input', syncEditPreview);

    const editFile = this.container.querySelector<HTMLInputElement>('#edit-avatar-file');
    const editUploadBtn = this.container.querySelector<HTMLButtonElement>('#edit-avatar-upload');
    const editRemoveBtn = this.container.querySelector<HTMLButtonElement>('#edit-avatar-remove');
    editUploadBtn?.addEventListener('click', () => editFile?.click());
    editFile?.addEventListener('change', async () => {
      const file = editFile.files?.[0];
      if (!file) return;
      const res = await processAvatarFile(file);
      editFile.value = '';
      if (!res.ok) {
        showToast(res.error, 'warn');
        return;
      }
      this.editAvatarImage = res.dataUrl;
      syncEditPreview();
      editRemoveBtn?.classList.remove('hidden');
      const labelSpan = editUploadBtn?.querySelector('span');
      if (labelSpan) labelSpan.textContent = 'Alterar foto';
      showToast('Foto carregada! Clique em Salvar alterações.', 'info');
    });
    editRemoveBtn?.addEventListener('click', () => {
      this.editAvatarImage = null;
      syncEditPreview();
      editRemoveBtn.classList.add('hidden');
      const labelSpan = editUploadBtn?.querySelector('span');
      if (labelSpan) labelSpan.textContent = 'Enviar foto';
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-edit-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.editColor as AvatarColorId | undefined;
        if (!c) return;
        this.editColor = c;
        syncEditPreview();
        this.container.querySelectorAll<HTMLButtonElement>('[data-edit-color]').forEach((b) => {
          const active = b.dataset.editColor === c;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', String(active));
        });
      });
    });

    // Save edit profile
    const editForm = this.container.querySelector<HTMLFormElement>('[data-edit-profile-form]');
    editForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = editForm.querySelector<HTMLElement>('[data-auth-error="edit"]');
      const nextName = editName?.value ?? '';
      const res = updateCurrentAccount({
        displayName: nextName,
        avatarColor: this.editColor,
        avatarImage: this.editAvatarImage,
      });
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.error;
          errEl.classList.remove('hidden');
        }
        return;
      }
      this.opts.onAuthChange();
      this.render();
      showToast('Perfil atualizado', 'success');
    });

    // Change password
    const pwForm = this.container.querySelector<HTMLFormElement>('[data-change-pw-form]');
    pwForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.busy) return;
      const errEl = pwForm.querySelector<HTMLElement>('[data-auth-error="password"]');
      const curPw = pwForm.querySelector<HTMLInputElement>('#sec-cur-pw')?.value ?? '';
      const newPw = pwForm.querySelector<HTMLInputElement>('#sec-new-pw')?.value ?? '';
      const confPw = pwForm.querySelector<HTMLInputElement>('#sec-confirm-pw')?.value ?? '';
      this.busy = true;
      const res = await changeAccountPassword(curPw, newPw, confPw);
      this.busy = false;
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.error;
          errEl.classList.remove('hidden');
        }
        this.focusField(res.field, pwForm);
        return;
      }
      pwForm.reset();
      if (errEl) errEl.classList.add('hidden');
      showToast('Senha atualizada com sucesso', 'success');
    });

    // Delete account
    const delForm = this.container.querySelector<HTMLFormElement>('[data-delete-account-form]');
    delForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.busy) return;
      const errEl = delForm.querySelector<HTMLElement>('[data-auth-error="delete"]');
      const pw = delForm.querySelector<HTMLInputElement>('#sec-del-pw')?.value ?? '';
      if (!pw) {
        if (errEl) {
          errEl.textContent = 'Digite sua senha para excluir a conta.';
          errEl.classList.remove('hidden');
        }
        return;
      }
      const ok = await confirmAction({
        title: 'Excluir conta permanentemente?',
        description: 'Seu perfil, Elo e histórico de partidas desta conta serão removidos deste navegador.',
        confirmLabel: 'Excluir conta',
        cancelLabel: 'Cancelar',
        danger: true,
      });
      if (!ok) return;

      this.busy = true;
      const res = await deleteCurrentAccount(pw);
      this.busy = false;
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.error;
          errEl.classList.remove('hidden');
        }
        this.focusField(res.field, delForm);
        return;
      }
      this.authTab = 'signup';
      this.opts.onAuthChange();
      this.render();
      showToast('Conta excluída', 'info');
    });

    // Logout
    this.container.querySelector('[data-auth-logout]')?.addEventListener('click', () => {
      logoutAccount();
      this.authTab = 'login';
      this.opts.onAuthChange();
      this.render();
      showToast('Você saiu da sua conta', 'info');
    });
  }

  private bindPasswordToggles(): void {
    this.container.querySelectorAll<HTMLButtonElement>('[data-toggle-pw]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.togglePw;
        const input = targetId ? this.container.querySelector<HTMLInputElement>(`#${targetId}`) : null;
        if (!input) return;
        const reveal = input.type === 'password';
        input.type = reveal ? 'text' : 'password';
        btn.innerHTML = reveal ? icons.eyeOff() : icons.eye();
        btn.setAttribute('aria-label', reveal ? 'Ocultar senha' : 'Mostrar senha');
      });
    });
  }
}
