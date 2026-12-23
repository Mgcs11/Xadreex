import { beforeEach, describe, expect, it } from 'vitest';
import { getPieceAssetPath, getPieceSvg, PIECE_CREDITS, type PieceCode } from '../src/assets/pieces';
import {
  applyThemeToElement,
  BOARD_THEMES,
  DEFAULT_SETTINGS,
  getTimeControlMs,
  LEGACY_SETTINGS_KEY,
  loadSettings,
  normalizeSettings,
  PIECE_THEMES,
  saveSettings,
  SETTINGS_STORAGE_KEY,
  TIME_PRESETS,
} from '../src/services/settings';

describe('Sistema de temas e persistência', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('disponibiliza os 8 temas de tabuleiro e 6 estilos de peças distintos', () => {
    expect(BOARD_THEMES.map((t) => t.id)).toEqual([
      'classic',
      'wood',
      'green',
      'blue',
      'purple',
      'minimal-gray',
      'dark',
      'neon',
    ]);
    expect(PIECE_THEMES.map((p) => p.id)).toEqual([
      'classic',
      'neo',
      'modern',
      'wood',
      'alpha',
      'neon',
    ]);
    // Confirma que Neon e Modern não são mais clones quebrados
    expect(getPieceSvg('wK', 'neon')).not.toBe(getPieceSvg('wK', 'modern'));
    expect(getPieceSvg('bQ', 'neon')).not.toBe(getPieceSvg('bQ', 'neo'));
    expect(PIECE_CREDITS).toHaveLength(6);
  });

  it('mapeia 60 caminhos únicos dos SVGs oficiais do Lichess/Wikimedia e mantém Neon embutido', () => {
    const sets = ['classic', 'neo', 'modern', 'wood', 'alpha'] as const;
    const codes: PieceCode[] = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];
    const seenPaths = new Set<string>();
    for (const style of sets) {
      for (const code of codes) {
        const assetPath = getPieceAssetPath(code, style);
        expect(assetPath).toMatch(/^\.\/pieces\/[a-z-]+\/[wb][KQRBNP]\.svg$/);
        if (assetPath) {
          seenPaths.add(assetPath);
          const html = getPieceSvg(code, style);
          expect(html).toContain(`src="${assetPath}"`);
          expect(html).toContain('class="piece-img"');
        }
      }
    }
    expect(seenPaths.size).toBe(60);
    expect(getPieceAssetPath('wK', 'neon')).toBeNull();
    expect(getPieceSvg('wK', 'neon')).toContain('<svg');
  });

  it('disponibiliza todos os presets obrigatórios de relógio', () => {
    expect(TIME_PRESETS.map((p) => p.id)).toEqual([
      'unlimited',
      '1+0',
      '3+0',
      '5+0',
      '10+0',
      '15+0',
      '30+0',
    ]);
    expect(getTimeControlMs({ ...DEFAULT_SETTINGS, timePreset: 'unlimited' }).enabled).toBe(false);
    expect(getTimeControlMs({ ...DEFAULT_SETTINGS, timePreset: '5+0' }).initialMs).toBe(300_000);
  });

  it('persiste preferências customizadas e normaliza valores inválidos', () => {
    const saved = {
      ...DEFAULT_SETTINGS,
      boardTheme: 'purple' as const,
      pieceStyle: 'neon' as const,
      useCustomSquares: true,
      customLightSquare: '#ffffff',
      customDarkSquare: '#123456',
      showCoords: false,
      animations: false,
      timePreset: '15+0' as const,
    };
    saveSettings(saved);

    const loaded = loadSettings();
    expect(loaded.boardTheme).toBe('purple');
    expect(loaded.pieceStyle).toBe('neon');
    expect(loaded.useCustomSquares).toBe(true);
    expect(loaded.customLightSquare).toBe('#ffffff');
    expect(loaded.customDarkSquare).toBe('#123456');
    expect(loaded.showCoords).toBe(false);
    expect(loaded.animations).toBe(false);
    expect(loaded.timePreset).toBe('15+0');

    const bad = normalizeSettings({
      boardTheme: 'inexistente',
      pieceStyle: 'quebrado',
      customLightSquare: 'nao-e-hex',
      timeMinutes: -10,
      timeIncrement: 999,
    });
    expect(bad.boardTheme).toBe(DEFAULT_SETTINGS.boardTheme);
    expect(bad.pieceStyle).toBe(DEFAULT_SETTINGS.pieceStyle);
    expect(bad.customLightSquare).toMatch(/^#[0-9a-f]{6}$/);
    expect(bad.timeMinutes).toBe(1);
    expect(bad.timeIncrement).toBe(60);
  });

  it('migra automaticamente configurações legadas da versão anterior', () => {
    window.localStorage.setItem(
      LEGACY_SETTINGS_KEY,
      JSON.stringify({
        theme: 'walnut',
        pieceStyle: 'alpha',
        coords: false,
        legalMoves: false,
        lastMove: true,
        useTimer: true,
        timeMinutes: 3,
        increment: 0,
      }),
    );

    const migrated = loadSettings();
    expect(migrated.boardTheme).toBe('wood');
    expect(migrated.pieceStyle).toBe('alpha');
    expect(migrated.showCoords).toBe(false);
    expect(migrated.showLegalMoves).toBe(false);
    expect(migrated.highlightLastMove).toBe(true);
    expect(migrated.timePreset).toBe('3+0');
    expect(window.localStorage.getItem(SETTINGS_STORAGE_KEY)).not.toBeNull();
  });

  it('aplica tema e cores customizadas em qualquer elemento (prévia ou raiz)', () => {
    const el = document.createElement('div');
    applyThemeToElement(el, {
      ...DEFAULT_SETTINGS,
      boardTheme: 'dark',
      useCustomSquares: true,
      customLightSquare: '#abcdef',
      customDarkSquare: '#102030',
      showCoords: false,
    });
    expect(el.dataset.boardTheme).toBe('dark');
    expect(el.classList.contains('hide-coords')).toBe(true);
    expect(el.style.getPropertyValue('--sq-light')).toBe('#abcdef');
    expect(el.style.getPropertyValue('--sq-dark')).toBe('#102030');
  });
});
