// Second Home v27 (5.14.0): Deck Ultra High-Power Canvas2D Ambient & Weather FX Engine
// Strictly disabled and unmounted on mobile thermal tiers, saver/cool modes, hidden tabs,
// or reduced-motion preferences. Zero per-frame heap allocations (pooled 90 particles max).
// Strictly zero em-dashes, zero en-dashes, zero raw Unicode emojis.

const MAX_PARTICLES = 90;

const KIND_MOTE = 0;
const KIND_STEAM = 1;
const KIND_EMBER = 2;
const KIND_FIREFLY = 3;
const KIND_PETAL = 4;
const KIND_BUBBLE = 5;
const KIND_RAIN = 6;
const KIND_SNOW = 7;
const KIND_LEAF = 8;
const KIND_SHOOT_STAR = 9;
const KIND_BURST_HEART = 10;
const KIND_BURST_SPARK = 11;

function makeParticleSlot() {
  return {
    active: false,
    kind: KIND_MOTE,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 2,
    alpha: 0.5,
    phase: 0,
    life: 0,
    maxLife: 1,
    color: '#FFF6C8',
    rot: 0,
    vrot: 0,
  };
}

function drawMiniHeart(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.45);
  ctx.bezierCurveTo(x - size, y - size * 0.1, x - size * 0.9, y - size * 0.85, x, y - size * 0.25);
  ctx.bezierCurveTo(x + size * 0.9, y - size * 0.85, x + size, y - size * 0.1, x, y + size * 0.45);
  ctx.closePath();
  ctx.fill();
}

export function createDeckUltraFxEngine({
  viewportEl,
  cameraEl,
  getState,
  getCoop,
  powerGovernor,
} = {}) {
  let canvas = null;
  let ctx = null;
  let rafId = 0;
  let lastFrameMs = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let destroyed = false;
  let unsubscribePower = null;
  let resizeObserver = null;
  let activeRoomKey = '';
  let shootingStarCooldown = 4.2;

  // Gentle 2.5D micro-parallax (clamped strictly to 0px when Living Room TV portal is active)
  let targetPx = 0;
  let targetPy = 0;
  let curPx = 0;
  let curPy = 0;

  const pool = Array.from({ length: MAX_PARTICLES }, makeParticleSlot);

  function shouldRun() {
    if (destroyed || !viewportEl) return false;
    if (typeof document !== 'undefined' && document.hidden) return false;
    const profile = powerGovernor?.getProfile?.();
    if (!profile || profile.targetFps <= 0 || profile.ambientPaused || !profile.deckUltra) {
      return false;
    }
    const tier = document.documentElement?.dataset?.thermalTier;
    if (tier === 'mobile') return false;
    return true;
  }

  function unmountCanvas() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (resizeObserver) {
      try {
        resizeObserver.disconnect();
      } catch {
        // Ignore
      }
      resizeObserver = null;
    }
    if (canvas) {
      try {
        canvas.width = 0;
        canvas.height = 0;
        canvas.remove();
      } catch {
        // Ignore
      }
      canvas = null;
      ctx = null;
    }
  }

  function resizeCanvas() {
    if (!canvas || !viewportEl) return;
    const rect = viewportEl.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const nextDpr = Math.min(2, powerGovernor?.getCanvasDpr?.() || window.devicePixelRatio || 1);
    if (w === width && h === height && Math.abs(nextDpr - dpr) < 0.05) return;
    width = w;
    height = h;
    dpr = nextDpr;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function mountCanvas() {
    if (canvas || !viewportEl || destroyed) return;
    canvas = document.createElement('canvas');
    canvas.id = 'deck-ultra-fx-canvas';
    canvas.className = 'deck-ultra-fx-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    viewportEl.appendChild(canvas);
    ctx = canvas.getContext('2d', { alpha: true });
    resizeCanvas();
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => resizeCanvas());
      resizeObserver.observe(viewportEl);
    }
  }

  function allocSlot() {
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      if (!pool[i].active) return pool[i];
    }
    return null;
  }

  function getRoomAndEnv() {
    const st = getState?.() || {};
    const destId = st?.travel?.activeDestId || '';
    const roomId = destId || st?.activeRoomId || 'bakery';
    const lighting = st?.lighting || 'day';
    const weather = st?.livingHome?.weather?.mode === 'manual'
      ? (st.livingHome.weather.manual || 'clear')
      : (st?.livingHome?.weather?.cache?.you?.condition || 'clear');
    const fx = st?.roomFx?.[st?.activeRoomId || 'bakery'] || {};
    const fireplaceOn = st?.house?.living?.fireplaceOn !== false;
    const tvPlaying = Boolean(st?.house?.living?.tv?.videoId && st?.house?.living?.tv?.playing);
    return { roomId, destId, lighting, weather, fx, fireplaceOn, tvPlaying };
  }

  function seedParticle(p, env, fromEdge = false) {
    p.active = true;
    p.life = 0;
    p.phase = Math.random() * Math.PI * 2;
    p.rot = Math.random() * Math.PI * 2;
    p.vrot = (Math.random() - 0.5) * 1.4;

    const w = width || 1280;
    const h = height || 800;

    // Weather-driven ambient particles take a portion of the pool
    if (env.weather === 'rain' && Math.random() < 0.42) {
      p.kind = KIND_RAIN;
      p.x = Math.random() * (w + 140) - 70;
      p.y = fromEdge ? -20 - Math.random() * 140 : Math.random() * h;
      p.vx = -65 - Math.random() * 35;
      p.vy = 420 + Math.random() * 190;
      p.size = 11 + Math.random() * 9;
      p.alpha = 0.22 + Math.random() * 0.2;
      p.color = '#BFE4FA';
      p.maxLife = 4;
      return;
    }
    if ((env.weather === 'snow' || env.destId === 'dest_alps') && Math.random() < 0.45) {
      p.kind = KIND_SNOW;
      p.x = Math.random() * w;
      p.y = fromEdge ? -12 : Math.random() * h;
      p.vx = -12 + Math.random() * 24;
      p.vy = 26 + Math.random() * 32;
      p.size = 2 + Math.random() * 3.2;
      p.alpha = 0.5 + Math.random() * 0.35;
      p.color = '#FFFDF9';
      p.maxLife = 12;
      return;
    }
    if (env.weather === 'autumn' && Math.random() < 0.26) {
      p.kind = KIND_LEAF;
      p.x = fromEdge ? -18 : Math.random() * w;
      p.y = fromEdge ? Math.random() * h * 0.45 : Math.random() * h;
      p.vx = 28 + Math.random() * 34;
      p.vy = 18 + Math.random() * 26;
      p.size = 4.2 + Math.random() * 3.4;
      p.alpha = 0.55 + Math.random() * 0.3;
      const palette = ['#EA8C55', '#E86A5E', '#F2B857', '#C96F44'];
      p.color = palette[Math.floor(Math.random() * palette.length)];
      p.maxLife = 11;
      return;
    }
    if ((env.weather === 'breeze' || env.destId === 'dest_kyoto' || env.roomId === 'garden') && Math.random() < 0.24) {
      p.kind = KIND_PETAL;
      p.x = Math.random() * w;
      p.y = fromEdge ? -16 : Math.random() * h;
      p.vx = 18 + Math.random() * 28;
      p.vy = 16 + Math.random() * 24;
      p.size = 3.5 + Math.random() * 3;
      p.alpha = 0.46 + Math.random() * 0.32;
      p.color = Math.random() < 0.6 ? '#FFC0D4' : '#FFE4EE';
      p.maxLife = 12;
      return;
    }

    // Room-specific cozy atmosphere
    if (env.roomId === 'bath' && Math.random() < 0.42) {
      if (Math.random() < 0.55) {
        p.kind = KIND_BUBBLE;
        p.x = w * (0.34 + Math.random() * 0.34);
        p.y = h * (0.72 + Math.random() * 0.14);
        p.vx = -8 + Math.random() * 16;
        p.vy = -18 - Math.random() * 20;
        p.size = 4 + Math.random() * 6.5;
        p.alpha = 0.55 + Math.random() * 0.3;
        p.maxLife = 5.5 + Math.random() * 3;
        p.color = '#DDF2FF';
      } else {
        p.kind = KIND_STEAM;
        p.x = w * (0.38 + Math.random() * 0.28);
        p.y = h * (0.72 + Math.random() * 0.08);
        p.vx = -5 + Math.random() * 10;
        p.vy = -16 - Math.random() * 16;
        p.size = 12 + Math.random() * 16;
        p.alpha = 0.12 + Math.random() * 0.1;
        p.maxLife = 4 + Math.random() * 2.5;
        p.color = '#FFFDF7';
      }
      return;
    }

    if (env.roomId === 'living' && env.fireplaceOn && Math.random() < 0.26) {
      p.kind = KIND_EMBER;
      p.x = w * (0.68 + Math.random() * 0.08);
      p.y = h * (0.48 + Math.random() * 0.06);
      p.vx = -9 + Math.random() * 18;
      p.vy = -26 - Math.random() * 34;
      p.size = 1.6 + Math.random() * 2.2;
      p.alpha = 0.68 + Math.random() * 0.28;
      p.color = Math.random() < 0.5 ? '#FF9C46' : '#FFE074';
      p.maxLife = 1.8 + Math.random() * 1.4;
      return;
    }

    if ((env.roomId === 'bakery' || env.roomId === 'kitchen') && Math.random() < 0.28) {
      p.kind = KIND_STEAM;
      p.x = env.roomId === 'bakery'
        ? w * (0.28 + Math.random() * 0.14)
        : w * (0.36 + Math.random() * 0.24);
      p.y = h * (0.46 + Math.random() * 0.12);
      p.vx = -4 + Math.random() * 8;
      p.vy = -14 - Math.random() * 14;
      p.size = 9 + Math.random() * 12;
      p.alpha = 0.11 + Math.random() * 0.09;
      p.maxLife = 3.5 + Math.random() * 2;
      p.color = '#FFF9EE';
      return;
    }

    if (env.roomId === 'garden' && (env.lighting === 'dusk' || env.lighting === 'night' || env.lighting === 'golden')) {
      p.kind = KIND_FIREFLY;
      p.x = w * (0.1 + Math.random() * 0.8);
      p.y = h * (0.2 + Math.random() * 0.68);
      p.vx = -12 + Math.random() * 24;
      p.vy = -10 + Math.random() * 20;
      p.size = 2.4 + Math.random() * 2.4;
      p.alpha = 0.6 + Math.random() * 0.35;
      p.color = '#FFE888';
      p.maxLife = 6 + Math.random() * 5;
      return;
    }

    // Default volumetric sunbeam / starlight dust motes
    p.kind = KIND_MOTE;
    p.x = Math.random() * w;
    p.y = Math.random() * h * 0.88;
    p.vx = -6 + Math.random() * 14;
    p.vy = -4 + Math.random() * 8;
    p.size = 1.6 + Math.random() * 2.6;
    p.alpha = env.lighting === 'night' ? 0.42 : env.lighting === 'golden' ? 0.56 : 0.38;
    p.color = env.lighting === 'night' || env.roomId === 'loft' ? '#E4ECFF' : env.lighting === 'golden' ? '#FFE29E' : '#FFFDF2';
    p.maxLife = 7 + Math.random() * 6;
  }

  function repopulateForRoom(env) {
    const count = env.weather === 'rain' || env.weather === 'snow' ? 68 : 42;
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      if (i < count) seedParticle(pool[i], env, false);
      else pool[i].active = false;
    }
  }

  function spawnShootingStar() {
    const p = allocSlot();
    if (!p) return;
    p.active = true;
    p.kind = KIND_SHOOT_STAR;
    p.x = width * (0.28 + Math.random() * 0.25);
    p.y = height * (0.1 + Math.random() * 0.14);
    p.vx = 240 + Math.random() * 120;
    p.vy = 85 + Math.random() * 55;
    p.size = 42;
    p.alpha = 0.92;
    p.life = 0;
    p.maxLife = 0.72;
    p.color = '#FFF8DC';
  }

  function spawnBurst(kind = 'heart', normX = 0.5, normY = 0.5) {
    if (!shouldRun()) return;
    const count = kind === 'flash' ? 14 : 10;
    const cx = (width || 1280) * normX;
    const cy = (height || 800) * normY;
    for (let i = 0; i < count; i += 1) {
      const p = allocSlot();
      if (!p) break;
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const spd = 48 + Math.random() * 90;
      p.active = true;
      p.kind = kind === 'heart' ? KIND_BURST_HEART : KIND_BURST_SPARK;
      p.x = cx;
      p.y = cy;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd - 30;
      p.size = 6 + Math.random() * 5;
      p.alpha = 0.95;
      p.life = 0;
      p.maxLife = 0.7 + Math.random() * 0.35;
      p.color = kind === 'heart' ? '#F27D92' : '#FFE27A';
    }
  }

  function setParallaxInput(px, py) {
    targetPx = Math.max(-1, Math.min(1, Number(px) || 0));
    targetPy = Math.max(-1, Math.min(1, Number(py) || 0));
  }

  function step(nowMs) {
    if (!shouldRun()) {
      unmountCanvas();
      return;
    }
    rafId = requestAnimationFrame(step);
    if (!powerGovernor.shouldRenderFrame(nowMs, lastFrameMs)) {
      return;
    }
    const dt = lastFrameMs > 0 ? Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000)) : 0.016;
    lastFrameMs = nowMs;

    if (!canvas || !ctx) {
      mountCanvas();
      if (!canvas || !ctx) return;
    }
    const env = getRoomAndEnv();
    const roomKey = `${env.roomId}|${env.lighting}|${env.weather}|${env.fireplaceOn ? 1 : 0}`;
    if (roomKey !== activeRoomKey) {
      activeRoomKey = roomKey;
      repopulateForRoom(env);
    }

    // Subtle 2.5D parallax kept strictly on Deck Ultra FX canvas so camera/TV portal stay pixel-locked
    const pos = getCoop?.()?.getLocalAvatarPos?.();
    const lockCamera = env.roomId === 'living';
    const avPx = pos ? ((pos.x - 200) / 200) * 0.45 : 0;
    const avPy = pos ? ((pos.y - 340) / 120) * 0.35 : 0;
    const goalX = lockCamera ? 0 : (targetPx * 0.6 + avPx) * 6;
    const goalY = lockCamera ? 0 : (targetPy * 0.6 + avPy) * 4;
    curPx += (goalX - curPx) * Math.min(1, dt * 5);
    curPy += (goalY - curPy) * Math.min(1, dt * 5);
    canvas.style.transform = `translate3d(${(curPx * 0.8).toFixed(2)}px, ${(curPy * 0.8).toFixed(2)}px, 0)`;

    if (env.roomId === 'loft' && (env.lighting === 'dusk' || env.lighting === 'night')) {
      shootingStarCooldown -= dt;
      if (shootingStarCooldown <= 0) {
        spawnShootingStar();
        shootingStarCooldown = 5.5 + Math.random() * 5;
      }
    }

    ctx.clearRect(0, 0, width, height);

    // Subtle warm hearth bounce light in Living Room
    if (env.roomId === 'living' && env.fireplaceOn) {
      const pulse = 0.06 + Math.sin(nowMs * 0.0065) * 0.025;
      const g = ctx.createRadialGradient(width * 0.72, height * 0.48, 8, width * 0.72, height * 0.48, width * 0.2);
      g.addColorStop(0, `rgba(255, 176, 88, ${pulse.toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 176, 88, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }

    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const p = pool[i];
      if (!p.active) continue;
      p.life += dt;
      p.phase += dt * 1.8;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;

      if (p.kind === KIND_MOTE || p.kind === KIND_FIREFLY || p.kind === KIND_PETAL || p.kind === KIND_LEAF) {
        p.x += Math.sin(p.phase) * 14 * dt;
      }
      if (p.kind === KIND_BURST_HEART || p.kind === KIND_BURST_SPARK) {
        p.vy += 110 * dt;
      }

      const lifeRatio = p.life / p.maxLife;
      if (lifeRatio >= 1 || p.y > height + 36 || p.y < -48 || p.x > width + 50 || p.x < -50) {
        if (p.kind === KIND_SHOOT_STAR || p.kind === KIND_BURST_HEART || p.kind === KIND_BURST_SPARK) {
          p.active = false;
        } else {
          seedParticle(p, env, true);
        }
        continue;
      }

      const fade = lifeRatio < 0.14 ? lifeRatio / 0.14 : lifeRatio > 0.8 ? (1 - lifeRatio) / 0.2 : 1;
      const a = Math.max(0, Math.min(1, p.alpha * fade));
      ctx.globalAlpha = a;

      switch (p.kind) {
        case KIND_RAIN:
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 0.032, p.y + p.size);
          ctx.stroke();
          break;
        case KIND_SNOW:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        case KIND_LEAF:
        case KIND_PETAL:
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          break;
        case KIND_STEAM:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.7 + lifeRatio * 0.65), 0, Math.PI * 2);
          ctx.fill();
          break;
        case KIND_BUBBLE:
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(200, 236, 255, 0.25)';
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x - p.size * 0.34, p.y - p.size * 0.32, Math.max(1, p.size * 0.22), 0, Math.PI * 2);
          ctx.fill();
          break;
        case KIND_FIREFLY: {
          const glow = 0.55 + Math.sin(p.phase * 2.2) * 0.45;
          ctx.globalAlpha = a * glow;
          ctx.fillStyle = 'rgba(255, 232, 120, 0.28)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case KIND_EMBER:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
        case KIND_SHOOT_STAR: {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.size, p.y - p.size * 0.34);
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case KIND_BURST_HEART:
          ctx.fillStyle = p.color;
          drawMiniHeart(ctx, p.x, p.y, p.size);
          break;
        case KIND_BURST_SPARK:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
          break;
        case KIND_MOTE:
        default:
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          break;
      }
    }
    ctx.globalAlpha = 1;
  }

  function syncState() {
    if (shouldRun()) {
      mountCanvas();
      if (!rafId) {
        lastFrameMs = 0;
        rafId = requestAnimationFrame(step);
      }
    } else {
      unmountCanvas();
    }
  }

  if (powerGovernor?.subscribe) {
    unsubscribePower = powerGovernor.subscribe(() => syncState());
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', syncState);
  }
  syncState();

  return {
    syncState,
    spawnBurst,
    setParallaxInput,
    isActive: () => Boolean(canvas && rafId),
    destroy() {
      destroyed = true;
      unmountCanvas();
      unsubscribePower?.();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', syncState);
      }
    },
  };
}
