/**
 * Six distinct, high-contrast chess piece sets.
 * Five sets use official open-source SVGs from Lichess (lila) & Wikimedia Commons,
 * served locally from /public/pieces/<set>/<code>.svg.
 * The Neon set remains inline SVG so its glow/stroke colors stay self-contained.
 */

export type PieceStyleId = 'classic' | 'neo' | 'modern' | 'wood' | 'alpha' | 'neon';
export type PieceCode =
  | 'wK' | 'wQ' | 'wR' | 'wB' | 'wN' | 'wP'
  | 'bK' | 'bQ' | 'bR' | 'bB' | 'bN' | 'bP';

export type PieceSvgMap = Record<PieceCode, string>;

export interface PieceCreditMeta {
  styleId: PieceStyleId;
  name: string;
  author: string;
  source: string;
  license: string;
}

const PIECE_ASSET_FOLDERS: Partial<Record<PieceStyleId, string>> = {
  classic: 'cburnett',
  neo: 'chessnut',
  modern: 'merida',
  wood: 'spatial',
  alpha: 'kiwen-suwi',
};

const ALL_PIECE_CODES: readonly PieceCode[] = [
  'wK', 'wQ', 'wR', 'wB', 'wN', 'wP',
  'bK', 'bQ', 'bR', 'bB', 'bN', 'bP',
] as const;

export const PIECE_CREDITS: readonly PieceCreditMeta[] = [
  {
    styleId: 'classic',
    name: 'Clássico (Cburnett)',
    author: 'Colin M.L. Burnett',
    source: 'Lichess / Wikimedia Commons',
    license: 'GPLv2+ / CC BY-SA 3.0',
  },
  {
    styleId: 'neo',
    name: 'Neo (Chessnut)',
    author: 'Alexis Luengas',
    source: 'Lichess (lichess-org/lila)',
    license: 'Apache 2.0',
  },
  {
    styleId: 'modern',
    name: 'Merida',
    author: 'Armando Hernandez Marroquin',
    source: 'Lichess (lichess-org/lila)',
    license: 'GPLv2+',
  },
  {
    styleId: 'wood',
    name: 'Espacial 3D',
    author: 'Maurizio Monge',
    source: 'Lichess (lichess-org/lila)',
    license: 'MIT',
  },
  {
    styleId: 'alpha',
    name: 'Alto contraste',
    author: 'neverRare (kiwen-suwi)',
    source: 'Lichess (lichess-org/lila)',
    license: 'CC BY 4.0',
  },
  {
    styleId: 'neon',
    name: 'Neon',
    author: 'Xadreex',
    source: 'SVG vetorial embutido',
    license: 'Projeto local',
  },
] as const;

function makeAssetSet(folder: string): PieceSvgMap {
  const map = {} as PieceSvgMap;
  for (const code of ALL_PIECE_CODES) {
    map[code] = `<img class="piece-img" src="./pieces/${folder}/${code}.svg" alt="" draggable="false" decoding="sync" />`;
  }
  return map;
}

const preloadedSets = new Set<PieceStyleId>();
const preloadedImages: HTMLImageElement[] = [];

export function preloadPieceSet(style: PieceStyleId): void {
  if (typeof Image === 'undefined') return;
  const folder = PIECE_ASSET_FOLDERS[style];
  if (!folder || preloadedSets.has(style)) return;
  preloadedSets.add(style);
  for (const code of ALL_PIECE_CODES) {
    const img = new Image();
    img.decoding = 'sync';
    img.src = `./pieces/${folder}/${code}.svg`;
    preloadedImages.push(img);
  }
}

const PIECE_SVG_NEON: PieceSvgMap = {
  wK: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#e8fff9" stroke="#0a4a41" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 6.5v5.5M19.5 9.2h6"/><path d="M18 15.5 20 12.5h5l2 3-2 6h-5z"/><path d="M13 36.5c-2.1-2.2-2.6-5.7-.9-8.7l3.2-5.3h14.4l3.2 5.3c1.7 3 1.2 6.5-.9 8.7l-1.9 1.8H14.9z"/><path d="M12 38.3h21v2.5H12z" fill="#7ef3d9"/><path d="M17 26.2h11" stroke="#0a6d5f"/></g></svg>`,
  wQ: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#e8fff9" stroke="#0a4a41" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><circle cx="8" cy="12" r="2"/><circle cx="15" cy="9.2" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="30" cy="9.2" r="2"/><circle cx="37" cy="12" r="2"/><path d="M8.5 14.5 11.8 29l5.2-11.5 5.5 12.5 5.5-12.5 5.2 11.5 3.3-14.5-3.3 16.5H11.8z"/><path d="M12.5 31h20l-1.2 5.8H13.7z"/><path d="M12 38.3h21v2.5H12z" fill="#7ef3d9"/></g></svg>`,
  wR: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#e8fff9" stroke="#0a4a41" stroke-width="1.75" stroke-linejoin="round"><path d="M11 9.5h4.2v3.2h3V9.5h8.6v3.2h3V9.5H34v6.2l-3 2.1v11.5l2.2 4.5H11.8l2.2-4.5V17.8l-3-2.1z"/><path d="M12 36.8h21v3.8H12z" fill="#7ef3d9"/><path d="M15.5 19.5h14" stroke="#0a6d5f" stroke-linecap="round"/></g></svg>`,
  wB: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#e8fff9" stroke="#0a4a41" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="8.2" r="2.3"/><path d="M22.5 11.3c-5.4 2.8-8.5 7.2-8.5 11.4 0 3.1 1.9 5.2 4.2 6.8h8.6c2.3-1.6 4.2-3.7 4.2-6.8 0-4.2-3.1-8.6-8.5-11.4z"/><path d="M17.5 29.5h10l2.2 5.5H15.3z"/><path d="M12 36.8h21v3.8H12z" fill="#7ef3d9"/><path d="M22.5 15.8v6.2M19.5 18.8h6" stroke="#0a6d5f"/></g></svg>`,
  wN: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#e8fff9" stroke="#0a4a41" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="M13 35c0-6.2 3.2-8.8 7.5-10.7 2.2-1 3.1-2.8 3.1-5l-2.2-2.2 2.2-5 4.4 2.1 4.8 4.2 2.1 6c1 3.8.2 8-1.1 10.6z"/><path d="M17.8 20.4l3.9-2.1 2.9 1.1" stroke="#0a6d5f"/><circle cx="27" cy="16.6" r="1.2" fill="#0a6d5f" stroke="none"/><path d="M12 36.8h21v3.8H12z" fill="#7ef3d9"/></g></svg>`,
  wP: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#e8fff9" stroke="#0a4a41" stroke-width="1.75" stroke-linejoin="round"><circle cx="22.5" cy="11.5" r="4.3"/><path d="M18.6 17h7.8l2.2 4.8-2.2 3.9h2.2l3.1 9.5H13.3l3.1-9.5h2.2l-2.2-3.9z"/><path d="M12 36.8h21v3.8H12z" fill="#7ef3d9"/></g></svg>`,
  bK: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#18142b" stroke="#ff6ad5" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="M22.5 6.5v5.5M19.5 9.2h6" stroke="#ff9ee5"/><path d="M18 15.5 20 12.5h5l2 3-2 6h-5z"/><path d="M13 36.5c-2.1-2.2-2.6-5.7-.9-8.7l3.2-5.3h14.4l3.2 5.3c1.7 3 1.2 6.5-.9 8.7l-1.9 1.8H14.9z"/><path d="M12 38.3h21v2.5H12z" fill="#31235c"/><path d="M16.5 25.5h12M15.8 29.8h13.4" stroke="#ff9ee5"/></g></svg>`,
  bQ: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#18142b" stroke="#ff6ad5" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><circle cx="8" cy="12" r="2"/><circle cx="15" cy="9.2" r="2"/><circle cx="22.5" cy="8" r="2"/><circle cx="30" cy="9.2" r="2"/><circle cx="37" cy="12" r="2"/><path d="M8.5 14.5 11.8 29l5.2-11.5 5.5 12.5 5.5-12.5 5.2 11.5 3.3-14.5-3.3 16.5H11.8z"/><path d="M12.5 31h20l-1.2 5.8H13.7z"/><path d="M12 38.3h21v2.5H12z" fill="#31235c"/><path d="M14.8 33h15.4" stroke="#ff9ee5"/></g></svg>`,
  bR: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#18142b" stroke="#ff6ad5" stroke-width="1.75" stroke-linejoin="round"><path d="M11 9.5h4.2v3.2h3V9.5h8.6v3.2h3V9.5H34v6.2l-3 2.1v11.5l2.2 4.5H11.8l2.2-4.5V17.8l-3-2.1z"/><path d="M12 36.8h21v3.8H12z" fill="#31235c"/><path d="M15.5 19.5h14M15 31.2h15" stroke="#ff9ee5" stroke-linecap="round"/></g></svg>`,
  bB: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#18142b" stroke="#ff6ad5" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><circle cx="22.5" cy="8.2" r="2.3"/><path d="M22.5 11.3c-5.4 2.8-8.5 7.2-8.5 11.4 0 3.1 1.9 5.2 4.2 6.8h8.6c2.3-1.6 4.2-3.7 4.2-6.8 0-4.2-3.1-8.6-8.5-11.4z"/><path d="M17.5 29.5h10l2.2 5.5H15.3z"/><path d="M12 36.8h21v3.8H12z" fill="#31235c"/><path d="M22.5 15.8v6.2M19.5 18.8h6" stroke="#ff9ee5"/></g></svg>`,
  bN: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#18142b" stroke="#ff6ad5" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="M13 35c0-6.2 3.2-8.8 7.5-10.7 2.2-1 3.1-2.8 3.1-5l-2.2-2.2 2.2-5 4.4 2.1 4.8 4.2 2.1 6c1 3.8.2 8-1.1 10.6z"/><path d="M17.8 20.4l3.9-2.1 2.9 1.1" stroke="#ff9ee5"/><circle cx="27" cy="16.6" r="1.2" fill="#ff9ee5" stroke="none"/><path d="M12 36.8h21v3.8H12z" fill="#31235c"/></g></svg>`,
  bP: `<svg viewBox="0 0 45 45" xmlns="http://www.w3.org/2000/svg"><g fill="#18142b" stroke="#ff6ad5" stroke-width="1.75" stroke-linejoin="round"><circle cx="22.5" cy="11.5" r="4.3"/><path d="M18.6 17h7.8l2.2 4.8-2.2 3.9h2.2l3.1 9.5H13.3l3.1-9.5h2.2l-2.2-3.9z"/><path d="M12 36.8h21v3.8H12z" fill="#31235c"/></g></svg>`,
};

export const PIECE_SETS: Record<PieceStyleId, PieceSvgMap> = {
  classic: makeAssetSet('cburnett'),
  neo: makeAssetSet('chessnut'),
  modern: makeAssetSet('merida'),
  wood: makeAssetSet('spatial'),
  alpha: makeAssetSet('kiwen-suwi'),
  neon: PIECE_SVG_NEON,
};

export function getPieceAssetPath(piece: PieceCode, style: PieceStyleId): string | null {
  const folder = PIECE_ASSET_FOLDERS[style];
  return folder ? `./pieces/${folder}/${piece}.svg` : null;
}

export function getPieceSvg(piece: PieceCode, style: PieceStyleId): string {
  const set = PIECE_SETS[style] ?? PIECE_SETS.classic;
  return set[piece] ?? PIECE_SETS.classic[piece];
}
