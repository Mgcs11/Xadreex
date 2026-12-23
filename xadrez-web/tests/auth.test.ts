import { beforeEach, describe, expect, it } from 'vitest';
import {
  ACCOUNTS_STORAGE_KEY,
  changeAccountPassword,
  deleteCurrentAccount,
  evaluatePasswordStrength,
  getAccountCount,
  getActivePlayerIdentity,
  getCurrentAccount,
  hashPassword,
  loginAccount,
  logoutAccount,
  recordActivePlayerResult,
  recordActivePlayerResultDetailed,
  registerAccount,
  SESSION_STORAGE_KEY,
  updateCurrentAccount,
  type StoredAccount,
} from '../src/services/auth';
import { isSafeAvatarDataUrl } from '../src/services/avatarImage';
import { loadProfileStore } from '../src/services/profiles';

describe('Sistema de contas local com hash criptográfico', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('cria conta válida, salva senha como hash seguro (nunca texto puro) e inicia sessão', async () => {
    const res = await registerAccount({
      displayName: 'Magnus Silva',
      username: 'Magnus_BR',
      email: 'Magnus@Xadreex.Local',
      password: 'Password123!',
      confirmPassword: 'Password123!',
      avatarColor: 'emerald',
      initialElo: 1200,
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.data.displayName).toBe('Magnus Silva');
    expect(res.data.username).toBe('Magnus_BR');
    expect(res.data.email).toBe('Magnus@Xadreex.Local');
    expect(res.data.avatarColor).toBe('emerald');
    expect(res.data.elo).toBe(1200);
    expect(getAccountCount()).toBe(1);
    expect(getCurrentAccount()?.id).toBe(res.data.id);
    expect(window.localStorage.getItem(SESSION_STORAGE_KEY)).not.toBeNull();

    // Confirma que a senha em texto puro nunca foi persistida
    const rawVault = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY) ?? '';
    expect(rawVault).not.toContain('Password123!');
    const stored = JSON.parse(rawVault) as StoredAccount[];
    expect(stored[0]?.passwordHashHex.length).toBe(64);
    expect(stored[0]?.saltHex.length).toBe(32);
    expect(['pbkdf2-sha256', 'sha256-iter']).toContain(stored[0]?.hashAlgo);

    // Fallback pure-JS SHA-256 determinístico
    const fb1 = await hashPassword('segredo123', '00112233445566778899aabbccddeeff', 'sha256-iter');
    const fb2 = await hashPassword('segredo123', '00112233445566778899aabbccddeeff', 'sha256-iter');
    expect(fb1.algo).toBe('sha256-iter');
    expect(fb1.hashHex).toBe(fb2.hashHex);
    expect(fb1.hashHex).not.toBe('segredo123');
  });

  it('rejeita dados inválidos e duplicados (case-insensitive)', async () => {
    const shortName = await registerAccount({
      displayName: 'A',
      username: 'valid_user',
      email: 'a@b.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(shortName.ok).toBe(false);

    const badUser = await registerAccount({
      displayName: 'Ana Paula',
      username: 'ana..paula',
      email: 'a@b.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(badUser.ok).toBe(false);

    const badEmail = await registerAccount({
      displayName: 'Ana Paula',
      username: 'ana_paula',
      email: 'nao-e-email',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(badEmail.ok).toBe(false);

    const mismatch = await registerAccount({
      displayName: 'Ana Paula',
      username: 'ana_paula',
      email: 'ana@exemplo.com',
      password: 'password123',
      confirmPassword: 'password456',
    });
    expect(mismatch.ok).toBe(false);

    const shortPw = await registerAccount({
      displayName: 'Ana Paula',
      username: 'ana_paula',
      email: 'ana@exemplo.com',
      password: '123',
      confirmPassword: '123',
    });
    expect(shortPw.ok).toBe(false);

    expect(evaluatePasswordStrength('123').score).toBe(0);
    expect(evaluatePasswordStrength('abcdef').score).toBe(1);
    expect(evaluatePasswordStrength('Abcdef12').score).toBe(2);
    expect(evaluatePasswordStrength('Xadreex#2026!').score).toBe(3);

    const first = await registerAccount({
      displayName: 'Ana Paula',
      username: 'ana_paula',
      email: 'ana@exemplo.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(first.ok).toBe(true);

    const dupUser = await registerAccount({
      displayName: 'Outra Ana',
      username: 'ANA_PAULA',
      email: 'outra@exemplo.com',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(dupUser.ok).toBe(false);

    const dupEmail = await registerAccount({
      displayName: 'Outra Ana',
      username: 'outra_ana',
      email: 'ANA@EXEMPLO.COM',
      password: 'password123',
      confirmPassword: 'password123',
    });
    expect(dupEmail.ok).toBe(false);
  });

  it('permite sair e entrar por e-mail ou @usuário, rejeitando senha incorreta', async () => {
    const reg = await registerAccount({
      displayName: 'Carlos Torre',
      username: 'carlos_t',
      email: 'carlos@xadreex.local',
      password: 'xadrezSeguro9',
      confirmPassword: 'xadrezSeguro9',
    });
    expect(reg.ok).toBe(true);

    logoutAccount();
    expect(getCurrentAccount()).toBeNull();
    expect(getAccountCount()).toBe(1);

    const wrong = await loginAccount('@carlos_t', 'senhaErrada');
    expect(wrong.ok).toBe(false);

    const byUser = await loginAccount('@CARLOS_T', 'xadrezSeguro9');
    expect(byUser.ok).toBe(true);
    expect(getCurrentAccount()?.username).toBe('carlos_t');

    logoutAccount();
    const byEmail = await loginAccount('CARLOS@XADREEX.LOCAL', 'xadrezSeguro9');
    expect(byEmail.ok).toBe(true);
    expect(getCurrentAccount()?.email).toBe('carlos@xadreex.local');
  });

  it('atualiza perfil, troca senha e exclui conta exigindo senha válida', async () => {
    await registerAccount({
      displayName: 'Julia Bispo',
      username: 'julia_b',
      email: 'julia@xadreex.local',
      password: 'oldPassword1',
      confirmPassword: 'oldPassword1',
    });

    const edited = updateCurrentAccount({ displayName: 'Julia GM', avatarColor: 'purple' });
    expect(edited.ok).toBe(true);
    if (edited.ok) {
      expect(edited.data.displayName).toBe('Julia GM');
      expect(edited.data.avatarColor).toBe('purple');
    }

    const badChange = await changeAccountPassword('wrongOld', 'newPassword2', 'newPassword2');
    expect(badChange.ok).toBe(false);

    const okChange = await changeAccountPassword('oldPassword1', 'newPassword2', 'newPassword2');
    expect(okChange.ok).toBe(true);

    logoutAccount();
    expect((await loginAccount('julia_b', 'oldPassword1')).ok).toBe(false);
    expect((await loginAccount('julia_b', 'newPassword2')).ok).toBe(true);

    expect((await deleteCurrentAccount('wrongPw')).ok).toBe(false);
    expect(getAccountCount()).toBe(1);

    expect((await deleteCurrentAccount('newPassword2')).ok).toBe(true);
    expect(getAccountCount()).toBe(0);
    expect(getCurrentAccount()).toBeNull();
  });

  it('importa estatísticas de convidado e registra partidas na conta ativa', async () => {
    const guestStore = loadProfileStore();
    const guestIdentity = getActivePlayerIdentity(guestStore);
    expect(guestIdentity.isAuthenticated).toBe(false);

    await registerAccount(
      {
        displayName: 'Lucas Peão',
        username: 'lucas_p',
        email: 'lucas@xadreex.local',
        password: 'strongPassword1',
        confirmPassword: 'strongPassword1',
        initialElo: 1200,
      },
      {
        elo: 910,
        stats: { games: 3, wins: 2, losses: 1, draws: 0 },
      },
    );

    const afterReg = getCurrentAccount();
    expect(afterReg?.elo).toBe(910);
    expect(afterReg?.stats.wins).toBe(2);

    const delta = recordActivePlayerResult(guestStore, {
      over: { type: 'checkmate', winner: 'w', reason: 'Xeque-mate' },
      playerColor: 'w',
      opponentName: 'Computador (1200)',
      opponentElo: 1200,
      mode: 'ai',
      plyCount: 24,
    });
    expect(delta).toBeGreaterThan(0);

    const updated = getCurrentAccount();
    expect(updated?.elo).toBe(910 + delta);
    expect(updated?.stats.games).toBe(4);
    expect(updated?.stats.wins).toBe(3);
    expect(updated?.recentMatches).toHaveLength(1);
    expect(updated?.recentMatches[0]?.opponentName).toBe('Computador (1200)');
    expect(updated?.recentMatches[0]?.eloDelta).toBe(delta);
  });

  it('persiste, atualiza e remove foto de perfil personalizada e rejeita URLs inválidas/XSS', async () => {
    const validPng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    expect(isSafeAvatarDataUrl(validPng)).toBe(true);
    expect(isSafeAvatarDataUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeAvatarDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);

    const reg = await registerAccount({
      displayName: 'Sofia Dama',
      username: 'sofia_d',
      email: 'sofia@xadreex.local',
      password: 'strongPassword1',
      confirmPassword: 'strongPassword1',
      avatarImage: validPng,
      initialElo: 400,
    });
    expect(reg.ok).toBe(true);
    if (!reg.ok) return;
    expect(reg.data.avatarImage).toBe(validPng);

    // Rejects malicious avatar update
    const bad = updateCurrentAccount({ avatarImage: 'javascript:alert(1)' });
    expect(bad.ok).toBe(false);
    expect(getCurrentAccount()?.avatarImage).toBe(validPng);

    // Removes avatar cleanly
    const removed = updateCurrentAccount({ avatarImage: null });
    expect(removed.ok).toBe(true);
    expect(getCurrentAccount()?.avatarImage).toBeNull();

    // Records Beginner Shield loss note
    const guestStore = loadProfileStore();
    const lossRes = recordActivePlayerResultDetailed(guestStore, {
      over: { type: 'checkmate', winner: 'b', reason: 'Xeque-mate' },
      playerColor: 'w',
      opponentName: 'Computador (800)',
      opponentElo: 800,
      mode: 'ai',
      plyCount: 16,
    });
    expect(lossRes.note).toBe('Escudo de iniciante');
    expect(lossRes.delta).toBeGreaterThanOrEqual(-6);
    expect(getCurrentAccount()?.recentMatches[0]?.ratingNote).toBe('Escudo de iniciante');
  });
});
