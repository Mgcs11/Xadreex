import type { Color, GameOverState } from '../chess/types';
import { readStorage, writeStorage } from './storage';

export interface ProfileStats {
  games: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface PlayerProfile {
  id: string;
  name: string;
  elo: number;
  stats: ProfileStats;
  createdAt: string;
}

export interface ProfileStore {
  currentProfileId: string;
  profiles: PlayerProfile[];
}

export const PROFILES_STORAGE_KEY = 'xadrex-profiles-v1';
const LEGACY_ELO_KEY = 'xadrez-pro-player-elo';
const DEFAULT_ELO = 800;

function generateId(): string {
  return `p_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

function emptyStats(): ProfileStats {
  return { games: 0, wins: 0, losses: 0, draws: 0 };
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = typeof val === 'number' ? val : parseInt(String(val ?? ''), 10);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function normalizeProfile(raw: unknown): PlayerProfile {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const name = String(p.name ?? 'Jogador').trim().slice(0, 20) || 'Jogador';
  const elo = clampInt(p.elo, 100, 3000, DEFAULT_ELO);
  const st = (p.stats && typeof p.stats === 'object' ? p.stats : {}) as Record<string, unknown>;
  return {
    id: typeof p.id === 'string' && p.id.trim() ? p.id : generateId(),
    name,
    elo,
    stats: {
      games: clampInt(st.games, 0, 999999, 0),
      wins: clampInt(st.wins, 0, 999999, 0),
      losses: clampInt(st.losses, 0, 999999, 0),
      draws: clampInt(st.draws, 0, 999999, 0),
    },
    createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date().toISOString(),
  };
}

export function loadProfileStore(): ProfileStore {
  const raw = readStorage(PROFILES_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as { currentProfileId?: unknown; profiles?: unknown };
      const profiles = Array.isArray(parsed.profiles)
        ? parsed.profiles.map((entry) => normalizeProfile(entry))
        : [];
      if (profiles.length > 0) {
        const first = profiles[0] as PlayerProfile;
        const currentProfileId =
          typeof parsed.currentProfileId === 'string' &&
          profiles.some((p) => p.id === parsed.currentProfileId)
            ? parsed.currentProfileId
            : first.id;
        return { currentProfileId, profiles };
      }
    } catch {
      // fall through to default store
    }
  }

  let legacyElo = DEFAULT_ELO;
  const legacyRaw = readStorage(LEGACY_ELO_KEY);
  if (legacyRaw) {
    legacyElo = clampInt(legacyRaw, 100, 3000, DEFAULT_ELO);
  }

  const starter = normalizeProfile({ id: generateId(), name: 'Jogador', elo: legacyElo, stats: emptyStats() });
  const store: ProfileStore = { currentProfileId: starter.id, profiles: [starter] };
  saveProfileStore(store);
  return store;
}

export function saveProfileStore(store: ProfileStore): boolean {
  return writeStorage(PROFILES_STORAGE_KEY, JSON.stringify(store));
}

export function getCurrentProfile(store: ProfileStore): PlayerProfile {
  const found = store.profiles.find((p) => p.id === store.currentProfileId);
  if (found) return found;
  const fallback = store.profiles[0] ?? normalizeProfile({ name: 'Jogador', elo: DEFAULT_ELO });
  if (store.profiles.length === 0) {
    store.profiles.push(fallback);
  }
  store.currentProfileId = fallback.id;
  saveProfileStore(store);
  return fallback;
}

export function switchProfile(store: ProfileStore, profileId: string): ProfileStore {
  if (!store.profiles.some((p) => p.id === profileId)) return store;
  store.currentProfileId = profileId;
  saveProfileStore(store);
  return store;
}

export function createProfile(store: ProfileStore, rawName: string): PlayerProfile | null {
  const clean = rawName.trim().slice(0, 20);
  if (!clean) return null;
  const profile = normalizeProfile({
    id: generateId(),
    name: clean,
    elo: DEFAULT_ELO,
    stats: emptyStats(),
  });
  store.profiles.push(profile);
  store.currentProfileId = profile.id;
  saveProfileStore(store);
  return profile;
}

export function deleteProfile(store: ProfileStore, profileId: string): { ok: boolean; reason?: string } {
  if (store.profiles.length <= 1) {
    return { ok: false, reason: 'Mantenha pelo menos um perfil neste dispositivo.' };
  }
  const idx = store.profiles.findIndex((p) => p.id === profileId);
  if (idx === -1) return { ok: false, reason: 'Perfil não encontrado.' };
  store.profiles.splice(idx, 1);
  if (store.currentProfileId === profileId) {
    const next = store.profiles[0] as PlayerProfile;
    store.currentProfileId = next.id;
  }
  saveProfileStore(store);
  return { ok: true };
}

export function avatarInitial(name: string): string {
  const clean = name.trim();
  return (clean ? clean[0] : 'J')?.toUpperCase() ?? 'J';
}

export function describeElo(elo: number): string {
  if (elo < 600) return 'Iniciante';
  if (elo < 900) return 'Casual';
  if (elo < 1200) return 'Intermediário';
  if (elo < 1500) return 'Avançado';
  if (elo < 1800) return 'Forte';
  if (elo < 2100) return 'Expert';
  return 'Mestre';
}

function kFactor(elo: number): number {
  if (elo < 1000) return 32;
  if (elo < 1600) return 24;
  return 16;
}

export function applyEloResult(
  store: ProfileStore,
  over: GameOverState,
  playerColor: Color,
  opponentElo: number,
  plyCount: number,
): number {
  if (plyCount < 2) return 0;
  const profile = getCurrentProfile(store);

  let score: number;
  if (over.winner) {
    score = over.winner === playerColor ? 1 : 0;
  } else {
    score = 0.5;
  }

  const expected = 1 / (1 + Math.pow(10, (opponentElo - profile.elo) / 400));
  const rawDelta = Math.round(kFactor(profile.elo) * (score - expected));
  const nextElo = Math.max(100, Math.min(3000, profile.elo + rawDelta));
  const actualDelta = nextElo - profile.elo;

  profile.elo = nextElo;
  profile.stats.games += 1;
  if (score === 1) profile.stats.wins += 1;
  else if (score === 0) profile.stats.losses += 1;
  else profile.stats.draws += 1;

  saveProfileStore(store);
  return actualDelta;
}
