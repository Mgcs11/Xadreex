import type { Color, GameMode, GameOverState } from '../chess/types';
import { isSafeAvatarDataUrl } from './avatarImage';
import { applyEloResult, getCurrentProfile, type ProfileStats, type ProfileStore } from './profiles';
import { calculateRatingChange } from './rating';
import { readStorage, removeStorage, writeStorage } from './storage';

export type AvatarColorId = 'green' | 'emerald' | 'blue' | 'amber' | 'purple' | 'slate';
export type HashAlgo = 'pbkdf2-sha256' | 'sha256-iter';

export interface AvatarColorMeta {
  id: AvatarColorId;
  label: string;
  bg: string;
  fg: string;
}

export interface InitialSkillLevelMeta {
  id: 'novice' | 'beginner' | 'casual' | 'intermediate' | 'advanced';
  label: string;
  elo: number;
  description: string;
}

export interface AccountMatchRecord {
  id: string;
  date: string;
  mode: GameMode;
  opponentName: string;
  opponentElo: number;
  result: 'win' | 'draw' | 'loss';
  eloDelta: number;
  ratingNote?: string;
  plyCount: number;
  reason: string;
}

export interface StoredAccount {
  id: string;
  displayName: string;
  username: string;
  usernameLower: string;
  email: string;
  emailLower: string;
  avatarColor: AvatarColorId;
  avatarImage: string | null;
  elo: number;
  stats: ProfileStats;
  recentMatches: AccountMatchRecord[];
  saltHex: string;
  passwordHashHex: string;
  hashAlgo: HashAlgo;
  createdAt: string;
  lastLoginAt: string;
}

export type PublicAccount = Omit<StoredAccount, 'saltHex' | 'passwordHashHex' | 'hashAlgo'>;

export interface ActivePlayerIdentity {
  isAuthenticated: boolean;
  id: string;
  displayName: string;
  username: string | null;
  email: string | null;
  avatarColor: AvatarColorId;
  avatarImage: string | null;
  elo: number;
  stats: ProfileStats;
  recentMatches: AccountMatchRecord[];
  createdAt: string;
}

export interface RegisterInput {
  displayName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  avatarColor?: AvatarColorId;
  avatarImage?: string | null;
  initialElo?: number;
}

export type AuthResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; field?: string };

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3;
  label: string;
}

export const ACCOUNTS_STORAGE_KEY = 'xadreex-accounts-v1';
export const SESSION_STORAGE_KEY = 'xadreex-session-v1';

const PBKDF2_ITERATIONS = 100_000;
const SHA256_FALLBACK_ROUNDS = 2_000;
const MAX_RECENT_MATCHES = 20;

export const AVATAR_COLORS: readonly AvatarColorMeta[] = [
  { id: 'green', label: 'Verde', bg: '#4f7d25', fg: '#ffffff' },
  { id: 'emerald', label: 'Esmeralda', bg: '#1e7a5a', fg: '#ffffff' },
  { id: 'blue', label: 'Azul', bg: '#2f6b9a', fg: '#ffffff' },
  { id: 'amber', label: 'Âmbar', bg: '#a36812', fg: '#ffffff' },
  { id: 'purple', label: 'Roxo', bg: '#6c4fa1', fg: '#ffffff' },
  { id: 'slate', label: 'Grafite', bg: '#52504c', fg: '#f1f1ed' },
] as const;

export const INITIAL_SKILL_LEVELS: readonly InitialSkillLevelMeta[] = [
  { id: 'novice', label: 'Novo no xadrez', elo: 250, description: 'Escudo de iniciante ativo' },
  { id: 'beginner', label: 'Iniciante', elo: 400, description: 'Queda suavizada + calibração' },
  { id: 'casual', label: 'Casual', elo: 800, description: 'Rating padrão' },
  { id: 'intermediate', label: 'Intermediário', elo: 1200, description: 'Táticas e aberturas' },
  { id: 'advanced', label: 'Avançado', elo: 1500, description: 'Partidas competitivas' },
] as const;

const VALID_AVATAR_COLORS = new Set<string>(AVATAR_COLORS.map((c) => c.id));
const USERNAME_RE = /^[a-zA-Z0-9_.]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface SessionRecord {
  accountId: string;
  signedInAt: string;
}

// ==========================================================================
// Validation & Metadata Helpers
// ==========================================================================

export function getAvatarColorMeta(id: AvatarColorId): AvatarColorMeta {
  return AVATAR_COLORS.find((c) => c.id === id) ?? (AVATAR_COLORS[0] as AvatarColorMeta);
}

export function validateDisplayName(raw: string): string | null {
  const clean = raw.trim();
  if (clean.length < 2) return 'Informe um nome com pelo menos 2 caracteres.';
  if (clean.length > 24) return 'O nome pode ter no máximo 24 caracteres.';
  return null;
}

export function validateUsername(raw: string): string | null {
  const clean = raw.trim().replace(/^@+/, '');
  if (clean.length < 3) return 'O usuário precisa ter pelo menos 3 caracteres.';
  if (clean.length > 20) return 'O usuário pode ter no máximo 20 caracteres.';
  if (!USERNAME_RE.test(clean)) return 'Use apenas letras, números, ponto (.) ou sublinhado (_).';
  if (clean.startsWith('.') || clean.endsWith('.') || clean.includes('..')) {
    return 'O usuário não pode começar, terminar ou repetir ponto (.).';
  }
  return null;
}

export function validateEmail(raw: string): string | null {
  const clean = raw.trim();
  if (!clean) return 'Informe um endereço de e-mail.';
  if (clean.length > 120 || !EMAIL_RE.test(clean)) return 'Digite um e-mail válido.';
  return null;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (password.length < 6) return { score: 0, label: 'Muito curta' };

  let points = 0;
  if (password.length >= 8) points += 1;
  if (password.length >= 12) points += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points += 1;
  if (/\d/.test(password)) points += 1;
  if (/[^a-zA-Z0-9]/.test(password)) points += 1;

  if (points <= 1) return { score: 1, label: 'Fraca' };
  if (points <= 3) return { score: 2, label: 'Média' };
  return { score: 3, label: 'Forte' };
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === 'number' ? val : parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function generateId(prefix: string): string {
  const bytes = new Uint8Array(6);
  fillRandomBytes(bytes);
  return `${prefix}_${bytesToHex(bytes)}`;
}

function toPublicAccount(account: StoredAccount): PublicAccount {
  const { saltHex: _s, passwordHashHex: _h, hashAlgo: _a, ...pub } = account;
  void _s;
  void _h;
  void _a;
  return {
    ...pub,
    stats: { ...pub.stats },
    recentMatches: pub.recentMatches.map((m) => ({ ...m })),
  };
}

// ==========================================================================
// Cryptographic Password Hashing (Web Crypto PBKDF2-SHA256 + JS fallback)
// ==========================================================================

function fillRandomBytes(target: Uint8Array): void {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(target);
    return;
  }
  for (let i = 0; i < target.length; i++) {
    target[i] = Math.floor(Math.random() * 256);
  }
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  }
  return out;
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Pure-JS FIPS 180-4 SHA-256 fallback used ONLY if crypto.subtle is unavailable
 * (e.g. non-localhost HTTP access). Always tagged as 'sha256-iter'.
 */
const SHA_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function ror(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function sha256Bytes(input: Uint8Array): Uint8Array {
  const bitLen = input.length * 8;
  const padLen = ((input.length + 9 + 63) & ~63);
  const buf = new Uint8Array(padLen);
  buf.set(input);
  buf[input.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let offset = 0; offset < padLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const w15 = w[i - 15] ?? 0;
      const w2 = w[i - 2] ?? 0;
      const s0 = ror(w15, 7) ^ ror(w15, 18) ^ (w15 >>> 3);
      const s1 = ror(w2, 17) ^ ror(w2, 19) ^ (w2 >>> 10);
      w[i] = ((w[i - 16] ?? 0) + s0 + (w[i - 7] ?? 0) + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i++) {
      const s1 = ror(e, 6) ^ ror(e, 11) ^ ror(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + s1 + ch + (SHA_K[i] ?? 0) + (w[i] ?? 0)) >>> 0;
      const s0 = ror(a, 2) ^ ror(a, 13) ^ ror(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const digest = new Uint8Array(32);
  const dv = new DataView(digest.buffer);
  dv.setUint32(0, h0, false);
  dv.setUint32(4, h1, false);
  dv.setUint32(8, h2, false);
  dv.setUint32(12, h3, false);
  dv.setUint32(16, h4, false);
  dv.setUint32(20, h5, false);
  dv.setUint32(24, h6, false);
  dv.setUint32(28, h7, false);
  return digest;
}

function sha256IterFallback(password: string, saltHex: string): string {
  const enc = new TextEncoder();
  const base = enc.encode(`${saltHex}:${password}`);
  let hash = sha256Bytes(base);
  for (let i = 1; i < SHA256_FALLBACK_ROUNDS; i++) {
    const combined = new Uint8Array(hash.length + base.length);
    combined.set(hash, 0);
    combined.set(base, hash.length);
    hash = sha256Bytes(combined);
  }
  return bytesToHex(hash);
}

export async function hashPassword(
  password: string,
  saltHex: string,
  forceAlgo?: HashAlgo,
): Promise<{ hashHex: string; algo: HashAlgo }> {
  const canUseSubtle =
    forceAlgo !== 'sha256-iter' &&
    typeof globalThis.crypto?.subtle?.importKey === 'function' &&
    typeof globalThis.crypto?.subtle?.deriveBits === 'function';

  if (canUseSubtle) {
    const enc = new TextEncoder();
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const saltBytes = hexToBytes(saltHex);
    const saltBuffer = saltBytes.buffer.slice(
      saltBytes.byteOffset,
      saltBytes.byteOffset + saltBytes.byteLength,
    ) as ArrayBuffer;
    const derived = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: saltBuffer,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      256,
    );
    return { hashHex: bytesToHex(new Uint8Array(derived)), algo: 'pbkdf2-sha256' };
  }

  return { hashHex: sha256IterFallback(password, saltHex), algo: 'sha256-iter' };
}

export async function verifyPassword(password: string, account: StoredAccount): Promise<boolean> {
  try {
    const { hashHex } = await hashPassword(password, account.saltHex, account.hashAlgo);
    return constantTimeEqualHex(hashHex, account.passwordHashHex);
  } catch {
    return false;
  }
}

// ==========================================================================
// Vault & Session Storage
// ==========================================================================

function loadAccounts(): StoredAccount[] {
  const raw = readStorage(ACCOUNTS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is StoredAccount => Boolean(item && typeof item === 'object' && 'id' in item))
      .map((item) => {
        const avatarColor: AvatarColorId = VALID_AVATAR_COLORS.has(item.avatarColor)
          ? item.avatarColor
          : 'green';
        const avatarImage = isSafeAvatarDataUrl(item.avatarImage) ? item.avatarImage : null;
        const st = item.stats ?? { games: 0, wins: 0, losses: 0, draws: 0 };
        const username = String(item.username ?? '').trim();
        const email = String(item.email ?? '').trim();
        return {
          id: String(item.id),
          displayName: String(item.displayName ?? 'Jogador').trim().slice(0, 24) || 'Jogador',
          username,
          usernameLower: username.toLowerCase(),
          email,
          emailLower: email.toLowerCase(),
          avatarColor,
          avatarImage,
          elo: clampInt(item.elo, 100, 3000, 800),
          stats: {
            games: clampInt(st.games, 0, 999999, 0),
            wins: clampInt(st.wins, 0, 999999, 0),
            losses: clampInt(st.losses, 0, 999999, 0),
            draws: clampInt(st.draws, 0, 999999, 0),
          },
          recentMatches: Array.isArray(item.recentMatches) ? item.recentMatches.slice(0, MAX_RECENT_MATCHES) : [],
          saltHex: String(item.saltHex ?? ''),
          passwordHashHex: String(item.passwordHashHex ?? ''),
          hashAlgo: item.hashAlgo === 'sha256-iter' ? 'sha256-iter' : 'pbkdf2-sha256',
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
          lastLoginAt: typeof item.lastLoginAt === 'string' ? item.lastLoginAt : new Date().toISOString(),
        };
      });
  } catch {
    return [];
  }
}

function saveAccounts(accounts: StoredAccount[]): boolean {
  return writeStorage(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
}

function readSession(): SessionRecord | null {
  const raw = readStorage(SESSION_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SessionRecord>;
    if (typeof parsed.accountId === 'string' && parsed.accountId.trim()) {
      return {
        accountId: parsed.accountId,
        signedInAt: typeof parsed.signedInAt === 'string' ? parsed.signedInAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeSession(accountId: string): void {
  const session: SessionRecord = { accountId, signedInAt: new Date().toISOString() };
  writeStorage(SESSION_STORAGE_KEY, JSON.stringify(session));
}

// ==========================================================================
// Public API
// ==========================================================================

export function getAccountCount(): number {
  return loadAccounts().length;
}

export function getCurrentAccount(): PublicAccount | null {
  const session = readSession();
  if (!session) return null;
  const account = loadAccounts().find((a) => a.id === session.accountId);
  return account ? toPublicAccount(account) : null;
}

export function getActivePlayerIdentity(guestStore: ProfileStore): ActivePlayerIdentity {
  const account = getCurrentAccount();
  if (account) {
    return {
      isAuthenticated: true,
      id: account.id,
      displayName: account.displayName,
      username: account.username,
      email: account.email,
      avatarColor: account.avatarColor,
      avatarImage: account.avatarImage,
      elo: account.elo,
      stats: { ...account.stats },
      recentMatches: account.recentMatches.map((m) => ({ ...m })),
      createdAt: account.createdAt,
    };
  }
  const guest = getCurrentProfile(guestStore);
  return {
    isAuthenticated: false,
    id: guest.id,
    displayName: guest.name,
    username: null,
    email: null,
    avatarColor: 'slate',
    avatarImage: null,
    elo: guest.elo,
    stats: { ...guest.stats },
    recentMatches: [],
    createdAt: guest.createdAt,
  };
}

export async function registerAccount(
  input: RegisterInput,
  guestStatsToImport?: { elo: number; stats: ProfileStats },
): Promise<AuthResult<PublicAccount>> {
  const nameErr = validateDisplayName(input.displayName);
  if (nameErr) return { ok: false, error: nameErr, field: 'displayName' };

  const cleanUsername = input.username.trim().replace(/^@+/, '');
  const userErr = validateUsername(cleanUsername);
  if (userErr) return { ok: false, error: userErr, field: 'username' };

  const cleanEmail = input.email.trim();
  const emailErr = validateEmail(cleanEmail);
  if (emailErr) return { ok: false, error: emailErr, field: 'email' };

  if (input.password.length < 6) {
    return { ok: false, error: 'A senha precisa ter pelo menos 6 caracteres.', field: 'password' };
  }
  if (input.password !== input.confirmPassword) {
    return { ok: false, error: 'As senhas não coincidem.', field: 'confirmPassword' };
  }

  const accounts = loadAccounts();
  const usernameLower = cleanUsername.toLowerCase();
  const emailLower = cleanEmail.toLowerCase();

  if (accounts.some((a) => a.usernameLower === usernameLower)) {
    return { ok: false, error: 'Este nome de usuário já está em uso neste navegador.', field: 'username' };
  }
  if (accounts.some((a) => a.emailLower === emailLower)) {
    return { ok: false, error: 'Este e-mail já possui uma conta neste navegador.', field: 'email' };
  }

  const saltBytes = new Uint8Array(16);
  fillRandomBytes(saltBytes);
  const saltHex = bytesToHex(saltBytes);
  const { hashHex, algo } = await hashPassword(input.password, saltHex);

  const now = new Date().toISOString();
  const avatarColor: AvatarColorId =
    input.avatarColor && VALID_AVATAR_COLORS.has(input.avatarColor) ? input.avatarColor : 'green';
  const avatarImage = isSafeAvatarDataUrl(input.avatarImage) ? input.avatarImage : null;
  const baseElo = clampInt(
    guestStatsToImport ? guestStatsToImport.elo : (input.initialElo ?? 800),
    100,
    3000,
    800,
  );
  const baseStats: ProfileStats = guestStatsToImport
    ? {
        games: clampInt(guestStatsToImport.stats.games, 0, 999999, 0),
        wins: clampInt(guestStatsToImport.stats.wins, 0, 999999, 0),
        losses: clampInt(guestStatsToImport.stats.losses, 0, 999999, 0),
        draws: clampInt(guestStatsToImport.stats.draws, 0, 999999, 0),
      }
    : { games: 0, wins: 0, losses: 0, draws: 0 };

  const account: StoredAccount = {
    id: generateId('acc'),
    displayName: input.displayName.trim().slice(0, 24),
    username: cleanUsername,
    usernameLower,
    email: cleanEmail,
    emailLower,
    avatarColor,
    avatarImage,
    elo: baseElo,
    stats: baseStats,
    recentMatches: [],
    saltHex,
    passwordHashHex: hashHex,
    hashAlgo: algo,
    createdAt: now,
    lastLoginAt: now,
  };

  accounts.push(account);
  if (!saveAccounts(accounts)) {
    return { ok: false, error: 'Não foi possível salvar a conta neste navegador.' };
  }
  writeSession(account.id);
  return { ok: true, data: toPublicAccount(account) };
}

export async function loginAccount(
  identifier: string,
  password: string,
): Promise<AuthResult<PublicAccount>> {
  const cleanId = identifier.trim().replace(/^@+/, '').toLowerCase();
  if (!cleanId) {
    return { ok: false, error: 'Informe seu e-mail ou nome de usuário.', field: 'identifier' };
  }
  if (!password) {
    return { ok: false, error: 'Digite sua senha.', field: 'password' };
  }

  const accounts = loadAccounts();
  const account = accounts.find((a) => a.emailLower === cleanId || a.usernameLower === cleanId);
  if (!account) {
    return { ok: false, error: 'E-mail/usuário ou senha incorretos.' };
  }

  const valid = await verifyPassword(password, account);
  if (!valid) {
    return { ok: false, error: 'E-mail/usuário ou senha incorretos.' };
  }

  account.lastLoginAt = new Date().toISOString();
  saveAccounts(accounts);
  writeSession(account.id);
  return { ok: true, data: toPublicAccount(account) };
}

export function logoutAccount(): void {
  removeStorage(SESSION_STORAGE_KEY);
}

export function updateCurrentAccount(updates: {
  displayName?: string;
  avatarColor?: AvatarColorId;
  avatarImage?: string | null;
}): AuthResult<PublicAccount> {
  const session = readSession();
  if (!session) return { ok: false, error: 'Nenhuma conta conectada.' };

  const accounts = loadAccounts();
  const account = accounts.find((a) => a.id === session.accountId);
  if (!account) return { ok: false, error: 'Conta não encontrada.' };

  if (updates.displayName !== undefined) {
    const err = validateDisplayName(updates.displayName);
    if (err) return { ok: false, error: err, field: 'displayName' };
    account.displayName = updates.displayName.trim().slice(0, 24);
  }
  if (updates.avatarColor !== undefined && VALID_AVATAR_COLORS.has(updates.avatarColor)) {
    account.avatarColor = updates.avatarColor;
  }
  if (updates.avatarImage !== undefined) {
    if (updates.avatarImage === null) {
      account.avatarImage = null;
    } else if (isSafeAvatarDataUrl(updates.avatarImage)) {
      account.avatarImage = updates.avatarImage;
    } else {
      return { ok: false, error: 'Imagem de perfil inválida.', field: 'avatarImage' };
    }
  }

  if (!saveAccounts(accounts)) {
    return { ok: false, error: 'Não foi possível salvar as alterações.' };
  }
  return { ok: true, data: toPublicAccount(account) };
}

export async function changeAccountPassword(
  currentPassword: string,
  newPassword: string,
  confirmNewPassword?: string,
): Promise<AuthResult<true>> {
  const session = readSession();
  if (!session) return { ok: false, error: 'Nenhuma conta conectada.' };

  const accounts = loadAccounts();
  const account = accounts.find((a) => a.id === session.accountId);
  if (!account) return { ok: false, error: 'Conta não encontrada.' };

  const valid = await verifyPassword(currentPassword, account);
  if (!valid) {
    return { ok: false, error: 'Senha atual incorreta.', field: 'currentPassword' };
  }
  if (newPassword.length < 6) {
    return { ok: false, error: 'A nova senha precisa ter pelo menos 6 caracteres.', field: 'newPassword' };
  }
  if (confirmNewPassword !== undefined && newPassword !== confirmNewPassword) {
    return { ok: false, error: 'A confirmação da nova senha não coincide.', field: 'confirmNewPassword' };
  }

  const saltBytes = new Uint8Array(16);
  fillRandomBytes(saltBytes);
  const saltHex = bytesToHex(saltBytes);
  const { hashHex, algo } = await hashPassword(newPassword, saltHex);

  account.saltHex = saltHex;
  account.passwordHashHex = hashHex;
  account.hashAlgo = algo;

  if (!saveAccounts(accounts)) {
    return { ok: false, error: 'Não foi possível atualizar a senha.' };
  }
  return { ok: true, data: true };
}

export async function deleteCurrentAccount(password: string): Promise<AuthResult<true>> {
  const session = readSession();
  if (!session) return { ok: false, error: 'Nenhuma conta conectada.' };

  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.id === session.accountId);
  if (idx === -1) return { ok: false, error: 'Conta não encontrada.' };

  const account = accounts[idx] as StoredAccount;
  const valid = await verifyPassword(password, account);
  if (!valid) {
    return { ok: false, error: 'Senha incorreta. A conta não foi excluída.', field: 'deletePassword' };
  }

  accounts.splice(idx, 1);
  saveAccounts(accounts);
  removeStorage(SESSION_STORAGE_KEY);
  return { ok: true, data: true };
}

export function recordActivePlayerResultDetailed(
  guestStore: ProfileStore,
  params: {
    over: GameOverState;
    playerColor: Color;
    opponentName: string;
    opponentElo: number;
    mode: GameMode;
    plyCount: number;
  },
): { delta: number; note: string; nextElo: number } {
  const session = readSession();
  if (!session) {
    if (params.mode !== 'ai') {
      return { delta: 0, note: '', nextElo: getCurrentProfile(guestStore).elo };
    }
    const guestBefore = getCurrentProfile(guestStore);
    const gamesBefore = guestBefore.stats.games;
    const eloBefore = guestBefore.elo;
    const score: 0 | 0.5 | 1 = params.over.winner
      ? params.over.winner === params.playerColor
        ? 1
        : 0
      : 0.5;
    const preview = calculateRatingChange({
      currentElo: eloBefore,
      opponentElo: params.opponentElo,
      gamesPlayed: gamesBefore,
      score,
    });
    const delta = applyEloResult(guestStore, params.over, params.playerColor, params.opponentElo, params.plyCount);
    return { delta, note: params.plyCount >= 2 ? preview.note : '', nextElo: getCurrentProfile(guestStore).elo };
  }

  if (params.plyCount < 2) {
    const cur = getCurrentAccount();
    return { delta: 0, note: '', nextElo: cur?.elo ?? 800 };
  }

  const accounts = loadAccounts();
  const account = accounts.find((a) => a.id === session.accountId);
  if (!account) return { delta: 0, note: '', nextElo: 800 };

  let result: 'win' | 'draw' | 'loss' = 'draw';
  let score: 0 | 0.5 | 1 = 0.5;
  if (params.over.winner) {
    if (params.over.winner === params.playerColor) {
      result = 'win';
      score = 1;
    } else {
      result = 'loss';
      score = 0;
    }
  }

  let eloDelta = 0;
  let ratingNote = '';
  if (params.mode === 'ai') {
    const change = calculateRatingChange({
      currentElo: account.elo,
      opponentElo: params.opponentElo,
      gamesPlayed: account.stats.games,
      score,
    });
    eloDelta = change.delta;
    ratingNote = change.note;
    account.elo = change.nextElo;
  }

  account.stats.games += 1;
  if (result === 'win') account.stats.wins += 1;
  else if (result === 'loss') account.stats.losses += 1;
  else account.stats.draws += 1;

  const matchRecord: AccountMatchRecord = {
    id: generateId('m'),
    date: new Date().toISOString(),
    mode: params.mode,
    opponentName: params.opponentName.slice(0, 32),
    opponentElo: params.opponentElo,
    result,
    eloDelta,
    ...(ratingNote ? { ratingNote } : {}),
    plyCount: params.plyCount,
    reason: params.over.reason,
  };

  account.recentMatches = [matchRecord, ...account.recentMatches].slice(0, MAX_RECENT_MATCHES);
  saveAccounts(accounts);
  return { delta: eloDelta, note: ratingNote, nextElo: account.elo };
}

export function recordActivePlayerResult(
  guestStore: ProfileStore,
  params: {
    over: GameOverState;
    playerColor: Color;
    opponentName: string;
    opponentElo: number;
    mode: GameMode;
    plyCount: number;
  },
): number {
  return recordActivePlayerResultDetailed(guestStore, params).delta;
}
