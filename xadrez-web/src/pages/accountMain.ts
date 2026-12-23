import '../styles/tokens.css';
import '../styles/base.css';
import '../styles/account.css';

import { icons } from '../assets/icons';
import { getActivePlayerIdentity } from '../services/auth';
import { renderAvatarElement } from '../services/avatarImage';
import { loadProfileStore } from '../services/profiles';
import { formatRatingDisplay } from '../services/rating';
import { applyThemeToElement, loadSettings } from '../services/settings';
import { AccountView, type AuthTabId } from '../ui/accountView';

const settings = loadSettings();
const guestStore = loadProfileStore();
applyThemeToElement(document.documentElement, settings);

function applyIcons(): void {
  const brand = document.getElementById('brand-mark');
  if (brand) brand.innerHTML = icons.brand;
  document.getElementById('nav-home')?.insertAdjacentHTML('afterbegin', icons.home());
  document.getElementById('nav-play')?.insertAdjacentHTML('afterbegin', icons.board());
  document.getElementById('nav-account')?.insertAdjacentHTML('afterbegin', icons.user());
  const b1 = document.getElementById('benefit-icon-1');
  const b2 = document.getElementById('benefit-icon-2');
  const b3 = document.getElementById('benefit-icon-3');
  if (b1) b1.innerHTML = icons.trophy();
  if (b2) b2.innerHTML = icons.shield();
  if (b3) b3.innerHTML = icons.lock();
}

function renderHeader(): void {
  const identity = getActivePlayerIdentity(guestStore);
  const guestBox = document.getElementById('header-auth-guest');
  const chip = document.getElementById('btn-header-profile');
  const avatar = document.getElementById('header-avatar');
  const name = document.getElementById('header-name');
  const elo = document.getElementById('header-elo');

  guestBox?.classList.toggle('hidden', identity.isAuthenticated);
  chip?.classList.toggle('hidden', !identity.isAuthenticated);

  if (identity.isAuthenticated && avatar && name && elo) {
    renderAvatarElement(avatar, {
      displayName: identity.displayName,
      avatarColor: identity.avatarColor,
      avatarImage: identity.avatarImage,
    });
    name.textContent = identity.displayName;
    elo.textContent = formatRatingDisplay(identity.elo, identity.stats.games);
  }
}

const params = new URLSearchParams(window.location.search);
const initialTab: AuthTabId = params.get('tab') === 'login' ? 'login' : 'signup';

const root = document.getElementById('account-page-root') as HTMLElement;
const view = new AccountView(root, {
  getGuestStore: () => guestStore,
  initialTab,
  isModal: false,
  onAuthChange: () => {
    renderHeader();
  },
});

document.getElementById('btn-header-login')?.addEventListener('click', () => {
  view.setAuthTab('login');
  root.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

document.getElementById('btn-header-signup')?.addEventListener('click', () => {
  view.setAuthTab('signup');
  root.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

document.getElementById('btn-header-profile')?.addEventListener('click', () => {
  view.refresh();
  root.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

applyIcons();
renderHeader();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // ignore SW registration errors
    });
  });
}
