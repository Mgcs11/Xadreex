import type { PieceStyleId } from '../assets/pieces';
import { readStorage, writeStorage } from './storage';

export type BoardThemeId =
  | 'classic'
  | 'wood'
  | 'green'
  | 'blue'
  | 'purple'
  | 'minimal-gray'
  | 'dark'
  | 'neon';

export type BoardSizeId = 'small' | 'medium' | 'large';

export type TimePresetId =
  | 'unlimited'
  | '1+0'
  | '3+0'
  | '5+0'
  | '10+0'
  | '15+0'
  | '30+0'
  | 'custom';

export interface BoardThemeMeta {
  id: BoardThemeId;
  name: string;
  description: string;
  light: string;
  dark: string;
}

export interface PieceThemeMeta {
  id: PieceStyleId;
  name: string;
}

export interface TimePresetMeta {
  id: Exclude<TimePresetId, 'custom'>;
  label: string;
  shortLabel: string;
  minutes: number;
  increment: number;
  enabled: boolean;
}

export interface UserSettings {
  boardTheme: BoardThemeId;
  pieceStyle: PieceStyleId;
  useCustomSquares: boolean;
  customLightSquare: string;
  customDarkSquare: string;
  boardSize: BoardSizeId;
  showLegalMoves: boolean;
  highlightLastMove: boolean;
  showCoords: boolean;
  animations: boolean;
  sounds: boolean;
  timePreset: TimePresetId;
  timeMinutes: number;
  timeIncrement: number;
}

export const BOARD_THEMES: readonly BoardThemeMeta[] = [
  { id: 'classic', name: 'Clássico', description: 'Creme e nogueira', light: '#f0e3c8', dark: '#9c7a54' },
  { id: 'wood', name: 'Madeira', description: 'Mogno artesanal', light: '#ebd1ab', dark: '#9f603a' },
  { id: 'green', name: 'Verde tradicional', description: 'Estilo torneio', light: '#eeeed2', dark: '#769656' },
  { id: 'blue', name: 'Azul', description: 'Ardósia fria', light: '#e3ebf0', dark: '#5f829c' },
  { id: 'purple', name: 'Roxo', description: 'Lavanda e ametista', light: '#ece7f2', dark: '#7a609c' },
  { id: 'minimal-gray', name: 'Cinza minimalista', description: 'Neutro e limpo', light: '#e6e6e4', dark: '#85878a' },
  { id: 'dark', name: 'Dark', description: 'Grafite noturno', light: '#6d737d', dark: '#383c44' },
  { id: 'neon', name: 'Neon', description: 'Ciano e obsidiana', light: '#2b3545', dark: '#141923' },
] as const;

export const PIECE_THEMES: readonly PieceThemeMeta[] = [
  { id: 'classic', name: 'Clássico (Cburnett)' },
  { id: 'neo', name: 'Neo (Chessnut)' },
  { id: 'modern', name: 'Merida' },
  { id: 'wood', name: 'Espacial 3D' },
  { id: 'alpha', name: 'Alto contraste' },
  { id: 'neon', name: 'Neon' },
] as const;

export const TIME_PRESETS: readonly TimePresetMeta[] = [
  { id: 'unlimited', label: 'Sem limite', shortLabel: 'Livre', minutes: 0, increment: 0, enabled: false },
  { id: '1+0', label: '1 minuto', shortLabel: '1 min', minutes: 1, increment: 0, enabled: true },
  { id: '3+0', label: '3 minutos', shortLabel: '3 min', minutes: 3, increment: 0, enabled: true },
  { id: '5+0', label: '5 minutos', shortLabel: '5 min', minutes: 5, increment: 0, enabled: true },
  { id: '10+0', label: '10 minutos', shortLabel: '10 min', minutes: 10, increment: 0, enabled: true },
  { id: '15+0', label: '15 minutos', shortLabel: '15 min', minutes: 15, increment: 0, enabled: true },
  { id: '30+0', label: '30 minutos', shortLabel: '30 min', minutes: 30, increment: 0, enabled: true },
] as const;

export const SETTINGS_STORAGE_KEY = 'xadreex-settings-v2';
export const LEGACY_SETTINGS_KEY = 'xadrez-pro-settings';

const DEFAULT_GREEN = BOARD_THEMES.find((t) => t.id === 'green') as BoardThemeMeta;

export const DEFAULT_SETTINGS: UserSettings = {
  boardTheme: 'green',
  pieceStyle: 'classic',
  useCustomSquares: false,
  customLightSquare: DEFAULT_GREEN.light,
  customDarkSquare: DEFAULT_GREEN.dark,
  boardSize: 'medium',
  showLegalMoves: true,
  highlightLastMove: true,
  showCoords: true,
  animations: true,
  sounds: true,
  timePreset: '10+0',
  timeMinutes: 10,
  timeIncrement: 0,
};

const VALID_BOARD_THEMES = new Set<string>(BOARD_THEMES.map((t) => t.id));
const VALID_PIECE_THEMES = new Set<string>(PIECE_THEMES.map((p) => p.id));
const VALID_SIZES = new Set<string>(['small', 'medium', 'large']);
const VALID_PRESETS = new Set<string>([...TIME_PRESETS.map((p) => p.id), 'custom']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

const LEGACY_THEME_MAP: Record<string, BoardThemeId> = {
  green: 'green',
  brown: 'classic',
  walnut: 'wood',
  wood: 'wood',
  blue: 'blue',
  ice: 'blue',
  ocean: 'blue',
  violet: 'purple',
  rose: 'purple',
  mono: 'minimal-gray',
  slate: 'minimal-gray',
  highcontrast: 'dark',
};

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value === 'string' && HEX_COLOR_RE.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  return fallback;
}

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function getThemeMeta(id: BoardThemeId): BoardThemeMeta {
  return BOARD_THEMES.find((t) => t.id === id) ?? DEFAULT_GREEN;
}

export function getPresetMeta(id: TimePresetId): TimePresetMeta | null {
  return TIME_PRESETS.find((p) => p.id === id) ?? null;
}

export function findMatchingPreset(minutes: number, increment: number, useTimer: boolean): TimePresetId {
  if (!useTimer) return 'unlimited';
  const match = TIME_PRESETS.find((p) => p.enabled && p.minutes === minutes && p.increment === increment);
  return match ? match.id : 'custom';
}

export function normalizeSettings(raw: unknown): UserSettings {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  let boardTheme: BoardThemeId = DEFAULT_SETTINGS.boardTheme;
  if (typeof s.boardTheme === 'string' && VALID_BOARD_THEMES.has(s.boardTheme)) {
    boardTheme = s.boardTheme as BoardThemeId;
  } else if (typeof s.theme === 'string' && LEGACY_THEME_MAP[s.theme]) {
    boardTheme = LEGACY_THEME_MAP[s.theme] as BoardThemeId;
  }

  let pieceStyle: PieceStyleId = DEFAULT_SETTINGS.pieceStyle;
  if (typeof s.pieceStyle === 'string' && VALID_PIECE_THEMES.has(s.pieceStyle)) {
    pieceStyle = s.pieceStyle as PieceStyleId;
  } else if (s.pieceStyle === 'glass') {
    pieceStyle = 'modern';
  }

  const boardSize: BoardSizeId =
    typeof s.boardSize === 'string' && VALID_SIZES.has(s.boardSize)
      ? (s.boardSize as BoardSizeId)
      : DEFAULT_SETTINGS.boardSize;

  const themeMeta = getThemeMeta(boardTheme);
  const useCustomSquares = Boolean(s.useCustomSquares);
  const customLightSquare = sanitizeHex(s.customLightSquare, themeMeta.light);
  const customDarkSquare = sanitizeHex(s.customDarkSquare, themeMeta.dark);

  const showLegalMoves =
    typeof s.showLegalMoves === 'boolean'
      ? s.showLegalMoves
      : typeof s.legalMoves === 'boolean'
        ? s.legalMoves
        : DEFAULT_SETTINGS.showLegalMoves;

  const highlightLastMove =
    typeof s.highlightLastMove === 'boolean'
      ? s.highlightLastMove
      : typeof s.lastMove === 'boolean'
        ? s.lastMove
        : DEFAULT_SETTINGS.highlightLastMove;

  const showCoords =
    typeof s.showCoords === 'boolean'
      ? s.showCoords
      : typeof s.coords === 'boolean'
        ? s.coords
        : DEFAULT_SETTINGS.showCoords;

  const animations = typeof s.animations === 'boolean' ? s.animations : DEFAULT_SETTINGS.animations;
  const sounds = typeof s.sounds === 'boolean' ? s.sounds : DEFAULT_SETTINGS.sounds;

  const timeMinutes = clampInt(s.timeMinutes, 0, 180, DEFAULT_SETTINGS.timeMinutes);
  const timeIncrement = clampInt(s.timeIncrement ?? s.increment, 0, 60, DEFAULT_SETTINGS.timeIncrement);

  let timePreset: TimePresetId;
  if (typeof s.timePreset === 'string' && VALID_PRESETS.has(s.timePreset)) {
    timePreset = s.timePreset as TimePresetId;
  } else if (typeof s.useTimer === 'boolean') {
    timePreset = findMatchingPreset(timeMinutes, timeIncrement, s.useTimer);
  } else {
    timePreset = DEFAULT_SETTINGS.timePreset;
  }

  return {
    boardTheme,
    pieceStyle,
    useCustomSquares,
    customLightSquare,
    customDarkSquare,
    boardSize,
    showLegalMoves,
    highlightLastMove,
    showCoords,
    animations,
    sounds,
    timePreset,
    timeMinutes: timePreset === 'unlimited' ? 0 : Math.max(1, timeMinutes || 1),
    timeIncrement: timePreset === 'unlimited' ? 0 : timeIncrement,
  };
}

export function loadSettings(): UserSettings {
  const current = readStorage(SETTINGS_STORAGE_KEY);
  if (current) {
    try {
      return normalizeSettings(JSON.parse(current));
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  // Migrate legacy v1 settings transparently
  const legacy = readStorage(LEGACY_SETTINGS_KEY);
  if (legacy) {
    try {
      const migrated = normalizeSettings(JSON.parse(legacy));
      saveSettings(migrated);
      return migrated;
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: UserSettings): boolean {
  const normalized = normalizeSettings(settings);
  return writeStorage(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
}

export function getTimeControlMs(settings: UserSettings): {
  enabled: boolean;
  initialMs: number;
  incrementMs: number;
  label: string;
} {
  if (settings.timePreset === 'unlimited') {
    return { enabled: false, initialMs: 0, incrementMs: 0, label: 'Sem limite' };
  }
  const preset = getPresetMeta(settings.timePreset);
  const mins = preset ? preset.minutes : Math.max(1, settings.timeMinutes);
  const inc = preset ? preset.increment : Math.max(0, settings.timeIncrement);
  const label = inc > 0 ? `${mins}+${inc}` : `${mins} min`;
  return {
    enabled: true,
    initialMs: mins * 60 * 1000,
    incrementMs: inc * 1000,
    label,
  };
}

/**
 * Applies board theme, optional custom square colors, board size, and coord visibility
 * to any element (:root for the live page or a preview board container inside the modal).
 */
export function applyThemeToElement(el: HTMLElement, settings: UserSettings): void {
  el.dataset.boardTheme = settings.boardTheme;
  el.dataset.boardSize = settings.boardSize;
  el.classList.toggle('hide-coords', !settings.showCoords);

  if (settings.useCustomSquares) {
    el.style.setProperty('--sq-light', sanitizeHex(settings.customLightSquare, '#eeeed2'));
    el.style.setProperty('--sq-dark', sanitizeHex(settings.customDarkSquare, '#769656'));
  } else {
    el.style.removeProperty('--sq-light');
    el.style.removeProperty('--sq-dark');
  }
}
