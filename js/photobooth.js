// Second Home v28 (5.15.0): Vintage Wooden Home Studio Photo Booth Console
// Supports 3 strip layouts (Side-by-Side, Solo + Duo Mix, Same Couch),
// live 2-camera partner WebSocket preview stream (~3.5 fps), center-seam pose guides,
// async pass-the-booth chalk silhouette viewfinder, live illustrated avatar booth stage,
// 7 film stocks, 6 paper stocks, direct-tap vinyl sticker placement, 720x2160 export,
// and native Steam Deck photo saving.
// Strictly zero em-dashes, zero en-dashes, zero raw Unicode emojis.

import { renderIcon } from './icons.js';
import { sound } from './audio.js';
import { renderChibiAvatar } from './art-avatars.js';
import { getRoomConfig } from './catalog.js';
import { getPartnerDisplayName, getEffectiveLook } from './state.js';
import {
  fetchPhotoboothStrips,
  savePhotoboothStrip,
  deletePhotoboothStrip,
} from './net.js';

const LOCAL_ALBUM_PREFIX = 'sh_photobooth_album_';
const MAX_LOCAL_STRIPS = 12;
const MAX_STICKERS = 14;
const CAPTURE_W = 260;
const CAPTURE_H = 200;
const LIVE_PREVIEW_W = 160;
const LIVE_PREVIEW_H = 120;
const LIVE_PREVIEW_INTERVAL_MS = 280;
const LIVE_PREVIEW_MAX_CHARS = 15500;
const STRIP_EXPORT_W = 720;
const STRIP_EXPORT_H = 2160;
const DECORATE_CANVAS_W = 360;
const DECORATE_CANVAS_H = 1080;
const DAILY_BONUS_KEY = 'sh_photobooth_bonus_';
const DEFAULT_CAPTION = 'Tonight at our place';
const EXPORT_FALLBACK_CAPTION = 'Us two';
const FALLBACK_ROOM_LABEL = 'Couple Studio';
const INK = '#3B2820';

const PHOTO_FILTERS = [
  { id: 'natural', label: 'Daylight', css: 'none', tint: '', skyA: '#FCEFD9', skyB: '#F5D6B8' },
  { id: 'warm_film', label: 'Gold 200', css: 'contrast(1.06) saturate(1.14) brightness(1.04)', tint: 'rgba(255, 198, 128, 0.14)', skyA: '#FFE7B8', skyB: '#F5B97A' },
  { id: 'peach_glow', label: 'Peach Soda', css: 'contrast(1.03) saturate(1.1) brightness(1.07)', tint: 'rgba(255, 166, 176, 0.16)', skyA: '#FFE3DC', skyB: '#F7B1B8' },
  { id: 'sakura', label: 'Sakura', css: 'contrast(0.98) saturate(1.06) brightness(1.08)', tint: 'rgba(252, 188, 212, 0.2)', skyA: '#FFEBF2', skyB: '#F6BFD2' },
  { id: 'cozy_sepia', label: 'Espresso', css: 'sepia(0.55) contrast(1.05) brightness(1.02)', tint: 'rgba(186, 138, 86, 0.12)', skyA: '#EAD7BE', skyB: '#C49F78' },
  { id: 'dreamy', label: 'Soft Matte', css: 'contrast(0.93) saturate(0.95) brightness(1.12)', tint: 'rgba(255, 246, 224, 0.18)', skyA: '#FFF9EC', skyB: '#EADCC9' },
  { id: 'classic_bw', label: 'Silver B&W', css: 'grayscale(1) contrast(1.15) brightness(1.03)', tint: '', skyA: '#ECEAE6', skyB: '#B4AEA8' },
];

const STRIP_THEMES = [
  { id: 'cream_vintage', label: 'Cream', bg: '#FFF7E8', border: '#3B2820', accent: '#E88496', text: '#3B2820', sub: '#7C5D4F', cellBg: '#EFE1CC', pattern: 'dots' },
  { id: 'berry_milk', label: 'Berry Milk', bg: '#FDE2E8', border: '#5A2D38', accent: '#E2627E', text: '#4C2430', sub: '#8A5262', cellBg: '#F9CFD9', pattern: 'polka' },
  { id: 'matcha_check', label: 'Matcha', bg: '#E7F3DE', border: '#30472C', accent: '#6DAA60', text: '#2A4026', sub: '#567550', cellBg: '#D4E6C6', pattern: 'check' },
  { id: 'midnight_stars', label: 'Starry', bg: '#272F54', border: '#FFE27A', accent: '#FFE27A', text: '#FFF8E2', sub: '#C4CCE8', cellBg: '#394370', pattern: 'stars' },
  { id: 'sakura_letter', label: 'Sakura', bg: '#FFEDF2', border: '#6A384A', accent: '#F294A8', text: '#542A3A', sub: '#926072', cellBg: '#FCE0E8', pattern: 'petals' },
  { id: 'classic_film', label: '35mm Film', bg: '#262120', border: '#FFF4DE', accent: '#F5C451', text: '#FFF6E6', sub: '#C8B8A8', cellBg: '#3D3532', pattern: 'sprockets' },
];

const STICKER_PRESETS = [
  { id: 'heart', label: 'Heart', color: '#E86F7A' },
  { id: 'sparkle', label: 'Sparkle', color: '#F5C451' },
  { id: 'paw', label: 'Paw', color: '#D99E6E' },
  { id: 'bow', label: 'Ribbon', color: '#F294A8' },
  { id: 'crown', label: 'Crown', color: '#F5C451' },
  { id: 'coffee', label: 'Latte', color: '#8C5B3E' },
  { id: 'star', label: 'Star', color: '#FFE27A' },
  { id: 'blossom', label: 'Blossom', color: '#FFB8CC' },
];

const DEFAULT_STICKER_ANCHORS = [
  { x: 0.082, y: 0.033 },
  { x: 0.918, y: 0.035 },
  { x: 0.082, y: 0.946 },
  { x: 0.918, y: 0.952 },
  { x: 0.938, y: 0.086 },
  { x: 0.062, y: 0.292 },
  { x: 0.938, y: 0.500 },
  { x: 0.062, y: 0.708 },
  { x: 0.938, y: 0.292 },
  { x: 0.062, y: 0.500 },
  { x: 0.938, y: 0.708 },
  { x: 0.062, y: 0.086 },
  { x: 0.240, y: 0.972 },
  { x: 0.760, y: 0.972 },
];

const POSE_PROMPT_DECKS = [
  ['Warmest grin', 'Half a heart at the seam', 'Lean on their shoulder', 'Blow a kiss'],
  ['Caught off guard', 'Wink and peace sign', 'Chin in hands', 'Cheeky tongue-out'],
  ['Squeeze hug', 'Cool shades face', 'Heart above your head', 'Biggest laugh'],
  ['Nose boop', 'Sleepy yawn', 'Puffed cheeks', 'Bye-bye wave'],
];

const STRIP_LAYOUT_MODES = [
  {
    id: 'duo',
    title: 'Side-by-Side',
    subtitle: '2 cameras, split seam',
  },
  {
    id: 'alternating',
    title: 'Solo + Duo Mix',
    subtitle: '2 cameras, 4-beat story',
  },
  {
    id: 'together',
    title: 'Same Couch',
    subtitle: '1 camera together',
  },
];

const AVATAR_STAGE_EXPRESSIONS = [
  { id: 'happy', label: 'Grin' },
  { id: 'face_cool_smirk', label: 'Wink' },
  { id: 'blush', label: 'Blush' },
  { id: 'celebrate', label: 'Laugh' },
  { id: 'face_derpy_blep', label: 'Silly' },
  { id: 'face_heart_eyes', label: 'Love' },
];

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripForbiddenGlyphs(val) {
  return String(val || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
}

function cleanText(val, maxLen = 60) {
  return stripForbiddenGlyphs(val)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function normalizeMode(mode) {
  if (mode === 'together') return 'together';
  if (mode === 'alternating') return 'alternating';
  return 'duo';
}

function normalizeStickers(rawList) {
  if (!Array.isArray(rawList)) return [];
  const out = [];
  rawList.forEach((item, idx) => {
    if (out.length >= MAX_STICKERS) return;
    if (typeof item === 'string' && STICKER_PRESETS.some((s) => s.id === item)) {
      const anchor = DEFAULT_STICKER_ANCHORS[idx % DEFAULT_STICKER_ANCHORS.length];
      out.push({ id: item, x: anchor.x, y: anchor.y, size: 1 });
    } else if (item && typeof item === 'object' && typeof item.id === 'string') {
      if (!STICKER_PRESETS.some((s) => s.id === item.id)) return;
      const anchor = DEFAULT_STICKER_ANCHORS[idx % DEFAULT_STICKER_ANCHORS.length];
      const nx = Number.isFinite(Number(item.x)) ? clamp(Number(item.x), 0.02, 0.98) : anchor.x;
      const ny = Number.isFinite(Number(item.y)) ? clamp(Number(item.y), 0.015, 0.985) : anchor.y;
      const sz = Number.isFinite(Number(item.size)) ? clamp(Number(item.size), 0.65, 1.5) : 1;
      out.push({
        id: item.id,
        x: Number(nx.toFixed(4)),
        y: Number(ny.toFixed(4)),
        size: Number(sz.toFixed(2)),
      });
    }
  });
  return out;
}

function createDefaultStickers() {
  return [
    { id: 'heart', x: DEFAULT_STICKER_ANCHORS[0].x, y: DEFAULT_STICKER_ANCHORS[0].y, size: 1 },
    { id: 'sparkle', x: DEFAULT_STICKER_ANCHORS[1].x, y: DEFAULT_STICKER_ANCHORS[1].y, size: 1 },
  ];
}

function formatDateLabel(ms = Date.now()) {
  try {
    return new Date(ms).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Today';
  }
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getFilter(id) {
  return PHOTO_FILTERS.find((f) => f.id === id) || PHOTO_FILTERS[0];
}

function getTheme(id) {
  return STRIP_THEMES.find((t) => t.id === id) || STRIP_THEMES[0];
}

function createEmptyFrames(prompts) {
  return [0, 1, 2, 3].map((i) => ({
    you: '',
    her: '',
    full: '',
    prompt: prompts[i] || POSE_PROMPT_DECKS[0][i],
  }));
}

function isFrameSplitForMode(mode, idx, frame) {
  const norm = normalizeMode(mode);
  if (norm === 'together') return false;
  if (norm === 'duo') return true;
  if (idx >= 2) return true;
  return Boolean(frame?.you && frame?.her);
}

function isRoleRequiredOnSlot(mode, role, idx) {
  const norm = normalizeMode(mode);
  if (norm === 'together') return true;
  if (norm === 'duo') return true;
  if (idx === 0) return role === 'you';
  if (idx === 1) return role === 'her';
  return true;
}

function isMySlotSatisfied(mode, role, idx, frame) {
  if (!frame) return false;
  const norm = normalizeMode(mode);
  if (norm === 'together') return Boolean(frame.full);
  if (norm === 'duo') return Boolean(frame[role]);
  if (!isRoleRequiredOnSlot(norm, role, idx)) {
    return true;
  }
  return Boolean(frame[role]);
}

function isWholeStripComplete(frames, mode) {
  if (!Array.isArray(frames) || frames.length < 4) return false;
  const norm = normalizeMode(mode);
  if (norm === 'together') {
    return frames.every((f) => Boolean(f?.full || f?.you || f?.her));
  }
  if (norm === 'duo') {
    return frames.every((f) => Boolean(f?.you && f?.her));
  }
  return (
    Boolean(frames[0]?.you || frames[0]?.her) &&
    Boolean(frames[1]?.her || frames[1]?.you) &&
    Boolean(frames[2]?.you && frames[2]?.her) &&
    Boolean(frames[3]?.you && frames[3]?.her)
  );
}

function readLocalAlbum(roomCode) {
  try {
    const key = `${LOCAL_ALBUM_PREFIX}${String(roomCode || 'LOCAL').toUpperCase()}`;
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalAlbum(roomCode, strips) {
  try {
    const key = `${LOCAL_ALBUM_PREFIX}${String(roomCode || 'LOCAL').toUpperCase()}`;
    const trimmed = Array.isArray(strips) ? strips.slice(0, MAX_LOCAL_STRIPS) : [];
    window.localStorage.setItem(key, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error('empty_src'));
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('img_load_error'));
    img.src = src;
  });
}

function drawCoverImage(ctx, img, dx, dy, dw, dh, mirror = false) {
  const iw = img.videoWidth || img.naturalWidth || img.width || dw;
  const ih = img.videoHeight || img.naturalHeight || img.height || dh;
  if (!iw || !ih) return;
  const srcRatio = iw / ih;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (srcRatio > dstRatio) {
    sw = ih * dstRatio;
    sx = (iw - sw) * 0.5;
  } else {
    sh = iw / dstRatio;
    sy = (ih - sh) * 0.5;
  }
  ctx.save();
  if (mirror) {
    ctx.translate(dx + dw, dy);
    ctx.scale(-1, 1);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, dw, dh);
  } else {
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }
  ctx.restore();
}

function applyCanvasFilterOverlay(ctx, filter, x, y, w, h) {
  if (filter.tint) {
    ctx.save();
    ctx.fillStyle = filter.tint;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  if (filter.id === 'warm_film' || filter.id === 'cozy_sepia' || filter.id === 'classic_bw') {
    const grad = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      Math.min(w, h) * 0.34,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(42,24,16,0.16)');
    ctx.save();
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCanvasSticker(ctx, stickerId, cx, cy, size = 28, themeBorder = INK) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.lineWidth = 1.9;
  ctx.strokeStyle = themeBorder;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (stickerId) {
    case 'heart': {
      ctx.fillStyle = '#E86F7A';
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.bezierCurveTo(-9, 3, -12, -5, -6, -9);
      ctx.bezierCurveTo(-2, -11, 0, -7, 0, -5);
      ctx.bezierCurveTo(0, -7, 2, -11, 6, -9);
      ctx.bezierCurveTo(12, -5, 9, 3, 0, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'sparkle': {
      ctx.fillStyle = '#FFE27A';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(2, -2, 10, 0);
      ctx.quadraticCurveTo(2, 2, 0, 10);
      ctx.quadraticCurveTo(-2, 2, -10, 0);
      ctx.quadraticCurveTo(-2, -2, 0, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'paw': {
      ctx.fillStyle = '#D99E6E';
      ctx.beginPath();
      ctx.ellipse(0, 4, 6.2, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      [[-6, -3], [-2, -6], [2, -6], [6, -3]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.ellipse(px, py, 2.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }
    case 'bow': {
      ctx.fillStyle = '#F294A8';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -6);
      ctx.lineTo(-9, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(10, -6);
      ctx.lineTo(9, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FAD2DC';
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'crown': {
      ctx.fillStyle = '#F5C451';
      ctx.beginPath();
      ctx.moveTo(-9, 7);
      ctx.lineTo(-10, -5);
      ctx.lineTo(-4, 0);
      ctx.lineTo(0, -8);
      ctx.lineTo(4, 0);
      ctx.lineTo(10, -5);
      ctx.lineTo(9, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'coffee': {
      ctx.fillStyle = '#FFF4E0';
      roundRectPath(ctx, -7, -4, 13, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(7, 2, 3.2, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#8C5B3E';
      ctx.beginPath();
      ctx.ellipse(-0.5, -4, 6.2, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'star': {
      ctx.fillStyle = '#FFE27A';
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const ang = (i * Math.PI) / 5 - Math.PI * 0.5;
        const r = i % 2 === 0 ? 10 : 4.5;
        const px = Math.cos(ang) * r;
        const py = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'blossom': {
      ctx.fillStyle = '#FFB8CC';
      for (let i = 0; i < 5; i += 1) {
        const ang = (i * Math.PI * 2) / 5 - Math.PI * 0.5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(ang) * 5.2, Math.sin(ang) * 5.2, 4.1, 3.1, ang, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#FFE27A';
      ctx.beginPath();
      ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

function renderVinylStickerSvg(stickerId) {
  let art = '';
  switch (stickerId) {
    case 'heart':
      art = `
        <path d="M 0 9 C -9 3 -12 -5 -6 -9 C -2 -11 0 -7 0 -5 C 0 -7 2 -11 6 -9 C 12 -5 9 3 0 9 Z" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="5.2" stroke-linejoin="round"/>
        <path d="M 0 9 C -9 3 -12 -5 -6 -9 C -2 -11 0 -7 0 -5 C 0 -7 2 -11 6 -9 C 12 -5 9 3 0 9 Z" fill="#E86F7A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M -5.4 -5.8 C -4.6 -7.2 -3.1 -7.6 -2 -6.8" fill="none" stroke="#FFFDF7" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
      `;
      break;
    case 'sparkle':
      art = `
        <path d="M 0 -10 Q 2 -2 10 0 Q 2 2 0 10 Q -2 2 -10 0 Q -2 -2 0 -10 Z" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="5" stroke-linejoin="round"/>
        <path d="M 0 -10 Q 2 -2 10 0 Q 2 2 0 10 Q -2 2 -10 0 Q -2 -2 0 -10 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="1.8" fill="#FFFDF7"/>
      `;
      break;
    case 'paw':
      art = `
        <circle cx="0" cy="0.5" r="11.5" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="1.6"/>
        <ellipse cx="0" cy="4" rx="6.2" ry="4.8" fill="#D99E6E" stroke="${INK}" stroke-width="1.8"/>
        <ellipse cx="-6" cy="-3" rx="2.2" ry="2.8" fill="#D99E6E" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="-2" cy="-6" rx="2.2" ry="2.8" fill="#D99E6E" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="2" cy="-6" rx="2.2" ry="2.8" fill="#D99E6E" stroke="${INK}" stroke-width="1.7"/>
        <ellipse cx="6" cy="-3" rx="2.2" ry="2.8" fill="#D99E6E" stroke="${INK}" stroke-width="1.7"/>
      `;
      break;
    case 'bow':
      art = `
        <rect x="-12.5" y="-8.5" width="25" height="17" rx="6" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="1.6"/>
        <path d="M 0 0 L -10 -6 L -9 6 Z" fill="#F294A8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M 0 0 L 10 -6 L 9 6 Z" fill="#F294A8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="3.2" fill="#FAD2DC" stroke="${INK}" stroke-width="1.8"/>
      `;
      break;
    case 'crown':
      art = `
        <path d="M -9 7 L -10 -5 L -4 0 L 0 -8 L 4 0 L 10 -5 L 9 7 Z" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="5" stroke-linejoin="round"/>
        <path d="M -9 7 L -10 -5 L -4 0 L 0 -8 L 4 0 L 10 -5 L 9 7 Z" fill="#F5C451" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
        <circle cx="0" cy="2.6" r="1.4" fill="#E86F7A"/>
      `;
      break;
    case 'coffee':
      art = `
        <rect x="-10" y="-8.5" width="21.5" height="19" rx="6" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="1.6"/>
        <path d="M 6 -1.2 A 3.2 3.2 0 0 1 6 5.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
        <rect x="-7" y="-4" width="13" height="12" rx="3" fill="#FFF4E0" stroke="${INK}" stroke-width="1.9"/>
        <ellipse cx="-0.5" cy="-4" rx="6.2" ry="2.1" fill="#8C5B3E" stroke="${INK}" stroke-width="1.5"/>
      `;
      break;
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i += 1) {
        const ang = (i * Math.PI) / 5 - Math.PI * 0.5;
        const r = i % 2 === 0 ? 10 : 4.5;
        pts.push(`${(Math.cos(ang) * r).toFixed(1)},${(Math.sin(ang) * r).toFixed(1)}`);
      }
      const poly = pts.join(' ');
      art = `
        <polygon points="${poly}" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="4.8" stroke-linejoin="round"/>
        <polygon points="${poly}" fill="#FFE27A" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      `;
      break;
    }
    case 'blossom': {
      const petals = [0, 1, 2, 3, 4].map((i) => {
        const deg = (i * 72) - 90;
        const rad = (deg * Math.PI) / 180;
        const px = (Math.cos(rad) * 5.2).toFixed(1);
        const py = (Math.sin(rad) * 5.2).toFixed(1);
        return `<g transform="translate(${px} ${py}) rotate(${deg})"><ellipse cx="0" cy="0" rx="4.1" ry="3.1" fill="#FFB8CC" stroke="${INK}" stroke-width="1.6"/></g>`;
      }).join('');
      art = `
        <circle cx="0" cy="0" r="11.5" fill="#FFFDF7" stroke="#D9C6B0" stroke-width="1.6"/>
        ${petals}
        <circle cx="0" cy="0" r="2.7" fill="#FFE27A" stroke="${INK}" stroke-width="1.4"/>
      `;
      break;
    }
    default:
      break;
  }
  return `<svg class="pb-vinyl-sticker-svg" width="34" height="34" viewBox="-15 -15 30 30" aria-hidden="true">${art}</svg>`;
}

function renderLayoutDiagramSvg(modeId) {
  if (modeId === 'together') {
    return `
      <svg class="pb-layout-svg" width="22" height="36" viewBox="0 0 22 36" aria-hidden="true">
        <rect x="1" y="1" width="20" height="34" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
        <rect x="3.2" y="3.2" width="15.6" height="6.2" rx="1.4" fill="#FCE2A6" stroke="${INK}" stroke-width="1.2"/>
        <rect x="3.2" y="11" width="15.6" height="6.2" rx="1.4" fill="#FCE2A6" stroke="${INK}" stroke-width="1.2"/>
        <rect x="3.2" y="18.8" width="15.6" height="6.2" rx="1.4" fill="#FCE2A6" stroke="${INK}" stroke-width="1.2"/>
        <rect x="3.2" y="26.6" width="15.6" height="6.2" rx="1.4" fill="#FCE2A6" stroke="${INK}" stroke-width="1.2"/>
      </svg>
    `;
  }
  if (modeId === 'alternating') {
    return `
      <svg class="pb-layout-svg" width="22" height="36" viewBox="0 0 22 36" aria-hidden="true">
        <rect x="1" y="1" width="20" height="34" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
        <rect x="3.2" y="3.2" width="15.6" height="6.2" rx="1.4" fill="#F8C2CC" stroke="${INK}" stroke-width="1.2"/>
        <rect x="3.2" y="11" width="15.6" height="6.2" rx="1.4" fill="#C7E2B8" stroke="${INK}" stroke-width="1.2"/>
        <rect x="3.2" y="18.8" width="7.3" height="6.2" rx="1.2" fill="#F8C2CC" stroke="${INK}" stroke-width="1.1"/>
        <rect x="11.5" y="18.8" width="7.3" height="6.2" rx="1.2" fill="#C7E2B8" stroke="${INK}" stroke-width="1.1"/>
        <rect x="3.2" y="26.6" width="7.3" height="6.2" rx="1.2" fill="#F8C2CC" stroke="${INK}" stroke-width="1.1"/>
        <rect x="11.5" y="26.6" width="7.3" height="6.2" rx="1.2" fill="#C7E2B8" stroke="${INK}" stroke-width="1.1"/>
      </svg>
    `;
  }
  return `
    <svg class="pb-layout-svg" width="22" height="36" viewBox="0 0 22 36" aria-hidden="true">
      <rect x="1" y="1" width="20" height="34" rx="3" fill="#FFFDF7" stroke="${INK}" stroke-width="1.6"/>
      ${[3.2, 11, 18.8, 26.6].map((y) => `
        <rect x="3.2" y="${y}" width="7.3" height="6.2" rx="1.2" fill="#F8C2CC" stroke="${INK}" stroke-width="1.1"/>
        <rect x="11.5" y="${y}" width="7.3" height="6.2" rx="1.2" fill="#C7E2B8" stroke="${INK}" stroke-width="1.1"/>
        <circle cx="11" cy="${(y + 3.1).toFixed(1)}" r="1.25" fill="#E86F7A"/>
      `).join('')}
    </svg>
  `;
}

function renderClothespinSvg() {
  return `
    <svg class="pb-clothespin" width="34" height="48" viewBox="0 0 34 48" aria-hidden="true">
      <ellipse cx="17" cy="44" rx="10" ry="2.4" fill="${INK}" fill-opacity="0.16"/>
      <path d="M 9 3 L 15.5 3 L 16 42 L 10.5 42 Z" fill="#DDA672" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M 18.5 3 L 25 3 L 23.5 42 L 18 42 Z" fill="#EBC08E" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <rect x="7.5" y="18" width="19" height="6.5" rx="2.2" fill="#C8924E" stroke="${INK}" stroke-width="1.8"/>
      <circle cx="17" cy="21.2" r="2.2" fill="#FFE27A" stroke="${INK}" stroke-width="1.5"/>
      <line x1="12" y1="8" x2="12.3" y2="15" stroke="#FFF8EC" stroke-width="1.3" stroke-linecap="round" opacity="0.65"/>
      <line x1="21.5" y1="8" x2="21.2" y2="15" stroke="#FFF8EC" stroke-width="1.3" stroke-linecap="round" opacity="0.7"/>
    </svg>
  `;
}

function renderFilmSwatchThumbSvg(filter) {
  const gradId = `pb_fs_${filter.id}`;
  return `
    <svg class="pb-film-swatch-svg" width="38" height="26" viewBox="0 0 38 26" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${filter.skyA}"/>
          <stop offset="100%" stop-color="${filter.skyB}"/>
        </linearGradient>
      </defs>
      <rect x="0.8" y="0.8" width="36.4" height="24.4" rx="4" fill="url(#${gradId})" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="29" cy="7.5" r="3.4" fill="#FFF8E2" opacity="0.82"/>
      <path d="M 10 24 C 10 18.5 14 16.5 18 16.5 C 22 16.5 26 18.5 26 24 Z" fill="#E88496" stroke="${INK}" stroke-width="1.3"/>
      <circle cx="18" cy="11.5" r="4.4" fill="#FFE4C8" stroke="${INK}" stroke-width="1.3"/>
    </svg>
  `;
}

function renderPaperSwatchPatternSvg(theme) {
  let inner = '';
  if (theme.pattern === 'dots' || theme.pattern === 'polka') {
    const r = theme.pattern === 'polka' ? 2.1 : 1.2;
    inner = `
      <circle cx="8" cy="7" r="${r}" fill="${theme.accent}" fill-opacity="0.45"/>
      <circle cx="20" cy="7" r="${r}" fill="${theme.accent}" fill-opacity="0.45"/>
      <circle cx="14" cy="14" r="${r}" fill="${theme.accent}" fill-opacity="0.45"/>
      <circle cx="26" cy="14" r="${r}" fill="${theme.accent}" fill-opacity="0.45"/>
    `;
  } else if (theme.pattern === 'check') {
    inner = `
      <rect x="2" y="2" width="16" height="8" fill="${theme.accent}" fill-opacity="0.22"/>
      <rect x="18" y="10" width="14" height="9" fill="${theme.accent}" fill-opacity="0.22"/>
    `;
  } else if (theme.pattern === 'stars') {
    inner = `
      <circle cx="9" cy="8" r="1.4" fill="#FFE27A"/>
      <circle cx="24" cy="6" r="1.1" fill="#FFE27A"/>
      <circle cx="18" cy="14" r="1.5" fill="#FFE27A"/>
    `;
  } else if (theme.pattern === 'petals') {
    inner = `
      <ellipse cx="10" cy="8" rx="2.6" ry="1.4" transform="rotate(-24 10 8)" fill="${theme.accent}" fill-opacity="0.55"/>
      <ellipse cx="23" cy="13" rx="2.6" ry="1.4" transform="rotate(20 23 13)" fill="${theme.accent}" fill-opacity="0.55"/>
    `;
  } else if (theme.pattern === 'sprockets') {
    inner = `
      <rect x="3.5" y="4" width="3" height="4" rx="0.8" fill="#FFF4DE" fill-opacity="0.85"/>
      <rect x="3.5" y="12" width="3" height="4" rx="0.8" fill="#FFF4DE" fill-opacity="0.85"/>
      <rect x="27.5" y="4" width="3" height="4" rx="0.8" fill="#FFF4DE" fill-opacity="0.85"/>
      <rect x="27.5" y="12" width="3" height="4" rx="0.8" fill="#FFF4DE" fill-opacity="0.85"/>
    `;
  }
  return `
    <svg class="pb-paper-swatch-svg" width="34" height="20" viewBox="0 0 34 20" aria-hidden="true">
      <rect x="1" y="1" width="32" height="18" rx="3.5" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1.6"/>
      ${inner}
      <rect x="10" y="5" width="14" height="10" rx="2" fill="${theme.cellBg}" stroke="${theme.border}" stroke-width="1.2"/>
    </svg>
  `;
}

function renderSeamGuideSvg(shotIdx) {
  let guideMarkup = '';
  if (shotIdx === 0) {
    // Shot 0: soft eye-level horizontal ticks across the center seam
    guideMarkup = `
      <line x1="28" y1="88" x2="52" y2="88" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
      <line x1="68" y1="88" x2="92" y2="88" stroke="#FFFDF7" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/>
      <path d="M 48 84 L 54 88 L 48 92 M 72 84 L 66 88 L 72 92" fill="none" stroke="#FFE27A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="38" y1="152" x2="82" y2="152" stroke="#FFFDF7" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="3 5" opacity="0.8"/>
    `;
  } else if (shotIdx === 1) {
    // Shot 1: dotted half-heart arch across the center seam so partners form one heart
    guideMarkup = `
      <path d="M 60 156 C 34 138 20 112 31 92 C 39 78 54 82 60 95" fill="none" stroke="#FFE27A" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 5"/>
      <path d="M 60 156 C 86 138 100 112 89 92 C 81 78 66 82 60 95" fill="none" stroke="#FFFDF7" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="5 5"/>
      <circle cx="60" cy="95" r="2.6" fill="#F294A8" stroke="#FFFDF7" stroke-width="1.2"/>
      <circle cx="60" cy="156" r="2.6" fill="#F294A8" stroke="#FFFDF7" stroke-width="1.2"/>
    `;
  } else if (shotIdx === 2) {
    // Shot 2: gentle lean-in shoulder curve across the seam
    guideMarkup = `
      <path d="M 22 172 Q 44 132 58 124" fill="none" stroke="#FFE27A" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 5"/>
      <path d="M 98 172 Q 76 132 62 124" fill="none" stroke="#FFFDF7" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 5"/>
      <path d="M 60 104 C 55 99 52 94 56 91 C 58 89.5 60 91.5 60 93 C 60 91.5 62 89.5 64 91 C 68 94 65 99 60 104 Z" fill="#F294A8" stroke="#FFFDF7" stroke-width="1.3"/>
    `;
  } else {
    // Shot 3: cheek-kiss / wave sparkle markers across the seam
    guideMarkup = `
      <path d="M 42 84 Q 44 92 52 94 Q 44 96 42 104 Q 40 96 32 94 Q 40 92 42 84 Z" fill="#FFE27A" stroke="${INK}" stroke-width="1.2"/>
      <path d="M 78 84 Q 80 92 88 94 Q 80 96 78 104 Q 76 96 68 94 Q 76 92 78 84 Z" fill="#FFFDF7" stroke="${INK}" stroke-width="1.2"/>
      <path d="M 44 126 Q 60 116 76 126" fill="none" stroke="#FFE27A" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 4"/>
    `;
  }
  return `
    <svg class="pb-seam-guide" viewBox="0 0 120 240" aria-hidden="true">
      <line x1="60" y1="10" x2="60" y2="230" stroke="#FFFDF7" stroke-width="1.8" stroke-dasharray="5 6" opacity="0.82"/>
      ${guideMarkup}
    </svg>
  `;
}

function renderChalkPartnerSilhouetteSvg() {
  return `
    <svg class="pb-chalk-silhouette-svg" width="96" height="92" viewBox="0 0 96 92" aria-hidden="true">
      <circle cx="48" cy="34" r="19" fill="none" stroke="#EAD6BE" stroke-width="2.4" stroke-dasharray="5 4"/>
      <path d="M 41 31 Q 43 28 45 31 M 51 31 Q 53 28 55 31" fill="none" stroke="#EAD6BE" stroke-width="2.1" stroke-linecap="round"/>
      <path d="M 42 39 Q 48 44 54 39" fill="none" stroke="#F4C7B8" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 22 82 C 23 63 34 55 48 55 C 62 55 73 63 74 82" fill="none" stroke="#EAD6BE" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="6 4"/>
      <path d="M 73 24 C 69 20 67 16 70 13.5 C 72 12 73.5 13.5 73.5 15 C 73.5 13.5 75 12 77 13.5 C 80 16 77.5 20 73 24 Z" fill="#E88496" fill-opacity="0.72" stroke="#EAD6BE" stroke-width="1.4"/>
    </svg>
  `;
}

function renderVelvetWaitLampSvg() {
  return `
    <svg class="pb-stepping-lamp-svg" width="52" height="52" viewBox="0 0 52 52" aria-hidden="true">
      <circle cx="26" cy="26" r="21" fill="#462C28" stroke="#EAD6BE" stroke-width="2"/>
      <circle cx="26" cy="26" r="11" fill="#98C379" stroke="${INK}" stroke-width="2"/>
      <circle cx="22.5" cy="22.5" r="3" fill="#FFFDF7" opacity="0.8"/>
    </svg>
  `;
}

function renderFountainPenSvg() {
  return `
    <svg class="pb-pen-icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M 17.5 3.5 L 20.5 6.5 L 10.5 16.5 L 5 19 L 7.5 13.5 Z" fill="#E5A952" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M 5 19 L 8.8 15.2" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
      <circle cx="9.6" cy="14.4" r="1.1" fill="${INK}"/>
    </svg>
  `;
}

function renderAvatarStageSvg({
  myLook,
  partnerLook,
  myRole = 'you',
  mode = 'duo',
  exprId = 'happy',
  mirror = false,
  standalone = true,
} = {}) {
  const pleatColors = ['#C84E69', '#DC6882', '#B5405A', '#DF718A', '#C34A65', '#D9647E', '#B03D56', '#DC6A84'];
  const pleatW = CAPTURE_W / pleatColors.length;
  const pleats = pleatColors.map((col, idx) => {
    const x = (idx * pleatW).toFixed(1);
    return `<rect x="${x}" y="0" width="${(pleatW + 0.6).toFixed(1)}" height="156" fill="${col}"/>`;
  }).join('');
  const foldLines = pleatColors.slice(1).map((_, idx) => {
    const x = ((idx + 1) * pleatW).toFixed(1);
    return `<line x1="${x}" y1="0" x2="${x}" y2="156" stroke="#7A2438" stroke-width="1.4" opacity="0.48"/>`;
  }).join('');

  let stageActors = '';
  if (mode === 'together' && partnerLook) {
    const leftWho = 'you';
    const rightWho = 'her';
    const leftLook = myRole === 'you' ? myLook : partnerLook;
    const rightLook = myRole === 'her' ? myLook : partnerLook;
    const leftSvg = renderChibiAvatar(leftLook, {
      who: leftWho,
      expression: myRole === 'you' ? exprId : 'happy',
      seated: true,
      standalone: false,
    });
    const rightSvg = renderChibiAvatar(rightLook, {
      who: rightWho,
      expression: myRole === 'her' ? exprId : 'happy',
      seated: true,
      standalone: false,
    });
    stageActors = `
      <rect x="44" y="148" width="172" height="22" rx="10" fill="#B83B52" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 56 154 L 204 154" stroke="#F49AA8" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      <circle cx="82" cy="159" r="2.1" fill="#7B2234"/>
      <circle cx="130" cy="159" r="2.1" fill="#7B2234"/>
      <circle cx="178" cy="159" r="2.1" fill="#7B2234"/>
      <rect x="74" y="170" width="10" height="26" rx="3" fill="#7C5338" stroke="${INK}" stroke-width="2"/>
      <rect x="176" y="170" width="10" height="26" rx="3" fill="#7C5338" stroke="${INK}" stroke-width="2"/>
      <g transform="translate(24, 30) scale(0.94)">${leftSvg}</g>
      <g transform="translate(124, 30) scale(0.94)">${rightSvg}</g>
    `;
  } else {
    const avatarInner = renderChibiAvatar(myLook, {
      who: myRole,
      expression: exprId,
      seated: true,
      flipX: Boolean(mirror),
      standalone: false,
    });
    stageActors = `
      <rect x="123" y="168" width="14" height="28" rx="3" fill="#8B5E3C" stroke="${INK}" stroke-width="2.2"/>
      <rect x="108" y="191" width="44" height="7" rx="3.5" fill="#C9965B" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="130" cy="156" rx="44" ry="13" fill="#B83B52" stroke="${INK}" stroke-width="2.4"/>
      <ellipse cx="130" cy="153" rx="38" ry="8.5" fill="#D9536D"/>
      <circle cx="114" cy="153" r="1.9" fill="#7B2234"/>
      <circle cx="130" cy="154" r="1.9" fill="#7B2234"/>
      <circle cx="146" cy="153" r="1.9" fill="#7B2234"/>
      <g transform="translate(70, 26) scale(1.0)">${avatarInner}</g>
    `;
  }

  const inner = `
    <defs>
      <radialGradient id="pb_stage_spot" cx="50%" cy="22%" r="68%">
        <stop offset="0%" stop-color="#FFF7DC" stop-opacity="0.44"/>
        <stop offset="65%" stop-color="#FFE3B8" stop-opacity="0.12"/>
        <stop offset="100%" stop-color="#2A1714" stop-opacity="0.22"/>
      </radialGradient>
    </defs>
    ${pleats}
    ${foldLines}
    <rect x="0" y="0" width="${CAPTURE_W}" height="156" fill="url(#pb_stage_spot)"/>
    <rect x="0" y="154" width="${CAPTURE_W}" height="46" fill="#6D4834" stroke="${INK}" stroke-width="2.2"/>
    <line x1="0" y1="160" x2="${CAPTURE_W}" y2="160" stroke="#9C6E52" stroke-width="1.6"/>
    ${stageActors}
  `;

  if (!standalone) return inner;
  return `<svg class="pb-avatar-stage-svg" xmlns="http://www.w3.org/2000/svg" width="${CAPTURE_W}" height="${CAPTURE_H}" viewBox="0 0 ${CAPTURE_W} ${CAPTURE_H}">${inner}</svg>`;
}

export async function renderStripToCanvas(strip, width = STRIP_EXPORT_W, height = STRIP_EXPORT_H) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const scale = width / STRIP_EXPORT_W;
  const theme = getTheme(strip?.frameStyle);
  const mode = normalizeMode(strip?.mode);
  const frames = Array.isArray(strip?.frames) ? strip.frames : createEmptyFrames(POSE_PROMPT_DECKS[0]);
  const stickers = normalizeStickers(strip?.stickers);
  const youName = cleanText(strip?.names?.you || 'Host', 18) || 'Host';
  const herName = cleanText(strip?.names?.her || 'Partner', 18) || 'Partner';

  // Background paper stock
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);

  // Decorative paper stock pattern
  ctx.save();
  if (theme.pattern === 'dots' || theme.pattern === 'polka') {
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = theme.pattern === 'polka' ? 0.16 : 0.1;
    const step = Math.round(52 * scale);
    const rad = Math.round((theme.pattern === 'polka' ? 9 : 4) * scale);
    for (let y = step * 0.5; y < height; y += step) {
      for (let x = step * 0.5; x < width; x += step) {
        ctx.beginPath();
        ctx.arc(x + ((Math.floor(y / step) % 2) * step * 0.5), y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (theme.pattern === 'check') {
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.08;
    const step = Math.round(48 * scale);
    for (let y = 0; y < height; y += step * 2) {
      ctx.fillRect(0, y, width, step);
    }
    for (let x = 0; x < width; x += step * 2) {
      ctx.fillRect(x, 0, step, height);
    }
  } else if (theme.pattern === 'stars') {
    ctx.fillStyle = '#FFE89E';
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 40; i += 1) {
      const sx = ((i * 197 + 41) % 680 + 20) * scale;
      const sy = ((i * 353 + 73) % 2100 + 20) * scale;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 4.5 : 2.5) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme.pattern === 'petals') {
    ctx.fillStyle = '#F7A8BA';
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < 26; i += 1) {
      const px = ((i * 223 + 30) % 660 + 30) * scale;
      const py = ((i * 397 + 60) % 2040 + 40) * scale;
      ctx.beginPath();
      ctx.ellipse(px, py, 12 * scale, 7 * scale, (i * 0.7) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme.pattern === 'sprockets') {
    ctx.fillStyle = '#FFF4DE';
    ctx.globalAlpha = 0.78;
    const holeW = 24 * scale;
    const holeH = 38 * scale;
    for (let y = 52 * scale; y < height - 40 * scale; y += 92 * scale) {
      roundRectPath(ctx, 14 * scale, y, holeW, holeH, 6 * scale);
      ctx.fill();
      roundRectPath(ctx, width - 38 * scale, y, holeW, holeH, 6 * scale);
      ctx.fill();
    }
  }
  ctx.restore();

  // Outer inked border
  const pad = Math.round((theme.pattern === 'sprockets' ? 52 : 36) * scale);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = Math.max(2, 6 * scale);
  roundRectPath(ctx, 10 * scale, 10 * scale, width - 20 * scale, height - 20 * scale, 22 * scale);
  ctx.stroke();

  // Strip header
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.font = `700 ${Math.round(44 * scale)}px "Fredoka", "Nunito", ui-rounded, sans-serif`;
  ctx.fillText('Second Home', width * 0.5, 86 * scale);

  ctx.fillStyle = theme.sub;
  ctx.font = `700 ${Math.round(22 * scale)}px "Nunito", system-ui, sans-serif`;
  ctx.fillText(`${youName}  &  ${herName}`, width * 0.5, 122 * scale);

  // 4 photo frames
  const cellTopStart = 152 * scale;
  const cellGap = 30 * scale;
  const cellW = width - pad * 2;
  const cellH = 420 * scale;
  const halfGap = 10 * scale;
  const halfW = (cellW - halfGap) * 0.5;

  const drawPlaceholderLabel = (label, cx, cyMid) => {
    ctx.fillStyle = theme.sub;
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(22 * scale)}px "Nunito", sans-serif`;
    ctx.fillText(label, cx, cyMid);
  };

  const drawFullFrame = async (src, cy, reservedForName) => {
    ctx.save();
    roundRectPath(ctx, pad, cy, cellW, cellH, 20 * scale);
    ctx.clip();
    if (src) {
      try {
        const img = await loadImage(src);
        drawCoverImage(ctx, img, pad, cy, cellW, cellH, false);
      } catch {
        ctx.fillStyle = theme.cellBg;
        ctx.fillRect(pad, cy, cellW, cellH);
        drawPlaceholderLabel(`Saved for ${reservedForName}`, pad + cellW * 0.5, cy + cellH * 0.5);
      }
    } else {
      ctx.fillStyle = theme.cellBg;
      ctx.fillRect(pad, cy, cellW, cellH);
      drawPlaceholderLabel(`Saved for ${reservedForName}`, pad + cellW * 0.5, cy + cellH * 0.5);
    }
    ctx.restore();
  };

  const drawSplitFrame = async (leftSrc, rightSrc, cy) => {
    // Left half: you
    ctx.save();
    roundRectPath(ctx, pad, cy, halfW, cellH, 16 * scale);
    ctx.clip();
    if (leftSrc) {
      try {
        const img = await loadImage(leftSrc);
        drawCoverImage(ctx, img, pad, cy, halfW, cellH, false);
      } catch {
        ctx.fillStyle = theme.cellBg;
        ctx.fillRect(pad, cy, halfW, cellH);
        drawPlaceholderLabel(`Saved for ${youName}`, pad + halfW * 0.5, cy + cellH * 0.5);
      }
    } else {
      ctx.fillStyle = theme.cellBg;
      ctx.fillRect(pad, cy, halfW, cellH);
      drawPlaceholderLabel(`Saved for ${youName}`, pad + halfW * 0.5, cy + cellH * 0.5);
    }
    ctx.restore();

    // Right half: her
    const rx = pad + halfW + halfGap;
    ctx.save();
    roundRectPath(ctx, rx, cy, halfW, cellH, 16 * scale);
    ctx.clip();
    if (rightSrc) {
      try {
        const img = await loadImage(rightSrc);
        drawCoverImage(ctx, img, rx, cy, halfW, cellH, false);
      } catch {
        ctx.fillStyle = theme.cellBg;
        ctx.fillRect(rx, cy, halfW, cellH);
        drawPlaceholderLabel(`Saved for ${herName}`, rx + halfW * 0.5, cy + cellH * 0.5);
      }
    } else {
      ctx.fillStyle = theme.cellBg;
      ctx.fillRect(rx, cy, halfW, cellH);
      drawPlaceholderLabel(`Saved for ${herName}`, rx + halfW * 0.5, cy + cellH * 0.5);
    }
    ctx.restore();

    // Dotted center seam and mini heart between partners
    ctx.save();
    ctx.strokeStyle = theme.border;
    ctx.setLineDash([8 * scale, 7 * scale]);
    ctx.lineWidth = Math.max(1.5, 3 * scale);
    ctx.beginPath();
    ctx.moveTo(pad + halfW + halfGap * 0.5, cy + 16 * scale);
    ctx.lineTo(pad + halfW + halfGap * 0.5, cy + cellH - 16 * scale);
    ctx.stroke();
    ctx.setLineDash([]);
    drawCanvasSticker(ctx, 'heart', pad + halfW + halfGap * 0.5, cy + cellH * 0.5, 30 * scale, theme.border);
    ctx.restore();
  };

  for (let i = 0; i < 4; i += 1) {
    const f = frames[i] || {};
    const cy = cellTopStart + i * (cellH + cellGap);

    // Cell drop shadow
    ctx.fillStyle = theme.pattern === 'stars' || theme.pattern === 'sprockets'
      ? 'rgba(0,0,0,0.45)'
      : 'rgba(59,40,32,0.22)';
    roundRectPath(ctx, pad + 6 * scale, cy + 7 * scale, cellW, cellH, 20 * scale);
    ctx.fill();

    // Cell base
    ctx.fillStyle = theme.cellBg;
    roundRectPath(ctx, pad, cy, cellW, cellH, 20 * scale);
    ctx.fill();

    if (mode === 'together') {
      const fullSrc = f.full || f.you || f.her || '';
      await drawFullFrame(fullSrc, cy, `${youName} & ${herName}`);
    } else if (mode === 'alternating' && i === 0) {
      if (f.you && f.her) {
        await drawSplitFrame(f.you, f.her, cy);
      } else if (f.you) {
        await drawFullFrame(f.you, cy, youName);
      } else if (f.her) {
        await drawFullFrame(f.her, cy, youName);
      } else {
        await drawFullFrame('', cy, youName);
      }
    } else if (mode === 'alternating' && i === 1) {
      if (f.you && f.her) {
        await drawSplitFrame(f.you, f.her, cy);
      } else if (f.her) {
        await drawFullFrame(f.her, cy, herName);
      } else if (f.you) {
        await drawFullFrame(f.you, cy, herName);
      } else {
        await drawFullFrame('', cy, herName);
      }
    } else {
      await drawSplitFrame(f.you, f.her, cy);
    }

    // Cell border frame
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = Math.max(2, 5 * scale);
    roundRectPath(ctx, pad, cy, cellW, cellH, 20 * scale);
    ctx.stroke();

    // Shot number badge
    ctx.fillStyle = theme.bg;
    roundRectPath(ctx, pad + 14 * scale, cy + 14 * scale, 52 * scale, 34 * scale, 12 * scale);
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, 3 * scale);
    ctx.strokeStyle = theme.border;
    ctx.stroke();
    ctx.fillStyle = theme.text;
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.round(20 * scale)}px "Fredoka", "Nunito", sans-serif`;
    ctx.fillText(`0${i + 1}`, pad + 40 * scale, cy + 38 * scale);
  }

  // Footer handwritten note & date stamp
  const footerTop = cellTopStart + 4 * (cellH + cellGap) + 18 * scale;
  const footerCaption = cleanText(strip?.caption || '', 54) || EXPORT_FALLBACK_CAPTION;
  const roomName = cleanText(strip?.roomLabel || '', 28) || FALLBACK_ROOM_LABEL;
  const dateStr = cleanText(strip?.dateLabel || '', 24) || formatDateLabel(strip?.updatedAt || Date.now());

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.font = `700 ${Math.round(38 * scale)}px "Caveat", "Fredoka", ui-rounded, sans-serif`;
  ctx.fillText(footerCaption, width * 0.5, footerTop + 44 * scale);

  ctx.fillStyle = theme.sub;
  ctx.font = `700 ${Math.round(22 * scale)}px "Nunito", system-ui, sans-serif`;
  ctx.fillText(`${roomName}  |  ${dateStr}`, width * 0.5, footerTop + 92 * scale);

  // Placed vinyl stickers
  stickers.forEach((st) => {
    drawCanvasSticker(
      ctx,
      st.id,
      st.x * width,
      st.y * height,
      (st.size || 1) * 46 * scale,
      theme.border
    );
  });

  return canvas;
}

export function createPhotoBoothController({
  getState,
  getNet,
  getCoop,
  showToast,
  onStripUpdated,
  onPinToScrapbook,
  getDeckBridge,
} = {}) {
  let rootEl = null;
  let videoEl = null;
  let previewCanvas = null;
  let liveSendCanvas = null;
  let stream = null;
  let previewRafId = 0;
  let livePreviewIntervalId = null;
  let countdownTimerId = null;
  let curtainTimerId = null;
  let printFinishTimerId = null;
  let decoratePaintSeq = 0;
  let albumPaintSeq = 0;
  let openFlag = false;
  let destroyed = false;

  const avatarPreviewCache = {
    key: '',
    img: null,
    loadingKey: '',
  };

  const ui = {
    tab: 'shoot', // 'shoot' | 'album'
    mode: 'duo', // 'duo' | 'alternating' | 'together'
    filterId: 'warm_film',
    frameStyle: 'cream_vintage',
    mirror: true,
    seamGuide: true,
    preferAvatarMode: false,
    avatarExpr: 'happy',
    facingMode: 'user',
    hasMultipleCameras: false,
    cameraStatus: 'idle', // 'idle' | 'starting' | 'live' | 'unavailable'
    phase: 'setup', // 'setup' | 'countdown' | 'printing' | 'decorate'
    shotIndex: 0,
    countdownValue: 3,
    promptDeckIdx: 0,
    prompts: [...POSE_PROMPT_DECKS[0]],
    frames: createEmptyFrames(POSE_PROMPT_DECKS[0]),
    stickers: createDefaultStickers(),
    activeStickerId: 'heart',
    caption: DEFAULT_CAPTION,
    editingStripId: '',
    partnerInBooth: false,
    partnerReady: false,
    partnerLiveFrameUrl: '',
    album: [],
    previewStrip: null,
    isPrintingSlide: false,
    isSaving: false,
  };

  function getRoomCode() {
    const net = getNet?.();
    const st = getState?.();
    return String(net?.roomCode || st?.roomCode || 'LOCAL').toUpperCase();
  }

  function getMyRole() {
    const net = getNet?.();
    const st = getState?.();
    return (net?.role || st?.activePov) === 'her' ? 'her' : 'you';
  }

  function getNames() {
    const st = getState?.();
    return {
      you: cleanText(getPartnerDisplayName(st, 'you') || 'Host', 18) || 'Host',
      her: cleanText(getPartnerDisplayName(st, 'her') || 'Partner', 18) || 'Partner',
    };
  }

  function getPartnerName() {
    const myRole = getMyRole();
    const names = getNames();
    return myRole === 'her' ? names.you : names.her;
  }

  function getCurrentRoomLabel() {
    const st = getState?.();
    const room = getRoomConfig(st?.activeRoomId || 'bakery');
    return cleanText(room?.name || FALLBACK_ROOM_LABEL, 28) || FALLBACK_ROOM_LABEL;
  }

  function isDeckSaveAvailable() {
    if (typeof window !== 'undefined' && typeof window.SecondHomeDeckNative?.savePhoto === 'function') {
      return true;
    }
    const bridge = getDeckBridge?.();
    return Boolean(bridge?.active || bridge?.bridgeConnected);
  }

  function isAvatarStageActive() {
    return Boolean(ui.preferAvatarMode || ui.cameraStatus !== 'live');
  }

  function isViewfinderSplit() {
    if (ui.mode === 'duo') return true;
    if (ui.mode === 'alternating' && ui.shotIndex >= 2) return true;
    return false;
  }

  function notifyHostMetadata(counts = {}) {
    const st = getState?.();
    if (st && typeof st === 'object') {
      if (!st.livingHome || typeof st.livingHome !== 'object') st.livingHome = {};
      st.livingHome.photobooth = {
        lastStripId: counts.lastStripId ?? st.livingHome.photobooth?.lastStripId ?? '',
        pendingFrom: counts.pendingFrom ?? '',
        pendingCount: Math.max(0, Number(counts.pendingCount) || 0),
        totalStrips: Math.max(0, Number(counts.totalStrips) || 0),
      };
    }
    onStripUpdated?.(counts);
  }

  function computeLocalCounts(strips) {
    let pendingCount = 0;
    let pendingFrom = '';
    for (const s of strips) {
      if (s?.status === 'waiting_partner') {
        pendingCount += 1;
        if (!pendingFrom && (s.createdBy === 'you' || s.createdBy === 'her')) {
          pendingFrom = s.createdBy;
        }
      }
    }
    return {
      pendingCount,
      pendingFrom,
      totalStrips: strips.length,
    };
  }

  function syncAlbumToStorage(strips) {
    ui.album = strips.slice(0, MAX_LOCAL_STRIPS);
    writeLocalAlbum(getRoomCode(), ui.album);
    const counts = computeLocalCounts(ui.album);
    notifyHostMetadata({
      ...counts,
      lastStripId: ui.album[0]?.id || '',
    });
  }

  async function refreshStrips() {
    const code = getRoomCode();
    const local = readLocalAlbum(code);
    if (local.length > 0 && ui.album.length === 0) {
      ui.album = local;
    }
    const res = await fetchPhotoboothStrips(code);
    if (res && res.ok && Array.isArray(res.strips)) {
      syncAlbumToStorage(res.strips);
    } else if (local.length > 0) {
      const counts = computeLocalCounts(local);
      notifyHostMetadata({ ...counts, lastStripId: local[0]?.id || '' });
    }
    if (openFlag) render();
  }

  function shouldRunLivePreviewStream() {
    if (!openFlag || destroyed) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;
    if (!ui.partnerInBooth) return false;
    if (ui.tab !== 'shoot') return false;
    if (ui.phase !== 'setup' && ui.phase !== 'countdown') return false;
    if (ui.mode !== 'duo' && ui.mode !== 'alternating') return false;
    return true;
  }

  function buildAvatarStageSvgForCapture() {
    const st = getState?.();
    const myRole = getMyRole();
    const otherRole = myRole === 'her' ? 'you' : 'her';
    const myLook = getEffectiveLook(st, myRole);
    const partnerLook = getEffectiveLook(st, otherRole);
    return renderAvatarStageSvg({
      myLook,
      partnerLook,
      myRole,
      mode: ui.mode,
      exprId: ui.avatarExpr,
      mirror: ui.mirror,
      standalone: true,
    });
  }

  function warmAvatarPreviewImage() {
    const st = getState?.();
    const myRole = getMyRole();
    const myLook = getEffectiveLook(st, myRole);
    const key = `${myRole}|${ui.mode}|${ui.avatarExpr}|${ui.mirror ? 1 : 0}|${JSON.stringify(myLook || {})}`;
    if (avatarPreviewCache.key === key && avatarPreviewCache.img) {
      return avatarPreviewCache.img;
    }
    if (avatarPreviewCache.loadingKey === key) {
      return avatarPreviewCache.img;
    }
    avatarPreviewCache.loadingKey = key;
    const svg = buildAvatarStageSvgForCapture();
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    loadImage(encoded)
      .then((img) => {
        avatarPreviewCache.key = key;
        avatarPreviewCache.img = img;
        avatarPreviewCache.loadingKey = '';
      })
      .catch(() => {
        avatarPreviewCache.loadingKey = '';
      });
    return avatarPreviewCache.img;
  }

  function sendOneLivePreviewFrame() {
    if (!shouldRunLivePreviewStream()) {
      stopLivePreviewStream();
      return;
    }
    if (!liveSendCanvas) {
      liveSendCanvas = document.createElement('canvas');
      liveSendCanvas.width = LIVE_PREVIEW_W;
      liveSendCanvas.height = LIVE_PREVIEW_H;
    }
    const ctx = liveSendCanvas.getContext('2d');
    const filter = getFilter(ui.filterId);
    let drew = false;

    if (!ui.preferAvatarMode && ui.cameraStatus === 'live' && previewCanvas && videoEl && stream && videoEl.readyState >= 2) {
      ctx.clearRect(0, 0, LIVE_PREVIEW_W, LIVE_PREVIEW_H);
      ctx.drawImage(previewCanvas, 0, 0, LIVE_PREVIEW_W, LIVE_PREVIEW_H);
      drew = true;
    } else {
      const avatarImg = warmAvatarPreviewImage();
      if (avatarImg) {
        ctx.save();
        try {
          ctx.filter = filter.css || 'none';
        } catch {
          // Ignore unsupported filter assignment
        }
        ctx.drawImage(avatarImg, 0, 0, LIVE_PREVIEW_W, LIVE_PREVIEW_H);
        ctx.restore();
        applyCanvasFilterOverlay(ctx, filter, 0, 0, LIVE_PREVIEW_W, LIVE_PREVIEW_H);
        drew = true;
      }
    }

    if (!drew) return;
    const dataUrl = liveSendCanvas.toDataURL('image/jpeg', 0.42);
    if (dataUrl && dataUrl.length <= LIVE_PREVIEW_MAX_CHARS) {
      getNet?.()?.sendPhotoboothSync?.({ kind: 'live_preview', dataUrl });
    }
  }

  function startLivePreviewStream() {
    if (!shouldRunLivePreviewStream()) {
      stopLivePreviewStream();
      return;
    }
    if (isAvatarStageActive()) {
      warmAvatarPreviewImage();
    }
    if (livePreviewIntervalId !== null) return;
    livePreviewIntervalId = setInterval(sendOneLivePreviewFrame, LIVE_PREVIEW_INTERVAL_MS);
  }

  function stopLivePreviewStream() {
    if (livePreviewIntervalId !== null) {
      clearInterval(livePreviewIntervalId);
      livePreviewIntervalId = null;
    }
  }

  function syncLivePreviewStream() {
    if (shouldRunLivePreviewStream()) startLivePreviewStream();
    else stopLivePreviewStream();
  }

  function stopCamera() {
    if (previewRafId) {
      cancelAnimationFrame(previewRafId);
      previewRafId = 0;
    }
    if (stream) {
      try {
        stream.getTracks().forEach((t) => t.stop());
      } catch {
        // Ignore stop errors
      }
      stream = null;
    }
    if (videoEl) {
      try {
        videoEl.pause();
        videoEl.srcObject = null;
      } catch {
        // Ignore cleanup errors
      }
    }
    if (ui.cameraStatus === 'live' || ui.cameraStatus === 'starting') {
      ui.cameraStatus = 'idle';
    }
  }

  function cancelCountdown() {
    if (countdownTimerId !== null) {
      clearTimeout(countdownTimerId);
      countdownTimerId = null;
    }
  }

  function clearPrintTimer() {
    if (printFinishTimerId !== null) {
      clearTimeout(printFinishTimerId);
      printFinishTimerId = null;
    }
  }

  function drawPreviewFrame() {
    if (
      !openFlag ||
      ui.preferAvatarMode ||
      ui.tab !== 'shoot' ||
      (ui.phase !== 'setup' && ui.phase !== 'countdown')
    ) {
      previewRafId = 0;
      return;
    }
    if (previewCanvas && videoEl && stream && videoEl.readyState >= 2) {
      const ctx = previewCanvas.getContext('2d');
      const filter = getFilter(ui.filterId);
      ctx.save();
      try {
        ctx.filter = filter.css || 'none';
      } catch {
        // Ignore unsupported filter assignment
      }
      drawCoverImage(ctx, videoEl, 0, 0, previewCanvas.width, previewCanvas.height, ui.mirror);
      ctx.restore();
      applyCanvasFilterOverlay(ctx, filter, 0, 0, previewCanvas.width, previewCanvas.height);
    }
    previewRafId = requestAnimationFrame(drawPreviewFrame);
  }

  async function startCamera() {
    if (ui.preferAvatarMode) {
      stopCamera();
      syncLivePreviewStream();
      if (openFlag) render();
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      ui.cameraStatus = 'unavailable';
      syncLivePreviewStream();
      if (openFlag) render();
      return;
    }
    stopCamera();
    ui.cameraStatus = 'starting';
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: ui.facingMode },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      if (!openFlag || destroyed || ui.preferAvatarMode) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = media;
      if (videoEl) {
        videoEl.srcObject = media;
        await videoEl.play().catch(() => {});
      }
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        ui.hasMultipleCameras = devices.filter((d) => d.kind === 'videoinput').length > 1;
      } catch {
        ui.hasMultipleCameras = false;
      }
      ui.cameraStatus = 'live';
      if (!previewRafId) {
        previewRafId = requestAnimationFrame(drawPreviewFrame);
      }
    } catch {
      ui.cameraStatus = 'unavailable';
    }
    syncLivePreviewStream();
    if (openFlag) render();
  }

  function flashShutter() {
    const flashEl = rootEl?.querySelector('#photobooth-flash');
    if (!flashEl) return;
    flashEl.classList.remove('is-flashing');
    void flashEl.offsetWidth;
    flashEl.classList.add('is-flashing');
  }

  function captureCurrentCanvasDataUrl() {
    if (ui.preferAvatarMode) return '';
    if (!videoEl || !stream || videoEl.readyState < 2) return '';
    const snap = document.createElement('canvas');
    snap.width = CAPTURE_W;
    snap.height = CAPTURE_H;
    const ctx = snap.getContext('2d');
    const filter = getFilter(ui.filterId);
    ctx.save();
    try {
      ctx.filter = filter.css || 'none';
    } catch {
      // Ignore unsupported filter assignment
    }
    drawCoverImage(ctx, videoEl, 0, 0, CAPTURE_W, CAPTURE_H, ui.mirror);
    ctx.restore();
    applyCanvasFilterOverlay(ctx, filter, 0, 0, CAPTURE_W, CAPTURE_H);
    return snap.toDataURL('image/jpeg', 0.76);
  }

  async function renderAvatarStageDataUrl() {
    const fullSvg = buildAvatarStageSvgForCapture();
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(fullSvg)}`;
    const img = await loadImage(encoded);
    const snap = document.createElement('canvas');
    snap.width = CAPTURE_W;
    snap.height = CAPTURE_H;
    const ctx = snap.getContext('2d');
    const filter = getFilter(ui.filterId);
    ctx.save();
    try {
      ctx.filter = filter.css || 'none';
    } catch {
      // Ignore unsupported filter assignment
    }
    ctx.drawImage(img, 0, 0, CAPTURE_W, CAPTURE_H);
    ctx.restore();
    applyCanvasFilterOverlay(ctx, filter, 0, 0, CAPTURE_W, CAPTURE_H);
    return snap.toDataURL('image/jpeg', 0.8);
  }

  function storeCapturedDataUrl(idx, dataUrl, fromRemoteRole = null) {
    if (!dataUrl) return;
    const slot = ui.frames[idx];
    if (!slot) return;
    if (ui.mode === 'together') {
      slot.full = dataUrl;
    } else {
      const role = fromRemoteRole || getMyRole();
      slot[role] = dataUrl;
    }
    if (!fromRemoteRole && (ui.mode === 'duo' || ui.mode === 'alternating')) {
      getNet?.()?.sendPhotoboothSync?.({
        kind: 'frame_snap',
        stripId: ui.editingStripId || '',
        index: idx,
        mode: ui.mode,
        filterId: ui.filterId,
        dataUrl,
      });
    }
  }

  function findNextRequiredShotIndex() {
    const myRole = getMyRole();
    for (let i = 0; i < 4; i += 1) {
      if (!isMySlotSatisfied(ui.mode, myRole, i, ui.frames[i])) {
        return i;
      }
    }
    return -1;
  }

  function advanceOrPrint() {
    const nextIdx = findNextRequiredShotIndex();
    if (nextIdx >= 0) {
      ui.shotIndex = nextIdx;
      ui.phase = 'setup';
      syncLivePreviewStream();
      render();
      return;
    }
    // All required frames for this player are captured - slide strip out of developing chute
    ui.phase = 'printing';
    ui.isPrintingSlide = false;
    stopLivePreviewStream();
    stopCamera();
    sound.playBoothPrint?.();
    render();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ui.isPrintingSlide = true;
        const paper = rootEl?.querySelector('.pb-printing-strip');
        if (paper) paper.classList.add('is-printed');
      });
    });
    clearPrintTimer();
    printFinishTimerId = setTimeout(() => {
      printFinishTimerId = null;
      if (!openFlag) return;
      ui.phase = 'decorate';
      render();
      renderLiveDecoratePreview();
    }, 1150);
  }

  function runSingleShotCountdown(idx, syncTriggered = false) {
    cancelCountdown();
    ui.shotIndex = idx;
    ui.phase = 'countdown';
    ui.countdownValue = 3;
    const isSharedSplitShot = ui.mode === 'duo' || (ui.mode === 'alternating' && idx >= 2);
    if (!syncTriggered && ui.partnerInBooth && isSharedSplitShot) {
      getNet?.()?.sendPhotoboothSync?.({
        kind: 'countdown_start',
        startAt: Date.now() + 250,
        prompts: ui.prompts,
        filterId: ui.filterId,
        mode: ui.mode,
        index: idx,
      });
    }
    render();

    const tick = (n) => {
      if (!openFlag || ui.phase !== 'countdown') return;
      ui.countdownValue = n;
      const badge = rootEl?.querySelector('.pb-countdown-num');
      if (badge) {
        badge.textContent = String(n);
        badge.classList.remove('is-pop');
        void badge.offsetWidth;
        badge.classList.add('is-pop');
      }
      sound.playCameraCountdownTick?.(n);
      if (n <= 1) {
        countdownTimerId = setTimeout(async () => {
          countdownTimerId = null;
          if (!openFlag) return;
          flashShutter();
          sound.playCameraShutter?.();
          getDeckBridge?.()?.rumble?.('shutter');
          let dataUrl = captureCurrentCanvasDataUrl();
          if (!dataUrl) {
            try {
              dataUrl = await renderAvatarStageDataUrl();
              showToast?.('Snapped your avatar pose!', { icon: 'photoBooth', tone: 'butter' });
            } catch {
              ui.phase = 'setup';
              render();
              return;
            }
          }
          storeCapturedDataUrl(idx, dataUrl);
          advanceOrPrint();
        }, 760);
      } else {
        countdownTimerId = setTimeout(() => tick(n - 1), 850);
      }
    };
    tick(3);
  }

  async function handleFileUpload(fileList) {
    const files = Array.from(fileList || []).filter((f) => /^image\//i.test(f.type || ''));
    if (files.length === 0) return;
    const filter = getFilter(ui.filterId);

    const slotOrder = [];
    if (files.length === 1) {
      slotOrder.push(ui.shotIndex);
    } else {
      const myRole = getMyRole();
      for (let i = 0; i < 4; i += 1) {
        if (isRoleRequiredOnSlot(ui.mode, myRole, i)) slotOrder.push(i);
      }
      for (let i = 0; i < 4; i += 1) {
        if (!slotOrder.includes(i)) slotOrder.push(i);
      }
    }

    const limit = Math.min(files.length, slotOrder.length);
    for (let i = 0; i < limit; i += 1) {
      const targetIdx = slotOrder[i];
      if (!Number.isInteger(targetIdx) || targetIdx < 0 || targetIdx > 3) break;
      try {
        const rawUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('read_error'));
          reader.readAsDataURL(files[i]);
        });
        const img = await loadImage(rawUrl);
        const snap = document.createElement('canvas');
        snap.width = CAPTURE_W;
        snap.height = CAPTURE_H;
        const ctx = snap.getContext('2d');
        ctx.save();
        try {
          ctx.filter = filter.css || 'none';
        } catch {
          // Ignore unsupported filter assignment
        }
        drawCoverImage(ctx, img, 0, 0, CAPTURE_W, CAPTURE_H, false);
        ctx.restore();
        applyCanvasFilterOverlay(ctx, filter, 0, 0, CAPTURE_W, CAPTURE_H);
        const outUrl = snap.toDataURL('image/jpeg', 0.76);
        flashShutter();
        sound.playCameraShutter?.();
        storeCapturedDataUrl(targetIdx, outUrl);
      } catch {
        showToast?.('Could not read one of the selected photos.', { icon: 'close', tone: 'rose' });
      }
    }
    advanceOrPrint();
  }

  function buildStripPayload(statusOverride = '') {
    const myRole = getMyRole();
    const otherRole = myRole === 'her' ? 'you' : 'her';
    const complete = isWholeStripComplete(ui.frames, ui.mode);
    const status = statusOverride || (complete ? 'complete' : 'waiting_partner');
    const id = ui.editingStripId || `pb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    const cleanedCaption = cleanText(ui.caption, 60);
    return {
      id,
      mode: ui.mode,
      status,
      role: myRole,
      createdBy: ui.editingStripId ? (ui.album.find((s) => s.id === ui.editingStripId)?.createdBy || otherRole) : myRole,
      frameStyle: ui.frameStyle,
      filterId: ui.filterId,
      caption: cleanedCaption || EXPORT_FALLBACK_CAPTION,
      names: getNames(),
      roomLabel: getCurrentRoomLabel(),
      dateLabel: formatDateLabel(Date.now()),
      stickers: normalizeStickers(ui.stickers),
      frames: ui.frames.map((f) => ({
        you: f.you || '',
        her: f.her || '',
        full: f.full || '',
        prompt: cleanText(f.prompt, 44),
      })),
    };
  }

  async function saveCurrentStrip(statusOverride = '') {
    if (ui.isSaving) return;
    ui.isSaving = true;
    render();
    const payload = buildStripPayload(statusOverride);
    const res = await savePhotoboothStrip(getRoomCode(), payload);
    let saved = payload;
    if (res && res.ok && res.strip) {
      saved = res.strip;
      const merged = [saved, ...ui.album.filter((s) => s.id !== saved.id)].slice(0, MAX_LOCAL_STRIPS);
      syncAlbumToStorage(merged);
    } else {
      saved.updatedAt = Date.now();
      saved.createdAt = saved.createdAt || saved.updatedAt;
      const merged = [saved, ...ui.album.filter((s) => s.id !== saved.id)].slice(0, MAX_LOCAL_STRIPS);
      syncAlbumToStorage(merged);
    }

    // Daily first-strip coin reward
    const bonusKey = `${DAILY_BONUS_KEY}${getRoomCode()}_${todayKey()}`;
    try {
      if (!window.localStorage.getItem(bonusKey)) {
        window.localStorage.setItem(bonusKey, '1');
        const st = getState?.();
        if (st && typeof st === 'object') {
          st.coins = Math.max(0, Number(st.coins || 0)) + 15;
        }
      }
    } catch {
      // Ignore storage errors
    }

    const partnerName = getPartnerName();
    ui.isSaving = false;
    ui.editingStripId = saved.id;
    sound.coinClink?.();
    if (saved.status === 'waiting_partner') {
      showToast?.(`Left your half-strip in the tray for ${partnerName}!`, {
        icon: 'photoBooth',
        tone: 'butter',
        duration: 3400,
      });
    } else {
      showToast?.('Tucked your strip into the Photo Box!', {
        icon: 'filmStrip',
        tone: 'matcha',
        duration: 3400,
      });
    }
    ui.tab = 'album';
    ui.previewStrip = saved;
    stopLivePreviewStream();
    render();
  }

  function triggerBrowserDownload(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function downloadStripImage(strip) {
    const targetStrip = strip || buildStripPayload();
    const canvas = await renderStripToCanvas(targetStrip, STRIP_EXPORT_W, STRIP_EXPORT_H);
    const dataUrl = canvas.toDataURL('image/png');
    triggerBrowserDownload(dataUrl, `SecondHome-Strip-${Date.now()}.png`);
    showToast?.('Saved your photo strip to your device!', { icon: 'check', tone: 'matcha' });
  }

  async function saveStripToDeck(strip) {
    const targetStrip = strip || buildStripPayload();
    const canvas = await renderStripToCanvas(targetStrip, STRIP_EXPORT_W, STRIP_EXPORT_H);
    const dataUrl = canvas.toDataURL('image/png');
    const filename = `SecondHome-Strip-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.png`;

    if (typeof window !== 'undefined' && typeof window.SecondHomeDeckNative?.savePhoto === 'function') {
      try {
        const nativeRes = await window.SecondHomeDeckNative.savePhoto(dataUrl, filename);
        if (nativeRes !== false && (!nativeRes || nativeRes.ok !== false)) {
          showToast?.('Saved to your Steam Deck Pictures folder!', {
            icon: 'check',
            tone: 'matcha',
            duration: 3600,
          });
          return true;
        }
      } catch {
        // Fall through to localhost Deck bridge
      }
    }

    const bridge = getDeckBridge?.();
    if (typeof bridge?.savePhotoToDeck === 'function') {
      try {
        const res = await bridge.savePhotoToDeck(dataUrl, filename);
        if (res && res.ok) {
          showToast?.('Saved to your Steam Deck Pictures folder!', {
            icon: 'check',
            tone: 'matcha',
            duration: 3600,
          });
          return true;
        }
      } catch {
        // Fall through to browser download
      }
    }

    triggerBrowserDownload(dataUrl, filename);
    showToast?.('Saved via browser downloads instead.', {
      icon: 'exportSave',
      tone: 'butter',
      duration: 3400,
    });
    return false;
  }

  async function pinStripToScrapbook(strip) {
    const targetStrip = strip || buildStripPayload();
    const miniCanvas = await renderStripToCanvas(targetStrip, 240, 720);
    const thumb = miniCanvas.toDataURL('image/jpeg', 0.74);
    onPinToScrapbook?.({
      id: targetStrip.id,
      caption: targetStrip.caption || DEFAULT_CAPTION,
      dateLabel: targetStrip.dateLabel || formatDateLabel(Date.now()),
      roomLabel: targetStrip.roomLabel || getCurrentRoomLabel(),
      thumb,
    });
    showToast?.('Hung your photo strip on the room wall!', { icon: 'heart', tone: 'butter' });
  }

  async function renderLiveDecoratePreview() {
    const targetCanvas = rootEl?.querySelector('#pb-decorate-canvas');
    if (!targetCanvas) return;
    const seq = ++decoratePaintSeq;
    const rendered = await renderStripToCanvas(buildStripPayload(), DECORATE_CANVAS_W, DECORATE_CANVAS_H);
    if (seq !== decoratePaintSeq) return;
    const liveEl = rootEl?.querySelector('#pb-decorate-canvas');
    if (!liveEl) return;
    const ctx = liveEl.getContext('2d');
    ctx.clearRect(0, 0, liveEl.width, liveEl.height);
    ctx.drawImage(rendered, 0, 0, liveEl.width, liveEl.height);
  }

  async function renderAlbumPreviewCanvas(strip) {
    const holder = rootEl?.querySelector('#pb-album-big-preview');
    if (!holder || !strip) return;
    const seq = ++albumPaintSeq;
    const canvas = await renderStripToCanvas(strip, 300, 900);
    if (seq !== albumPaintSeq) return;
    const currentHolder = rootEl?.querySelector('#pb-album-big-preview');
    if (!currentHolder) return;
    canvas.className = 'pb-live-strip-canvas';
    currentHolder.innerHTML = '';
    currentHolder.appendChild(canvas);
  }

  function placeStickerAtNormalized(nx, ny) {
    const x = clamp(Number(nx) || 0.5, 0.02, 0.98);
    const y = clamp(Number(ny) || 0.5, 0.015, 0.985);
    let hitIdx = -1;
    let bestDist = Infinity;
    ui.stickers.forEach((st, idx) => {
      const d = Math.hypot(st.x - x, st.y - y);
      if (d <= 0.07 && d < bestDist) {
        bestDist = d;
        hitIdx = idx;
      }
    });

    if (hitIdx >= 0) {
      ui.stickers = ui.stickers.filter((_, idx) => idx !== hitIdx);
    } else {
      const nextSticker = {
        id: ui.activeStickerId || 'heart',
        x: Number(x.toFixed(4)),
        y: Number(y.toFixed(4)),
        size: 1,
      };
      const base = ui.stickers.length >= MAX_STICKERS
        ? ui.stickers.slice(ui.stickers.length - (MAX_STICKERS - 1))
        : ui.stickers;
      ui.stickers = [...base, nextSticker];
    }

    if (openFlag && ui.tab === 'shoot' && ui.phase === 'decorate') {
      const clearBtn = rootEl?.querySelector('.pb-clear-stickers');
      if (clearBtn) clearBtn.disabled = ui.stickers.length === 0;
      renderLiveDecoratePreview();
    }
    return true;
  }

  function stampActiveStickerInNextFreeSpot(stickerId) {
    const sid = stickerId || ui.activeStickerId || 'heart';
    let chosen = DEFAULT_STICKER_ANCHORS[0];
    for (const anchor of DEFAULT_STICKER_ANCHORS) {
      const occupied = ui.stickers.some((st) => Math.hypot(st.x - anchor.x, st.y - anchor.y) < 0.055);
      if (!occupied) {
        chosen = anchor;
        break;
      }
    }
    const base = ui.stickers.length >= MAX_STICKERS
      ? ui.stickers.slice(ui.stickers.length - (MAX_STICKERS - 1))
      : ui.stickers;
    ui.stickers = [
      ...base,
      { id: sid, x: chosen.x, y: chosen.y, size: 1 },
    ];
    if (openFlag && ui.tab === 'shoot' && ui.phase === 'decorate') {
      const clearBtn = rootEl?.querySelector('.pb-clear-stickers');
      if (clearBtn) clearBtn.disabled = ui.stickers.length === 0;
      renderLiveDecoratePreview();
    }
  }

  function startCompleteWaitingStrip(strip) {
    if (!strip) return;
    cancelCountdown();
    clearPrintTimer();
    ui.editingStripId = strip.id;
    ui.mode = normalizeMode(strip.mode);
    ui.frameStyle = strip.frameStyle || 'cream_vintage';
    ui.filterId = strip.filterId || 'warm_film';
    ui.caption = cleanText(strip.caption || DEFAULT_CAPTION, 60) || DEFAULT_CAPTION;
    const loadedStickers = normalizeStickers(strip.stickers);
    ui.stickers = loadedStickers.length > 0 ? loadedStickers : createDefaultStickers();
    ui.frames = [0, 1, 2, 3].map((i) => ({
      you: strip.frames?.[i]?.you || '',
      her: strip.frames?.[i]?.her || '',
      full: strip.frames?.[i]?.full || '',
      prompt: cleanText(strip.frames?.[i]?.prompt, 44) || POSE_PROMPT_DECKS[0][i],
    }));
    ui.prompts = ui.frames.map((f) => f.prompt);
    const nextIdx = findNextRequiredShotIndex();
    ui.shotIndex = nextIdx >= 0 ? nextIdx : 0;
    ui.tab = 'shoot';
    ui.phase = 'setup';
    ui.previewStrip = null;
    render();
    startCamera();
    syncLivePreviewStream();
  }

  function resetNewShoot() {
    cancelCountdown();
    clearPrintTimer();
    ui.editingStripId = '';
    ui.frames = createEmptyFrames(ui.prompts);
    ui.stickers = createDefaultStickers();
    ui.caption = DEFAULT_CAPTION;
    const nextIdx = findNextRequiredShotIndex();
    ui.shotIndex = nextIdx >= 0 ? nextIdx : 0;
    ui.phase = 'setup';
    ui.isPrintingSlide = false;
    ui.previewStrip = null;
    ui.tab = 'shoot';
    render();
    startCamera();
    syncLivePreviewStream();
  }

  function renderPartnerHalfHtml(partnerName, partnerShotUrl) {
    if (partnerShotUrl) {
      return `
        <div class="pb-partner-match is-captured">
          <img src="${partnerShotUrl}" alt="${esc(partnerName)}'s pose for frame ${ui.shotIndex + 1}">
          <span class="pb-partner-match-tag">${esc(partnerName)}'s pose</span>
        </div>
      `;
    }
    if (ui.partnerInBooth && ui.partnerLiveFrameUrl) {
      return `
        <div class="pb-partner-match is-live-feed">
          <img id="pb-partner-live-img" src="${ui.partnerLiveFrameUrl}" alt="Live partner view">
          <span class="pb-partner-match-tag pb-partner-live-badge is-live">
            <span class="pb-live-dot" aria-hidden="true"></span>${esc(partnerName)} LIVE
          </span>
        </div>
      `;
    }
    if (ui.partnerInBooth) {
      return `
        <div class="pb-partner-match is-stepping-in">
          <img id="pb-partner-live-img" alt="Live partner view" hidden>
          <div class="pb-partner-stepping-in">
            ${renderVelvetWaitLampSvg()}
            <p>${esc(partnerName)} is stepping in...</p>
          </div>
          <span class="pb-partner-match-tag pb-partner-live-badge is-live" hidden>
            <span class="pb-live-dot" aria-hidden="true"></span>${esc(partnerName)} LIVE
          </span>
        </div>
      `;
    }
    return `
      <div class="pb-partner-match is-async-note">
        <div class="pb-async-silhouette">
          ${renderChalkPartnerSilhouetteSvg()}
          <p class="pb-taped-note">${esc(partnerName)}'s half - leave this strip in the tray and they can match your 4 poses later.</p>
        </div>
      </div>
    `;
  }

  function renderMyLivePaneHtml({ myRole, otherRole, names, partnerShotUrl, showAvatarStage }) {
    const st = getState?.();
    const myLook = getEffectiveLook(st, myRole);
    const partnerLook = getEffectiveLook(st, otherRole);
    const filter = getFilter(ui.filterId);
    const isPartnerSoloSlot =
      ui.mode === 'alternating' &&
      ((ui.shotIndex === 0 && myRole === 'her') || (ui.shotIndex === 1 && myRole === 'you'));
    const partnerName = names[otherRole];

    return `
      <div class="pb-live-pane">
        <canvas id="pb-live-canvas" width="480" height="360" ${showAvatarStage ? 'hidden' : ''}></canvas>
        ${showAvatarStage ? `
          <div class="pb-avatar-stage" data-filter="${esc(ui.filterId)}">
            <div class="pb-avatar-backdrop" style="${filter.css && filter.css !== 'none' ? `filter:${filter.css};` : ''}">
              ${renderAvatarStageSvg({
                myLook,
                partnerLook,
                myRole,
                mode: ui.mode,
                exprId: ui.avatarExpr,
                mirror: ui.mirror,
                standalone: true,
              })}
              ${filter.tint ? `<div class="pb-avatar-tint" style="background:${filter.tint};" aria-hidden="true"></div>` : ''}
            </div>
            <p class="pb-avatar-stage-note">No webcam switched on - posing your avatars! Load a real photo anytime.</p>
            <div class="pb-avatar-expr-bar" role="group" aria-label="Avatar expression">
              ${AVATAR_STAGE_EXPRESSIONS.map((item) => `
                <button type="button" class="pb-avatar-expr-btn ${ui.avatarExpr === item.id ? 'is-active' : ''}" data-pb="set-avatar-expr" data-expr="${item.id}" aria-pressed="${ui.avatarExpr === item.id}">
                  ${esc(item.label)}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${isPartnerSoloSlot && (partnerShotUrl || ui.partnerInBooth) ? `
          <div class="pb-solo-turn-pip">
            ${partnerShotUrl
              ? `<img src="${partnerShotUrl}" alt="${esc(partnerName)}'s solo frame">`
              : `<img id="pb-partner-live-img" src="${ui.partnerLiveFrameUrl || ''}" alt="Live partner view" ${ui.partnerLiveFrameUrl ? '' : 'hidden'}>`}
            <span class="pb-solo-turn-label">${partnerShotUrl ? `${esc(partnerName)}'s solo frame ready` : `${esc(partnerName)}'s solo turn`}</span>
          </div>
        ` : ''}
        ${ui.mode === 'alternating' && ui.shotIndex < 2 && !isPartnerSoloSlot ? `
          <span class="pb-solo-owner-pill">${esc(names[myRole])}'s solo frame</span>
        ` : ''}
        ${ui.mode === 'alternating' && ui.shotIndex < 2 && isPartnerSoloSlot && !partnerShotUrl && !ui.partnerInBooth ? `
          <span class="pb-solo-owner-pill">Saved for ${esc(partnerName)} - or snap solo</span>
        ` : ''}
      </div>
    `;
  }

  function renderHangingCellInner(frame, idx, names) {
    const split = isFrameSplitForMode(ui.mode, idx, frame);
    const shortYou = names.you.slice(0, 8);
    const shortHer = names.her.slice(0, 8);
    if (!split) {
      let src = '';
      let emptyLabel = shortYou;
      if (ui.mode === 'together') {
        src = frame.full || frame.you || frame.her || '';
        emptyLabel = 'Open';
      } else if (idx === 0) {
        src = frame.you || frame.her || '';
        emptyLabel = shortYou;
      } else {
        src = frame.her || frame.you || '';
        emptyLabel = shortHer;
      }
      return `
        <div class="pb-hanging-full">
          ${src ? `<img src="${src}" alt="Frame ${idx + 1}">` : `<span>${esc(emptyLabel)}</span>`}
        </div>
      `;
    }
    return `
      <div class="pb-hanging-split">
        <div class="pb-hanging-half">
          ${frame.you ? `<img src="${frame.you}" alt="${esc(names.you)}">` : `<span>${esc(shortYou)}</span>`}
        </div>
        <div class="pb-hanging-half">
          ${frame.her ? `<img src="${frame.her}" alt="${esc(names.her)}">` : `<span>${esc(shortHer)}</span>`}
        </div>
      </div>
    `;
  }

  function renderHtml() {
    const myRole = getMyRole();
    const otherRole = myRole === 'her' ? 'you' : 'her';
    const names = getNames();
    const partnerName = names[otherRole];
    const deckSaveReady = isDeckSaveAvailable();
    const pendingForMeList = ui.album.filter(
      (s) => s?.status === 'waiting_partner' && s.createdBy !== myRole
    );
    const pendingForMe = pendingForMeList.length;
    const waitingForMe = pendingForMeList[0] || null;
    const curFrame = ui.frames[ui.shotIndex] || ui.frames[0];
    const partnerShotUrl = curFrame?.[otherRole] || '';
    const theme = getTheme(ui.frameStyle);
    const showAvatarStage = isAvatarStageActive();
    const splitView = isViewfinderSplit();

    let tallyClass = 'is-ready';
    let tallyText = '2-camera studio ready';
    if (ui.partnerInBooth) {
      tallyClass = 'is-live';
      tallyText = `${partnerName} is in the booth with you!`;
    } else if (pendingForMe > 0) {
      tallyClass = 'is-waiting';
      tallyText = `${pendingForMe} ${pendingForMe === 1 ? 'half-strip' : 'half-strips'} waiting in tray`;
    }

    const topBar = `
      <header class="pb-header">
        <div class="pb-marquee">
          <span class="pb-marquee-icon">${renderIcon('photoBooth', 20)}</span>
          <h2 class="pb-marquee-title">THE NOOK PHOTO BOOTH</h2>
        </div>
        <div class="pb-tally ${tallyClass}" role="status">
          <span class="pb-tally-lamp" aria-hidden="true"></span>
          <span class="pb-tally-text">${esc(tallyText)}</span>
        </div>
        <div class="pb-header-right">
          <div class="pb-tabs" role="tablist" aria-label="Booth Sections">
            <button type="button" role="tab" aria-selected="${ui.tab === 'shoot'}" class="pb-tab-btn ${ui.tab === 'shoot' ? 'is-active' : ''}" data-pb="tab-shoot">Inside Booth</button>
            <button type="button" role="tab" aria-selected="${ui.tab === 'album'}" class="pb-tab-btn ${ui.tab === 'album' ? 'is-active' : ''}" data-pb="tab-album">Photo Box (${ui.album.length})</button>
          </div>
          <button type="button" class="pb-close-btn" data-pb="close" aria-label="Close Photo Booth">${renderIcon('close', 16)}</button>
        </div>
      </header>
    `;

    let body = '';
    if (ui.tab === 'album') {
      const pendingList = ui.album.filter((s) => s.status === 'waiting_partner');
      const doneList = ui.album.filter((s) => s.status !== 'waiting_partner');
      const activePreview = ui.previewStrip || doneList[0] || pendingList[0] || null;
      const activeCreatorName = activePreview ? (names[activePreview.createdBy] || partnerName) : partnerName;

      body = `
        <div class="pb-album-layout">
          <div class="pb-album-grid-col">
            ${pendingList.length > 0 ? `
              <div class="pb-album-section">
                <div class="pb-section-label">Half-Strips in Tray</div>
                <div class="pb-strip-cards">
                  ${pendingList.map((s) => `
                    <div class="pb-strip-card ${activePreview?.id === s.id ? 'is-selected' : ''}" data-pb="select-strip" data-strip-id="${esc(s.id)}">
                      <div class="pb-mini-frames">
                        ${[0, 1, 2, 3].map((i) => {
                          const src = s.frames?.[i]?.you || s.frames?.[i]?.her || s.frames?.[i]?.full || '';
                          return `<div class="pb-mini-cell">${src ? `<img src="${src}" alt="Frame ${i + 1}">` : ''}</div>`;
                        }).join('')}
                      </div>
                      <div class="pb-card-meta">
                        <strong>${esc(s.caption || EXPORT_FALLBACK_CAPTION)}</strong>
                        <span>Left by ${esc(names[s.createdBy] || partnerName)}</span>
                        <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-pb="complete-strip" data-strip-id="${esc(s.id)}">
                          Match Their 4 Poses
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="pb-album-section">
              <div class="pb-section-label">Photo Box Keepsakes</div>
              ${doneList.length === 0 ? `
                <div class="pb-empty-card">
                  ${renderIcon('filmStrip', 30)}
                  <p>Your Photo Box is empty right now. Step inside the curtain and snap your first 4-frame strip together.</p>
                  <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-pb="new-shoot">Step Inside Booth</button>
                </div>
              ` : `
                <div class="pb-strip-cards">
                  ${doneList.map((s) => `
                    <div class="pb-strip-card ${activePreview?.id === s.id ? 'is-selected' : ''}" data-pb="select-strip" data-strip-id="${esc(s.id)}">
                      <div class="pb-mini-frames">
                        ${[0, 1, 2, 3].map((i) => {
                          const f = s.frames?.[i] || {};
                          const src = f.full || f.you || f.her || '';
                          return `<div class="pb-mini-cell">${src ? `<img src="${src}" alt="Frame ${i + 1}">` : ''}</div>`;
                        }).join('')}
                      </div>
                      <div class="pb-card-meta">
                        <strong>${esc(s.caption || EXPORT_FALLBACK_CAPTION)}</strong>
                        <span>${esc(s.dateLabel || '')}</span>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>
          </div>

          <div class="pb-album-preview-col">
            ${activePreview ? `
              <div class="pb-album-pin-wrap">
                ${renderClothespinSvg()}
                <div id="pb-album-big-preview" class="pb-preview-canvas-host"></div>
              </div>
              <div class="pb-action-stack">
                ${activePreview.status === 'waiting_partner' ? `
                  <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--butter" data-pb="complete-strip" data-strip-id="${esc(activePreview.id)}">
                    ${renderIcon('photoBooth', 15)} Complete ${esc(activeCreatorName)}'s Strip
                  </button>
                ` : ''}
                ${deckSaveReady ? `
                  <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--sky" data-pb="save-deck-preview">
                    ${renderIcon('gamepad', 15)} Save to Deck Photos
                  </button>
                ` : ''}
                <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--matcha" data-pb="download-preview">
                  ${renderIcon('exportSave', 15)} Save Photo Strip
                </button>
                <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-pb="pin-preview">
                  ${renderIcon('pin', 15)} Hang on Our Wall
                </button>
                <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--ghost" data-pb="delete-preview" data-strip-id="${esc(activePreview.id)}">
                  Remove From Photo Box
                </button>
              </div>
            ` : `
              <div class="pb-empty-card"><p>Pick any photo strip from the box to inspect, hang on your wall, or save.</p></div>
            `}
          </div>
        </div>
      `;
    } else if (ui.phase === 'printing') {
      const stripStyle = `--strip-bg:${theme.bg}; --strip-border:${theme.border}; --strip-accent:${theme.accent}; --strip-text:${theme.text}; --strip-cell:${theme.cellBg};`;
      body = `
        <div class="pb-printing-stage">
          <div class="pb-dispense-machine">
            <div class="pb-dispense-slot-label">Warming the chemicals...</div>
            <div class="pb-dispense-slot"></div>
            <div class="pb-dispense-chute">
              <div class="pb-printing-strip pb-dispense-paper ${ui.isPrintingSlide ? 'is-printed' : ''}" style="${stripStyle}">
                <strong>Second Home</strong>
                <div class="pb-printing-cells">
                  ${[0, 1, 2, 3].map((i) => renderHangingCellInner(ui.frames[i] || {}, i, names)).join('')}
                </div>
                <span>${esc(names.you)} &amp; ${esc(names.her)}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (ui.phase === 'decorate') {
      const stripComplete = isWholeStripComplete(ui.frames, ui.mode);
      const activeStickerObj = STICKER_PRESETS.find((s) => s.id === ui.activeStickerId) || STICKER_PRESETS[0];
      body = `
        <div class="pb-decorate-layout">
          <div class="pb-craft-mat">
            <div class="pb-craft-strip-holder">
              ${renderClothespinSvg()}
              <canvas id="pb-decorate-canvas" class="pb-live-strip-canvas" width="${DECORATE_CANVAS_W}" height="${DECORATE_CANVAS_H}" aria-label="Interactive photo strip - tap to place or peel stickers"></canvas>
            </div>
            <p class="pb-craft-hint">Tap the strip to stick ${esc(activeStickerObj.label)} - tap a sticker to peel it off</p>
          </div>

          <div class="pb-decorate-controls pb-decorate-controls-col">
            <div class="pb-ctrl-group">
              <div class="pb-section-label">Paper Stock</div>
              <div class="pb-paper-grid pb-theme-swatches" role="radiogroup" aria-label="Paper Stock">
                ${STRIP_THEMES.map((t) => {
                  const active = ui.frameStyle === t.id;
                  return `
                    <button type="button" class="pb-paper-swatch ${active ? 'is-active' : ''}" data-pb="set-theme" data-theme="${t.id}" data-pattern="${t.pattern}" aria-pressed="${active}" style="--paper-bg:${t.bg}; --paper-border:${t.border}; --paper-accent:${t.accent}; --paper-text:${t.text}; --paper-cell:${t.cellBg};">
                      ${renderPaperSwatchPatternSvg(t)}
                      <span class="pb-paper-swatch-name">${esc(t.label)}</span>
                      ${active ? '<span class="pb-dog-ear" aria-hidden="true"></span>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="pb-ctrl-group">
              <div class="pb-section-head">
                <span class="pb-section-label">Peel &amp; Stick</span>
                <button type="button" class="pb-clear-stickers" data-pb="clear-stickers" ${ui.stickers.length === 0 ? 'disabled' : ''}>Clear</button>
              </div>
              <div class="pb-sticker-sheet" role="group" aria-label="Vinyl Stickers">
                ${STICKER_PRESETS.map((s) => {
                  const selected = ui.activeStickerId === s.id;
                  return `
                    <button type="button" class="pb-vinyl-sticker ${selected ? 'is-selected' : ''}" data-pb="select-sticker" data-sticker="${s.id}" aria-label="${esc(s.label)}" title="${esc(s.label)} - select, or click again to stamp in margin">
                      ${renderVinylStickerSvg(s.id)}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="pb-ctrl-group">
              <label class="pb-section-label" for="pb-caption-input">Handwritten Note</label>
              <div class="pb-pen-note-wrap">
                ${renderFountainPenSvg()}
                <input id="pb-caption-input" class="pb-pen-note pb-caption-input" type="text" maxlength="60" value="${esc(ui.caption)}" placeholder="Write a note or date...">
              </div>
            </div>

            <div class="pb-keepsake-grid">
              <button type="button" class="pb-keepsake-btn pb-keepsake-btn--primary cozy-btn cozy-btn--sm cozy-btn--butter" data-pb="save-strip" ${ui.isSaving ? 'disabled' : ''}>
                ${renderIcon('check', 15)}
                <span>${stripComplete ? 'Tuck Into Photo Box' : `Leave Half-Strip for ${esc(partnerName)}`}</span>
              </button>
              <button type="button" class="pb-keepsake-btn cozy-btn cozy-btn--sm cozy-btn--rose" data-pb="pin-current">
                ${renderIcon('pin', 15)}
                <span>Hang on Our Wall</span>
              </button>
              ${deckSaveReady ? `
                <button type="button" class="pb-keepsake-btn cozy-btn cozy-btn--sm cozy-btn--sky" data-pb="save-deck-current">
                  ${renderIcon('gamepad', 15)}
                  <span>Save to Deck Photos</span>
                </button>
              ` : `
                <button type="button" class="pb-keepsake-btn cozy-btn cozy-btn--sm cozy-btn--matcha" data-pb="download-current">
                  ${renderIcon('exportSave', 15)}
                  <span>Save Photo Strip</span>
                </button>
              `}
              <button type="button" class="pb-keepsake-btn cozy-btn cozy-btn--sm cozy-btn--ghost" data-pb="new-shoot">
                ${renderIcon('undo', 15)}
                <span>Start a Fresh Strip</span>
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      // Shooting phase ('setup' | 'countdown')
      const myPaneHtml = renderMyLivePaneHtml({
        myRole,
        otherRole,
        names,
        partnerShotUrl,
        showAvatarStage,
      });
      const partnerPaneHtml = splitView ? renderPartnerHalfHtml(partnerName, partnerShotUrl) : '';
      const orderedHalves = splitView
        ? (myRole === 'you' ? `${myPaneHtml}${partnerPaneHtml}` : `${partnerPaneHtml}${myPaneHtml}`)
        : myPaneHtml;
      const stripVars = `--strip-bg:${theme.bg}; --strip-border:${theme.border}; --strip-accent:${theme.accent}; --strip-text:${theme.text}; --strip-sub:${theme.sub}; --strip-cell:${theme.cellBg};`;

      body = `
        <div class="pb-shoot-layout">
          <div class="pb-camera-col">
            <div class="pb-layout-row" role="radiogroup" aria-label="Strip Combination Mode">
              ${STRIP_LAYOUT_MODES.map((m) => {
                const active = ui.mode === m.id;
                return `
                  <button type="button" class="pb-layout-card ${active ? 'is-active' : ''}" data-pb="set-mode" data-mode="${m.id}" aria-pressed="${active}">
                    ${renderLayoutDiagramSvg(m.id)}
                    <span class="pb-layout-copy">
                      <strong class="pb-layout-title">${esc(m.title)}</strong>
                      <span class="pb-layout-sub">${esc(m.subtitle)}</span>
                    </span>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="pb-viewfinder-housing">
              <span class="pb-corner-mark pb-corner-mark--tl" aria-hidden="true"></span>
              <span class="pb-corner-mark pb-corner-mark--tr" aria-hidden="true"></span>
              <span class="pb-corner-mark pb-corner-mark--bl" aria-hidden="true"></span>
              <span class="pb-corner-mark pb-corner-mark--br" aria-hidden="true"></span>

              <div class="pb-prompt-tape">
                <span class="pb-shot-badge">0${ui.shotIndex + 1} / 04</span>
                <span class="pb-prompt-text">${esc(ui.prompts[ui.shotIndex] || POSE_PROMPT_DECKS[0][ui.shotIndex])}</span>
                <button type="button" class="pb-prompt-shuffle pb-mini-icon-btn" data-pb="shuffle-prompts" title="Shuffle pose deck" aria-label="Shuffle pose deck">
                  ${renderIcon('dice', 14)}
                </button>
              </div>

              <div class="pb-viewfinder ${splitView ? 'is-split-match' : 'is-full-frame'}" data-mode="${esc(ui.mode)}" data-role="${esc(myRole)}">
                ${orderedHalves}
                ${splitView && ui.seamGuide ? renderSeamGuideSvg(ui.shotIndex) : ''}
                ${ui.phase === 'countdown' ? `
                  <div class="pb-countdown-overlay">
                    <div class="pb-countdown-num is-pop">${ui.countdownValue}</div>
                  </div>
                ` : ''}
                <div id="photobooth-flash" class="pb-flash-overlay" aria-hidden="true"></div>
              </div>
            </div>

            <div class="pb-control-deck">
              <div class="pb-rocker-group">
                <button type="button" class="pb-rocker-switch ${ui.mirror ? 'is-on' : ''}" data-pb="toggle-mirror" aria-pressed="${ui.mirror}" title="Mirror camera">
                  <span class="pb-rocker-led" aria-hidden="true"></span>
                  <span class="pb-rocker-label">Mirror</span>
                </button>
                <button type="button" class="pb-rocker-switch ${ui.seamGuide ? 'is-on' : ''}" data-pb="toggle-seam-guide" aria-pressed="${ui.seamGuide}" title="Show center-seam pose alignment guide">
                  <span class="pb-rocker-led" aria-hidden="true"></span>
                  <span class="pb-rocker-label">Seam Guide</span>
                </button>
              </div>

              <div class="pb-shutter-housing">
                <button type="button" class="pb-round-shutter" data-pb="snap-shot" ${ui.phase === 'countdown' ? 'disabled' : ''} aria-label="Snap frame ${ui.shotIndex + 1}" title="Snap frame ${ui.shotIndex + 1}">
                  <span class="pb-round-shutter-inner">${renderIcon('shutter', 24)}</span>
                </button>
              </div>

              <div class="pb-body-switches">
                <button type="button" class="pb-body-switch" data-pb="trigger-upload" title="Load 1 to 4 photos from your device">
                  ${renderIcon('uploadPhoto', 14)}
                  <span>Load Photos</span>
                </button>
                <button type="button" class="pb-body-switch ${showAvatarStage ? 'is-active' : ''}" data-pb="toggle-avatar-mode" aria-pressed="${showAvatarStage}" title="${showAvatarStage ? 'Switch to live webcam' : 'Switch to illustrated avatar stage'}">
                  ${renderIcon(showAvatarStage ? 'camera' : 'faceSticker', 14)}
                  <span>${showAvatarStage ? 'Webcam' : 'Avatar'}</span>
                </button>
                ${ui.hasMultipleCameras && !showAvatarStage ? `
                  <button type="button" class="pb-body-switch" data-pb="flip-camera" title="Flip camera">
                    ${renderIcon('flipCamera', 14)}
                    <span>Flip Cam</span>
                  </button>
                ` : ''}
              </div>
            </div>

            <div class="pb-film-strip-bar" role="radiogroup" aria-label="Film Stock">
              ${PHOTO_FILTERS.map((f) => {
                const active = ui.filterId === f.id;
                return `
                  <button type="button" class="pb-film-swatch ${active ? 'is-active' : ''}" data-pb="set-filter" data-filter="${f.id}" aria-pressed="${active}">
                    <span class="pb-film-swatch-thumb" style="${f.css && f.css !== 'none' ? `filter:${f.css};` : ''}">
                      ${renderFilmSwatchThumbSvg(f)}
                    </span>
                    <span class="pb-film-swatch-label">${esc(f.label)}</span>
                  </button>
                `;
              }).join('')}
            </div>

            <input id="pb-file-input" type="file" accept="image/*" multiple hidden>
          </div>

          <aside class="pb-hanging-rail">
            <div class="pb-section-label">Developing Strip</div>
            <div class="pb-hanging-rig">
              ${renderClothespinSvg()}
              <div class="pb-hanging-strip" data-pattern="${esc(theme.pattern)}" style="${stripVars}">
                <div class="pb-hanging-strip-head">Second Home</div>
                <div class="pb-hanging-frames">
                  ${[0, 1, 2, 3].map((i) => {
                    const f = ui.frames[i] || {};
                    const active = i === ui.shotIndex;
                    const myHasPhoto = ui.mode === 'together' ? Boolean(f.full) : Boolean(f[myRole]);
                    const theirHasPhoto = ui.mode !== 'together' ? Boolean(f[otherRole]) : false;
                    return `
                      <div class="pb-hanging-frame ${active ? 'is-active' : ''} ${myHasPhoto ? 'is-filled' : ''}" data-pb="select-shot" data-shot="${i}" role="button" tabindex="0" aria-label="Select frame ${i + 1}">
                        <span class="pb-hanging-idx">0${i + 1}</span>
                        ${renderHangingCellInner(f, i, names)}
                        ${myHasPhoto ? `
                          <button type="button" class="pb-redo-stamp" data-pb="retake-shot" data-shot="${i}" title="Redo frame ${i + 1}">Redo</button>
                        ` : ''}
                        ${!myHasPhoto && theirHasPhoto ? `<span class="pb-match-dot">Match</span>` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>
                <div class="pb-hanging-strip-foot">${esc(names.you)} &amp; ${esc(names.her)}</div>
              </div>
            </div>

            ${waitingForMe && !ui.editingStripId ? `
              <button type="button" class="pb-waiting-tag" data-pb="complete-strip" data-strip-id="${esc(waitingForMe.id)}">
                <span class="pb-waiting-tag-pin" aria-hidden="true">${renderIcon('pin', 14)}</span>
                <span class="pb-waiting-tag-copy">
                  <strong>Half-strip from ${esc(partnerName)}</strong>
                  <span>Tap to match their 4 poses</span>
                </span>
              </button>
            ` : ''}
          </aside>
        </div>
      `;
    }

    return `
      <div class="pb-backdrop" data-pb="close"></div>
      <div class="pb-card" role="document">
        <div class="pb-curtain pb-curtain--left" aria-hidden="true"></div>
        <div class="pb-curtain pb-curtain--right" aria-hidden="true"></div>
        ${topBar}
        <div class="pb-body">${body}</div>
      </div>
    `;
  }

  function bindDynamicElements() {
    if (!rootEl) return;
    previewCanvas = rootEl.querySelector('#pb-live-canvas');

    if (ui.tab === 'shoot' && (ui.phase === 'setup' || ui.phase === 'countdown')) {
      if (!ui.preferAvatarMode && stream && previewCanvas && !previewRafId) {
        previewRafId = requestAnimationFrame(drawPreviewFrame);
      }
      if (isAvatarStageActive()) {
        warmAvatarPreviewImage();
      }
    } else if (ui.tab === 'shoot' && ui.phase === 'decorate') {
      renderLiveDecoratePreview();
    } else if (ui.tab === 'album' && ui.previewStrip) {
      renderAlbumPreviewCanvas(ui.previewStrip);
    } else if (ui.tab === 'album' && ui.album.length > 0) {
      ui.previewStrip = ui.album[0];
      renderAlbumPreviewCanvas(ui.previewStrip);
    }

    const fileInput = rootEl.querySelector('#pb-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        handleFileUpload(e.target?.files);
        e.target.value = '';
      });
    }

    const capInput = rootEl.querySelector('#pb-caption-input');
    if (capInput) {
      capInput.addEventListener('input', (e) => {
        ui.caption = stripForbiddenGlyphs(e.target?.value || '').slice(0, 60);
        renderLiveDecoratePreview();
      });
      capInput.addEventListener('change', (e) => {
        ui.caption = cleanText(e.target?.value || '', 60);
        renderLiveDecoratePreview();
      });
    }

    const decCanvas = rootEl.querySelector('#pb-decorate-canvas');
    if (decCanvas) {
      decCanvas.addEventListener('click', (e) => {
        const rect = decCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        placeStickerAtNormalized(nx, ny);
      });
    }
  }

  function render() {
    if (!rootEl || !openFlag) return;
    rootEl.innerHTML = renderHtml();
    bindDynamicElements();
  }

  function switchTab(nextTab) {
    const normalized = nextTab === 'album' || nextTab === 'box' ? 'album' : 'shoot';
    if (normalized === 'album') {
      cancelCountdown();
      clearPrintTimer();
      stopLivePreviewStream();
      stopCamera();
      ui.tab = 'album';
      if (!ui.previewStrip && ui.album.length > 0) {
        ui.previewStrip = ui.album[0];
      }
      if (openFlag) render();
    } else {
      ui.tab = 'shoot';
      if (openFlag) {
        render();
        if (ui.phase === 'setup' && !ui.preferAvatarMode) {
          startCamera();
        }
        syncLivePreviewStream();
      }
    }
    return ui.tab;
  }

  function cycleFilter(delta = 1) {
    const step = Number(delta) < 0 ? -1 : 1;
    const curIdx = PHOTO_FILTERS.findIndex((f) => f.id === ui.filterId);
    const nextIdx = ((curIdx >= 0 ? curIdx : 0) + step + PHOTO_FILTERS.length) % PHOTO_FILTERS.length;
    ui.filterId = PHOTO_FILTERS[nextIdx].id;
    if (openFlag) render();
    return ui.filterId;
  }

  function cyclePaperTheme(delta = 1) {
    const step = Number(delta) < 0 ? -1 : 1;
    const curIdx = STRIP_THEMES.findIndex((t) => t.id === ui.frameStyle);
    const nextIdx = ((curIdx >= 0 ? curIdx : 0) + step + STRIP_THEMES.length) % STRIP_THEMES.length;
    ui.frameStyle = STRIP_THEMES[nextIdx].id;
    if (openFlag) {
      render();
      if (ui.phase === 'decorate') renderLiveDecoratePreview();
    }
    return ui.frameStyle;
  }

  function shufflePrompts() {
    ui.promptDeckIdx = (ui.promptDeckIdx + 1) % POSE_PROMPT_DECKS.length;
    ui.prompts = [...POSE_PROMPT_DECKS[ui.promptDeckIdx]];
    ui.frames.forEach((f, idx) => {
      f.prompt = ui.prompts[idx];
    });
    if (openFlag) render();
    return [...ui.prompts];
  }

  function handleClick(e) {
    const btn = e.target?.closest?.('[data-pb]');
    if (!btn) return;
    const act = btn.getAttribute('data-pb');
    if (!act) return;

    switch (act) {
      case 'close':
        close();
        break;
      case 'tab-shoot':
        switchTab('shoot');
        break;
      case 'tab-album':
        switchTab('album');
        break;
      case 'set-mode': {
        const nextMode = normalizeMode(btn.getAttribute('data-mode'));
        if (ui.mode !== nextMode) {
          ui.mode = nextMode;
          const nextShot = findNextRequiredShotIndex();
          if (nextShot >= 0) ui.shotIndex = nextShot;
          getNet?.()?.sendPhotoboothSync?.({ kind: 'mode_change', mode: ui.mode });
          syncLivePreviewStream();
        }
        render();
        break;
      }
      case 'set-filter':
        ui.filterId = btn.getAttribute('data-filter') || 'natural';
        render();
        break;
      case 'set-theme':
        ui.frameStyle = btn.getAttribute('data-theme') || 'cream_vintage';
        render();
        break;
      case 'select-sticker': {
        const sid = btn.getAttribute('data-sticker');
        if (!sid || !STICKER_PRESETS.some((s) => s.id === sid)) break;
        if (ui.activeStickerId === sid || e.shiftKey) {
          ui.activeStickerId = sid;
          stampActiveStickerInNextFreeSpot(sid);
          render();
        } else {
          ui.activeStickerId = sid;
          render();
        }
        break;
      }
      case 'clear-stickers':
        ui.stickers = [];
        render();
        break;
      case 'shuffle-prompts':
        shufflePrompts();
        break;
      case 'toggle-mirror':
        ui.mirror = !ui.mirror;
        if (isAvatarStageActive()) warmAvatarPreviewImage();
        render();
        break;
      case 'toggle-seam-guide':
        ui.seamGuide = !ui.seamGuide;
        render();
        break;
      case 'toggle-avatar-mode':
        if (isAvatarStageActive()) {
          ui.preferAvatarMode = false;
          startCamera();
        } else {
          ui.preferAvatarMode = true;
          stopCamera();
          warmAvatarPreviewImage();
          syncLivePreviewStream();
          render();
        }
        break;
      case 'set-avatar-expr': {
        const expr = btn.getAttribute('data-expr');
        if (expr && AVATAR_STAGE_EXPRESSIONS.some((item) => item.id === expr)) {
          ui.avatarExpr = expr;
          warmAvatarPreviewImage();
          render();
        }
        break;
      }
      case 'flip-camera':
        ui.facingMode = ui.facingMode === 'user' ? 'environment' : 'user';
        ui.preferAvatarMode = false;
        startCamera();
        break;
      case 'trigger-upload':
        rootEl?.querySelector('#pb-file-input')?.click();
        break;
      case 'snap-shot':
        if (ui.phase === 'setup') runSingleShotCountdown(ui.shotIndex, false);
        break;
      case 'snap-avatar':
        (async () => {
          flashShutter();
          sound.playCameraShutter?.();
          const url = await renderAvatarStageDataUrl();
          showToast?.('Snapped your avatar pose!', { icon: 'photoBooth', tone: 'butter' });
          storeCapturedDataUrl(ui.shotIndex, url);
          advanceOrPrint();
        })();
        break;
      case 'select-shot': {
        const idx = Number(btn.getAttribute('data-shot'));
        if (Number.isInteger(idx) && idx >= 0 && idx < 4 && ui.phase === 'setup') {
          ui.shotIndex = idx;
          render();
        }
        break;
      }
      case 'retake-shot': {
        e.stopPropagation();
        const idx = Number(btn.getAttribute('data-shot'));
        if (Number.isInteger(idx) && idx >= 0 && idx < 4) {
          const role = getMyRole();
          if (ui.mode === 'together') ui.frames[idx].full = '';
          else ui.frames[idx][role] = '';
          ui.shotIndex = idx;
          ui.phase = 'setup';
          if (ui.mode === 'duo' || ui.mode === 'alternating') {
            getNet?.()?.sendPhotoboothSync?.({ kind: 'frame_retake', index: idx });
          }
          render();
          if (!ui.preferAvatarMode) startCamera();
          syncLivePreviewStream();
        }
        break;
      }
      case 'save-strip':
        saveCurrentStrip();
        break;
      case 'download-current':
        downloadStripImage(buildStripPayload());
        break;
      case 'save-deck-current':
        saveStripToDeck(buildStripPayload());
        break;
      case 'pin-current':
        pinStripToScrapbook(buildStripPayload());
        break;
      case 'new-shoot':
        resetNewShoot();
        break;
      case 'select-strip': {
        const sid = btn.getAttribute('data-strip-id');
        const found = ui.album.find((s) => s.id === sid);
        if (found) {
          ui.previewStrip = found;
          render();
        }
        break;
      }
      case 'complete-strip': {
        e.stopPropagation();
        const sid = btn.getAttribute('data-strip-id');
        const found = ui.album.find((s) => s.id === sid);
        if (found) startCompleteWaitingStrip(found);
        break;
      }
      case 'download-preview':
        if (ui.previewStrip) downloadStripImage(ui.previewStrip);
        break;
      case 'save-deck-preview':
        if (ui.previewStrip) saveStripToDeck(ui.previewStrip);
        break;
      case 'pin-preview':
        if (ui.previewStrip) pinStripToScrapbook(ui.previewStrip);
        break;
      case 'delete-preview': {
        const sid = btn.getAttribute('data-strip-id');
        if (!sid) break;
        (async () => {
          await deletePhotoboothStrip(getRoomCode(), sid);
          const next = ui.album.filter((s) => s.id !== sid);
          syncAlbumToStorage(next);
          ui.previewStrip = next[0] || null;
          render();
          showToast?.('Removed strip from Photo Box.', { icon: 'close', tone: 'butter' });
        })();
        break;
      }
      default:
        break;
    }
  }

  function handleKeyDown(e) {
    if (!openFlag) return;
    if (e.key === 'Enter' || e.key === ' ') {
      const frameEl = e.target?.closest?.('.pb-hanging-frame[data-pb="select-shot"]');
      if (frameEl && e.target === frameEl) {
        e.preventDefault();
        const idx = Number(frameEl.getAttribute('data-shot'));
        if (Number.isInteger(idx) && idx >= 0 && idx < 4 && ui.phase === 'setup') {
          ui.shotIndex = idx;
          render();
        }
      }
    }
  }

  function handleVisibilityChange() {
    if (!openFlag) return;
    if (document.hidden) {
      cancelCountdown();
      stopLivePreviewStream();
      stopCamera();
    } else if (ui.tab === 'shoot' && ui.phase === 'setup') {
      if (!ui.preferAvatarMode) startCamera();
      syncLivePreviewStream();
    }
  }

  function ensureRoot() {
    rootEl = document.getElementById('photobooth-overlay');
    if (!rootEl) {
      rootEl = document.createElement('section');
      rootEl.id = 'photobooth-overlay';
      rootEl.className = 'photobooth-overlay';
      rootEl.hidden = true;
      rootEl.setAttribute('role', 'dialog');
      rootEl.setAttribute('aria-modal', 'true');
      rootEl.setAttribute('aria-label', 'The Nook Photo Booth');
      document.body.appendChild(rootEl);
    } else {
      rootEl.setAttribute('aria-label', 'The Nook Photo Booth');
    }
    if (!rootEl.dataset.pbBound) {
      rootEl.dataset.pbBound = '1';
      rootEl.addEventListener('click', handleClick);
      rootEl.addEventListener('keydown', handleKeyDown);
    }
    if (!videoEl) {
      videoEl = document.createElement('video');
      videoEl.muted = true;
      videoEl.playsInline = true;
      videoEl.setAttribute('playsinline', '');
      videoEl.autoplay = true;
    }
  }

  function open(opts = {}) {
    if (destroyed) return;
    ensureRoot();
    openFlag = true;
    ui.tab = opts.tab === 'album' ? 'album' : 'shoot';
    ui.phase = 'setup';
    ui.isPrintingSlide = false;
    const nextShot = findNextRequiredShotIndex();
    if (nextShot >= 0) ui.shotIndex = nextShot;
    rootEl.hidden = false;
    rootEl.classList.remove('is-curtains-open');
    render();
    getCoop?.()?.setPaused?.(true);
    sound.playFabricRustle?.();
    if (curtainTimerId) clearTimeout(curtainTimerId);
    curtainTimerId = setTimeout(() => {
      if (rootEl && openFlag) rootEl.classList.add('is-curtains-open');
    }, 30);
    getNet?.()?.sendPhotoboothSync?.({ kind: 'join', mode: ui.mode });
    refreshStrips();
    if (ui.tab === 'shoot') {
      startCamera();
      syncLivePreviewStream();
    }
  }

  function close() {
    if (!openFlag) return;
    openFlag = false;
    cancelCountdown();
    clearPrintTimer();
    stopLivePreviewStream();
    stopCamera();
    ui.partnerLiveFrameUrl = '';
    if (curtainTimerId) {
      clearTimeout(curtainTimerId);
      curtainTimerId = null;
    }
    if (rootEl) {
      rootEl.classList.remove('is-curtains-open');
      rootEl.hidden = true;
      rootEl.innerHTML = '';
    }
    previewCanvas = null;
    getNet?.()?.sendPhotoboothSync?.({ kind: 'leave' });
    getCoop?.()?.setPaused?.(false);
  }

  function handleWsEvent(evt) {
    const p = evt?.payload || evt || {};
    const kind = String(p.kind || '').toLowerCase();
    const myRole = getMyRole();
    const fromRole = evt?.role === 'her' || p.role === 'her' ? 'her' : 'you';
    if (fromRole === myRole && kind !== 'strip_saved' && kind !== 'strip_deleted') return;

    switch (kind) {
      case 'join': {
        const wasIn = ui.partnerInBooth;
        ui.partnerInBooth = true;
        if (p.mode && !ui.editingStripId) {
          ui.mode = normalizeMode(p.mode);
        }
        if (openFlag) {
          getNet?.()?.sendPhotoboothSync?.({ kind: 'presence_ack', mode: ui.mode });
          if (!wasIn) {
            showToast?.(`${getPartnerName()} stepped into the booth with you!`, {
              icon: 'photoBooth',
              tone: 'butter',
            });
          }
          syncLivePreviewStream();
          render();
        }
        break;
      }
      case 'presence_ack':
        if (!ui.partnerInBooth) {
          ui.partnerInBooth = true;
          syncLivePreviewStream();
          if (openFlag) render();
        }
        break;
      case 'leave':
        ui.partnerInBooth = false;
        ui.partnerReady = false;
        ui.partnerLiveFrameUrl = '';
        stopLivePreviewStream();
        if (openFlag) render();
        break;
      case 'mode_change': {
        const nextMode = normalizeMode(p.mode);
        if (ui.mode !== nextMode) {
          ui.mode = nextMode;
          const nextShot = findNextRequiredShotIndex();
          if (nextShot >= 0) ui.shotIndex = nextShot;
          syncLivePreviewStream();
          if (openFlag) render();
        }
        break;
      }
      case 'live_preview': {
        if (
          typeof p.dataUrl !== 'string' ||
          !p.dataUrl.startsWith('data:image/') ||
          p.dataUrl.length > 22000
        ) {
          break;
        }
        ui.partnerLiveFrameUrl = p.dataUrl;
        if (!ui.partnerInBooth) {
          ui.partnerInBooth = true;
          syncLivePreviewStream();
        }
        if (openFlag && rootEl) {
          const liveImg = rootEl.querySelector('#pb-partner-live-img');
          if (liveImg) {
            liveImg.src = p.dataUrl;
            if (liveImg.hidden) {
              liveImg.hidden = false;
              const waitCard = rootEl.querySelector('.pb-partner-stepping-in');
              if (waitCard) waitCard.hidden = true;
              const liveBadge = rootEl.querySelector('.pb-partner-live-badge');
              if (liveBadge) liveBadge.hidden = false;
            }
          } else if (ui.tab === 'shoot' && (ui.phase === 'setup' || ui.phase === 'countdown')) {
            render();
          }
        }
        break;
      }
      case 'ready':
        ui.partnerReady = Boolean(p.ready);
        if (openFlag) render();
        break;
      case 'countdown_start':
        if (openFlag && ui.tab === 'shoot' && ui.phase === 'setup') {
          if (Array.isArray(p.prompts) && p.prompts.length === 4) {
            ui.prompts = p.prompts.map((pr, idx) => cleanText(pr, 44) || POSE_PROMPT_DECKS[0][idx]);
            ui.frames.forEach((f, idx) => { f.prompt = ui.prompts[idx]; });
          }
          if (p.filterId && PHOTO_FILTERS.some((f) => f.id === p.filterId)) {
            ui.filterId = p.filterId;
          }
          if (p.mode) ui.mode = normalizeMode(p.mode);
          runSingleShotCountdown(Number.isInteger(p.index) ? clamp(p.index, 0, 3) : ui.shotIndex, true);
        }
        break;
      case 'frame_snap':
        if (
          openFlag &&
          Number.isInteger(p.index) &&
          p.index >= 0 &&
          p.index < 4 &&
          typeof p.dataUrl === 'string' &&
          p.dataUrl.startsWith('data:image/')
        ) {
          storeCapturedDataUrl(p.index, p.dataUrl, fromRole);
          if (ui.tab === 'shoot' && ui.phase === 'setup') render();
          else if (ui.tab === 'shoot' && ui.phase === 'decorate') {
            render();
            renderLiveDecoratePreview();
          }
        }
        break;
      case 'frame_retake':
        if (openFlag && Number.isInteger(p.index) && p.index >= 0 && p.index < 4) {
          ui.frames[p.index][fromRole] = '';
          if (ui.tab === 'shoot') render();
        }
        break;
      case 'strip_saved':
      case 'strip_deleted':
        notifyHostMetadata({
          pendingCount: Number(p.pendingCount || 0),
          pendingFrom: p.pendingFrom || '',
          totalStrips: Number(p.totalStrips || 0),
          lastStripId: p.stripId || '',
        });
        if (openFlag) {
          refreshStrips();
        } else if (kind === 'strip_saved' && p.status === 'waiting_partner' && p.updatedBy !== myRole) {
          showToast?.(`${getPartnerName()} left a half-strip waiting in the Photo Booth tray!`, {
            icon: 'photoBooth',
            tone: 'butter',
            duration: 3800,
          });
        }
        break;
      default:
        break;
    }
  }

  function triggerPrimaryShutter() {
    if (!openFlag) return false;
    if (ui.tab === 'shoot' && ui.phase === 'setup') {
      runSingleShotCountdown(ui.shotIndex, false);
      return true;
    }
    return false;
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  return {
    open,
    close,
    isOpen: () => openFlag,
    isDecorating: () => Boolean(openFlag && ui.tab === 'shoot' && ui.phase === 'decorate'),
    handleWsEvent,
    refreshStrips,
    triggerPrimaryShutter,
    cycleFilter,
    cyclePaperTheme,
    switchTab,
    placeStickerAtNormalized,
    shufflePrompts,
    destroy() {
      destroyed = true;
      close();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (rootEl) {
        rootEl.removeEventListener('click', handleClick);
        rootEl.removeEventListener('keydown', handleKeyDown);
        delete rootEl.dataset.pbBound;
      }
    },
  };
}
