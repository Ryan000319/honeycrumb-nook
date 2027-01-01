// Second Home v27 (5.14.0): Native Steam Deck Controller, Hardware Bridge & 16:10 Mode
// Connects to localhost deck_bridge.py (default port 41927), manages live APU/battery telemetry,
// Save to Deck Pictures, Exit to Steam, analog Gamepad driving, D-pad comic focus navigation,
// context [A] interactable prompt pill, subtle bottom controller hint strip, and dual-rumble.
// Strictly zero em-dashes, zero en-dashes, zero raw Unicode emojis.

import { isSteamDeckMode } from './ios-bridge.js';

const DEFAULT_BRIDGE_PORT = 41927;
const TELEMETRY_POLL_MS = 12000;
const HOUSE_ROOM_ORDER = ['bakery', 'living', 'kitchen', 'office', 'garden', 'loft', 'bath'];
const RUMBLE_PROFILES = {
  light: { duration: 40, weakMagnitude: 0.14, strongMagnitude: 0.05 },
  medium: { duration: 75, weakMagnitude: 0.3, strongMagnitude: 0.18 },
  shutter: { duration: 95, weakMagnitude: 0.48, strongMagnitude: 0.38 },
  heart: { duration: 110, weakMagnitude: 0.25, strongMagnitude: 0.12 },
  success: { duration: 140, weakMagnitude: 0.38, strongMagnitude: 0.24 },
};

function readDeckParams() {
  const out = { active: false, bridgePort: 0 };
  if (typeof window === 'undefined') return out;
  try {
    const params = new URLSearchParams(window.location?.search || '');
    const plat = params.get('platform') || '';
    const portRaw = Number(params.get('deckBridge') || 0);
    if (plat === 'steamdeck') {
      out.active = true;
      try {
        window.localStorage?.setItem('sh_platform', 'steamdeck');
      } catch {
        // Ignore storage errors
      }
    } else if (plat === 'web' || plat === 'desktop' || plat === 'mobile') {
      out.active = false;
      try {
        window.localStorage?.removeItem('sh_platform');
      } catch {
        // Ignore storage errors
      }
    } else if (isSteamDeckMode()) {
      out.active = true;
    }
    if (Number.isInteger(portRaw) && portRaw >= 1024 && portRaw <= 65535) {
      out.bridgePort = portRaw;
      out.active = true;
    } else if (out.active && window.location?.hostname === '127.0.0.1') {
      out.bridgePort = DEFAULT_BRIDGE_PORT;
    }
  } catch {
    // Ignore URL errors
  }
  return out;
}

export function createSteamDeckController({
  getState,
  getCoop,
  getPhotoBooth,
  getDeckFx,
  onAction,
  onSwitchRoom,
  onCycleLighting,
  onToggleVoice,
  onOpenSettings,
  onOpenMap,
  onCloseTopmost,
  powerGovernor,
  showToast,
} = {}) {
  const params = readDeckParams();
  const isDeck = params.active;
  const bridgePort = params.bridgePort;
  const bridgeBase = bridgePort ? `http://127.0.0.1:${bridgePort}` : '';

  let bridgeConnected = false;
  let telemetry = null;
  let telemetryTimer = null;
  let gamepadRafId = 0;
  let connectedGamepadIndex = -1;
  let destroyed = false;
  let prevButtons = [];
  let lastDpadMoveMs = 0;
  let focusedEl = null;
  let promptEl = null;
  let hintBarEl = null;
  let lastPromptKey = '';
  let lastPromptCheckMs = 0;
  let currentInteractable = null;

  if (isDeck && typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.platform = 'steamdeck';
  }

  function clearGamepadFocus() {
    if (focusedEl && focusedEl.classList) {
      focusedEl.classList.remove('deck-gamepad-focus');
    }
    focusedEl = null;
  }

  function getFocusableButtons() {
    const scope =
      document.querySelector('#photobooth-overlay:not([hidden])') ||
      document.querySelector('#settings-popover:not([hidden])') ||
      document.querySelector('#qol-modal-overlay:not([hidden])') ||
      document.querySelector('#hf-modal-backdrop:not([hidden])') ||
      document.querySelector('#drawer-sheet:not([hidden])') ||
      document.querySelector('#play-overlay:not([hidden])');
    if (!scope) return [];
    const list = Array.from(scope.querySelectorAll('button:not([disabled]), input:not([disabled]):not([type="hidden"]), [role="button"]'));
    return list.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    });
  }

  function isOverlayOpen() {
    if (getPhotoBooth?.()?.isOpen?.()) return true;
    const selectors = [
      '#settings-popover:not([hidden])',
      '#qol-modal-overlay:not([hidden])',
      '#hf-modal-backdrop:not([hidden])',
      '#jar-popover:not([hidden])',
      '#drawer-sheet:not([hidden])',
      '#play-overlay:not([hidden])',
      '#welcome-overlay:not([hidden])',
      '#guidebook-overlay:not([hidden])',
      '#celebration-overlay:not([hidden])',
    ];
    return selectors.some((s) => Boolean(document.querySelector(s)));
  }

  function moveFocus(dirX, dirY) {
    const items = getFocusableButtons();
    if (items.length === 0) return;
    if (!focusedEl || !items.includes(focusedEl)) {
      clearGamepadFocus();
      focusedEl = items[0];
      focusedEl.classList.add('deck-gamepad-focus');
      focusedEl.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      return;
    }
    const curRect = focusedEl.getBoundingClientRect();
    const cx = curRect.left + curRect.width * 0.5;
    const cy = curRect.top + curRect.height * 0.5;
    let best = null;
    let bestScore = Infinity;
    for (const el of items) {
      if (el === focusedEl) continue;
      const r = el.getBoundingClientRect();
      const ex = r.left + r.width * 0.5;
      const ey = r.top + r.height * 0.5;
      const dx = ex - cx;
      const dy = ey - cy;
      if (dirX > 0 && dx < 8) continue;
      if (dirX < 0 && dx > -8) continue;
      if (dirY > 0 && dy < 8) continue;
      if (dirY < 0 && dy > -8) continue;
      const score = dirX !== 0 ? Math.abs(dx) + Math.abs(dy) * 2.1 : Math.abs(dy) + Math.abs(dx) * 2.1;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }
    if (best) {
      clearGamepadFocus();
      focusedEl = best;
      focusedEl.classList.add('deck-gamepad-focus');
      focusedEl.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
      rumble('light');
    }
  }

  function rumble(kind = 'light') {
    const st = getState?.();
    if (st?.settings?.hapticsEnabled === false) return;
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    try {
      const gps = navigator.getGamepads();
      const gp = connectedGamepadIndex >= 0 ? gps[connectedGamepadIndex] : Array.from(gps).find(Boolean);
      const act = gp?.vibrationActuator;
      if (!act || typeof act.playEffect !== 'function') return;
      const prof = RUMBLE_PROFILES[kind] || RUMBLE_PROFILES.light;
      act.playEffect('dual-rumble', {
        startDelay: 0,
        duration: prof.duration,
        weakMagnitude: prof.weakMagnitude,
        strongMagnitude: prof.strongMagnitude,
      }).catch(() => {});
    } catch {
      // Ignore rumble unsupported errors
    }
  }

  function syncHintBar() {
    if (!hintBarEl) hintBarEl = document.getElementById('deck-hint-bar');
    if (!hintBarEl) return;
    const st = getState?.();
    const showHints = isDeck && st?.settings?.deckHints !== false && !isOverlayOpen();
    if (!showHints) {
      hintBarEl.hidden = true;
      return;
    }
    hintBarEl.hidden = false;
    if (!hintBarEl.dataset.built) {
      hintBarEl.dataset.built = '1';
      hintBarEl.innerHTML = [
        '<span class="dk-hint"><kbd>L</kbd> Move</span>',
        '<span class="dk-hint"><kbd>A</kbd> Use</span>',
        '<span class="dk-hint"><kbd>LB</kbd>/<kbd>RB</kbd> Room</span>',
        '<span class="dk-hint"><kbd>X</kbd> Emote</span>',
        '<span class="dk-hint"><kbd>Y</kbd> Map</span>',
        '<span class="dk-hint"><kbd>View</kbd> Photo Booth</span>',
        '<span class="dk-hint"><kbd>Menu</kbd> Settings</span>',
      ].join('');
    }
  }

  function updateContextPrompt(nowMs) {
    if (!promptEl) promptEl = document.getElementById('deck-interact-prompt');
    if (!promptEl) return;
    if ((!isDeck && connectedGamepadIndex < 0) || isOverlayOpen()) {
      if (!promptEl.hidden) promptEl.hidden = true;
      lastPromptKey = '';
      currentInteractable = null;
      return;
    }
    if (nowMs - lastPromptCheckMs < 140) return;
    lastPromptCheckMs = nowMs;
    const nearest = getCoop?.()?.getNearestInteractable?.(112) || null;
    currentInteractable = nearest;
    if (!nearest) {
      if (!promptEl.hidden) promptEl.hidden = true;
      lastPromptKey = '';
      return;
    }
    const key = `${nearest.action}|${nearest.label}`;
    if (key !== lastPromptKey) {
      lastPromptKey = key;
      promptEl.innerHTML = `<kbd>A</kbd> <span>${nearest.label.replace(/</g, '&lt;')}</span>`;
    }
    promptEl.hidden = false;
  }

  function cycleRoom(delta) {
    const cur = getState?.()?.activeRoomId || 'bakery';
    const idx = HOUSE_ROOM_ORDER.indexOf(cur);
    const nextIdx = ((idx >= 0 ? idx : 0) + delta + HOUSE_ROOM_ORDER.length) % HOUSE_ROOM_ORDER.length;
    onSwitchRoom?.(HOUSE_ROOM_ORDER[nextIdx]);
    rumble('light');
  }

  function handlePressed(btnIdx) {
    const overlay = isOverlayOpen();
    switch (btnIdx) {
      case 0: // A
        if (getPhotoBooth?.()?.isOpen?.()) {
          if (focusedEl && document.body.contains(focusedEl)) {
            focusedEl.click();
          } else {
            getPhotoBooth().triggerPrimaryShutter?.();
          }
          rumble('light');
        } else if (overlay) {
          if (focusedEl && document.body.contains(focusedEl)) {
            focusedEl.click();
            rumble('light');
          } else {
            const first = getFocusableButtons()[0];
            first?.click();
          }
        } else if (currentInteractable?.el) {
          currentInteractable.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          rumble('medium');
        }
        break;
      case 1: // B
        clearGamepadFocus();
        if (getPhotoBooth?.()?.isOpen?.()) {
          getPhotoBooth().close();
        } else if (overlay) {
          onCloseTopmost?.();
        } else {
          onAction?.('stand-up');
        }
        rumble('light');
        break;
      case 2: // X
        if (!overlay) {
          const near = getCoop?.()?.isInProximity?.();
          if (near) {
            getCoop?.()?.triggerCoopAction?.('hug');
            rumble('heart');
          } else {
            onAction?.('toggle-expression-fan');
            rumble('light');
          }
        }
        break;
      case 3: // Y
        onOpenMap?.();
        rumble('light');
        break;
      case 4: // LB
        if (!overlay) cycleRoom(-1);
        break;
      case 5: // RB
        if (!overlay) cycleRoom(1);
        break;
      case 6: // LT
        if (!overlay) {
          onCycleLighting?.();
          rumble('light');
        }
        break;
      case 7: // RT
        if (!overlay) {
          onToggleVoice?.();
          rumble('light');
        }
        break;
      case 8: // View / Select
        if (getPhotoBooth?.()?.isOpen?.()) {
          getPhotoBooth().close();
        } else {
          onAction?.('open-photo-booth');
        }
        rumble('medium');
        break;
      case 9: // Menu / Start
        onOpenSettings?.();
        rumble('light');
        break;
      default:
        break;
    }
  }

  function pollGamepad(nowMs) {
    if (destroyed) return;
    if (typeof document !== 'undefined' && document.hidden) {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      gamepadRafId = 0;
      return;
    }
    const gps = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
      ? navigator.getGamepads()
      : [];
    const gp = connectedGamepadIndex >= 0
      ? gps[connectedGamepadIndex]
      : Array.from(gps || []).find(Boolean);

    syncHintBar();
    updateContextPrompt(nowMs);

    if (!gp) {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      getDeckFx?.()?.setParallaxInput?.(0, 0);
      if (isDeck) {
        gamepadRafId = requestAnimationFrame(pollGamepad);
      } else {
        gamepadRafId = 0;
      }
      return;
    }

    const overlay = isOverlayOpen();
    const lx = Math.abs(gp.axes[0] || 0) > 0.18 ? gp.axes[0] : 0;
    const ly = Math.abs(gp.axes[1] || 0) > 0.18 ? gp.axes[1] : 0;
    const rx = Math.abs(gp.axes[2] || 0) > 0.22 ? gp.axes[2] : 0;
    const ry = Math.abs(gp.axes[3] || 0) > 0.22 ? gp.axes[3] : 0;

    // D-pad continuous check
    const up = Boolean(gp.buttons[12]?.pressed);
    const down = Boolean(gp.buttons[13]?.pressed);
    const left = Boolean(gp.buttons[14]?.pressed);
    const right = Boolean(gp.buttons[15]?.pressed);

    if (!overlay) {
      clearGamepadFocus();
      let mx = lx;
      let my = ly;
      if (mx === 0 && my === 0) {
        if (left) mx -= 1;
        if (right) mx += 1;
        if (up) my -= 1;
        if (down) my += 1;
      }
      getCoop?.()?.setAnalogVelocity?.(mx, my);
      getDeckFx?.()?.setParallaxInput?.(rx, ry);
    } else {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      if (nowMs - lastDpadMoveMs > 180) {
        const dx = right ? 1 : left ? -1 : lx > 0.6 ? 1 : lx < -0.6 ? -1 : 0;
        const dy = down ? 1 : up ? -1 : ly > 0.6 ? 1 : ly < -0.6 ? -1 : 0;
        if (dx !== 0 || dy !== 0) {
          lastDpadMoveMs = nowMs;
          moveFocus(dx, dy);
        }
      }
      if (Math.abs(ry) > 0.22) {
        const scroller =
          document.querySelector('#photobooth-overlay:not([hidden]) .pb-body') ||
          document.querySelector('#drawer-sheet:not([hidden]) .drawer-body') ||
          document.querySelector('#play-overlay:not([hidden])');
        if (scroller) scroller.scrollTop += ry * 12;
      }
    }

    for (let i = 0; i <= 9; i += 1) {
      const pressed = Boolean(gp.buttons[i]?.pressed);
      if (pressed && !prevButtons[i]) {
        handlePressed(i);
      }
      prevButtons[i] = pressed;
    }

    gamepadRafId = requestAnimationFrame(pollGamepad);
  }

  function startGamepadLoop() {
    if (gamepadRafId || destroyed) return;
    gamepadRafId = requestAnimationFrame(pollGamepad);
  }

  async function pollTelemetry() {
    if (!bridgeBase || destroyed) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 1600) : null;
    try {
      const res = await fetch(`${bridgeBase}/deck/status`, {
        method: 'GET',
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res.ok) {
        bridgeConnected = false;
        return;
      }
      const data = await res.json();
      if (data && data.ok) {
        bridgeConnected = true;
        telemetry = data;
        powerGovernor?.setDeckTelemetry?.({
          apuTempC: data.apuTempC,
          batteryPct: data.batteryPct,
          charging: data.charging,
          refreshHz: data.refreshHz || 60,
        });
      }
    } catch {
      bridgeConnected = false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function savePhotoToDeck(dataUrl, filename) {
    if (!bridgeBase) return { ok: false, error: 'no_bridge' };
    try {
      const res = await fetch(`${bridgeBase}/deck/save-photo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl, filename }),
      });
      const data = await res.json().catch(() => ({ ok: false }));
      return data;
    } catch {
      return { ok: false, error: 'bridge_unreachable' };
    }
  }

  async function quitToSteam() {
    if (!bridgeBase) {
      showToast?.('Close this window to return to Steam.', { icon: 'exitDoor', tone: 'butter' });
      return false;
    }
    try {
      await fetch(`${bridgeBase}/deck/quit`, { method: 'POST' });
      return true;
    } catch {
      return false;
    }
  }

  function onGpConnect(e) {
    connectedGamepadIndex = e.gamepad.index;
    startGamepadLoop();
  }

  function onGpDisconnect(e) {
    if (connectedGamepadIndex === e.gamepad.index) {
      connectedGamepadIndex = -1;
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      clearGamepadFocus();
    }
  }

  function onVisibilityChange() {
    if (document.hidden) {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      if (gamepadRafId) {
        cancelAnimationFrame(gamepadRafId);
        gamepadRafId = 0;
      }
    } else if (isDeck || connectedGamepadIndex >= 0) {
      startGamepadLoop();
      pollTelemetry();
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('gamepadconnected', onGpConnect);
    window.addEventListener('gamepaddisconnected', onGpDisconnect);
    window.addEventListener('visibilitychange', onVisibilityChange);
  }

  const publicApi = {
    get active() { return isDeck; },
    get bridgeConnected() { return bridgeConnected; },
    get telemetry() { return telemetry; },
    savePhotoToDeck,
    quitToSteam,
    rumble,
    syncHintBar,
    destroy() {
      destroyed = true;
      if (gamepadRafId) {
        cancelAnimationFrame(gamepadRafId);
        gamepadRafId = 0;
      }
      if (telemetryTimer) {
        clearInterval(telemetryTimer);
        telemetryTimer = null;
      }
      clearGamepadFocus();
      if (typeof window !== 'undefined') {
        window.removeEventListener('gamepadconnected', onGpConnect);
        window.removeEventListener('gamepaddisconnected', onGpDisconnect);
        window.removeEventListener('visibilitychange', onVisibilityChange);
      }
    },
  };

  if (typeof window !== 'undefined') {
    window.__secondHomeDeck = publicApi;
  }

  if (isDeck) {
    startGamepadLoop();
  }
  if (bridgeBase) {
    pollTelemetry();
    telemetryTimer = setInterval(pollTelemetry, TELEMETRY_POLL_MS);
  }

  return publicApi;
}
