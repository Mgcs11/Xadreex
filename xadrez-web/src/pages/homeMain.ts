import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/home.css';

import { icons } from '../assets/icons';
import type { PieceStyleId } from '../assets/pieces';
import { DIFFICULTIES, type Color, type DifficultyId, type GameMode } from '../chess/types';
import {
  getActivePlayerIdentity,
  logoutAccount,
} from '../services/auth';
import { renderAvatarElement } from '../services/avatarImage';
import {
  loadProfileStore,
} from '../services/profiles';
import {
  formatRatingDisplay,
  getRatingProgress,
  isBeginnerProtected,
  isProvisionalRating,
  PROVISIONAL_GAMES,
} from '../services/rating';
import {
  applyThemeToElement,
  BOARD_THEMES,
  getThemeMeta,
  loadSettings,
  PIECE_THEMES,
  saveSettings,
  TIME_PRESETS,
  type TimePresetId,
  type UserSettings,
} from '../services/settings';
import { escapeHtml, showToast } from '../ui/dom';
import { AccountModal } from '../ui/accountModal';
import { ThemeStudioModal } from '../ui/themeStudioModal';

let settings: UserSettings = loadSettings();
const profileStore = loadProfileStore();

let selectedMode: GameMode = 'ai';
let selectedTimePreset: TimePresetId = settings.timePreset === 'custom' ? '10+0' : settings.timePreset;

function applyIcons(): void {
  const brand = document.getElementById('brand-mark');
  if (brand) brand.innerHTML = icons.brand;

  const navHome = document.getElementById('nav-home');
  if (navHome) navHome.insertAdjacentHTML('afterbegin', icons.home());

  const navPlay = document.getElementById('nav-play');
  if (navPlay) navPlay.insertAdjacentHTML('afterbegin', icons.board());

  const navAccount = document.getElementById('nav-account');
  if (navAccount) navAccount.insertAdjacentHTML('afterbegin', icons.user());

  const studioBtn = document.getElementById('btn-open-theme-studio');
  if (studioBtn) studioBtn.insertAdjacentHTML('afterbegin', icons.palette());

  document.querySelector('[data-mode-icon="ai"]')?.insertAdjacentHTML('afterbegin', icons.cpu());
  document.querySelector('[data-mode-icon="pvp"]')?.insertAdjacentHTML('afterbegin', icons.users());
  document.querySelector('[data-mode-icon="online"]')?.insertAdjacentHTML('afterbegin', icons.globe());
}

function renderProfiles(): void {
  const identity = getActivePlayerIdentity(profileStore);
  const prog = getRatingProgress(identity.elo);
  const ratingText = formatRatingDisplay(identity.elo, identity.stats.games);
  const provisional = isProvisionalRating(identity.stats.games);
  const shielded = isBeginnerProtected(identity.elo);

  const guestBox = document.getElementById('header-auth-guest');
  const chip = document.getElementById('btn-header-profile');
  guestBox?.classList.toggle('hidden', identity.isAuthenticated);
  chip?.classList.toggle('hidden', !identity.isAuthenticated);

  const hAvatar = document.getElementById('header-avatar');
  const hName = document.getElementById('header-name');
  const hElo = document.getElementById('header-elo');
  if (hAvatar) {
    renderAvatarElement(hAvatar, {
      displayName: identity.displayName,
      avatarColor: identity.avatarColor,
      avatarImage: identity.avatarImage,
    });
  }
  if (hName) hName.textContent = identity.displayName;
  if (hElo) hElo.textContent = ratingText;

  const cAvatar = document.getElementById('card-avatar');
  const cName = document.getElementById('card-name');
  const cSub = document.getElementById('card-sub');
  const cSubtitle = document.getElementById('card-account-subtitle');
  const cNote = document.getElementById('home-card-note');
  const manageBtn = document.getElementById('btn-manage-profile');
  const guestActions = document.getElementById('home-card-guest-actions');
  const authActions = document.getElementById('home-card-auth-actions');

  if (cAvatar) {
    renderAvatarElement(cAvatar, {
      displayName: identity.displayName,
      avatarColor: identity.avatarColor,
      avatarImage: identity.avatarImage,
    });
  }
  if (cName) cName.textContent = identity.displayName;
  if (cSub) {
    cSub.textContent = identity.username
      ? `@${identity.username} · ${ratingText} Elo`
      : `${ratingText} Elo · ${prog.tier.name}`;
  }

  const tierEl = document.getElementById('home-rating-tier');
  const badgeEl = document.getElementById('home-rating-badge');
  const barEl = document.getElementById('home-rating-bar');
  const nextEl = document.getElementById('home-rating-next');
  if (tierEl) {
    tierEl.textContent = prog.tier.name;
    tierEl.style.color = prog.tier.color;
  }
  if (badgeEl) {
    badgeEl.textContent = shielded
      ? 'Escudo de iniciante'
      : provisional
        ? `Calibração ${identity.stats.games}/${PROVISIONAL_GAMES}`
        : prog.tier.name;
    badgeEl.className = `rating-pill${shielded ? ' is-shield' : provisional ? ' is-calibration' : ''}`;
  }
  if (barEl) {
    barEl.style.width = `${prog.pct}%`;
    barEl.style.background = prog.tier.color;
  }
  if (nextEl) {
    nextEl.textContent = prog.nextTier
      ? `${prog.pointsToNext} pts para ${prog.nextTier.name}`
      : 'Liga máxima alcançada';
  }
  if (cSubtitle) {
    cSubtitle.textContent = identity.isAuthenticated
      ? 'Sessão ativa neste navegador'
      : 'Entre ou crie uma conta local';
  }
  if (cNote) {
    cNote.textContent = identity.isAuthenticated
      ? 'Partidas contra o computador atualizam seu Elo e histórico automaticamente'
      : 'Salve seu Elo e suas partidas criando uma conta protegida neste navegador';
  }
  manageBtn?.classList.toggle('hidden', !identity.isAuthenticated);
  guestActions?.classList.toggle('hidden', identity.isAuthenticated);
  authActions?.classList.toggle('hidden', !identity.isAuthenticated);

  const wins = document.getElementById('home-wins');
  const draws = document.getElementById('home-draws');
  const losses = document.getElementById('home-losses');
  if (wins) wins.textContent = String(identity.stats.wins);
  if (draws) draws.textContent = String(identity.stats.draws);
  if (losses) losses.textContent = String(identity.stats.losses);
}

function renderPieceSelect(): void {
  const select = document.getElementById('launch-pieces') as HTMLSelectElement | null;
  if (!select) return;
  select.innerHTML = PIECE_THEMES.map(
    (p) => `<option value="${p.id}"${p.id === settings.pieceStyle ? ' selected' : ''}>${escapeHtml(p.name)}</option>`,
  ).join('');
}

function renderTimePresets(): void {
  const row = document.getElementById('launcher-time-row');
  if (!row) return;
  row.innerHTML = TIME_PRESETS.map(
    (p) =>
      `<button type="button" class="preset-btn${p.id === selectedTimePreset ? ' is-selected' : ''}" data-launch-time="${p.id}">${escapeHtml(p.shortLabel)}</button>`,
  ).join('');
}

function renderThemesStrip(): void {
  const grid = document.getElementById('home-themes-grid');
  if (!grid) return;
  grid.innerHTML = BOARD_THEMES.map(
    (t) => `
      <button type="button" class="home-theme-card${t.id === settings.boardTheme ? ' is-selected' : ''}" data-quick-theme="${t.id}">
        <span class="theme-swatch" aria-hidden="true">
          <span style="background:${t.light}"></span>
          <span style="background:${t.dark}"></span>
          <span style="background:${t.dark}"></span>
          <span style="background:${t.light}"></span>
        </span>
        <span class="home-theme-meta">
          <span class="home-theme-name">${escapeHtml(t.name)}</span>
          <span class="home-theme-desc">${escapeHtml(t.description)}</span>
        </span>
      </button>
    `,
  ).join('');
}

function updateLauncherSummary(): void {
  const summaryEl = document.getElementById('launcher-summary');
  const aiWrap = document.getElementById('launcher-ai-options');
  const diffSelect = document.getElementById('launch-difficulty') as HTMLSelectElement | null;
  const colorSelect = document.getElementById('launch-color') as HTMLSelectElement | null;

  if (aiWrap) {
    const isAi = selectedMode === 'ai';
    if (diffSelect) diffSelect.disabled = !isAi;
    if (colorSelect) colorSelect.disabled = !isAi;
    aiWrap.style.opacity = isAi ? '1' : '0.72';
  }

  const preset = TIME_PRESETS.find((p) => p.id === selectedTimePreset);
  const timeText = preset?.shortLabel ?? '10 min';

  if (!summaryEl) return;
  if (selectedMode === 'ai') {
    const diffId = (diffSelect?.value ?? 'intermediate') as DifficultyId;
    const diff = DIFFICULTIES[diffId] ?? DIFFICULTIES.intermediate;
    const colorText = colorSelect?.value === 'b' ? 'Pretas' : 'Brancas';
    summaryEl.textContent = `Computador (${diff.label}) · ${colorText} · ${timeText}`;
  } else if (selectedMode === 'pvp') {
    summaryEl.textContent = `2 jogadores local · ${timeText}`;
  } else {
    summaryEl.textContent = `Sala online · ${timeText}`;
  }
}

function applyAllTheme(): void {
  applyThemeToElement(document.documentElement, settings);
  renderThemesStrip();
  renderPieceSelect();
}

function buildGameUrl(): string {
  const url = new URL('./xadrez.html', window.location.href);
  url.searchParams.set('mode', selectedMode);
  url.searchParams.set('time', selectedTimePreset);
  if (selectedMode === 'ai') {
    const diff = (document.getElementById('launch-difficulty') as HTMLSelectElement | null)?.value ?? 'intermediate';
    const color = ((document.getElementById('launch-color') as HTMLSelectElement | null)?.value ?? 'w') as Color;
    url.searchParams.set('difficulty', diff);
    url.searchParams.set('color', color);
  }
  return url.toString();
}

const accountModal = new AccountModal({
  getGuestStore: () => profileStore,
  onAuthChange: () => renderProfiles(),
});

const themeStudio = new ThemeStudioModal({
  getSettings: () => settings,
  onApply: (next) => {
    settings = next;
    saveSettings(settings);
    selectedTimePreset = settings.timePreset === 'custom' ? selectedTimePreset : settings.timePreset;
    applyAllTheme();
    renderTimePresets();
    updateLauncherSummary();
  },
});

function bindEvents(): void {
  document.getElementById('btn-header-login')?.addEventListener('click', () => accountModal.open('login'));
  document.getElementById('btn-header-signup')?.addEventListener('click', () => accountModal.open('signup'));
  document.getElementById('btn-header-profile')?.addEventListener('click', () => accountModal.open());
  document.getElementById('btn-card-signup')?.addEventListener('click', () => accountModal.open('signup'));
  document.getElementById('btn-card-login')?.addEventListener('click', () => accountModal.open('login'));
  document.getElementById('btn-manage-profile')?.addEventListener('click', () => accountModal.open());
  document.getElementById('btn-card-logout')?.addEventListener('click', () => {
    logoutAccount();
    renderProfiles();
    showToast('Você saiu da sua conta', 'info');
  });
  document.getElementById('btn-hero-themes')?.addEventListener('click', () => themeStudio.open());
  document.getElementById('btn-open-theme-studio')?.addEventListener('click', () => themeStudio.open());

  document.querySelectorAll<HTMLButtonElement>('.mode-tab[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode as GameMode | undefined;
      if (!mode) return;
      selectedMode = mode;
      document.querySelectorAll<HTMLButtonElement>('.mode-tab[data-mode]').forEach((other) => {
        const active = other.dataset.mode === mode;
        other.classList.toggle('is-selected', active);
        other.setAttribute('aria-checked', String(active));
      });
      updateLauncherSummary();
    });
  });

  document.getElementById('launcher-time-row')?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('[data-launch-time]') : null;
    const preset = btn?.dataset.launchTime as TimePresetId | undefined;
    if (!preset) return;
    selectedTimePreset = preset;
    renderTimePresets();
    updateLauncherSummary();
  });

  document.getElementById('launch-difficulty')?.addEventListener('change', updateLauncherSummary);
  document.getElementById('launch-color')?.addEventListener('change', updateLauncherSummary);

  document.getElementById('launch-pieces')?.addEventListener('change', (e) => {
    const target = e.target as HTMLSelectElement;
    settings = { ...settings, pieceStyle: target.value as PieceStyleId };
    saveSettings(settings);
  });

  document.getElementById('home-themes-grid')?.addEventListener('click', (e) => {
    const btn = e.target instanceof Element ? e.target.closest<HTMLButtonElement>('[data-quick-theme]') : null;
    const themeId = btn?.dataset.quickTheme as UserSettings['boardTheme'] | undefined;
    if (!themeId) return;
    const meta = getThemeMeta(themeId);
    settings = {
      ...settings,
      boardTheme: themeId,
      useCustomSquares: false,
      customLightSquare: meta.light,
      customDarkSquare: meta.dark,
    };
    saveSettings(settings);
    applyAllTheme();
    showToast(`Tema ${meta.name} selecionado`, 'success');
  });

  document.getElementById('btn-start-match')?.addEventListener('click', () => {
    const preset = TIME_PRESETS.find((p) => p.id === selectedTimePreset);
    if (preset) {
      settings = {
        ...settings,
        timePreset: preset.id,
        timeMinutes: preset.minutes,
        timeIncrement: preset.increment,
      };
      saveSettings(settings);
    }
    window.location.href = buildGameUrl();
  });
}

applyIcons();
applyAllTheme();
renderProfiles();
renderTimePresets();
updateLauncherSummary();
bindEvents();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // ignore SW registration failures on unsupported hosts
    });
  });
}
