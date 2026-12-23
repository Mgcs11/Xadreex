/**
 * Client-side custom profile photo processor and safe DOM avatar renderer.
 * Crops and compresses uploads to 160x160 WebP/JPEG data URLs for localStorage safety.
 */

import { getAvatarColorMeta, type AvatarColorId } from './auth';
import { avatarInitial } from './profiles';

export const MAX_AVATAR_FILE_BYTES = 5 * 1024 * 1024;
export const AVATAR_OUTPUT_PX = 160;
const MAX_DATA_URL_LENGTH = 120_000;

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const SAFE_DATA_URL_RE = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;

export function isSafeAvatarDataUrl(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= MAX_DATA_URL_LENGTH &&
    SAFE_DATA_URL_RE.test(value)
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Não foi possível ler o arquivo.'));
    };
    reader.onerror = () => reject(new Error('Falha ao ler a imagem selecionada.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Arquivo de imagem inválido ou corrompido.'));
    img.src = src;
  });
}

export async function processAvatarFile(
  file: File,
): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  if (!file || !ALLOWED_MIME_TYPES.has(file.type)) {
    return { ok: false, error: 'Use uma imagem PNG, JPEG, WebP ou GIF.' };
  }
  if (file.size > MAX_AVATAR_FILE_BYTES) {
    return { ok: false, error: 'A imagem precisa ter no máximo 5 MB.' };
  }

  let rawDataUrl: string;
  try {
    rawDataUrl = await readFileAsDataUrl(file);
  } catch {
    return { ok: false, error: 'Não foi possível ler a imagem selecionada.' };
  }

  // Fallback for environments without canvas 2D support (e.g., happy-dom unit tests)
  const canvas = document.createElement('canvas');
  let ctx: CanvasRenderingContext2D | null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    return isSafeAvatarDataUrl(rawDataUrl)
      ? { ok: true, dataUrl: rawDataUrl }
      : { ok: false, error: 'Não foi possível processar esta imagem neste navegador.' };
  }

  if (!ctx) {
    if (isSafeAvatarDataUrl(rawDataUrl)) {
      return { ok: true, dataUrl: rawDataUrl };
    }
    return { ok: false, error: 'Não foi possível processar esta imagem neste navegador.' };
  }

  let img: HTMLImageElement;
  try {
    img = await loadImage(rawDataUrl);
  } catch {
    return { ok: false, error: 'Arquivo de imagem inválido ou corrompido.' };
  }

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  if (w <= 0 || h <= 0) {
    return { ok: false, error: 'Dimensões da imagem inválidas.' };
  }

  // Center-crop to square and scale down to 160x160
  const side = Math.min(w, h);
  const sx = Math.max(0, Math.round((w - side) / 2));
  const sy = Math.max(0, Math.round((h - side) / 2));

  canvas.width = AVATAR_OUTPUT_PX;
  canvas.height = AVATAR_OUTPUT_PX;
  ctx.clearRect(0, 0, AVATAR_OUTPUT_PX, AVATAR_OUTPUT_PX);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, AVATAR_OUTPUT_PX, AVATAR_OUTPUT_PX);

  let out = canvas.toDataURL('image/webp', 0.84);
  if (!out.startsWith('data:image/webp') || !isSafeAvatarDataUrl(out)) {
    out = canvas.toDataURL('image/jpeg', 0.84);
  }
  if (!isSafeAvatarDataUrl(out)) {
    out = canvas.toDataURL('image/jpeg', 0.65);
  }
  if (!isSafeAvatarDataUrl(out)) {
    return { ok: false, error: 'A imagem comprimida ainda excedeu o limite local.' };
  }

  return { ok: true, dataUrl: out };
}

export function renderAvatarElement(
  el: HTMLElement,
  opts: {
    displayName: string;
    avatarColor: AvatarColorId;
    avatarImage?: string | null;
  },
): void {
  if (isSafeAvatarDataUrl(opts.avatarImage)) {
    el.classList.add('has-photo');
    el.style.background = 'transparent';
    el.style.color = '';
    el.style.borderColor = 'var(--border-default)';
    const existing = el.querySelector<HTMLImageElement>('img.avatar-photo');
    if (existing) {
      if (existing.getAttribute('src') !== opts.avatarImage) {
        existing.src = opts.avatarImage;
      }
      return;
    }
    el.textContent = '';
    const img = document.createElement('img');
    img.className = 'avatar-photo';
    img.alt = '';
    img.decoding = 'async';
    img.src = opts.avatarImage;
    el.appendChild(img);
    return;
  }

  const color = getAvatarColorMeta(opts.avatarColor);
  el.classList.remove('has-photo');
  el.textContent = avatarInitial(opts.displayName);
  el.style.background = color.bg;
  el.style.color = color.fg;
  el.style.borderColor = 'transparent';
}
