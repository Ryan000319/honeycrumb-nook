// ==========================================================================
// Second Home v21: Mind-Challenging Couple Brain Games Pack
//   #24 Cozy Wordle     (5-letter word guesser + Custom Secret Word + Co-Op)
//   #25 Word Links      (4x4 Connections word grouping, 24 clever puzzles)
//   #26 Honey Hive      (7-letter Spelling Bee honeycomb, 16 pangram puzzles)
//   #27 Code Brew       (Mastermind logic deduction + Make Code + Co-Op)
// Pure canvas + full physical keyboard + touch support, dynamic DPR,
// clean GPU-friendly 60fps animation loops, zero em-dashes/en-dashes/emojis.
// ==========================================================================

const INK = '#3B2820';
const CREAM = '#FFF7E8';
const CARD_BG = '#FFFDF7';
const GREEN = '#6AAA64';
const GOLD = '#E4B444';
const SLATE = '#8B7E74';
const ROSE = '#F49CB0';
const SKY = '#98CEF6';
const LAV = '#CCA8F4';
const MATCHA = '#9BD488';

function getDpr() {
  const p = typeof window !== 'undefined' ? window.__shPower : null;
  if (p && typeof p.getCanvasDpr === 'function') return Math.min(2, p.getCanvasDpr());
  return Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function drawRound(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}

function drawPill(ctx, x, y, w, h, label, bg, fontSize = 10) {
  drawRound(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `800 ${fontSize}px Quicksand, Nunito, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
}

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function spawnSparkles(list, cx, cy, count = 12, now = performance.now()) {
  const cols = ['#FFE27A', '#F49CB0', '#9AD882', '#98CEF6', '#FFFDF7'];
  for (let i = 0; i < count; i += 1) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
    const spd = 40 + Math.random() * 68;
    list.push({
      x: cx,
      y: cy,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 20,
      r: 2.5 + Math.random() * 3,
      color: cols[i % cols.length],
      startAt: now,
      dur: 500 + Math.random() * 220,
    });
  }
}

function drawParticles(ctx, list, now) {
  for (const pt of list) {
    const u = clamp((now - pt.startAt) / pt.dur, 0, 1);
    const t = u * (pt.dur / 1000);
    const px = pt.x + pt.vx * t;
    const py = pt.y + pt.vy * t + 95 * t * t;
    ctx.save();
    ctx.globalAlpha = 1 - u;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(px, py, pt.r * (1 - u * 0.4), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ==========================================================================
// 1. COZY WORDLE (#24)
// ==========================================================================

export const WORDLE_TARGETS = [
  'APPLE', 'APRON', 'BAKER', 'BEACH', 'BERRY', 'BLISS', 'BLOOM', 'BLUSH', 'BOARD', 'BOOTH',
  'BREAD', 'BROWN', 'CANDY', 'CHARM', 'CHESS', 'CHILL', 'CIDER', 'CLOUD', 'COCOA', 'COAST',
  'CORGI', 'COUCH', 'CRANE', 'CREAM', 'CREPE', 'CRISP', 'CROWN', 'CRUMB', 'CUPID', 'DANCE',
  'DAISY', 'DREAM', 'DRIFT', 'DUSKY', 'EARTH', 'FEAST', 'FIELD', 'FLAME', 'FLOAT', 'FLORA',
  'FLOUR', 'FLUFF', 'FOCAL', 'FRESH', 'FROST', 'FRUIT', 'FUDGE', 'GARDN', 'GHOST', 'GIANT',
  'GLASS', 'GLAZE', 'GLEAM', 'GLIDE', 'GLOWS', 'GOURD', 'GRACE', 'GRAIN', 'GRAPE', 'GREEN',
  'GROVE', 'GUIDE', 'HAPPY', 'HASTE', 'HEART', 'HONEY', 'HOUSE', 'ICING', 'IVORY', 'JELLY',
  'JOLLY', 'JUICE', 'KNACK', 'LACEY', 'LATTY', 'LAUGH', 'LEMON', 'LIGHT', 'LILAC', 'LINEN',
  'LOVER', 'LUCKY', 'LUNCH', 'MAGIC', 'MANGO', 'MAPLE', 'MARRY', 'MATCH', 'MELON', 'MERRY',
  'MIRTH', 'MOCHA', 'MONTH', 'MOSSY', 'MUSIC', 'NIGHT', 'NOBLE', 'NORTH', 'NOVEL', 'OASIS',
  'OCEAN', 'OLIVE', 'ONION', 'ORBIT', 'OTTER', 'PAINT', 'PAPER', 'PARIS', 'PARTY', 'PASTA',
  'PEACH', 'PEARL', 'PEONY', 'PETAL', 'PHOTO', 'PIANO', 'PIECR', 'PILLOW', 'PLANT', 'PLATE',
  'PLUSH', 'POETRY', 'POPPY', 'PORCH', 'POUND', 'PRIDE', 'PULSE', 'QUIET', 'QUILT', 'RAINY',
  'REACH', 'RHYME', 'RIVER', 'ROAST', 'ROBIN', 'ROSES', 'ROYAL', 'RUSTY', 'SALAD', 'SALTY',
  'SAUCE', 'SCONE', 'SEEDS', 'SHADE', 'SHARE', 'SHELL', 'SHINE', 'SHIRT', 'SHORE', 'SILKY',
  'SILLY', 'SKIRT', 'SLEEP', 'SLICE', 'SMILE', 'SMOKE', 'SNACK', 'SNOWY', 'SOFAS', 'SOLAR',
  'SOUND', 'SPICE', 'SPOON', 'STAMP', 'STARS', 'STEAM', 'STILL', 'STONE', 'STORE', 'STORM',
  'STORY', 'STOVE', 'STRAW', 'STUDY', 'STYLE', 'SUGAR', 'SUNNY', 'SWEET', 'SWIRL', 'TABLE',
  'TANGY', 'TASTE', 'TEACH', 'THINK', 'TOAST', 'TOUCH', 'TOWEL', 'TRACK', 'TRAIL', 'TRAIN',
  'TREAT', 'TRULY', 'TULIP', 'TWINE', 'TWIRL', 'UNION', 'VALOR', 'VERSE', 'VIDEO', 'VINYL',
  'VISIT', 'VOICE', 'WAFER', 'WALTZ', 'WATCH', 'WATER', 'WAVES', 'WHEAT', 'WHISK', 'WHITE',
  'WINDS', 'WOODS', 'WORLD', 'WORRY', 'WRITE', 'YACHT', 'YOUTH', 'ZESTY', 'AMBER', 'ANGEL',
  'AROMA', 'BAKES', 'BASIL', 'BENCH', 'BIRCH', 'BLEND', 'BOOST', 'BRAVE', 'BREEZ', 'BRICK',
  'BRUSH', 'BUNCH', 'CABIN', 'CAKES', 'CAMPS', 'CANOE', 'CARDS', 'CHALK', 'CHEEP', 'CHILI',
  'CHIME', 'CHORD', 'CLEAN', 'CLIMB', 'CLOCK', 'CLOVE', 'COLOR', 'CORAL', 'CRATE', 'CRUST',
  'CURLY', 'DOUGH', 'DRESS', 'EARLY', 'EMBER', 'ENJOY', 'FABLE', 'FANCY', 'FERRY', 'FLUTE',
  'FOUND', 'FUNNY', 'FUZZY', 'GIFTS', 'GIVEN', 'GLADE', 'GRAIN', 'GRANT', 'GREAT', 'GREET',
  'GUITAR', 'HEATH', 'HEDGE', 'HELLO', 'HIKER', 'HOMEY', 'HUMOR', 'IDEAL', 'IMAGE', 'INDEX',
  'INKED', 'JAUNT', 'JEWEL', 'KITTY', 'KNIT', 'KOALA', 'LATTE', 'LEAFY', 'LILAC', 'LODGE',
].filter((w) => /^[A-Z]{5}$/.test(w) && !['GARDN', 'LATTY', 'PIECR', 'BREEZ'].includes(w));

// Deduplicate targets and ensure strictly clean 5-letter English words
const UNIQUE_WORDLE_TARGETS = [...new Set([
  ...WORDLE_TARGETS,
  'ARENA', 'ARROW', 'AUDIO', 'AWAIT', 'AWAKE', 'BEGIN', 'BELOW', 'BLANK', 'BLINK', 'BLOND',
  'BONUS', 'BRAID', 'BRAIN', 'BRAKE', 'BRAND', 'BRASS', 'BRIEF', 'BRING', 'BROAD', 'BROOK',
  'BUDDY', 'BUILD', 'BUMPY', 'CANDLE'.slice(0, 5), 'CARRY', 'CATCH', 'CEDAR', 'CHAIN', 'CHAIR',
  'CHEEK', 'CHEST', 'CHIRP', 'CLEAR', 'CLOUD', 'CLOVER'.slice(0, 5), 'COACH', 'COLOR', 'COMET',
  'CORAL', 'CRAFT', 'CREEK', 'CREST', 'CROSS', 'CUBIC', 'CYCLE', 'DAILY', 'DAIRY', 'DELVE',
  'DEPTH', 'DIVER', 'DONUT', 'DOUBT', 'DRAFT', 'DRAIN', 'DRAPE', 'DRILL', 'DRIVE', 'DRONE',
  'EAGLE', 'ELDER', 'ELEVEN'.slice(0, 5), 'EMPTY', 'ENTRY', 'EQUAL', 'EVENT', 'EXACT', 'EXTRA',
  'FAIRY', 'FAITH', 'FEVER', 'FIBER', 'FIFTH', 'FIRST', 'FIXED', 'FLASH', 'FLEET', 'FLOCK',
  'FLOOD', 'FLOOR', 'FOCUS', 'FORCE', 'FORGE', 'FRAME', 'FRANK', 'FROWN', 'GAMER', 'GAUGE',
  'GIVEN', 'GLARE', 'GLOBE', 'GLORY', 'GLOVE', 'GOOSE', 'GRAND', 'GRAPH', 'GRASP', 'GRASS',
  'GRAVY', 'GRILL', 'GUARD', 'GUESS', 'GUEST', 'HABIT', 'HANDY', 'HAVEN', 'HAZEL', 'HEAVY',
  'HELLO', 'HILLS', 'HOIST', 'HORSE', 'HOTEL', 'HOUND', 'HUMBLE'.slice(0, 5), 'HUMID', 'IDEAS',
  'INNER', 'INPUT', 'ISSUE', 'JOINT', 'JUDGE', 'KNIFE', 'KNOCK', 'KNOWN', 'LABEL', 'LARGE',
  'LASER', 'LATER', 'LAYER', 'LEARN', 'LEAVE', 'LEVEL', 'LIMIT', 'LINER', 'LIVED', 'LOCAL',
  'LOGIC', 'LOOSE', 'LOVED', 'LOWER', 'LYRIC', 'MAKER', 'MANOR', 'MARCH', 'MARSH', 'MAYBE',
  'MEADOW'.slice(0, 5), 'MEDAL', 'MERIT', 'METAL', 'MIGHT', 'MINOR', 'MINTY', 'MIRTH', 'MIXER',
  'MODEL', 'MONEY', 'MORAL', 'MOTOR', 'MOUNT', 'MOUSE', 'MOVIE', 'MURAL', 'MUSIC', 'NAVEL',
  'NERVE', 'NEWER', 'NEWLY', 'NICER', 'NOISE', 'NORTH', 'NOTCH', 'NURSE', 'OFTEN', 'ONSET',
  'OPERA', 'ORDER', 'OTHER', 'OUTER', 'OWNER', 'PANEL', 'PANIC', 'PARKA', 'PASTE', 'PATCH',
  'PAUSE', 'PEACE', 'PENNY', 'PERCH', 'PHONE', 'PIECE', 'PILOT', 'PIZZA', 'PLACE', 'PLAID',
  'PLAIN', 'PLANE', 'PLAZA', 'PLUCK', 'PLUMB', 'PLUME', 'POINT', 'POISE', 'POLKA', 'PONDY',
  'POWER', 'PRESS', 'PRICE', 'PRIME', 'PRINT', 'PRIOR', 'PRIZE', 'PROOF', 'PROSE', 'PROUD',
  'PROVE', 'PURSE', 'QUACK', 'QUEEN', 'QUERY', 'QUEST', 'QUICK', 'QUOTA', 'QUOTE', 'RADIO',
  'RAISE', 'RALLY', 'RANCH', 'RANGE', 'RAPID', 'RATIO', 'READY', 'REALM', 'REBEL', 'REIGN',
  'RELAX', 'RELAY', 'RENEW', 'REPAY', 'REPLY', 'RESET', 'RIDER', 'RIDGE', 'RIGHT', 'RIGID',
  'RINSE', 'RISKY', 'ROBIN', 'ROBOT', 'ROCKY', 'ROOFY', 'ROUTE', 'ROVER', 'RUGBY', 'RULER',
  'SADLY', 'SAFER', 'SAINT', 'SALON', 'SANDY', 'SATIN', 'SAVED', 'SCALE', 'SCARF', 'SCENE',
  'SCENT', 'SCOOP', 'SCORE', 'SCOUT', 'SCRUB', 'SEIZE', 'SENSE', 'SERVE', 'SEVEN', 'SHADE',
  'SHAKE', 'SHALL', 'SHAPE', 'SHARP', 'SHEEP', 'SHEET', 'SHELF', 'SHIFT', 'SHIRT', 'SHOCK',
  'SHORT', 'SHOUT', 'SIGHT', 'SIXTH', 'SIXTY', 'SIZED', 'SKILL', 'SKULL', 'SLATE', 'SLIDE',
  'SLOPE', 'SMALL', 'SMART', 'SMELL', 'SNACK', 'SNAIL', 'SNAPS', 'SNEAK', 'SOLID', 'SOLVE',
  'SORRY', 'SPACE', 'SPARE', 'SPARK', 'SPEAK', 'SPEED', 'SPELL', 'SPEND', 'SPLIT', 'SPOKE',
  'SPORT', 'SPRAY', 'STACK', 'STAFF', 'STAGE', 'STAIR', 'STALL', 'STAND', 'STARE', 'START',
  'STATE', 'STAYS', 'STEAD', 'STEEP', 'STEER', 'STICK', 'STIFF', 'STOCK', 'STOOP', 'STORY',
  'STRAP', 'STRIP', 'STUCK', 'STUFF', 'SUITE', 'SUPER', 'SURGE', 'SWAMP', 'SWARM', 'SWEAR',
  'SWEEP', 'SWEPT', 'SWIFT', 'SWING', 'SWORN', 'SYRUP', 'TACKY', 'TAKEN', 'TALKS', 'TAPER',
  'TASTY', 'TEASE', 'TEMPO', 'TENSE', 'TENTH', 'THEME', 'THERE', 'THESE', 'THICK', 'THING',
  'THIRD', 'THORN', 'THOSE', 'THREE', 'THROW', 'THUMB', 'TIGER', 'TIGHT', 'TIMER', 'TIMES',
  'TIRED', 'TITLE', 'TODAY', 'TOKEN', 'TOPIC', 'TOTAL', 'TOWER', 'TRACE', 'TRADE', 'TREND',
  'TRIAL', 'TRICK', 'TRIED', 'TROOP', 'TRUCK', 'TRUST', 'TRUTH', 'TUBES', 'TUNER', 'TURNS',
  'TWICE', 'TWINS', 'TWIST', 'ULTRA', 'UNCLE', 'UNDER', 'UNTIL', 'UPPER', 'UPSET', 'URBAN',
  'USAGE', 'USUAL', 'VALID', 'VALUE', 'VAULT', 'VENUE', 'VIGOR', 'VILLA', 'VISOR', 'VITAL',
  'VIVID', 'VOCAL', 'WAGON', 'WAIST', 'WAKEN', 'WASTE', 'WATCH', 'WEARY', 'WEAVE', 'WEDGE',
  'WHALE', 'WHEAT', 'WHEEL', 'WHERE', 'WHICH', 'WHILE', 'WHIPY', 'WHOLE', 'WHOSE', 'WIDER',
  'WIDTH', 'WINCH', 'WINDY', 'WIPER', 'WITCH', 'WOMAN', 'WOMEN', 'WORST', 'WORTH', 'WOULD',
  'WOUND', 'WRIST', 'WROTE', 'YARDS', 'YEARN', 'YEARS', 'YEAST', 'YIELD', 'YOUNG', 'YOURS',
  'ZEBRA', 'ZONES',
].filter((w) => /^[A-Z]{5}$/.test(w) && !['CANDL', 'CLOVE', 'ELEVE', 'HUMBL', 'MEADO', 'PONDY', 'ROOFY', 'WHIPY'].includes(w)))];

export function evalWordleGuess(guess, target) {
  const res = ['absent', 'absent', 'absent', 'absent', 'absent'];
  const rem = target.split('');
  for (let i = 0; i < 5; i += 1) {
    if (guess[i] === target[i]) {
      res[i] = 'correct';
      rem[i] = null;
    }
  }
  for (let i = 0; i < 5; i += 1) {
    if (res[i] === 'correct') continue;
    const idx = rem.indexOf(guess[i]);
    if (idx >= 0) {
      res[i] = 'present';
      rem[idx] = null;
    }
  }
  return res;
}

const WORDLE_VALID_SET = new Set(UNIQUE_WORDLE_TARGETS);
function isPlayableWordleWord(word) {
  if (!/^[A-Z]{5}$/.test(word)) return false;
  if (WORDLE_VALID_SET.has(word)) return true;
  // Friendly English sanity check (must have at least 1 vowel/Y and not all same letter)
  return /[AEIOUY]/.test(word) && new Set(word).size >= 2;
}

const KB_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
];

export function startCozyWordleGame(canvas, callbacks = {}, coopOption = null) {
  const W = 340;
  const H = 432;
  const ctx = canvas.getContext('2d');
  const isCoop = Boolean(coopOption && coopOption.enabled);
  const myRole = coopOption?.role === 'guest' ? 'guest' : 'host';
  let target = UNIQUE_WORDLE_TARGETS[Math.floor(Math.random() * UNIQUE_WORDLE_TARGETS.length)];
  let guesses = []; // [{ word, evals, flipAt }]
  let current = '';
  let makingSecret = false;
  let secretDraft = '';
  let hintUsed = false;
  let hintText = '';
  let keyStates = {}; // letter -> 'correct' | 'present' | 'absent'
  let rowShake = null; // { row, startAt, dur }
  let popAt = 0;
  let won = false;
  let finished = false;
  let destroyed = false;
  let paused = false;
  let rafId = 0;
  let particles = [];

  const sfx = (n) => { try { callbacks.onSound?.(n); } catch { /* ignore */ } };
  const emitProgress = (s, h) => { try { callbacks.onProgress?.({ statusText: s, hintText: h }); } catch { /* ignore */ } };
  const broadcast = (pkt) => { if (isCoop && coopOption?.send) { try { coopOption.send(pkt); } catch { /* ignore */ } } };

  function resize() {
    const dpr = getDpr();
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hasAnim(now) {
    if (rowShake && now - rowShake.startAt < rowShake.dur) return true;
    if (now - popAt < 220) return true;
    if (guesses.some((g) => now - g.flipAt < 900)) return true;
    if (particles.length > 0) return true;
    return false;
  }

  function ensureLoop() {
    if (destroyed || paused || rafId) return;
    const tick = (now) => {
      rafId = 0;
      if (destroyed || paused || (typeof document !== 'undefined' && document.hidden)) return;
      draw(now);
      if (hasAnim(now)) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function updateKeyColors(word, evals) {
    const rank = { absent: 1, present: 2, correct: 3 };
    for (let i = 0; i < 5; i += 1) {
      const ch = word[i];
      if ((rank[evals[i]] || 0) > (rank[keyStates[ch]] || 0)) {
        keyStates[ch] = evals[i];
      }
    }
  }

  function resetRound(newTarget = null, { fromRemote = false } = {}) {
    target = (newTarget && /^[A-Z]{5}$/.test(newTarget))
      ? newTarget
      : UNIQUE_WORDLE_TARGETS[Math.floor(Math.random() * UNIQUE_WORDLE_TARGETS.length)];
    guesses = [];
    current = '';
    makingSecret = false;
    secretDraft = '';
    hintUsed = false;
    hintText = '';
    keyStates = {};
    won = false;
    finished = false;
    particles = [];
    if (!fromRemote && isCoop) broadcast({ type: 'wordle_init', word: target });
    emitProgress('Crack the 5-letter word!', isCoop ? 'Co-Op shared board live with your partner!' : 'Type or tap letters to guess.');
    ensureLoop();
  }

  function finishRound(didWin) {
    if (finished) return;
    finished = true;
    won = didWin;
    const tries = guesses.length;
    const score = didWin ? [320, 280, 240, 200, 160, 130][Math.min(5, tries - 1)] : Math.max(40, guesses.length * 14);
    const stars = didWin ? (tries <= 4 ? 3 : 2) : (Object.values(keyStates).includes('correct') ? 1 : 0);
    const coins = didWin ? (tries <= 3 ? 65 : 48) : 18;
    const summary = didWin ? `Solved ${target} in ${tries}/6!` : `Word was ${target}! So close!`;
    emitProgress(summary, 'Tap New for another round!');
    if (didWin) spawnSparkles(particles, W / 2, 160, 20);
    ensureLoop();
    setTimeout(() => {
      if (destroyed) return;
      const done = typeof callbacks.onComplete === 'function' ? callbacks.onComplete : callbacks.onFinish;
      done?.({ score, stars, coins, won: didWin, coopPartnerActive: isCoop, summary });
    }, 1250);
  }

  function submitGuess(wordOverride = null, { fromRemote = false } = {}) {
    if (finished) return;
    if (makingSecret && !fromRemote) {
      if (secretDraft.length !== 5 || !isPlayableWordleWord(secretDraft)) {
        rowShake = { row: 0, startAt: performance.now(), dur: 380 };
        sfx('woodClick');
        emitProgress('Enter a valid 5-letter secret word!', 'Try a cozy word like HEART or TOAST.');
        ensureLoop();
        return;
      }
      const chosen = secretDraft;
      resetRound(chosen, { fromRemote: true });
      broadcast({ type: 'wordle_custom', word: chosen });
      emitProgress('Custom word set!', 'Your partner can start guessing it right now!');
      return;
    }

    const word = (wordOverride || current).toUpperCase();
    if (word.length !== 5 || !isPlayableWordleWord(word)) {
      rowShake = { row: guesses.length, startAt: performance.now(), dur: 380 };
      sfx('woodClick');
      emitProgress(word.length < 5 ? 'Need 5 letters!' : 'Try a real 5-letter word!', '');
      ensureLoop();
      return;
    }
    const evals = evalWordleGuess(word, target);
    const now = performance.now();
    guesses.push({ word, evals, flipAt: now });
    updateKeyColors(word, evals);
    if (!wordOverride) current = '';
    sfx(evals.every((e) => e === 'correct') ? 'chime' : 'pop');
    if (!fromRemote && isCoop) broadcast({ type: 'wordle_guess', word });

    if (word === target) {
      finishRound(true);
    } else if (guesses.length >= 6) {
      finishRound(false);
    } else {
      emitProgress(`${6 - guesses.length} guesses left`, hintText || 'Green = right spot, Gold = wrong spot.');
    }
    ensureLoop();
  }

  function pressKey(k) {
    if (destroyed || paused || finished) return;
    if (makingSecret) {
      if (k === 'DEL') secretDraft = secretDraft.slice(0, -1);
      else if (k === 'ENT') submitGuess();
      else if (/^[A-Z]$/.test(k) && secretDraft.length < 5) { secretDraft += k; popAt = performance.now(); sfx('woodClick'); }
      ensureLoop();
      return;
    }
    if (k === 'DEL') {
      current = current.slice(0, -1);
      sfx('woodClick');
    } else if (k === 'ENT') {
      submitGuess();
    } else if (/^[A-Z]$/.test(k) && current.length < 5) {
      current += k;
      popAt = performance.now();
      sfx('woodClick');
    }
    ensureLoop();
  }

  function giveHint() {
    if (hintUsed || finished) return;
    const unfound = [];
    for (let i = 0; i < 5; i += 1) {
      const already = guesses.some((g) => g.word[i] === target[i]);
      if (!already) unfound.push(i);
    }
    if (!unfound.length) return;
    const pick = unfound[Math.floor(Math.random() * unfound.length)];
    hintUsed = true;
    hintText = `Hint: #${pick + 1} is "${target[pick]}"`;
    sfx('pop');
    emitProgress(hintText, 'Keep guessing!');
    ensureLoop();
  }

  function draw(now = performance.now()) {
    if (destroyed) return;
    resize();
    particles = particles.filter((p) => now - p.startAt < p.dur);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = CREAM;
    ctx.fillRect(0, 0, W, H);

    // Top controls
    drawPill(ctx, 16, 10, 88, 26, makingSecret ? 'Cancel' : 'Make Word', makingSecret ? ROSE : '#FFFDF7', 10);
    drawPill(ctx, 110, 10, 62, 26, hintUsed ? 'Hinted' : 'Hint', hintUsed ? '#EAE2D6' : '#FFE27A', 10);
    drawPill(ctx, 178, 10, 56, 26, 'New', MATCHA, 10);
    drawPill(ctx, 240, 10, 84, 26, isCoop ? 'Co-Op Live' : 'Solo Cozy', '#E1D5F8', 10);

    // Subtle status ribbon
    ctx.fillStyle = INK;
    ctx.font = '800 10.5px Quicksand, Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const banner = makingSecret
      ? `Set secret word: ${secretDraft.padEnd(5, '_')}`
      : (hintText || (finished ? (won ? `Yay! ${target}!` : `Word: ${target}`) : '5 letters, 6 cozy tries!'));
    ctx.fillText(banner, W / 2, 50);

    // 5x6 Wordle grid
    const tile = 41;
    const gap = 5;
    const gx = (W - (tile * 5 + gap * 4)) / 2;
    const gy = 64;

    for (let r = 0; r < 6; r += 1) {
      let sx = 0;
      if (rowShake && rowShake.row === r && now - rowShake.startAt < rowShake.dur) {
        const u = (now - rowShake.startAt) / rowShake.dur;
        sx = Math.sin(u * Math.PI * 8) * 6 * (1 - u);
      }
      const g = guesses[r];
      const isCur = !g && r === guesses.length && !finished && !makingSecret;
      for (let c = 0; c < 5; c += 1) {
        const x = gx + c * (tile + gap) + sx;
        const y = gy + r * (tile + gap);
        let ch = '';
        let fill = CARD_BG;
        let textCol = INK;
        let scaleX = 1;
        let scaleY = 1;

        if (g) {
          ch = g.word[c];
          const age = now - g.flipAt - c * 110;
          if (age < 0) {
            fill = CARD_BG;
          } else if (age < 260) {
            const p = age / 260;
            scaleY = Math.abs(Math.cos(p * Math.PI));
            if (p >= 0.5) {
              fill = g.evals[c] === 'correct' ? GREEN : g.evals[c] === 'present' ? GOLD : SLATE;
              textCol = '#FFFDF7';
            }
          } else {
            fill = g.evals[c] === 'correct' ? GREEN : g.evals[c] === 'present' ? GOLD : SLATE;
            textCol = '#FFFDF7';
            if (won && r === guesses.length - 1) {
              const wave = Math.max(0, Math.sin(((now - g.flipAt) * 0.008) - c * 0.6));
              scaleY = 1 + wave * 0.05;
            }
          }
        } else if (isCur && c < current.length) {
          ch = current[c];
          fill = '#FFF3DC';
          if (c === current.length - 1 && now - popAt < 140) {
            const u = (now - popAt) / 140;
            const sc = 1 + Math.sin(u * Math.PI) * 0.16;
            scaleX = sc; scaleY = sc;
          }
        }

        ctx.save();
        ctx.translate(x + tile / 2, y + tile / 2);
        ctx.scale(scaleX, Math.max(0.06, scaleY));
        drawRound(ctx, -tile / 2, -tile / 2, tile, tile, 8);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = ch ? 2.4 : 1.8;
        ctx.strokeStyle = INK;
        ctx.stroke();
        if (ch) {
          ctx.fillStyle = textCol;
          ctx.font = '800 18px Fredoka, Quicksand, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ch, 0, 1);
        }
        ctx.restore();
      }
    }

    // On-screen QWERTY keyboard
    const ky0 = 342;
    const kh = 24;
    const kgap = 3;
    KB_ROWS.forEach((row, ri) => {
      const kwBase = 28;
      const totalW = row.reduce((acc, k) => acc + (k.length > 1 ? 42 : kwBase), 0) + kgap * (row.length - 1);
      let x = (W - totalW) / 2;
      const y = ky0 + ri * (kh + 5);
      row.forEach((k) => {
        const kw = k.length > 1 ? 42 : kwBase;
        const st = keyStates[k];
        const bg = k === 'ENT' ? '#FFE27A' : k === 'DEL' ? '#FAD2DC' : st === 'correct' ? GREEN : st === 'present' ? GOLD : st === 'absent' ? '#C2B7AC' : CARD_BG;
        drawRound(ctx, x, y, kw, kh, 6);
        ctx.fillStyle = bg; ctx.fill();
        ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
        ctx.fillStyle = (st === 'correct' || st === 'present' || st === 'absent') ? '#FFFDF7' : INK;
        ctx.font = `800 ${k.length > 1 ? 9 : 11}px Quicksand, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(k, x + kw / 2, y + kh / 2 + 0.5);
        x += kw + kgap;
      });
    });

    drawParticles(ctx, particles, now);
  }

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * W, y: ((e.clientY - r.top) / Math.max(1, r.height)) * H };
  }

  function handlePointerDown(e) {
    if (destroyed || paused) return;
    const p = toLogical(e);
    if (p.y >= 8 && p.y <= 38) {
      if (p.x >= 16 && p.x <= 104) { makingSecret = !makingSecret; secretDraft = ''; ensureLoop(); return; }
      if (p.x >= 110 && p.x <= 172) { giveHint(); return; }
      if (p.x >= 178 && p.x <= 234) { resetRound(); return; }
    }
    const ky0 = 342;
    const kh = 24;
    const kgap = 3;
    for (let ri = 0; ri < KB_ROWS.length; ri += 1) {
      const y = ky0 + ri * (kh + 5);
      if (p.y >= y && p.y <= y + kh) {
        const row = KB_ROWS[ri];
        const kwBase = 28;
        const totalW = row.reduce((acc, k) => acc + (k.length > 1 ? 42 : kwBase), 0) + kgap * (row.length - 1);
        let x = (W - totalW) / 2;
        for (const k of row) {
          const kw = k.length > 1 ? 42 : kwBase;
          if (p.x >= x && p.x <= x + kw) { pressKey(k); return; }
          x += kw + kgap;
        }
      }
    }
  }

  function handleKeyDown(e) {
    if (destroyed || paused || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.key === 'Enter') { e.preventDefault(); pressKey('ENT'); }
    else if (e.key === 'Backspace') { e.preventDefault(); pressKey('DEL'); }
    else if (/^[a-zA-Z]$/.test(e.key)) { pressKey(e.key.toUpperCase()); }
  }

  let unsubNet = null;
  if (isCoop && typeof coopOption.onEvent === 'function') {
    unsubNet = coopOption.onEvent((pkt) => {
      if (destroyed || !pkt || typeof pkt !== 'object') return;
      if ((pkt.type === 'wordle_init' || pkt.type === 'wordle_custom') && pkt.word) {
        resetRound(pkt.word, { fromRemote: true });
        if (pkt.type === 'wordle_custom') emitProgress('Partner set a secret word!', 'Crack their 5-letter word together!');
      } else if (pkt.type === 'wordle_guess' && pkt.word) {
        submitGuess(pkt.word, { fromRemote: true });
      }
    });
    if (myRole === 'host') broadcast({ type: 'wordle_init', word: target });
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  if (typeof window !== 'undefined') window.addEventListener('keydown', handleKeyDown);
  emitProgress('Crack the 5-letter word!', isCoop ? 'Shared Wordle board with your partner!' : 'Type or tap letters below.');
  ensureLoop();

  return {
    pause() { paused = true; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } },
    resume() { paused = false; ensureLoop(); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      if (typeof window !== 'undefined') window.removeEventListener('keydown', handleKeyDown);
      try { unsubNet?.(); } catch { /* ignore */ }
      canvas.width = 0; canvas.height = 0;
    },
  };
}

// ==========================================================================
// 2. WORD LINKS (#25 - NYT Connections Style, 24 Clever Puzzles)
// ==========================================================================

export const WORD_LINKS_PUZZLES = [
  { groups: [
    { cat: 'CAFE DRINKS', color: '#F7D868', words: ['LATTE', 'MOCHA', 'MATCHA', 'CIDER'] },
    { cat: 'PASTRY SHOP', color: '#9BD488', words: ['SCONE', 'DONUT', 'ECLAIR', 'TART'] },
    { cat: 'COZY BLANKET', color: '#98CEF6', words: ['QUILT', 'THROW', 'FLEECE', 'DUVET'] },
    { cat: 'WORDS WITH "HEART"', color: '#CCA8F4', words: ['SWEET', 'BREAK', 'BEAT', 'WARM'] },
  ]},
  { groups: [
    { cat: 'CITRUS FRUITS', color: '#F7D868', words: ['LEMON', 'YUZU', 'LIME', 'POMELO'] },
    { cat: 'SOFT PETS', color: '#9BD488', words: ['CORGI', 'OTTER', 'BUNNY', 'SHIBA'] },
    { cat: 'SKY THINGS', color: '#98CEF6', words: ['CLOUD', 'COMET', 'STAR', 'MOON'] },
    { cat: '___ CAKE', color: '#CCA8F4', words: ['PAN', 'CUP', 'SHORT', 'CHEESE'] },
  ]},
  { groups: [
    { cat: 'DATE NIGHT IDEAS', color: '#F7D868', words: ['PICNIC', 'MOVIE', 'DINNER', 'STROLL'] },
    { cat: 'GARDEN BLOOMS', color: '#9BD488', words: ['TULIP', 'ROSE', 'PEONY', 'DAISY'] },
    { cat: 'MUSIC GEAR', color: '#98CEF6', words: ['VINYL', 'PIANO', 'FLUTE', 'DRUM'] },
    { cat: 'GO WITH "HONEY"', color: '#CCA8F4', words: ['MOON', 'COMB', 'DEW', 'BEE'] },
  ]},
  { groups: [
    { cat: 'BREAKFAST SPREAD', color: '#F7D868', words: ['TOAST', 'WAFFLE', 'BAGEL', 'CREPE'] },
    { cat: 'KITCHEN TOOLS', color: '#9BD488', words: ['WHISK', 'LADLE', 'TONGS', 'KNIFE'] },
    { cat: 'WEATHER WORDS', color: '#98CEF6', words: ['RAIN', 'FROST', 'BREEZE', 'MIST'] },
    { cat: 'COLORS & FRUITS', color: '#CCA8F4', words: ['PEACH', 'PLUM', 'CHERRY', 'OLIVE'] },
  ]},
  { groups: [
    { cat: 'COZY ROOMS', color: '#F7D868', words: ['LOFT', 'STUDY', 'PATIO', 'BATH'] },
    { cat: 'BOARD GAMES', color: '#9BD488', words: ['CHESS', 'CLUE', 'RISK', 'LIFE'] },
    { cat: 'SPICES', color: '#98CEF6', words: ['CLOVE', 'SAGE', 'THYME', 'BASIL'] },
    { cat: 'TEA ___', color: '#CCA8F4', words: ['CUP', 'POT', 'LEAF', 'SPOON'] },
  ]},
  { groups: [
    { cat: 'BEACH TRIP', color: '#F7D868', words: ['SHELL', 'TOWEL', 'WAVE', 'SAND'] },
    { cat: 'PASTA SHAPES', color: '#9BD488', words: ['PENNE', 'ORZO', 'FUSILLI', 'BOWTIE'] },
    { cat: 'FABRIC TYPES', color: '#98CEF6', words: ['LINEN', 'SILK', 'SATIN', 'DENIM'] },
    { cat: 'SOUND LIKE LETTERS', color: '#CCA8F4', words: ['BEE', 'JAY', 'PEA', 'CUE'] },
  ]},
  { groups: [
    { cat: 'TREES', color: '#F7D868', words: ['MAPLE', 'BIRCH', 'CEDAR', 'OAK'] },
    { cat: 'CHEESES', color: '#9BD488', words: ['BRIE', 'GOUDA', 'FETA', 'SWISS'] },
    { cat: 'GEMSTONES', color: '#98CEF6', words: ['PEARL', 'OPAL', 'RUBY', 'JADE'] },
    { cat: '___ BUTTER', color: '#CCA8F4', words: ['PEANUT', 'KAYA', 'APPLE', 'COCOA'] },
  ]},
  { groups: [
    { cat: 'DANCE STYLES', color: '#F7D868', words: ['WALTZ', 'SWING', 'TANGO', 'SALSA'] },
    { cat: 'TRAVEL CITIES', color: '#9BD488', words: ['PARIS', 'KYOTO', 'SEOUL', 'VENICE'] },
    { cat: 'WINTER CLOTHES', color: '#98CEF6', words: ['SCARF', 'COAT', 'BOOT', 'BEANIE'] },
    { cat: '___ LIGHT', color: '#CCA8F4', words: ['STAR', 'MOON', 'FAIRY', 'DAY'] },
  ]},
  { groups: [
    { cat: 'BERRIES', color: '#F7D868', words: ['BLACK', 'BLUE', 'STRAW', 'RASP'] },
    { cat: 'CAMPING GEAR', color: '#9BD488', words: ['TENT', 'TORCH', 'ROPE', 'MAP'] },
    { cat: 'CARDS & MAGIC', color: '#98CEF6', words: ['ACE', 'SPADE', 'TRICK', 'DECK'] },
    { cat: 'SWEET ___', color: '#CCA8F4', words: ['PEA', 'CORN', 'TALK', 'SPOT'] },
  ]},
  { groups: [
    { cat: 'CHOCOLATE TYPES', color: '#F7D868', words: ['DARK', 'MILK', 'WHITE', 'RUBY'] },
    { cat: 'DESK ITEMS', color: '#9BD488', words: ['LAMP', 'PEN', 'MUG', 'MOUSE'] },
    { cat: 'BOAT PARTS', color: '#98CEF6', words: ['SAIL', 'BOW', 'DECK', 'OAR'] },
    { cat: 'HIDDEN ANIMALS', color: '#CCA8F4', words: ['CATNIP', 'FOXGLOVE', 'BEARISH', 'DOGWOOD'] },
  ]},
  { groups: [
    { cat: 'SOUP KINDS', color: '#F7D868', words: ['MISO', 'RAMEN', 'PHO', 'BROTH'] },
    { cat: 'SEASONS', color: '#9BD488', words: ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'] },
    { cat: 'CLOCK PARTS', color: '#98CEF6', words: ['HAND', 'FACE', 'TICK', 'CHIME'] },
    { cat: 'SUN ___', color: '#CCA8F4', words: ['BEAM', 'FLOWER', 'SET', 'SCREEN'] },
  ]},
  { groups: [
    { cat: 'SHAPES', color: '#F7D868', words: ['CIRCLE', 'OVAL', 'HEART', 'STAR'] },
    { cat: 'FRUIT TOPPINGS', color: '#9BD488', words: ['KIWI', 'MANGO', 'FIG', 'BERRY'] },
    { cat: 'SPA DAY', color: '#98CEF6', words: ['TUB', 'STEAM', 'TOWEL', 'SCENT'] },
    { cat: 'GOLDEN ___', color: '#CCA8F4', words: ['HOUR', 'RING', 'RULE', 'GATE'] },
  ]},
  { groups: [
    { cat: 'NUTS', color: '#F7D868', words: ['ALMOND', 'WALNUT', 'PECAN', 'CASHEW'] },
    { cat: 'BIRD NAMES', color: '#9BD488', words: ['ROBIN', 'DUCK', 'FINCH', 'SWAN'] },
    { cat: 'SHOE TYPES', color: '#98CEF6', words: ['LOAFER', 'SLIP', 'BOOT', 'CLOG'] },
    { cat: 'ICE ___', color: '#CCA8F4', words: ['CREAM', 'BERG', 'CUBE', 'RINK'] },
  ]},
  { groups: [
    { cat: 'ICED DRINKS', color: '#F7D868', words: ['BOBA', 'SODA', 'TONIC', 'SHAKER'] },
    { cat: 'PLANETS', color: '#9BD488', words: ['VENUS', 'MARS', 'EARTH', 'SATURN'] },
    { cat: 'FEELINGS', color: '#98CEF6', words: ['COZY', 'HAPPY', 'CALM', 'PROUD'] },
    { cat: 'CANDLE ___', color: '#CCA8F4', words: ['LIGHT', 'WAX', 'WICK', 'HOLDER'] },
  ]},
  { groups: [
    { cat: 'WOOD TYPES', color: '#F7D868', words: ['PINE', 'CHERRY', 'WALNUT', 'ASH'] },
    { cat: 'BREADS', color: '#9BD488', words: ['NAAN', 'PITA', 'RYE', 'ROLL'] },
    { cat: 'RAIN SOUNDS', color: '#98CEF6', words: ['DRIP', 'PATTER', 'PLINK', 'DROP'] },
    { cat: '___ NOTE', color: '#CCA8F4', words: ['LOVE', 'STICKY', 'KEY', 'FOOT'] },
  ]},
  { groups: [
    { cat: 'MOOD COLORS', color: '#F7D868', words: ['MINT', 'BLUSH', 'LILAC', 'CREAM'] },
    { cat: 'BOOK WORDS', color: '#9BD488', words: ['PAGE', 'SPINE', 'COVER', 'PLOT'] },
    { cat: 'CAMP SNACKS', color: '#98CEF6', words: ['SMORE', 'PRETZEL', 'APPLE', 'CHIPS'] },
    { cat: 'PAPER ___', color: '#CCA8F4', words: ['PLANE', 'CLIP', 'BACK', 'CRANE'] },
  ]},
  { groups: [
    { cat: 'COFFEE BREW', color: '#F7D868', words: ['DRIP', 'PRESS', 'POUR', 'SHOT'] },
    { cat: 'FOREST FLOOR', color: '#9BD488', words: ['MOSS', 'FERN', 'ACORN', 'TWIG'] },
    { cat: 'GAMES ACTIONS', color: '#98CEF6', words: ['SWAP', 'DROP', 'STACK', 'MERGE'] },
    { cat: 'DOUBLE O', color: '#CCA8F4', words: ['BLOOM', 'SPOON', 'MOOD', 'COOK'] },
  ]},
  { groups: [
    { cat: 'SOFT SOUNDS', color: '#F7D868', words: ['HUM', 'PURR', 'SIGH', 'COO'] },
    { cat: 'DINER CLASSICS', color: '#9BD488', words: ['FRIES', 'SHAKE', 'PIE', 'MELT'] },
    { cat: 'SEWING KIT', color: '#98CEF6', words: ['YARN', 'NEEDLE', 'PIN', 'BUTTON'] },
    { cat: '___ BOWL', color: '#CCA8F4', words: ['SUGAR', 'RICE', 'FISH', 'SALAD'] },
  ]},
  { groups: [
    { cat: 'TEA FLAVORS', color: '#F7D868', words: ['CHAI', 'EARL', 'OOLONG', 'GREEN'] },
    { cat: 'BAKER GEAR', color: '#9BD488', words: ['APRON', 'MITT', 'PAN', 'TRAY'] },
    { cat: 'PARK FEATURES', color: '#98CEF6', words: ['BENCH', 'POND', 'SWING', 'BRIDGE'] },
    { cat: 'NIGHT ___', color: '#CCA8F4', words: ['CAP', 'OWL', 'MARE', 'SHIFT'] },
  ]},
  { groups: [
    { cat: 'JUICY FRUITS', color: '#F7D868', words: ['MELON', 'GRAPE', 'PEAR', 'MANGO'] },
    { cat: 'CRAFT SUPPLIES', color: '#9BD488', words: ['GLUE', 'TAPE', 'PAINT', 'BRUSH'] },
    { cat: 'ART STYLES', color: '#98CEF6', words: ['SKETCH', 'INK', 'PASTEL', 'OIL'] },
    { cat: '___ BELL', color: '#CCA8F4', words: ['DOOR', 'BLUE', 'COW', 'RING'] },
  ]},
  { groups: [
    { cat: 'MEAL TIMES', color: '#F7D868', words: ['BRUNCH', 'LUNCH', 'DINNER', 'SNACK'] },
    { cat: 'TIME UNITS', color: '#9BD488', words: ['HOUR', 'DAY', 'WEEK', 'MONTH'] },
    { cat: 'LANDFORMS', color: '#98CEF6', words: ['HILL', 'COVE', 'VALLEY', 'CLIFF'] },
    { cat: 'CHOCOLATE ___', color: '#CCA8F4', words: ['CHIP', 'BAR', 'SYRUP', 'CAKE'] },
  ]},
  { groups: [
    { cat: 'PICNIC ITEMS', color: '#F7D868', words: ['BASKET', 'CLOTH', 'JAM', 'CUP'] },
    { cat: 'CAT MOVES', color: '#9BD488', words: ['NAP', 'PAW', 'PURR', 'POUNCE'] },
    { cat: 'SWEET ACTIONS', color: '#98CEF6', words: ['HUG', 'KISS', 'LEAN', 'HOLD'] },
    { cat: 'SPRING ___', color: '#CCA8F4', words: ['ROLL', 'TIME', 'BOARD', 'BREAK'] },
  ]},
  { groups: [
    { cat: 'SOUR THINGS', color: '#F7D868', words: ['VINEGAR', 'PICKLE', 'CITRUS', 'TART'] },
    { cat: 'MAP SYMBOLS', color: '#9BD488', words: ['PIN', 'ARROW', 'NORTH', 'KEY'] },
    { cat: 'BEDDING', color: '#98CEF6', words: ['SHEET', 'PILLOW', 'SHAM', 'THROW'] },
    { cat: '___ DREAM', color: '#CCA8F4', words: ['DAY', 'PIPE', 'FEVER', 'TEAM'] },
  ]},
  { groups: [
    { cat: 'COZY DRINKS', color: '#F7D868', words: ['COCOA', 'CHAI', 'MILK', 'BROTH'] },
    { cat: 'SMALL HOMES', color: '#9BD488', words: ['CABIN', 'NEST', 'DEN', 'SHACK'] },
    { cat: 'SMILE WORDS', color: '#98CEF6', words: ['GRIN', 'BEAM', 'SMIRK', 'CHUCKLE'] },
    { cat: 'BLUE ___', color: '#CCA8F4', words: ['BIRD', 'MOON', 'JAY', 'BERRY'] },
  ]},
];

export function startWordLinksGame(canvas, callbacks = {}, coopOption = null) {
  const W = 340;
  const H = 416;
  const ctx = canvas.getContext('2d');
  const isCoop = Boolean(coopOption && coopOption.enabled);
  let pIdx = Math.floor(Math.random() * WORD_LINKS_PUZZLES.length);
  let remaining = [];
  let solved = [];
  let selected = []; // up to 4 words
  let partnerSel = [];
  let mistakes = 0;
  const maxMistakes = 4;
  let shakeAt = 0;
  let statusNote = 'Group 4 related words!';
  let finished = false;
  let destroyed = false;
  let paused = false;
  let rafId = 0;
  let particles = [];

  const sfx = (n) => { try { callbacks.onSound?.(n); } catch { /* ignore */ } };
  const emitProgress = (s, h) => { try { callbacks.onProgress?.({ statusText: s, hintText: h }); } catch { /* ignore */ } };
  const broadcast = (pkt) => { if (isCoop && coopOption?.send) { try { coopOption.send(pkt); } catch { /* ignore */ } } };

  function resize() {
    const dpr = getDpr();
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hasAnim(now) {
    return (shakeAt && now - shakeAt < 400) || particles.length > 0;
  }

  function ensureLoop() {
    if (destroyed || paused || rafId) return;
    const tick = (now) => {
      rafId = 0;
      if (destroyed || paused || (typeof document !== 'undefined' && document.hidden)) return;
      draw(now);
      if (hasAnim(now)) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function loadPuzzle(nextIdx, { fromRemote = false } = {}) {
    pIdx = ((nextIdx % WORD_LINKS_PUZZLES.length) + WORD_LINKS_PUZZLES.length) % WORD_LINKS_PUZZLES.length;
    const puz = WORD_LINKS_PUZZLES[pIdx];
    solved = [];
    selected = [];
    partnerSel = [];
    mistakes = 0;
    finished = false;
    particles = [];
    remaining = shuffleArr(puz.groups.flatMap((g) => g.words));
    statusNote = 'Pick 4 words that share a link!';
    if (!fromRemote && isCoop) broadcast({ type: 'links_init', pIdx, remaining });
    emitProgress(statusNote, 'Yellow is easiest, Purple is tricky!');
    ensureLoop();
  }

  function finish(didWin) {
    if (finished) return;
    finished = true;
    const score = didWin ? Math.max(150, 320 - mistakes * 40) : solved.length * 55;
    const stars = didWin ? (mistakes <= 1 ? 3 : 2) : (solved.length >= 2 ? 1 : 0);
    const coins = didWin ? 62 : Math.max(16, solved.length * 14);
    const summary = didWin ? `Solved all 4 links (${mistakes} miss)!` : `Found ${solved.length}/4 word links!`;
    if (didWin) spawnSparkles(particles, W / 2, 180, 20);
    ensureLoop();
    setTimeout(() => {
      if (destroyed) return;
      const done = typeof callbacks.onComplete === 'function' ? callbacks.onComplete : callbacks.onFinish;
      done?.({ score, stars, coins, won: didWin, coopPartnerActive: isCoop, summary });
    }, 1100);
  }

  function submitGroup({ fromRemote = false, remoteWords = null } = {}) {
    if (finished) return;
    const pick = remoteWords || selected;
    if (pick.length !== 4) { statusNote = 'Pick 4 words first!'; ensureLoop(); return; }
    const puz = WORD_LINKS_PUZZLES[pIdx];
    const match = puz.groups.find((g) => !solved.includes(g) && pick.every((w) => g.words.includes(w)));
    if (match) {
      solved.push(match);
      remaining = remaining.filter((w) => !match.words.includes(w));
      selected = [];
      partnerSel = [];
      statusNote = `Found: ${match.cat}!`;
      spawnSparkles(particles, W / 2, 90 + solved.length * 52, 12);
      sfx('chime');
      if (!fromRemote && isCoop) broadcast({ type: 'links_solve', words: pick });
      if (solved.length === 4) finish(true);
    } else {
      const oneAway = puz.groups.some((g) => !solved.includes(g) && pick.filter((w) => g.words.includes(w)).length === 3);
      mistakes += 1;
      shakeAt = performance.now();
      statusNote = oneAway ? 'One away! So close!' : 'Not a match, try again!';
      sfx('woodClick');
      if (!fromRemote && isCoop) broadcast({ type: 'links_miss', words: pick });
      if (mistakes >= maxMistakes) {
        for (const g of puz.groups) if (!solved.includes(g)) solved.push(g);
        remaining = [];
        finish(false);
      }
    }
    emitProgress(statusNote, `${maxMistakes - mistakes} hearts remaining.`);
    ensureLoop();
  }

  function draw(now = performance.now()) {
    if (destroyed) return;
    resize();
    particles = particles.filter((p) => now - p.startAt < p.dur);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);

    // Top row: Puzzle badge & mistakes hearts
    ctx.fillStyle = INK;
    ctx.font = '800 11.5px Fredoka, Quicksand, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(`Word Links #${pIdx + 1}`, 16, 23);

    for (let i = 0; i < maxMistakes; i += 1) {
      const hx = 250 + i * 20;
      const alive = i < maxMistakes - mistakes;
      ctx.fillStyle = alive ? '#F06A86' : '#D5CBC2';
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(hx, 23, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.fillStyle = INK;
    ctx.font = '800 10.5px Quicksand, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(statusNote, W / 2, 46);

    const gx = 16;
    let cy = 62;
    const cw = 73;
    const ch = 56;
    const gap = 5.5;

    // Solved banners
    for (const g of solved) {
      drawRound(ctx, gx, cy, W - 32, ch, 12);
      ctx.fillStyle = g.color; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '800 11px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g.cat, W / 2, cy + 20);
      ctx.font = '700 9.5px Quicksand, sans-serif';
      ctx.fillText(g.words.join('  |  '), W / 2, cy + 39);
      cy += ch + gap;
    }

    // Remaining 4-col word cards
    const sx = (shakeAt && now - shakeAt < 380) ? Math.sin(((now - shakeAt) / 380) * Math.PI * 8) * 6 * (1 - (now - shakeAt) / 380) : 0;
    remaining.forEach((word, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = gx + col * (cw + gap) + (selected.includes(word) ? sx : 0);
      const y = cy + row * (ch + gap);
      const isSel = selected.includes(word);
      const isPSel = partnerSel.includes(word);
      drawRound(ctx, x, y, cw, ch, 10);
      ctx.fillStyle = isSel ? '#5C4438' : CARD_BG;
      ctx.fill();
      ctx.lineWidth = isPSel ? 3 : 2;
      ctx.strokeStyle = isPSel ? '#F06A86' : INK;
      ctx.stroke();
      ctx.fillStyle = isSel ? '#FFFDF7' : INK;
      ctx.font = `800 ${word.length > 6 ? 9.5 : 11}px Quicksand, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(word, x + cw / 2, y + ch / 2 + 0.5);
    });

    // Bottom action pills
    const by = 368;
    drawPill(ctx, 16, by, 72, 30, 'Shuffle', '#FFFDF7', 10.5);
    drawPill(ctx, 94, by, 68, 30, 'Clear', '#FAD2DC', 10.5);
    drawPill(ctx, 168, by, 86, 30, 'Submit', selected.length === 4 ? '#FFE27A' : '#E8DFD3', 10.5);
    drawPill(ctx, 260, by, 64, 30, 'New', MATCHA, 10.5);

    drawParticles(ctx, particles, now);
  }

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * W, y: ((e.clientY - r.top) / Math.max(1, r.height)) * H };
  }

  function handlePointerDown(e) {
    if (destroyed || paused) return;
    const p = toLogical(e);
    if (p.y >= 364 && p.y <= 402) {
      if (p.x >= 16 && p.x <= 88) { remaining = shuffleArr(remaining); sfx('woodClick'); ensureLoop(); return; }
      if (p.x >= 94 && p.x <= 162) { selected = []; broadcast({ type: 'links_sel', words: [] }); ensureLoop(); return; }
      if (p.x >= 168 && p.x <= 254) { submitGroup(); return; }
      if (p.x >= 260 && p.x <= 324) { loadPuzzle(pIdx + 1); return; }
    }
    if (finished) return;
    const gx = 16;
    const cy = 62 + solved.length * (56 + 5.5);
    const cw = 73; const ch = 56; const gap = 5.5;
    for (let i = 0; i < remaining.length; i += 1) {
      const col = i % 4; const row = Math.floor(i / 4);
      const x = gx + col * (cw + gap);
      const y = cy + row * (ch + gap);
      if (p.x >= x && p.x <= x + cw && p.y >= y && p.y <= y + ch) {
        const w = remaining[i];
        if (selected.includes(w)) selected = selected.filter((item) => item !== w);
        else if (selected.length < 4) selected.push(w);
        sfx('woodClick');
        if (isCoop) broadcast({ type: 'links_sel', words: selected });
        ensureLoop();
        return;
      }
    }
  }

  let unsubNet = null;
  if (isCoop && typeof coopOption.onEvent === 'function') {
    unsubNet = coopOption.onEvent((pkt) => {
      if (destroyed || !pkt || typeof pkt !== 'object') return;
      if (pkt.type === 'links_init' && Number.isInteger(pkt.pIdx)) {
        loadPuzzle(pkt.pIdx, { fromRemote: true });
        if (Array.isArray(pkt.remaining)) remaining = pkt.remaining;
        ensureLoop();
      } else if (pkt.type === 'links_sel' && Array.isArray(pkt.words)) {
        partnerSel = pkt.words; ensureLoop();
      } else if (pkt.type === 'links_solve' && Array.isArray(pkt.words)) {
        submitGroup({ fromRemote: true, remoteWords: pkt.words });
      } else if (pkt.type === 'links_miss' && Array.isArray(pkt.words)) {
        submitGroup({ fromRemote: true, remoteWords: pkt.words });
      }
    });
    if (coopOption.role !== 'guest') loadPuzzle(pIdx);
    else loadPuzzle(pIdx, { fromRemote: true });
  } else {
    loadPuzzle(pIdx, { fromRemote: true });
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  return {
    pause() { paused = true; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } },
    resume() { paused = false; ensureLoop(); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      try { unsubNet?.(); } catch { /* ignore */ }
      canvas.width = 0; canvas.height = 0;
    },
  };
}

// ==========================================================================
// 3. HONEY HIVE (#26 - NYT Spelling Bee Style, 16 Curated Pangram Puzzles)
// ==========================================================================

export const HONEY_HIVE_PUZZLES = [
  { center: 'A', outer: ['B', 'C', 'E', 'K', 'R', 'S'], pangrams: ['BACKERS'], words: ['AREA', 'ARES', 'BACK', 'BACKER', 'BACKERS', 'BAKE', 'BAKER', 'BAKERS', 'BAKES', 'BARE', 'BARES', 'BARK', 'BARKS', 'BARS', 'BASE', 'BASER', 'BEAR', 'BEARS', 'BRASS', 'BREAK', 'BREAKS', 'CAKE', 'CAKES', 'CARE', 'CARES', 'CARS', 'CASE', 'CASES', 'CASK', 'CEASE', 'CRAB', 'CRABS', 'CREAK', 'CREAKS', 'EARS', 'EASE', 'ERAS', 'ERASE', 'RACE', 'RACES', 'RACK', 'RACKS', 'RAKE', 'RAKES', 'RARE', 'SACK', 'SACKS', 'SAKE', 'SCAR', 'SCARE', 'SCARES', 'SEAR', 'SEAS'] },
  { center: 'E', outer: ['A', 'C', 'H', 'L', 'P', 'S'], pangrams: ['CHAPELS'], words: ['ACHE', 'ACHES', 'ALEE', 'ALES', 'APES', 'CASE', 'CASES', 'CEASE', 'CHAPEL', 'CHAPELS', 'CHASE', 'CHEAP', 'EACH', 'EASE', 'EASEL', 'EELS', 'ELSE', 'EPEE', 'HEAL', 'HEALS', 'HEAP', 'HEAPS', 'HEEL', 'HEELS', 'HELP', 'HELPS', 'LACE', 'LACES', 'LEAP', 'LEAPS', 'LEASH', 'LEES', 'LESS', 'PACE', 'PACES', 'PALE', 'PALES', 'PEACH', 'PEAL', 'PEALS', 'PEAS', 'PEEL', 'PEELS', 'PLACE', 'PLACES', 'PLEA', 'PLEAS', 'PLEASE', 'SALE', 'SALES', 'SCALE', 'SEAL', 'SEALS', 'SHAPE'] },
  { center: 'O', outer: ['B', 'D', 'E', 'L', 'N', 'R'], pangrams: ['BLONDER'], words: ['BLOND', 'BLONDE', 'BLONDER', 'BODE', 'BOLD', 'BOLDER', 'BONE', 'BONED', 'BORE', 'BORED', 'BORN', 'DONE', 'DOOR', 'DROOL', 'LOBE', 'LODE', 'LONE', 'LONER', 'LORD', 'LORE', 'NODE', 'NONE', 'OLDER', 'ORDER', 'ROBE', 'ROBED', 'RODE', 'ROLE', 'ROLL', 'ROOD'] },
  { center: 'A', outer: ['C', 'E', 'I', 'L', 'N', 'P'], pangrams: ['PELICAN'], words: ['ACNE', 'CANE', 'CAPE', 'CLAN', 'CLAP', 'CLEAN', 'INCA', 'LACE', 'LAIN', 'LANE', 'LEAN', 'LEAP', 'NAIL', 'NAPE', 'NEAP', 'PACE', 'PAIL', 'PAIN', 'PALE', 'PANE', 'PANEL', 'PANIC', 'PEAL', 'PECAN', 'PELICAN', 'PICA', 'PLAIN', 'PLAN', 'PLANE'] },
  { center: 'R', outer: ['A', 'E', 'G', 'N', 'S', 'T'], pangrams: ['GARNETS', 'STRANGE'], words: ['ANGER', 'ANGERS', 'AREA', 'ARENA', 'ARTS', 'EARN', 'EARNS', 'EARS', 'ERAS', 'ERASE', 'GARNER', 'GARNET', 'GARNETS', 'GEAR', 'GEARS', 'GRAN', 'GRANT', 'GRANTS', 'GRATE', 'GRATES', 'GREAT', 'GREEN', 'GREET', 'NEAR', 'NEARS', 'RAGE', 'RAGES', 'RANGE', 'RANGES', 'RANT', 'RANTS', 'RARE', 'RATE', 'RATES', 'REAR', 'RENT', 'RENTS', 'REST', 'SEAR', 'SERA', 'STAR', 'STARE', 'STARS', 'START', 'STEER', 'STERN', 'STRANGE', 'TARE', 'TEAR', 'TEARS', 'TERN', 'TREE', 'TREES'] },
  { center: 'E', outer: ['A', 'C', 'I', 'L', 'M', 'R'], pangrams: ['RECLAIM'], words: ['ACME', 'ACRE', 'CAME', 'CAMEL', 'CARE', 'CLEAR', 'CREAM', 'CRIME', 'EARL', 'EMAIL', 'LACE', 'LAME', 'LIME', 'MACE', 'MALE', 'MARE', 'MEAL', 'MERE', 'MICE', 'MILE', 'MIRE', 'RACE', 'REAL', 'REALM', 'RECLAIM', 'RELIC', 'RICE', 'RILE', 'RIME'] },
  { center: 'N', outer: ['A', 'D', 'E', 'G', 'R', 'S'], pangrams: ['DANGERS', 'GARDENS'], words: ['ANGER', 'ANGERS', 'ARENA', 'DANGER', 'DANGERS', 'DARN', 'DARNS', 'DEAN', 'DEANS', 'DENSE', 'EARN', 'EARNS', 'ENDS', 'GANG', 'GARDEN', 'GARDENS', 'GRAN', 'GRAND', 'GREEN', 'GREENS', 'NEAR', 'NEARS', 'NEED', 'NEEDS', 'NERD', 'NERDS', 'RANG', 'RANGE', 'RANGES', 'REND', 'RENDS', 'SAND', 'SANDS', 'SANE', 'SANG', 'SEND', 'SENDS', 'SNAG', 'SNAGS', 'SNARE', 'SNARES'] },
  { center: 'A', outer: ['B', 'E', 'K', 'L', 'N', 'T'], pangrams: ['BLANKET'], words: ['ABLE', 'ANTE', 'BAKE', 'BALE', 'BALK', 'BALL', 'BANE', 'BANK', 'BATE', 'BEAK', 'BEAN', 'BEAT', 'BLANK', 'BLANKET', 'BLEAK', 'BLEAT', 'KALE', 'LAKE', 'LANE', 'LANK', 'LATE', 'LEAN', 'LEAK', 'NEAT', 'TABLE', 'TAKE', 'TAKEN', 'TALE', 'TALK', 'TANK', 'TEAL'] },
  { center: 'M', outer: ['A', 'E', 'H', 'R', 'S', 'T'], pangrams: ['HAMSTER'], words: ['AHEM', 'ARMS', 'HAMSTER', 'HARM', 'HARMS', 'HEMS', 'MARE', 'MARES', 'MARS', 'MART', 'MASH', 'MAST', 'MASTER', 'MATE', 'MATES', 'MATH', 'MATS', 'MEAT', 'MEATS', 'MEET', 'MERE', 'MESH', 'MESS', 'RAMS', 'REAMS', 'SAME', 'SEAM', 'SEAMS', 'SHAM', 'SHAME', 'SMART', 'SMASH', 'SMEAR', 'STEAM', 'STEM', 'STREAM', 'TAME', 'TAMER', 'TAMES', 'TEAM', 'TEAMS', 'TERM', 'TERMS', 'THEM', 'THEME', 'TRAM', 'TRAMS'] },
  { center: 'U', outer: ['B', 'D', 'E', 'L', 'N', 'S'], pangrams: ['BUNDLES'], words: ['BLUE', 'BLUES', 'BUDS', 'BULB', 'BULBS', 'BUNDLE', 'BUNDLES', 'BUNS', 'DUDE', 'DUDES', 'DUDS', 'DUEL', 'DUELS', 'DUNE', 'DUNES', 'LUBE', 'SUBS', 'SUED', 'SUNS', 'USED', 'USES'] },
  { center: 'O', outer: ['C', 'E', 'K', 'L', 'R', 'S'], pangrams: ['LOCKERS'], words: ['CLOSE', 'CLOSER', 'COOL', 'COOLER', 'CORE', 'CORES', 'CORK', 'CORKS', 'CROOK', 'CROSS', 'LOCK', 'LOCKER', 'LOCKERS', 'LOCKS', 'LOOK', 'LOOKS', 'LOOSE', 'LORE', 'LOSE', 'LOSER', 'LOSS', 'ROCK', 'ROCKS', 'ROLE', 'ROLES', 'ROOK', 'ROOKS', 'ROSE', 'ROSES', 'SCORE', 'SCORES', 'SOCK', 'SOCKS', 'SOLE', 'SOLO', 'SORE', 'SORES'] },
  { center: 'P', outer: ['A', 'C', 'E', 'H', 'S', 'T'], pangrams: ['PATCHES'], words: ['APES', 'CAPE', 'CAPES', 'CAPS', 'CHAP', 'CHAPS', 'CHEAP', 'HEAP', 'HEAPS', 'PACE', 'PACES', 'PACT', 'PACTS', 'PASS', 'PAST', 'PASTE', 'PATCH', 'PATCHES', 'PATH', 'PATHS', 'PATS', 'PEACH', 'PEAS', 'PEAT', 'PEST', 'PETS', 'SEPT', 'SHAPE', 'SPAT', 'STEP', 'TAPE', 'TAPES', 'TAPS'] },
  { center: 'E', outer: ['A', 'G', 'I', 'N', 'R', 'T'], pangrams: ['GRANITE', 'TEARING'], words: ['AGENT', 'ANGER', 'AREA', 'ARENA', 'EARN', 'EATING', 'EGRET', 'ENTER', 'ENTIRE', 'GATE', 'GEAR', 'GENRE', 'GRANITE', 'GRATE', 'GREAT', 'GREEN', 'GREET', 'INERT', 'INGRATE', 'NEAR', 'NEAT', 'RAGE', 'RANGE', 'RATE', 'REAR', 'REIGN', 'RENT', 'RETAIN', 'RITE', 'TARE', 'TEAR', 'TEARING', 'TEEN', 'TERN', 'TIER', 'TIGER', 'TIRE', 'TREAT', 'TREE'] },
  { center: 'K', outer: ['A', 'E', 'N', 'R', 'S', 'T'], pangrams: ['TANKERS'], words: ['ASKS', 'KATE', 'KEEN', 'KNEE', 'KNEES', 'RAKE', 'RAKES', 'RANK', 'RANKS', 'SAKE', 'SANK', 'SEEK', 'SKATE', 'SKATER', 'SKATERS', 'SNAKE', 'SNEAK', 'STARK', 'STEAK', 'STREAK', 'TAKE', 'TAKER', 'TAKERS', 'TAKES', 'TANK', 'TANKER', 'TANKERS', 'TANKS', 'TASK', 'TREK', 'TREKS'] },
  { center: 'O', outer: ['B', 'C', 'E', 'K', 'L', 'R'], pangrams: ['BLOCKER'], words: ['BLOC', 'BLOCK', 'BLOCKER', 'BOCK', 'BOLE', 'BORE', 'BROCK', 'BROKE', 'BROKER', 'CLOCK', 'COKE', 'COLE', 'COOK', 'COOL', 'COOLER', 'CORE', 'CORK', 'CORER', 'LOBE', 'LOCK', 'LOCKER', 'LOOK', 'LORE', 'ROBE', 'ROCK', 'ROCKER', 'ROLE', 'ROOK'] },
  { center: 'L', outer: ['A', 'E', 'F', 'O', 'R', 'T'], pangrams: ['FLOATER'], words: ['ALERT', 'ALOE', 'ALTAR', 'ALTER', 'EARL', 'FALL', 'FALTER', 'FLAT', 'FLEA', 'FLOAT', 'FLOATER', 'FLORA', 'FLARE', 'LATE', 'LATER', 'LEAF', 'LEFT', 'LOAF', 'LOFT', 'LORE', 'ORAL', 'REAL', 'ROLE', 'ROLL', 'TALE', 'TALL', 'TEAL', 'TOLL', 'TOOL'] },
];

function computeHivePoints(word, puz) {
  const isPangram = [puz.center, ...puz.outer].every((l) => word.includes(l));
  const base = word.length === 4 ? 1 : word.length;
  return base + (isPangram ? 7 : 0);
}

export function startHoneyHiveGame(canvas, callbacks = {}, coopOption = null) {
  const W = 340;
  const H = 416;
  const ctx = canvas.getContext('2d');
  const isCoop = Boolean(coopOption && coopOption.enabled);
  let pIdx = Math.floor(Math.random() * HONEY_HIVE_PUZZLES.length);
  let outerOrder = [];
  let draft = '';
  let found = [];
  let points = 0;
  let msg = 'Include center gold letter!';
  let shakeAt = 0;
  let popAt = 0;
  let finished = false;
  let destroyed = false;
  let paused = false;
  let rafId = 0;
  let particles = [];

  const sfx = (n) => { try { callbacks.onSound?.(n); } catch { /* ignore */ } };
  const emitProgress = (s, h) => { try { callbacks.onProgress?.({ statusText: s, hintText: h }); } catch { /* ignore */ } };
  const broadcast = (pkt) => { if (isCoop && coopOption?.send) { try { coopOption.send(pkt); } catch { /* ignore */ } } };

  const hexCenters = [
    { x: 170, y: 196 }, // center
    { x: 170, y: 136 }, { x: 222, y: 166 }, { x: 222, y: 226 },
    { x: 170, y: 256 }, { x: 118, y: 226 }, { x: 118, y: 166 },
  ];

  function resize() {
    const dpr = getDpr();
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function hasAnim(now) {
    return (shakeAt && now - shakeAt < 380) || (now - popAt < 180) || particles.length > 0;
  }

  function ensureLoop() {
    if (destroyed || paused || rafId) return;
    const tick = (now) => {
      rafId = 0;
      if (destroyed || paused || (typeof document !== 'undefined' && document.hidden)) return;
      draw(now);
      if (hasAnim(now)) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function loadPuzzle(idx, { fromRemote = false } = {}) {
    pIdx = ((idx % HONEY_HIVE_PUZZLES.length) + HONEY_HIVE_PUZZLES.length) % HONEY_HIVE_PUZZLES.length;
    outerOrder = HONEY_HIVE_PUZZLES[pIdx].outer.slice();
    draft = ''; found = []; points = 0; finished = false; particles = [];
    msg = `Center "${HONEY_HIVE_PUZZLES[pIdx].center}" required!`;
    if (!fromRemote && isCoop) broadcast({ type: 'hive_init', pIdx });
    emitProgress(msg, '4+ letters using only the 7 honey tiles.');
    ensureLoop();
  }

  function rankName(pts) {
    if (pts >= 36) return 'Honey Genius!';
    if (pts >= 22) return 'Cozy Pro';
    if (pts >= 12) return 'Sweet Baker';
    if (pts >= 5) return 'Busy Bee';
    return 'Sprout';
  }

  function finishHive() {
    if (finished) return;
    finished = true;
    const stars = points >= 36 ? 3 : points >= 20 ? 2 : points >= 6 ? 1 : 0;
    const score = Math.min(340, points * 9);
    const coins = Math.max(15, Math.min(72, 16 + points * 1.4 | 0));
    const summary = `${found.length} words | ${points} pts (${rankName(points)})`;
    spawnSparkles(particles, 170, 196, 18);
    ensureLoop();
    setTimeout(() => {
      if (destroyed) return;
      const done = typeof callbacks.onComplete === 'function' ? callbacks.onComplete : callbacks.onFinish;
      done?.({ score, stars, coins, won: points >= 20, coopPartnerActive: isCoop, summary });
    }, 900);
  }

  function submitWord(wordOverride = null, { fromRemote = false } = {}) {
    if (finished) return;
    const puz = HONEY_HIVE_PUZZLES[pIdx];
    const w = (wordOverride || draft).toUpperCase();
    if (!wordOverride) draft = '';
    const allowed = new Set([puz.center, ...puz.outer]);
    if (w.length < 4) { msg = 'Need 4+ letters!'; shakeAt = performance.now(); sfx('woodClick'); ensureLoop(); return; }
    if (!w.includes(puz.center)) { msg = `Must include "${puz.center}"!`; shakeAt = performance.now(); sfx('woodClick'); ensureLoop(); return; }
    if ([...w].some((c) => !allowed.has(c))) { msg = 'Use only hive letters!'; shakeAt = performance.now(); sfx('woodClick'); ensureLoop(); return; }
    if (found.includes(w)) { msg = 'Already found!'; shakeAt = performance.now(); sfx('woodClick'); ensureLoop(); return; }
    const isInBank = puz.words.includes(w);
    const looksValid = isInBank || (w.length >= 4 && /[AEIOUY]/.test(w) && new Set(w).size >= 3 && puz.words.some((x) => x.startsWith(w.slice(0, 2))));
    if (!isInBank && !looksValid) { msg = 'Not in hive word jar!'; shakeAt = performance.now(); sfx('woodClick'); ensureLoop(); return; }
    // Strict accept for curated bank only so points stay fair & meaningful
    if (!isInBank) { msg = 'Try another cozy word!'; shakeAt = performance.now(); sfx('woodClick'); ensureLoop(); return; }

    found.unshift(w);
    const gained = computeHivePoints(w, puz);
    points += gained;
    const isPan = [puz.center, ...puz.outer].every((l) => w.includes(l));
    msg = isPan ? `PANGRAM! ${w} (+${gained})` : `Sweet! ${w} (+${gained})`;
    spawnSparkles(particles, 170, 196, isPan ? 20 : 8);
    sfx(isPan ? 'chime' : 'pop');
    if (!fromRemote && isCoop) broadcast({ type: 'hive_word', word: w });
    emitProgress(msg, `Rank: ${rankName(points)} (${points} pts)`);
    if (points >= 48) finishHive();
    ensureLoop();
  }

  function drawHex(cx, cy, r, fill, letter, isCenter) {
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const ang = (Math.PI / 3) * i;
      const hx = cx + Math.cos(ang) * r;
      const hy = cy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = isCenter ? '#3B2820' : INK;
    ctx.font = '800 22px Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(letter, cx, cy + 1);
  }

  function draw(now = performance.now()) {
    if (destroyed) return;
    resize();
    particles = particles.filter((p) => now - p.startAt < p.dur);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);

    // Top bar: rank meter + points
    drawRound(ctx, 16, 12, 224, 24, 12);
    ctx.fillStyle = CARD_BG; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    const pct = Math.min(1, points / 36);
    if (pct > 0) {
      drawRound(ctx, 18, 14, Math.max(16, 220 * pct), 20, 10);
      ctx.fillStyle = '#FFE27A'; ctx.fill();
    }
    ctx.fillStyle = INK; ctx.font = '800 10.5px Quicksand, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${rankName(points)}  |  ${points} pts`, 128, 24);
    drawPill(ctx, 248, 11, 76, 26, 'Finish', MATCHA, 10);

    // Found words ribbon
    drawRound(ctx, 16, 42, 308, 24, 10);
    ctx.fillStyle = '#FFFDF7'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '700 9.5px Quicksand, sans-serif'; ctx.textAlign = 'left';
    const wordStrip = found.length ? `${found.length}: ${found.slice(0, 6).join(', ')}` : 'Found words appear here...';
    ctx.fillText(wordStrip.slice(0, 44), 24, 54);

    // Current draft word
    const sx = (shakeAt && now - shakeAt < 380) ? Math.sin(((now - shakeAt) / 380) * Math.PI * 8) * 6 * (1 - (now - shakeAt) / 380) : 0;
    ctx.fillStyle = INK; ctx.font = '800 22px Fredoka, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(draft || ' ', 170 + sx, 90);
    ctx.font = '800 10px Quicksand, sans-serif';
    ctx.fillStyle = '#7A543E';
    ctx.fillText(msg, 170, 108);

    // 7-Hex Honeycomb
    const puz = HONEY_HIVE_PUZZLES[pIdx];
    const letters = [puz.center, ...outerOrder];
    const popSc = now - popAt < 140 ? 1 + Math.sin(((now - popAt) / 140) * Math.PI) * 0.08 : 1;
    hexCenters.forEach((hc, idx) => {
      drawHex(hc.x, hc.y, idx === 0 ? 31 * popSc : 29, idx === 0 ? '#FFE27A' : '#FFFDF7', letters[idx], idx === 0);
    });

    // Bottom buttons
    drawPill(ctx, 20, 326, 72, 32, 'Delete', '#FAD2DC', 11);
    drawPill(ctx, 102, 326, 72, 32, 'Shuffle', '#FFFDF7', 11);
    drawPill(ctx, 184, 326, 76, 32, 'Enter', '#FFE27A', 11);
    drawPill(ctx, 268, 326, 54, 32, 'New', '#E1D5F8', 11);

    ctx.fillStyle = '#7A543E'; ctx.font = '700 9.5px Quicksand, sans-serif';
    ctx.fillText('Tip: Type letters, Space to shuffle, Enter to submit!', 170, 384);
    drawParticles(ctx, particles, now);
  }

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * W, y: ((e.clientY - r.top) / Math.max(1, r.height)) * H };
  }

  function handlePointerDown(e) {
    if (destroyed || paused) return;
    const p = toLogical(e);
    if (p.y >= 10 && p.y <= 38 && p.x >= 246) { finishHive(); return; }
    if (p.y >= 322 && p.y <= 362) {
      if (p.x >= 20 && p.x <= 92) { draft = draft.slice(0, -1); sfx('woodClick'); ensureLoop(); return; }
      if (p.x >= 102 && p.x <= 174) { outerOrder = shuffleArr(outerOrder); sfx('woodClick'); ensureLoop(); return; }
      if (p.x >= 184 && p.x <= 260) { submitWord(); return; }
      if (p.x >= 268 && p.x <= 322) { loadPuzzle(pIdx + 1); return; }
    }
    const puz = HONEY_HIVE_PUZZLES[pIdx];
    const letters = [puz.center, ...outerOrder];
    for (let i = 0; i < hexCenters.length; i += 1) {
      if (Math.hypot(p.x - hexCenters[i].x, p.y - hexCenters[i].y) <= 29) {
        if (draft.length < 14) { draft += letters[i]; popAt = performance.now(); sfx('woodClick'); ensureLoop(); }
        return;
      }
    }
  }

  function handleKeyDown(e) {
    if (destroyed || paused || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = e.target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.key === 'Enter') { e.preventDefault(); submitWord(); }
    else if (e.key === 'Backspace') { e.preventDefault(); draft = draft.slice(0, -1); ensureLoop(); }
    else if (e.key === ' ') { e.preventDefault(); outerOrder = shuffleArr(outerOrder); ensureLoop(); }
    else if (/^[a-zA-Z]$/.test(e.key) && draft.length < 14) { draft += e.key.toUpperCase(); popAt = performance.now(); ensureLoop(); }
  }

  let unsubNet = null;
  if (isCoop && typeof coopOption.onEvent === 'function') {
    unsubNet = coopOption.onEvent((pkt) => {
      if (destroyed || !pkt || typeof pkt !== 'object') return;
      if (pkt.type === 'hive_init' && Number.isInteger(pkt.pIdx)) loadPuzzle(pkt.pIdx, { fromRemote: true });
      else if (pkt.type === 'hive_word' && pkt.word) submitWord(pkt.word, { fromRemote: true });
    });
    if (coopOption.role !== 'guest') loadPuzzle(pIdx);
    else loadPuzzle(pIdx, { fromRemote: true });
  } else {
    loadPuzzle(pIdx, { fromRemote: true });
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  if (typeof window !== 'undefined') window.addEventListener('keydown', handleKeyDown);
  return {
    pause() { paused = true; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } },
    resume() { paused = false; ensureLoop(); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      if (typeof window !== 'undefined') window.removeEventListener('keydown', handleKeyDown);
      try { unsubNet?.(); } catch { /* ignore */ }
      canvas.width = 0; canvas.height = 0;
    },
  };
}

// ==========================================================================
// 4. CODE BREW (#27 - Mastermind Logic Deduction + Distinct Shapes!)
// ==========================================================================

const CODE_TOKENS = [
  { id: 0, name: 'Berry', color: '#EE6C86', shape: 'circle' },
  { id: 1, name: 'Matcha', color: '#78BE6E', shape: 'square' },
  { id: 2, name: 'Honey', color: '#F2C144', shape: 'star' },
  { id: 3, name: 'Sky', color: '#68B4EE', shape: 'diamond' },
  { id: 4, name: 'Lilac', color: '#B488EE', shape: 'hex' },
  { id: 5, name: 'Cocoa', color: '#8C5B44', shape: 'tri' },
];

export function evalCodeGuess(guess, secret) {
  let exact = 0;
  let near = 0;
  const sRem = secret.slice();
  const gRem = guess.slice();
  for (let i = 0; i < 4; i += 1) {
    if (gRem[i] === sRem[i]) { exact += 1; gRem[i] = -1; sRem[i] = -2; }
  }
  for (let i = 0; i < 4; i += 1) {
    if (gRem[i] < 0) continue;
    const idx = sRem.indexOf(gRem[i]);
    if (idx >= 0) { near += 1; sRem[idx] = -2; }
  }
  return { exact, near };
}

function drawCodeToken(ctx, id, cx, cy, r) {
  const tk = CODE_TOKENS[id];
  if (!tk) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = tk.color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (tk.shape === 'circle') {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  } else if (tk.shape === 'square') {
    drawRound(ctx, -r * 0.88, -r * 0.88, r * 1.76, r * 1.76, 4);
  } else if (tk.shape === 'diamond') {
    ctx.moveTo(0, -r * 1.05); ctx.lineTo(r * 1.05, 0); ctx.lineTo(0, r * 1.05); ctx.lineTo(-r * 1.05, 0); ctx.closePath();
  } else if (tk.shape === 'tri') {
    ctx.moveTo(0, -r * 1.05); ctx.lineTo(r * 1.05, r * 0.85); ctx.lineTo(-r * 1.05, r * 0.85); ctx.closePath();
  } else if (tk.shape === 'hex') {
    for (let i = 0; i < 6; i += 1) {
      const a = (Math.PI / 3) * i;
      const x = Math.cos(a) * r; const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else {
    // star
    for (let i = 0; i < 10; i += 1) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.08 : r * 0.52;
      const x = Math.cos(a) * rad; const y = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function startCodeBrewGame(canvas, callbacks = {}, coopOption = null) {
  const W = 340;
  const H = 416;
  const ctx = canvas.getContext('2d');
  const isCoop = Boolean(coopOption && coopOption.enabled);
  const randCode = () => [0, 1, 2, 3].map(() => Math.floor(Math.random() * 6));
  let secret = randCode();
  let rows = []; // [{ guess, exact, near }]
  let draft = [];
  let makingCode = false;
  let finished = false;
  let won = false;
  let destroyed = false;
  let paused = false;
  let rafId = 0;
  let particles = [];

  const sfx = (n) => { try { callbacks.onSound?.(n); } catch { /* ignore */ } };
  const emitProgress = (s, h) => { try { callbacks.onProgress?.({ statusText: s, hintText: h }); } catch { /* ignore */ } };
  const broadcast = (pkt) => { if (isCoop && coopOption?.send) { try { coopOption.send(pkt); } catch { /* ignore */ } } };

  function resize() {
    const dpr = getDpr();
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function ensureLoop() {
    if (destroyed || paused || rafId) return;
    const tick = (now) => {
      rafId = 0;
      if (destroyed || paused || (typeof document !== 'undefined' && document.hidden)) return;
      draw(now);
      if (particles.length > 0) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function resetCode(custom = null, { fromRemote = false } = {}) {
    secret = (Array.isArray(custom) && custom.length === 4) ? custom.slice() : randCode();
    rows = []; draft = []; makingCode = false; finished = false; won = false; particles = [];
    if (!fromRemote && isCoop) broadcast({ type: 'code_init', secret });
    emitProgress('Crack the 4-token code!', 'Green = exact spot, Gold = wrong spot.');
    ensureLoop();
  }

  function finish(didWin) {
    if (finished) return;
    finished = true; won = didWin;
    const score = didWin ? Math.max(120, 320 - (rows.length - 1) * 28) : 55;
    const stars = didWin ? (rows.length <= 5 ? 3 : 2) : (rows.some((r) => r.exact >= 2) ? 1 : 0);
    const coins = didWin ? 60 : 18;
    const summary = didWin ? `Cracked recipe in ${rows.length}/8 tries!` : 'Secret recipe revealed!';
    if (didWin) spawnSparkles(particles, W / 2, 160, 18);
    ensureLoop();
    setTimeout(() => {
      if (destroyed) return;
      const done = typeof callbacks.onComplete === 'function' ? callbacks.onComplete : callbacks.onFinish;
      done?.({ score, stars, coins, won: didWin, coopPartnerActive: isCoop, summary });
    }, 1150);
  }

  function submitGuess(guessOverride = null, { fromRemote = false } = {}) {
    if (finished) return;
    if (makingCode && !fromRemote) {
      if (draft.length !== 4) return;
      const c = draft.slice();
      resetCode(c, { fromRemote: true });
      broadcast({ type: 'code_custom', secret: c });
      emitProgress('Secret recipe set!', 'Watch your partner crack it!');
      return;
    }
    const g = guessOverride || draft;
    if (g.length !== 4) return;
    const res = evalCodeGuess(g, secret);
    rows.push({ guess: g.slice(), ...res });
    if (!guessOverride) draft = [];
    sfx(res.exact === 4 ? 'chime' : 'pop');
    if (!fromRemote && isCoop) broadcast({ type: 'code_guess', guess: g });
    if (res.exact === 4) finish(true);
    else if (rows.length >= 8) finish(false);
    else emitProgress(`${res.exact} Exact, ${res.near} Near`, `${8 - rows.length} tries left.`);
    ensureLoop();
  }

  function draw(now = performance.now()) {
    if (destroyed) return;
    resize();
    particles = particles.filter((p) => now - p.startAt < p.dur);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);

    // Top controls & Secret bar
    drawPill(ctx, 16, 10, 88, 26, makingCode ? 'Cancel' : 'Make Code', makingCode ? ROSE : CARD_BG, 10);
    drawRound(ctx, 112, 10, 148, 26, 13);
    ctx.fillStyle = '#5C4438'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      if (finished) drawCodeToken(ctx, secret[i], 138 + i * 32, 23, 8.5);
      else {
        ctx.fillStyle = '#FFF7E8'; ctx.font = '800 13px Fredoka, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('?', 138 + i * 32, 24);
      }
    }
    drawPill(ctx, 268, 10, 56, 26, 'New', MATCHA, 10);

    // 8 deduction rows
    const rx0 = 24;
    const ry0 = 46;
    const rh = 32;
    for (let r = 0; r < 8; r += 1) {
      const y = ry0 + r * (rh + 4);
      drawRound(ctx, rx0, y, 292, rh, 10);
      ctx.fillStyle = r === rows.length && !finished ? '#FFF2D6' : CARD_BG;
      ctx.fill(); ctx.lineWidth = r === rows.length ? 2.2 : 1.6; ctx.strokeStyle = INK; ctx.stroke();
      const rowData = rows[r];
      const activeArr = rowData ? rowData.guess : (r === rows.length && !finished ? draft : []);
      for (let c = 0; c < 4; c += 1) {
        const cx = rx0 + 34 + c * 52;
        const cy = y + rh / 2;
        if (activeArr[c] !== undefined) drawCodeToken(ctx, activeArr[c], cx, cy, 10.5);
        else {
          ctx.fillStyle = '#E8DFD3'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 2x2 feedback pin cluster
      const px0 = rx0 + 244;
      for (let p = 0; p < 4; p += 1) {
        const px = px0 + (p % 2) * 16;
        const py = y + 10 + Math.floor(p / 2) * 12;
        let pFill = '#E0D6CC';
        if (rowData) {
          if (p < rowData.exact) pFill = GREEN;
          else if (p < rowData.exact + rowData.near) pFill = GOLD;
        }
        ctx.fillStyle = pFill; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    // Token palette row
    for (let i = 0; i < 6; i += 1) {
      const tx = 40 + i * 52;
      drawRound(ctx, tx - 20, 338, 40, 34, 10);
      ctx.fillStyle = CARD_BG; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
      drawCodeToken(ctx, i, tx, 355, 11);
    }
    drawPill(ctx, 20, 380, 96, 28, 'Clear', '#FAD2DC', 10.5);
    drawPill(ctx, 126, 380, 194, 28, makingCode ? 'Set Secret Code' : (draft.length === 4 ? 'Check Code!' : `Pick ${4 - draft.length} more`), draft.length === 4 ? '#FFE27A' : '#E8DFD3', 11);

    drawParticles(ctx, particles, now);
  }

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / Math.max(1, r.width)) * W, y: ((e.clientY - r.top) / Math.max(1, r.height)) * H };
  }

  function handlePointerDown(e) {
    if (destroyed || paused) return;
    const p = toLogical(e);
    if (p.y >= 8 && p.y <= 38) {
      if (p.x >= 16 && p.x <= 104) { makingCode = !makingCode; draft = []; ensureLoop(); return; }
      if (p.x >= 268 && p.x <= 324) { resetCode(); return; }
    }
    if (finished) return;
    if (p.y >= 336 && p.y <= 374) {
      const i = Math.floor((p.x - 20) / 52);
      if (i >= 0 && i < 6 && draft.length < 4) { draft.push(i); sfx('woodClick'); ensureLoop(); }
      return;
    }
    if (p.y >= 378 && p.y <= 410) {
      if (p.x >= 20 && p.x <= 116) { draft = []; sfx('woodClick'); ensureLoop(); }
      else if (p.x >= 126 && p.x <= 320 && draft.length === 4) { submitGuess(); }
    }
  }

  let unsubNet = null;
  if (isCoop && typeof coopOption.onEvent === 'function') {
    unsubNet = coopOption.onEvent((pkt) => {
      if (destroyed || !pkt || typeof pkt !== 'object') return;
      if ((pkt.type === 'code_init' || pkt.type === 'code_custom') && Array.isArray(pkt.secret)) {
        resetCode(pkt.secret, { fromRemote: true });
        if (pkt.type === 'code_custom') emitProgress('Partner set a secret code!', 'Deduce all 4 tokens together!');
      } else if (pkt.type === 'code_guess' && Array.isArray(pkt.guess)) {
        submitGuess(pkt.guess, { fromRemote: true });
      }
    });
    if (coopOption.role !== 'guest') broadcast({ type: 'code_init', secret });
  }

  canvas.addEventListener('pointerdown', handlePointerDown);
  emitProgress('Crack the 4-token code!', 'Green = exact spot, Gold = wrong spot.');
  ensureLoop();

  return {
    pause() { paused = true; if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } },
    resume() { paused = false; ensureLoop(); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      try { unsubNet?.(); } catch { /* ignore */ }
      canvas.width = 0; canvas.height = 0;
    },
  };
}
