// Second Home v27 (5.14.0): Realistic 2-Player Couple Photo Booth (4-Photo Strip)
// Supports live camera preview, 2-device real-time synchronized duo shoots,
// async pass-the-booth waiting strips, 1-camera Together mode, real-photo uploads,
// optional chibi avatar fallback, 7 Canvas2D film filters, 6 paper strip themes,
// 8 hand-inked stickers, thermal print dispense animation, high-res 720x2160 export,
// and direct Save to Steam Deck Pictures.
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
const CAPTURE_W = 260;
const CAPTURE_H = 200;
const STRIP_EXPORT_W = 720;
const STRIP_EXPORT_H = 2160;
const DAILY_BONUS_KEY = 'sh_photobooth_bonus_';

const PHOTO_FILTERS = [
  { id: 'natural', label: 'Crisp', css: 'none', tint: '' },
  { id: 'warm_film', label: 'Warm Film', css: 'contrast(1.06) saturate(1.12) brightness(1.04)', tint: 'rgba(255, 198, 128, 0.14)' },
  { id: 'peach_glow', label: 'Peach Glow', css: 'contrast(1.03) saturate(1.1) brightness(1.07)', tint: 'rgba(255, 166, 176, 0.16)' },
  { id: 'sakura', label: 'Sakura', css: 'contrast(0.98) saturate(1.06) brightness(1.08)', tint: 'rgba(252, 188, 212, 0.2)' },
  { id: 'cozy_sepia', label: 'Cafe Sepia', css: 'sepia(0.55) contrast(1.05) brightness(1.02)', tint: 'rgba(186, 138, 86, 0.1)' },
  { id: 'dreamy', label: 'Creamy', css: 'contrast(0.93) saturate(0.95) brightness(1.12)', tint: 'rgba(255, 246, 224, 0.18)' },
  { id: 'classic_bw', label: 'Silver B&W', css: 'grayscale(1) contrast(1.15) brightness(1.03)', tint: '' },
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
  { id: 'paw', label: 'Paw', color: '#C98A5C' },
  { id: 'bow', label: 'Ribbon', color: '#F294A8' },
  { id: 'crown', label: 'Crown', color: '#F2BC46' },
  { id: 'coffee', label: 'Latte', color: '#8C5B3E' },
  { id: 'star', label: 'Star', color: '#FFE27A' },
  { id: 'blossom', label: 'Blossom', color: '#FFB0C6' },
];

const POSE_PROMPT_DECKS = [
  ['Big Cozy Smile', 'Make Half a Heart', 'Silly Cheeky Face', 'Blow a Kiss or Peace'],
  ['Warm Hug Pose', 'Twin Wink & Grin', 'Chin on Hands', 'Final Star Shot'],
  ['Surprise Face', 'Cool Sunglasses Vibe', 'Heart Above Head', 'Sweetest Laugh'],
  ['Nose Boop Time', 'Sleepy Yawn Pose', 'Cheek Puff Face', 'Bye-Bye Wave'],
];

const AVATAR_EXPRESSIONS = ['smile', 'wink', 'laugh', 'blush'];

function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanText(val, maxLen = 60) {
  return String(val || '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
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

function drawCanvasSticker(ctx, stickerId, cx, cy, size = 28, themeBorder = '#3B2820') {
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

export async function renderStripToCanvas(strip, width = STRIP_EXPORT_W, height = STRIP_EXPORT_H) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const scale = width / STRIP_EXPORT_W;
  const theme = getTheme(strip?.frameStyle);
  const mode = strip?.mode === 'together' ? 'together' : 'duo';
  const frames = Array.isArray(strip?.frames) ? strip.frames : createEmptyFrames(POSE_PROMPT_DECKS[0]);
  const stickers = Array.isArray(strip?.stickers) ? strip.stickers : [];

  // Background paper
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative background pattern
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

  // Outer comic border
  const pad = Math.round((theme.pattern === 'sprockets' ? 52 : 36) * scale);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = Math.max(2, 6 * scale);
  roundRectPath(ctx, 10 * scale, 10 * scale, width - 20 * scale, height - 20 * scale, 22 * scale);
  ctx.stroke();

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.font = `700 ${Math.round(44 * scale)}px "Fredoka", "Nunito", ui-rounded, sans-serif`;
  ctx.fillText('Second Home', width * 0.5, 86 * scale);

  ctx.fillStyle = theme.sub;
  ctx.font = `700 ${Math.round(22 * scale)}px "Nunito", system-ui, sans-serif`;
  const namesLine = `${strip?.names?.you || 'Host'}  &  ${strip?.names?.her || 'Partner'}`;
  ctx.fillText(namesLine, width * 0.5, 122 * scale);

  // 4 photo frames
  const cellTopStart = 152 * scale;
  const cellGap = 30 * scale;
  const cellW = width - pad * 2;
  const cellH = 420 * scale;
  const halfGap = 10 * scale;

  for (let i = 0; i < 4; i += 1) {
    const f = frames[i] || {};
    const cy = cellTopStart + i * (cellH + cellGap);

    // Cell comic drop shadow
    ctx.fillStyle = theme.pattern === 'stars' || theme.pattern === 'sprockets'
      ? 'rgba(0,0,0,0.45)'
      : 'rgba(59,40,32,0.22)';
    roundRectPath(ctx, pad + 6 * scale, cy + 7 * scale, cellW, cellH, 20 * scale);
    ctx.fill();

    // Cell base
    ctx.fillStyle = theme.cellBg;
    roundRectPath(ctx, pad, cy, cellW, cellH, 20 * scale);
    ctx.fill();

    if (mode === 'together' && f.full) {
      ctx.save();
      roundRectPath(ctx, pad, cy, cellW, cellH, 20 * scale);
      ctx.clip();
      try {
        const img = await loadImage(f.full);
        drawCoverImage(ctx, img, pad, cy, cellW, cellH, false);
      } catch {
        // Keep blank cell color
      }
      ctx.restore();
    } else {
      const halfW = (cellW - halfGap) * 0.5;
      // Left cell: you
      ctx.save();
      roundRectPath(ctx, pad, cy, halfW, cellH, 16 * scale);
      ctx.clip();
      if (f.you) {
        try {
          const img = await loadImage(f.you);
          drawCoverImage(ctx, img, pad, cy, halfW, cellH, false);
        } catch {
          ctx.fillStyle = theme.cellBg;
          ctx.fillRect(pad, cy, halfW, cellH);
        }
      } else {
        ctx.fillStyle = theme.cellBg;
        ctx.fillRect(pad, cy, halfW, cellH);
        ctx.fillStyle = theme.sub;
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(24 * scale)}px "Nunito", sans-serif`;
        ctx.fillText(strip?.names?.you || 'Host', pad + halfW * 0.5, cy + cellH * 0.5);
      }
      ctx.restore();

      // Right cell: her
      const rx = pad + halfW + halfGap;
      ctx.save();
      roundRectPath(ctx, rx, cy, halfW, cellH, 16 * scale);
      ctx.clip();
      if (f.her) {
        try {
          const img = await loadImage(f.her);
          drawCoverImage(ctx, img, rx, cy, halfW, cellH, false);
        } catch {
          ctx.fillStyle = theme.cellBg;
          ctx.fillRect(rx, cy, halfW, cellH);
        }
      } else {
        ctx.fillStyle = theme.cellBg;
        ctx.fillRect(rx, cy, halfW, cellH);
        ctx.fillStyle = theme.sub;
        ctx.textAlign = 'center';
        ctx.font = `700 ${Math.round(24 * scale)}px "Nunito", sans-serif`;
        ctx.fillText('Waiting...', rx + halfW * 0.5, cy + cellH * 0.5);
      }
      ctx.restore();

      // Dotted center seam & mini heart between partners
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

  // Footer caption & date stamp
  const footerTop = cellTopStart + 4 * (cellH + cellGap) + 18 * scale;
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.text;
  ctx.font = `700 ${Math.round(38 * scale)}px "Caveat", "Fredoka", ui-rounded, sans-serif`;
  ctx.fillText(cleanText(strip?.caption || 'Cozy Moments Together', 54), width * 0.5, footerTop + 44 * scale);

  ctx.fillStyle = theme.sub;
  ctx.font = `700 ${Math.round(22 * scale)}px "Nunito", system-ui, sans-serif`;
  const roomLine = `${strip?.roomLabel || 'Bakery Nook'}  |  ${strip?.dateLabel || formatDateLabel(strip?.updatedAt || Date.now())}`;
  ctx.fillText(roomLine, width * 0.5, footerTop + 92 * scale);

  // Margin stickers
  const anchorPositions = [
    [56, 68],
    [width - 56, 72],
    [56, footerTop + 34],
    [width - 56, footerTop + 44],
    [width - 42, cellTopStart + 30],
    [42, cellTopStart + cellH + cellGap + 30],
    [width - 42, cellTopStart + (cellH + cellGap) * 2 + 30],
    [42, cellTopStart + (cellH + cellGap) * 3 + 30],
  ];
  stickers.forEach((st, idx) => {
    const id = typeof st === 'string' ? st : st?.id;
    if (!id) return;
    const pos = typeof st === 'object' && Number.isFinite(st.x) && Number.isFinite(st.y)
      ? [st.x * width, st.y * height]
      : anchorPositions[idx % anchorPositions.length];
    const sz = typeof st === 'object' && Number.isFinite(st.size) ? st.size * 44 * scale : 44 * scale;
    drawCanvasSticker(ctx, id, pos[0], pos[1], sz, theme.border);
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
  let stream = null;
  let previewRafId = 0;
  let countdownTimerId = null;
  let curtainTimerId = null;
  let openFlag = false;
  let destroyed = false;

  const ui = {
    tab: 'shoot', // 'shoot' | 'album'
    mode: 'duo', // 'duo' | 'together'
    filterId: 'warm_film',
    frameStyle: 'cream_vintage',
    mirror: true,
    facingMode: 'user',
    hasMultipleCameras: false,
    cameraStatus: 'idle', // 'idle' | 'starting' | 'live' | 'unavailable'
    cameraError: '',
    phase: 'setup', // 'setup' | 'countdown' | 'printing' | 'decorate'
    shotIndex: 0,
    countdownValue: 3,
    promptDeckIdx: 0,
    prompts: [...POSE_PROMPT_DECKS[0]],
    frames: createEmptyFrames(POSE_PROMPT_DECKS[0]),
    stickers: ['heart', 'sparkle'],
    caption: 'Date Night at Second Home',
    editingStripId: '',
    partnerInBooth: false,
    partnerReady: false,
    myReady: false,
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
      you: cleanText(getPartnerDisplayName(st, 'you') || 'Host', 18),
      her: cleanText(getPartnerDisplayName(st, 'her') || 'Partner', 18),
    };
  }

  function getCurrentRoomLabel() {
    const st = getState?.();
    const room = getRoomConfig(st?.activeRoomId || 'bakery');
    return cleanText(room?.name || 'Bakery Nook', 28);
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

  function drawPreviewFrame() {
    if (!openFlag || ui.tab !== 'shoot' || (ui.phase !== 'setup' && ui.phase !== 'countdown')) {
      previewRafId = 0;
      return;
    }
    if (previewCanvas && videoEl && stream && videoEl.readyState >= 2) {
      const ctx = previewCanvas.getContext('2d');
      const filter = getFilter(ui.filterId);
      ctx.save();
      ctx.filter = filter.css || 'none';
      drawCoverImage(ctx, videoEl, 0, 0, previewCanvas.width, previewCanvas.height, ui.mirror);
      ctx.restore();
      applyCanvasFilterOverlay(ctx, filter, 0, 0, previewCanvas.width, previewCanvas.height);
    }
    previewRafId = requestAnimationFrame(drawPreviewFrame);
  }

  async function startCamera() {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      ui.cameraStatus = 'unavailable';
      ui.cameraError = 'No camera detected on this device. Upload photos or use Cozy Avatar Pose!';
      render();
      return;
    }
    stopCamera();
    ui.cameraStatus = 'starting';
    ui.cameraError = '';
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: ui.facingMode },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      if (!openFlag || destroyed) {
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
    } catch (err) {
      ui.cameraStatus = 'unavailable';
      const name = String(err?.name || '');
      if (name === 'NotAllowedError') {
        ui.cameraError = 'Camera permission denied. Upload real photos or use Cozy Avatar Pose!';
      } else {
        ui.cameraError = 'No camera detected right now. Upload real photos or use Cozy Avatar Pose!';
      }
    }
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
    if (!videoEl || !stream || videoEl.readyState < 2) return '';
    const snap = document.createElement('canvas');
    snap.width = CAPTURE_W;
    snap.height = CAPTURE_H;
    const ctx = snap.getContext('2d');
    const filter = getFilter(ui.filterId);
    ctx.save();
    ctx.filter = filter.css || 'none';
    drawCoverImage(ctx, videoEl, 0, 0, CAPTURE_W, CAPTURE_H, ui.mirror);
    ctx.restore();
    applyCanvasFilterOverlay(ctx, filter, 0, 0, CAPTURE_W, CAPTURE_H);
    return snap.toDataURL('image/jpeg', 0.74);
  }

  async function renderAvatarFallbackDataUrl(shotIdx) {
    const st = getState?.();
    const role = getMyRole();
    const look = getEffectiveLook(st, role);
    const expr = AVATAR_EXPRESSIONS[shotIdx % AVATAR_EXPRESSIONS.length];
    const bgs = [
      ['#FFE4EC', '#FFF8E2'],
      ['#E2F3DC', '#FFF7E8'],
      ['#DCF0FC', '#FDEAF2'],
      ['#EFE6FC', '#FFF5D8'],
    ];
    const [c1, c2] = bgs[shotIdx % bgs.length];
    const svgInner = renderChibiAvatar(look, {
      who: role,
      expression: expr,
      standalone: false,
      pose: shotIdx === 1 ? 'wave' : shotIdx === 3 ? 'happy' : 'idle',
    });
    const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CAPTURE_W}" height="${CAPTURE_H}" viewBox="0 0 ${CAPTURE_W} ${CAPTURE_H}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="${CAPTURE_W}" height="${CAPTURE_H}" fill="url(#bg)"/>
      <circle cx="48" cy="40" r="24" fill="#FFFFFF" fill-opacity="0.45"/>
      <circle cx="216" cy="160" r="32" fill="#FFFFFF" fill-opacity="0.38"/>
      <g transform="translate(65, 19) scale(1.08)">${svgInner}</g>
    </svg>`;
    const encoded = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fullSvg);
    const img = await loadImage(encoded);
    const snap = document.createElement('canvas');
    snap.width = CAPTURE_W;
    snap.height = CAPTURE_H;
    const ctx = snap.getContext('2d');
    ctx.drawImage(img, 0, 0, CAPTURE_W, CAPTURE_H);
    return snap.toDataURL('image/jpeg', 0.78);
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
    if (!fromRemoteRole && ui.mode === 'duo') {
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

  function advanceOrPrint() {
    const myRole = getMyRole();
    const mySideDone = ui.frames.every((f) => (ui.mode === 'together' ? Boolean(f.full) : Boolean(f[myRole])));
    if (!mySideDone) {
      const nextIdx = ui.frames.findIndex((f) => (ui.mode === 'together' ? !f.full : !f[myRole]));
      ui.shotIndex = nextIdx >= 0 ? nextIdx : Math.min(3, ui.shotIndex + 1);
      ui.phase = 'setup';
      render();
      return;
    }
    // All 4 shots taken! Move to realistic thermal print dispense
    ui.phase = 'printing';
    ui.isPrintingSlide = false;
    stopCamera();
    sound.playBoothPrint?.();
    render();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        ui.isPrintingSlide = true;
        const paper = rootEl?.querySelector('.pb-dispense-paper');
        if (paper) paper.classList.add('is-printed');
      });
    });
    setTimeout(() => {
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
    if (!syncTriggered && ui.partnerInBooth && ui.mode === 'duo') {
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
              dataUrl = await renderAvatarFallbackDataUrl(idx);
              showToast?.('Captured Cozy Avatar pose! Upload a real photo anytime to replace it.', { icon: 'photoBooth', tone: 'butter' });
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
    const limit = Math.min(files.length, 4 - (files.length > 1 ? 0 : ui.shotIndex));
    for (let i = 0; i < limit; i += 1) {
      const targetIdx = files.length > 1 ? i : ui.shotIndex;
      if (targetIdx > 3) break;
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
        ctx.filter = filter.css || 'none';
        drawCoverImage(ctx, img, 0, 0, CAPTURE_W, CAPTURE_H, false);
        ctx.restore();
        applyCanvasFilterOverlay(ctx, filter, 0, 0, CAPTURE_W, CAPTURE_H);
        const outUrl = snap.toDataURL('image/jpeg', 0.74);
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
    const hasAllBoth = ui.frames.every((f) => (ui.mode === 'together' ? Boolean(f.full) : Boolean(f.you && f.her)));
    const status = statusOverride || (ui.mode === 'together' || hasAllBoth ? 'complete' : 'waiting_partner');
    const id = ui.editingStripId || `pb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    return {
      id,
      mode: ui.mode,
      status,
      role: myRole,
      createdBy: ui.editingStripId ? (ui.album.find((s) => s.id === ui.editingStripId)?.createdBy || otherRole) : myRole,
      frameStyle: ui.frameStyle,
      filterId: ui.filterId,
      caption: cleanText(ui.caption || 'Date Night at Second Home', 60),
      names: getNames(),
      roomLabel: getCurrentRoomLabel(),
      dateLabel: formatDateLabel(Date.now()),
      stickers: [...ui.stickers],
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

    // Daily first-strip bonus
    const bonusKey = `${DAILY_BONUS_KEY}${getRoomCode()}_${todayKey()}`;
    let gotBonus = false;
    try {
      if (!window.localStorage.getItem(bonusKey)) {
        window.localStorage.setItem(bonusKey, '1');
        const st = getState?.();
        if (st && typeof st === 'object') {
          st.coins = Math.max(0, Number(st.coins || 0)) + 15;
          gotBonus = true;
        }
      }
    } catch {
      // Ignore storage errors
    }

    ui.isSaving = false;
    ui.editingStripId = saved.id;
    sound.coinClink?.();
    if (saved.status === 'waiting_partner') {
      showToast?.(
        `Saved half-strip for your partner!${gotBonus ? ' +15 coins!' : ''}`,
        { icon: 'photoBooth', tone: 'butter', duration: 3400 }
      );
    } else {
      showToast?.(
        `4-Photo Strip saved to Room Album!${gotBonus ? ' +15 coins!' : ''}`,
        { icon: 'filmStrip', tone: 'matcha', duration: 3400 }
      );
    }
    ui.tab = 'album';
    ui.previewStrip = saved;
    render();
  }

  async function downloadStripPng(strip) {
    const targetStrip = strip || buildStripPayload();
    const canvas = await renderStripToCanvas(targetStrip, STRIP_EXPORT_W, STRIP_EXPORT_H);
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `SecondHome-Strip-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast?.('Downloaded crisp 720x2160 photo strip PNG!', { icon: 'check', tone: 'matcha' });
  }

  async function saveStripToDeck(strip) {
    const bridge = getDeckBridge?.();
    if (!bridge?.savePhotoToDeck) return;
    const targetStrip = strip || buildStripPayload();
    const canvas = await renderStripToCanvas(targetStrip, STRIP_EXPORT_W, STRIP_EXPORT_H);
    const dataUrl = canvas.toDataURL('image/png');
    const filename = `SecondHome-Strip-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.png`;
    const res = await bridge.savePhotoToDeck(dataUrl, filename);
    if (res && res.ok) {
      showToast?.(`Saved to Pictures/SecondHome/${res.filename || filename}!`, {
        icon: 'check',
        tone: 'matcha',
        duration: 3600,
      });
    } else {
      showToast?.('Could not reach Steam Deck bridge. Try Download Strip PNG.', {
        icon: 'close',
        tone: 'rose',
      });
    }
  }

  async function pinStripToScrapbook(strip) {
    const targetStrip = strip || buildStripPayload();
    const miniCanvas = await renderStripToCanvas(targetStrip, 240, 720);
    const thumb = miniCanvas.toDataURL('image/jpeg', 0.72);
    onPinToScrapbook?.({
      id: targetStrip.id,
      caption: targetStrip.caption || 'Photo Booth Strip',
      dateLabel: targetStrip.dateLabel || formatDateLabel(Date.now()),
      roomLabel: targetStrip.roomLabel || getCurrentRoomLabel(),
      thumb,
    });
    showToast?.('Pinned strip to Us Memories & Wall Polaroids!', { icon: 'heart', tone: 'butter' });
  }

  async function renderLiveDecoratePreview() {
    const holder = rootEl?.querySelector('#pb-strip-preview-canvas');
    if (!holder) return;
    const canvas = await renderStripToCanvas(buildStripPayload(), 280, 840);
    holder.innerHTML = '';
    canvas.className = 'pb-live-strip-canvas';
    holder.appendChild(canvas);
  }

  async function renderAlbumPreviewCanvas(strip) {
    const holder = rootEl?.querySelector('#pb-album-big-preview');
    if (!holder || !strip) return;
    const canvas = await renderStripToCanvas(strip, 300, 900);
    canvas.className = 'pb-live-strip-canvas';
    holder.innerHTML = '';
    holder.appendChild(canvas);
  }

  function startCompleteWaitingStrip(strip) {
    if (!strip) return;
    ui.editingStripId = strip.id;
    ui.mode = 'duo';
    ui.frameStyle = strip.frameStyle || 'cream_vintage';
    ui.filterId = strip.filterId || 'warm_film';
    ui.caption = strip.caption || 'Date Night at Second Home';
    ui.stickers = Array.isArray(strip.stickers) && strip.stickers.length > 0 ? [...strip.stickers] : ['heart', 'sparkle'];
    ui.frames = [0, 1, 2, 3].map((i) => ({
      you: strip.frames?.[i]?.you || '',
      her: strip.frames?.[i]?.her || '',
      full: strip.frames?.[i]?.full || '',
      prompt: strip.frames?.[i]?.prompt || POSE_PROMPT_DECKS[0][i],
    }));
    ui.prompts = ui.frames.map((f) => f.prompt);
    const myRole = getMyRole();
    const firstEmpty = ui.frames.findIndex((f) => !f[myRole]);
    ui.shotIndex = firstEmpty >= 0 ? firstEmpty : 0;
    ui.tab = 'shoot';
    ui.phase = 'setup';
    ui.previewStrip = null;
    render();
    startCamera();
  }

  function resetNewShoot() {
    cancelCountdown();
    ui.editingStripId = '';
    ui.frames = createEmptyFrames(ui.prompts);
    ui.shotIndex = 0;
    ui.phase = 'setup';
    ui.isPrintingSlide = false;
    ui.previewStrip = null;
    ui.tab = 'shoot';
    render();
    startCamera();
  }

  function renderHtml() {
    const myRole = getMyRole();
    const otherRole = myRole === 'her' ? 'you' : 'her';
    const names = getNames();
    const partnerName = names[otherRole];
    const deckActive = Boolean(getDeckBridge?.()?.bridgeConnected);
    const waitingForMe = ui.album.find(
      (s) => s?.status === 'waiting_partner' && s.createdBy !== myRole
    );
    const curFrame = ui.frames[ui.shotIndex] || ui.frames[0];
    const partnerShotUrl = curFrame?.[otherRole] || '';

    const topBar = `
      <div class="pb-header">
        <div class="pb-title-wrap">
          <span class="pb-title-icon">${renderIcon('photoBooth', 22)}</span>
          <h2 class="pb-title">Cozy Photo Booth</h2>
          ${ui.partnerInBooth
            ? `<span class="pb-status-pill is-live">${renderIcon('heart', 12)} ${esc(partnerName)} in booth!</span>`
            : waitingForMe
              ? `<span class="pb-status-pill is-waiting">${renderIcon('filmStrip', 12)} Strip waiting!</span>`
              : ''}
        </div>
        <div class="pb-header-right">
          <button type="button" class="pb-tab-btn ${ui.tab === 'shoot' ? 'is-active' : ''}" data-pb="tab-shoot">Shoot</button>
          <button type="button" class="pb-tab-btn ${ui.tab === 'album' ? 'is-active' : ''}" data-pb="tab-album">Album (${ui.album.length})</button>
          <button type="button" class="pb-close-btn" data-pb="close" aria-label="Close Photo Booth">${renderIcon('close', 16)}</button>
        </div>
      </div>
    `;

    let body = '';
    if (ui.tab === 'album') {
      const pendingList = ui.album.filter((s) => s.status === 'waiting_partner');
      const doneList = ui.album.filter((s) => s.status !== 'waiting_partner');
      const activePreview = ui.previewStrip || doneList[0] || pendingList[0] || null;

      body = `
        <div class="pb-album-layout">
          <div class="pb-album-grid-col">
            ${pendingList.length > 0 ? `
              <div class="pb-album-section">
                <div class="pb-section-label">Waiting Half-Strips</div>
                <div class="pb-strip-cards">
                  ${pendingList.map((s) => `
                    <div class="pb-strip-card ${activePreview?.id === s.id ? 'is-selected' : ''}" data-pb="select-strip" data-strip-id="${esc(s.id)}">
                      <div class="pb-mini-frames">
                        ${[0, 1, 2, 3].map((i) => {
                          const src = s.frames?.[i]?.you || s.frames?.[i]?.her || s.frames?.[i]?.full || '';
                          return `<div class="pb-mini-cell">${src ? `<img src="${src}" alt="Shot ${i + 1}">` : ''}</div>`;
                        }).join('')}
                      </div>
                      <div class="pb-card-meta">
                        <strong>${esc(s.caption || 'Waiting Strip')}</strong>
                        <span>From ${esc(names[s.createdBy] || 'Partner')}</span>
                        <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-pb="complete-strip" data-strip-id="${esc(s.id)}">
                          Complete Strip
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="pb-album-section">
              <div class="pb-section-label">Saved 4-Photo Strips</div>
              ${doneList.length === 0 ? `
                <div class="pb-empty-card">
                  ${renderIcon('filmStrip', 30)}
                  <p>No completed strips yet! Step in and snap your first 4-shot strip together.</p>
                  <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-pb="new-shoot">Start First Shoot</button>
                </div>
              ` : `
                <div class="pb-strip-cards">
                  ${doneList.map((s) => `
                    <div class="pb-strip-card ${activePreview?.id === s.id ? 'is-selected' : ''}" data-pb="select-strip" data-strip-id="${esc(s.id)}">
                      <div class="pb-mini-frames">
                        ${[0, 1, 2, 3].map((i) => {
                          const f = s.frames?.[i] || {};
                          const src = f.full || f.you || f.her || '';
                          return `<div class="pb-mini-cell">${src ? `<img src="${src}" alt="Shot ${i + 1}">` : ''}</div>`;
                        }).join('')}
                      </div>
                      <div class="pb-card-meta">
                        <strong>${esc(s.caption || 'Cozy Strip')}</strong>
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
              <div id="pb-album-big-preview" class="pb-preview-canvas-host"></div>
              <div class="pb-action-stack">
                ${activePreview.status === 'waiting_partner' ? `
                  <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--butter" data-pb="complete-strip" data-strip-id="${esc(activePreview.id)}">
                    ${renderIcon('photoBooth', 15)} Match &amp; Complete Strip
                  </button>
                ` : ''}
                <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--matcha" data-pb="download-preview">
                  ${renderIcon('exportSave', 15)} Download Strip PNG
                </button>
                ${deckActive ? `
                  <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--sky" data-pb="save-deck-preview">
                    ${renderIcon('gamepad', 15)} Save to Deck Pictures
                  </button>
                ` : ''}
                <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-pb="pin-preview">
                  ${renderIcon('pin', 15)} Pin to Wall &amp; Memories
                </button>
                <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--ghost" data-pb="delete-preview" data-strip-id="${esc(activePreview.id)}">
                  Delete Strip
                </button>
              </div>
            ` : `
              <div class="pb-empty-card"><p>Select a strip to view, decorate, or download.</p></div>
            `}
          </div>
        </div>
      `;
    } else if (ui.phase === 'printing') {
      const tempThumbs = ui.frames.map((f) => f.full || f[myRole] || '').filter(Boolean);
      body = `
        <div class="pb-printing-stage">
          <div class="pb-dispense-machine">
            <div class="pb-dispense-slot-label">DEVELOPING YOUR 4-SHOT STRIP...</div>
            <div class="pb-dispense-slot"></div>
            <div class="pb-dispense-chute">
              <div class="pb-dispense-paper ${ui.isPrintingSlide ? 'is-printed' : ''}">
                <strong>Second Home</strong>
                ${tempThumbs.map((src) => `<img src="${src}" alt="Printed frame">`).join('')}
                <span>${esc(names.you)} &amp; ${esc(names.her)}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (ui.phase === 'decorate') {
      const hasBothSides = ui.mode === 'together' || ui.frames.every((f) => f.you && f.her);
      body = `
        <div class="pb-decorate-layout">
          <div class="pb-decorate-preview-col">
            <div id="pb-strip-preview-canvas" class="pb-preview-canvas-host"></div>
          </div>
          <div class="pb-decorate-controls-col">
            <div class="pb-ctrl-group">
              <div class="pb-section-label">Strip Paper Theme</div>
              <div class="pb-theme-swatches">
                ${STRIP_THEMES.map((t) => `
                  <button type="button" class="pb-theme-chip ${ui.frameStyle === t.id ? 'is-active' : ''}" data-pb="set-theme" data-theme="${t.id}">
                    <span class="pb-theme-dot" style="background:${t.bg}; border-color:${t.border};"></span>
                    <span>${esc(t.label)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="pb-ctrl-group">
              <div class="pb-section-label">Cute Margin Stickers</div>
              <div class="pb-sticker-row">
                ${STICKER_PRESETS.map((s) => {
                  const active = ui.stickers.includes(s.id);
                  return `<button type="button" class="pb-sticker-chip ${active ? 'is-active' : ''}" data-pb="toggle-sticker" data-sticker="${s.id}" style="--chip-accent:${s.color};">${esc(s.label)}</button>`;
                }).join('')}
              </div>
            </div>

            <div class="pb-ctrl-group">
              <label class="pb-section-label" for="pb-caption-input">Strip Caption</label>
              <input id="pb-caption-input" class="qol-input pb-caption-input" type="text" maxlength="60" value="${esc(ui.caption)}" placeholder="Date Night at Second Home">
            </div>

            <div class="pb-action-grid">
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--butter" data-pb="save-strip" ${ui.isSaving ? 'disabled' : ''}>
                ${renderIcon('check', 15)} ${hasBothSides ? 'Save to Room Album' : 'Leave Half-Strip for Partner!'}
              </button>
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--matcha" data-pb="download-current">
                ${renderIcon('exportSave', 15)} Download Strip PNG
              </button>
              ${deckActive ? `
                <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--sky" data-pb="save-deck-current">
                  ${renderIcon('gamepad', 15)} Save to Deck Pictures
                </button>
              ` : ''}
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--rose" data-pb="pin-current">
                ${renderIcon('pin', 15)} Pin to Wall &amp; Memories
              </button>
              <button type="button" class="cozy-btn cozy-btn--sm cozy-btn--ghost" data-pb="new-shoot">
                Retake Whole Strip
              </button>
            </div>
          </div>
        </div>
      `;
    } else {
      // Shooting phase ('setup' | 'countdown')
      body = `
        <div class="pb-shoot-layout">
          <div class="pb-camera-col">
            <div class="pb-mode-row">
              <button type="button" class="pb-mode-pill ${ui.mode === 'duo' ? 'is-active' : ''}" data-pb="set-mode" data-mode="duo">Duo Strip (2 Devices)</button>
              <button type="button" class="pb-mode-pill ${ui.mode === 'together' ? 'is-active' : ''}" data-pb="set-mode" data-mode="together">Together (1 Camera)</button>
            </div>

            <div class="pb-prompt-banner">
              <span class="pb-shot-badge">Shot ${ui.shotIndex + 1}/4</span>
              <span class="pb-prompt-text">${esc(ui.prompts[ui.shotIndex] || 'Big Cozy Smile')}</span>
              <button type="button" class="pb-mini-icon-btn" data-pb="shuffle-prompts" title="Shuffle pose ideas" aria-label="Shuffle pose ideas">${renderIcon('sparkle', 14)}</button>
            </div>

            <div class="pb-viewfinder ${ui.mode === 'duo' && partnerShotUrl ? 'is-split-match' : ''}">
              ${ui.mode === 'duo' && partnerShotUrl ? `
                <div class="pb-partner-match">
                  <img src="${partnerShotUrl}" alt="Partner pose for shot ${ui.shotIndex + 1}">
                  <span class="pb-partner-match-tag">${esc(partnerName)}</span>
                </div>
              ` : ''}
              <div class="pb-live-pane">
                <canvas id="pb-live-canvas" width="480" height="360"></canvas>
                ${ui.cameraStatus !== 'live' ? `
                  <div class="pb-camera-fallback">
                    ${renderIcon('camera', 34)}
                    <p>${esc(ui.cameraError || 'Starting camera preview...')}</p>
                    <div class="pb-fallback-btns">
                      <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-pb="trigger-upload">${renderIcon('uploadPhoto', 14)} Upload Photo</button>
                      <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--rose" data-pb="snap-avatar">${renderIcon('sparkle', 14)} Cozy Avatar Pose</button>
                    </div>
                  </div>
                ` : ''}
                ${ui.phase === 'countdown' ? `
                  <div class="pb-countdown-overlay">
                    <div class="pb-countdown-num is-pop">${ui.countdownValue}</div>
                  </div>
                ` : ''}
              </div>
              <div id="photobooth-flash" class="pb-flash-overlay" aria-hidden="true"></div>
            </div>

            <div class="pb-camera-controls">
              <button type="button" class="pb-shutter-btn" data-pb="snap-shot" ${ui.phase === 'countdown' ? 'disabled' : ''}>
                ${renderIcon('shutter', 22)}
                <span>${ui.phase === 'countdown' ? 'Smile!' : ui.partnerInBooth && ui.mode === 'duo' ? 'Snap Both!' : `Snap Shot ${ui.shotIndex + 1}`}</span>
              </button>
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--ghost" data-pb="trigger-upload" title="Upload 1 or 4 real photos">
                ${renderIcon('uploadPhoto', 14)} <span>Upload</span>
              </button>
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--ghost" data-pb="toggle-mirror" title="Mirror selfie camera">
                <span>Mirror: ${ui.mirror ? 'On' : 'Off'}</span>
              </button>
              ${ui.hasMultipleCameras ? `
                <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--ghost" data-pb="flip-camera" title="Switch camera">
                  ${renderIcon('flipCamera', 14)}
                </button>
              ` : ''}
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--ghost" data-pb="snap-avatar" title="Use avatar pose for this shot">
                <span>Avatar</span>
              </button>
            </div>

            <div class="pb-filter-row" role="group" aria-label="Photo Filter">
              ${PHOTO_FILTERS.map((f) => `
                <button type="button" class="pb-filter-pill ${ui.filterId === f.id ? 'is-active' : ''}" data-pb="set-filter" data-filter="${f.id}">${esc(f.label)}</button>
              `).join('')}
            </div>

            <input id="pb-file-input" type="file" accept="image/*" multiple hidden>
          </div>

          <div class="pb-reel-col">
            <div class="pb-section-label">4-Shot Strip Progress</div>
            <div class="pb-reel-slots">
              ${[0, 1, 2, 3].map((i) => {
                const f = ui.frames[i] || {};
                const active = i === ui.shotIndex;
                const mySrc = ui.mode === 'together' ? f.full : f[myRole];
                const theirSrc = ui.mode === 'duo' ? f[otherRole] : '';
                return `
                  <div class="pb-reel-slot ${active ? 'is-active' : ''} ${mySrc ? 'is-filled' : ''}" data-pb="select-shot" data-shot="${i}">
                    <div class="pb-reel-idx">0${i + 1}</div>
                    ${ui.mode === 'duo' ? `
                      <div class="pb-reel-split">
                        <div class="pb-reel-half">${f.you ? `<img src="${f.you}" alt="${esc(names.you)}">` : `<span>${esc(names.you.slice(0, 4))}</span>`}</div>
                        <div class="pb-reel-half">${f.her ? `<img src="${f.her}" alt="${esc(names.her)}">` : `<span>${esc(names.her.slice(0, 4))}</span>`}</div>
                      </div>
                    ` : `
                      <div class="pb-reel-full">${mySrc ? `<img src="${mySrc}" alt="Shot ${i + 1}">` : '<span>Empty</span>'}</div>
                    `}
                    ${mySrc ? `<button type="button" class="pb-retake-chip" data-pb="retake-shot" data-shot="${i}" title="Retake shot ${i + 1}">Retake</button>` : ''}
                    ${!mySrc && theirSrc ? `<span class="pb-match-dot" title="Partner ready">Match!</span>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
            ${waitingForMe && !ui.editingStripId ? `
              <button type="button" class="cozy-btn cozy-btn--xs cozy-btn--butter" data-pb="complete-strip" data-strip-id="${esc(waitingForMe.id)}">
                ${renderIcon('heart', 13)} Complete ${esc(partnerName)}'s Strip
              </button>
            ` : ''}
          </div>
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

  function render() {
    if (!rootEl || !openFlag) return;
    rootEl.innerHTML = renderHtml();
    previewCanvas = rootEl.querySelector('#pb-live-canvas');
    if (ui.tab === 'shoot' && (ui.phase === 'setup' || ui.phase === 'countdown')) {
      if (stream && previewCanvas && !previewRafId) {
        previewRafId = requestAnimationFrame(drawPreviewFrame);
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
        ui.caption = cleanText(e.target?.value || '', 60);
      });
      capInput.addEventListener('change', () => {
        renderLiveDecoratePreview();
      });
    }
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
        ui.tab = 'shoot';
        render();
        if (ui.phase === 'setup') startCamera();
        break;
      case 'tab-album':
        cancelCountdown();
        stopCamera();
        ui.tab = 'album';
        if (!ui.previewStrip && ui.album.length > 0) ui.previewStrip = ui.album[0];
        render();
        break;
      case 'set-mode':
        ui.mode = btn.getAttribute('data-mode') === 'together' ? 'together' : 'duo';
        render();
        break;
      case 'set-filter':
        ui.filterId = btn.getAttribute('data-filter') || 'natural';
        render();
        break;
      case 'set-theme':
        ui.frameStyle = btn.getAttribute('data-theme') || 'cream_vintage';
        render();
        renderLiveDecoratePreview();
        break;
      case 'toggle-sticker': {
        const sid = btn.getAttribute('data-sticker');
        if (!sid) break;
        if (ui.stickers.includes(sid)) {
          ui.stickers = ui.stickers.filter((x) => x !== sid);
        } else {
          ui.stickers = [...ui.stickers.slice(0, 7), sid];
        }
        render();
        renderLiveDecoratePreview();
        break;
      }
      case 'shuffle-prompts':
        ui.promptDeckIdx = (ui.promptDeckIdx + 1) % POSE_PROMPT_DECKS.length;
        ui.prompts = [...POSE_PROMPT_DECKS[ui.promptDeckIdx]];
        ui.frames.forEach((f, idx) => { f.prompt = ui.prompts[idx]; });
        render();
        break;
      case 'toggle-mirror':
        ui.mirror = !ui.mirror;
        render();
        break;
      case 'flip-camera':
        ui.facingMode = ui.facingMode === 'user' ? 'environment' : 'user';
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
          const url = await renderAvatarFallbackDataUrl(ui.shotIndex);
          storeCapturedDataUrl(ui.shotIndex, url);
          advanceOrPrint();
        })();
        break;
      case 'select-shot': {
        const idx = Number(btn.getAttribute('data-shot'));
        if (Number.isInteger(idx) && idx >= 0 && idx < 4) {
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
          getNet?.()?.sendPhotoboothSync?.({ kind: 'frame_retake', index: idx });
          render();
          startCamera();
        }
        break;
      }
      case 'save-strip':
        saveCurrentStrip();
        break;
      case 'download-current':
        downloadStripPng(buildStripPayload());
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
        if (ui.previewStrip) downloadStripPng(ui.previewStrip);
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
          showToast?.('Removed strip from album.', { icon: 'close', tone: 'butter' });
        })();
        break;
      }
      default:
        break;
    }
  }

  function handleVisibilityChange() {
    if (document.hidden && openFlag) {
      cancelCountdown();
      stopCamera();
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
      rootEl.setAttribute('aria-label', 'Cozy Couple Photo Booth');
      document.body.appendChild(rootEl);
    }
    if (!rootEl.dataset.pbBound) {
      rootEl.dataset.pbBound = '1';
      rootEl.addEventListener('click', handleClick);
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
    }
  }

  function close() {
    if (!openFlag) return;
    openFlag = false;
    cancelCountdown();
    stopCamera();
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
      case 'join':
        ui.partnerInBooth = true;
        if (openFlag) {
          showToast?.('Your partner stepped into the Photo Booth!', { icon: 'photoBooth', tone: 'butter' });
          render();
        }
        break;
      case 'leave':
        ui.partnerInBooth = false;
        ui.partnerReady = false;
        if (openFlag) render();
        break;
      case 'ready':
        ui.partnerReady = Boolean(p.ready);
        if (openFlag) render();
        break;
      case 'countdown_start':
        if (openFlag && ui.tab === 'shoot' && ui.phase === 'setup') {
          if (Array.isArray(p.prompts) && p.prompts.length === 4) ui.prompts = p.prompts;
          if (p.filterId) ui.filterId = p.filterId;
          runSingleShotCountdown(Number.isInteger(p.index) ? p.index : ui.shotIndex, true);
        }
        break;
      case 'frame_snap':
        if (openFlag && Number.isInteger(p.index) && typeof p.dataUrl === 'string' && p.dataUrl.startsWith('data:image/')) {
          storeCapturedDataUrl(p.index, p.dataUrl, fromRole);
          if (ui.tab === 'shoot' && ui.phase === 'setup') render();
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
          showToast?.('Your partner left a half-strip waiting in the Bakery Photo Booth!', {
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
    handleWsEvent,
    refreshStrips,
    triggerPrimaryShutter,
    destroy() {
      destroyed = true;
      close();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (rootEl) {
        rootEl.removeEventListener('click', handleClick);
        delete rootEl.dataset.pbBound;
      }
    },
  };
}
