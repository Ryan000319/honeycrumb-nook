// Second Home v28 (5.15.0): Native Electron Steam Deck Runtime, Hardware Controls & Virtual Cursor
// Connects natively via window.SecondHomeDeckNative Electron IPC (with legacy deck_bridge fallback),
// manages live APU/battery telemetry, Save to Deck Pictures, Open Pictures Folder, Fullscreen toggle,
// Exit to Steam, full dual-stick + L3/R3 + D-pad + ABXY + LB/RB + LT/RT + L4/L5/R4/R5 grip controls,
// on-screen virtual hand cursor for mini-games & Photo Booth decorate, hybrid touch/trackpad auto-switch,
// context [A] interactable prompt pill, bottom controller hint legend, and dual-rumble.
// Strictly zero em-dashes, zero en-dashes, zero raw Unicode emojis.

import { isSteamDeckMode } from './ios-bridge.js';

const DEFAULT_BRIDGE_PORT = 41927;
const TELEMETRY_POLL_MS = 12000;
const HOUSE_ROOM_ORDER = ['bakery', 'living', 'kitchen', 'office', 'garden', 'loft', 'bath'];
const DRAWER_TAB_ORDER = ['play', 'decor', 'closet', 'pets', 'travel', 'us'];

const RUMBLE_PROFILES = {
  light: { duration: 40, weakMagnitude: 0.14, strongMagnitude: 0.05 },
  medium: { duration: 75, weakMagnitude: 0.3, strongMagnitude: 0.18 },
  shutter: { duration: 95, weakMagnitude: 0.48, strongMagnitude: 0.38 },
  heart: { duration: 110, weakMagnitude: 0.25, strongMagnitude: 0.12 },
  success: { duration: 140, weakMagnitude: 0.38, strongMagnitude: 0.24 },
};

function getNativeDeckBridge() {
  if (typeof window === 'undefined') return null;
  return window.SecondHomeDeckNative && window.SecondHomeDeckNative.isNative
    ? window.SecondHomeDeckNative
    : null;
}

function readDeckParams(nativeDeck) {
  const out = { active: false, bridgePort: 0 };
  if (typeof window === 'undefined') return out;
  if (nativeDeck) {
    out.active = true;
    try {
      window.localStorage?.setItem('sh_platform', 'steamdeck');
    } catch {
      // Ignore storage errors
    }
    return out;
  }
  try {
    const params = new URLSearchParams(window.location?.search || '');
    const plat = params.get('platform') || '';
    const nativeParam = params.get('nativeDeck') || '';
    const portRaw = Number(params.get('deckBridge') || 0);

    if (plat === 'steamdeck' || nativeParam === '1') {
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
    }
  } catch {
    // Ignore URL errors
  }
  return out;
}

function isTextInputFocused(el) {
  const node = el || (typeof document !== 'undefined' ? document.activeElement : null);
  if (!node || !node.tagName) return false;
  const tag = node.tagName.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  return Boolean(node.isContentEditable);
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
  onOpenTab,
  onOpenControllerGuide,
  onCloseTopmost,
  powerGovernor,
  showToast,
} = {}) {
  const nativeDeck = getNativeDeckBridge();
  const isNativeElectron = Boolean(nativeDeck);
  const params = readDeckParams(nativeDeck);
  const isDeck = params.active;
  const bridgePort = params.bridgePort;
  const bridgeBase = !nativeDeck && bridgePort ? `http://127.0.0.1:${bridgePort}` : '';

  let bridgeConnected = isNativeElectron;
  let telemetry = null;
  let telemetryTimer = null;
  let gamepadRafId = 0;
  let connectedGamepadIndex = -1;
  let destroyed = false;
  let prevButtons = [];
  let lastDpadMoveMs = 0;
  let lastPollMs = 0;
  let focusedEl = null;
  let promptEl = null;
  let hintBarEl = null;
  let lastPromptKey = '';
  let lastPromptCheckMs = 0;
  let currentInteractable = null;

  // Movement & virtual hand cursor state
  let jogActive = false;
  let precisionCursor = false;
  let cursorEl = null;
  let cursorActive = false;
  let cursorInitialized = false;
  let cursorX = 640;
  let cursorY = 400;
  let cursorPressed = false;
  let cursorPressBtn = -1;
  let cursorDownTarget = null;
  let lastRealPointerX = -1;
  let lastRealPointerY = -1;

  // Synthesized keyboard state for mini-games
  const heldSynthKeys = new Map();

  if (isDeck && typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.platform = 'steamdeck';
    if (isNativeElectron) {
      document.documentElement.dataset.nativeDeck = 'true';
    }
  }

  function clearGamepadFocus() {
    if (focusedEl && focusedEl.classList) {
      focusedEl.classList.remove('deck-gamepad-focus');
    }
    focusedEl = null;
  }

  function getActiveMinigameCanvas() {
    if (typeof document === 'undefined') return null;
    const canvas = document.querySelector('#play-overlay:not([hidden]) canvas');
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    return r.width > 20 && r.height > 20 ? canvas : null;
  }

  function isMinigameActive() {
    return Boolean(getActiveMinigameCanvas());
  }

  function getPhotoBoothDecorateCanvas() {
    if (typeof document === 'undefined') return null;
    const overlay = document.querySelector('#photobooth-overlay:not([hidden])');
    if (!overlay) return null;
    const canvas =
      overlay.querySelector('#pb-decorate-canvas') ||
      overlay.querySelector('#pb-strip-preview-canvas canvas');
    if (!canvas) return null;
    const r = canvas.getBoundingClientRect();
    return r.width > 20 && r.height > 20 ? canvas : null;
  }

  function isPhotoBoothDecorateActive() {
    if (typeof document === 'undefined') return false;
    const overlay = document.querySelector('#photobooth-overlay:not([hidden])');
    if (!overlay) return false;
    return Boolean(
      overlay.querySelector('#pb-decorate-canvas') ||
      overlay.querySelector('.pb-decorate-layout')
    );
  }

  function isPhotoBoothShootActive() {
    if (typeof document === 'undefined') return false;
    const overlay = document.querySelector('#photobooth-overlay:not([hidden])');
    if (!overlay) return false;
    if (isPhotoBoothDecorateActive()) return false;
    return Boolean(overlay.querySelector('.pb-shoot-layout, [data-pb="shuffle-prompts"]'));
  }

  function getVirtualCursorSurface() {
    if (getPhotoBooth?.()?.isOpen?.()) {
      return getPhotoBoothDecorateCanvas();
    }
    return getActiveMinigameCanvas();
  }

  function isDrawerSheetOpen() {
    if (typeof document === 'undefined') return false;
    if (getPhotoBooth?.()?.isOpen?.()) return false;
    if (
      document.querySelector('#settings-popover:not([hidden])') ||
      document.querySelector('#qol-modal-overlay:not([hidden])') ||
      document.querySelector('#hf-modal-backdrop:not([hidden])') ||
      document.querySelector('#play-overlay:not([hidden])')
    ) {
      return false;
    }
    return Boolean(document.querySelector('#drawer-sheet:not([hidden])'));
  }

  function getFocusableButtons() {
    if (typeof document === 'undefined') return [];
    const scope =
      document.querySelector('#photobooth-overlay:not([hidden])') ||
      document.querySelector('#settings-popover:not([hidden])') ||
      document.querySelector('#qol-modal-overlay:not([hidden])') ||
      document.querySelector('#hf-modal-backdrop:not([hidden])') ||
      document.querySelector('#drawer-sheet:not([hidden])') ||
      document.querySelector('#play-overlay:not([hidden])');
    if (!scope) return [];
    const list = Array.from(
      scope.querySelectorAll('button:not([disabled]), input:not([disabled]):not([type="hidden"]), [role="button"]')
    );
    return list.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 4 && r.height > 4;
    });
  }

  function isOverlayOpen() {
    if (getPhotoBooth?.()?.isOpen?.()) return true;
    if (typeof document === 'undefined') return false;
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

  function setSynthKey(key, code, down) {
    if (typeof window === 'undefined') return;
    const isHeld = heldSynthKeys.has(key);
    if (down === isHeld) return;

    if (down) {
      heldSynthKeys.set(key, code);
    } else {
      heldSynthKeys.delete(key);
    }

    const evt = new KeyboardEvent(down ? 'keydown' : 'keyup', {
      key,
      code,
      bubbles: true,
      cancelable: true,
    });
    const target = getActiveMinigameCanvas() || window;
    target.dispatchEvent(evt);
  }

  function releaseAllSynthKeys() {
    if (heldSynthKeys.size === 0) return;
    const entries = Array.from(heldSynthKeys.entries());
    heldSynthKeys.clear();
    const target = getActiveMinigameCanvas() || (typeof window !== 'undefined' ? window : null);
    if (!target) return;
    for (const [key, code] of entries) {
      target.dispatchEvent(
        new KeyboardEvent('keyup', {
          key,
          code,
          bubbles: true,
          cancelable: true,
        })
      );
    }
  }

  function ensureCursorEl() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (cursorEl && document.body.contains(cursorEl)) return cursorEl;
    cursorEl = document.getElementById('deck-virtual-cursor');
    if (!cursorEl) {
      cursorEl = document.createElement('div');
      cursorEl.id = 'deck-virtual-cursor';
      cursorEl.className = 'deck-virtual-cursor';
      cursorEl.setAttribute('aria-hidden', 'true');
      cursorEl.hidden = true;
      cursorEl.style.position = 'fixed';
      cursorEl.style.left = '0';
      cursorEl.style.top = '0';
      cursorEl.style.zIndex = '9999';
      cursorEl.style.pointerEvents = 'none';
      cursorEl.style.willChange = 'transform';
      cursorEl.innerHTML =
        '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">' +
        '<path d="M4 3L21 11.5L13.2 13.8L10.6 21.5L4 3Z" fill="#FFF8E6" stroke="#3B2820" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<circle cx="15.5" cy="15.5" r="2.2" fill="#FFE27A" stroke="#3B2820" stroke-width="1.4"/>' +
        '</svg>';
      document.body.appendChild(cursorEl);
    }
    return cursorEl;
  }

  function positionVirtualCursor() {
    const el = ensureCursorEl();
    if (!el) return;
    el.style.transform = `translate3d(${Math.round(cursorX)}px, ${Math.round(cursorY)}px, 0)`;
  }

  function showVirtualCursor(surface) {
    const el = ensureCursorEl();
    if (!el) return;
    if (!cursorInitialized) {
      if (surface && typeof surface.getBoundingClientRect === 'function') {
        const r = surface.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          cursorX = r.left + r.width * 0.5;
          cursorY = r.top + r.height * 0.5;
        }
      } else if (typeof window !== 'undefined') {
        cursorX = (window.innerWidth || 1280) * 0.5;
        cursorY = (window.innerHeight || 800) * 0.5;
      }
      cursorInitialized = true;
    }
    cursorActive = true;
    el.hidden = false;
    el.classList.toggle('is-precision', precisionCursor);
    el.classList.toggle('is-pressed', cursorPressed);
    positionVirtualCursor();
  }

  function dispatchSyntheticPointer(type, target, x, y, buttons) {
    if (!target || typeof target.dispatchEvent !== 'function') return;
    const init = {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: y,
      screenX: x,
      screenY: y,
      button: 0,
      buttons,
      pointerId: 1,
      pointerType: 'mouse',
      isPrimary: true,
    };
    const EvtCtor = typeof PointerEvent === 'function' ? PointerEvent : MouseEvent;
    target.dispatchEvent(new EvtCtor(type, init));
  }

  function pressVirtualCursor(btnIdx) {
    if (cursorPressed || typeof document === 'undefined') return;
    const target = document.elementFromPoint(cursorX, cursorY);
    if (!target) return;
    cursorPressed = true;
    cursorPressBtn = btnIdx;
    cursorDownTarget = target;
    if (cursorEl) cursorEl.classList.add('is-pressed');
    dispatchSyntheticPointer('pointerdown', target, cursorX, cursorY, 1);
  }

  function releaseVirtualCursor(aborted = false) {
    if (!cursorPressed) return;
    const downTarget = cursorDownTarget;
    cursorPressed = false;
    cursorPressBtn = -1;
    cursorDownTarget = null;
    if (cursorEl) cursorEl.classList.remove('is-pressed');

    if (typeof document === 'undefined') return;
    const upTarget = document.elementFromPoint(cursorX, cursorY) || downTarget;
    if (upTarget) {
      dispatchSyntheticPointer('pointerup', upTarget, cursorX, cursorY, 0);
      if (!aborted) {
        upTarget.dispatchEvent(
          new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            clientX: cursorX,
            clientY: cursorY,
            button: 0,
          })
        );
      }
    }
  }

  function hideVirtualCursor() {
    if (cursorPressed) {
      releaseVirtualCursor(true);
    }
    cursorActive = false;
    cursorInitialized = false;
    if (cursorEl) {
      cursorEl.hidden = true;
      cursorEl.classList.remove('is-pressed');
    }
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
      act
        .playEffect('dual-rumble', {
          startDelay: 0,
          duration: prof.duration,
          weakMagnitude: prof.weakMagnitude,
          strongMagnitude: prof.strongMagnitude,
        })
        .catch(() => {});
    } catch {
      // Ignore rumble unsupported errors
    }
  }

  function syncHintBar() {
    if (typeof document === 'undefined') return;
    if (!hintBarEl) hintBarEl = document.getElementById('deck-hint-bar');
    if (!hintBarEl) return;
    const st = getState?.();
    const showHints = isDeck && st?.settings?.deckHints !== false && !isOverlayOpen();
    if (!showHints) {
      hintBarEl.hidden = true;
      return;
    }
    hintBarEl.hidden = false;
    if (hintBarEl.dataset.built !== 'v28') {
      hintBarEl.dataset.built = 'v28';
      hintBarEl.innerHTML = [
        '<span class="dk-hint"><kbd>L</kbd> Move</span>',
        '<span class="dk-hint"><kbd>A</kbd> Use</span>',
        '<span class="dk-hint"><kbd class="is-wide">LB</kbd>/<kbd class="is-wide">RB</kbd> Room</span>',
        '<span class="dk-hint"><kbd>X</kbd> Emote</span>',
        '<span class="dk-hint"><kbd>Y</kbd> Map</span>',
        '<span class="dk-hint"><kbd class="is-wide">View</kbd> Booth</span>',
        '<span class="dk-hint"><kbd class="is-wide">Menu</kbd> Settings</span>',
        '<span class="dk-hint"><kbd class="is-wide">L4</kbd>-<kbd class="is-wide">R5</kbd> Grips</span>',
      ].join('');
    }
  }

  function updateContextPrompt(nowMs) {
    if (typeof document === 'undefined') return;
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

  function cycleDrawerTab(delta) {
    const cur = getState?.()?.ui?.activeDrawer || 'play';
    const idx = DRAWER_TAB_ORDER.indexOf(cur);
    const nextIdx = ((idx >= 0 ? idx : 0) + delta + DRAWER_TAB_ORDER.length) % DRAWER_TAB_ORDER.length;
    const nextTab = DRAWER_TAB_ORDER[nextIdx];
    clearGamepadFocus();
    if (typeof onOpenTab === 'function') {
      onOpenTab(nextTab);
    } else if (typeof document !== 'undefined') {
      const tabBtn = document.querySelector(`[data-drawer="${nextTab}"], [data-tab="${nextTab}"]`);
      tabBtn?.click();
    }
    rumble('light');
  }

  function cyclePhotoBoothTheme(delta) {
    const pb = getPhotoBooth?.();
    if (typeof pb?.cyclePaperTheme === 'function') {
      pb.cyclePaperTheme(delta);
      return;
    }
    if (typeof document === 'undefined') return;
    const chips = Array.from(document.querySelectorAll('#photobooth-overlay .pb-theme-chip'));
    if (chips.length === 0) return;
    const curIdx = chips.findIndex((c) => c.classList.contains('is-active'));
    const nextIdx = ((curIdx >= 0 ? curIdx : 0) + delta + chips.length) % chips.length;
    chips[nextIdx]?.click();
  }

  function cyclePhotoBoothFilter(delta) {
    const pb = getPhotoBooth?.();
    if (typeof pb?.cycleFilter === 'function') {
      pb.cycleFilter(delta);
      return;
    }
    if (typeof document === 'undefined') return;
    const chips = Array.from(document.querySelectorAll('#photobooth-overlay [data-pb="set-filter"]'));
    if (chips.length === 0) return;
    const curIdx = chips.findIndex((c) => c.classList.contains('is-active'));
    const nextIdx = ((curIdx >= 0 ? curIdx : 0) + delta + chips.length) % chips.length;
    chips[nextIdx]?.click();
  }

  function switchPhotoBoothTab() {
    const pb = getPhotoBooth?.();
    const curTab =
      pb?.getTab?.() ||
      pb?.getActiveTab?.() ||
      (typeof document !== 'undefined' &&
      document.querySelector(
        '#photobooth-overlay .pb-tab-btn[data-pb="tab-album"].is-active, #photobooth-overlay .pb-tab-btn[data-tab="album"].is-active'
      )
        ? 'album'
        : 'shoot');
    const nextTab = curTab === 'album' ? 'shoot' : 'album';
    clearGamepadFocus();
    if (typeof pb?.switchTab === 'function') {
      pb.switchTab(nextTab);
      return;
    }
    if (typeof document !== 'undefined') {
      const targetBtn = document.querySelector(
        `#photobooth-overlay .pb-tab-btn[data-pb="tab-${nextTab}"], #photobooth-overlay .pb-tab-btn[data-tab="${nextTab}"]`
      );
      targetBtn?.click();
    }
  }

  function triggerGripAction(grip) {
    switch (grip) {
      case 'L4':
        onAction?.('toggle-hold-hands');
        rumble('heart');
        break;
      case 'L5':
        if (typeof onOpenTab === 'function') {
          onOpenTab('play');
        } else if (typeof document !== 'undefined') {
          document.querySelector('[data-drawer="play"], [data-tab="play"]')?.click();
        }
        rumble('light');
        break;
      case 'R4':
        onAction?.('toggle-jukebox');
        rumble('light');
        break;
      case 'R5':
        onAction?.('send-nudge');
        rumble('medium');
        break;
      default:
        break;
    }
  }

  function handlePressed(btnIdx) {
    const overlay = isOverlayOpen();
    const pb = getPhotoBooth?.();
    const pbOpen = Boolean(pb?.isOpen?.());
    const pbDecorate = pbOpen && isPhotoBoothDecorateActive();
    const minigameActive = isMinigameActive();
    const cursorSurface = getVirtualCursorSurface();

    switch (btnIdx) {
      case 0: // A
        if (cursorActive && cursorSurface) {
          pressVirtualCursor(0);
          rumble('light');
        } else if (pbOpen) {
          if (focusedEl && document.body.contains(focusedEl)) {
            focusedEl.click();
            rumble('light');
          } else if (!pbDecorate) {
            pb.triggerPrimaryShutter?.();
            rumble('shutter');
          } else if (cursorSurface) {
            showVirtualCursor(cursorSurface);
            pressVirtualCursor(0);
            rumble('light');
          }
        } else if (overlay) {
          if (focusedEl && document.body.contains(focusedEl)) {
            focusedEl.click();
            rumble('light');
          } else if (minigameActive && cursorSurface) {
            showVirtualCursor(cursorSurface);
            pressVirtualCursor(0);
            rumble('light');
          } else {
            const first = getFocusableButtons()[0];
            if (first) {
              first.click();
              rumble('light');
            }
          }
        } else if (currentInteractable?.el) {
          currentInteractable.el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
          rumble('medium');
        }
        break;

      case 1: // B
        if (cursorPressed) {
          releaseVirtualCursor(true);
        }
        clearGamepadFocus();
        if (pbOpen) {
          pb.close();
        } else if (overlay) {
          onCloseTopmost?.();
        } else {
          onAction?.('stand-up');
        }
        rumble('light');
        break;

      case 2: // X
        if (pbOpen && isPhotoBoothShootActive()) {
          if (typeof pb?.shufflePrompts === 'function') {
            pb.shufflePrompts();
          } else if (typeof document !== 'undefined') {
            document.querySelector('#photobooth-overlay [data-pb="shuffle-prompts"]')?.click();
          }
          rumble('light');
        } else if (!overlay) {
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
        if (pbOpen && pbDecorate) {
          cyclePhotoBoothTheme(1);
          rumble('light');
        } else if (!overlay) {
          onOpenMap?.();
          rumble('light');
        }
        break;

      case 4: // LB
      case 5: { // RB
        const delta = btnIdx === 4 ? -1 : 1;
        if (pbOpen) {
          if (pbDecorate) {
            cyclePhotoBoothTheme(delta);
          } else {
            switchPhotoBoothTab();
          }
          rumble('light');
        } else if (isDrawerSheetOpen()) {
          cycleDrawerTab(delta);
        } else if (!overlay) {
          cycleRoom(delta);
        }
        break;
      }

      case 6: // LT
        if (minigameActive) {
          setSynthKey(' ', 'Space', true);
          rumble('light');
        } else if (pbOpen) {
          cyclePhotoBoothFilter(1);
          rumble('light');
        } else if (!overlay) {
          onCycleLighting?.();
          rumble('light');
        }
        break;

      case 7: // RT
        if (minigameActive && cursorSurface) {
          showVirtualCursor(cursorSurface);
          pressVirtualCursor(7);
          rumble('light');
        } else if (pbOpen) {
          if (pbDecorate && cursorSurface) {
            showVirtualCursor(cursorSurface);
            pressVirtualCursor(7);
            rumble('light');
          } else if (pb.triggerPrimaryShutter?.() !== false) {
            rumble('shutter');
          }
        } else if (!overlay) {
          onToggleVoice?.();
          rumble('light');
        }
        break;

      case 8: // View / Select
        if (pbOpen) {
          pb.close();
        } else {
          onAction?.('open-photo-booth');
        }
        rumble('medium');
        break;

      case 9: // Menu / Start
        onOpenSettings?.();
        rumble('light');
        break;

      case 10: // L3
        if (!overlay && getCoop?.()?.isInProximity?.()) {
          onAction?.('toggle-hold-hands');
          rumble('heart');
        } else {
          jogActive = !jogActive;
          rumble('light');
          showToast?.(jogActive ? 'Brisk walk on' : 'Relaxed stroll', {
            icon: 'gamepad',
            tone: 'butter',
            duration: 1500,
          });
        }
        break;

      case 11: // R3
        if (cursorSurface || cursorActive) {
          precisionCursor = !precisionCursor;
          if (cursorEl) cursorEl.classList.toggle('is-precision', precisionCursor);
          rumble('light');
          showToast?.(precisionCursor ? 'Precision cursor on' : 'Standard cursor', {
            icon: 'gamepad',
            tone: 'butter',
            duration: 1400,
          });
        } else if (!overlay) {
          onAction?.('snap-polaroid');
          rumble('shutter');
        }
        break;

      case 17: // L4
        triggerGripAction('L4');
        break;
      case 18: // L5
        triggerGripAction('L5');
        break;
      case 19: // R4
        triggerGripAction('R4');
        break;
      case 20: // R5
        triggerGripAction('R5');
        break;

      default:
        break;
    }
  }

  function handleReleased(btnIdx) {
    if (btnIdx === 0 && cursorPressed && cursorPressBtn === 0) {
      releaseVirtualCursor(false);
    } else if (btnIdx === 7 && cursorPressed && cursorPressBtn === 7) {
      releaseVirtualCursor(false);
    } else if (btnIdx === 6 && heldSynthKeys.has(' ')) {
      setSynthKey(' ', 'Space', false);
    }
  }

  function readButtonPressed(gp, idx) {
    const btn = gp.buttons[idx];
    if (!btn) return false;
    if (idx === 6 || idx === 7) {
      return Boolean(btn.pressed || (typeof btn.value === 'number' && btn.value > 0.35));
    }
    return Boolean(btn.pressed);
  }

  function pollGamepad(nowMs) {
    if (destroyed) return;
    if (typeof document !== 'undefined' && document.hidden) {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      releaseAllSynthKeys();
      hideVirtualCursor();
      gamepadRafId = 0;
      lastPollMs = 0;
      return;
    }

    const dt = lastPollMs > 0 ? Math.min(0.05, Math.max(0.004, (nowMs - lastPollMs) / 1000)) : 1 / 60;
    lastPollMs = nowMs;

    const gps =
      typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
        ? navigator.getGamepads()
        : [];
    const gp =
      connectedGamepadIndex >= 0
        ? gps[connectedGamepadIndex]
        : Array.from(gps || []).find(Boolean);

    syncHintBar();
    updateContextPrompt(nowMs);

    if (!gp) {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      getDeckFx?.()?.setParallaxInput?.(0, 0);
      releaseAllSynthKeys();
      hideVirtualCursor();
      if (isDeck) {
        gamepadRafId = requestAnimationFrame(pollGamepad);
      } else {
        gamepadRafId = 0;
      }
      return;
    }

    const overlay = isOverlayOpen();
    const minigameActive = isMinigameActive();
    const cursorSurface = getVirtualCursorSurface();

    if (!minigameActive && heldSynthKeys.size > 0) {
      releaseAllSynthKeys();
    }
    if (!cursorSurface && (cursorActive || cursorPressed)) {
      hideVirtualCursor();
    }

    const lx = Math.abs(gp.axes[0] || 0) > 0.18 ? gp.axes[0] : 0;
    const ly = Math.abs(gp.axes[1] || 0) > 0.18 ? gp.axes[1] : 0;
    const rDead = cursorSurface ? 0.16 : 0.22;
    const rx = Math.abs(gp.axes[2] || 0) > rDead ? gp.axes[2] : 0;
    const ry = Math.abs(gp.axes[3] || 0) > rDead ? gp.axes[3] : 0;

    // D-pad continuous state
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
      const speedMul = jogActive ? 1.45 : 1.0;
      getCoop?.()?.setAnalogVelocity?.(mx * speedMul, my * speedMul);
      getDeckFx?.()?.setParallaxInput?.(rx, ry);
    } else if (minigameActive) {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      getDeckFx?.()?.setParallaxInput?.(0, 0);
      setSynthKey('ArrowLeft', 'ArrowLeft', left || lx < -0.38);
      setSynthKey('ArrowRight', 'ArrowRight', right || lx > 0.38);
      setSynthKey('ArrowUp', 'ArrowUp', up || ly < -0.38);
      setSynthKey('ArrowDown', 'ArrowDown', down || ly > 0.38);
    } else {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      getDeckFx?.()?.setParallaxInput?.(0, 0);
      if (nowMs - lastDpadMoveMs > 180) {
        const dx = right ? 1 : left ? -1 : lx > 0.6 ? 1 : lx < -0.6 ? -1 : 0;
        const dy = down ? 1 : up ? -1 : ly > 0.6 ? 1 : ly < -0.6 ? -1 : 0;
        if (dx !== 0 || dy !== 0) {
          lastDpadMoveMs = nowMs;
          moveFocus(dx, dy);
        }
      }
    }

    // Right Stick: Virtual Hand Cursor on active canvas surfaces, or smooth scroll in drawers/modals
    if (overlay && cursorSurface) {
      if (rx !== 0 || ry !== 0) {
        showVirtualCursor(cursorSurface);
        const speed = precisionCursor ? 240 : 540;
        const maxW = typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280;
        const maxH = typeof window !== 'undefined' ? window.innerHeight || 800 : 800;
        cursorX = Math.max(4, Math.min(maxW - 4, cursorX + rx * speed * dt));
        cursorY = Math.max(4, Math.min(maxH - 4, cursorY + ry * speed * dt));
        positionVirtualCursor();
        const moveTarget =
          cursorPressed && cursorDownTarget
            ? cursorDownTarget
            : typeof document !== 'undefined'
              ? document.elementFromPoint(cursorX, cursorY)
              : null;
        if (moveTarget) {
          dispatchSyntheticPointer('pointermove', moveTarget, cursorX, cursorY, cursorPressed ? 1 : 0);
        }
      }
    } else if (overlay && Math.abs(ry) > 0.22 && typeof document !== 'undefined') {
      const scroller =
        document.querySelector('#photobooth-overlay:not([hidden]) .pb-body') ||
        document.querySelector('#settings-popover:not([hidden]) .settings-scroll') ||
        document.querySelector('#settings-popover:not([hidden])') ||
        document.querySelector('#qol-modal-overlay:not([hidden]) .qol-modal-body') ||
        document.querySelector('#hf-modal-backdrop:not([hidden]) .hf-modal-body') ||
        document.querySelector('#drawer-sheet:not([hidden]) .drawer-body') ||
        document.querySelector('#play-overlay:not([hidden])');
      if (scroller) scroller.scrollTop += ry * 14;
    }

    // Poll standard buttons (0..11) + Steam Deck back grip buttons (17..20)
    const buttonIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 17, 18, 19, 20];
    for (const idx of buttonIndices) {
      const pressed = readButtonPressed(gp, idx);
      const wasPressed = Boolean(prevButtons[idx]);
      if (pressed && !wasPressed) {
        handlePressed(idx);
      } else if (!pressed && wasPressed) {
        handleReleased(idx);
      }
      prevButtons[idx] = pressed;
    }

    gamepadRafId = requestAnimationFrame(pollGamepad);
  }

  function startGamepadLoop() {
    if (gamepadRafId || destroyed) return;
    lastPollMs = 0;
    gamepadRafId = requestAnimationFrame(pollGamepad);
  }

  async function pollTelemetry() {
    if (destroyed) return;
    if (typeof document !== 'undefined' && document.hidden) return;

    if (nativeDeck) {
      try {
        const data = await nativeDeck.getTelemetry();
        if (data && data.ok !== false) {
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
        // Keep nativeDeck handle active even if one telemetry read throws
      }
      return;
    }

    if (!bridgeBase) return;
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
    if (nativeDeck) {
      try {
        const res = await nativeDeck.savePhoto(dataUrl, filename);
        return res || { ok: false, error: 'empty_response' };
      } catch {
        return { ok: false, error: 'native_ipc_error' };
      }
    }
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

  async function openPicturesFolder() {
    if (nativeDeck && typeof nativeDeck.openPicturesFolder === 'function') {
      try {
        return await nativeDeck.openPicturesFolder();
      } catch {
        return { ok: false, error: 'native_ipc_error' };
      }
    }
    showToast?.('Saved strips live in ~/Pictures/SecondHome on Steam Deck.', {
      icon: 'gamepad',
      tone: 'butter',
      duration: 2400,
    });
    return { ok: false, error: 'not_native' };
  }

  async function toggleFullscreen() {
    if (nativeDeck && typeof nativeDeck.toggleFullscreen === 'function') {
      try {
        return await nativeDeck.toggleFullscreen();
      } catch {
        return { ok: false, error: 'native_ipc_error' };
      }
    }
    if (typeof document !== 'undefined') {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
          return { ok: true, fullscreen: false };
        }
        await document.documentElement.requestFullscreen();
        return { ok: true, fullscreen: true };
      } catch {
        return { ok: false, fullscreen: Boolean(document.fullscreenElement) };
      }
    }
    return { ok: false, fullscreen: false };
  }

  async function quitToSteam() {
    if (nativeDeck && typeof nativeDeck.quit === 'function') {
      try {
        await nativeDeck.quit();
        return true;
      } catch {
        return false;
      }
    }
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
      releaseAllSynthKeys();
      hideVirtualCursor();
      clearGamepadFocus();
    }
  }

  function onVisibilityChange() {
    if (document.hidden) {
      getCoop?.()?.setAnalogVelocity?.(0, 0);
      releaseAllSynthKeys();
      hideVirtualCursor();
      if (gamepadRafId) {
        cancelAnimationFrame(gamepadRafId);
        gamepadRafId = 0;
      }
    } else if (isDeck || connectedGamepadIndex >= 0) {
      startGamepadLoop();
      pollTelemetry();
    }
  }

  function onWindowBlur() {
    releaseAllSynthKeys();
    if (cursorPressed) {
      releaseVirtualCursor(true);
    }
  }

  function onGripKeyDown(e) {
    if (destroyed || !e || e.repeat) return;
    if (isTextInputFocused(e.target)) return;
    if (e.key === 'F13') {
      e.preventDefault();
      triggerGripAction('L4');
    } else if (e.key === 'F14') {
      e.preventDefault();
      triggerGripAction('L5');
    } else if (e.key === 'F15') {
      e.preventDefault();
      triggerGripAction('R4');
    } else if (e.key === 'F16') {
      e.preventDefault();
      triggerGripAction('R5');
    }
  }

  function onRealPointerMove(e) {
    if (!e || !e.isTrusted) return;
    const dx = lastRealPointerX >= 0 ? Math.abs(e.clientX - lastRealPointerX) : 99;
    const dy = lastRealPointerY >= 0 ? Math.abs(e.clientY - lastRealPointerY) : 99;
    lastRealPointerX = e.clientX;
    lastRealPointerY = e.clientY;
    if (dx < 3 && dy < 3) return;
    if (cursorActive || cursorPressed) {
      hideVirtualCursor();
    }
    if (focusedEl) {
      clearGamepadFocus();
    }
  }

  function onRealTouchStart(e) {
    if (!e || !e.isTrusted) return;
    if (cursorActive || cursorPressed) {
      hideVirtualCursor();
    }
    if (focusedEl) {
      clearGamepadFocus();
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('gamepadconnected', onGpConnect);
    window.addEventListener('gamepaddisconnected', onGpDisconnect);
    window.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('keydown', onGripKeyDown);
    window.addEventListener('pointermove', onRealPointerMove, { passive: true, capture: true });
    window.addEventListener('touchstart', onRealTouchStart, { passive: true, capture: true });
  }

  const publicApi = {
    get active() { return isDeck; },
    get isNativeElectron() { return isNativeElectron; },
    get bridgeConnected() { return bridgeConnected; },
    get telemetry() { return telemetry; },
    savePhotoToDeck,
    openPicturesFolder,
    toggleFullscreen,
    openControllerGuide: () => onOpenControllerGuide?.(),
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
      releaseAllSynthKeys();
      hideVirtualCursor();
      clearGamepadFocus();
      if (typeof window !== 'undefined') {
        window.removeEventListener('gamepadconnected', onGpConnect);
        window.removeEventListener('gamepaddisconnected', onGpDisconnect);
        window.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('blur', onWindowBlur);
        window.removeEventListener('keydown', onGripKeyDown);
        window.removeEventListener('pointermove', onRealPointerMove, { capture: true });
        window.removeEventListener('touchstart', onRealTouchStart, { capture: true });
      }
    },
  };

  if (typeof window !== 'undefined') {
    window.__secondHomeDeck = publicApi;
  }

  if (isDeck) {
    startGamepadLoop();
  }
  if (nativeDeck || bridgeBase) {
    pollTelemetry();
    telemetryTimer = setInterval(pollTelemetry, TELEMETRY_POLL_MS);
  }

  return publicApi;
}
