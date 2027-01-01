// Second Home v24: Foreground Upgradeable Spots (11 spots x 4 tiers) + 10 Fixed Accent Props
// Hand-inked Japanese picture-book matte-gouache cel SVG modules for the 2.5D depth stage.
// Ink: #3B2820 at 1.6px silhouettes / 1.15px inner seams, #6E5041 0.38 grain, 3-value matte cel shading,
// flat grounded contact shadows rgba(59,40,32,0.14). Zero gradients, zero blur, zero drop-shadow.
// Motion: GPU transform/opacity only on inner <g class="fx-part"> / <g class="fgx-*"> nodes that never
// carry an inline transform attribute. Paused by data-scene-paused, cool/saver power modes, reduced motion.
// Strict Rules: Pure printable ASCII only (zero em-dashes, zero en-dashes, zero raw Unicode emojis).
//
// Public API:
//   renderForegroundSpotTier(spotId, tier, ctx)   -> '<g class="fg-spot ...">...</g>' in absolute room coords
//   renderForegroundSpotThumb(spotId, tier)       -> 110x86 '<svg class="spot-thumb-svg">'
//   renderFixedAccentPropSvg(propId, ctx)         -> '<g class="fg-accent-prop ...">...</g>' in absolute room coords
//   ensureForegroundSpotStyles()                  -> idempotent <style id="sh-fg-spot-styles"> injection
//   FOREGROUND_SPOT_IDS, FIXED_ACCENT_PROP_IDS, getForegroundSpotRect(), getForegroundSpotBounds(),
//   getFixedAccentPropRect()
//
// ctx keys: part ('base'|'back' for living_sofa, 'back'|'front' (or 'top'|'bottom') for bath_tub),
//   interactive (false hides toggle-room-fx hitboxes), drawerOpen, basketOpen, lampOn, steamBoost,
//   blanketColor (key or hex), bathColor (hex), playing (jukebox/gramophone), fitRect {x,y,w,h} (optional re-fit).

// ============================================================================
// 0. SHARED INK, GOUACHE PALETTE HELPERS & SVG PRIMITIVES
// ============================================================================

const INK = '#3B2820';
const GRAIN = '#6E5041';
const HI = '#FFFDF7';
const SHADOW = 'rgba(59,40,32,0.14)';
const SW = 1.6;
const SW2 = 1.15;

let fgUidSeq = 0;
function fgUid(prefix = 'fgs') {
  fgUidSeq = (fgUidSeq + 1) % 999999;
  return `${prefix}-${fgUidSeq}`;
}

function f1(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '0';
  return String(Math.round(v * 10) / 10);
}

function clampTier(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.floor(n)));
}

function escAttr(val) {
  return String(val == null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function mix(hexA, hexB, t) {
  const parse = (h) => {
    const clean = String(h || '#FFFFFF').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [255, 255, 255];
  };
  const a = parse(hexA);
  const b = parse(hexB);
  const k = Math.max(0, Math.min(1, t));
  const ch = (i) => Math.round(a[i] + (b[i] - a[i]) * k).toString(16).padStart(2, '0');
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

// 3-value matte gouache: base -> shade (cel shadow) -> lift (rim highlight tone)
function shade(hex, k = 0.14) {
  return mix(hex, INK, k);
}
function deep(hex, k = 0.3) {
  return mix(hex, INK, k);
}
function lift(hex, k = 0.42) {
  return mix(hex, HI, k);
}

const BLANKET_COLORS = {
  cream: '#FFF3DF',
  blush: '#F6B8C8',
  rose: '#FF94B2',
  sage: '#92D492',
  butter: '#FFD658',
  lavender: '#B89AF6',
  sky: '#A8D4F4',
  peach: '#FFC3A6',
};

function resolveColor(val, map, fallback) {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())) return val.trim();
  if (val && map && map[val]) return map[val];
  return fallback;
}

// Build extra attribute string from an object
function xa(o) {
  if (!o) return '';
  if (typeof o === 'string') return ` ${o}`;
  return Object.keys(o)
    .filter((k) => o[k] !== undefined && o[k] !== null && o[k] !== false)
    .map((k) => ` ${k}="${escAttr(o[k])}"`)
    .join('');
}

// Ink-outlined shape emitters. Common opts: sw (stroke width), stroke, op (fill-opacity),
// so (stroke-opacity), rx, ns (no stroke), a (extra attrs object/string), cls.
function strokeAttrs(o = {}) {
  if (o.ns) return ' stroke="none"';
  const sw = o.sw === undefined ? SW : o.sw;
  return ` stroke="${o.stroke || INK}" stroke-width="${sw}" stroke-linejoin="round"${o.so !== undefined ? ` stroke-opacity="${o.so}"` : ''}`;
}
function fillAttrs(fill, o = {}) {
  return ` fill="${fill}"${o.op !== undefined ? ` fill-opacity="${o.op}"` : ''}`;
}
function clsAttr(o = {}) {
  return o.cls ? ` class="${o.cls}"` : '';
}

function R(x, y, w, h, fill, o = {}) {
  const rx = o.rx ? ` rx="${f1(o.rx)}"` : '';
  return `<rect${clsAttr(o)} x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, w))}" height="${f1(Math.max(0, h))}"${rx}${fillAttrs(fill, o)}${strokeAttrs(o)}${xa(o.a)}/>`;
}
function E(cx, cy, rx, ry, fill, o = {}) {
  return `<ellipse${clsAttr(o)} cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}"${fillAttrs(fill, o)}${strokeAttrs(o)}${xa(o.a)}/>`;
}
function C(cx, cy, r, fill, o = {}) {
  return `<circle${clsAttr(o)} cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"${fillAttrs(fill, o)}${strokeAttrs(o)}${xa(o.a)}/>`;
}
function P(d, fill, o = {}) {
  const cap = o.cap ? ` stroke-linecap="${o.cap}"` : ' stroke-linecap="round"';
  return `<path${clsAttr(o)} d="${d}"${fillAttrs(fill, o)}${strokeAttrs(o)}${cap}${xa(o.a)}/>`;
}
function L(x1, y1, x2, y2, o = {}) {
  const sw = o.sw === undefined ? SW2 : o.sw;
  return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${o.stroke || INK}" stroke-width="${sw}" stroke-linecap="round"${o.so !== undefined ? ` stroke-opacity="${o.so}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${xa(o.a)}/>`;
}
// Subtle wood grain / tile grout / stitch line
function grain(d, o = {}) {
  return `<path d="${d}" fill="none" stroke="${o.stroke || GRAIN}" stroke-width="${o.sw || 0.9}" stroke-opacity="${o.so || 0.38}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
// Crisp cream rim highlight stroke
function hiLn(d, w = 1.3, op = 0.75) {
  return `<path d="${d}" fill="none" stroke="${HI}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round"/>`;
}
// Flat grounded contact shadows (zero blur)
function shadowE(cx, cy, rx, ry) {
  return `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${SHADOW}"/>`;
}
function shadowR(x, y, w, h, rx = 6) {
  return `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(rx)}" fill="${SHADOW}"/>`;
}

// Flat-front orthographic 2.5D box: foreshortened top plane + front face + cel shade band + rim highlight.
// colors: { top, front, band } ; o: { rx, sw, bandH }
function box(x, y, w, topH, frontH, colors = {}, o = {}) {
  const top = colors.top || '#F3D7B0';
  const front = colors.front || shade(top, 0.1);
  const band = colors.band || shade(front, 0.14);
  const rx = o.rx || 0;
  const bandH = o.bandH === undefined ? Math.max(2, frontH * 0.2) : o.bandH;
  const fy = y + topH;
  return [
    R(x, fy, w, frontH, front, { rx, sw: o.sw }),
    bandH > 0 ? R(x + 1, fy + frontH - bandH - 0.8, w - 2, bandH, band, { ns: true, rx: Math.max(0, rx - 1) }) : '',
    R(x, y, w, topH, top, { rx, sw: o.sw }),
    hiLn(`M${f1(x + 3)} ${f1(fy - 1.2)} L${f1(x + w - 3)} ${f1(fy - 1.2)}`, 1.2, 0.7),
  ].join('');
}

function heartPath(cx, cy, s = 1) {
  const p = (dx, dy) => `${f1(cx + dx * s)} ${f1(cy + dy * s)}`;
  return `M${p(0, 3)} C${p(-3.6, 0.6)} ${p(-5, -1.4)} ${p(-5, -3)} C${p(-5, -5)} ${p(-3.2, -6)} ${p(-1.8, -5.6)} C${p(-0.9, -5.3)} ${p(-0.3, -4.6)} ${p(0, -3.9)} C${p(0.3, -4.6)} ${p(0.9, -5.3)} ${p(1.8, -5.6)} C${p(3.2, -6)} ${p(5, -5)} ${p(5, -3)} C${p(5, -1.4)} ${p(3.6, 0.6)} ${p(0, 3)} Z`;
}
function heart(cx, cy, s, fill, o = {}) {
  return P(heartPath(cx, cy, s), fill, { sw: SW2, ...o });
}
// 4-point sparkle
function sparkle(cx, cy, r, fill, o = {}) {
  const k = r * 0.28;
  const d = `M${f1(cx)} ${f1(cy - r)} C${f1(cx + k * 0.4)} ${f1(cy - k)} ${f1(cx + k)} ${f1(cy - k * 0.4)} ${f1(cx + r)} ${f1(cy)} C${f1(cx + k)} ${f1(cy + k * 0.4)} ${f1(cx + k * 0.4)} ${f1(cy + k)} ${f1(cx)} ${f1(cy + r)} C${f1(cx - k * 0.4)} ${f1(cy + k)} ${f1(cx - k)} ${f1(cy + k * 0.4)} ${f1(cx - r)} ${f1(cy)} C${f1(cx - k)} ${f1(cy - k * 0.4)} ${f1(cx - k * 0.4)} ${f1(cy - k)} ${f1(cx)} ${f1(cy - r)} Z`;
  return P(d, fill, { sw: 0.9, ...o });
}
// 5-point star
function star5(cx, cy, r, fill, o = {}) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push(`${f1(cx + Math.cos(ang) * rr)} ${f1(cy + Math.sin(ang) * rr)}`);
  }
  return P(`M${pts.join(' L')} Z`, fill, { sw: 0.9, ...o });
}
// Crescent moon
function moon(cx, cy, r, fill, o = {}) {
  const d = `M${f1(cx + r * 0.35)} ${f1(cy - r)} A${f1(r)} ${f1(r)} 0 1 0 ${f1(cx + r * 0.35)} ${f1(cy + r)} A${f1(r * 0.78)} ${f1(r * 0.78)} 0 1 1 ${f1(cx + r * 0.35)} ${f1(cy - r)} Z`;
  return P(d, fill, { sw: 1, ...o });
}

// Plain group, optional class (NEVER pass a transform here when cls animates)
function g(inner, cls = '', extra = '') {
  return `<g${cls ? ` class="${cls}"` : ''}${extra ? ` ${extra}` : ''}>${inner}</g>`;
}
// Static positioning wrapper (never animated). Put animated <g class="fgx-..."> INSIDE.
function at(x, y, inner, s = 1) {
  const sc = s !== 1 ? ` scale(${f1(s)})` : '';
  return `<g transform="translate(${f1(x)}, ${f1(y)})${sc}">${inner}</g>`;
}
// Ambient animated wrapper: positioned by at(), animated by inner class only.
function anim(x, y, cls, inner) {
  return at(x, y, g(inner, cls));
}

// Interactive fx sub-layer. `open` = initial state (also means "on" for lamps).
function fxPart(target, inner, open = false, cls = '') {
  const c = `fx-part${cls ? ` ${cls}` : ''}${open ? ' is-fx-open' : ''}`;
  return `<g class="${c}" data-fx-target="${target}" data-fx-state="${open ? 'open' : 'closed'}">${inner}</g>`;
}
// Elements only visible when parent fx-part is open / closed
function whenOpen(inner, cls = '') {
  return g(inner, `fx-open-only${cls ? ` ${cls}` : ''}`);
}
function whenClosed(inner, cls = '') {
  return g(inner, `fx-closed-only${cls ? ` ${cls}` : ''}`);
}
// Click target that toggles a room fx key in-place (app.js handles data-action="toggle-room-fx")
function hitFx(x, y, w, h, room, key, label, sound = 'woodClick', burst = 'sparkles', pressed = false) {
  return `<rect class="room-hitbox-rect fg-fx-hit" x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="6" fill="transparent" data-action="toggle-room-fx" data-fx-room="${room}" data-fx-key="${key}" data-fx-sound="${sound}" data-fx-burst="${burst}" role="button" tabindex="0" aria-pressed="${pressed ? 'true' : 'false'}" aria-label="${escAttr(label)}" style="cursor:pointer"/>`;
}
function showFxHits(ctx) {
  return Boolean(ctx) && ctx.interactive !== false && !ctx.thumb;
}

// Small glowing bulb: flat halo + inked bulb (cls adds twinkle)
function bulb(cx, cy, r = 2.2, color = '#FFE27A', cls = 'fgx-twinkle') {
  return `${C(cx, cy, r * 2.4, color, { ns: true, op: 0.28, cls })}${C(cx, cy, r, color, { sw: 0.9 })}${C(cx - r * 0.35, cy - r * 0.35, r * 0.32, HI, { ns: true })}`;
}
// Rising steam squiggle, positioned at (x,y) base
function steamWisp(x, y, h = 12, color = HI, cls = 'fgx-steam', w = 1.8) {
  const d = `M0 0 C${f1(-h * 0.3)} ${f1(-h * 0.33)} ${f1(h * 0.3)} ${f1(-h * 0.66)} 0 ${f1(-h)}`;
  return anim(x, y, cls, `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-opacity="0.85"/>`);
}
// Clip helper for split props (part: 'top' keeps y < splitY, 'bottom' keeps y >= splitY)
function clipY(inner, splitY, part, box4 = [-460, -320, 1320, 1200]) {
  const id = fgUid('fgclip');
  const [bx, by, bw, bh] = box4;
  const r =
    part === 'top'
      ? `<rect x="${bx}" y="${by}" width="${bw}" height="${f1(Math.max(1, splitY - by))}"/>`
      : `<rect x="${bx}" y="${f1(splitY)}" width="${bw}" height="${f1(Math.max(1, by + bh - splitY))}"/>`;
  return `<defs><clipPath id="${id}">${r}</clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
}

// ---------------------------------------------------------------------------
// Fragment: frag-a
// ---------------------------------------------------------------------------
// ============================================================================
// FRAGMENT A: spot_counter, spot_lounge, living_sofa, kitchen_island
// Plain function declarations, absolute room coords (400x440).
// ============================================================================

// ---------------------------------------------------------------- spot_counter
function counter_gingham(x, y, w, h, base, stripe, step = 6) {
  const out = [R(x, y, w, h, base, { ns: true })];
  for (let i = x + 1; i < x + w - 1; i += step) out.push(R(i, y, Math.min(step / 2, x + w - i), h, stripe, { ns: true, op: 0.4 }));
  for (let j = y + 1; j < y + h - 1; j += step) out.push(R(x, j, w, Math.min(step / 2, y + h - j), stripe, { ns: true, op: 0.4 }));
  return out.join('');
}

function counter_croissant(cx, cy, s = 1, fill = '#EDB46A') {
  const p = (dx, dy) => `${f1(cx + dx * s)} ${f1(cy + dy * s)}`;
  return [
    P(`M${p(-7, 1)} C${p(-6, -5)} ${p(6, -5)} ${p(7, 1)} C${p(5, 3)} ${p(3, 1)} ${p(0, 1.6)} C${p(-3, 1)} ${p(-5, 3)} ${p(-7, 1)} Z`, fill, { sw: SW2 }),
    grain(`M${p(-3.4, -2.6)} L${p(-2.4, 1.2)} M${p(0, -3.6)} L${p(0, 1.4)} M${p(3.4, -2.6)} L${p(2.4, 1.2)}`, { stroke: deep(fill, 0.45), so: 0.7 }),
    hiLn(`M${p(-4, -2.6)} C${p(-2, -3.8)} ${p(1, -4)} ${p(3, -3.4)}`, 1, 0.7),
  ].join('');
}

function counter_cupcake(cx, by, frost = '#F7B6C6') {
  return [
    P(`M${f1(cx - 4)} ${f1(by - 5)} L${f1(cx + 4)} ${f1(by - 5)} L${f1(cx + 3)} ${f1(by)} L${f1(cx - 3)} ${f1(by)} Z`, '#F3D9A4', { sw: SW2 }),
    grain(`M${f1(cx - 1.4)} ${f1(by - 4.6)} L${f1(cx - 1.1)} ${f1(by - 0.4)} M${f1(cx + 1.4)} ${f1(by - 4.6)} L${f1(cx + 1.1)} ${f1(by - 0.4)}`),
    P(`M${f1(cx - 4.6)} ${f1(by - 5)} C${f1(cx - 5)} ${f1(by - 9)} ${f1(cx + 5)} ${f1(by - 9)} ${f1(cx + 4.6)} ${f1(by - 5)} Z`, frost, { sw: SW2 }),
    C(cx, by - 9.2, 1.4, '#E2566C', { sw: 0.8 }),
  ].join('');
}

function counter_shortcake(cx, by) {
  return [
    R(cx - 4, by - 6, 8, 6, '#FFF3E0', { rx: 1, sw: 0.9 }),
    R(cx - 3.5, by - 3.8, 7, 1.5, '#F07A8A', { ns: true }),
    C(cx, by - 7.2, 1.8, '#E85A6E', { sw: 0.8 }),
    C(cx - 0.6, by - 7.8, 0.5, HI, { ns: true }),
  ].join('');
}

function counter_cup(cx, by, fill = '#FFF6EA', rim = '#E58F8F') {
  return [
    E(cx, by, 6, 1.4, lift(fill, 0.2), { sw: 0.9 }),
    P(`M${f1(cx + 3.4)} ${f1(by - 4)} C${f1(cx + 6.6)} ${f1(by - 4)} ${f1(cx + 6.6)} ${f1(by - 1)} ${f1(cx + 3)} ${f1(by - 1.4)}`, 'none', { sw: 1 }),
    P(`M${f1(cx - 4)} ${f1(by - 5.4)} L${f1(cx + 4)} ${f1(by - 5.4)} L${f1(cx + 3)} ${f1(by - 0.8)} L${f1(cx - 3)} ${f1(by - 0.8)} Z`, fill, { sw: SW2 }),
    R(cx - 3.8, by - 5, 7.6, 1.2, rim, { ns: true }),
  ].join('');
}

function counter_t0(ctx) {
  const pine = '#F0D7AA';
  const kettle = '#A6D6CF';
  const kx = 44;
  const kb = 277;
  const kd = `M${kx - 9} ${kb - 13} C${kx - 9} ${kb - 25} ${kx + 9} ${kb - 25} ${kx + 9} ${kb - 13}`;
  const hem = [];
  for (let x = 20; x < 158; x += 6) hem.push(`Q${f1(x + 3)} 320 ${f1(Math.min(158, x + 6))} 316.5`);
  const folds = [];
  for (let x = 30; x < 156; x += 12) folds.push(`M${x} 288 C${x - 1} 298 ${x + 1} 306 ${x} 315`);
  const brass = '#E8C16A';
  return [
    shadowR(16, 317, 146, 7, 3.5),
    // wheels
    C(32, 317, 4.6, '#A8724F', { sw: SW2 }), C(32, 317, 1.4, '#E8C16A', { sw: 0.8 }),
    C(146, 317, 4.6, '#A8724F', { sw: SW2 }), C(146, 317, 1.4, '#E8C16A', { sw: 0.8 }),
    // push handle (right)
    P('M152 270 L154 254 M160 270 L158 254', 'none', { sw: SW }),
    R(150, 251, 12, 4, '#A8724F', { rx: 2, sw: SW2 }),
    // crate top + rail
    R(22, 268, 134, 12, lift(pine, 0.3)),
    grain('M28 272 L150 272 M34 276 L120 276'),
    R(22, 280, 134, 8, pine),
    grain('M66 280 L66 288 M112 280 L112 288'),
    // gingham skirt
    P(`M20 288 L158 288 L158 316.5 ${hem.join(' ')} L20 316.5 Z`, '#FFF4E6', { ns: true }),
    counter_gingham(20, 288, 138, 28.5, '#FFF4E6', '#F29BA8'),
    P(`M20 316.5 ${hem.join(' ')}`, 'none', { sw: SW2 }),
    P(`M20 288 L20 316.5 M158 288 L158 316.5`, 'none', { sw: SW }),
    ...folds.map((d) => grain(d, { so: 0.3 })),
    R(18, 286, 142, 3.6, '#F29BA8', { rx: 1.8, sw: SW2 }),
    hiLn('M26 279 L150 279', 1.2, 0.7),
    // enamel kettle
    P(kd, 'none', { sw: 3.6 }), P(kd, 'none', { stroke: kettle, sw: 1.8 }),
    P(`M${kx - 10} ${kb - 8} L${kx - 19} ${kb - 16} L${kx - 16.6} ${kb - 18} L${kx - 7} ${kb - 12} Z`, kettle, { sw: SW2 }),
    P(`M${kx - 13} ${kb} C${kx - 14} ${kb - 10} ${kx - 9} ${kb - 16} ${kx} ${kb - 16} C${kx + 9} ${kb - 16} ${kx + 14} ${kb - 10} ${kx + 13} ${kb} Z`, kettle),
    R(kx - 13, kb - 3.4, 26, 3.4, '#E58F8F', { sw: SW2, rx: 1.2 }),
    E(kx, kb - 16, 6, 1.8, lift(kettle, 0.35), { sw: SW2 }),
    C(kx, kb - 18.6, 2, brass, { sw: 0.9 }),
    heart(kx + 1, kb - 8, 0.62, '#F29BA8', { sw: 0.8 }),
    hiLn(`M${kx - 8} ${kb - 11} C${kx - 6} ${kb - 13.6} ${kx - 3} ${kb - 14.4} ${kx - 1} ${kb - 14.6}`),
    steamWisp(kx - 19, kb - 20, 10),
    // cups
    counter_cup(70, 278), counter_cup(83, 279, '#FFF6EA', '#8FC7BE'),
    // service bell
    E(98, 278.5, 8, 2, deep(brass, 0.15), { sw: SW2 }),
    P('M91.5 278 A6.5 6.5 0 0 1 104.5 278 Z', brass, { sw: SW2 }),
    R(97.2, 268.6, 1.6, 3.2, deep(brass, 0.2), { sw: 0.8 }),
    C(98, 268.2, 1.7, brass, { sw: 0.9 }),
    hiLn('M94 276 C94.5 273.5 96 272.4 97.6 272.2', 1, 0.8),
    // jam jar
    R(138, 268, 11, 10, '#F7C9B8', { rx: 2, sw: SW2 }),
    R(137, 265.4, 13, 3.4, '#FFF4E6', { rx: 1, sw: SW2 }),
    R(139, 266, 2, 2.2, '#F29BA8', { ns: true }), R(143, 266, 2, 2.2, '#F29BA8', { ns: true }), R(147, 266, 2, 2.2, '#F29BA8', { ns: true }),
    R(140.5, 271, 6, 4, '#FFFDF7', { rx: 0.8, sw: 0.8 }),
  ].join('');
}

function counter_t1() {
  const oak = '#E2B272';
  const glass = '#DDF1F2';
  const panels = [26, 70, 114].map((px) => [
    R(px, 288, 38, 26, shade(oak, 0.06), { rx: 1.5, sw: SW2 }),
    R(px + 3, 291, 32, 20, lift(oak, 0.12), { rx: 1, sw: 0.9, so: 0.6 }),
    grain(`M${px + 6} 296 C${px + 14} 295 ${px + 22} 298 ${px + 32} 296 M${px + 6} 304 C${px + 16} 303 ${px + 24} 306 ${px + 32} 304`),
  ].join(''));
  return [
    shadowR(14, 317, 150, 7, 3.5),
    box(18, 266, 142, 16, 40, { top: lift(oak, 0.32), front: oak, band: deep(oak, 0.25) }, { rx: 2, bandH: 4 }),
    grain('M24 271 L150 271 M40 276 L156 276'),
    ...panels,
    // curved-glass pastry showcase
    R(24, 271, 76, 8, deep(oak, 0.2), { rx: 1.5, sw: SW2 }),
    R(38, 244, 62, 3.4, deep(oak, 0.2), { rx: 1.5, sw: SW2 }),
    counter_croissant(36, 268, 0.9), counter_croissant(52, 268, 0.9, '#E8A75E'),
    counter_cupcake(70, 271), counter_cupcake(86, 271, '#BFE1CF'),
    L(30, 259.5, 98, 259.5, { sw: 0.9 }),
    C(40, 256.6, 2.6, '#F6B8C8', { sw: 0.8 }), C(46, 256.6, 2.6, '#BFE1CF', { sw: 0.8 }), C(52, 256.6, 2.6, '#FFE08A', { sw: 0.8 }), C(46, 252.4, 2.6, '#C9B5F4', { sw: 0.8 }),
    E(76, 257.6, 6, 1.8, '#FFFDF7', { sw: 0.8 }), counter_shortcake(73, 257.4), counter_shortcake(80, 257.4),
    E(92, 257.4, 3.6, 2.2, '#D99A63', { sw: 0.8 }),
    P('M26 271 L26 258 Q26 247 40 247 L98 247 L98 271 Z', glass, { op: 0.42, sw: SW }),
    hiLn('M30 266 L36 252 M34 268 L37 261', 1.2, 0.85), hiLn('M88 268 L94 252', 1, 0.6),
    // mini chalkboard
    P('M142.5 280 L145.4 256 M155.5 280 L152.6 256', 'none', { sw: SW }),
    R(139.5, 254, 19, 17, deep(oak, 0.12), { rx: 2, sw: SW2 }),
    R(141.6, 256, 14.8, 13, '#56635F', { rx: 1, sw: 0.9 }),
    heart(149, 261.6, 0.5, HI, { ns: true, op: 0.85 }),
    L(144, 265.6, 154, 265.6, { stroke: HI, sw: 0.8, so: 0.7 }), L(144.5, 267.6, 151, 267.6, { stroke: HI, sw: 0.8, so: 0.55 }),
  ].join('');
}

function counter_t2() {
  const tile = '#BFE3D2';
  const walnut = '#B07A55';
  const copper = '#E3955F';
  const brass = '#E8C16A';
  const steel = '#DCD6CE';
  const grout = [];
  for (let y = 286; y < 314; y += 6) grout.push(`M22 ${y} L156 ${y}`);
  for (let r = 0; r < 5; r += 1) {
    const y0 = 280 + r * 6;
    for (let x = 22 + (r % 2 ? 6 : 12); x < 156; x += 12) grout.push(`M${x} ${y0} L${x} ${Math.min(314, y0 + 6)}`);
  }
  return [
    shadowR(14, 318, 150, 6, 3),
    R(22, 280, 134, 40, tile),
    grain(grout.join(' '), { stroke: '#7FAE98', so: 0.45, sw: 0.8 }),
    R(22, 313, 134, 7, copper, { sw: SW2 }),
    hiLn('M26 314.6 L152 314.6', 1, 0.6),
    // brass footrail
    R(34, 305, 3, 9, brass, { sw: 0.9 }), R(141, 305, 3, 9, brass, { sw: 0.9 }),
    R(26, 307.6, 126, 3.2, brass, { rx: 1.6, sw: SW2 }),
    hiLn('M30 308.4 L148 308.4', 0.9, 0.8),
    // walnut slab with overhang
    R(16, 264, 146, 12, lift(walnut, 0.36)),
    grain('M22 268 L120 268 M60 272 L156 272'),
    R(16, 276, 146, 6, walnut),
    hiLn('M20 275 L158 275', 1.2, 0.7),
    // espresso machine
    R(28, 274.6, 62, 4.6, steel, { rx: 1.5, sw: SW2 }),
    grain('M32 276.9 L86 276.9', { dash: '1.6 1.6' }),
    P('M36 246 C36 235 82 235 82 246 Z', lift(copper, 0.2)),
    C(59, 233.6, 2.6, brass, { sw: 0.9 }),
    R(30, 245.4, 58, 23, copper, { rx: 3 }),
    R(31, 262.6, 56, 4.8, shade(copper, 0.16), { ns: true, rx: 1 }),
    C(59, 255.2, 5.6, '#FFF6E4', { sw: SW2 }), L(59, 255.2, 61.8, 252.4, { sw: 0.9 }),
    C(40, 254, 2, brass, { sw: 0.8 }), C(78, 254, 2, brass, { sw: 0.8 }),
    hiLn('M34 249 L34 262', 1.2, 0.7), hiLn('M42 240.6 C48 238.4 54 237.8 58 237.8', 1.1, 0.75),
    R(36, 268, 10, 3, steel, { sw: 0.9 }), R(72, 268, 10, 3, steel, { sw: 0.9 }),
    R(25, 268.6, 12, 3, walnut, { rx: 1.5, sw: 0.9 }), R(81, 268.6, 12, 3, walnut, { rx: 1.5, sw: 0.9 }),
    counter_cup(41, 274.6, '#FFF6EA', '#BFE3D2'), counter_cup(77, 274.6, '#FFF6EA', '#F6B8C8'),
    P('M88 252 L91 252 C93 252 93 254 93 256 L93 268', 'none', { sw: 2.6 }), P('M88 252 L91 252 C93 252 93 254 93 256 L93 268', 'none', { stroke: steel, sw: 1.2 }),
    steamWisp(49, 236, 10), steamWisp(69, 236, 9, HI, 'fgx-steam-b'),
    // bamboo matcha tray
    R(124, 274, 34, 5, '#DCC37E', { rx: 1.5, sw: SW2 }),
    grain('M132 274 L132 279 M141 274 L141 279 M150 274 L150 279'),
    R(131.6, 262, 3.6, 6.6, '#E9D79E', { rx: 1, sw: 0.9 }),
    P('M129.4 274 L130.6 268.4 L136.2 268.4 L137.4 274 Z', '#F2E4B4', { sw: 0.9 }),
    grain('M131.6 273.6 L132.4 269 M133.4 273.6 L133.4 269 M135.2 273.6 L134.4 269'),
    P('M142 266.6 L157 266.6 C157 272.4 154 274.6 149.5 274.6 C145 274.6 142 272.4 142 266.6 Z', '#9BBFA9', { sw: SW2 }),
    E(149.5, 266.8, 7.4, 1.6, '#A8CF72', { sw: 0.9 }),
    hiLn('M144.6 269 C145 271.4 146.4 272.8 148 273.2', 0.9, 0.7),
  ].join('');
}

function counter_t3() {
  const marble = '#F6EEE3';
  const rose = '#EAD2CB';
  const brass = '#E5BE68';
  const vein = '#C9AFA6';
  const arches = [28, 72, 116].map((x0) => [
    P(`M${x0} 312 L${x0} 296 Q${x0} 287 ${x0 + 17} 287 Q${x0 + 34} 287 ${x0 + 34} 296 L${x0 + 34} 312 Z`, lift(marble, 0.3), { stroke: brass, sw: 1.5 }),
    grain(`M${x0 + 4} 300 C${x0 + 12} 296 ${x0 + 18} 306 ${x0 + 30} 299`, { stroke: vein, so: 0.55 }),
  ].join(''));
  const sx = 54;
  const tiers = [[277, 23], [262.6, 17.5], [249, 12.5]];
  return [
    shadowR(12, 318, 154, 7, 3.5),
    // plinth + body
    R(18, 314, 142, 8, rose, { rx: 2 }),
    R(19, 318.2, 140, 1.8, brass, { ns: true }),
    R(22, 280, 134, 35, marble),
    grain('M24 284 C44 290 52 280 76 288 C96 294 120 282 154 290 M30 312 C50 306 74 314 100 306', { stroke: vein, so: 0.5 }),
    ...arches,
    R(22, 280.4, 134, 2.6, brass, { ns: true }),
    // bullnose slab
    R(14, 264, 150, 12, lift(marble, 0.4), { rx: 6 }),
    grain('M24 269 C44 266 60 272 82 268 C104 265 122 272 150 268', { stroke: vein, so: 0.5 }),
    R(14, 273, 150, 8, marble, { rx: 4 }),
    R(17, 276.4, 144, 1.6, brass, { ns: true }),
    hiLn('M20 273.4 L158 273.4', 1.2, 0.8),
    // 3-tier shortcake stand
    R(sx - 1, 238, 2, 40, brass, { sw: 0.8 }),
    C(sx, 236.4, 2.4, brass, { sw: 0.9 }),
    E(sx, 278.6, 6, 1.6, brass, { sw: 0.9 }),
    ...tiers.map(([ty, rw]) => E(sx, ty, rw, 2.2, '#FFFDF7', { sw: SW2 }) + E(sx, ty + 0.8, rw - 2, 0.8, rose, { ns: true })),
    counter_shortcake(sx - 16, 276), counter_shortcake(sx - 5.6, 276), counter_shortcake(sx + 5.6, 276), counter_shortcake(sx + 16, 276),
    counter_shortcake(sx - 10.6, 261.6), counter_shortcake(sx + 10.6, 261.6),
    R(sx - 6.5, 240.6, 13, 7.6, '#FFF3E0', { rx: 2, sw: SW2 }),
    R(sx - 6, 243.4, 12, 1.6, '#F07A8A', { ns: true }),
    C(sx - 3.6, 239.6, 1.6, '#E85A6E', { sw: 0.8 }), C(sx + 3.6, 239.6, 1.6, '#E85A6E', { sw: 0.8 }),
    // blush peony vase
    P('M148 252 C146 246 140 246 137 250', 'none', { stroke: '#7FAE78', sw: 1.2 }),
    P('M133 254 C135 248 140 249 141 252 C138 255 135 256 133 254 Z', '#9CC48E', { sw: 0.9 }),
    P('M159 252 C158 246 153 246 151 250 C153 253 156 254 159 252 Z', '#9CC48E', { sw: 0.9 }),
    C(141, 251, 5.4, '#F6B8C8', { sw: SW2 }), C(152.4, 249.6, 5.8, '#F9CAD5', { sw: SW2 }), C(146.4, 243.6, 5, '#F3A6BA', { sw: SW2 }),
    P('M138.6 251 C139.6 248.6 142.6 248.6 143.4 251 M150 249.6 C151 247 154 247 155 249.6 M144 243.6 C145 241.4 148 241.4 149 243.6', 'none', { stroke: deep('#F3A6BA', 0.3), sw: 0.9 }),
    P('M141.4 278 C138.4 270 141.6 263.4 143.6 261 L149.6 261 C151.6 263.4 154.8 270 151.8 278 Z', '#C9DDEB', { sw: SW2 }),
    R(141.8, 258.6, 9.6, 3, lift('#C9DDEB', 0.3), { rx: 1, sw: 0.9 }),
    grain('M142.4 270 L150.8 270', { stroke: brass, so: 0.9, sw: 1.2 }),
    hiLn('M143.4 266 C142.8 269 143 272 144 275', 1, 0.8),
  ].join('');
}

function fg_spot_counter(t, ctx = {}) {
  if (t === 0) return counter_t0(ctx);
  if (t === 1) return counter_t1(ctx);
  if (t === 2) return counter_t2(ctx);
  return counter_t3(ctx);
}

function fgBounds_spot_counter(t) {
  return [[16, 245, 146, 79], [14, 243, 150, 81], [12, 225, 152, 99], [12, 230, 154, 95]][t];
}

// ---------------------------------------------------------------- spot_lounge
function lounge_ellPath(cx, cy, rx, ry) {
  return `M${f1(cx - rx)} ${f1(cy)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx + rx)} ${f1(cy)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx - rx)} ${f1(cy)}`;
}

function lounge_pouf(cx, top, color) {
  return [
    R(cx - 17, top, 34, 21, color, { rx: 8 }),
    R(cx - 16, top + 14, 32, 5.6, shade(color, 0.14), { ns: true, rx: 3 }),
    grain(`M${cx - 9} ${top + 4} C${cx - 10} ${top + 10} ${cx - 10} ${top + 15} ${cx - 9} ${top + 20} M${cx} ${top + 4} L${cx} ${top + 20.5} M${cx + 9} ${top + 4} C${cx + 10} ${top + 10} ${cx + 10} ${top + 15} ${cx + 9} ${top + 20}`, { so: 0.42 }),
    E(cx, top + 2.4, 16.4, 4.4, lift(color, 0.3), { sw: SW2 }),
    grain(`M${cx - 10} ${top + 1.6} L${cx - 2} ${top + 2.4} M${cx + 10} ${top + 1.6} L${cx + 2} ${top + 2.4} M${cx - 6} ${top + 5.4} L${cx - 1.6} ${top + 2.8} M${cx + 6} ${top + 5.4} L${cx + 1.6} ${top + 2.8}`),
    C(cx, top + 2.5, 1.2, shade(color, 0.3), { sw: 0.7 }),
    hiLn(`M${cx - 13} ${top + 9} L${cx - 13} ${top + 14}`, 1.2, 0.7),
  ].join('');
}

function lounge_t0() {
  const rings = ['#E9A9A0', '#F5D7A2', '#AFCFB9', '#F4C2CF', '#F5D7A2'];
  return [
    E(258, 363, 64, 12, rings[0]),
    ...rings.slice(1).map((c, i) => E(258, 363, 64 - (i + 1) * 12.5, 12 - (i + 1) * 2.35, c, { sw: 0.9 })),
    ...[58, 45.5, 33, 20.5].map((rx) => grain(lounge_ellPath(258, 363, rx, rx * 0.188), { dash: '2.4 1.8', so: 0.45 })),
    shadowE(230, 360, 19, 3.4), shadowE(286, 360, 19, 3.4),
    lounge_pouf(230, 339, '#F7D488'),
    lounge_pouf(286, 339, '#F2A7B5'),
  ].join('');
}

function lounge_boucle(x, y, w, h, color, seed = 1) {
  const out = [];
  let k = seed;
  for (let yy = y + 2; yy < y + h - 1; yy += 4.2) {
    for (let xx = x + 2; xx < x + w - 1; xx += 5) {
      k = (k * 37 + 11) % 97;
      out.push(`M${f1(xx + (k % 3))} ${f1(yy)} a1 1 0 1 0 0.1 0`);
    }
  }
  return grain(out.join(' '), { stroke: color, so: 0.34, sw: 0.8 });
}

function lounge_t1() {
  const cream = '#F5EDE0';
  const oak = '#D7A66E';
  const patches = ['#F6B8C8', '#FFF3DF', '#A8D4F4', '#FFD658'];
  const quilt = [];
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 3; c += 1) quilt.push(R(294 + c * 8, 334 + r * 8.4, 8, 8.4, patches[(r + c) % 4], { ns: true }));
  return [
    shadowR(198, 366, 120, 7, 3.5),
    R(212, 362, 4, 9, oak, { rx: 1.5, sw: SW2 }), R(300, 362, 4, 9, oak, { rx: 1.5, sw: SW2 }),
    P('M208 352 L208 322 C208 312 220 307 234 312 C244 305 270 305 280 311 C292 306 306 312 306 322 L306 352 Z', cream),
    lounge_boucle(212, 314, 90, 24, GRAIN, 3),
    hiLn('M214 318 C220 313 228 312 234 315 M246 311 C256 308 266 309 274 313', 1.3, 0.8),
    R(206, 349, 104, 15, shade(cream, 0.08), { rx: 6 }),
    R(212, 335, 92, 18, lift(cream, 0.3), { rx: 7 }),
    L(258, 337, 258, 351, { sw: SW2, so: 0.6 }),
    R(198, 325, 24, 40, cream, { rx: 11 }),
    E(210, 329, 9, 3.6, lift(cream, 0.4), { ns: true }),
    lounge_boucle(200, 334, 20, 28, GRAIN, 7),
    R(294, 325, 24, 40, cream, { rx: 11 }),
    // patchwork heart quilt draped over right arm
    P('M291 331 C298 326 312 326 319 331 L319 367.6 L291 367.6 Z', '#FFF3DF', { ns: true }),
    ...quilt,
    P('M291 331 C298 326 312 326 319 331 L319 367.6 L291 367.6 Z', 'none'),
    grain('M299 334 L299 367 M307 334 L307 367 M291 342.4 L318 342.4 M291 350.8 L318 350.8 M291 359.2 L318 359.2', { dash: '1.4 1.2', so: 0.55 }),
    heart(305, 351, 1, '#F58FA6'),
    R(290, 366, 30, 2.6, '#F58FA6', { rx: 1.2, sw: 0.9 }),
  ].join('');
}

function lounge_t2() {
  const berry = '#C9607F';
  const walnut = '#9A6646';
  const brass = '#E5BE68';
  const flowers = [];
  [206, 226, 248, 270, 292, 312].forEach((x, i) => {
    const y = 367 + (i % 2 ? -2.6 : 1.4);
    const pc = i % 2 ? '#F6B8C8' : '#FFE08A';
    [[0, -2], [2, -0.6], [1.2, 1.8], [-1.2, 1.8], [-2, -0.6]].forEach(([dx, dy]) => flowers.push(C(x + dx, y + dy, 1.4, pc, { ns: true })));
    flowers.push(C(x, y, 0.9, '#E58F5A', { ns: true }));
  });
  const scallop = 'M212 348 L212 323 C212 312 226 309 234 316 C239 304 277 304 282 316 C290 309 304 312 304 323 L304 348 Z';
  return [
    // floral rug
    R(196, 359, 130, 15, '#CFE3C8', { rx: 7 }),
    R(200, 362, 122, 9, 'none', { rx: 4.5, sw: 0.9, so: 0.5 }),
    ...flowers,
    shadowR(204, 364, 106, 5, 2.5),
    // turned legs
    P('M213 360 L217 360 L216.4 366 L217 370 L213 370 L213.6 366 Z', walnut, { sw: SW2 }),
    P('M299 360 L303 360 L302.4 366 L303 370 L299 370 L299.6 366 Z', walnut, { sw: SW2 }),
    // scalloped back
    P(scallop, berry),
    P('M215 322 C216 314 226 312 233 318 M239 313 C246 306 270 306 277 313 M283 318 C290 312 300 314 301 322', 'none', { stroke: lift(berry, 0.55), sw: 1.4 }),
    ...[[234, 328], [258, 322], [282, 328], [246, 336], [270, 336], [222, 336], [294, 336]].map(([x, y]) => C(x, y, 1.1, deep(berry, 0.25), { sw: 0.6 })),
    grain('M234 328 L246 336 L258 322 L270 336 L282 328 M222 336 L234 328 M282 328 L294 336', { stroke: deep(berry, 0.4), so: 0.45 }),
    R(208, 350, 100, 11, shade(berry, 0.16), { rx: 4 }),
    P('M210 361 Q218 365 226 361 Q234 365 242 361 Q250 365 258 361 Q266 365 274 361 Q282 365 290 361 Q298 365 306 361', 'none', { sw: SW2 }),
    R(214, 337, 88, 15, lift(berry, 0.18), { rx: 6 }),
    hiLn('M220 339.6 L296 339.6', 1.2, 0.6),
    // rolled arms
    R(202, 330, 18, 30, berry, { rx: 7 }), C(211, 333, 7.4, lift(berry, 0.12), { sw: SW2 }),
    P('M211 333 m-3.4 0 a3.4 3.4 0 1 1 3.4 3.4', 'none', { sw: 0.9 }),
    R(296, 330, 18, 30, berry, { rx: 7 }), C(305, 333, 7.4, lift(berry, 0.12), { sw: SW2 }),
    P('M305 333 m3.4 0 a3.4 3.4 0 1 0 -3.4 3.4', 'none', { sw: 0.9 }),
    // side table + record player
    E(318, 371, 6.6, 1.8, walnut, { sw: SW2 }),
    R(316.4, 349, 3.2, 22, walnut, { sw: SW2 }),
    E(318, 348.4, 9.4, 2.8, lift(walnut, 0.3), { sw: SW2 }),
    R(310, 338.6, 16, 8.4, '#E8C9A0', { rx: 1.2, sw: SW2 }),
    E(317, 338.6, 7, 2.2, '#5A4652', { sw: 0.9 }),
    anim(317, 338.6, 'fgx-spin', `${C(0, 0, 1.5, '#F6B8C8', { sw: 0.6 })}${C(0.8, 0, 0.4, HI, { ns: true })}`),
    L(324, 336.6, 320, 338.4, { sw: 0.9 }),
    P('M311 338 C310 333 308 330 306 328', 'none', { sw: 2.6 }), P('M311 338 C310 333 308 330 306 328', 'none', { stroke: brass, sw: 1.2 }),
    P('M307 329 L297 315 C302 312 309 317 312 322 Z', brass, { sw: SW2 }),
    E(304.6, 318.2, 5, 2.6, shade(brass, 0.2), { sw: 0.9, a: { transform: 'rotate(-36 304.6 318.2)' } }),
  ].join('');
}

function lounge_t3() {
  const linen = '#F3E9D7';
  const wood = '#C99A6B';
  const pole = (x1, y1, x2, y2) => P(`M${x1} ${y1} L${x2} ${y2}`, 'none', { sw: 3.6 }) + P(`M${x1} ${y1} L${x2} ${y2}`, 'none', { stroke: wood, sw: 1.9 });
  const bulbs = [];
  const n = 6;
  for (let i = 1; i <= n; i += 1) {
    const s = i / (n + 1);
    const ly = 276 + s * 78;
    bulbs.push(bulb(258 - s * 42 + 2, ly + 3, 1.7, i % 2 ? '#FFE27A' : '#FFC9D6', i % 2 ? 'fgx-twinkle' : 'fgx-twinkle-b'));
    bulbs.push(bulb(258 + s * 42 - 2, ly + 3, 1.7, i % 2 ? '#FFC9D6' : '#FFE27A', i % 2 ? 'fgx-twinkle-b' : 'fgx-twinkle'));
  }
  const ticks = [];
  for (let x = 214; x < 304; x += 5) ticks.push(`M${x} 347 L${x} 360`);
  return [
    shadowE(258, 371, 62, 4),
    // back panel
    P('M258 272 L206 372 L310 372 Z', shade(linen, 0.1)),
    grain('M258 280 L240 372 M258 280 L276 372 M258 280 L258 372', { so: 0.25 }),
    // futon
    R(208, 344, 100, 19, '#FFF7EA', { rx: 5 }),
    grain(ticks.join(' '), { stroke: '#8DB3D6', so: 0.55 }),
    R(208, 357, 100, 6, shade('#FFF7EA', 0.08), { ns: true, rx: 3 }),
    R(208, 344, 100, 19, 'none', { rx: 5 }),
    hiLn('M214 346 L302 346', 1.2, 0.8),
    // croissant bolsters
    counter_croissant(219, 343, 1.45, '#F2C27B'),
    counter_croissant(297, 343, 1.45, '#EDB46A'),
    // tied-back curtains
    P('M258 272 L205 372 L220 372 C214 356 215 341 223 334 C233 322 246 298 258 272 Z', linen),
    grain('M250 290 C238 312 226 328 219 340 M244 296 C232 316 222 330 214 350', { so: 0.4 }),
    P('M258 272 L311 372 L296 372 C302 356 301 341 293 334 C283 322 270 298 258 272 Z', linen),
    grain('M266 290 C278 312 290 328 297 340 M272 296 C284 316 294 330 302 350', { so: 0.4 }),
    R(217, 332, 9, 3.4, '#F6B8C8', { rx: 1.6, sw: 0.9 }), R(290, 332, 9, 3.4, '#F6B8C8', { rx: 1.6, sw: 0.9 }),
    // poles
    pole(203, 374, 262, 264), pole(313, 374, 254, 264),
    // fairy light strings
    P('M257 276 Q236 318 218 358', 'none', { sw: 0.8, so: 0.8 }),
    P('M259 276 Q280 318 298 358', 'none', { sw: 0.8, so: 0.8 }),
    ...bulbs,
    star5(258, 266.6, 3.6, '#FFD658'),
  ].join('');
}

function fg_spot_lounge(t, ctx = {}) {
  if (t === 0) return lounge_t0(ctx);
  if (t === 1) return lounge_t1(ctx);
  if (t === 2) return lounge_t2(ctx);
  return lounge_t3(ctx);
}

function fgBounds_spot_lounge(t) {
  return [[193, 338, 130, 38], [196, 304, 125, 70], [195, 304, 134, 71], [199, 262, 118, 113]][t];
}

// ---------------------------------------------------------------- living_sofa
function sofa_throw(color, x1 = 225, x2 = 260, top = 357, bot = 392) {
  const fringe = [];
  for (let x = x1 + 2; x <= x2 - 1; x += 3) fringe.push(`M${x} ${bot + 0.6} L${x} ${bot + 3.4}`);
  return [
    P(`M${x1 - 1} ${top + 3} C${x1 + 4} ${top - 3} ${x2 - 4} ${top - 3} ${x2 + 1} ${top + 3} L${x2 + 2} ${bot} L${x1 - 2} ${bot} Z`, color),
    R(x1 - 1.4, bot - 7, x2 - x1 + 2.8, 3, shade(color, 0.16), { ns: true }),
    grain(`M${x1 + 10} ${top + 4} C${x1 + 9} ${top + 14} ${x1 + 11} ${top + 24} ${x1 + 10} ${bot - 1} M${x2 - 10} ${top + 4} C${x2 - 11} ${top + 16} ${x2 - 9} ${top + 26} ${x2 - 10} ${bot - 1}`, { stroke: deep(color, 0.5), so: 0.4 }),
    grain(fringe.join(' '), { stroke: deep(color, 0.4), so: 0.8, sw: 1.1 }),
    hiLn(`M${x1 + 3} ${top + 1} C${x1 + 10} ${top - 1.6} ${x2 - 10} ${top - 1.6} ${x2 - 3} ${top + 1}`, 1.2, 0.8),
  ].join('');
}

function sofa_popcorn(t) {
  const cx = 128;
  const by = 357;
  const puffs = [[-5, -11], [-1.6, -12.6], [2.4, -11.8], [5, -10.6], [-3.4, -9], [1, -9.4], [4, -8.6]]
    .map(([dx, dy], i) => C(cx + dx, by + dy, 2.2, i % 3 ? '#FFF4D6' : '#FFE08A', { sw: 0.8 })).join('');
  if (t === 0) {
    return puffs + P(`M${cx - 7} ${by - 9} L${cx + 7} ${by - 9} L${cx + 5.4} ${by} L${cx - 5.4} ${by} Z`, '#FFFDF7', { sw: SW2 })
      + R(cx - 4.6, by - 8.6, 2.4, 8.4, '#E8828E', { ns: true }) + R(cx - 0.8, by - 8.6, 2.4, 8.4, '#E8828E', { ns: true }) + R(cx + 3, by - 8.6, 2.2, 8.4, '#E8828E', { ns: true })
      + P(`M${cx - 7} ${by - 9} L${cx + 7} ${by - 9} L${cx + 5.4} ${by} L${cx - 5.4} ${by} Z`, 'none', { sw: SW2 });
  }
  if (t === 1) {
    return puffs + P(`M${cx - 8} ${by - 8.6} L${cx + 8} ${by - 8.6} C${cx + 8} ${by - 2} ${cx + 4} ${by} ${cx} ${by} C${cx - 4} ${by} ${cx - 8} ${by - 2} ${cx - 8} ${by - 8.6} Z`, '#F9C9D4', { sw: SW2 })
      + heart(cx, by - 4.6, 0.5, '#F58FA6', { sw: 0.7 });
  }
  if (t === 2) {
    return E(cx, by - 0.4, 11, 3.2, '#E5BE68', { sw: SW2 }) + E(cx, by - 1, 8.4, 2, shade('#E5BE68', 0.12), { ns: true })
      + puffs + P(`M${cx - 7.4} ${by - 8.6} L${cx + 7.4} ${by - 8.6} C${cx + 7} ${by - 3} ${cx + 4} ${by - 1.2} ${cx} ${by - 1.2} C${cx - 4} ${by - 1.2} ${cx - 7} ${by - 3} ${cx - 7.4} ${by - 8.6} Z`, '#FFF3DF', { sw: SW2 })
      + R(cx - 7, by - 6.6, 14, 1.4, '#E5BE68', { ns: true });
  }
  return puffs + P(`M${cx - 8.4} ${by - 8.6} L${cx + 8.4} ${by - 8.6} C${cx + 8} ${by - 2.4} ${cx + 4} ${by} ${cx} ${by} C${cx - 4} ${by} ${cx - 8} ${by - 2.4} ${cx - 8.4} ${by - 8.6} Z`, '#FFFDF7', { sw: SW2 })
    + R(cx - 8, by - 8.4, 16, 1.6, '#B9B2EC', { ns: true }) + star5(cx - 3, by - 4, 1.6, '#FFD658', { sw: 0.6 }) + star5(cx + 3.4, by - 3.4, 1.3, '#FFD658', { sw: 0.6 });
}

function sofa_magazine(t) {
  const covers = ['#A8D4F4', '#FFD658', '#92D492', '#F6B8C8'];
  const c = covers[t];
  return [
    P('M263 349 L279 347 L282 356.6 L265.6 358.6 Z', '#FFFDF7', { sw: SW2 }),
    P('M264 348 L280 346 L282.6 355.4 L266.4 357.4 Z', c, { sw: SW2 }),
    P('M266 350.6 L276 349.4', 'none', { stroke: HI, sw: 1.4 }),
    C(274.6, 352.8, 2, lift(c, 0.4), { sw: 0.7 }),
    grain('M267.4 354.4 L272 353.8', { stroke: INK, so: 0.5 }),
  ].join('');
}

function sofa_t0(ctx) {
  const oat = '#E3D5BB';
  const top = lift(oat, 0.35);
  const wood = '#B88458';
  const blanket = resolveColor(ctx.blanketColor, BLANKET_COLORS, BLANKET_COLORS.blush);
  const base = [
    shadowR(110, 394, 180, 8, 4),
    // chaise deck (right) + seat deck
    R(200, 318, 66, 46, top, { rx: 3 }),
    R(200, 318, 66, 8, shade(top, 0.08), { rx: 3 }),
    L(233, 320, 233, 362, { sw: SW2, so: 0.6 }),
    R(134, 338, 66, 26, top, { rx: 3 }),
    L(167, 340, 167, 362, { sw: SW2, so: 0.6 }),
    grain('M140 346 L194 346 M208 330 L260 330 M208 342 L260 342'),
    R(114, 338, 20, 28, top, { rx: 4 }),
    R(266, 316, 20, 50, top, { rx: 4 }),
    grain('M118 348 L130 348 M270 330 L282 330'),
  ].join('');
  const back = [
    R(118, 396, 4, 4.4, wood, { sw: SW2 }), R(278, 396, 4, 4.4, wood, { sw: SW2 }), R(196, 396, 6, 4.4, wood, { sw: SW2 }),
    R(132, 362, 136, 35, oat, { rx: 3 }),
    R(132, 357.6, 136, 6, top, { rx: 3 }),
    R(133, 389, 134, 6, shade(oat, 0.12), { ns: true }),
    grain('M140 370 L190 370 M210 378 L262 378 M150 384 L230 384', { dash: '3 2' }),
    L(200, 364, 200, 395, { sw: SW2, so: 0.5 }),
    R(114, 364, 20, 33, oat, { rx: 3 }),
    R(266, 364, 20, 33, oat, { rx: 3 }),
    hiLn('M136 362.6 L264 362.6', 1.2, 0.7),
    sofa_throw(blanket),
    sofa_popcorn(0),
    sofa_magazine(0),
  ].join('');
  return { base, back };
}

function sofa_quiltClip(x, y, w, h, rx, inner) {
  const id = fgUid('sofaq');
  return `<defs><clipPath id="${id}"><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(rx)}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
}

function sofa_t1(ctx) {
  const blush = '#F4B9C4';
  const top = lift(blush, 0.3);
  const blanket = resolveColor(ctx.blanketColor, BLANKET_COLORS, BLANKET_COLORS.cream);
  const diag = [];
  const dots = [];
  for (let k = -40; k < 180; k += 12) {
    diag.push(`M${130 + k} 360 L${166 + k} 396 M${166 + k} 360 L${130 + k} 396`);
  }
  for (let x = 142; x < 262; x += 12) {
    dots.push(C(x, 372, 1, deep(blush, 0.3), { sw: 0.5 }));
    dots.push(C(x + 6, 384, 1, deep(blush, 0.3), { sw: 0.5 }));
  }
  const base = [
    shadowR(108, 393, 184, 9, 4.5),
    R(134, 336, 132, 28, top, { rx: 8 }),
    L(200, 338, 200, 362, { sw: SW2, so: 0.6 }),
    heart(147, 353, 1.7, '#F58FA6', { sw: SW2 }),
    heart(253, 353, 1.7, '#FFF3DF', { sw: SW2 }),
    heart(253, 351.6, 0.6, '#F58FA6', { sw: 0.7 }),
    R(112, 340, 24, 26, top, { rx: 10 }),
    R(264, 340, 24, 26, top, { rx: 10 }),
  ].join('');
  const back = [
    R(116, 396, 6, 4, '#E8C9A0', { rx: 2, sw: SW2 }), R(278, 396, 6, 4, '#E8C9A0', { rx: 2, sw: SW2 }),
    R(130, 360, 140, 37, blush, { rx: 11 }),
    sofa_quiltClip(130, 360, 140, 37, 11, grain(diag.join(' '), { stroke: deep(blush, 0.45), so: 0.45 })),
    ...dots,
    R(132, 388, 136, 6, shade(blush, 0.12), { ns: true, rx: 3 }),
    R(112, 358, 24, 39, blush, { rx: 11 }),
    R(264, 358, 24, 39, blush, { rx: 11 }),
    grain('M118 372 L130 372 M118 382 L130 382 M270 372 L282 372 M270 382 L282 382', { stroke: deep(blush, 0.45), so: 0.45 }),
    hiLn('M140 362.6 C170 361 230 361 260 362.6', 1.3, 0.8),
    hiLn('M116 362 L116 372 M268 362 L268 372', 1.2, 0.7),
    sofa_throw(blanket, 225, 260, 358, 392),
    sofa_popcorn(1),
    sofa_magazine(1),
  ].join('');
  return { base, back };
}

function sofa_t2(ctx) {
  const caramel = '#DC9A5E';
  const top = lift(caramel, 0.28);
  const walnut = '#8E5B3E';
  const blanket = resolveColor(ctx.blanketColor, BLANKET_COLORS, BLANKET_COLORS.sage);
  const ribs = [];
  for (let x = 138; x < 264; x += 3.6) ribs.push(`M${f1(x)} 364 L${f1(x)} 389`);
  const leg = (x, dir) => P(`M${x} 393 L${x + 5} 393 L${x + 2.5 + dir * 2.6} 401 L${x + 1 + dir * 2.6} 401 Z`, walnut, { sw: SW2 });
  const base = [
    shadowR(110, 395, 180, 7, 3.5),
    // left chaise deck
    R(134, 320, 66, 44, top, { rx: 3 }),
    grain('M138 324 L196 324 M138 330 L196 330', { so: 0.3 }),
    R(134, 318, 66, 8, caramel, { rx: 4 }),
    R(200, 338, 66, 26, top, { rx: 3 }),
    L(233, 340, 233, 362, { sw: SW2, so: 0.6 }),
    R(114, 318, 20, 48, lift(walnut, 0.25), { rx: 3 }),
    R(266, 340, 20, 26, lift(walnut, 0.25), { rx: 3 }),
    grain('M118 326 L118 362 M124 322 L124 364 M270 344 L270 362 M278 342 L278 364'),
  ].join('');
  const back = [
    leg(122, -1), leg(273, 1), leg(150, -1), leg(245, 1),
    R(116, 389, 168, 5, walnut, { rx: 2 }),
    R(134, 362, 132, 28, caramel),
    grain(ribs.join(' '), { stroke: deep(caramel, 0.5), so: 0.4 }),
    R(134, 358.6, 132, 5, top),
    R(114, 364, 20, 26, walnut, { rx: 2 }),
    R(266, 364, 20, 26, walnut, { rx: 2 }),
    grain('M119 368 L119 386 M127 368 L127 386 M271 368 L271 386 M279 368 L279 386', { stroke: lift(walnut, 0.5), so: 0.5 }),
    hiLn('M118 391 L282 391', 1, 0.6),
    hiLn('M138 362.4 L262 362.4', 1.2, 0.7),
    sofa_throw(blanket, 225, 260, 358, 388),
    sofa_popcorn(2),
    sofa_magazine(2),
  ].join('');
  return { base, back };
}

function sofa_lantern(cx) {
  const paper = '#FFF0CC';
  const walnut = '#8E5B3E';
  return [
    shadowE(cx, 399, 12, 2.4),
    E(cx, 350, 20, 32, '#FFE6A8', { ns: true, op: 0.3, cls: 'fgx-glow' }),
    P(`M${cx - 6} 399 L${cx - 2} 382 M${cx + 6} 399 L${cx + 2} 382`, 'none', { sw: SW }),
    R(cx - 10, 326, 20, 54, paper, { rx: 8 }),
    grain(`M${cx - 9} 334 L${cx + 9} 334 M${cx - 10} 341 L${cx + 10} 341 M${cx - 10} 348 L${cx + 10} 348 M${cx - 10} 355 L${cx + 10} 355 M${cx - 10} 362 L${cx + 10} 362 M${cx - 10} 369 L${cx + 10} 369 M${cx - 9} 375 L${cx + 9} 375`, { stroke: '#D9A86F', so: 0.55 }),
    E(cx, 352, 5.6, 14, '#FFE08A', { ns: true, op: 0.55, cls: 'fgx-flicker' }),
    R(cx - 6, 322, 12, 5, walnut, { rx: 1.5, sw: SW2 }),
    R(cx - 6, 379, 12, 5, walnut, { rx: 1.5, sw: SW2 }),
    hiLn(`M${cx - 6} 332 L${cx - 6} 372`, 1.2, 0.8),
  ].join('');
}

function sofa_t3(ctx) {
  const velvet = '#BDB6EC';
  const top = lift(velvet, 0.3);
  const blanket = resolveColor(ctx.blanketColor, BLANKET_COLORS, BLANKET_COLORS.butter);
  const brass = '#E5BE68';
  const n = 5;
  const bx0 = 136;
  const bw = 128 / n;
  let d = `M${bx0} 396 L${bx0} 364`;
  const channels = [];
  for (let i = 0; i < n; i += 1) {
    const a = bx0 + i * bw;
    d += ` C${f1(a + 1)} 356.6 ${f1(a + bw - 1)} 356.6 ${f1(a + bw)} 364`;
    if (i > 0) channels.push(`M${f1(a)} 366 L${f1(a)} 390`);
  }
  d += ` L${bx0 + 128} 396 Z`;
  const base = [
    shadowR(104, 394, 192, 8, 4),
    R(136, 332, 128, 32, top, { rx: 6 }),
    L(178, 334, 178, 362, { sw: SW2, so: 0.6 }), L(222, 334, 222, 362, { sw: SW2, so: 0.6 }),
    C(152, 351, 8, '#F9CAD5', { sw: SW2 }), C(248, 351, 8, '#FFE9A8', { sw: SW2 }),
    C(152, 351, 1, deep('#F9CAD5', 0.3), { sw: 0.6 }), C(248, 351, 1, deep('#FFE9A8', 0.3), { sw: 0.6 }),
    R(108, 334, 30, 32, top, { rx: 12 }),
    R(262, 334, 30, 32, top, { rx: 12 }),
  ].join('');
  const back = [
    C(122, 398, 2.6, brass, { sw: SW2 }), C(278, 398, 2.6, brass, { sw: SW2 }), C(200, 398, 2.6, brass, { sw: SW2 }),
    P(d, velvet),
    grain(channels.join(' '), { stroke: deep(velvet, 0.45), so: 0.5 }),
    R(137, 388, 126, 6, shade(velvet, 0.12), { ns: true, rx: 3 }),
    P(d, 'none'),
    R(106, 352, 32, 45, velvet, { rx: 14 }),
    R(262, 352, 32, 45, velvet, { rx: 14 }),
    E(122, 357, 12, 3.6, lift(velvet, 0.35), { ns: true }),
    E(278, 357, 12, 3.6, lift(velvet, 0.35), { ns: true }),
    grain('M112 380 C118 384 126 384 132 380 M268 380 C274 384 282 384 288 380', { stroke: deep(velvet, 0.45), so: 0.45 }),
    hiLn(`M${bx0 + 4} 362 C${bx0 + 8} 359.6 ${bx0 + 16} 359.6 ${bx0 + 20} 361`, 1.2, 0.8),
    sofa_throw(blanket, 225, 260, 359, 392),
    sofa_lantern(94), sofa_lantern(306),
    sofa_popcorn(3),
    sofa_magazine(3),
  ].join('');
  return { base, back };
}

function fg_living_sofa(t, ctx = {}) {
  if (t === 0) return sofa_t0(ctx);
  if (t === 1) return sofa_t1(ctx);
  if (t === 2) return sofa_t2(ctx);
  return sofa_t3(ctx);
}

function fgBounds_living_sofa(t) {
  return [[110, 314, 180, 88], [108, 334, 184, 68], [110, 316, 180, 86], [74, 318, 252, 84]][t];
}

// ---------------------------------------------------------------- kitchen_island
function island_drawer(ctx, face, open) {
  const copper = '#E3955F';
  const tray = whenOpen([
    R(129.6, 313, 28.8, 8.6, lift(face, 0.25), { rx: 1.5, sw: SW2 }),
    P('M132 313.6 L140 311 L141.6 316.6 L133.6 319 Z', '#FFFDF4', { sw: 0.9 }),
    L(134.6, 314.6, 139, 313.2, { sw: 0.7, so: 0.6 }),
    heart(146, 316.4, 0.62, '#FFFDF7', { stroke: '#9AA7AE', sw: 1 }),
    heart(150.6, 315.2, 0.46, 'none', { stroke: '#F58FA6', sw: 1 }),
    C(154.6, 317.6, 1.8, copper, { sw: 0.8 }), L(154.6, 317.6, 157.6, 313.4, { stroke: copper, sw: 1.1 }),
    C(152.4, 318.4, 1.4, copper, { sw: 0.7 }),
  ].join(''));
  return [
    R(128, 321, 32, 15, deep(face, 0.5), { rx: 1.5, sw: SW2 }),
    fxPart('drawerOpen', [
      tray,
      R(128, 321, 32, 15, lift(face, 0.12), { rx: 2, sw: SW2 }),
      R(131, 324, 26, 9, 'none', { rx: 1, sw: 0.8, so: 0.5 }),
      R(139, 327.4, 10, 2.4, '#E5BE68', { rx: 1.2, sw: 0.8 }),
    ].join(''), open, 'fx-drawer'),
    showFxHits(ctx) ? hitFx(124, 316, 40, 26, 'kitchen', 'drawerOpen', 'Open Drawer', 'woodClick', 'sparkles', open) : '',
  ].join('');
}

function island_legs(cx, seatY, footY, spread, color, w = 3) {
  const out = [];
  [-1, 1].forEach((s) => {
    const x1 = cx + s * (spread - 3);
    const x2 = cx + s * spread + s * 3;
    out.push(P(`M${f1(x1 - w / 2)} ${seatY} L${f1(x1 + w / 2)} ${seatY} L${f1(x2 + w / 2)} ${footY} L${f1(x2 - w / 2)} ${footY} Z`, color, { sw: SW2 }));
  });
  return out.join('');
}

function island_t0(ctx, open) {
  const pine = '#EBC28C';
  const strips = [];
  for (let x = 66, i = 0; x < 218; x += 6, i += 1) strips.push(R(x, 312.4, Math.min(6, 218 - x), 7.6, i % 2 ? '#DBA56C' : '#E6B77E', { ns: true }));
  const stool = (cx) => [
    shadowE(cx, 377, 16, 2.6),
    island_legs(cx, 345, 377, 12, '#C99A6B', 3.2),
    R(cx - 12, 362, 24, 2.6, '#C99A6B', { sw: 0.9 }),
    R(cx - 15, 340, 30, 5.4, '#D9AC78', { rx: 2.2 }),
    hiLn(`M${cx - 12} 341.4 L${cx + 12} 341.4`, 1, 0.7),
  ].join('');
  return [
    shadowR(62, 372, 160, 8, 4),
    // legs + lower shelf
    R(70, 318, 10, 58, pine), R(204, 318, 10, 58, pine),
    R(80, 356, 124, 6, shade(pine, 0.1), { sw: SW2 }),
    // shelf goods
    P('M84 356 L84 346 C84 343 94 343 94 346 L94 356 Z', '#BFD3D8', { sw: SW2 }),
    R(83, 343, 12, 2.6, '#E8DCC4', { rx: 1, sw: 0.9 }),
    P('M134 356 L136 346 L156 346 L158 356 Z', '#D9B57A', { sw: SW2 }),
    grain('M137 349 L155 349 M136 352.4 L157 352.4'),
    C(141, 345, 2.6, '#E7A66A', { sw: 0.8 }), C(147, 344.4, 2.6, '#F2D38A', { sw: 0.8 }), C(152, 345.2, 2.4, '#E7A66A', { sw: 0.8 }),
    P('M190 356 L188 348 C190 345 200 345 202 348 L200 356 Z', '#FFF3DF', { sw: SW2 }),
    // apron + drawer
    R(70, 320, 144, 16, pine),
    grain('M76 328 L122 328 M166 328 L208 328'),
    island_drawer(ctx, pine, open),
    // butcher block slab
    R(66, 304, 152, 9, lift(pine, 0.32)),
    grain('M72 307 L130 307 M150 309.6 L212 309.6'),
    ...strips,
    R(66, 312.4, 152, 7.6, 'none'),
    hiLn('M70 313.4 L214 313.4', 1.1, 0.7),
    stool(112), stool(174),
  ].join('');
}

function island_t1(ctx, open) {
  const blue = '#C7D9E4';
  const marble = '#FBF6EE';
  const vein = '#C3B6CC';
  const stool = (cx) => [
    shadowE(cx, 377, 16, 2.6),
    R(cx - 12, 344, 3, 33, '#FFFDF7', { sw: SW2 }), R(cx + 9, 344, 3, 33, '#FFFDF7', { sw: SW2 }),
    R(cx - 11, 364, 22, 2.4, '#FFFDF7', { sw: 0.9 }),
    R(cx - 15, 342, 30, 4, '#EFE6D6', { rx: 1.5, sw: SW2 }),
    R(cx - 16, 336.4, 32, 7.6, '#F3EADB', { rx: 3.8 }),
    grain(`M${cx - 12} 339 L${cx + 12} 339`, { dash: '1.4 1.4', so: 0.5 }),
    P(`M${cx + 14} 342 L${cx + 17} 348 M${cx + 14} 342 L${cx + 13} 349`, 'none', { stroke: '#D9A86F', sw: 1 }),
  ].join('');
  return [
    shadowR(62, 373, 160, 7, 3.5),
    R(72, 320, 140, 53, blue),
    R(74, 370, 136, 5, deep(blue, 0.25), { sw: SW2 }),
    R(78, 324, 42, 44, shade(blue, 0.05), { rx: 1.5, sw: SW2 }), R(82, 328, 34, 36, lift(blue, 0.18), { rx: 1, sw: 0.9, so: 0.6 }),
    R(164, 324, 42, 44, shade(blue, 0.05), { rx: 1.5, sw: SW2 }), R(168, 328, 34, 36, lift(blue, 0.18), { rx: 1, sw: 0.9, so: 0.6 }),
    R(124, 340, 40, 28, shade(blue, 0.05), { rx: 1.5, sw: SW2 }),
    R(140, 352, 8, 2.2, '#E5BE68', { rx: 1, sw: 0.8 }),
    island_drawer(ctx, blue, open),
    // marble slab
    R(64, 304, 156, 10, lift(marble, 0.3), { rx: 3 }),
    R(64, 312.4, 156, 7.6, marble, { rx: 3 }),
    grain('M70 307 C90 311 104 304 126 309 C150 313 176 305 214 309 M100 316 C120 314 140 318 170 315', { stroke: vein, so: 0.6 }),
    hiLn('M68 312.8 L216 312.8', 1.2, 0.8),
    // rolling pin + flour
    E(86, 310.4, 16, 2.2, HI, { ns: true, op: 0.9 }),
    R(75, 305.8, 22, 5, '#F1D7A9', { rx: 2.5, sw: SW2 }),
    R(70, 307.1, 6, 2.4, '#D9A86F', { rx: 1.2, sw: 0.8 }), R(96, 307.1, 6, 2.4, '#D9A86F', { rx: 1.2, sw: 0.8 }),
    hiLn('M78 307 L94 307', 0.9, 0.8),
    stool(112), stool(174),
  ].join('');
}

function island_potRack(barY) {
  const iron = '#5E4D46';
  const copper = '#E3955F';
  const pan = (cx, hookY, r, len) => [
    L(cx, hookY, cx, hookY + len, { sw: 1 }),
    R(cx - 1.4, hookY + len - 1, 2.8, 9, deep(copper, 0.2), { rx: 1.2, sw: 0.8 }),
    C(cx, hookY + len + 7 + r, r, copper, { sw: SW2 }),
    C(cx, hookY + len + 7 + r, r * 0.68, shade(copper, 0.14), { sw: 0.8, so: 0.6 }),
    hiLn(`M${f1(cx - r * 0.6)} ${f1(hookY + len + 7 + r * 0.4)} A${f1(r * 0.7)} ${f1(r * 0.7)} 0 0 1 ${f1(cx - r * 0.1)} ${f1(hookY + len + 7 + r * 0.32)}`, 1, 0.8),
  ].join('');
  const rosemary = (cx, hookY) => [
    L(cx, hookY, cx, hookY + 5, { sw: 0.9 }),
    P(`M${cx} ${hookY + 5} L${cx - 5} ${hookY + 24} M${cx} ${hookY + 5} L${cx} ${hookY + 26} M${cx} ${hookY + 5} L${cx + 5} ${hookY + 24}`, 'none', { stroke: '#6F9466', sw: 1 }),
    grain(`M${cx} ${hookY + 7} L${cx - 5} ${hookY + 24} M${cx} ${hookY + 7} L${cx} ${hookY + 26} M${cx} ${hookY + 7} L${cx + 5} ${hookY + 24}`, { stroke: '#8DB57F', sw: 2.8, so: 0.95, dash: '1.1 1.3' }),
    R(cx - 2.4, hookY + 4, 4.8, 2.6, '#E8C9A0', { rx: 1, sw: 0.8 }),
  ].join('');
  const top = barY - 16;
  return [
    L(94, top, 94, barY, { sw: 1.6, dash: '1.8 1.2' }),
    L(190, top, 190, barY, { sw: 1.6, dash: '1.8 1.2' }),
    R(86, barY, 112, 4, iron, { rx: 2, sw: SW2 }),
    P(`M86 ${barY + 2} c-4 0 -5 -4 -2 -5 c2 -1 3 1 2 2`, 'none', { stroke: iron, sw: 1.6 }),
    P(`M198 ${barY + 2} c4 0 5 -4 2 -5 c-2 -1 -3 1 -2 2`, 'none', { stroke: iron, sw: 1.6 }),
    pan(102, barY + 4, 9, 6),
    rosemary(120, barY + 4),
    pan(136, barY + 4, 6, 4),
    pan(155, barY + 4, 10, 4),
    rosemary(172, barY + 4),
    pan(187, barY + 4, 7, 7),
  ].join('');
}

function island_t2(ctx, open) {
  const sage = '#B3CBA7';
  const stone = '#F2ECE2';
  const brass = '#E5BE68';
  const flutes = [];
  for (let x = 74; x < 210; x += 7) {
    flutes.push(R(x, 321, 3.4, 49, lift(sage, 0.3), { ns: true, op: 0.7 }));
    flutes.push(grain(`M${x + 5.4} 321 L${x + 5.4} 370`, { stroke: deep(sage, 0.45), so: 0.5 }));
  }
  const stool = (cx) => [
    shadowE(cx, 377, 16, 2.6),
    island_legs(cx, 344, 377, 11, brass, 2),
    E(cx, 363, 11, 2.4, 'none', { stroke: brass, sw: 1.6 }),
    E(cx, 363, 11, 2.4, 'none', { sw: 0.6 }),
    P(`M${cx - 15} 340 C${cx - 8} 342.6 ${cx + 8} 342.6 ${cx + 15} 340 L${cx + 13} 346 C${cx + 6} 347.6 ${cx - 6} 347.6 ${cx - 13} 346 Z`, '#D9A06A', { sw: SW2 }),
    grain(`M${cx - 12} 344 C${cx - 5} 345.6 ${cx + 5} 345.6 ${cx + 12} 344`, { dash: '1.2 1.2', so: 0.6 }),
  ].join('');
  return [
    shadowR(62, 373, 160, 7, 3.5),
    ctx.thumb ? island_potRack(260) : island_potRack(56),
    R(72, 320, 140, 52, sage),
    ...flutes,
    R(72, 320, 140, 52, 'none'),
    R(74, 370, 136, 5, brass, { sw: SW2 }),
    island_drawer(ctx, sage, open),
    // stone top + brass edge
    R(66, 304, 152, 9, lift(stone, 0.3)),
    R(66, 312.4, 152, 6.6, stone),
    R(66, 318, 152, 2.4, brass, { sw: 0.9 }),
    grain('M72 307.6 L120 307.6 M160 309.4 L210 309.4', { stroke: '#C9B8A6', so: 0.4 }),
    hiLn('M70 312.8 L214 312.8', 1.2, 0.8),
    stool(112), stool(174),
  ].join('');
}

function island_t3(ctx, open) {
  const walnut = '#A8724F';
  const brass = '#E5BE68';
  const teal = '#8EC1B9';
  const slats = [];
  for (let x = 84; x < 202; x += 8) slats.push(`M${x} 322 L${x} 368`);
  const stool = (cx) => [
    shadowE(cx, 377, 14, 2.6),
    E(cx, 376, 8, 2, brass, { sw: SW2 }),
    R(cx - 1.6, 346, 3.2, 30, brass, { sw: 0.9 }),
    E(cx, 362, 10, 2.6, 'none', { stroke: brass, sw: 1.8 }),
    E(cx, 362, 10, 2.6, 'none', { sw: 0.6 }),
    R(cx - 15, 339, 30, 8, teal, { rx: 4 }),
    E(cx, 339.6, 14, 3.2, lift(teal, 0.25), { sw: SW2 }),
    C(cx, 339.8, 1, deep(teal, 0.3), { sw: 0.5 }),
    R(cx - 14, 345, 28, 2.4, brass, { rx: 1, ns: true }),
  ].join('');
  const gy = ctx.thumb ? 282 : 176;
  const cordTop = ctx.thumb ? 262 : 24;
  const pendant = (cx) => [
    C(cx, gy, 20, '#FFE9B0', { ns: true, op: 0.26, cls: 'fgx-glow' }),
    L(cx, cordTop, cx, gy - 12, { sw: 1 }),
    R(cx - 3.4, gy - 13.4, 6.8, 4, brass, { rx: 1.2, sw: 0.9 }),
    C(cx, gy, 10, '#FFF6EA', { sw: SW2 }),
    C(cx + 2, gy + 2, 5, '#FFE9B0', { ns: true, op: 0.6, cls: 'fgx-flicker' }),
    hiLn(`M${cx - 6} ${gy - 2} A7 7 0 0 1 ${cx - 2} ${gy - 6.6}`, 1.3, 0.9),
  ].join('');
  return [
    shadowR(62, 373, 160, 7, 3.5),
    pendant(104), pendant(184),
    // recessed slatted face
    R(78, 320, 128, 50, lift(walnut, 0.22)),
    grain(slats.join(' '), { stroke: deep(walnut, 0.4), so: 0.5 }),
    R(78, 366, 128, 4, deep(walnut, 0.3), { ns: true }),
    island_drawer(ctx, walnut, open),
    // waterfall slab
    R(66, 312, 12, 64, walnut),
    R(206, 312, 12, 64, walnut),
    grain('M70 318 C71 336 69 352 71 372 M74 316 C75 336 73 356 75 374 M210 318 C211 336 209 352 211 372 M214 316 C215 336 213 356 215 374', { stroke: deep(walnut, 0.45), so: 0.45 }),
    R(66, 304, 152, 9, lift(walnut, 0.34)),
    R(66, 312, 152, 8, walnut),
    grain('M72 307 C100 305 130 309 160 307 C180 306 200 308 212 307 M90 316 C120 314 160 318 200 315', { stroke: deep(walnut, 0.45), so: 0.45 }),
    hiLn('M70 312.6 L214 312.6', 1.2, 0.75),
    // brass footrail
    R(90, 361, 3, 7, brass, { sw: 0.9 }), R(191, 361, 3, 7, brass, { sw: 0.9 }),
    R(80, 364, 124, 3.4, brass, { rx: 1.7, sw: SW2 }),
    hiLn('M84 364.8 L200 364.8', 0.9, 0.85),
    stool(112), stool(174),
  ].join('');
}

function fg_kitchen_island(t, ctx = {}) {
  const open = Boolean(ctx.drawerOpen);
  if (t === 0) return island_t0(ctx, open);
  if (t === 1) return island_t1(ctx, open);
  if (t === 2) return island_t2(ctx, open);
  return island_t3(ctx, open);
}

// Bounds frame the thumbnail layout (ceiling items lowered when ctx.thumb).
// Pass { thumb: false } explicitly to get the full in-room extent.
function fgBounds_kitchen_island(t, ctx = {}) {
  if (ctx && ctx.thumb === false) {
    if (t === 2) return [62, 38, 160, 342];
    if (t === 3) return [62, 22, 160, 358];
  }
  return [[60, 302, 164, 78], [60, 302, 164, 78], [60, 242, 164, 138], [60, 260, 164, 120]][t];
}

// ---------------------------------------------------------------------------
// Fragment: frag-b
// ---------------------------------------------------------------------------
// ============================================================================
// FRAGMENT B: office_bookcase, office_nook, patio_swing, patio_picnic
// ============================================================================

// ---------------------------------------------------------------------------
// office_bookcase  (office rect 16,298,68,96 ; depthY 394)
// ---------------------------------------------------------------------------
const officeBookcase_BRASS = '#DDB45E';

function officeBookcase_cav(x, y, w, h, col) {
  return R(x, y, w, h, col, { sw: SW2 }) + R(x + 0.7, y + 0.7, w - 1.4, 2.6, deep(col, 0.2), { ns: true });
}

// Upright books left to right on a shelf bottom yb. specs: [w, h, color]
function officeBookcase_books(x, yb, specs, gold = false) {
  let cx = x;
  const out = [];
  for (const [w, h, col] of specs) {
    out.push(R(cx, yb - h, w, h, col, { sw: SW2 }));
    out.push(R(cx + w - 1.5, yb - h + 0.8, 1, h - 1.6, shade(col, 0.2), { ns: true }));
    if (gold) {
      out.push(L(cx + 0.9, yb - h + 2.6, cx + w - 0.9, yb - h + 2.6, { stroke: officeBookcase_BRASS, sw: 0.8 }));
      out.push(L(cx + 0.9, yb - 3, cx + w - 0.9, yb - 3, { stroke: officeBookcase_BRASS, sw: 0.8 }));
    } else {
      out.push(R(cx + 0.6, yb - h + 2.4, w - 1.2, 1.3, deep(col, 0.22), { ns: true }));
    }
    cx += w;
  }
  return out.join('');
}

function officeBookcase_t0(on, hits) {
  const bw = '#EFD9B4';
  const cav = shade(bw, 0.3);
  const o = [];
  o.push(shadowR(12, 389, 76, 8, 4));
  o.push(R(16, 303, 68, 91, bw, { rx: 2 }));
  o.push(R(16, 297.5, 68, 6, lift(bw, 0.35), { rx: 2 }));
  o.push(hiLn('M19 301.6 L81 301.6', 1.1, 0.7));
  o.push(grain('M18 310 L18 388 M82 312 L82 386 M50 311 L50 333 M50 340 L50 360 M50 368 L50 388'));
  const cols = [20, 51];
  const rows = [307, 335.5, 364];
  rows.forEach((ry) => cols.forEach((cx) => o.push(officeBookcase_cav(cx, ry, 29, 26, cav))));
  // r0c0 sketchbooks upright + one leaning
  o.push(officeBookcase_books(22, 333, [[4, 20, '#A9C9A0'], [5, 23, '#F6B8C8'], [4, 18, '#A8D4F4'], [5, 22, '#FFD87A']]));
  o.push(P('M41 333 L45.5 333 L48.6 314 L44.2 313.4 Z', '#C9B6EE', { sw: SW2 }));
  // r0c1 flat sketchbooks (mushroom lamp drawn in fx group)
  o.push(R(66, 328.6, 12.5, 4.4, '#FFC3A6', { sw: SW2 }));
  o.push(R(67, 324.3, 11, 4.3, '#A8D4F4', { sw: SW2 }));
  o.push(R(66.4, 320, 12, 4.3, '#FFF3DF', { sw: SW2 }));
  // r1c0 stacked sketchbooks + pencil cup
  o.push(R(22, 356.8, 19, 4.7, '#E98A7E', { sw: SW2 }));
  o.push(R(23, 352.1, 17, 4.7, '#FFF3DF', { sw: SW2 }));
  o.push(R(22.5, 347.4, 18, 4.7, '#A9C9A0', { sw: SW2 }));
  o.push(L(44, 350, 43, 342.5, { stroke: '#E98A7E', sw: 1.4 }), L(46, 350, 47, 343.5, { stroke: '#FFD87A', sw: 1.4 }));
  o.push(R(42, 349.5, 6, 12, '#A8D4F4', { sw: SW2, rx: 1 }));
  // r1c1 potted sprout + doodle frame
  o.push(P('M59 352 C55 346 55 342 57 340 C59 343 59.6 347 59 352 Z', '#9CC59A', { sw: SW2 }));
  o.push(P('M59.4 352 C62 347 65 345 66 345.5 C65.6 348.4 63 351 59.4 352 Z', '#9CC59A', { sw: SW2 }));
  o.push(R(54.5, 352, 10, 9.5, '#E9A27E', { sw: SW2, rx: 1.5 }));
  o.push(R(67, 341.5, 11, 15, '#FFF3DF', { sw: SW2 }), heart(72.5, 350.5, 0.6, '#F6B8C8', { sw: 0.8 }));
  // r2c0 cream bluetooth speaker
  o.push(P('M28.5 369.5 Q35 363.5 41.5 369.5', 'none', { sw: SW2 }));
  o.push(R(23, 369, 24, 20.2, '#FFF3DF', { rx: 5 }));
  o.push(R(26, 371.6, 18, 12.4, '#EEDFC6', { rx: 3.5, sw: SW2 }));
  for (let gy = 0; gy < 3; gy += 1) for (let gx = 0; gx < 5; gx += 1) o.push(C(28.6 + gx * 3.2, 374.6 + gy * 3.2, 0.55, shade('#EEDFC6', 0.3), { ns: true }));
  o.push(R(24, 385, 22, 2.8, shade('#FFF3DF', 0.12), { ns: true, rx: 1.4 }));
  // r2c1 woven bin
  o.push(R(53, 372, 25, 18, '#D9B27A', { rx: 2 }));
  o.push(grain('M54.5 377 L76.5 377 M54.5 382 L76.5 382 M54.5 386.5 L76.5 386.5'));
  o.push(grain('M58 372.5 L58 389.5 M63 372.5 L63 389.5 M68 372.5 L68 389.5 M73 372.5 L73 389.5', { dash: '2 2.4' }));
  o.push(R(62, 374.4, 7, 4, '#FFF3DF', { sw: 0.9, rx: 1 }));
  // fx: mushroom night-light + speaker LED
  o.push(
    fxPart(
      'lampOn',
      [
        whenOpen(C(59, 321, 10.5, '#FFE7A0', { ns: true, op: 0.32, cls: 'fgx-glow' })),
        R(56.8, 324, 4.4, 9, '#FFF3DF', { rx: 1.6, sw: SW2 }),
        whenClosed(P('M52 325.5 Q52 316 59 316 Q66 316 66 325.5 Z', '#E5C8B6', { sw: SW2 }) + C(56.5, 320.5, 1.1, '#F5E8DA', { ns: true })),
        whenOpen(P('M52 325.5 Q52 316 59 316 Q66 316 66 325.5 Z', '#FFD98A', { sw: SW2 }) + C(56.5, 320.5, 1.1, HI, { ns: true }) + C(61.6, 319.4, 0.9, HI, { ns: true })),
        whenClosed(C(42.6, 386.4, 0.95, '#C9B9A5', { sw: 0.7 })),
        whenOpen(C(42.6, 386.4, 0.95, '#8ED08E', { sw: 0.7 })),
      ].join(''),
      on
    )
  );
  if (hits) o.push(hitFx(51, 307, 29, 26, 'office', 'lampOn', 'Toggle Night-Light', 'woodClick', 'sparkles', on));
  return o.join('');
}

function officeBookcase_t1(on, hits) {
  const oak = '#E2AE72';
  const cav = deep(oak, 0.34);
  const o = [];
  o.push(shadowR(12, 389, 76, 8, 4));
  o.push(R(17, 302, 66, 92, oak, { rx: 1.5 }));
  o.push(R(14, 300, 72, 4.5, shade(oak, 0.06), { rx: 1 }));
  o.push(R(14, 296, 72, 4.5, lift(oak, 0.32), { rx: 1 }));
  o.push(hiLn('M17 299.6 L83 299.6', 1.1, 0.7));
  o.push(R(15.5, 389.5, 69, 4.5, deep(oak, 0.18), { rx: 1 }));
  o.push(grain('M18.8 308 L18.8 388 M81.2 310 L81.2 386'));
  const rows = [[305, 20], [327.5, 19.5], [349.5, 19], [371, 18]];
  rows.forEach(([ry, rh]) => o.push(officeBookcase_cav(21, ry, 58, rh, cav)));
  // r0 rainbow art books + leaning print
  o.push(officeBookcase_books(23, 325, [[4, 17, '#E98A7E'], [5, 15, '#F4AE78'], [4, 18, '#FFD86E'], [5, 16, '#A9CF9A'], [4, 17, '#9ECBEA'], [5, 15, '#BFA8EE'], [4, 18, '#F6B8C8']]));
  o.push(P('M58 325 L60 311 L77 311 L76 325 Z', '#FFF3DF', { sw: SW2 }));
  o.push(P('M61 323 L65.5 316.5 L69 321 L71.5 318 L74.6 323 Z', '#A9CF9A', { sw: 0.9 }));
  // r1 vinyl sleeve stand + books
  o.push(R(31, 329.5, 16, 16, '#9ECBEA', { sw: SW2 }), C(39, 337.5, 4.5, '#FFF3DF', { sw: 0.9 }));
  o.push(C(32, 333.2, 5.6, '#6A4C42', { sw: SW2 }), C(32, 333.2, 1.8, '#F4AE78', { ns: true }));
  o.push(R(23, 335, 17, 12, '#FFD86E', { sw: SW2 }), R(23.6, 339.4, 15.8, 2.6, '#F4AE78', { ns: true }));
  o.push(L(22, 346.5, 49, 346.5, { stroke: '#B48F4C', sw: 1.2 }));
  o.push(officeBookcase_books(52, 347, [[4, 16, '#E98A7E'], [4, 18, '#F4AE78'], [5, 15, '#FFD86E'], [4, 17, '#A9CF9A'], [4, 18, '#9ECBEA'], [5, 16, '#BFA8EE']]));
  // r2 flat art book stack + plant + books
  o.push(R(22, 363.3, 24, 5, '#BFA8EE', { sw: SW2 }), R(23.5, 358.3, 22, 5, '#A9CF9A', { sw: SW2 }), R(22.5, 353.3, 23, 5, '#F4AE78', { sw: SW2 }));
  o.push(P('M57 360 C52 356 52 352 54 350 C56 352 57.5 356 57 360 Z', '#8DBA86', { sw: SW2 }));
  o.push(P('M57.4 360 C59.5 355 62 353 63.5 353.5 C63 356.5 60.5 359 57.4 360 Z', '#8DBA86', { sw: SW2 }));
  o.push(R(52.5, 360, 10, 8.5, '#E9A27E', { sw: SW2, rx: 1.5 }));
  o.push(officeBookcase_books(65, 368.5, [[4, 16, '#9ECBEA'], [5, 14, '#F6B8C8'], [4, 16, '#FFD86E']]));
  // r3 wood monitor speaker + magazine files
  o.push(R(23, 372.2, 18, 16.8, '#C98E55', { sw: SW2, rx: 1.2 }));
  o.push(C(32, 375.6, 2, deep('#C98E55', 0.5), { sw: 0.9 }), C(32, 383, 4.6, deep('#C98E55', 0.5), { sw: 0.9 }), C(32, 383, 1.8, '#E2C9A6', { ns: true }));
  o.push(grain('M24.5 374 L24.5 388'));
  [['#FFF3DF', 52], ['#E98A7E', 60.5], ['#9ECBEA', 69]].forEach(([col, fx]) => {
    o.push(P(`M${fx} 389 L${fx} 375 L${fx + 4} 372.5 L${fx + 8} 372.5 L${fx + 8} 389 Z`, col, { sw: SW2 }));
    o.push(R(fx + 2, 380, 4, 3, '#FFF3DF', { sw: 0.7 }));
  });
  o.push(
    fxPart(
      'lampOn',
      [
        whenOpen(P('M38 308.2 L62 308.2 L71 325 L29 325 Z', '#FFE7A0', { ns: true, op: 0.3, cls: 'fgx-glow' })),
        R(36, 305, 28, 3.4, officeBookcase_BRASS, { rx: 1.6, sw: SW2 }),
        whenOpen(R(38, 308, 24, 1.4, '#FFF0B8', { ns: true })),
        whenClosed(R(38, 308, 24, 1.1, '#B48F4C', { ns: true })),
        whenOpen(C(38, 387.3, 0.9, '#8ED08E', { sw: 0.7 })),
        whenClosed(C(38, 387.3, 0.9, '#C9B9A5', { sw: 0.7 })),
      ].join(''),
      on
    )
  );
  if (hits) o.push(hitFx(28, 302, 44, 24, 'office', 'lampOn', 'Toggle Shelf Light', 'woodClick', 'sparkles', on));
  return o.join('');
}

function officeBookcase_doorPath(x0, x1) {
  const r = (x1 - x0) / 2;
  return `M${x0} 353 L${x0} 322 A${r} 12 0 0 1 ${x1} 322 L${x1} 353 Z`;
}

function officeBookcase_t2(on, hits) {
  const wal = '#95623F';
  const body = shade(wal, 0.04);
  const inner = deep(wal, 0.45);
  const o = [];
  o.push(shadowR(12, 389, 76, 8, 4));
  o.push(R(17, 305, 66, 85, body));
  o.push(R(14, 301, 72, 5, wal, { rx: 1 }));
  o.push(R(14, 297, 72, 4.4, lift(wal, 0.3), { rx: 1 }));
  o.push(hiLn('M17 300.4 L83 300.4', 1.1, 0.65));
  o.push(R(15, 388.5, 70, 5.5, deep(wal, 0.15), { rx: 1 }));
  o.push(C(20, 394, 2.2, deep(wal, 0.25), { sw: SW2 }), C(80, 394, 2.2, deep(wal, 0.25), { sw: SW2 }));
  const doors = [[20, 48], [52, 80]];
  doors.forEach(([a, b]) => {
    o.push(P(officeBookcase_doorPath(a, b), inner, { sw: SW2 }));
    o.push(R(a + 0.6, 333, b - a - 1.2, 2.2, lift(wal, 0.1), { sw: 0.9 }));
  });
  // left: brass trophy cup on upper shelf, tea jars lower
  const B = officeBookcase_BRASS;
  o.push(P('M30 318 Q27.5 318 27.5 321 Q27.5 324 31 324', 'none', { sw: 1, stroke: B }));
  o.push(P('M38 318 Q40.5 318 40.5 321 Q40.5 324 37 324', 'none', { sw: 1, stroke: B }));
  o.push(P('M29.5 317 Q29.5 326 34 326 Q38.5 326 38.5 317 Z', '#E8C26A', { sw: SW2 }));
  o.push(R(33, 326, 2, 3.4, B, { sw: 0.8 }), R(30, 329.4, 8, 3.6, deep(wal, 0.1), { sw: SW2, rx: 0.8 }));
  o.push(hiLn('M31.4 318.6 Q31.6 322.6 33.4 324', 0.9, 0.8));
  o.push(E(27.5, 347, 4.2, 5.8, '#B5D3C0', { sw: SW2 }), R(25, 339.6, 5, 2.4, '#8FB7A2', { sw: 0.9, rx: 1 }), C(27.5, 339, 1, '#8FB7A2', { sw: 0.8 }));
  o.push(R(34, 342, 9, 10.5, '#FFF3DF', { sw: SW2, rx: 2.4 }), R(34.5, 345.5, 8, 2.2, '#9EB7E0', { ns: true }), R(34.6, 340.2, 7.8, 2.2, B, { sw: 0.8, rx: 1 }));
  // right: tea jars upper, small star trophy lower
  o.push(E(60.5, 328, 5, 5, '#B5D3C0', { sw: SW2 }), R(57.5, 321.4, 6, 2.4, '#8FB7A2', { sw: 0.9, rx: 1 }), C(60.5, 320.8, 1.1, '#8FB7A2', { sw: 0.8 }));
  o.push(R(67, 323.6, 9, 9.4, '#F6D9C8', { sw: SW2, rx: 2.4 }), R(67.5, 327, 8, 2, '#E98A7E', { ns: true }), R(67.6, 321.8, 7.8, 2.2, B, { sw: 0.8, rx: 1 }));
  o.push(star5(62, 341.2, 3.6, '#E8C26A'), R(61.2, 344.2, 1.6, 3.6, B, { sw: 0.7 }), R(58.5, 347.6, 7, 4.6, deep(wal, 0.1), { sw: SW2, rx: 0.8 }));
  o.push(E(73, 348, 4, 4.6, '#FFF3DF', { sw: SW2 }), R(70.6, 342, 4.8, 2.2, '#9EB7E0', { sw: 0.8, rx: 1 }));
  // glass tint + glints + door frames
  doors.forEach(([a, b]) => {
    o.push(P(officeBookcase_doorPath(a, b), '#DDEBE6', { ns: true, op: 0.16 }));
    o.push(hiLn(`M${a + 4} 349 L${a + 13} 334 M${a + 7} 351 L${a + 12} 343`, 0.9, 0.55));
    o.push(P(officeBookcase_doorPath(a, b), 'none', { sw: SW }));
  });
  // lower cabinet: cane speaker door + panel door
  o.push(R(20, 356.5, 28, 31, wal, { sw: SW2, rx: 1 }), R(52, 356.5, 28, 31, wal, { sw: SW2, rx: 1 }));
  o.push(R(23, 359.5, 22, 25, '#E2CB9E', { sw: SW2, rx: 1 }));
  o.push(grain('M23.5 364 L28 359.6 M23.5 370 L34 359.6 M23.5 376 L40 359.6 M23.5 382 L44.6 361 M28 384.4 L44.6 367 M34 384.4 L44.6 373 M40 384.4 L44.6 379', { so: 0.5 }));
  o.push(grain('M28 359.6 L44.6 376 M23.5 361 L44.6 382 M23.5 367 L40.5 384.4 M23.5 373 L34.5 384.4 M23.5 379 L28.5 384.4 M34 359.6 L44.6 370 M40 359.6 L44.6 364', { so: 0.5 }));
  o.push(R(55, 359.5, 22, 25, lift(wal, 0.08), { sw: SW2, rx: 1 }), hiLn('M57 361.6 L75 361.6', 1, 0.45));
  o.push(C(46.4, 372, 1.5, B, { sw: 0.9 }), C(53.6, 372, 1.5, B, { sw: 0.9 }));
  // fx: puck lights
  const pucks = [[34, 311.8], [66, 311.8], [34, 335.8], [66, 335.8]];
  o.push(
    fxPart(
      'lampOn',
      [
        whenOpen(
          pucks
            .map(([px, py]) => P(`M${px - 2.5} ${py + 1} L${px + 2.5} ${py + 1} L${px + 9} ${py + 16} L${px - 9} ${py + 16} Z`, '#FFE7A0', { ns: true, op: 0.26, cls: 'fgx-glow' }) + bulb(px, py + 0.4, 1.5, '#FFE08A', 'fgx-glow'))
            .join('')
        ),
        whenClosed(pucks.map(([px, py]) => E(px, py + 0.4, 2.4, 1, '#B8A286', { sw: 0.8 })).join('')),
      ].join(''),
      on
    )
  );
  if (hits) o.push(hitFx(18, 306, 64, 48, 'office', 'lampOn', 'Toggle Curio Lights', 'woodClick', 'sparkles', on));
  return o.join('');
}

function officeBookcase_t3(on, hits) {
  const wal = '#7C4C34';
  const B = officeBookcase_BRASS;
  const o = [];
  o.push(shadowR(8, 389, 84, 8, 4));
  // gallery rail behind (right part of top)
  o.push(L(53, 287.6, 87, 287.6, { sw: 2.8 }), L(53, 287.6, 87, 287.6, { stroke: B, sw: 1.4 }));
  [55, 63, 71, 79, 86].forEach((px) => o.push(R(px - 0.8, 287.6, 1.6, 7, B, { sw: 0.7 })));
  o.push(C(53, 287.6, 1.6, B, { sw: 0.8 }), C(87.5, 287.6, 1.6, B, { sw: 0.8 }));
  // body + pilasters + crown
  o.push(R(19, 304, 62, 86, shade(wal, 0.06)));
  [12, 81].forEach((px) => {
    o.push(R(px, 304, 7, 86, wal, { sw: SW }));
    o.push(grain(`M${px + 2.3} 309 L${px + 2.3} 384 M${px + 4.7} 309 L${px + 4.7} 384`, { stroke: lift(wal, 0.3), so: 0.5 }));
    o.push(R(px - 1, 304, 9, 4, lift(wal, 0.12), { sw: SW2 }));
  });
  o.push(R(10, 298.4, 80, 6.2, wal, { sw: SW }));
  for (let dx = 13; dx < 88; dx += 4) o.push(R(dx, 301.4, 2, 2.2, deep(wal, 0.3), { ns: true }));
  o.push(R(10, 294, 80, 4.6, lift(wal, 0.28), { sw: SW }));
  o.push(hiLn('M13 297.6 L87 297.6', 1.1, 0.6));
  o.push(E(50, 301.4, 5, 2.6, '#E8C26A', { sw: 0.9 }), C(50, 301.4, 1, deep(wal, 0.1), { ns: true }));
  o.push(R(9, 388.5, 82, 5.5, deep(wal, 0.15), { sw: SW, rx: 1 }));
  // shelves
  const cav = deep(wal, 0.4);
  [[21, 307, 58, 19], [21, 328.5, 58, 19.5], [21, 350.5, 58, 18.5]].forEach(([x, y, w, h]) => o.push(officeBookcase_cav(x, y, w, h, cav)));
  const jw = ['#B5606A', '#6F9A78', '#5F739E', '#D9A84E', '#8F6A94', '#5E9690'];
  o.push(officeBookcase_books(22.5, 326, [[5, 17, jw[0]], [4, 15, jw[1]], [5, 18, jw[2]], [4, 16, jw[3]], [5, 17, jw[4]], [4, 15, jw[5]], [5, 17, jw[0]], [4, 16, jw[2]]], true));
  // brass globe on stand
  o.push(P('M69 324 L67 326 L75 326 L73 324 Z', B, { sw: 0.9 }), L(71, 320, 71, 324, { stroke: B, sw: 1.2 }));
  o.push(C(71, 315.4, 6, '#A9C9C0', { sw: SW2 }), P('M67.5 313 C69 311 72 312.5 73 314.5 C74 316.5 72 318 70.5 319 Z', '#A9CF9A', { sw: 0.7 }));
  o.push(P('M64.4 315 A6.6 6.6 0 0 0 77.6 315.8', 'none', { sw: 1, stroke: B }));
  o.push(officeBookcase_books(22.5, 348, [[5, 18, jw[3]], [4, 16, jw[4]], [5, 18, jw[1]], [4, 17, jw[5]]], true));
  o.push(P('M41 348 L45.4 348 L50.8 333 L46.6 331.6 Z', jw[2], { sw: SW2 }));
  o.push(R(53, 343.6, 24, 4.4, jw[0], { sw: SW2 }), R(54.5, 339.2, 21, 4.4, jw[3], { sw: SW2 }), L(55, 341.4, 75, 341.4, { stroke: B, sw: 0.8 }));
  o.push(C(65, 334.6, 3.6, '#F3E6CF', { sw: SW2 }), R(62, 337.6, 6, 1.8, B, { sw: 0.7 }));
  o.push(officeBookcase_books(22.5, 369, [[4, 16, jw[5]], [5, 17, jw[0]], [4, 15, jw[2]], [5, 17, jw[4]], [4, 16, jw[3]], [5, 17, jw[1]], [4, 15, jw[0]], [5, 16, jw[5]], [4, 17, jw[2]], [5, 15, jw[3]], [4, 16, jw[4]]], true));
  o.push(L(20, 329.6, 80, 329.6, { stroke: B, sw: 0.9 }));
  // lower cabinet: brass speaker grille + carved panel
  o.push(R(21, 372, 28, 16.5, wal, { sw: SW2, rx: 1 }), R(51, 372, 28, 16.5, wal, { sw: SW2, rx: 1 }));
  o.push(R(23.6, 374.4, 22.8, 11.8, '#E5C47E', { sw: SW2, rx: 1.5 }));
  for (let gx = 26; gx < 46; gx += 2.6) o.push(L(gx, 374.8, gx, 385.8, { stroke: deep('#E5C47E', 0.3), sw: 0.6 }));
  o.push(E(65, 380.2, 9, 4.8, lift(wal, 0.1), { sw: SW2 }), hiLn('M59 378.6 Q65 375.8 71 378.6', 0.9, 0.45));
  o.push(C(50, 380, 1.3, B, { sw: 0.8 }));
  // amp on top-left
  const tubes = [26, 32.5, 39];
  o.push(R(20, 287.6, 29, 6.6, '#6B4A3A', { sw: SW, rx: 1 }));
  o.push(R(20, 285.2, 29, 2.6, '#D9B26A', { sw: SW2, rx: 0.8 }));
  o.push(R(43, 280.4, 5, 5, '#5E5450', { sw: SW2, rx: 0.6 }));
  o.push(C(40.6, 291, 1.2, B, { sw: 0.7 }), C(44.6, 291, 1.2, B, { sw: 0.7 }));
  const tubeOn = tubes.map((tx) => C(tx, 280.6, 6.2, '#FFD27A', { ns: true, op: 0.3, cls: 'fgx-glow' })).join('') + tubes.map((tx) => R(tx - 2.4, 275.4, 4.8, 10, '#FFC768', { rx: 2.4, sw: SW2 }) + L(tx, 284, tx, 278.6, { stroke: '#F0874E', sw: 1 }) + hiLn(`M${tx - 1.2} 277.6 L${tx - 1.2} 282`, 0.8, 0.8)).join('');
  const tubeOff = tubes.map((tx) => R(tx - 2.4, 275.4, 4.8, 10, '#E1E6E0', { rx: 2.4, sw: SW2 }) + L(tx, 284, tx, 278.6, { stroke: '#9C8A7C', sw: 0.9 }) + hiLn(`M${tx - 1.2} 277.6 L${tx - 1.2} 282`, 0.8, 0.8)).join('');
  o.push(
    fxPart(
      'lampOn',
      [
        whenOpen(tubeOn + R(24, 289.2, 9, 3.6, '#FFE08A', { sw: 0.8 })),
        whenClosed(tubeOff + R(24, 289.2, 9, 3.6, '#E6DCCB', { sw: 0.8 })),
        L(28.5, 292.2, 30.4, 290, { sw: 0.6 }),
      ].join(''),
      on
    )
  );
  if (hits) o.push(hitFx(17, 270, 34, 26, 'office', 'lampOn', 'Toggle Tube Amp', 'woodClick', 'sparkles', on));
  return o.join('');
}

function fg_office_bookcase(t, ctx = {}) {
  const on = ctx.lampOn !== false;
  const hits = showFxHits(ctx);
  return [officeBookcase_t0, officeBookcase_t1, officeBookcase_t2, officeBookcase_t3][t](on, hits);
}
function fgBounds_office_bookcase(t) {
  return [[12, 296, 76, 101], [12, 295, 76, 102], [12, 296, 76, 101], [8, 272, 84, 125]][t];
}

// ---------------------------------------------------------------------------
// office_nook  (office rect 182,328,142,56 ; depthY 384 ; seats 216/288 @360)
// ---------------------------------------------------------------------------
function officeNook_board(x, y, light, dark, edge) {
  const o = [R(x, y, 16, 2.6, light, { sw: 0.9 })];
  for (let c = 0; c < 8; c += 1) for (let r = 0; r < 2; r += 1) if ((c + r) % 2) o.push(R(x + c * 2, y + r * 1.3, 2, 1.3, dark, { ns: true }));
  o.push(R(x, y + 2.6, 16, 1.5, edge, { sw: 0.9 }));
  o.push(P(`M${x + 2.6} ${y + 1} L${x + 5.4} ${y + 1} L${x + 4.7} ${y - 1.8} L${x + 3.3} ${y - 1.8} Z`, '#FFF3DF', { sw: 0.8 }), C(x + 4, y - 2.8, 1.2, '#FFF3DF', { sw: 0.8 }));
  o.push(P(`M${x + 10.4} ${y + 1.6} L${x + 13.6} ${y + 1.6} L${x + 12.8} ${y - 3} L${x + 11.2} ${y - 3} Z`, '#7A5A48', { sw: 0.8 }), L(x + 12, y - 3.4, x + 12, y - 6, { sw: 0.9 }), L(x + 11, y - 5, x + 13, y - 5, { sw: 0.9 }));
  return o.join('');
}

function officeNook_stool(t) {
  const o = [shadowE(311, 382, 16, 2.4)];
  if (t === 0) {
    const pine = '#E9C48E';
    o.push(P('M301 359 L304.4 359 L302.4 382 L299 382 Z', shade(pine, 0.08), { sw: SW2 }), P('M317.6 359 L321 359 L323 382 L319.6 382 Z', shade(pine, 0.08), { sw: SW2 }));
    o.push(R(302, 371, 18, 2.4, pine, { sw: SW2 }));
    o.push(box(299, 353, 24, 3, 3.5, { top: lift(pine, 0.3), front: pine }, { rx: 1, sw: SW2 }));
    o.push(officeNook_board(303, 352, '#FFF3DF', '#B08060', '#A8784F'));
  } else if (t === 1) {
    const birch = '#F1DDB8';
    o.push(L(300, 359, 298.6, 382, { sw: 3.4 }), L(300, 359, 298.6, 382, { stroke: birch, sw: 1.8 }));
    o.push(L(322, 359, 323.4, 382, { sw: 3.4 }), L(322, 359, 323.4, 382, { stroke: birch, sw: 1.8 }));
    o.push(L(311, 359, 311, 380, { sw: 3.4 }), L(311, 359, 311, 380, { stroke: shade(birch, 0.1), sw: 1.8 }));
    o.push(box(296, 352, 30, 3.5, 4, { top: lift(birch, 0.3), front: birch }, { rx: 1.5, sw: SW2 }));
    o.push(R(296, 350.4, 30, 2, shade(birch, 0.06), { sw: 0.9, rx: 1 }));
    o.push(officeNook_board(299, 351, '#FFF3DF', '#C29572', '#B58660'));
    o.push(P('M323 346.5 Q326.4 346.5 326.4 348.8 Q326.4 351 323 351', 'none', { sw: 1.1 }));
    o.push(R(317, 345, 6.2, 7, '#9ECBEA', { rx: 1.2, sw: SW2 }), R(317.6, 349.6, 5, 1.6, shade('#9ECBEA', 0.15), { ns: true }));
    o.push(steamWisp(320, 343.5, 8));
  } else if (t === 2) {
    const B = '#D9B060';
    o.push(P('M302 358 L300 382 M306 358 L304 382', 'none', { sw: 2.6 }), P('M302 358 L300 382 M306 358 L304 382', 'none', { stroke: B, sw: 1.2 }));
    o.push(P('M316 358 L318 382 M320 358 L322 382', 'none', { sw: 2.6 }), P('M316 358 L318 382 M320 358 L322 382', 'none', { stroke: B, sw: 1.2 }));
    o.push(box(298, 352, 26, 3, 3.2, { top: '#D6E6CA', front: '#B3CFA5' }, { rx: 1.5, sw: SW2 }));
    o.push(officeNook_board(303, 351.2, '#FFF3DF', '#8FAF86', '#A88A60'));
  } else {
    const wal = '#8C5B3E';
    const B = '#E1B95E';
    o.push(P('M301 359 C298 366 304 372 299.6 382', 'none', { sw: 3.6 }), P('M301 359 C298 366 304 372 299.6 382', 'none', { stroke: wal, sw: 2 }));
    o.push(P('M321 359 C324 366 318 372 322.4 382', 'none', { sw: 3.6 }), P('M321 359 C324 366 318 372 322.4 382', 'none', { stroke: wal, sw: 2 }));
    o.push(box(297, 351, 28, 3.5, 4.5, { top: '#B07A56', front: wal }, { rx: 1.5, sw: SW2 }));
    o.push(L(298, 358.4, 324, 358.4, { stroke: B, sw: 1 }));
    o.push(officeNook_board(303, 350.4, '#FFF3DF', '#8C5B3E', B));
  }
  return o.join('');
}

function officeNook_beanbag(cx, col, stripe) {
  const d = `M${cx - 24} 377 C${cx - 28} 362 ${cx - 21} 339 ${cx - 3} 335.5 C${cx + 15} 333 ${cx + 26} 352 ${cx + 24} 377 Q${cx} 383 ${cx - 24} 377 Z`;
  const o = [shadowE(cx, 379, 27, 3.6), P(d, col)];
  o.push(P(`M${cx + 9} 339 C${cx + 21} 349 ${cx + 24} 362 ${cx + 22} 377.4 Q${cx + 18} 379 ${cx + 14} 379.6 C${cx + 17} 364 ${cx + 15} 350 ${cx + 9} 339 Z`, shade(col, 0.12), { ns: true }));
  if (stripe) o.push(P(`M${cx - 25.6} 366 Q${cx} 371 ${cx + 24.6} 366 L${cx + 24.2} 371 Q${cx} 376 ${cx - 25} 371 Z`, stripe, { ns: true, op: 0.85 }));
  o.push(grain(`M${cx - 18} 355.5 Q${cx} 361 ${cx + 18} 355.5`, { so: 0.55 }));
  o.push(grain(`M${cx - 3} 336 C${cx - 6} 350 ${cx - 6} 364 ${cx - 2} 380`, { dash: '2 2' }));
  o.push(hiLn(`M${cx - 20} 360 C${cx - 21} 350 ${cx - 15} 341 ${cx - 6} 338.6`, 1.3, 0.7));
  o.push(R(cx + 11, 364, 5, 4, '#E98A7E', { sw: 0.8, rx: 0.8 }));
  o.push(P(d, 'none'));
  return o.join('');
}

function officeNook_boucle(x, y, w, h, col) {
  const o = [];
  let i = 0;
  for (let yy = y + 3; yy < y + h - 2; yy += 4.2) {
    for (let xx = x + 3 + (i % 2) * 2.2; xx < x + w - 2; xx += 4.6) o.push(C(xx, yy, 0.9, 'none', { stroke: col, sw: 0.7 }));
    i += 1;
  }
  return o.join('');
}

function officeNook_lounger(cx) {
  const wt = '#FBF6EE';
  const sh = '#E7DDCC';
  const birch = '#E9CFA4';
  const o = [shadowE(cx, 379.5, 26, 3)];
  o.push(R(cx - 19, 374, 3.4, 6.5, birch, { sw: SW2, rx: 1 }), R(cx + 15.6, 374, 3.4, 6.5, birch, { sw: SW2, rx: 1 }));
  o.push(R(cx - 19, 330, 38, 28, wt, { rx: 12 }), officeNook_boucle(cx - 19, 330, 38, 26, sh));
  o.push(hiLn(`M${cx - 12} 332.6 Q${cx} 331 ${cx + 12} 332.6`, 1.2, 0.8));
  o.push(R(cx - 21, 351, 42, 23.5, wt, { rx: 9 }), R(cx - 20, 366, 40, 7.5, sh, { ns: true, rx: 6 }), officeNook_boucle(cx - 21, 351, 42, 15, sh));
  o.push(R(cx - 21, 351, 42, 23.5, 'none', { rx: 9 }));
  [cx - 26, cx + 17].forEach((ax) => {
    o.push(R(ax, 343, 9, 31.5, wt, { rx: 4.5 }), R(ax + 1, 366, 7, 7.5, sh, { ns: true, rx: 3.5 }), officeNook_boucle(ax, 343, 9, 22, sh), R(ax, 343, 9, 31.5, 'none', { rx: 4.5 }));
  });
  return o.join('');
}

function officeNook_t0() {
  const o = [];
  o.push(E(310, 377, 74, 8.6, '#EBCB9F'));
  [['#F1B3A6', 64, 7.2], ['#B8D3A6', 52, 5.8], ['#FFF3DF', 40, 4.5], ['#F1B3A6', 28, 3.2]].forEach(([c, rx, ry]) => o.push(E(310, 377, rx, ry, 'none', { stroke: c, sw: 2, a: { 'stroke-dasharray': '3 1.6' } })));
  o.push(officeNook_beanbag(272, '#F6EBD6', null));
  o.push(officeNook_beanbag(346, '#EFDFC2', '#B8D3A6'));
  o.push(officeNook_stool(0));
  return o.join('');
}

function officeNook_t1() {
  const o = [];
  o.push(E(310, 378.6, 72, 6.6, '#F3E6CC'), E(310, 378.6, 64, 5.2, 'none', { stroke: '#E3CFA8', sw: 0.9, a: { 'stroke-dasharray': '2 2' } }));
  o.push(officeNook_lounger(272), officeNook_lounger(344));
  o.push(officeNook_stool(1));
  return o.join('');
}

function officeNook_t2() {
  const sage = '#A9C79C';
  const B = '#D9B060';
  const o = [shadowR(236, 376, 150, 8, 4)];
  // back cushions
  [[244, 45], [289, 46], [335, 45]].forEach(([bx, bw]) => {
    o.push(R(bx, 330, bw, 28, sage, { rx: 8 }));
    let ribs = '';
    for (let rx = bx + 4; rx < bx + bw - 3; rx += 3.2) ribs += `M${f1(rx)} 333 L${f1(rx)} 355 `;
    o.push(grain(ribs, { stroke: deep(sage, 0.3), so: 0.32 }));
    o.push(hiLn(`M${bx + 6} 332.6 L${bx + bw - 6} 332.6`, 1.1, 0.65));
  });
  // seat
  o.push(R(246, 363, 132, 17, shade(sage, 0.12), { rx: 4 }));
  o.push(R(250, 351.5, 124, 14, lift(sage, 0.12), { rx: 5 }));
  o.push(L(311, 352.5, 311, 364.5, { sw: SW2 }));
  o.push(hiLn('M255 354 L369 354', 1.1, 0.6));
  o.push(grain('M250 371 L374 371', { stroke: deep(sage, 0.3), so: 0.32 }));
  // arms
  [238, 372].forEach((ax) => {
    o.push(R(ax, 339, 14, 41, sage, { rx: 6 }), R(ax + 1, 370, 12, 9, shade(sage, 0.12), { ns: true, rx: 4 }), hiLn(`M${ax + 3} 342 L${ax + 11} 342`, 1.1, 0.65), R(ax, 339, 14, 41, 'none', { rx: 6 }));
  });
  // pillows at ends
  o.push(P('M248 352 C246 345 248 338 254 336 C259 340 262 346 261 353 Z', '#FFD98A', { sw: SW2 }));
  o.push(P('M374 352 C376 345 374 338 368 336 C363 340 360 346 361 353 Z', '#F6B8C8', { sw: SW2 }));
  // curved brass dome floor lamp
  o.push(E(382, 382, 8, 2.4, B, { sw: SW2 }));
  const pole = 'M382 381 L382 314 Q382 302 372 302 L369 303.4';
  o.push(P(pole, 'none', { sw: 3.8 }), P(pole, 'none', { stroke: B, sw: 1.9 }));
  o.push(P('M360 316 L376 316 L384 336 L352 336 Z', '#FFE7A0', { ns: true, op: 0.18, cls: 'fgx-glow' }));
  o.push(bulb(368, 316, 1.8, '#FFE08A', 'fgx-glow'));
  o.push(P('M358 316 Q358 304.6 368 304.6 Q378 304.6 378 316 Z', B, { sw: SW2 }), hiLn('M361.2 313 Q362 307.6 366 306.6', 1, 0.75));
  o.push(officeNook_stool(2));
  return o.join('');
}

function officeNook_t3() {
  const car = '#D69A62';
  const wal = '#8A5A3C';
  const o = [shadowR(238, 377, 146, 8, 4)];
  // camelback tufted back
  const back = 'M246 358 L246 337 C246 329 256 330 268 328 C290 322.5 330 322.5 352 328 C364 330 374 329 374 337 L374 358 Z';
  o.push(P(back, car));
  [[334, 258, 12], [344, 252, 12]].forEach(([by, x0, step], ri) => {
    for (let bx = x0 + (ri ? 0 : 6); bx < 370; bx += step) {
      o.push(C(bx, by, 0.9, deep(car, 0.35), { ns: true }));
      o.push(grain(`M${bx - 3} ${by - 3} L${bx} ${by} L${bx + 3} ${by - 3}`, { stroke: deep(car, 0.3), so: 0.4 }));
    }
  });
  o.push(hiLn('M256 331.6 C284 325.8 336 325.8 364 331.6', 1.2, 0.7));
  // rolled arms
  [246, 374].forEach((ax) => {
    o.push(E(ax, 349, 8, 11.6, car), C(ax, 349, 3.4, shade(car, 0.14), { sw: SW2 }), grain(`M${ax - 1.2} 349 a1.4 1.4 0 1 1 1.4 1.4`, { stroke: deep(car, 0.4), so: 0.6 }));
  });
  // knit bolsters
  [[252, 344], [348, 344]].forEach(([bx, by]) => {
    o.push(R(bx, by, 20, 11.5, '#F3E6CF', { rx: 5.6, sw: SW2 }));
    let ribs = '';
    for (let rx = bx + 3; rx < bx + 18; rx += 2.4) ribs += `M${f1(rx)} ${by + 1.2} L${f1(rx)} ${by + 10.4} `;
    o.push(grain(ribs, { so: 0.35 }), E(bx + (bx < 300 ? 2.4 : 17.6), by + 5.75, 1.8, 4.6, '#E6D3B4', { sw: 0.9 }));
  });
  // mattress + carved walnut frame
  o.push(R(248, 352, 124, 12.5, lift(car, 0.14), { rx: 5 }));
  o.push(hiLn('M254 354.4 L366 354.4', 1.1, 0.6));
  o.push(R(244, 364, 132, 10, wal, { rx: 2 }));
  o.push(grain('M250 369 Q256 366 262 369 Q268 372 274 369 M346 369 Q352 366 358 369 Q364 372 370 369', { stroke: lift(wal, 0.35), so: 0.7 }));
  [249, 308.5, 366].forEach((lx) => o.push(R(lx, 373.5, 5, 8.4, deep(wal, 0.1), { sw: SW2, rx: 2 })));
  // plaid throw over right front
  const th = 'M338 352 L366 352 L367 377 L337.5 377 Z';
  const id = fgUid('nookclip');
  o.push(P(th, '#B7CFA5', { sw: SW2 }));
  o.push(`<defs><clipPath id="${id}"><path d="${th}"/></clipPath></defs><g clip-path="url(#${id})">${[R(336, 356, 34, 2.6, '#F6B8C8', { ns: true, op: 0.8 }), R(336, 366, 34, 2.6, '#F6B8C8', { ns: true, op: 0.8 }), R(343, 350, 2.4, 30, '#FFF3DF', { ns: true, op: 0.7 }), R(356, 350, 2.4, 30, '#FFF3DF', { ns: true, op: 0.7 })].join('')}</g>`);
  o.push(P(th, 'none', { sw: SW2 }));
  o.push(grain('M340 377 L340 380 M343 377 L343 380 M346 377 L346 380 M349 377 L349 380 M352 377 L352 380 M355 377 L355 380 M358 377 L358 380 M361 377 L361 380 M364 377 L364 380', { stroke: INK, so: 0.6 }));
  // star lantern (floor, front-left)
  o.push(shadowE(257, 382.4, 8, 1.8));
  o.push(anim(257, 372, 'fgx-flicker', C(0, 0, 9, '#FFE08A', { ns: true, op: 0.28 })));
  o.push(R(251, 365, 12, 16.6, '#E8C26A', { sw: SW2, rx: 1.6 }));
  o.push(star5(257, 371.8, 3.6, '#FFF0B0', { sw: 0.8 }), C(253.6, 377.6, 0.9, '#FFF0B0', { sw: 0.5 }), C(260.4, 377.6, 0.9, '#FFF0B0', { sw: 0.5 }));
  o.push(P('M250 365.4 L257 359.4 L264 365.4 Z', '#D9A84E', { sw: SW2 }), C(257, 358, 1.4, 'none', { sw: 1 }));
  o.push(officeNook_stool(3));
  return o.join('');
}

function fg_office_nook(t, ctx = {}) {
  return `<g transform="translate(-56, 0)">${[officeNook_t0, officeNook_t1, officeNook_t2, officeNook_t3][t](ctx)}</g>`;
}
function fgBounds_office_nook(t) {
  return [[178, 332, 150, 54], [182, 328, 146, 57], [180, 300, 156, 86], [180, 320, 150, 66]][t];
}

// ---------------------------------------------------------------------------
// patio_swing  (garden rect 42,182,124,100 ; depthY 282 ; seats 80/132 @248)
// ---------------------------------------------------------------------------
function patioSwing_clip(d, inner) {
  const id = fgUid('swclip');
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
}
function patioSwing_rope(x, y1, y2, col, braid = true) {
  const o = [L(x, y1, x, y2, { sw: 3.6 }), L(x, y1, x, y2, { stroke: col, sw: 2 })];
  if (braid) for (let y = y1 + 2; y < y2 - 1; y += 3.2) o.push(L(x - 0.9, y, x + 0.9, y + 1.6, { stroke: deep(col, 0.35), sw: 0.7 }));
  return o.join('');
}
function patioSwing_chain(x, y1, y2, col) {
  const o = [];
  let i = 0;
  for (let y = y1 + 2.4; y < y2 - 1; y += 4) {
    if (i % 2 === 0) o.push(E(x, y, 1.6, 2.5, 'none', { sw: 1.9 }), E(x, y, 1.6, 2.5, 'none', { stroke: col, sw: 0.9 }));
    else o.push(R(x - 0.7, y - 2.4, 1.4, 4.8, col, { sw: 0.6 }));
    i += 1;
  }
  return o.join('');
}
function patioSwing_leg(ax, ay, bx, by, col, w = 5) {
  return P(`M${ax - w / 2} ${ay} L${ax + w / 2} ${ay} L${bx + w / 2} ${by} L${bx - w / 2} ${by} Z`, col, { sw: SW });
}
function patioSwing_gingham(x, y, w, h, base, stripe, rx, step = 3.2) {
  const inner = [];
  for (let sx = x + 1; sx < x + w; sx += step * 2) inner.push(R(sx, y, step, h, stripe, { ns: true, op: 0.38 }));
  for (let sy = y + 1; sy < y + h; sy += step * 2) inner.push(R(x, sy, w, step, stripe, { ns: true, op: 0.38 }));
  const d = `M${x + rx} ${y} L${x + w - rx} ${y} Q${x + w} ${y} ${x + w} ${y + rx} L${x + w} ${y + h - rx} Q${x + w} ${y + h} ${x + w - rx} ${y + h} L${x + rx} ${y + h} Q${x} ${y + h} ${x} ${y + h - rx} L${x} ${y + rx} Q${x} ${y} ${x + rx} ${y} Z`;
  return P(d, base, { ns: true }) + patioSwing_clip(d, inner.join('')) + P(d, 'none', { sw: SW2 });
}

function patioSwing_t0() {
  const pine = '#EDCB94';
  const rope = '#DCC08C';
  const o = [shadowE(106, 282, 70, 4.2), shadowE(106, 271, 46, 2.6)];
  o.push(patioSwing_leg(54, 184, 64, 282, shade(pine, 0.12)), patioSwing_leg(158, 184, 148, 282, shade(pine, 0.12)));
  o.push(patioSwing_leg(52, 184, 42, 282, pine), patioSwing_leg(160, 184, 170, 282, pine));
  o.push(R(44.4, 250, 17.6, 3.6, pine, { sw: SW2 }), R(150, 250, 17.6, 3.6, pine, { sw: SW2 }));
  o.push(grain('M46 220 L44 250 M166 220 L168 250'));
  o.push(box(42, 179.5, 128, 3, 5.5, { top: lift(pine, 0.3), front: pine }, { rx: 1.5 }));
  o.push(grain('M50 185.6 L162 185.6'));
  // bench back
  o.push(R(60, 216, 4, 28, shade(pine, 0.08), { sw: SW2 }), R(148, 216, 4, 28, shade(pine, 0.08), { sw: SW2 }));
  o.push(R(57, 218, 98, 5.4, pine, { sw: SW2, rx: 1 }), R(57, 227, 98, 5.4, pine, { sw: SW2, rx: 1 }));
  o.push(grain('M62 220.6 L150 220.6 M66 229.8 L144 229.8'));
  // ropes
  o.push(patioSwing_rope(62, 186, 243, rope), patioSwing_rope(150, 186, 243, rope));
  // seat
  o.push(box(55, 240, 102, 5, 6.5, { top: lift(pine, 0.28), front: pine }, { rx: 1.5 }));
  o.push(grain('M60 249 L152 249'));
  o.push(patioSwing_rope(62, 252, 258, rope, false), patioSwing_rope(150, 252, 258, rope, false));
  o.push(C(62, 259, 2.2, rope, { sw: SW2 }), C(150, 259, 2.2, rope, { sw: SW2 }));
  return o.join('');
}

function patioSwing_t1() {
  const ww = '#F1EADF';
  const rope = '#F6EEDF';
  const o = [shadowE(106, 282, 70, 4.2), shadowE(106, 271, 48, 2.6)];
  o.push(R(46, 186, 6, 94, ww), R(160, 186, 6, 94, ww));
  o.push(grain('M48.4 192 L48.4 276 M162.4 192 L162.4 276', { stroke: '#B8A894' }));
  o.push(R(40, 278, 18, 4.4, shade(ww, 0.1), { sw: SW2, rx: 1.5 }), R(154, 278, 18, 4.4, shade(ww, 0.1), { sw: SW2, rx: 1.5 }));
  o.push(P('M52 206 L52 200 L64 186.5 L71 186.5 Z', shade(ww, 0.06), { sw: SW2 }), P('M160 206 L160 200 L148 186.5 L141 186.5 Z', shade(ww, 0.06), { sw: SW2 }));
  o.push(box(38, 178, 136, 3, 6, { top: HI, front: ww }, { rx: 2 }));
  o.push(grain('M46 184.6 L166 184.6', { stroke: '#B8A894' }));
  // spindle bench back
  o.push(R(58, 212, 96, 5, ww, { sw: SW2, rx: 2 }));
  for (let sx = 61; sx < 152; sx += 9) o.push(R(sx, 217, 3, 23, shade(ww, 0.06), { sw: SW2 }));
  // back cushion gingham
  o.push(patioSwing_gingham(64, 219, 84, 18, '#FFE6D8', '#F7A98C', 5));
  // ropes
  o.push(patioSwing_rope(59.5, 184, 242, rope, false), patioSwing_rope(152.5, 184, 242, rope, false));
  o.push(grain('M58.5 190 L60.5 192 M58.5 200 L60.5 202 M58.5 210 L60.5 212 M58.5 220 L60.5 222 M58.5 230 L60.5 232 M151.5 190 L153.5 192 M151.5 200 L153.5 202 M151.5 210 L153.5 212 M151.5 220 L153.5 222 M151.5 230 L153.5 232', { stroke: '#B8A894', so: 0.7 }));
  // seat
  o.push(box(55, 240, 102, 4, 7, { top: HI, front: ww }, { rx: 1.5 }));
  o.push(patioSwing_gingham(58, 235.5, 96, 8, '#FFE6D8', '#F7A98C', 3.5));
  o.push(C(59.5, 254, 2.6, rope, { sw: SW2 }), C(152.5, 254, 2.6, rope, { sw: SW2 }));
  // knit throw draped over back right
  const throwD = 'M127 209 Q138 207 151 209.6 L152.6 236 L155.8 256 Q143 258.6 131 256.4 L128.6 240 Z';
  o.push(P(throwD, '#F7D98A'));
  o.push(grain('M131 212 L132 254 M135 211.4 L136 255 M139 211 L140 255.6 M143 211 L144 256 M147 211.4 L148.6 255.6', { stroke: deep('#F7D98A', 0.35), so: 0.4, dash: '1.6 1.2' }));
  o.push(R(128, 243.6, 27, 2.4, '#FFF3DF', { ns: true, op: 0.7 }));
  o.push(P(throwD, 'none'));
  o.push(grain('M133 256.8 L132.6 260 M138 257.4 L137.8 260.6 M143 257.6 L143 260.8 M148 257.4 L148.2 260.6 M153 256.6 L153.6 259.8', { stroke: INK, so: 0.6 }));
  return o.join('');
}

function patioSwing_t2() {
  const iron = '#7E655A';
  const rat = '#E2B26C';
  const o = [shadowE(106, 282, 70, 4.2), shadowE(106, 274, 44, 2.8)];
  o.push(R(44, 186, 5, 94, iron), R(163, 186, 5, 94, iron));
  o.push(P('M36 282 Q38 276 46.5 274 Q55 276 57 282 Z', iron, { sw: SW2 }), P('M155 282 Q157 276 165.5 274 Q174 276 176 282 Z', iron, { sw: SW2 }));
  o.push(P('M40 191 Q106 171 172 191 L172 197 Q106 177 40 197 Z', iron));
  o.push(hiLn('M50 190 Q106 175 162 190', 1, 0.45));
  // single centre chain
  o.push(patioSwing_chain(106, 180, 206, '#B08A5E'));
  // basket hood + interior
  const hood = 'M54 252 C51 226 60 208 106 205 C152 208 161 226 158 252 Z';
  o.push(P(hood, rat));
  o.push(patioSwing_clip(hood, grain('M40 260 L100 200 M50 262 L112 200 M60 264 L124 200 M72 264 L136 200 M84 264 L148 200 M96 264 L160 200 M108 264 L170 202 M120 264 L176 208 M132 264 L176 220 M144 264 L176 232 M60 200 L124 264 M48 202 L110 264 M44 214 L96 264 M44 226 L84 264 M72 200 L136 264 M84 200 L148 264 M96 200 L160 264 M108 200 L170 262 M120 200 L172 252 M132 200 L172 240', { so: 0.42 })));
  o.push(P(hood, 'none'));
  const inner = 'M62 250 C61 230 70 216.5 106 214 C142 216.5 151 230 150 250 Z';
  o.push(P(inner, deep(rat, 0.32), { sw: SW2 }));
  o.push(R(64, 233, 84, 12, '#FBEFE2', { rx: 5, sw: SW2 }), R(66, 240, 80, 4, '#EFDCCB', { ns: true, rx: 2 }));
  o.push(P('M68 236 C66 229 69 223 76 221 C80 226 81 231 79 238 Z', '#F6B8C8', { sw: SW2 }));
  o.push(P('M144 236 C146 229 143 223 136 221 C132 226 131 231 133 238 Z', '#A9CF9A', { sw: SW2 }));
  // bowl front
  const bowl = 'M52 244 L160 244 C160 260 140 269 106 269 C72 269 52 260 52 244 Z';
  o.push(P(bowl, rat));
  o.push(patioSwing_clip(bowl, grain('M52 254 L74 244 M52 266 L96 244 M64 270 L118 244 M86 270 L140 244 M108 270 L160 245 M130 270 L160 256 M52 246 L86 270 M60 244 L108 270 M82 244 L130 270 M104 244 L152 270 M126 244 L160 262 M148 244 L160 250', { so: 0.42 }) + R(50, 258, 112, 12, shade(rat, 0.14), { ns: true, op: 0.8 })));
  o.push(P(bowl, 'none'));
  o.push(R(49, 241, 114, 7, lift(rat, 0.15), { rx: 3.5 }), grain('M54 244.5 L158 244.5', { dash: '2.4 1.6' }), hiLn('M56 242.6 L156 242.6', 1, 0.7));
  // side hook + amber coach lantern
  o.push(L(168, 204, 177, 204, { sw: 2.8 }), L(168, 204, 177, 204, { stroke: iron, sw: 1.4 }), P('M177 204 L177 207', 'none', { sw: 1.2 }));
  const lantern = [
    C(0, 13, 9, '#FFD27A', { ns: true, op: 0.26, cls: 'fgx-flicker' }),
    C(0, 3.4, 1.4, 'none', { sw: 1 }),
    P('M-5 8.6 L0 4.6 L5 8.6 Z', '#3F5A52', { sw: SW2 }),
    R(-4.2, 8.6, 8.4, 11, '#FFE6A0', { sw: SW2 }),
    R(-2.6, 10.4, 5.2, 7.4, '#FFC768', { ns: true, cls: 'fgx-flicker' }),
    L(0, 8.8, 0, 19.4, { sw: 0.8 }),
    R(-5, 19.6, 10, 2.6, '#3F5A52', { sw: SW2, rx: 0.8 }),
  ].join('');
  o.push(anim(177, 204, 'fgx-sway', lantern));
  return o.join('');
}

function patioSwing_rose(x, y, s = 1) {
  return C(x, y, 2.7 * s, '#F7B6C2', { sw: 0.9 }) + grain(`M${x - 1} ${y} a1 1 0 1 1 1 1`, { stroke: '#C9707F', so: 0.8, sw: 0.7 });
}

function patioSwing_t3() {
  const fr = '#FBF1E4';
  const rose = '#F4A9B8';
  const leaf = '#8DBA86';
  const o = [shadowE(106, 282, 72, 4.2), shadowE(106, 268, 50, 2.8)];
  o.push(R(44, 176, 6, 104, fr), R(162, 176, 6, 104, fr));
  o.push(R(40, 277, 14, 5, shade(fr, 0.1), { sw: SW2, rx: 1.5 }), R(158, 277, 14, 5, shade(fr, 0.1), { sw: SW2, rx: 1.5 }));
  // climbing roses
  o.push(P('M49 280 C40 266 54 254 46 240 C40 228 54 216 46 202 C42 194 50 186 47 180', 'none', { stroke: leaf, sw: 1.4 }));
  o.push(P('M163 280 C172 266 158 254 166 240 C172 228 158 216 166 202 C170 194 162 186 165 180', 'none', { stroke: leaf, sw: 1.4 }));
  [[44, 268], [52, 254], [44, 238], [51, 222], [44, 206], [49, 190]].forEach(([lx, ly]) => o.push(E(lx + 1.5, ly + 4, 2.2, 1.2, leaf, { sw: 0.7 })));
  [[168, 268], [160, 254], [168, 238], [161, 222], [168, 206], [163, 190]].forEach(([lx, ly]) => o.push(E(lx - 1.5, ly + 4, 2.2, 1.2, leaf, { sw: 0.7 })));
  [[45, 262], [51, 247], [45, 231], [51, 214], [46, 196], [168, 262], [161, 246], [167, 230], [161, 213], [166, 195]].forEach(([rx, ry]) => o.push(patioSwing_rose(rx, ry)));
  // chains
  o.push(patioSwing_chain(60, 186, 238, '#E6B39A'), patioSwing_chain(152, 186, 238, '#E6B39A'));
  // scalloped upholstered back
  const back = 'M58 242 L58 214 Q58 208 66 208 Q74 203 82 208 Q94 200 106 205 Q118 200 130 208 Q138 203 146 208 Q154 208 154 214 L154 242 Z';
  o.push(P(back, '#F6C2CC'));
  o.push(patioSwing_clip(back, [62, 74, 86, 98, 110, 122, 134, 146].map((sx) => R(sx, 200, 4, 44, '#FFF3EE', { ns: true, op: 0.7 })).join('')));
  o.push(P(back, 'none'));
  o.push(C(70, 222, 0.9, deep('#F6C2CC', 0.3), { ns: true }), C(106, 220, 0.9, deep('#F6C2CC', 0.3), { ns: true }), C(142, 222, 0.9, deep('#F6C2CC', 0.3), { ns: true }));
  // end pillows
  o.push(C(64, 232, 6.4, '#FFF3EE', { sw: SW2 }), C(64, 232, 2.2, rose, { sw: 0.8 }));
  o.push(C(148, 232, 6.4, '#FFF3EE', { sw: SW2 }), C(148, 232, 2.2, rose, { sw: 0.8 }));
  // mattress + frame + scallop skirt
  o.push(R(56, 236, 100, 10.5, '#FFF6EE', { rx: 4.5 }), hiLn('M61 238.4 L151 238.4', 1.1, 0.8));
  o.push(R(53, 246, 106, 7, fr, { rx: 2 }));
  let sk = 'M55 253';
  for (let sx = 55; sx < 157; sx += 8.5) sk += ` Q${f1(sx + 4.25)} 260 ${f1(sx + 8.5)} 253`;
  o.push(P(`${sk} Z`, rose, { sw: SW2 }));
  // canopy roof + scalloped striped valance
  const roof = 'M34 178 Q106 146 178 178 Z';
  o.push(P(roof, '#FFF3EE'));
  o.push(patioSwing_clip(roof, [40, 56, 72, 88, 104, 120, 136, 152, 168].map((sx) => P(`M${sx} 180 L${106 + (sx - 106) * 0.25} 150 L${106 + (sx + 8 - 106) * 0.25} 150 L${sx + 8} 180 Z`, rose, { ns: true, op: 0.85 })).join('')));
  o.push(P(roof, 'none'));
  let val = 'M34 177 L178 177 L178 184';
  for (let vx = 178; vx > 34; vx -= 12) val += ` Q${vx - 6} 192 ${vx - 12} 184`;
  val += ' Z';
  o.push(P(val, '#FFF3EE'));
  o.push(patioSwing_clip(val, [34, 46, 58, 70, 82, 94, 106, 118, 130, 142, 154, 166].map((vx) => R(vx, 176, 6, 18, rose, { ns: true, op: 0.85 })).join('')));
  o.push(P(val, 'none'), hiLn('M38 179.2 L174 179.2', 1, 0.7));
  o.push(C(106, 156, 2.6, '#E6B39A', { sw: SW2 }), heart(106, 152.4, 0.55, rose, { sw: 0.8 }));
  // firefly jars swaying at eaves
  const jar = (seed) =>
    [
      L(0, 0, 0, 5, { sw: 0.9 }),
      R(-3.6, 5, 7.2, 2, '#E6B39A', { sw: 0.8, rx: 0.6 }),
      R(-4, 7, 8, 10, '#E8F1E6', { sw: SW2, rx: 2.4, op: 0.85 }),
      g(C(-1.4, 11, 0.9, '#FFE27A', { sw: 0.5 }) + C(1.6, 14, 0.9, '#FFE27A', { sw: 0.5 }), seed ? 'fgx-twinkle-b' : 'fgx-twinkle'),
      hiLn('M-2.4 9 L-2.4 14.6', 0.8, 0.8),
    ].join('');
  o.push(anim(37, 179, 'fgx-sway', jar(0)), anim(175, 179, 'fgx-sway', jar(1)));
  return o.join('');
}

function fg_patio_swing(t, ctx = {}) {
  return [patioSwing_t0, patioSwing_t1, patioSwing_t2, patioSwing_t3][t](ctx);
}
function fgBounds_patio_swing(t) {
  return [[38, 178, 134, 108], [36, 176, 140, 110], [34, 176, 152, 110], [30, 148, 152, 138]][t];
}

// ---------------------------------------------------------------------------
// patio_picnic  (garden rect 74,348,160,62 ; depthY 410 ; seats 104/206 @380)
// ---------------------------------------------------------------------------
function patioPicnic_clip(d, inner) {
  const id = fgUid('pcclip');
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`;
}

function patioPicnic_basket(cx, by, open, t) {
  const w = 26;
  const h = 14;
  const x0 = cx - w / 2;
  const top = by - h;
  const wick = ['#E2B573', '#D9A862', '#E6BC7E', '#EAC58C'][t];
  const lid = lift(wick, 0.12);
  const opened = whenOpen(
    [
      R(x0 + 1, top - 15, w - 2, 16, lid, { rx: 2, sw: SW2 }),
      grain(`M${x0 + 3} ${top - 10} L${x0 + w - 3} ${top - 10} M${x0 + 3} ${top - 5} L${x0 + w - 3} ${top - 5}`),
      R(x0 + 2.4, top - 13.6, w - 4.8, 3, '#F6B8C8', { ns: true, op: 0.7 }),
      R(cx + 4.4, top - 11, 6, 13, '#9CC8D8', { rx: 2, sw: SW2 }),
      R(cx + 3.9, top - 13.4, 7, 3, '#E98A7E', { rx: 1, sw: 0.9 }),
      P(`M${x0 + 2.6} ${top + 1} L${x0 + 8.6} ${top - 7.6} L${x0 + 14} ${top + 1} Z`, '#FFF3DF', { sw: SW2 }),
      L(x0 + 4.6, top - 2, x0 + 12.4, top - 2, { stroke: '#E98A7E', sw: 1.1 }),
      P(`M${x0 + 8} ${top - 3.4} L${x0 + 9.4} ${top - 0.6} M${x0 + 9.4} ${top - 3.4} L${x0 + 8} ${top - 0.6}`, 'none', { stroke: '#E98A7E', sw: 0.8 }),
      heart(cx + 1.6, top - 0.4, 0.42, '#E8697E', { sw: 0.7 }),
      heart(cx - 1.6, top + 0.6, 0.38, '#E8697E', { sw: 0.7 }),
    ].join(''),
    'fx-pop'
  );
  const body = [
    shadowE(cx, by, 16, 2),
    R(x0, top, w, h, wick, { rx: 3 }),
    R(x0 + 1, by - 4.4, w - 2, 3.6, shade(wick, 0.14), { ns: true, rx: 1.6 }),
    grain(`M${x0 + 2} ${top + 4.6} L${x0 + w - 2} ${top + 4.6} M${x0 + 2} ${top + 9} L${x0 + w - 2} ${top + 9}`),
    grain(`M${x0 + 6} ${top + 1} L${x0 + 6} ${by - 1} M${x0 + 11} ${top + 1} L${x0 + 11} ${by - 1} M${x0 + 16} ${top + 1} L${x0 + 16} ${by - 1} M${x0 + 21} ${top + 1} L${x0 + 21} ${by - 1}`, { dash: '1.8 2.2' }),
    R(cx - 2.4, top + 3, 4.8, 4, '#E98A7E', { sw: 0.9, rx: 0.8 }),
    hiLn(`M${x0 + 3} ${top + 1.4} L${x0 + w - 3} ${top + 1.4}`, 1, 0.7),
  ].join('');
  const closed = whenClosed(
    [
      P(`M${x0 + 6} ${top - 2} Q${cx} ${top - 13} ${x0 + w - 6} ${top - 2}`, 'none', { sw: 3 }),
      P(`M${x0 + 6} ${top - 2} Q${cx} ${top - 13} ${x0 + w - 6} ${top - 2}`, 'none', { stroke: deep(wick, 0.2), sw: 1.4 }),
      P(`M${x0 - 1} ${top + 1} Q${x0 - 1} ${top - 4.6} ${cx} ${top - 4.6} Q${x0 + w + 1} ${top - 4.6} ${x0 + w + 1} ${top + 1} Z`, lid, { sw: SW2 }),
      grain(`M${x0 + 3} ${top - 1.6} L${x0 + w - 3} ${top - 1.6}`),
      P(`M${x0 + 3} ${top + 1} L${x0 + 7} ${top + 4.6} L${x0 + 10} ${top + 1} Z`, '#F6B8C8', { sw: 0.9 }),
    ].join('')
  );
  return fxPart('basketOpen', opened + body + closed, open);
}

function patioPicnic_hit(cx, by, open) {
  return hitFx(cx - 16, by - 34, 32, 38, 'garden', 'basketOpen', 'Open Picnic Basket', 'woodClick', 'sparkles', open);
}

function patioPicnic_t0(open, hits) {
  const o = [];
  const cloth = 'M88 364 L224 364 L234 404 L78 404 Z';
  o.push(shadowR(78, 400, 158, 7, 3));
  o.push(P(cloth, '#FFF3DF', { ns: true }));
  const st = [];
  for (let i = 0; i < 9; i += 1) {
    const a = 88 + i * 16;
    const b = 78 + i * 16 * (156 / 136);
    st.push(P(`M${f1(a)} 364 L${f1(a + 8)} 364 L${f1(b + 9.2)} 404 L${f1(b)} 404 Z`, '#E98A7E', { ns: true, op: 0.36 }));
  }
  for (let y = 366; y < 404; y += 9) st.push(R(70, y, 172, 4.5, '#E98A7E', { ns: true, op: 0.36 }));
  o.push(patioPicnic_clip(cloth, st.join('')));
  o.push(P(cloth, 'none'), hiLn('M91 366.2 L221 366.2', 1, 0.7));
  // cookie plate
  o.push(E(131, 389, 8, 2.4, '#FFFFFF', { sw: SW2 }), C(128.6, 386.8, 2.4, '#E9B877', { sw: 0.9 }), C(133.6, 387.4, 2.4, '#D9A060', { sw: 0.9 }));
  // jam jar
  o.push(shadowE(183, 390, 6, 1.4));
  o.push(R(178.5, 379, 10, 11, '#F7A0AA', { rx: 2, sw: SW2 }), R(179.4, 382.4, 8.2, 4.4, '#FFF3DF', { sw: 0.7 }), heart(183.5, 385.2, 0.34, '#E8697E', { sw: 0.5 }));
  o.push(P('M177.4 379.6 Q183.5 374.8 189.6 379.6 Z', '#FFF3DF', { sw: SW2 }), C(181, 378.4, 0.6, '#E98A7E', { ns: true }), C(185.6, 378.2, 0.6, '#E98A7E', { ns: true }));
  o.push(patioPicnic_basket(157, 386, open, 0));
  if (hits) o.push(patioPicnic_hit(157, 386, open));
  return o.join('');
}

function patioPicnic_pouf(cx) {
  const straw = '#EED79A';
  return [
    shadowE(cx, 398, 20, 2.6),
    R(cx - 17, 380, 34, 18, straw, { rx: 7 }),
    R(cx - 16, 391, 32, 6, shade(straw, 0.14), { ns: true, rx: 4 }),
    grain(`M${cx - 16} 385 L${cx + 16} 385 M${cx - 16.6} 389.4 L${cx + 16.6} 389.4 M${cx - 16} 393.8 L${cx + 16} 393.8`, { dash: '2.6 1.4' }),
    R(cx - 17, 380, 34, 18, 'none', { rx: 7 }),
    E(cx, 380.6, 16, 4, lift(straw, 0.25), { sw: SW2 }),
    E(cx, 380.6, 8, 1.8, 'none', { stroke: shade(straw, 0.25), sw: 0.8 }),
  ].join('');
}
function patioPicnic_tart(cx, cy) {
  return [
    E(cx, cy + 3, 6.4, 1.8, '#FFFFFF', { sw: 0.9 }),
    R(cx - 4.4, cy - 1, 8.8, 4, '#E9B877', { rx: 1.6, sw: 0.9 }),
    C(cx - 2, cy - 1.4, 1.2, '#D9667A', { sw: 0.5 }),
    C(cx + 0.6, cy - 1.8, 1.2, '#7E8FC9', { sw: 0.5 }),
    C(cx + 2.6, cy - 1, 1.1, '#D9667A', { sw: 0.5 }),
  ].join('');
}

function patioPicnic_t1(open, hits) {
  const oak = '#E2AE72';
  const o = [];
  o.push(E(156, 395, 80, 10.4, '#E9D6AA'), E(156, 395, 70, 8, 'none', { stroke: '#D4BB86', sw: 1, a: { 'stroke-dasharray': '3 2' } }));
  o.push(patioPicnic_pouf(104), patioPicnic_pouf(206));
  o.push(shadowE(156, 388, 30, 2.6));
  o.push(R(128, 373, 4.4, 15, shade(oak, 0.1), { sw: SW2, rx: 1 }), R(180, 373, 4.4, 15, shade(oak, 0.1), { sw: SW2, rx: 1 }), R(154, 375, 4, 12, deep(oak, 0.15), { sw: SW2, rx: 1 }));
  o.push(E(156, 374, 34, 7.2, shade(oak, 0.12)));
  o.push(E(156, 370.6, 34, 7.2, lift(oak, 0.18)));
  o.push(grain('M128 369 Q156 365 184 369 M132 373 Q156 370 180 373'));
  o.push(hiLn('M132 366 Q156 362.4 180 366', 1, 0.6));
  o.push(patioPicnic_tart(132, 369.4), patioPicnic_tart(181, 369.4));
  o.push(patioPicnic_basket(157, 373.5, open, 1));
  if (hits) o.push(patioPicnic_hit(157, 373.5, open));
  return o.join('');
}

function patioPicnic_bistroChair(cx) {
  const mint = '#9DC7B4';
  const back = `M${cx - 14} 380 L${cx - 14} 351 C${cx - 14} 338 ${cx + 14} 338 ${cx + 14} 351 L${cx + 14} 380`;
  return [
    shadowE(cx, 404, 17, 2.2),
    P(`M${cx - 11} 383 L${cx - 14} 404 M${cx + 11} 383 L${cx + 14} 404 M${cx - 5} 384 L${cx - 6} 403 M${cx + 5} 384 L${cx + 6} 403`, 'none', { sw: 3.2 }),
    P(`M${cx - 11} 383 L${cx - 14} 404 M${cx + 11} 383 L${cx + 14} 404 M${cx - 5} 384 L${cx - 6} 403 M${cx + 5} 384 L${cx + 6} 403`, 'none', { stroke: mint, sw: 1.6 }),
    P(back, 'none', { sw: 3.4 }),
    P(back, 'none', { stroke: mint, sw: 1.8 }),
    E(cx, 395, 11, 1.8, 'none', { stroke: mint, sw: 1.2 }),
    E(cx, 382.4, 16, 4, shade(mint, 0.1), { sw: SW2 }),
    E(cx, 380.8, 16, 4, mint, { sw: SW2 }),
    hiLn(`M${cx - 10} 379.6 Q${cx} 377.8 ${cx + 10} 379.6`, 1, 0.7),
  ].join('');
}

function patioPicnic_t2(open, hits) {
  const iron = '#9DC7B4';
  const o = [];
  o.push(patioPicnic_bistroChair(104), patioPicnic_bistroChair(206));
  // parasol pole + canopy
  o.push(R(154.8, 302, 2.6, 64, '#FFF3DF', { sw: SW2 }));
  const can = 'M100 318 Q104 306 128 302 Q156 296 184 302 Q208 306 212 318 Z';
  o.push(P(can, '#FFF3DF'));
  o.push(patioPicnic_clip(can, [104, 128, 156, 184].map((sx) => P(`M${sx} 320 L${156 + (sx - 156) * 0.1} 298 L${156 + (sx + 14 - 156) * 0.1} 298 L${sx + 14} 320 Z`, '#FFD0B8', { ns: true, op: 0.75 })).join('')));
  o.push(grain('M156 299 L114 318 M156 299 L135 318 M156 299 L156 318 M156 299 L177 318 M156 299 L198 318', { so: 0.4 }));
  o.push(P(can, 'none'));
  let sc = 'M100 317';
  for (let sx = 100; sx < 212; sx += 9.33) sc += ` Q${f1(sx + 4.67)} 324 ${f1(sx + 9.33)} 317`;
  o.push(P(`${sc} Z`, '#FFF3DF', { sw: SW2 }));
  o.push(C(156, 297.4, 2.2, '#E8C26A', { sw: SW2 }));
  // table
  o.push(shadowE(156, 404, 20, 2.4));
  o.push(P('M142 404 Q150 398 154 384 L158 384 Q162 398 170 404 Z', iron, { sw: SW2 }));
  o.push(R(154, 368, 4, 18, iron, { sw: SW2 }));
  o.push(E(156, 367.4, 27, 6, shade('#F3E6CF', 0.14)));
  o.push(E(156, 364.6, 27, 6, '#F3E6CF'));
  const tiles = ['#A8D4F4', '#F6B8C8', '#FFD86E', '#A9CF9A'];
  let k = 0;
  for (let ry = -1; ry <= 1; ry += 1) {
    const half = ry === 0 ? 20 : 14;
    for (let tx = -half; tx <= half; tx += 4.6) {
      o.push(R(156 + tx - 1.5, 364.6 + ry * 2.8 - 0.9, 3, 1.8, tiles[k % 4], { ns: true }));
      k += 1;
    }
  }
  o.push(E(156, 364.6, 27, 6, 'none', { sw: SW2 }));
  o.push(patioPicnic_basket(157, 366, open, 2));
  if (hits) o.push(patioPicnic_hit(157, 366, open));
  return o.join('');
}

function patioPicnic_highChair(cx) {
  const wal = '#9A6A4A';
  const up = '#F4C4C8';
  return [
    shadowE(cx, 404, 19, 2.2),
    R(cx - 15, 384, 3.4, 20, deep(wal, 0.1), { sw: SW2, rx: 1 }),
    R(cx + 11.6, 384, 3.4, 20, deep(wal, 0.1), { sw: SW2, rx: 1 }),
    P(`M${cx - 18} 382 L${cx - 18} 336 Q${cx - 18} 328 ${cx - 10} 328 Q${cx} 322 ${cx + 10} 328 Q${cx + 18} 328 ${cx + 18} 336 L${cx + 18} 382 Z`, wal),
    P(`M${cx - 14} 380 L${cx - 14} 338 Q${cx - 14} 332 ${cx - 8} 332 Q${cx} 327.6 ${cx + 8} 332 Q${cx + 14} 332 ${cx + 14} 338 L${cx + 14} 380 Z`, up, { sw: SW2 }),
    C(cx, 324.6, 1.8, '#E8C26A', { sw: 0.9 }),
    R(cx - 18, 378.4, 36, 6, up, { rx: 2.4 }),
    R(cx - 18, 384, 36, 2.4, wal, { sw: SW2 }),
  ].join('');
}

function patioPicnic_t3(open, hits) {
  const wal = '#9A6A4A';
  const lace = '#FFFBF4';
  const B = '#E1B95E';
  const o = [];
  o.push(patioPicnic_highChair(104), patioPicnic_highChair(206));
  o.push(shadowR(116, 400, 82, 6, 3));
  [121, 189].forEach((lx) => o.push(R(lx - 2.4, 382, 4.8, 22, wal, { sw: SW2, rx: 1.6 }), C(lx, 393, 3, wal, { sw: SW2 })));
  // lace cloth
  o.push(R(114, 358, 86, 5.4, lace, { sw: SW }));
  let dr = 'M114 363.4 L200 363.4 L200 383';
  for (let sx = 200; sx > 114; sx -= 8.6) dr += ` Q${f1(sx - 4.3)} 389 ${f1(sx - 8.6)} 383`;
  dr += ' Z';
  o.push(P(dr, lace));
  for (let sx = 118.3; sx < 200; sx += 8.6) o.push(C(sx, 384.6, 1, shade(lace, 0.18), { ns: true }), C(sx, 377.6, 0.8, shade(lace, 0.16), { ns: true }));
  o.push(grain('M116 380.6 L198 380.6', { dash: '1.2 1.6', so: 0.5 }), grain('M116 366 L198 366', { dash: '1 2.2', so: 0.5 }));
  o.push(hiLn('M117 360.2 L197 360.2', 1, 0.8));
  // wheat sprig garland on front
  o.push(grain('M126 371 Q157 377 188 371', { stroke: '#C9A15A', so: 0.8, sw: 1 }));
  [134, 146, 168, 180].forEach((wx) => o.push(E(wx, 372.8 + (wx > 157 ? -0.4 : 0.6), 2.2, 1, '#E8C26A', { sw: 0.6 })));
  // 3-tier pastry stand
  o.push(L(132, 330, 132, 359, { sw: 2.6 }), L(132, 330, 132, 359, { stroke: B, sw: 1.2 }), C(132, 328, 2, 'none', { stroke: B, sw: 1.1 }));
  [[358.4, 11], [348, 9], [338.6, 7]].forEach(([py, rx], i) => {
    o.push(E(132, py, rx, 2, '#FFFFFF', { sw: SW2 }), hiLn(`M${132 - rx + 2} ${py + 1.4} L${132 + rx - 2} ${py + 1.4}`, 0.6, 0.5));
    const cols = [['#F6B8C8', '#A9CF9A', '#FFD86E'], ['#BFA8EE', '#F6B8C8'], ['#FFD86E']][i];
    cols.forEach((c, j) => {
      const mx = 132 + (j - (cols.length - 1) / 2) * 5.2;
      o.push(R(mx - 2.2, py - 4.4, 4.4, 1.8, c, { rx: 0.9, sw: 0.7 }), R(mx - 2.2, py - 2.6, 4.4, 1.8, c, { rx: 0.9, sw: 0.7 }), L(mx - 1.8, py - 2.6, mx + 1.8, py - 2.6, { stroke: '#FFF3DF', sw: 0.6 }));
    });
  });
  // porcelain teapot
  o.push(P('M188 355 Q192 354 195 348.6', 'none', { sw: 3 }), P('M188 355 Q192 354 195 348.6', 'none', { stroke: lace, sw: 1.5 }));
  o.push(P('M174 352 Q169.6 353.4 172 358.6', 'none', { sw: 1.4 }));
  o.push(E(181, 356, 8, 6.4, lace, { sw: SW2 }), R(176, 361, 10, 1.8, shade(lace, 0.12), { sw: 0.8, rx: 0.8 }));
  o.push(C(178, 355, 1, '#9EB7E0', { ns: true }), C(183, 357, 1, '#9EB7E0', { ns: true }), C(184.6, 353.4, 0.8, '#F6B8C8', { ns: true }));
  o.push(E(181, 349.8, 4.6, 1.6, lace, { sw: 0.9 }), C(181, 347.8, 1.3, B, { sw: 0.7 }));
  o.push(hiLn('M175.8 354 Q176.6 351.4 179 350.6', 0.9, 0.8));
  // basket
  o.push(patioPicnic_basket(157, 362, open, 3));
  // glass tea-lights
  [140, 175.5].forEach((tx) => {
    o.push(R(tx - 2.6, 358.6, 5.2, 5, '#E6F0EE', { sw: 0.9, rx: 1, op: 0.8 }));
    o.push(bulb(tx, 357.4, 1.1, '#FFD27A', 'fgx-flicker'));
  });
  if (hits) o.push(patioPicnic_hit(157, 362, open));
  return o.join('');
}

function fg_patio_picnic(t, ctx = {}) {
  const open = Boolean(ctx.basketOpen);
  const hits = showFxHits(ctx);
  return [patioPicnic_t0, patioPicnic_t1, patioPicnic_t2, patioPicnic_t3][t](open, hits);
}
function fgBounds_patio_picnic(t) {
  return [[74, 354, 164, 54], [74, 344, 164, 62], [86, 294, 140, 112], [84, 320, 144, 86]][t];
}

// ---------------------------------------------------------------------------
// Fragment: frag-c
// ---------------------------------------------------------------------------
// ============================================================================
// FRAGMENT C: loft_vinyl, loft_bed, bath_tub
// ============================================================================

// ---------------------------------------------------------------------------
// loft_vinyl  (loft rect 290,182,86,76; floor contact y~256)
// ---------------------------------------------------------------------------
function loftVinyl_num(n) {
  return String(Math.round(Number(n) * 1000) / 1000);
}
// Spinning record. r = disc radius, ry = foreshortened radius (ry === r for face-on).
function loftVinyl_record(cx, cy, r, ry, label) {
  const nss = { 'vector-effect': 'non-scaling-stroke' };
  const ring = (rr, op) =>
    `<circle cx="0" cy="0" r="${f1(rr)}" fill="none" stroke="#8A7A88" stroke-width="0.7" stroke-opacity="${op}" vector-effect="non-scaling-stroke"/>`;
  const disc = [
    C(0, 0, r, '#4C3E4A', { sw: 1.2, a: nss }),
    ring(r * 0.8, 0.8),
    ring(r * 0.62, 0.6),
    C(0, 0, r * 0.36, label, { sw: 0.8, a: nss }),
    P(`M0 ${f1(-r * 0.36)} A${f1(r * 0.36)} ${f1(r * 0.36)} 0 0 1 0 ${f1(r * 0.36)} Z`, lift(label, 0.45), { ns: true }),
    C(r * 0.6, 0, r * 0.07, HI, { ns: true }),
    C(0, 0, r * 0.07, INK, { ns: true }),
  ].join('');
  const sy = ry / r;
  const sheen = hiLn(
    `M${f1(cx - r * 0.72)} ${f1(cy - ry * 0.35)} A${f1(r * 0.78)} ${f1(ry * 0.78)} 0 0 1 ${f1(cx - r * 0.18)} ${f1(cy - ry * 0.74)}`,
    0.9,
    0.45
  );
  return `<g transform="translate(${f1(cx)} ${f1(cy)}) scale(1 ${loftVinyl_num(sy)})">${g(disc, 'fgx-spin')}</g>${sheen}`;
}
// Inked tube (pipes, tone arms, lamp necks)
function loftVinyl_tube(d, col, w = 3.2) {
  return `${P(d, 'none', { sw: w + 2.2 })}${P(d, 'none', { stroke: col, sw: w })}`;
}
function loftVinyl_arm(px, py, hx, hy, col = '#D9D2C8') {
  return [
    C(px, py, 2.4, col, { sw: 1 }),
    loftVinyl_tube(`M${f1(px)} ${f1(py)} L${f1(hx)} ${f1(hy)}`, col, 1.2),
    R(hx - 2.2, hy - 1.2, 3.4, 2.6, shade(col, 0.2), { sw: 0.8, rx: 0.6 }),
  ].join('');
}

function loftVinyl_t0(on) {
  const mint = '#A8DCC8';
  const crate = '#E4C08E';
  const crateTop = lift(crate, 0.22);
  return [
    shadowR(293, 252, 84, 6, 3),
    // leaning record sleeves
    P('M357 256 L362 229 L376 232 L372 256 Z', '#F6B8C8'),
    C(367, 243, 4.5, shade('#F6B8C8', 0.2), { sw: 0.9 }),
    P('M354 256 L355 234 L369 234 L369 256 Z', '#FFE08A'),
    C(362, 245, 4.6, '#4C3E4A', { sw: 0.9 }),
    C(362, 245, 1.6, '#F28C7A', { ns: true }),
    // upturned apple crate
    box(297, 226, 60, 6, 24, { top: crateTop, front: crate }, { bandH: 0 }),
    R(298, 239, 58, 2.4, deep(crate, 0.5), { ns: true }),
    R(298, 247.2, 58, 2.4, deep(crate, 0.5), { ns: true }),
    L(303, 232.6, 303, 255.2, { stroke: shade(crate, 0.35), sw: 1 }),
    L(351, 232.6, 351, 255.2, { stroke: shade(crate, 0.35), sw: 1 }),
    grain('M306 235.5 L348 235.5 M306 244 L348 244 M306 252.5 L348 252.5'),
    C(327, 243.6, 3.4, '#F08A7E', { sw: 0.9 }),
    P('M327 240.4 Q329.5 238 331.5 239.2 Q329.6 241.2 327 240.4 Z', '#8FCB8A', { sw: 0.7 }),
    // open suitcase lid (lining faces us)
    R(306, 189, 44, 25, mint, { rx: 3 }),
    R(309, 192, 38, 19, '#FFF3DF', { rx: 2, sw: SW2 }),
    R(311.5, 194.5, 33, 14, 'none', { stroke: GRAIN, sw: 0.8, so: 0.5, rx: 1.5, a: { 'stroke-dasharray': '2 1.6' } }),
    star5(339, 199.5, 3.4, '#FFD658'),
    heart(318, 202, 0.7, '#F58FA6', { sw: 0.8 }),
    // suitcase base with deck
    box(303, 213, 50, 9, 9, { top: lift(mint, 0.42), front: mint }, { rx: 2 }),
    R(304.5, 223.6, 47, 1.4, '#FFF3DF', { ns: true }),
    loftVinyl_record(321, 217.4, 9, 3.1, '#F6B8C8'),
    loftVinyl_arm(344, 216, 328.5, 218.2),
    R(306, 224.6, 5, 3, '#E2B85C', { sw: 0.8, rx: 0.8 }),
    R(345, 224.6, 5, 3, '#E2B85C', { sw: 0.8, rx: 0.8 }),
    C(323, 226.6, 2.6, deep(mint, 0.18), { sw: 0.8 }),
    fxPart(
      'lampOn',
      [whenOpen(bulb(334, 226.6, 1.3, '#FF94B2', 'fgx-glow')), whenClosed(C(334, 226.6, 1.3, '#CBB3B3', { sw: 0.8 }))].join(''),
      on
    ),
  ].join('');
}

function loftVinyl_t1(on) {
  const wal = '#A87452';
  const brass = '#E2B85C';
  const cane = '#EAD5AC';
  const leg = (x, k) => P(`M${x} 248 L${x + 3.4} 248 L${x + 2.4 + k} 257 L${x + 1.2 + k} 257 Z`, deep(wal, 0.35), { sw: 1.1 });
  const holes = [];
  [[-150, 6.8], [-120, 6.8], [-90, 6.8], [-60, 6.8], [-30, 6.8], [-135, 3.4], [-90, 3.2], [-45, 3.4]].forEach(([a, rr]) => {
    const rad = (a * Math.PI) / 180;
    holes.push([356 + Math.cos(rad) * rr, 208 + Math.sin(rad) * rr]);
  });
  const holeDots = (col) => holes.map(([x, y]) => C(x, y, 0.95, col, { ns: true })).join('');
  const stars = [
    [301, 194, 2.2, 'fgx-twinkle'],
    [316, 186, 1.7, 'fgx-twinkle-b'],
    [333, 192, 2.4, 'fgx-twinkle'],
    [343, 184.5, 1.6, 'fgx-twinkle-b'],
    [371, 189, 2.1, 'fgx-twinkle'],
    [374, 203, 1.4, 'fgx-twinkle-b'],
    [308, 204, 1.4, 'fgx-twinkle-b'],
  ];
  const caneLines = [];
  for (let x = 299; x <= 328; x += 4) caneLines.push(`M${x} 224.5 L${x} 244.5`);
  for (let y = 227; y <= 243; y += 4) caneLines.push(`M296.5 ${y} L330.5 ${y}`);
  return [
    shadowR(290, 252, 88, 6, 3),
    leg(297, -1.4),
    leg(365, 1.4),
    box(291, 213, 84, 7, 28, { top: lift(wal, 0.22), front: wal }, { rx: 2 }),
    grain('M296 216.5 L370 216.5'),
    R(295, 223, 37, 22, cane, { rx: 1.5, sw: SW2 }),
    grain(caneLines.join(' '), { so: 0.3 }),
    R(335, 223, 17, 22, lift(wal, 0.1), { sw: SW2 }),
    R(353, 223, 18, 22, lift(wal, 0.1), { sw: SW2 }),
    grain('M340 226 L340 242 M346 226 L346 242 M359 226 L359 242 M365 226 L365 242', { so: 0.3 }),
    R(349.4, 229.5, 1.6, 9, brass, { sw: 0.7, rx: 0.8 }),
    R(355.4, 229.5, 1.6, 9, brass, { sw: 0.7, rx: 0.8 }),
    L(293, 221.2, 373, 221.2, { stroke: brass, sw: 1 }),
    loftVinyl_record(310, 216.6, 11, 3.2, '#A8DCC8'),
    loftVinyl_arm(330, 215.4, 316, 217.6),
    // perforated brass star dome
    fxPart('lampOn', whenOpen(C(356, 203, 19, '#FFE9A8', { ns: true, op: 0.32, cls: 'fgx-glow' })), on),
    R(345, 207, 22, 6.5, deep(wal, 0.2), { rx: 2, sw: SW2 }),
    P('M346 208 A10 10 0 0 1 366 208 Z', brass),
    grain('M356 198.4 L356 207.6 M350.6 199.8 Q348.8 204 349.4 207.6 M361.4 199.8 Q363.2 204 362.6 207.6', { so: 0.45 }),
    C(356, 197.4, 1.6, brass, { sw: 0.8 }),
    hiLn('M348.6 205 A8 8 0 0 1 352 200.4', 1, 0.7),
    fxPart(
      'lampOn',
      [
        whenOpen([holeDots('#FFF4B8'), stars.map(([x, y, r, cls]) => anim(x, y, cls, star5(0, 0, r, '#FFE88A', { sw: 0.7 }))).join('')].join('')),
        whenClosed(holeDots(deep(brass, 0.55))),
      ].join(''),
      on
    ),
  ].join('');
}

function loftVinyl_t2(on) {
  const mah = '#A65E4E';
  const brass = '#E2B85C';
  const orb = '#BCA9EC';
  // morning-glory horn geometry
  const T = [334, 211];
  const M = [311, 195];
  const dl = Math.hypot(M[0] - T[0], M[1] - T[1]);
  const u = [(M[0] - T[0]) / dl, (M[1] - T[1]) / dl];
  const pp = [-u[1], u[0]];
  const rx = 17;
  const ry = 6.4;
  const ang = (Math.atan2(pp[1], pp[0]) * 180) / Math.PI;
  const pt = (bx, by) => `${f1(bx)} ${f1(by)}`;
  const tA = [T[0] + pp[0] * 2, T[1] + pp[1] * 2];
  const tB = [T[0] - pp[0] * 2, T[1] - pp[1] * 2];
  const mA = [M[0] + pp[0] * rx, M[1] + pp[1] * rx];
  const mB = [M[0] - pp[0] * rx, M[1] - pp[1] * rx];
  const cA = [T[0] + (M[0] - T[0]) * 0.75 + pp[0] * 2.5, T[1] + (M[1] - T[1]) * 0.75 + pp[1] * 2.5];
  const cB = [T[0] + (M[0] - T[0]) * 0.75 - pp[0] * 2.5, T[1] + (M[1] - T[1]) * 0.75 - pp[1] * 2.5];
  const cone = `M${pt(...tA)} Q${pt(...cA)} ${pt(...mA)} L${pt(...mB)} Q${pt(...cB)} ${pt(...tB)} Z`;
  const seams = [];
  [200, 230, 260, 290, 320, 340].forEach((deg) => {
    const th = (deg * Math.PI) / 180;
    const ex = M[0] + pp[0] * rx * Math.cos(th) + u[0] * ry * Math.sin(th);
    const ey = M[1] + pp[1] * rx * Math.cos(th) + u[1] * ry * Math.sin(th);
    seams.push(`M${pt(T[0], T[1])} Q${pt((T[0] + ex) / 2 + u[0] * 2, (T[1] + ey) / 2 + u[1] * 2)} ${pt(ex, ey)}`);
  });
  const rot = { transform: `rotate(${f1(ang)} ${M[0]} ${M[1]})` };
  const sp = [
    [350, 219, 1.8, 'fgx-twinkle'],
    [374, 226, 1.5, 'fgx-twinkle-b'],
    [372, 212, 2.1, 'fgx-twinkle-b'],
    [349, 247, 1.3, 'fgx-twinkle'],
  ];
  return [
    shadowR(293, 252, 84, 6, 3),
    R(301, 249, 6, 7, deep(mah, 0.3), { rx: 1.5, sw: 1.1 }),
    R(333, 249, 6, 7, deep(mah, 0.3), { rx: 1.5, sw: 1.1 }),
    box(298, 221, 44, 7, 23, { top: lift(mah, 0.25), front: mah }, { rx: 1.5 }),
    R(303, 232, 34, 13, shade(mah, 0.1), { rx: 2, sw: SW2 }),
    E(320, 238.5, 9, 3.6, 'none', { stroke: lift(mah, 0.3), sw: 0.9 }),
    C(320, 238.5, 1.4, brass, { sw: 0.7 }),
    // crank
    P('M342 238 L348 238 L348 233.4', 'none', { sw: 1.3 }),
    E(348, 232, 1.6, 2.3, '#FFF3DF', { sw: 0.9 }),
    loftVinyl_record(315, 224.6, 10, 3, '#FFD658'),
    // tone arm tube up to horn throat
    loftVinyl_tube('M327 226 Q334 226 335 220 L334.2 211.6', brass, 3),
    // horn
    P(cone, brass),
    grain(seams.join(' '), { stroke: deep(brass, 0.45), so: 0.6 }),
    E(M[0], M[1], rx, ry, lift(brass, 0.25), { a: rot }),
    E(M[0] + u[0] * 1.2, M[1] + u[1] * 1.2, rx * 0.66, ry * 0.58, deep(brass, 0.28), { sw: SW2, a: rot }),
    hiLn(`M${pt(tA[0] - 3, tA[1] - 3)} Q${pt(cA[0] - 1, cA[1])} ${pt(mA[0] - 2, mA[1] + 3)}`, 1, 0.6),
    // crystal nebula orb on a little claw stand
    E(362, 254.4, 9, 2.4, deep('#B88A5A', 0.25), { sw: 1.1 }),
    P('M358 254 L359.5 245 L364.5 245 L366 254 Z', '#B88A5A', { sw: 1.1 }),
    E(362, 245, 7, 2.2, lift('#B88A5A', 0.2), { sw: 1 }),
    fxPart(
      'lampOn',
      [
        whenOpen(C(362, 234, 19, '#E7DBFF', { ns: true, op: 0.4, cls: 'fgx-glow' })),
        C(362, 234, 11, orb),
        P('M354 236 Q358 228 365 230 Q371 232 368 238 Q362 236 358 240 Z', '#F6B8C8', { ns: true, op: 0.75 }),
        P('M356 230 Q362 225 369 229 Q364 229 360 232 Z', '#A8D4F4', { ns: true, op: 0.8 }),
        C(362, 234, 11, 'none'),
        whenOpen(
          [
            star5(359, 233, 1.6, '#FFF4B8', { sw: 0.6 }),
            star5(366, 237, 1.2, '#FFF4B8', { sw: 0.6 }),
            sp.map(([x, y, r, cls]) => anim(x, y, cls, sparkle(0, 0, r, '#FFF1B0', { sw: 0.6 }))).join(''),
          ].join('')
        ),
        whenClosed(C(362, 234, 10.2, '#5E5480', { ns: true, op: 0.32 })),
        E(357.6, 229.4, 2.6, 1.6, HI, { ns: true, op: 0.85 }),
      ].join(''),
      on
    ),
  ].join('');
}

function loftVinyl_t3(on) {
  const body = '#8E92CC';
  const dk = '#5E6299';
  const gold = '#E8C25E';
  const cream = '#FFF3DF';
  const win = '#565C98';
  const arch = (r, y0 = 245) => `M${335 - r} ${y0} L${335 - r} 210 A${r} ${r} 0 0 1 ${335 + r} 210 L${335 + r} ${y0}`;
  const tubes = (cols, w) => cols.map(([r, c]) => P(arch(r), 'none', { stroke: c, sw: w })).join('');
  const btn = ['#F6B8C8', '#FFE08A', '#A8E4D8', '#B89AF6', '#A8D4F4'];
  const cons = [[318, 239.5], [326, 242.5], [333, 238.5], [341, 243], [350, 239]];
  const winStars = [
    [320, 203, 1.8, 'fgx-twinkle'],
    [350, 202, 2, 'fgx-twinkle-b'],
    [325, 193.5, 1.3, 'fgx-twinkle-b'],
    [346, 193, 1.4, 'fgx-twinkle'],
  ];
  return [
    shadowR(293, 252, 84, 6, 3),
    fxPart('lampOn', whenOpen(C(335, 206, 42, '#FFE7C4', { ns: true, op: 0.26, cls: 'fgx-glow' })), on),
    // little observatory dome cap + telescope
    loftVinyl_tube('M337 174 L344.5 166.5', '#D9D2C8', 2.4),
    P('M326 180 A9 9 0 0 1 344 180 Z', gold),
    L(335, 171.4, 335, 179, { stroke: deep(gold, 0.45), sw: 1.6 }),
    // arched cabinet
    P(`M302 248 L302 210 A33 33 0 0 1 368 210 L368 248 Z`, body),
    P(arch(30.6, 246), 'none', { stroke: lift(body, 0.25), sw: 1, so: 0.9 }),
    // neon tubes
    P(arch(27.2), 'none', { sw: 7.6 }),
    P(arch(27.2), 'none', { stroke: dk, sw: 5.4 }),
    fxPart(
      'lampOn',
      [
        whenOpen(g(tubes([[29.2, '#FFB4C8'], [27.2, '#FFE08A'], [25.2, '#A8E4D8']], 1.7), 'fgx-glow')),
        whenClosed(tubes([[29.2, shade('#FFB4C8', 0.3)], [27.2, shade('#FFE08A', 0.3)], [25.2, shade('#A8E4D8', 0.3)]], 1.5)),
      ].join(''),
      on
    ),
    // dome window with spinning record
    P('M314 227 L314 210 A21 21 0 0 1 356 210 L356 227 Z', win),
    moon(335, 196.4, 3.4, '#FFE9A8', { sw: 0.8 }),
    loftVinyl_record(335, 216, 9.6, 9.6, '#F6B8C8'),
    fxPart(
      'lampOn',
      [
        whenOpen(winStars.map(([x, y, r, cls]) => anim(x, y, cls, star5(0, 0, r, '#FFE88A', { sw: 0.6 }))).join('')),
        whenClosed(winStars.map(([x, y, r]) => star5(x, y, r * 0.8, shade('#FFE88A', 0.35), { sw: 0.6 })).join('')),
      ].join(''),
      on
    ),
    hiLn('M317 214 A18 18 0 0 1 324 197.5', 1.1, 0.5),
    // button row + constellation grille
    R(313, 229, 44, 6, cream, { rx: 1.5, sw: SW2 }),
    btn.map((c, i) => R(315.6 + i * 8.2, 230.4, 5.4, 3.2, c, { sw: 0.7, rx: 0.8 })).join(''),
    R(313, 236.5, 44, 8.5, deep(body, 0.18), { rx: 1.5, sw: SW2 }),
    P(`M${cons.map(([x, y]) => `${x} ${y}`).join(' L')}`, 'none', { stroke: cream, sw: 0.7, so: 0.7 }),
    cons.map(([x, y]) => C(x, y, 0.95, cream, { ns: true })).join(''),
    star5(307.5, 216, 1.6, gold, { sw: 0.6 }),
    star5(362.5, 216, 1.6, gold, { sw: 0.6 }),
    // plinth
    box(297, 244, 76, 4, 8, { top: lift(dk, 0.3), front: dk }, { rx: 1.5 }),
    L(300, 252, 370, 252, { stroke: gold, sw: 1 }),
  ].join('');
}

function fg_loft_vinyl(t, ctx = {}) {
  const on = ctx.lampOn !== false;
  const art = [loftVinyl_t0, loftVinyl_t1, loftVinyl_t2, loftVinyl_t3][t](on);
  const hb = [
    [298, 186, 62, 48],
    [290, 194, 86, 60],
    [296, 182, 80, 74],
    [298, 166, 74, 90],
  ][t];
  const hit = showFxHits(ctx) ? hitFx(hb[0], hb[1], hb[2], hb[3], 'loft', 'lampOn', 'Toggle music lights', 'woodClick', 'sparkles', on) : '';
  return art + hit;
}
function fgBounds_loft_vinyl(t) {
  return [
    [291, 186, 86, 72],
    [288, 181, 90, 77],
    [291, 177, 87, 81],
    [293, 163, 82, 95],
  ][t];
}

// ---------------------------------------------------------------------------
// loft_bed  (loft rect 132,330,196,72; avatars on top at 196/264, y374)
// ---------------------------------------------------------------------------
function loftBed_patches(x, y, w, h, col, size = 16) {
  const cols = [col, lift(col, 0.4), shade(col, 0.08), lift('#FFF3DF', 0.2)];
  const out = [];
  let i = 0;
  for (let px = x; px < x + w - 0.5; px += size) {
    const ww = Math.min(size, x + w - px);
    out.push(R(px, y, ww, h, cols[i % 4], { ns: true }));
    i += 1;
  }
  return out.join('');
}

function loftBed_t0(bc) {
  const futon = '#FFF4E2';
  const tat = '#DCD69E';
  return [
    shadowR(131, 397, 198, 6, 3),
    box(134, 386, 192, 7, 9, { top: tat, front: shade(tat, 0.08) }, { bandH: 0, rx: 1.5 }),
    R(135, 393.4, 190, 2.8, '#6F8C82', { ns: true }),
    grain('M200 387.5 L200 392 M262 387.5 L262 392'),
    grain('M140 389.6 L320 389.6', { so: 0.25 }),
    // puffy futon
    R(144, 366, 172, 23, shade(futon, 0.04), { rx: 9 }),
    R(144, 352, 172, 20, lift(futon, 0.3), { rx: 9 }),
    // twin pillows
    R(150, 343, 44, 15, '#FFFBF2', { rx: 7 }),
    R(169, 343.6, 6, 13.8, '#E9C9A0', { ns: true }),
    R(266, 343, 44, 15, '#FFFBF2', { rx: 7 }),
    R(285, 343.6, 6, 13.8, '#E9C9A0', { ns: true }),
    hiLn('M156 346 L166 346 M272 346 L282 346', 1.1, 0.8),
    // quilt: top plane + front drape
    R(150, 361, 160, 9, lift(bc, 0.2), { sw: SW2 }),
    loftBed_patches(151, 369.6, 158, 22, bc, 19.75),
    R(150, 369, 160, 23, 'none', { rx: 3 }),
    grain('M151 380.6 L309 380.6', { dash: '2 1.6', so: 0.5 }),
    R(150, 358.4, 160, 4.6, '#FFF8EC', { rx: 2, sw: SW2 }),
    hiLn('M150 364 L310 364', 1, 0.5),
    hiLn('M150 354.6 L310 354.6', 1.2, 0.7),
    // tiny sleeping kitty plushie at the foot
    E(318, 381, 7, 5, '#F2E2CC', { sw: SW2 }),
    P('M313 377.6 L314 373.6 L316.6 376.2 Z M319.6 376 L322 373.2 L322.8 377.2 Z', '#F2E2CC', { sw: 0.9 }),
  ].join('');
}

function loftBed_t1(bc) {
  const cloud = '#FFF6EE';
  const base = '#F7D9E3';
  const pts = [[142, 350], [158, 330], [188, 318], [230, 313], [272, 318], [302, 330], [318, 350]];
  let d = `M142 364 L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const r = (Math.hypot(x1 - x0, y1 - y0) / 2) * 1.04;
    d += ` A${f1(r)} ${f1(r)} 0 0 1 ${x1} ${y1}`;
  }
  d += ' L318 364 Z';
  const dots = [];
  for (let y = 326, row = 0; y <= 356; y += 6, row += 1) {
    for (let x = 152 + (row % 2) * 3.5; x <= 308; x += 7) {
      if (y < 330 && (x < 196 || x > 264)) continue;
      if (y < 338 && (x < 166 || x > 294)) continue;
      dots.push(`M${f1(x - 1)} ${y} a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0`);
    }
  }
  let scal = 'M140 368 L320 368 L320 389';
  for (let x = 320; x > 140.5; x -= 20) scal += ` A10 7 0 0 1 ${x - 20} 389`;
  scal += ' Z';
  // chunky knit throw over the right front corner
  const throwD = 'M234 361 L314 357 Q321 357.6 321 364 L321 393 L240 396 Q231 380 234 361 Z';
  const knit = [];
  for (let x = 246; x <= 314; x += 11) {
    for (let y = 362; y <= 390; y += 5) knit.push(`M${x - 3} ${y} L${x} ${y + 3} L${x + 3} ${y}`);
  }
  const poms = [];
  for (let x = 244; x <= 318; x += 8.5) poms.push(C(x, 395.5 - (x - 244) * 0.035, 2, lift(bc, 0.2), { sw: 0.9 }));
  return [
    shadowR(134, 397, 192, 6, 3),
    C(152, 398, 4, lift(base, 0.2), { sw: 1.2 }),
    C(308, 398, 4, lift(base, 0.2), { sw: 1.2 }),
    // cloud boucle headboard
    P(d, cloud),
    P(dots.join(' '), 'none', { stroke: GRAIN, sw: 0.7, so: 0.32 }),
    hiLn('M164 330 A20 20 0 0 1 186 320', 1.3, 0.8),
    // scalloped base + marshmallow mattress
    P(scal, base),
    R(141, 384, 178, 4, shade(base, 0.08), { ns: true }),
    R(140, 352, 180, 20, lift(cloud, 0.4), { rx: 10 }),
    R(140, 366, 180, 6, shade(cloud, 0.06), { ns: true, rx: 3 }),
    R(140, 352, 180, 20, 'none', { rx: 10 }),
    hiLn('M150 355 L310 355', 1.2, 0.8),
    // blush heart cushions
    heart(157, 353, 2.3, '#F6A8BC', { sw: SW }),
    heart(303, 353, 2.3, '#F6A8BC', { sw: SW }),
    hiLn('M150 342.6 Q152 340.6 154.6 340.8 M296 342.6 Q298 340.6 300.6 340.8', 1, 0.75),
    // knit throw
    P(throwD, bc),
    P(knit.join(' '), 'none', { stroke: shade(bc, 0.32), sw: 1, so: 0.75 }),
    P(throwD, 'none'),
    poms.join(''),
  ].join('');
}

function loftBed_t2(bc, on) {
  const oak = '#E2A866';
  const linen = '#F6EBD6';
  const trunk = '#86AAA4';
  const brass = '#E2B85C';
  const back = 'M138 368 L138 334 Q138 324 148 324 Q220 312 292 324 Q302 324 302 334 L302 368 Z';
  return [
    shadowR(132, 397, 200, 6, 3),
    R(144, 391, 7, 11, deep(oak, 0.3), { rx: 1.5, sw: 1.2 }),
    R(289, 391, 7, 11, deep(oak, 0.3), { rx: 1.5, sw: 1.2 }),
    // curved honey-oak back
    P(back, oak),
    grain('M150 332 Q220 321 290 332 M150 344 Q220 334 290 344', { so: 0.42 }),
    hiLn('M148 327 Q220 315.6 292 327', 1.3, 0.75),
    // mattress
    R(146, 366, 148, 16, shade(linen, 0.06), { rx: 4 }),
    R(146, 353, 148, 17, lift(linen, 0.3), { rx: 6 }),
    // crescent-moon bolster + round pillow
    moon(167, 349, 12, '#FFE08A', { sw: SW }),
    grain('M160 340 Q156 349 160 358', { so: 0.5, dash: '1.6 1.4' }),
    C(281, 349, 9, lift(bc, 0.35), { sw: SW }),
    C(281, 349, 2.2, shade(bc, 0.15), { sw: 0.8 }),
    // coverlet folded over the front
    P('M196 360 L294 357 L294 386 Q270 389 246 386 Q222 383 198 386 Z', bc),
    grain('M206 364 L206 384 M226 363.4 L226 383.6 M246 362.8 L246 385 M266 362.2 L266 386 M286 361.6 L286 385', { stroke: shade(bc, 0.35), so: 0.55 }),
    R(196, 357.4, 98, 4.6, lift(bc, 0.45), { rx: 2, sw: SW2 }),
    // oak front rail + rounded arms
    R(140, 380, 160, 12, oak, { rx: 3 }),
    grain('M148 386 L292 386', { so: 0.42 }),
    R(134, 336, 14, 58, oak, { rx: 7 }),
    R(292, 336, 14, 58, oak, { rx: 7 }),
    hiLn('M137.6 344 L137.6 384 M295.6 344 L295.6 384', 1.1, 0.6),
    // bedside trunk
    box(307, 370, 24, 6, 26, { top: lift(trunk, 0.3), front: trunk }, { rx: 1.5 }),
    R(311, 370.4, 3, 25.4, '#B07A52', { sw: 0.8 }),
    R(324, 370.4, 3, 25.4, '#B07A52', { sw: 0.8 }),
    C(319, 384, 1.6, brass, { sw: 0.8 }),
    // brass gooseneck reading lamp
    E(323, 371.4, 5, 1.7, brass, { sw: 1.1 }),
    loftVinyl_tube('M323 370 L323 334 Q323 320 312 320', brass, 1.4),
    fxPart(
      'lampOn',
      [whenOpen(C(306, 324, 10, '#FFE9A8', { ns: true, op: 0.38, cls: 'fgx-glow' })), whenOpen(bulb(307, 324.6, 1.6, '#FFE27A', 'fgx-glow'))].join(''),
      on
    ),
    P('M313 318 Q306 315 301 321 L305 324.6 Q309 323 313 322 Z', brass, { sw: 1.2 }),
    hiLn('M307 317.6 Q304.6 318.4 303.4 320', 0.9, 0.7),
  ].join('');
}

function loftBed_t3(bc, on) {
  const post = '#F4EADB';
  const gold = '#E8C25E';
  const head = '#CDBEF0';
  const voile = '#FFFDF7';
  // fairy-light swags: two quadratic arcs along the valance
  const swags = [
    [[142, 300], [186, 314], [230, 301]],
    [[230, 301], [274, 314], [318, 300]],
  ];
  const q = (s, k) => {
    const [a, b, c] = s;
    const m = 1 - k;
    return [m * m * a[0] + 2 * m * k * b[0] + k * k * c[0], m * m * a[1] + 2 * m * k * b[1] + k * k * c[1]];
  };
  const lightsOn = [];
  const lightsOff = [];
  const charms = [];
  let n = 0;
  swags.forEach((s) => {
    [0.17, 0.39, 0.61, 0.83].forEach((k) => {
      const [x, y] = q(s, k);
      if (n % 2 === 0) {
        lightsOn.push(bulb(x, y + 1.6, 1.6, '#FFE27A', n % 4 === 0 ? 'fgx-twinkle' : 'fgx-twinkle-b'));
        lightsOff.push(C(x, y + 1.6, 1.6, '#EFE6D2', { sw: 0.8 }));
      } else if (n % 4 === 1) {
        charms.push(L(x, y, x, y + 2.6, { sw: 0.6 }), moon(x, y + 5.4, 2.6, gold, { sw: 0.7 }));
      } else {
        charms.push(L(x, y, x, y + 2.6, { sw: 0.6 }), star5(x, y + 5.4, 2.8, gold, { sw: 0.7 }));
      }
      n += 1;
    });
  });
  const swagD = swags.map(([a, b, c]) => `M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`).join(' ');
  let val = 'M142 295 L318 295 L318 302';
  for (let x = 318; x > 142.5; x -= 22) val += ` Q${x - 11} 312 ${x - 22} 302`;
  val += ' Z';
  const drapeL = 'M139 295 L170 295 Q164 330 147 350 Q160 372 166 401 L139 401 Z';
  const drapeR = 'M321 295 L290 295 Q296 330 313 350 Q300 372 294 401 L321 401 Z';
  const tufts = [];
  [[176, 330], [204, 326], [232, 325], [260, 326], [288, 330], [190, 342], [218, 340], [246, 340], [274, 342]].forEach(([x, y]) =>
    tufts.push(C(x, y, 1.1, shade(head, 0.3), { ns: true }))
  );
  let skirt = 'M142 383 L318 383 L318 396';
  for (let x = 318; x > 142.5; x -= 11) skirt += ` Q${x - 5.5} 400.5 ${x - 11} 396`;
  skirt += ' Z';
  const turned = (x, top) =>
    [
      R(x, top, 6, 402 - top, post, { rx: 2 }),
      E(x + 3, top + 18, 4.4, 2, lift(post, 0.3), { sw: 1 }),
      E(x + 3, 364, 4.4, 2, lift(post, 0.3), { sw: 1 }),
      C(x + 3, top - 3.4, 3.4, gold, { sw: 1.1 }),
      P(`M${x + 1.6} ${top - 6.4} L${x + 3} ${top - 10.6} L${x + 4.4} ${top - 6.4} Z`, gold, { sw: 0.9 }),
    ].join('');
  return [
    shadowR(128, 397, 204, 6, 3),
    // back posts + rail
    R(150, 290, 5, 74, shade(post, 0.08), { rx: 1.5 }),
    R(305, 290, 5, 74, shade(post, 0.08), { rx: 1.5 }),
    R(150, 288, 160, 4, shade(post, 0.08), { rx: 1.5 }),
    // sheer back curtain
    P('M155 292 L305 292 L305 364 L155 364 Z', voile, { op: 0.35, sw: SW2, so: 0.4 }),
    // tufted lavender headboard
    P('M158 364 L158 330 Q158 318 172 318 Q230 308 288 318 Q302 318 302 330 L302 364 Z', head),
    grain('M176 330 L190 342 L204 326 L218 340 L232 325 L246 340 L260 326 L274 342 L288 330', { so: 0.4 }),
    tufts.join(''),
    hiLn('M170 321.4 Q230 311.6 290 321.4', 1.2, 0.7),
    // euro shams + mattress
    R(164, 339, 40, 19, '#FFF3DF', { rx: 3 }),
    R(168, 342.4, 32, 12.2, lift('#FFF3DF', 0.4), { sw: SW2, rx: 2 }),
    R(256, 339, 40, 19, '#FFF3DF', { rx: 3 }),
    R(260, 342.4, 32, 12.2, lift('#FFF3DF', 0.4), { sw: SW2, rx: 2 }),
    R(142, 354, 176, 16, HI, { rx: 6 }),
    // duvet
    R(142, 362, 176, 24, bc, { rx: 5 }),
    R(143, 378, 174, 6, shade(bc, 0.1), { ns: true, rx: 3 }),
    R(142, 362, 176, 24, 'none', { rx: 5 }),
    R(142, 358.6, 176, 5.6, lift(bc, 0.5), { rx: 2.6, sw: SW2 }),
    grain('M150 373 L310 373', { dash: '2 1.8', so: 0.45 }),
    P(skirt, '#FFF8EC'),
    grain('M153 385 L153 397 M175 385 L175 397 M197 385 L197 397 M219 385 L219 397 M241 385 L241 397 M263 385 L263 397 M285 385 L285 397 M307 385 L307 397', { so: 0.32 }),
    // front posts, rail, voile drapes
    turned(135, 292),
    turned(319, 292),
    R(133, 289, 194, 6, post, { rx: 2 }),
    hiLn('M137 290.6 L323 290.6', 1, 0.7),
    P(val, voile, { op: 0.45, sw: SW2 }),
    P(drapeL, voile, { op: 0.42, sw: SW2 }),
    P(drapeR, voile, { op: 0.42, sw: SW2 }),
    grain('M150 300 Q150 326 144 346 M158 300 Q154 330 146 348 M150 360 Q154 380 154 398 M310 300 Q310 326 316 346 M302 300 Q306 330 314 348 M310 360 Q306 380 306 398', { stroke: '#C9B8DA', so: 0.5 }),
    E(144.6, 350, 6.2, 2.6, gold, { sw: 1 }),
    E(315.4, 350, 6.2, 2.6, gold, { sw: 1 }),
    // moon-and-star fairy lights
    P(swagD, 'none', { stroke: INK, sw: 0.7, so: 0.75 }),
    charms.join(''),
    fxPart('lampOn', [whenOpen(lightsOn.join('')), whenClosed(lightsOff.join(''))].join(''), on),
  ].join('');
}

function fg_loft_bed(t, ctx = {}) {
  const on = ctx.lampOn !== false;
  const bc = resolveColor(ctx.blanketColor, BLANKET_COLORS, ['#F6B8C8', '#B89AF6', '#A8D4F4', '#FFF3DF'][t]);
  return [loftBed_t0, loftBed_t1, loftBed_t2, loftBed_t3][t](bc, on);
}
function fgBounds_loft_bed(t) {
  return [
    [131, 342, 198, 60],
    [134, 312, 192, 90],
    [132, 313, 200, 89],
    [128, 278, 204, 124],
  ][t];
}

// ---------------------------------------------------------------------------
// bath_tub  (bath rect 166,292,168,92; split at y328 -> {back, front})
// ---------------------------------------------------------------------------
function bathTub_bubble(r, rim) {
  return `${C(0, 0, r, HI, { op: 0.35, stroke: rim, sw: 0.9 })}${C(-r * 0.35, -r * 0.35, r * 0.3, HI, { ns: true, op: 0.95 })}`;
}
function bathTub_stream(sx, sy, wy, w) {
  return [
    P(`M${f1(sx - w / 2)} ${f1(sy)} L${f1(sx + w / 2)} ${f1(sy)} L${f1(sx + w / 2 + 0.6)} ${f1(wy)} L${f1(sx - w / 2 - 0.6)} ${f1(wy)} Z`, '#E4F5FA', {
      sw: 0.9,
      op: 0.92,
      cls: 'fgx-glow',
    }),
    L(sx, sy + 1.5, sx, wy - 1.5, { stroke: HI, sw: 0.8, so: 0.9 }),
    E(sx, wy, w + 4, 1.7, 'none', { stroke: HI, sw: 1.1 }),
    C(sx - w - 3, wy - 3, 0.9, '#E4F5FA', { sw: 0.6 }),
    C(sx + w + 3, wy - 2.4, 0.8, '#E4F5FA', { sw: 0.6 }),
  ].join('');
}
function bathTub_claw(x, y, col) {
  return [
    P(`M${x - 4} ${y - 5} C${x - 5} ${y + 1} ${x - 7} ${y + 5} ${x - 6} ${y + 9} L${x + 5} ${y + 9} C${x + 5} ${y + 4} ${x + 4} ${y} ${x + 4} ${y - 5} Z`, col, { sw: 1.2 }),
    C(x - 4.4, y + 10.6, 2.3, col, { sw: 1 }),
    C(x, y + 11.4, 2.3, col, { sw: 1 }),
    C(x + 4.4, y + 10.6, 2.3, col, { sw: 1 }),
  ].join('');
}

function bathTub_t0(wc) {
  const enamel = '#FFF3E2';
  const gold = '#E2B85C';
  const full = [
    shadowE(250, 382, 84, 4.6),
    bathTub_claw(214, 368, shade(gold, 0.15)),
    bathTub_claw(286, 368, shade(gold, 0.15)),
    P('M171 320 C171 352 186 372 210 372 L290 372 C314 372 329 352 329 320 Z', enamel),
    P('M180 352 C190 366 198 369.6 210 369.6 L290 369.6 C302 369.6 310 366 320 352 Q250 364 180 352 Z', shade(enamel, 0.1), { ns: true }),
    hiLn('M177 334 C178 348 186 360 198 366', 1.3, 0.8),
    E(250, 320, 80, 18, lift(enamel, 0.3)),
    E(250, 321, 72, 12.5, shade(enamel, 0.16), { sw: SW2 }),
    E(250, 323.5, 70, 10, wc, { op: 0.88, sw: SW2 }),
    hiLn('M200 318 Q212 316.6 224 318 M276 318 Q288 316.6 300 318', 1, 0.6),
    hiLn('M190 307 Q250 298.6 310 307', 1.2, 0.8),
    L(171.5, 326, 328.5, 326, { stroke: gold, sw: 0, so: 0 }),
    P('M174 332 Q250 350 326 332', 'none', { stroke: gold, sw: 1.2 }),
    bathTub_claw(192, 369, gold),
    bathTub_claw(308, 369, gold),
  ].join('');
  // brass telephone faucet
  const cross = (cx, cy) =>
    [P(`M${cx - 3.6} ${cy} L${cx + 3.6} ${cy} M${cx} ${cy - 3.6} L${cx} ${cy + 3.6}`, 'none', { stroke: INK, sw: 2.6 }), P(`M${cx - 3.2} ${cy} L${cx + 3.2} ${cy} M${cx} ${cy - 3.2} L${cx} ${cy + 3.2}`, 'none', { stroke: gold, sw: 1.2 }), C(cx, cy, 1.5, HI, { sw: 0.7 })].join('');
  const backOver = [
    R(242, 292, 3.2, 14, gold, { sw: 1 }),
    R(254.8, 292, 3.2, 14, gold, { sw: 1 }),
    R(239, 289.6, 22, 4.4, gold, { rx: 2.2, sw: 1.1 }),
    L(244, 289.6, 243, 286, { sw: 1 }),
    L(256, 289.6, 257, 286, { sw: 1 }),
    R(240.4, 282.6, 19.2, 3.2, gold, { rx: 1.6, sw: 1 }),
    E(239.6, 285, 3.2, 2.2, gold, { sw: 1 }),
    E(260.4, 285, 3.2, 2.2, gold, { sw: 1 }),
    R(248.4, 293.4, 3.2, 7, gold, { sw: 1 }),
    E(250, 300.6, 2.4, 1.2, shade(gold, 0.2), { sw: 0.9 }),
    cross(235, 292.8),
    cross(265, 292.8),
  ].join('');
  const duck = [
    E(0, 0, 7, 4.4, '#FFD658', { sw: 1.2 }),
    P('M-7 -1 L-9.6 -3 L-6.6 -3.4 Z', '#FFD658', { sw: 0.9 }),
    C(3, -5.6, 3.6, '#FFD658', { sw: 1.2 }),
    P('M6.2 -5.4 L9.6 -4.6 L6.4 -3.4 Z', '#F5A35C', { sw: 0.9 }),
    C(4, -6.4, 0.7, INK, { ns: true }),
    P('M-3 -0.6 Q0 1.6 3 -0.4', 'none', { stroke: shade('#FFD658', 0.4), sw: 0.9 }),
  ].join('');
  return {
    full,
    backOver,
    frontOver: anim(309, 329.4, 'fgx-bob', duck),
    spout: [250, 301.6, 315, 2.6],
    hit: [232, 279, 36, 28],
    foam: [[186, 330], [314, 331]],
  };
}

function bathTub_t1(wc) {
  const hin = '#EFD3A6';
  const iron = '#5C5866';
  const cedar = '#C98B62';
  const bronze = '#C99A5E';
  const slats = [];
  for (let x = 190; x < 324; x += 14) slats.push(`M${x} 339 L${x} 377`);
  const rivets = [182, 250, 318].map((x) => C(x, 346, 0.9, lift(iron, 0.4), { ns: true }) + C(x, 368, 0.9, lift(iron, 0.4), { ns: true })).join('');
  const full = [
    shadowR(172, 377, 156, 7, 3),
    R(182, 375, 14, 9, deep(hin, 0.25), { rx: 1, sw: 1.2 }),
    R(304, 375, 14, 9, deep(hin, 0.25), { rx: 1, sw: 1.2 }),
    R(176, 338, 148, 40, hin),
    R(177, 370, 146, 7, shade(hin, 0.12), { ns: true }),
    grain(slats.join(' ')),
    R(175, 344, 150, 4, iron, { sw: 1.1 }),
    R(175, 366, 150, 4, iron, { sw: 1.1 }),
    rivets,
    // thick board rim
    R(176, 304, 148, 34, lift(hin, 0.28)),
    grain('M176 304 L186 310 M324 304 L314 310 M176 338 L186 333 M324 338 L314 333'),
    R(186, 310, 128, 23, deep(hin, 0.3), { sw: SW2 }),
    R(187, 315, 126, 17.6, wc, { op: 0.88, ns: true }),
    L(187, 315, 313, 315, { stroke: shade(wc, 0.3), sw: 0.9 }),
    hiLn('M196 320 L214 320 M286 320 L300 320', 1, 0.55),
    hiLn('M179 306.6 L321 306.6', 1.2, 0.8),
    hiLn('M179 335.6 L321 335.6', 1.1, 0.7),
    // cedar bath caddy across the right end
    R(298, 302.4, 18, 37, cedar, { rx: 1.5 }),
    grain('M304 304 L304 338 M310 304 L310 338', { so: 0.45 }),
    R(302.6, 308, 8.8, 6.4, '#FFF3DF', { rx: 1.4, sw: 1 }),
    E(307, 308, 4.4, 1.3, '#B8D49A', { sw: 0.8 }),
  ].join('');
  const backOver = [
    R(246, 300, 10, 6.4, bronze, { rx: 1.5, sw: 1.1 }),
    loftVinyl_tube('M252.4 301 L252.4 290 Q252.4 284 246 284 Q240 284 240 290 L240 296.6', bronze, 2.6),
    R(254, 287, 9, 3, hin, { rx: 1.5, sw: 0.9 }),
    E(240, 297.4, 2.4, 1.1, shade(bronze, 0.25), { sw: 0.9 }),
  ].join('');
  const steamCup = steamWisp(307, 304, 8, HI, 'fgx-steam-b', 1.2);
  const towel = [
    R(180, 329.6, 22, 6.6, '#A8D4F4', { rx: 2, sw: 1.1 }),
    L(186, 330.4, 186, 335.4, { stroke: HI, sw: 1.1, so: 0.8 }),
    L(195, 330.4, 195, 335.4, { stroke: HI, sw: 1.1, so: 0.8 }),
  ].join('');
  return {
    full,
    backOver: backOver + steamCup,
    frontOver: towel,
    spout: [240, 298.4, 315.6, 2.4],
    hit: [232, 279, 34, 28],
    foam: [[214, 330], [290, 330]],
  };
}

function bathTub_t2(wc) {
  const stones = ['#F4C6CF', '#EBB2BF', '#F8DCE1', '#E2BCC4', '#F1CFC9'];
  const jit = [0, 2, -1, 1, -2];
  const stone = (x, y, rx, ry, i, sw = SW) => {
    const c = stones[i % 5];
    return [
      E(x, y, rx + jit[i % 5] * 0.5, ry, c, { sw }),
      hiLn(`M${f1(x - rx * 0.6)} ${f1(y - ry * 0.25)} Q${f1(x - rx * 0.4)} ${f1(y - ry * 0.75)} ${f1(x)} ${f1(y - ry * 0.8)}`, 1, 0.75),
      i % 3 === 0 ? P(`M${f1(x + rx * 0.15)} ${f1(y - ry * 0.3)} L${f1(x + rx * 0.45)} ${f1(y - ry * 0.05)} L${f1(x + rx * 0.2)} ${f1(y + ry * 0.35)} Z`, lift(c, 0.45), { ns: true }) : '',
    ].join('');
  };
  const ringPt = (deg) => {
    const a = (deg * Math.PI) / 180;
    return [250 + Math.cos(a) * 80, 322 + Math.sin(a) * 18];
  };
  const backStones = [172, 196, 220, 244, 270, 296, 320, 346, 368].map((deg, i) => {
    const [x, y] = ringPt(deg);
    return stone(x, y, 12, 7, i, SW2 + 0.2);
  });
  const frontRim = [14, 38, 62, 90, 118, 142, 166].map((deg, i) => {
    const [x, y] = ringPt(deg);
    return stone(x, y + 1, 14, 8, i + 2);
  });
  const rowA = [180, 206, 233, 260, 287, 314].map((x, i) => stone(x, 354, 15, 9.5, i + 1));
  const rowB = [188, 218, 249, 280, 311].map((x, i) => stone(x, 371, 17, 10.5, i + 3));
  const full = [
    shadowE(250, 382, 86, 4.6),
    P('M170 322 Q168 360 186 381 L314 381 Q332 360 330 322 Z', deep('#E2BCC4', 0.25), { sw: SW2 }),
    backStones.join(''),
    E(250, 323, 70, 12, wc, { op: 0.88, sw: SW2 }),
    hiLn('M204 318 Q216 316.6 228 318 M272 318 Q284 316.6 296 318', 1, 0.6),
    rowA.join(''),
    rowB.join(''),
    frontRim.join(''),
  ].join('');
  // bamboo kakei spout from the back
  const bam = '#A9C97E';
  const backOver = [
    R(258, 279, 8, 31, bam, { rx: 2 }),
    L(258.6, 290, 265.4, 290, { stroke: shade(bam, 0.35), sw: 1 }),
    L(258.6, 301, 265.4, 301, { stroke: shade(bam, 0.35), sw: 1 }),
    E(262, 279.4, 4, 1.4, lift(bam, 0.3), { sw: 1 }),
    P('M259 283 L236.6 287.6 L236.6 292.8 L259 288.4 Z', bam, { sw: 1.3 }),
    L(248, 285.6, 248, 290.6, { stroke: shade(bam, 0.35), sw: 1 }),
    E(236.6, 290.2, 1.7, 2.7, lift(bam, 0.35), { sw: 1 }),
    hiLn('M256 285 L240 288.3', 0.9, 0.6),
  ].join('');
  const tray = [
    E(0, 0, 13, 3.6, '#E9C79A', { sw: 1.2 }),
    E(0, -0.6, 10.6, 2.4, lift('#E9C79A', 0.3), { sw: 0.8 }),
    C(-5, -3, 1.9, '#F58FA6', { sw: 0.8 }),
    C(-2, -3.6, 1.9, '#F58FA6', { sw: 0.8 }),
    C(-3.5, -1.6, 1.9, '#F58FA6', { sw: 0.8 }),
    C(-3.5, -2.8, 1, '#FFD658', { ns: true }),
    R(3, -6, 6, 5, '#FFF3DF', { rx: 1.2, sw: 0.9 }),
    E(6, -6, 3, 0.9, '#C9DDA0', { sw: 0.6 }),
  ].join('');
  const petals = [[238, 331], [282, 332.4], [316, 330]].map(([x, y]) => E(x, y, 2, 1, '#F7A9BC', { sw: 0.6 })).join('');
  return {
    full,
    backOver,
    frontOver: anim(194, 331.2, 'fgx-bob', tray) + petals,
    spout: [236.6, 292, 315.2, 2.4],
    hit: [230, 276, 38, 30],
    foam: [[214, 331], [300, 331]],
  };
}

function bathTub_t3(wc, ctx) {
  const hin = '#F0DDBA';
  const cedar = '#C47E5A';
  const linen = '#FFF8EC';
  const paper = '#FFE6B0';
  const seams = [];
  for (let x = 178; x < 334; x += 12) seams.push(`M${x} 341 L${x} 366`);
  const full = [
    shadowR(166, 378, 168, 7, 3),
    R(166, 340, 168, 30, hin),
    grain(seams.join(' ')),
    R(167, 362, 166, 6.6, shade(hin, 0.1), { ns: true }),
    box(184, 366, 132, 5, 13, { top: lift(hin, 0.25), front: shade(hin, 0.04) }, { rx: 1.5 }),
    grain('M196 377 L304 377', { so: 0.3 }),
    R(166, 300, 168, 40, lift(hin, 0.3)),
    grain('M168 305 L332 305 M168 337 L332 337', { so: 0.3 }),
    R(180, 307, 140, 28, cedar, { rx: 2 }),
    R(184, 310, 132, 24, deep(cedar, 0.28), { sw: SW2 }),
    R(185, 314.4, 130, 19, wc, { op: 0.88, ns: true }),
    L(185, 314.4, 315, 314.4, { stroke: shade(wc, 0.3), sw: 0.9 }),
    hiLn('M198 320 L214 320 M286 320 L302 320', 1, 0.55),
    hiLn('M169 302.4 L331 302.4', 1.2, 0.8),
    hiLn('M169 338.4 L331 338.4', 1.1, 0.7),
  ].join('');
  // posts, beam, drapes, lanterns, hinoki spout
  const drapeL = 'M166 253 L196 253 Q190 272 176 285 Q186 296 188 305 L167 305 Z';
  const drapeR = 'M334 253 L304 253 Q310 272 324 285 Q314 296 312 305 L333 305 Z';
  const lantern = (x) =>
    [
      L(x, 252, x, 261.4, { sw: 0.9 }),
      C(x, 272, 15, '#FFE2A0', { ns: true, op: 0.26, cls: 'fgx-flicker' }),
      E(x, 272, 8.4, 10.4, paper),
      grain(`M${x - 7.6} 268 Q${x} 270 ${x + 7.6} 268 M${x - 8.2} 273 Q${x} 275 ${x + 8.2} 273 M${x - 7.2} 278 Q${x} 280 ${x + 7.2} 278`, { so: 0.4 }),
      R(x - 4, 260.4, 8, 3, deep(cedar, 0.2), { rx: 1, sw: 1 }),
      R(x - 4, 281, 8, 3, deep(cedar, 0.2), { rx: 1, sw: 1 }),
      L(x, 284, x, 289, { stroke: '#F28C7A', sw: 1.2 }),
    ].join('');
  const backOver = [
    R(168, 252, 6, 54, cedar, { rx: 1.5 }),
    R(326, 252, 6, 54, cedar, { rx: 1.5 }),
    R(162, 246, 176, 7, cedar, { rx: 2 }),
    hiLn('M166 248 L334 248', 1, 0.6),
    P(drapeL, linen, { op: 0.48, sw: SW2 }),
    P(drapeR, linen, { op: 0.48, sw: SW2 }),
    grain('M180 256 Q178 272 172 284 M188 256 Q184 274 176 286 M176 290 Q180 298 180 304 M320 256 Q322 272 328 284 M312 256 Q316 274 324 286 M324 290 Q320 298 320 304', { so: 0.32 }),
    E(171, 286, 5, 2.2, '#F28C7A', { sw: 0.9 }),
    E(329, 286, 5, 2.2, '#F28C7A', { sw: 0.9 }),
    lantern(198),
    lantern(302),
    // hinoki block spout on the back deck edge
    box(242, 294, 16, 4, 7, { top: lift(hin, 0.2), front: shade(hin, 0.12) }, { rx: 1 }),
    R(245.6, 302.6, 8.8, 2.4, deep(hin, 0.45), { rx: 0.8, sw: 0.8 }),
  ].join('');
  const towels = [
    E(318, 337, 6, 3.4, '#F6B8C8', { sw: 1.1 }),
    E(318, 337, 2, 1.2, shade('#F6B8C8', 0.2), { sw: 0.7 }),
    E(328, 336, 5, 3, '#FFF3DF', { sw: 1.1 }),
    E(328, 336, 1.7, 1, shade('#FFF3DF', 0.2), { sw: 0.7 }),
  ].join('');
  const petals = [[204, 331], [236, 332.4], [276, 331.6], [300, 330.8]].map(([x, y], i) => E(x, y, 2.1, 1, i % 2 ? '#FFE08A' : '#F7A9BC', { sw: 0.6 })).join('');
  const candle = [R(174, 330, 5, 6, '#FFF3DF', { sw: 1 }), anim(176.5, 329.6, 'fgx-flicker', P('M0 0 Q-1.6 -2.4 0 -5 Q1.6 -2.4 0 0 Z', '#FFC864', { sw: 0.7 }))].join('');
  return {
    full,
    backOver,
    frontOver: towels + petals + candle,
    spout: [250, 305, 315.4, 6],
    hit: [236, 288, 28, 22],
    foam: [[204, 331], [296, 331]],
  };
}

function fg_bath_tub(t, ctx = {}) {
  const boost = Boolean(ctx.steamBoost);
  const wc = resolveColor(ctx.bathColor, null, ['#BEE3EC', '#CFE6D6', '#F2D4DC', '#BCDFE4'][t]);
  const steamC = mix(wc, HI, 0.35);
  const p = [bathTub_t0, bathTub_t1, bathTub_t2, bathTub_t3][t](wc, ctx);
  const [sx, sy, wy, sw] = p.spout;
  const backFx = fxPart(
    'steamBoost',
    [
      whenOpen(
        [
          bathTub_stream(sx, sy, wy, sw),
          steamWisp(sx - 14, 310, 16, steamC, 'fgx-steam-b', 2.2),
          steamWisp(sx + 14, 309, 14, HI, 'fgx-steam', 1.6),
        ].join('')
      ),
      whenClosed(C(sx, sy + 2.4, 1, '#E4F5FA', { sw: 0.6 })),
    ].join(''),
    boost
  );
  const bub = [
    [196, 325, 3, '#F6B8C8', 'fgx-bubble'],
    [236, 327, 2.2, '#A8D4F4', 'fgx-bubble-b'],
    [268, 326, 2.6, '#B89AF6', 'fgx-bubble'],
    [306, 324, 3.2, '#92D4C0', 'fgx-bubble-b'],
    [252, 321, 1.8, '#FFD658', 'fgx-bubble-b'],
    [184, 318, 2, '#B89AF6', 'fgx-bubble-b'],
    [318, 316, 2.2, '#F6B8C8', 'fgx-bubble'],
  ];
  const foam = p.foam
    .map(([x, y]) =>
      [C(x - 5, y + 0.6, 3.2, HI, { sw: 0.8, so: 0.7 }), C(x, y - 0.6, 3.8, HI, { sw: 0.8, so: 0.7 }), C(x + 5, y + 0.8, 3, HI, { sw: 0.8, so: 0.7 })].join('')
    )
    .join('');
  const frontFx = fxPart(
    'steamBoost',
    [
      whenOpen(
        [
          foam,
          bub.map(([x, y, r, rim, cls]) => anim(x, y, cls, bathTub_bubble(r, rim))).join(''),
          steamWisp(190, 320, 20, steamC, 'fgx-steam', 2.6),
          steamWisp(312, 318, 22, steamC, 'fgx-steam-b', 2.6),
          steamWisp(200, 316, 14, HI, 'fgx-steam-b', 1.5),
          steamWisp(300, 314, 14, HI, 'fgx-steam', 1.5),
        ].join('')
      ),
      whenClosed(steamWisp(304, 320, 10, HI, 'fgx-steam', 1.3)),
    ].join(''),
    boost
  );
  const hit = showFxHits(ctx) ? hitFx(p.hit[0], p.hit[1], p.hit[2], p.hit[3], 'bath', 'steamBoost', 'Run a steamy bubble bath', 'woodClick', 'sparkles', boost) : '';
  return {
    back: clipY(p.full, 328, 'top') + p.backOver + backFx,
    front: clipY(p.full, 328, 'bottom') + p.frontOver + frontFx + hit,
  };
}
function fgBounds_bath_tub(t) {
  return [
    [166, 280, 168, 105],
    [170, 279, 160, 106],
    [164, 276, 172, 109],
    [160, 244, 180, 141],
  ][t];
}

// ---------------------------------------------------------------------------
// Fragment: frag-props
// ---------------------------------------------------------------------------
// ============================================================================
// FIXED ACCENT PROPS (10) - absolute room coordinates matching room-layout.js
// ============================================================================

const PROP_OAK = '#E6C08E';
const PROP_OAK_FRONT = '#D5A672';
const PROP_WALNUT = '#A87350';
const PROP_BRASS = '#E5B25D';
const PROP_IRON = '#5E4E50';

function propChessPiece_(kind, x, baseY, light) {
  const fill = light ? '#FFF6E6' : '#7A4E36';
  const o = { sw: 0.9 };
  const base = R(x - 2.2, baseY - 1.4, 4.4, 1.4, fill, { rx: 0.6, ...o });
  if (kind === 'pawn') {
    return `${P(`M${f1(x - 1.4)} ${f1(baseY - 1.4)} L${f1(x - 0.7)} ${f1(baseY - 3.6)} L${f1(x + 0.7)} ${f1(baseY - 3.6)} L${f1(x + 1.4)} ${f1(baseY - 1.4)} Z`, fill, o)}${base}${C(x, baseY - 4.6, 1.3, fill, o)}`;
  }
  if (kind === 'rook') {
    return `${R(x - 1.5, baseY - 5.4, 3, 4, fill, o)}${P(`M${f1(x - 2)} ${f1(baseY - 5.4)} L${f1(x - 2)} ${f1(baseY - 7)} L${f1(x - 0.9)} ${f1(baseY - 7)} L${f1(x - 0.9)} ${f1(baseY - 6.2)} L${f1(x + 0.9)} ${f1(baseY - 6.2)} L${f1(x + 0.9)} ${f1(baseY - 7)} L${f1(x + 2)} ${f1(baseY - 7)} L${f1(x + 2)} ${f1(baseY - 5.4)} Z`, fill, o)}${base}`;
  }
  if (kind === 'knight') {
    return `${P(`M${f1(x - 1.6)} ${f1(baseY - 1.4)} L${f1(x - 1.2)} ${f1(baseY - 4.6)} C${f1(x - 1.4)} ${f1(baseY - 6.8)} ${f1(x + 0.4)} ${f1(baseY - 8)} ${f1(x + 1.8)} ${f1(baseY - 6.6)} L${f1(x + 0.6)} ${f1(baseY - 5.6)} L${f1(x + 1.6)} ${f1(baseY - 1.4)} Z`, fill, o)}${base}`;
  }
  if (kind === 'queen') {
    return `${P(`M${f1(x - 1.6)} ${f1(baseY - 1.4)} L${f1(x - 1)} ${f1(baseY - 6.4)} L${f1(x + 1)} ${f1(baseY - 6.4)} L${f1(x + 1.6)} ${f1(baseY - 1.4)} Z`, fill, o)}${base}${C(x, baseY - 7.6, 1.2, fill, o)}${C(x, baseY - 9.2, 0.5, PROP_BRASS, { ns: true })}`;
  }
  // king
  return `${P(`M${f1(x - 1.7)} ${f1(baseY - 1.4)} L${f1(x - 1.1)} ${f1(baseY - 7)} L${f1(x + 1.1)} ${f1(baseY - 7)} L${f1(x + 1.7)} ${f1(baseY - 1.4)} Z`, fill, o)}${base}${L(x, baseY - 7, x, baseY - 10.2, { sw: 0.9 })}${L(x - 1.2, baseY - 8.8, x + 1.2, baseY - 8.8, { sw: 0.9 })}`;
}

function propCheckerBoard_(x, y, w, h, cols, rows, light = '#FFF1DA', dark = '#9C6A48') {
  const cw = w / cols;
  const rh = h / rows;
  const cells = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if ((r + c) % 2 === 1) cells.push(`<rect x="${f1(x + c * cw)}" y="${f1(y + r * rh)}" width="${f1(cw)}" height="${f1(rh)}" fill="${dark}"/>`);
    }
  }
  return `${R(x, y, w, h, light, { sw: SW2 })}${cells.join('')}${R(x, y, w, h, 'none', { sw: SW2 })}`;
}

function propBentwoodChair_(backX, seatCx, seatY, floorY, dir, wood) {
  // dir = 1 when chair back is on the left (sitter faces right), -1 mirrored
  const bx2 = backX + dir * 9;
  return [
    L(seatCx - dir * 9, seatY + 2, seatCx - dir * 11, floorY, { sw: SW }),
    L(seatCx + dir * 9, seatY + 2, seatCx + dir * 11, floorY, { sw: SW }),
    L(seatCx - dir * 9, seatY + 2, seatCx - dir * 11, floorY, { sw: 0.9, stroke: wood }),
    L(seatCx + dir * 9, seatY + 2, seatCx + dir * 11, floorY, { sw: 0.9, stroke: wood }),
    P(`M${f1(backX)} ${f1(seatY + 1)} L${f1(backX)} ${f1(seatY - 26)} C${f1(backX)} ${f1(seatY - 33)} ${f1(bx2)} ${f1(seatY - 33)} ${f1(bx2)} ${f1(seatY - 26)} L${f1(bx2)} ${f1(seatY + 1)}`, 'none', { sw: 3.6 }),
    P(`M${f1(backX)} ${f1(seatY + 1)} L${f1(backX)} ${f1(seatY - 26)} C${f1(backX)} ${f1(seatY - 33)} ${f1(bx2)} ${f1(seatY - 33)} ${f1(bx2)} ${f1(seatY - 26)} L${f1(bx2)} ${f1(seatY + 1)}`, 'none', { sw: 1.6, stroke: wood }),
    E(seatCx, seatY, 12, 3.6, lift(wood, 0.2), { sw: SW2 }),
    E(seatCx, seatY + 1.6, 12, 3.6, 'none', { sw: 0, ns: true }),
  ].join('');
}

// 1. office_desks (46,188,308,68) - base layer couple studio desks + shared drawer
function fgProp_office_desks(ctx = {}) {
  const top = '#EBCB9E';
  const front = '#D7AA74';
  const leg = '#C89564';
  const open = Boolean(ctx.drawerOpen);
  const stool = (cx, cushion) =>
    [
      L(cx - 8, 252, cx - 10, 259, { sw: SW }),
      L(cx + 8, 252, cx + 10, 259, { sw: SW }),
      R(cx - 13, 247.5, 26, 5, shade(PROP_OAK, 0.08), { rx: 2.5, sw: SW2 }),
      E(cx, 247, 13, 3.8, cushion, { sw: SW2 }),
      hiLn(`M${cx - 7} 245.8 L${cx + 4} 245.6`, 1, 0.7),
    ].join('');
  const drawerTray = whenOpen(
    [
      R(183, 222.5, 34, 10, shade(front, 0.28), { rx: 1.5, sw: SW2 }),
      R(185, 224.2, 30, 6.8, '#F8EEDC', { ns: true, rx: 1 }),
      C(189.5, 227.6, 3.2, '#F6AEC0', { sw: 0.9 }),
      C(189.5, 227.6, 1.1, '#F8EEDC', { sw: 0.7 }),
      C(195.8, 228.2, 2.7, '#A9D8C2', { sw: 0.9 }),
      C(195.8, 228.2, 0.9, '#F8EEDC', { sw: 0.7 }),
      R(200.2, 222.6, 2.8, 4.4, '#8A5A3C', { rx: 1.2, sw: 0.8 }),
      C(201.6, 228.4, 2.5, PROP_BRASS, { sw: 0.9 }),
      R(205, 224.6, 10.5, 6.6, '#FFF7EA', { rx: 0.6, sw: 0.9 }),
      P('M205 224.8 L210.25 228.4 L215.5 224.8', 'none', { sw: 0.8 }),
      L(207.6, 224.6, 207.6, 231.2, { sw: 0.8, stroke: '#C9A06A' }),
      C(210.25, 228.2, 1.5, '#E06A7C', { sw: 0.7 }),
    ].join('')
  );
  const drawer = fxPart(
    'drawerOpen',
    [
      drawerTray,
      R(182, 232, 36, 11, lift(front, 0.2), { rx: 2, sw: SW2 }),
      hiLn('M185 234 L215 234', 1, 0.6),
      R(195, 236.3, 10, 2.6, PROP_BRASS, { rx: 1.3, sw: 0.9 }),
    ].join(''),
    open,
    'fx-drawer'
  );
  return g(
    [
      shadowR(44, 251, 312, 8, 4),
      R(54, 196, 292, 9, shade(top, 0.08), { rx: 2, sw: SW2 }),
      grain('M60 200.5 L340 200.5'),
      R(50, 226, 8, 28, leg, { rx: 1.5, sw: SW2 }),
      R(342, 226, 8, 28, leg, { rx: 1.5, sw: SW2 }),
      hiLn('M52.5 229 L52.5 250', 1, 0.5),
      hiLn('M344.5 229 L344.5 250', 1, 0.5),
      L(58, 247, 176, 247, { sw: SW2, stroke: shade(leg, 0.1) }),
      L(224, 247, 342, 247, { sw: SW2, stroke: shade(leg, 0.1) }),
      R(176, 226, 48, 28, front, { rx: 2 }),
      R(177, 248, 46, 5, shade(front, 0.16), { ns: true, rx: 1 }),
      R(181, 231, 38, 13, deep(front, 0.5), { rx: 1.5, sw: SW2 }),
      R(181, 245.5, 38, 6.5, lift(front, 0.1), { rx: 1.2, sw: SW2 }),
      C(200, 248.8, 1.1, PROP_BRASS, { sw: 0.7 }),
      box(46, 204, 308, 17, 7, { top, front }, { rx: 3, bandH: 2 }),
      grain('M60 209 C110 207.5 160 210.5 196 208.6 M206 210 C250 208 300 211 340 209'),
      grain('M70 215.5 C120 214 170 216.5 194 215 M210 216 C260 214.5 310 217 336 215.5'),
      L(200, 204.6, 200, 220.6, { sw: 0.9, stroke: GRAIN, so: 0.6 }),
      R(78, 222.6, 46, 4.4, lift(front, 0.12), { rx: 1, sw: 0.9 }),
      R(276, 222.6, 46, 4.4, lift(front, 0.12), { rx: 1, sw: 0.9 }),
      C(101, 224.8, 0.9, PROP_BRASS, { ns: true }),
      C(299, 224.8, 0.9, PROP_BRASS, { ns: true }),
      drawer,
      stool(112, '#C9E0B8'),
      stool(288, '#F7C6D2'),
      showFxHits(ctx) ? hitFx(178, 228, 44, 24, 'office', 'drawerOpen', 'Shared Supply Drawer: Peek Inside', 'woodClick', 'sparkles', open) : '',
    ].join(''),
    'fg-prop-office-desks'
  );
}
function fgPropBounds_office_desks() {
  return [44, 194, 312, 66];
}

// 2. kitchen_breakfast_table (258,324,116,74)
function fgProp_kitchen_breakfast_table() {
  const wood = '#D9A671';
  const cloth = '#FFF3DC';
  const gingham = '#F3B9A6';
  return g(
    [
      shadowE(320, 395, 50, 4.5),
      propBentwoodChair_(264, 284, 366, 395, 1, wood),
      propBentwoodChair_(376, 356, 366, 395, -1, wood),
      R(316.5, 352, 7, 38, shade(wood, 0.05), { rx: 2 }),
      hiLn('M318.5 356 L318.5 386', 1, 0.55),
      P('M303 395 C308 389 314 388 320 388 C326 388 332 389 337 395', lift(wood, 0.1), { sw: SW }),
      E(320, 347.5, 35, 10, shade(cloth, 0.12)),
      P('M285 346 L285 352 C289 357 294 352 298 357 C302 352 307 358 311 353 C315 358 320 353 324 358 C328 353 333 358 337 353 C341 357 346 352 350 357 C353 353 355 353 355 351 L355 346 Z', cloth, { sw: SW2 }),
      grain('M290 353.5 C300 355 340 355 350 353.5', { stroke: '#E07C82', so: 0.6, sw: 1.1 }),
      E(320, 344, 35, 10, cloth),
      P('M296 340 L344 340 M291 345 L349 345 M300 349.5 L340 349.5', 'none', { stroke: gingham, sw: 2.2, so: 0.55, ns: false }),
      P('M306 336 L301 352 M320 335 L320 353 M334 336 L339 352', 'none', { stroke: gingham, sw: 2.2, so: 0.55 }),
      hiLn('M292 340 C300 336 312 334.6 322 334.6', 1.2, 0.7),
      // teapot
      E(305, 338.5, 7.5, 5.5, '#F7C3CF', { sw: SW2 }),
      P('M297.5 338 C294 336.5 293 334 294 332.5', 'none', { sw: SW2 }),
      P('M312 336 C316 336 316 341 312.4 341', 'none', { sw: SW2 }),
      E(305, 333.4, 4, 1.6, lift('#F7C3CF', 0.3), { sw: 0.9 }),
      C(305, 331.4, 1.2, PROP_BRASS, { sw: 0.8 }),
      hiLn('M301 336.5 L303 335.2', 1, 0.7),
      // scones plate
      E(319, 345, 8, 2.6, '#FFFDF7', { sw: 0.9 }),
      P('M313.5 344.5 C314 341 318 340.5 319.5 344.5 Z', '#E8B26E', { sw: 0.9 }),
      P('M318.5 344.6 C319.5 341.2 323.5 341 324.5 344.6 Z', '#EEC07C', { sw: 0.9 }),
      C(319, 341.6, 1, '#E0566C', { ns: true }),
      // boba cup
      P('M329.5 333 L337.5 333 L336.6 343 L330.4 343 Z', '#F2CFA6', { sw: SW2 }),
      E(333.5, 333, 4, 1.3, '#FFFDF7', { sw: 0.9 }),
      C(332, 341, 0.9, INK, { ns: true }),
      C(334.6, 340.6, 0.9, INK, { ns: true }),
      L(334.5, 328.5, 333.5, 333, { sw: 1.5, stroke: '#F58FA6' }),
      // mug
      R(341, 338, 6, 6, '#BFDDF0', { rx: 1.4, sw: 0.9 }),
      P('M347 339.5 C349 339.5 349 342.5 347 342.5', 'none', { sw: 0.8 }),
      steamWisp(344, 336, 8, HI, 'fgx-steam', 1.3),
      steamWisp(305, 330, 9, HI, 'fgx-steam-b', 1.4),
    ].join(''),
    'fg-prop-kitchen-breakfast-table'
  );
}
function fgPropBounds_kitchen_breakfast_table() {
  return [256, 322, 128, 78];
}

// 3. living_hifi_jukebox (16,314,62,56)
function fgProp_living_hifi_jukebox(ctx = {}) {
  const top = '#C99467';
  const front = PROP_WALNUT;
  const playing = Boolean(ctx.playing);
  return g(
    [
      shadowE(47, 369.5, 30, 3.6),
      P('M26 359 L23 369', 'none', { sw: 2.6 }),
      P('M68 359 L71 369', 'none', { sw: 2.6 }),
      P('M26 359 L23 369', 'none', { sw: 1.2, stroke: shade(front, 0.2) }),
      P('M68 359 L71 369', 'none', { sw: 1.2, stroke: shade(front, 0.2) }),
      box(19, 320, 56, 10, 30, { top, front }, { rx: 3 }),
      grain('M24 324 L70 324 M24 327 L64 327'),
      R(23, 334, 25, 21, '#EBDDC4', { rx: 3, sw: SW2 }),
      grain('M26 338 L45 338 M26 341.5 L45 341.5 M26 345 L45 345 M26 348.5 L45 348.5 M26 352 L45 352', { so: 0.5 }),
      R(52, 334, 19, 8, '#FFF1C8', { rx: 2, sw: SW2 }),
      L(55, 336.5, 68, 336.5, { sw: 0.7, stroke: GRAIN }),
      L(61, 334.6, 60, 341.2, { sw: 1, stroke: '#E0566C' }),
      C(56.5, 349.5, 3, PROP_BRASS, { sw: SW2 }),
      C(66.5, 349.5, 3, PROP_BRASS, { sw: SW2 }),
      L(56.5, 349.5, 56.5, 347, { sw: 0.8 }),
      L(66.5, 349.5, 68, 347.6, { sw: 0.8 }),
      E(38, 324.6, 12, 3.6, '#4E3F46', { sw: SW2 }),
      E(38, 324.6, 7.5, 2.2, 'none', { sw: 0.6, stroke: '#8C7A82' }),
      C(38, 324.6, 1.8, '#F29AA6', { sw: 0.7 }),
      P('M58 322 L54 323.6 L46 325', 'none', { sw: 1.1 }),
      C(58.6, 322, 1.6, '#D8C6AE', { sw: 0.8 }),
      C(66, 323.6, 1.5, playing ? '#8CE28A' : '#C9B9A2', { sw: 0.7, cls: playing ? 'fgx-twinkle' : '' }),
      hiLn('M27 333 C30 331.5 38 331.5 44 331.6', 1.1, 0.6),
      playing ? anim(0, 0, 'fgx-glow', E(38, 324.6, 15, 5, '#FFE27A', { ns: true, op: 0.2 })) : '',
    ].join(''),
    'fg-prop-living-hifi'
  );
}
function fgPropBounds_living_hifi_jukebox() {
  return [16, 314, 62, 58];
}

// 4. living_chess_table (314,336,72,62) carved walnut tripod pedestal + Staunton set + 2 stools
function fgProp_living_chess_table() {
  const wal = '#9A6646';
  const walTop = '#B47D57';
  const oak = '#E2B583';
  const stoolMk = (cx) =>
    [
      L(cx - 5, 383, cx - 7, 396, { sw: SW }),
      L(cx + 5, 383, cx + 7, 396, { sw: SW }),
      L(cx, 384, cx, 397, { sw: SW }),
      L(cx - 5.5, 391, cx + 5.5, 391, { sw: 0.9 }),
      E(cx, 382.4, 9, 2.6, shade(oak, 0.12), { sw: SW2 }),
      E(cx, 380.6, 9, 2.8, oak, { sw: SW2 }),
      hiLn(`M${cx - 5} 380 L${cx + 2} 379.6`, 0.9, 0.7),
    ].join('');
  const back = ['rook', 'knight', 'king', 'queen', 'pawn'];
  const pieces = [];
  back.forEach((k, i) => pieces.push(propChessPiece_(k, 333 + i * 8.5, 349.6, false)));
  [0, 1, 2].forEach((i) => pieces.push(propChessPiece_('pawn', 337 + i * 10, 353.2, i === 1)));
  ['pawn', 'queen', 'king', 'knight', 'rook'].forEach((k, i) => pieces.push(propChessPiece_(k, 333 + i * 8.5, 357, true)));
  return g(
    [
      shadowE(350, 396, 36, 4.2),
      P('M350 384 C344 388 338 391 333 396', 'none', { sw: 3.4 }),
      P('M350 384 C356 388 362 391 367 396', 'none', { sw: 3.4 }),
      P('M350 384 C350 389 350.5 393 350 397', 'none', { sw: 3.4 }),
      P('M350 384 C344 388 338 391 333 396', 'none', { sw: 1.6, stroke: wal }),
      P('M350 384 C356 388 362 391 367 396', 'none', { sw: 1.6, stroke: wal }),
      P('M350 384 C350 389 350.5 393 350 397', 'none', { sw: 1.6, stroke: wal }),
      P('M346 362 L354 362 C356 368 352 371 354.5 376 C356.5 380 354 384 350 385 C346 384 343.5 380 345.5 376 C348 371 344 368 346 362 Z', wal, { sw: SW }),
      hiLn('M347.8 365 C347 369 349.4 372 347.6 376', 1, 0.5),
      L(345.6, 376, 354.4, 376, { sw: 0.9 }),
      R(322, 357.5, 56, 5, shade(walTop, 0.16), { rx: 1.5 }),
      R(322, 343, 56, 15, walTop, { rx: 2.5 }),
      grain('M324 360 L376 360'),
      propCheckerBoard_(328, 345, 44, 11, 8, 4, '#FFF1DA', '#8E5E40'),
      hiLn('M325 344.4 L375 344.4', 1, 0.6),
      pieces.join(''),
      stoolMk(323),
      stoolMk(377),
    ].join(''),
    'fg-prop-living-chess'
  );
}
function fgPropBounds_living_chess_table() {
  return [312, 336, 76, 63];
}

// 5. living_pet_pouf (28,384,50,30)
function fgProp_living_pet_pouf() {
  const knit = '#F4C7B6';
  return g(
    [
      shadowE(53, 411.5, 26, 3.4),
      P('M31 393 C28 399 29 406 34 409.6 C42 413.6 64 413.6 72 409.6 C77 406 78 399 75 393 Z', knit),
      P('M30.6 403 C32 408.6 38 411 53 411.4 C68 411 74 408.6 75.4 403 C75 407.6 72.6 410 68 411.6 C60 413.6 46 413.6 38 411.6 C33.4 410 31 407.6 30.6 403 Z', shade(knit, 0.18), { ns: true }),
      grain('M37 397 C35 402 36 406 38 409.6 M44 398 C43 403 43.4 407 44.6 411 M51 398.4 C50.6 403 50.6 407.6 51 411.6 M58 398.4 C58.4 403 58.4 407.6 58 411.4 M65 398 C66 403 65.6 407 64.4 410.8 M71 397 C73 402 72 406 70 409.4', { so: 0.42 }),
      E(53, 392.6, 22.4, 7, lift(knit, 0.32)),
      P('M36 392.6 C40 388.8 66 388.8 70 392.6', 'none', { sw: 0.9, stroke: GRAIN, so: 0.5, a: { 'stroke-dasharray': '1.6 1.8' } }),
      grain('M53 392.6 L43 389.6 M53 392.6 L63 389.6 M53 392.6 L44 396.2 M53 392.6 L62 396.2', { so: 0.32 }),
      C(53, 392.6, 1.8, '#E58BA0', { sw: 0.9 }),
      heart(66.5, 404.5, 0.6, '#F58FA6', { sw: 0.8 }),
      hiLn('M38 390.2 C42 388.2 48 387.6 52 387.6', 1.1, 0.8),
      hiLn('M33.4 398 C33 401.6 33.8 404.6 35.4 406.6', 1, 0.6),
    ].join(''),
    'fg-prop-living-pouf'
  );
}
function fgPropBounds_living_pet_pouf() {
  return [26, 386, 54, 30];
}

// 6. bakery_jukebox (20,334,54,78) vintage arched jukebox
function fgProp_bakery_jukebox(ctx = {}) {
  const cream = '#FFF1DC';
  const berry = '#E88FA4';
  const playing = ctx.playing !== false;
  const bubbles = (x) =>
    [
      R(x, 362, 3.4, 40, '#FFE9A8', { rx: 1.7, sw: 0.9 }),
      anim(x + 1.7, 396, 'fgx-bubble', C(0, 0, 1, HI, { sw: 0.5 })),
      anim(x + 1.7, 384, 'fgx-bubble-b', C(0, 0, 0.9, HI, { sw: 0.5 })),
    ].join('');
  return g(
    [
      shadowE(47, 411, 30, 3.6),
      P('M22 410 L22 360 C22 343 33 336 47 336 C61 336 72 343 72 360 L72 410 Z', cream),
      P('M22 360 C22 343 33 336 47 336 C61 336 72 343 72 360 L65 360 C65 348 57 342.5 47 342.5 C37 342.5 29 348 29 360 Z', berry, { sw: SW2 }),
      R(22, 360, 7, 50, berry, { sw: SW2 }),
      R(65, 360, 7, 50, berry, { sw: SW2 }),
      bubbles(23.8),
      bubbles(66.8),
      P('M31 372 L31 361 C31 350 38 345.5 47 345.5 C56 345.5 63 350 63 361 L63 372 Z', '#C3E6DA', { sw: SW2 }),
      playing ? anim(0, 0, 'fgx-glow', P('M33 371 L33 361.5 C33 352 39 348 47 348 C55 348 61 352 61 361.5 L61 371', 'none', { stroke: '#FFB36B', sw: 2.4, so: 0.7 })) : '',
      E(47, 365.5, 10, 3.4, '#5C4A52', { sw: 0.9 }),
      C(47, 365.5, 1.6, '#FFD27A', { sw: 0.6 }),
      grain('M36 356 L58 356 M37 359.5 L57 359.5', { so: 0.5 }),
      R(30, 374, 34, 10, '#FFF9EE', { rx: 2, sw: SW2 }),
      [0, 1, 2, 3, 4].map((i) => R(33 + i * 6, 377, 4, 4, ['#F6AEC0', '#FFE27A', '#A9D8C2', '#BFD3F6', '#F6AEC0'][i], { rx: 1, sw: 0.7 })).join(''),
      R(30, 386.5, 34, 17, '#E8C9A0', { rx: 4, sw: SW2 }),
      grain('M35 389 L35 401 M39.5 389 L39.5 401 M44 389 L44 401 M48.5 389 L48.5 401 M53 389 L53 401 M57.5 389 L57.5 401', { so: 0.55 }),
      R(20, 404.5, 54, 6.5, '#C98F67', { rx: 2 }),
      sparkle(47, 339.6, 2.4, '#FFE27A'),
      hiLn('M25.5 362 L25.5 360 C25.5 350 30 344 36 340.5', 1.1, 0.75),
    ].join(''),
    'fg-prop-bakery-jukebox'
  );
}
function fgPropBounds_bakery_jukebox() {
  return [18, 334, 58, 80];
}

// 7. bakery_chess_bistro (322,334,62,64)
function fgProp_bakery_chess_bistro() {
  const marble = '#F8F1E6';
  const pieces = [];
  ['rook', 'king', 'queen', 'knight'].forEach((k, i) => pieces.push(propChessPiece_(k, 347 + i * 6.4, 353.4, false)));
  ['pawn', 'knight', 'king', 'rook'].forEach((k, i) => pieces.push(propChessPiece_(k, 347 + i * 6.4, 359.6, true)));
  return g(
    [
      shadowE(353, 396, 31, 4),
      propBentwoodChair_(327, 340, 372, 395, 1, '#C99266'),
      P('M355 389 C350 391 346 393 342 396 M355 389 C360 391 364 393 368 396', 'none', { sw: SW }),
      R(353.2, 362, 3.6, 28, PROP_IRON, { rx: 1.2, sw: SW2 }),
      P('M351 374 C347 372 347 368 351 368 M359 374 C363 372 363 368 359 368', 'none', { sw: 1, stroke: PROP_IRON }),
      E(355, 359.4, 25, 7.4, shade(marble, 0.14)),
      E(355, 356.6, 25, 7.4, marble),
      grain('M336 357 C342 354 348 359 356 355 M360 360 C364 357 368 359 372 356', { stroke: '#C9B8C8', so: 0.6 }),
      propCheckerBoard_(343, 351.4, 24, 9, 6, 3, '#FFF1DA', '#8E5E40'),
      pieces.join(''),
      R(371.5, 351, 6, 5.4, '#BFE0D0', { rx: 1.2, sw: 0.9 }),
      P('M377.5 352.2 C379.4 352.2 379.4 355 377.5 355', 'none', { sw: 0.8 }),
      steamWisp(374.5, 349.6, 7, HI, 'fgx-steam', 1.2),
      hiLn('M334 354 C340 350.6 350 349.4 358 349.4', 1.1, 0.75),
    ].join(''),
    'fg-prop-bakery-chess'
  );
}
function fgPropBounds_bakery_chess_bistro() {
  return [320, 334, 66, 65];
}

// 7b. office_photo_booth (332,274,66,126) Home Studio walnut & cream couple photo booth
function fgProp_office_photo_booth(ctx = {}) {
  const bulbs = [336, 350.5, 365, 379.5, 394];
  const pendingCount = !ctx?.thumb ? Number(ctx?.state?.livingHome?.photobooth?.pendingCount || 0) : 0;
  const booth = [
    shadowE(365, 399.2, 34, 4.4),
    // Rich walnut cabinet shell & dado panel
    R(333, 289, 64, 110, '#855338', { rx: 4.5, sw: 1.85 }),
    R(333, 370, 64, 29, '#6E422B', { rx: 3, sw: 1.35 }),
    grain('M337 378 Q365 376 393 378 M337 388 Q365 390 393 388', { stroke: '#4A2B1B', so: 0.48 }),
    // Warm cream inlaid left control panel
    R(335, 295, 18.5, 99, '#FBF1DD', { rx: 2.5, sw: 1.25 }),
    R(336.6, 296.8, 15.3, 95.4, 'none', { rx: 1.8, sw: 0.7, stroke: '#D5B88E' }),
    // Warm cream baseboard & brass cabinet feet
    R(332, 394.5, 66, 4.5, '#F5E6CB', { rx: 1.8, sw: 1.25 }),
    R(334, 398, 6, 2, '#D8A448', { rx: 0.8, sw: 0.9 }),
    R(390, 398, 6, 2, '#D8A448', { rx: 0.8, sw: 0.9 }),
    // Walnut & cream marquee header
    R(330, 274, 70, 15, '#764830', { rx: 5, sw: 1.85 }),
    R(332.5, 276.2, 65, 10.6, '#FFF7E6', { rx: 3.5, sw: 1.15 }),
    `<text x="365" y="284.4" text-anchor="middle" font-family="'Fredoka','Nunito',ui-rounded,sans-serif" font-size="8.6" font-weight="700" letter-spacing="0.9" fill="#3B2820">STUDIO</text>`,
    // Sage-and-rose striped studio awning + cream scalloped valance
    R(330, 288, 70, 8.5, '#E8899C', { rx: 2, sw: 1.35 }),
    P('M331 288.6 L339 288.6 L338 296.4 L331 296.4 Z M345 288.6 L353 288.6 L353 296.4 L345 296.4 Z M359 288.6 L367 288.6 L367 296.4 L359 296.4 Z M373 288.6 L381 288.6 L381 296.4 L373 296.4 Z M387 288.6 L395 288.6 L396 296.4 L388 296.4 Z', '#9BC494', { ns: true }),
    hiLn('M332 289.2 L398 289.2', 1.1, 0.7),
    P('M330 296 Q334.5 301 339 296 Q343.5 301 348 296 Q352.5 301 357 296 Q361.5 301 366 296 Q370.5 301 375 296 Q379.5 301 384 296 Q388.5 301 393 296 Q396.5 300.5 400 296', '#FFF6E6', { sw: 1.3 }),
    // Glowing brass marquee bulbs (animated inner group with no inline transform)
    `<g class="fgx-twinkle">` +
      bulbs
        .map(
          (bx) =>
            C(bx, 275.2, 3.3, '#FFE48C', { ns: true, op: 0.42 }) +
            C(bx, 275.2, 1.9, '#FFF7CC', { sw: 0.85, stroke: '#B87A24' })
        )
        .join('') +
    `</g>`,
    // Studio entrance alcove, warm backlit interior, camera lens & velvet stool
    R(355, 303, 39, 89, '#4D3226', { rx: 3, sw: 1.5 }),
    R(357.5, 305.5, 34, 84, '#FBECE2', { rx: 2, sw: 0.9 }),
    R(362, 309, 25, 13.5, '#FFFDF7', { rx: 2.2, sw: 0.95, stroke: '#D5BFA0' }),
    C(374.5, 315.8, 3.6, '#4A3D38', { sw: 0.95 }),
    C(374.5, 315.8, 1.8, '#8CC4E8', { ns: true }),
    C(373.7, 315, 0.7, '#FFFDF7', { ns: true }),
    E(375, 369, 9.5, 3.6, '#D9728A', { sw: 1.1 }),
    L(375, 372.5, 375, 387, { sw: 2.1, stroke: '#B88430' }),
    L(369, 387, 381, 387, { sw: 1.9, stroke: '#3B2820' }),
    // Brass curtain rod, rings & pleated rose velvet curtain with gold tieback
    L(356, 305.5, 393, 305.5, { sw: 1.7, stroke: '#D8A240' }),
    C(360, 306, 1.25, '#F5CE74', { sw: 0.7 }),
    C(366, 306, 1.25, '#F5CE74', { sw: 0.7 }),
    C(372, 306, 1.25, '#F5CE74', { sw: 0.7 }),
    P('M356 306.5 L377 306.5 C375 327 370 345 362 361 L362 389 L356 389 Z', '#D96A84', { sw: 1.4 }),
    P('M360 307.5 C360 330 359 356 359 388 M367 307.5 C366 325 363.5 343 360 357 M372.5 307.5 C371 320 368.5 334 364 347', 'none', { sw: 1.05, stroke: '#AE4762' }),
    hiLn('M358 310 C358 326 357.5 340 357.5 352', 0.9, 0.45),
    R(355.5, 350, 10.5, 3.2, '#E8B858', { rx: 1.4, sw: 0.9 }),
    C(361.5, 354.5, 1.9, '#E8B858', { sw: 0.8 }),
    // 4-shot sample strips showcase on left cream trim panel
    R(339.5, 302, 11.5, 30, '#FFFDF7', { rx: 1.2, sw: 0.95 }),
    R(337.2, 304, 12.6, 33.5, '#FFFDF7', { rx: 1.4, sw: 1.1 }),
    R(338.8, 306, 9.4, 6.2, '#FAD2DC', { rx: 0.7, sw: 0.75 }),
    R(338.8, 313.4, 9.4, 6.2, '#C7E2C0', { rx: 0.7, sw: 0.75 }),
    R(338.8, 320.8, 9.4, 6.2, '#C6E4F8', { rx: 0.7, sw: 0.75 }),
    R(338.8, 328.2, 9.4, 6.2, '#FFE8A4', { rx: 0.7, sw: 0.75 }),
    // Brass coin slot & dispenser chute with printed strip peeking out
    R(338.5, 346, 11, 11.5, '#E8B858', { rx: 2, sw: 1.1 }),
    L(344, 348.8, 344, 354.6, { sw: 1.7 }),
    C(344, 356, 0.9, '#6E422B', { ns: true }),
    R(337.5, 374, 13.5, 15.5, '#4A332A', { rx: 2, sw: 1.25 }),
    R(336.8, 373, 14.9, 3.2, '#E8B858', { rx: 1, sw: 0.95 }),
    R(340.5, 379, 7.5, 9, '#FFFDF7', { rx: 0.8, sw: 0.95 }),
    R(341.8, 380.6, 4.9, 2.6, '#FAD2DC', { ns: true }),
    R(341.8, 384.2, 4.9, 2.6, '#C7E2C0', { ns: true }),
    pendingCount > 0
      ? `<g transform="translate(365, 261)" pointer-events="none">` +
          `<g class="hcr-unread-badge">` +
            `<circle cx="0" cy="0" r="10.5" fill="#FFFDF7" stroke="#3B2820" stroke-width="1.8"/>` +
            `<path d="M0 4.6 C-3.2 2.2 -5.5 0.4 -5.5 -1.6 C-5.5 -3.4 -4 -4.5 -2.4 -4.2 C-1.2 -4 -0.4 -3.2 0 -2.2 C0.4 -3.2 1.2 -4 2.4 -4.2 C4 -4.5 5.5 -3.4 5.5 -1.6 C5.5 0.4 3.2 2.2 0 4.6 Z" fill="#E86F7A" stroke="#3B2820" stroke-width="1.2" stroke-linejoin="round"/>` +
          `</g>` +
        `</g>`
      : '',
  ];

  return g(booth.join(''), 'fg-prop-office-photo-booth');
}
function fgPropBounds_office_photo_booth() {
  return [328, 258, 74, 146];
}

// 8. garden_gramophone (16,314,48,76)
function fgProp_garden_gramophone(ctx = {}) {
  const brass = PROP_BRASS;
  const crate = '#D8A872';
  const playing = Boolean(ctx.playing);
  return g(
    [
      shadowE(40, 389, 24, 3.4),
      L(23, 372, 21, 388, { sw: 2.4 }),
      L(57, 372, 59, 388, { sw: 2.4 }),
      L(23, 372, 21, 388, { sw: 1, stroke: crate }),
      L(57, 372, 59, 388, { sw: 1, stroke: crate }),
      L(22, 382, 58, 382, { sw: SW2 }),
      box(19, 360, 42, 6, 10, { top: lift(crate, 0.2), front: crate }, { rx: 2 }),
      grain('M22 370.5 L58 370.5'),
      box(25, 346, 30, 5, 10, { top: '#C08A62', front: '#9E6A48' }, { rx: 1.5 }),
      C(40, 356.4, 2.2, brass, { sw: 0.9 }),
      E(37, 348.4, 10, 2.4, '#4E3F46', { sw: 0.9 }),
      C(37, 348.4, 1.1, '#F29AA6', { ns: true }),
      P('M49 347.6 C51 344 50 340 46 336.5', 'none', { sw: 3.6 }),
      P('M49 347.6 C51 344 50 340 46 336.5', 'none', { sw: 1.8, stroke: brass }),
      P('M46.5 337.5 L22 328.5 C19 322 25 313 33 315.5 L45.2 334.6 Z', brass),
      P('M44 335 L24.5 327.4 M44.6 334 L27 318.6 M45 334.4 L33.5 316.6', 'none', { sw: 0.9, stroke: shade(brass, 0.32) }),
      E(28, 322, 6.6, 9.4, lift(brass, 0.35), { a: { transform: 'rotate(28 28 322)' } }),
      E(28, 322, 3.4, 5.4, shade(brass, 0.25), { sw: 0.9, a: { transform: 'rotate(28 28 322)' } }),
      hiLn('M24 317 C25 315 28 314 30 314.6', 1.1, 0.8),
      playing
        ? [
            anim(16, 320, 'fgx-steam', `<path d="M0 0 L0 -6 L3 -7" fill="none" stroke="${INK}" stroke-width="1"/>${C(-1.2, 0.4, 1.4, '#FF92AE', { sw: 0.8 })}`),
            anim(52, 326, 'fgx-steam-b', `<path d="M0 0 L0 -5" fill="none" stroke="${INK}" stroke-width="1"/>${C(-1.2, 0.4, 1.3, '#FFE27A', { sw: 0.8 })}`),
          ].join('')
        : '',
    ].join(''),
    'fg-prop-garden-gramophone'
  );
}
function fgPropBounds_garden_gramophone() {
  return [14, 312, 50, 79];
}

// 9. garden_nursery_frame (264,348,116,60) base layer raised planter (6 plots)
function fgProp_garden_nursery_frame() {
  const cedarTop = '#DDAA74';
  const cedar = '#C98F5C';
  const soil = '#7C543A';
  const mound = (cx, cy, rx, ry) =>
    [E(cx, cy, rx, ry, '#8B5F42', { sw: 0.9, stroke: deep(soil, 0.3) }), grain(`M${cx - rx * 0.55} ${cy - 0.6} C${cx - 2} ${cy - 1.8} ${cx + 2} ${cy - 1.8} ${cx + rx * 0.55} ${cy - 0.6}`, { stroke: '#B58660', so: 0.7 })].join('');
  const tuft = (x, y) => P(`M${x} ${y} L${x - 2} ${y - 4.5} M${x} ${y} L${x + 0.4} ${y - 5.5} M${x} ${y} L${x + 2.6} ${y - 4}`, 'none', { stroke: '#5E9E52', sw: 1.2 });
  return g(
    [
      shadowR(262, 400, 120, 9, 4),
      R(266, 350, 112, 34, cedarTop, { rx: 3 }),
      R(271, 353, 102, 28, soil, { rx: 1.5, sw: SW2 }),
      R(271, 353, 102, 4, deep(soil, 0.25), { ns: true }),
      mound(288.5, 360.4, 11, 3.6),
      mound(322, 360.4, 11, 3.6),
      mound(355.5, 360.4, 11, 3.6),
      mound(288.5, 373.4, 12, 4),
      mound(322, 373.4, 12, 4),
      mound(355.5, 373.4, 12, 4),
      R(304.6, 353, 3, 28, lift(cedarTop, 0.15), { sw: 0.9 }),
      R(336.6, 353, 3, 28, lift(cedarTop, 0.15), { sw: 0.9 }),
      R(271, 365.6, 102, 2.8, lift(cedarTop, 0.15), { sw: 0.9 }),
      R(266, 384, 112, 18, cedar, { rx: 2 }),
      R(267, 397, 110, 4, shade(cedar, 0.16), { ns: true }),
      L(268, 393, 376, 393, { sw: SW2 }),
      grain('M272 388.5 C300 387 330 390 372 388 M272 397.5 C310 396 340 398.6 372 397'),
      hiLn('M269 383.2 L375 383.2', 1.2, 0.7),
      R(263, 347, 8, 57, lift(cedar, 0.08), { rx: 2 }),
      R(373, 347, 8, 57, lift(cedar, 0.08), { rx: 2 }),
      R(262, 345, 10, 4, cedarTop, { rx: 1.5, sw: SW2 }),
      R(372, 345, 10, 4, cedarTop, { rx: 1.5, sw: SW2 }),
      tuft(268, 405),
      tuft(377, 405),
      tuft(320, 405.5),
    ].join(''),
    'fg-prop-garden-nursery'
  );
}
function fgPropBounds_garden_nursery_frame() {
  return [260, 343, 124, 67];
}

// 10. bath_towel_ladder (22,298,50,82) leaning hinoki ladder + towels + fizz jar
function fgProp_bath_towel_ladder() {
  const wood = '#E6C495';
  const rail = (x1, x2) =>
    [P(`M${x1 - 1.8} 380 L${x2 - 1.6} 300 L${x2 + 1.6} 300 L${x1 + 1.8} 380 Z`, wood, { sw: SW }), hiLn(`M${x1 - 0.4} 376 L${x2 - 0.2} 304`, 0.9, 0.6)].join('');
  const rung = (y) => {
    const t = (380 - y) / 80;
    const xl = 28 + (32 - 28) * t;
    const xr = 54 + (56 - 54) * t;
    return R(xl, y - 1.4, xr - xl, 2.8, shade(wood, 0.06), { rx: 1.2, sw: SW2 });
  };
  const towel = (x, y, w, h, col, stripe) =>
    [
      R(x, y, w, h, col, { rx: 2 }),
      R(x + 1, y + h - h * 0.22, w - 2, h * 0.18, shade(col, 0.14), { ns: true }),
      L(x + 2, y + h - 4, x + w - 2, y + h - 4, { sw: 1.4, stroke: stripe, so: 0.9 }),
      grain(`M${x + 2} ${y + h * 0.45} L${x + w - 2} ${y + h * 0.45}`, { dash: '1.2 1.6' }),
      R(x - 0.6, y - 2.4, w + 1.2, 4, lift(col, 0.25), { rx: 2, sw: SW2 }),
    ].join('');
  return g(
    [
      shadowE(46, 380, 27, 3.4),
      rail(28, 32),
      rail(54, 56),
      rung(316),
      rung(338),
      rung(358),
      rung(374),
      towel(30.5, 316.5, 25, 20, '#F7C3CF', HI),
      towel(33, 338.5, 20, 14, '#C2DFC0', '#FFF6DE'),
      towel(29.5, 358.6, 13, 9, '#FFF3E0', '#F3B9A6'),
      R(57, 358, 15, 21, '#E8F5F4', { rx: 4, op: 0.85 }),
      C(61, 374.5, 2, '#F6AEC0', { sw: 0.7 }),
      C(65.5, 375.2, 2, '#C9B6F2', { sw: 0.7 }),
      C(68.6, 371.6, 1.8, '#A9D8C2', { sw: 0.7 }),
      C(62.6, 370.2, 1.8, '#FFE27A', { sw: 0.7 }),
      C(66.4, 366.8, 1.7, '#F6AEC0', { sw: 0.7 }),
      R(55.8, 354.4, 17.4, 5, PROP_BRASS, { rx: 1.6, sw: SW2 }),
      heart(64.5, 364.2, 0.42, '#F58FA6', { sw: 0.6 }),
      hiLn('M59.4 361.5 L59.4 375', 1.2, 0.85),
      anim(66, 360, 'fgx-bubble', C(0, 0, 1.1, HI, { sw: 0.5, stroke: '#C9B6F2' })),
    ].join(''),
    'fg-prop-bath-towel-ladder'
  );
}
function fgPropBounds_bath_towel_ladder() {
  return [20, 296, 54, 86];
}

// ============================================================================
// ROUTER, GPU STYLES & PUBLIC EXPORTS
// ============================================================================

export const FOREGROUND_SPOT_IDS = [
  'spot_counter',
  'spot_lounge',
  'living_sofa',
  'kitchen_island',
  'office_bookcase',
  'office_nook',
  'patio_swing',
  'patio_picnic',
  'loft_vinyl',
  'loft_bed',
  'bath_tub',
];

export const FIXED_ACCENT_PROP_IDS = [
  'office_desks',
  'office_photo_booth',
  'kitchen_breakfast_table',
  'living_hifi_jukebox',
  'living_chess_table',
  'living_pet_pouf',
  'bakery_jukebox',
  'bakery_chess_bistro',
  'garden_gramophone',
  'garden_nursery_frame',
  'bath_towel_ladder',
];

const FG_SPOT_DEFS = {
  spot_counter: { room: 'bakery', rect: { x: 18, y: 256, w: 142, h: 66 }, draw: fg_spot_counter, bounds: fgBounds_spot_counter },
  spot_lounge: { room: 'bakery', rect: { x: 196, y: 312, w: 124, h: 62 }, draw: fg_spot_lounge, bounds: fgBounds_spot_lounge },
  living_sofa: {
    room: 'living',
    rect: { x: 114, y: 336, w: 172, h: 64 },
    parts: { base: { x: 114, y: 336, w: 172, h: 48 }, back: { x: 114, y: 348, w: 172, h: 52 } },
    order: ['base', 'back'],
    draw: fg_living_sofa,
    bounds: fgBounds_living_sofa,
  },
  kitchen_island: { room: 'kitchen', rect: { x: 68, y: 304, w: 148, h: 74 }, draw: fg_kitchen_island, bounds: fgBounds_kitchen_island },
  office_bookcase: { room: 'office', rect: { x: 16, y: 298, w: 68, h: 96 }, draw: fg_office_bookcase, bounds: fgBounds_office_bookcase },
  office_nook: { room: 'office', rect: { x: 182, y: 328, w: 142, h: 56 }, draw: fg_office_nook, bounds: fgBounds_office_nook },
  patio_swing: { room: 'garden', rect: { x: 42, y: 182, w: 124, h: 100 }, draw: fg_patio_swing, bounds: fgBounds_patio_swing },
  patio_picnic: { room: 'garden', rect: { x: 74, y: 348, w: 160, h: 62 }, draw: fg_patio_picnic, bounds: fgBounds_patio_picnic },
  loft_vinyl: { room: 'loft', rect: { x: 290, y: 182, w: 86, h: 76 }, draw: fg_loft_vinyl, bounds: fgBounds_loft_vinyl },
  loft_bed: { room: 'loft', rect: { x: 132, y: 330, w: 196, h: 72 }, draw: fg_loft_bed, bounds: fgBounds_loft_bed },
  bath_tub: {
    room: 'bath',
    rect: { x: 166, y: 292, w: 168, h: 92 },
    clipSplitY: 328,
    parts: { back: { x: 166, y: 292, w: 168, h: 36 }, front: { x: 166, y: 328, w: 168, h: 56 } },
    order: ['back', 'front'],
    draw: fg_bath_tub,
    bounds: fgBounds_bath_tub,
  },
};

const FG_PROP_DEFS = {
  office_desks: { room: 'office', rect: { x: 46, y: 188, w: 308, h: 68 }, draw: fgProp_office_desks, bounds: fgPropBounds_office_desks },
  office_photo_booth: { room: 'office', rect: { x: 332, y: 274, w: 66, h: 126 }, draw: fgProp_office_photo_booth, bounds: fgPropBounds_office_photo_booth },
  kitchen_breakfast_table: { room: 'kitchen', rect: { x: 258, y: 324, w: 116, h: 74 }, draw: fgProp_kitchen_breakfast_table, bounds: fgPropBounds_kitchen_breakfast_table },
  living_hifi_jukebox: { room: 'living', rect: { x: 16, y: 314, w: 62, h: 56 }, draw: fgProp_living_hifi_jukebox, bounds: fgPropBounds_living_hifi_jukebox },
  living_chess_table: { room: 'living', rect: { x: 314, y: 336, w: 72, h: 62 }, draw: fgProp_living_chess_table, bounds: fgPropBounds_living_chess_table },
  living_pet_pouf: { room: 'living', rect: { x: 28, y: 384, w: 50, h: 30 }, draw: fgProp_living_pet_pouf, bounds: fgPropBounds_living_pet_pouf },
  bakery_jukebox: { room: 'bakery', rect: { x: 20, y: 334, w: 54, h: 78 }, draw: fgProp_bakery_jukebox, bounds: fgPropBounds_bakery_jukebox },
  bakery_chess_bistro: { room: 'bakery', rect: { x: 322, y: 334, w: 62, h: 64 }, draw: fgProp_bakery_chess_bistro, bounds: fgPropBounds_bakery_chess_bistro },
  garden_gramophone: { room: 'garden', rect: { x: 16, y: 314, w: 48, h: 76 }, draw: fgProp_garden_gramophone, bounds: fgPropBounds_garden_gramophone },
  garden_nursery_frame: { room: 'garden', rect: { x: 264, y: 348, w: 116, h: 60 }, draw: fgProp_garden_nursery_frame, bounds: fgPropBounds_garden_nursery_frame },
  bath_towel_ladder: { room: 'bath', rect: { x: 22, y: 298, w: 50, h: 82 }, draw: fgProp_bath_towel_ladder, bounds: fgPropBounds_bath_towel_ladder },
};

// Legacy / layout prop ids that should resolve to an accent prop or spot
const FG_PROP_ALIASES = {
  living_chess: 'living_chess_table',
  bakery_chess_table: 'bakery_chess_bistro',
  garden_nursery: 'garden_nursery_frame',
  bath_boba: 'bath_towel_ladder',
  living_cushion: 'living_pet_pouf',
};

const FG_SPOT_ALIASES = {
  bakery_counter: 'spot_counter',
  bakery_lounge: 'spot_lounge',
  living_sofa_base: 'living_sofa',
  living_sofa_back: 'living_sofa',
  office_reading_nook: 'office_nook',
  garden_swing: 'patio_swing',
  garden_picnic_table: 'patio_picnic',
  loft_vinyl_console: 'loft_vinyl',
  loft_cloud_bed: 'loft_bed',
  bath_tub_back: 'bath_tub',
  bath_tub_front: 'bath_tub',
};

const FG_STYLE_CSS = `
  .fg-spot .fx-part,
  .fg-accent-prop .fx-part {
    transition: transform 0.42s cubic-bezier(0.3, 1.35, 0.5, 1), opacity 0.3s ease;
  }
  .fg-spot .fx-open-only,
  .fg-accent-prop .fx-open-only {
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.3s ease, transform 0.42s cubic-bezier(0.3, 1.35, 0.5, 1);
  }
  .fg-spot .fx-closed-only,
  .fg-accent-prop .fx-closed-only {
    opacity: 1;
    transition: opacity 0.26s ease;
  }
  .fg-spot .fx-part.is-fx-open .fx-open-only,
  .fg-accent-prop .fx-part.is-fx-open .fx-open-only {
    opacity: 1;
  }
  .fg-spot .fx-part.is-fx-open .fx-closed-only,
  .fg-accent-prop .fx-part.is-fx-open .fx-closed-only {
    opacity: 0;
  }
  .fg-spot .fx-part.fx-drawer.is-fx-open,
  .fg-accent-prop .fx-part.fx-drawer.is-fx-open {
    transform: translate3d(0, 8px, 0);
  }
  .fg-spot .fx-pop,
  .fg-accent-prop .fx-pop {
    transform-box: fill-box;
    transform-origin: center bottom;
    transform: scale3d(1, 0.25, 1);
  }
  .fg-spot .fx-part.is-fx-open .fx-pop,
  .fg-accent-prop .fx-part.is-fx-open .fx-pop {
    transform: scale3d(1, 1, 1);
  }
  .room-diorama-svg .fgx-steam { animation: fgx-steam-rise 3.6s ease-in-out infinite; }
  .room-diorama-svg .fgx-steam-b { animation: fgx-steam-rise 4.2s ease-in-out 1.7s infinite; }
  .room-diorama-svg .fgx-bubble { animation: fgx-bubble-rise 3.4s ease-in-out infinite; }
  .room-diorama-svg .fgx-bubble-b { animation: fgx-bubble-rise 4.1s ease-in-out 1.5s infinite; }
  .room-diorama-svg .fgx-twinkle { animation: fgx-twinkle 2.8s ease-in-out infinite; }
  .room-diorama-svg .fgx-twinkle-b { animation: fgx-twinkle 3.5s ease-in-out 1.1s infinite; }
  .room-diorama-svg .fgx-glow { animation: fgx-glow 3.8s ease-in-out infinite; }
  .room-diorama-svg .fgx-flicker {
    transform-box: fill-box;
    transform-origin: center bottom;
    animation: fgx-flicker 1.7s ease-in-out infinite alternate;
  }
  .room-diorama-svg .fgx-spin {
    transform-box: fill-box;
    transform-origin: center;
    animation: fgx-spin 3.2s linear infinite;
  }
  .room-diorama-svg .fgx-sway {
    transform-box: fill-box;
    transform-origin: center top;
    animation: fgx-sway 4.6s ease-in-out infinite;
  }
  .room-diorama-svg .fgx-bob { animation: fgx-bob 2.6s ease-in-out infinite; }
  @keyframes fgx-steam-rise {
    0% { transform: translate3d(0px, 3px, 0) scale(0.9); opacity: 0; }
    35% { opacity: 0.8; }
    100% { transform: translate3d(2px, -11px, 0) scale(1.08); opacity: 0; }
  }
  @keyframes fgx-bubble-rise {
    0% { transform: translate3d(0px, 3px, 0) scale(0.8); opacity: 0; }
    30% { opacity: 0.9; }
    100% { transform: translate3d(-2px, -14px, 0) scale(1.12); opacity: 0; }
  }
  @keyframes fgx-twinkle {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.45; }
  }
  @keyframes fgx-glow {
    0%, 100% { opacity: 0.62; }
    50% { opacity: 1; }
  }
  @keyframes fgx-flicker {
    0% { transform: scale3d(0.96, 0.94, 1); opacity: 0.82; }
    100% { transform: scale3d(1.03, 1.05, 1); opacity: 1; }
  }
  @keyframes fgx-spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes fgx-sway {
    0%, 100% { transform: rotate(-2.5deg); }
    50% { transform: rotate(2.5deg); }
  }
  @keyframes fgx-bob {
    0%, 100% { transform: translate3d(0px, 0px, 0); }
    50% { transform: translate3d(0px, -1.4px, 0); }
  }
  html[data-power-mode="saver"] .room-diorama-svg [class*="fgx-"],
  html[data-power-mode="cool"] .room-diorama-svg [class*="fgx-"],
  #game-screen[data-scene-paused="true"] .room-diorama-svg [class*="fgx-"] {
    animation-play-state: paused !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .room-diorama-svg [class*="fgx-"] { animation: none !important; }
    .fg-spot .fx-part, .fg-spot .fx-open-only, .fg-spot .fx-pop,
    .fg-accent-prop .fx-part, .fg-accent-prop .fx-open-only { transition: none !important; }
  }
`;

export function ensureForegroundSpotStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById('sh-fg-spot-styles')) return;
  const style = document.createElement('style');
  style.id = 'sh-fg-spot-styles';
  style.textContent = FG_STYLE_CSS;
  document.head.appendChild(style);
}

function fgResolveSpotId(spotId) {
  const id = String(spotId || '');
  if (FG_SPOT_DEFS[id]) return id;
  return FG_SPOT_ALIASES[id] || null;
}

function fgResolvePropId(propId) {
  const id = String(propId || '');
  if (FG_PROP_DEFS[id]) return id;
  return FG_PROP_ALIASES[id] || null;
}

function fgNormPart(spotId, part, rawSpotId) {
  let p = part ? String(part).toLowerCase() : '';
  if (!p && rawSpotId) {
    if (rawSpotId === 'living_sofa_base') p = 'base';
    else if (rawSpotId === 'living_sofa_back') p = 'back';
    else if (rawSpotId === 'bath_tub_back') p = 'back';
    else if (rawSpotId === 'bath_tub_front') p = 'front';
  }
  if (!p) return '';
  if (spotId === 'living_sofa') {
    if (p === 'base' || p === 'seat' || p === 'bottom' || p === 'pre') return 'base';
    if (p === 'back' || p === 'depth' || p === 'front' || p === 'top') return 'back';
    return '';
  }
  if (spotId === 'bath_tub') {
    if (p === 'back' || p === 'top' || p === 'base' || p === 'pre') return 'back';
    if (p === 'front' || p === 'bottom' || p === 'depth') return 'front';
    return '';
  }
  return '';
}

function fgFitTransform(fromRect, fitRect) {
  if (!fitRect || !fromRect) return '';
  const x = Number(fitRect.x);
  const y = Number(fitRect.y);
  const w = Number(fitRect.w);
  const h = Number(fitRect.h);
  if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return '';
  const sx = w / fromRect.w;
  const sy = h / fromRect.h;
  const same =
    Math.abs(x - fromRect.x) < 0.5 && Math.abs(y - fromRect.y) < 0.5 && Math.abs(sx - 1) < 0.004 && Math.abs(sy - 1) < 0.004;
  if (same) return '';
  const tx = x - fromRect.x * sx;
  const ty = y - fromRect.y * sy;
  return ` transform="translate(${f1(tx)}, ${f1(ty)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})"`;
}

function fgJoinParts(def, out) {
  if (out == null) return '';
  if (typeof out === 'string') return out;
  const order = def.order || Object.keys(out);
  return order.map((k) => out[k] || '').join('');
}

export function renderForegroundSpotTier(spotId, tier, ctx = {}) {
  ensureForegroundSpotStyles();
  const id = fgResolveSpotId(spotId);
  if (!id) return '';
  const def = FG_SPOT_DEFS[id];
  const t = clampTier(tier);
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const part = fgNormPart(id, safeCtx.part, String(spotId || ''));
  let out = '';
  try {
    out = def.draw(t, safeCtx);
  } catch (err) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[art-spots-fg] render failed', id, t, err);
    return '';
  }
  let inner = '';
  if (out && typeof out === 'object') {
    inner = part ? out[part] || '' : fgJoinParts(def, out);
  } else {
    inner = String(out || '');
  }
  const fitFrom = part && def.parts ? def.parts[part] : def.rect;
  const tf = fgFitTransform(fitFrom, safeCtx.fitRect);
  const partCls = part ? ` fg-part-${part}` : '';
  return `<g class="fg-spot fg-spot-${id} fg-tier-${t}${partCls}" data-spot-id="${id}" data-tier="${t}" data-fx-room="${def.room}"${tf}>${inner}</g>`;
}

export function renderFixedAccentPropSvg(propId, ctx = {}) {
  ensureForegroundSpotStyles();
  const id = fgResolvePropId(propId);
  if (!id) return '';
  const def = FG_PROP_DEFS[id];
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  let inner = '';
  try {
    inner = def.draw(safeCtx) || '';
  } catch (err) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[art-spots-fg] prop render failed', id, err);
    return '';
  }
  const tf = fgFitTransform(def.rect, safeCtx.fitRect);
  return `<g class="fg-accent-prop fg-prop-${id}" data-prop-id="${id}" data-fx-room="${def.room}"${tf}>${inner}</g>`;
}

export function getForegroundSpotRect(spotId, part = '') {
  const id = fgResolveSpotId(spotId);
  if (!id) return null;
  const def = FG_SPOT_DEFS[id];
  const p = fgNormPart(id, part, String(spotId || ''));
  const r = p && def.parts ? def.parts[p] : def.rect;
  return { ...r };
}

export function getForegroundSpotBounds(spotId, tier = 0) {
  const id = fgResolveSpotId(spotId);
  if (!id) return null;
  const b = FG_SPOT_DEFS[id].bounds(clampTier(tier));
  return { x: b[0], y: b[1], w: b[2], h: b[3] };
}

export function getFixedAccentPropRect(propId) {
  const id = fgResolvePropId(propId);
  return id ? { ...FG_PROP_DEFS[id].rect } : null;
}

function fgThumbFrame(inner, b, t, uidTag) {
  const pad = 6;
  const iw = 110 - pad * 2;
  const ih = 86 - pad * 2 - 4;
  const bw = Math.max(1, b[2]);
  const bh = Math.max(1, b[3]);
  const s = Math.min(iw / bw, ih / bh);
  const tx = pad + (iw - bw * s) / 2 - b[0] * s;
  const ty = pad + 2 + (ih - bh * s) / 2 - b[1] * s;
  const floorY = pad + 2 + (ih + bh * s) / 2;
  const pips = [0, 1, 2, 3]
    .map((i) => `<circle cx="${f1(84 + i * 6)}" cy="77" r="1.9" fill="${i <= t ? '#F2B84B' : '#EADCC6'}" stroke="${INK}" stroke-width="0.8"/>`)
    .join('');
  return `<svg class="spot-thumb-svg fg-spot-thumb" viewBox="0 0 110 86" fill="none" aria-hidden="true" data-thumb="${uidTag}">
    <rect x="3" y="3" width="104" height="80" rx="14" fill="#FFF9EE"/>
    <rect x="3" y="${f1(Math.min(70, floorY - 6))}" width="104" height="${f1(Math.max(10, 83 - Math.min(70, floorY - 6)))}" rx="0" fill="#F4E6CF" opacity="0.7"/>
    <rect x="3" y="3" width="104" height="80" rx="14" fill="none" stroke="#EADCC6" stroke-width="1.2"/>
    <g transform="translate(${f1(tx)}, ${f1(ty)}) scale(${s.toFixed(4)})">${inner}</g>
    ${pips}
  </svg>`;
}

export function renderForegroundSpotThumb(spotId, tier = 0) {
  const id = fgResolveSpotId(spotId);
  const t = clampTier(tier);
  if (!id) {
    return `<svg class="spot-thumb-svg" viewBox="0 0 110 86" fill="none" aria-hidden="true"><rect x="3" y="3" width="104" height="80" rx="14" fill="#FFF9EE"/></svg>`;
  }
  const def = FG_SPOT_DEFS[id];
  let inner = '';
  try {
    inner = fgJoinParts(def, def.draw(t, { thumb: true, interactive: false, lampOn: true }));
  } catch {
    inner = '';
  }
  const b = def.bounds(t);
  return fgThumbFrame(`<g class="fg-spot fg-spot-${id} fg-tier-${t}">${inner}</g>`, b, t, `${id}-${t}`);
}

export function renderFixedAccentPropThumb(propId) {
  const id = fgResolvePropId(propId);
  if (!id) return '';
  const def = FG_PROP_DEFS[id];
  let inner = '';
  try {
    inner = def.draw({ thumb: true, interactive: false });
  } catch {
    inner = '';
  }
  return fgThumbFrame(`<g class="fg-accent-prop fg-prop-${id}">${inner}</g>`, def.bounds(), 3, id).replace(/<circle cx="(84|90|96|102)"[^>]*\/>/g, '');
}
