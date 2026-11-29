
(function () {
'use strict';
const __defs = {}, __cache = {};
function require(n) {
  const k = String(n).replace(/^\.\//, '').replace(/\.js$/, '');
  if (__cache[k]) return __cache[k].exports;
  if (!__defs[k]) throw new Error('Unknown module ' + n);
  const m = { exports: {} }; __cache[k] = m; __defs[k](m, m.exports, require); return m.exports;
}
/*>>> core.js*/
__defs["core"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia reference model — single source of truth for numbers.
// Every constant lives in P so the Tune-Loop can change exactly one knob per run.

const FACULTIES = ['LEXICON', 'CALCULUS', 'OPTICS', 'PERCEPTION', 'CYBERNETICS', 'CHRONOS'];

const P = {
  // ---- Resonance
  harmonyA: 0.63, harmonyP: 1.3,       // Harmony(U) = 1 + A*(U-1)^P  (per-spell diversity)
  chorusStep: 0.08,                    // Chorus(Ug) = 1 + step*(Ug-1)  (scriptorium-wide diversity)
  synthMinHarmony: 2.0,                // SP only flows when Harmony >= this (spec §5.1)
  // ---- Runes
  maxLevel: 10,
  runeCost0: 8, runeCostGrowth: 2.15,   // shards L->L+1 = round(c0 * g^(L-1))
  gildedFrom: 5,                       // level-ups from L5->L6 and above also need gilded shards
  gildedCost: [1, 2, 3, 5, 8],
  powerPerLevel: 0.5,                  // power(L) = 1 + 0.5*(L-1)
  // ---- Puzzles (human model — [UNVERIFIED] until a real player is timed)
  solveSec: [12, 20, 35, 60],
  baseShards: [2, 5, 12, 30],
  starProb: [0.2, 0.4, 0.4],           // 1*,2*,3* for an average casual player
  starMult: [1.0, 1.5, 2.2],
  gildedDropTierMin: 2, gildedDropProb: 0.22, shardScale: 1.0, studyBase: 30, studyGrowth: 1.004, studyReserveMult: 10,                // 3* at tier>=2 drops 1 gilded shard
  masteryNeeded: 3,                    // manual solves at a tier to master it
  tierUnlockInsight: [0, 60, 500, 4000],
  // ---- Scribes
  scribeTimeFactor: 3.0,               // scribe needs 3x human solve time, always 1*
  scribeSlotInsight: [80, 400, 2000],  // first three slots cost Insight
  cx: { xpA: 40, xpB: 12, xpExp: 1, xpSolve: [3, 6, 11, 20], xpStar: 1, xpDaily: 25, xpRune: 15, xpAsc: 120, xpAscAp: 60, xpAch: 30, xpSeedSolve: 10, trickleIns: 0.0004, trickleSP: 0.01, ptsPerLevel: 2, half: 40, cap: { wit: 0.25, might: 0.25, focus: 0.25, lore: 0.2 },
    prof: { minN: 8, margin: 0.08, trendMin: 12, trendEdge: 0.05, recent: 60 },                       // record: solves per faculty before a pace shows, gap before a faculty counts as slowest, trend window
    quest: { xp: { weak: 60, beat: 80, breadth: 50, clean: 50 }, weakN: [3, 4, 5], cleanN: [1, 2], beatEdge: 0.95, beatMin: 0.4 },
    // Rift ladder: puzzles per floor and the clock both come from the floor number. Calibrated by a model of solve-time spread, not by people: tune after real play.
    rift: { lives: 2, nEvery: 10, nCap: 5, clock0: 0.35, shrink: 0.965, slack: 1.6, relax: 2, openFacs: 3, xpBase: 6, xpPer: 1.5, xpBest: 15 } },
  tomeBase: 800, tomeGrowth: 1.21, tomeStep: { flow: 0.03, power: 0.04, ink: 0.04, regen: 0.04 },
  scribeSlotSP: [6, 15, 40],           // slots 4..6 cost SP
  // ---- Spells
  slotUnlockInsight: { M1: 40, M2: 300, M3: 2500 },
  glyphInsight: { TICK: 0, THRESH: 90, SOLVE: 30, HARVEST: 0, TRANSMUTE: 0, SYNTH: 150, AMPLIFY: 250,
                  RECURSIVE: 60, PARALLEL: 200, HARMONIC: 400, OVERCLOCK: 800 },
  tickRate: 1.0, threshRate: 2.0, solveBurst: 10,
  costBase: 0.5, costPerSlot: 0.15,
  harvestInk: 0.9, transmuteInsight: 0.10, synthSP: 0.004,
  recursive: { y: 1.5, c: 1.25 },
  overclock: { y: 3.0, c: 3.0 },
  parallelPerOther: 0.25, parallelCap: 0.5,
  harmonicU: 1,
  amplifyBonus: 0.35,
  ringSpellCapInsight: [100, 400, 1600],   // ring spell capacity 2 -> 3 -> 4 -> 5
  ringUnlockSP: [20, 120],                 // ring 2, ring 3
  // ---- Ink
  inkRegenBase: 0.8, inkRegenPerLevel: 0.10, inkCapBase: 100, inkCapPerLevel: 15,
  // ---- Offline
  offlineCapSec: 7200, offlineRate: 0.5,
  // ---- Battle (a played fight, not an income): Level XP once for each new best wave, never for repeats
  battle: { xpWave: 4, xpPer: 0.6, xpBoss: 30, waveCap: 200, evoLevel: 4 },
  // ---- Prestige
  apDivisor: 5000, apExp: 0.5, axiomGilded: 0.15, axiomSolve: 0.05, spAlways: true,
};

function harmony(u, p = P) { if (!(u >= 1)) throw new Error('Harmony needs U>=1, got ' + u); return 1 + p.harmonyA * Math.pow(u - 1, p.harmonyP); }
function chorus(ug, p = P) { if (!(ug >= 1)) throw new Error('Chorus needs Ug>=1'); return 1 + p.chorusStep * (ug - 1); }
function power(level, p = P) { return level <= 0 ? 0 : 1 + p.powerPerLevel * (level - 1); }
function runeCost(level, p = P) { return Math.round(p.runeCost0 * Math.pow(p.runeCostGrowth, level - 1)); }
function gildedNeed(level, p = P) { return level >= p.gildedFrom ? p.gildedCost[level - p.gildedFrom] : 0; }
function expectedStarMult(p = P) { return p.starProb.reduce((a, pr, i) => a + pr * p.starMult[i], 0); }

module.exports = { FACULTIES, P, harmony, chorus, power, runeCost, gildedNeed, expectedStarMult };

};
/*<<< core.js*/
/*>>> sim.js*/
__defs["sim"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — whole-game behavioural simulation (reference model, expected-value, deterministic).
// Policy-driven players: ACTIVE (solves puzzles continuously), IDLE (first N minutes then walks away),
// CASUAL (2 x 20 min a day). Tick logic is a pure function of (state, dt) so offline == live by construction.
const C = require('./core');
const { FACULTIES: F, harmony, chorus, power, runeCost, gildedNeed, expectedStarMult } = C;

const TRIGS = ['TICK', 'THRESH', 'SOLVE'];
const EFFS = ['HARVEST', 'TRANSMUTE', 'SYNTH', 'AMPLIFY'];
const MODS = ['RECURSIVE', 'PARALLEL', 'HARMONIC', 'OVERCLOCK'];

function newState(p, carry) {
  const s = {
    t: 0, activeSec: 0, ink: 50, insight: 0, sp: 0, lifeSP: 0,
    shards: Object.fromEntries(F.map((f) => [f, 0])), gilded: 0,
    level: Object.fromEntries(F.map((f) => [f, 0])),
    mastery: Object.fromEntries(F.map((f) => [f, [0, 0, 0, 0]])),
    tier: 1, mslots: { M1: false, M2: false, M3: false }, extraSlot: 0,
    glyphs: new Set(['TICK', 'HARVEST', 'TRANSMUTE']),
    scribeSlots: 0, scribes: [], ringCaps: [2], spells: [],
    solveTimer: 0, solvesSinceBuild: 0, lastFac: null, chain: 0, nextBuild: 0,
    ctr: { manualShards: 0, scribeShards: 0, manualGilded: 0, solves: 0, spellInsight: 0, spellSP: 0 },
    ms: {}, studied: 0, ap: 0, axioms: {}, runs: 0,
    tomes: { flow: 0, power: 0, ink: 0, regen: 0 },
    attune: { wit: 0, might: 0, focus: 0, lore: 0 },
  };
  if (carry) Object.assign(s, carry);
  return s;
}

const sumLevels = (s) => F.reduce((a, f) => a + s.level[f], 0);
/** Fractional bonus from Attunement points in one stat: cap * pts / (pts + half), so it rises forever but never passes the cap. @param {any} s @param {any} p @param {string} k */
const attuneBonus = (s, p, k) => { const n = (s.attune && s.attune[k]) || 0; return p.cx.cap[k] * n / (n + p.cx.half); };
/** Multiplier from a Tome family at its current level. @param {any} s @param {any} p @param {string} k */
const tomeMul = (s, p, k) => 1 + (p.tomeStep[k] ?? 0) * ((s.tomes && s.tomes[k]) || 0);
const inkCap = (s, p) => (p.inkCapBase + p.inkCapPerLevel * sumLevels(s)) * tomeMul(s, p, 'ink') * (1 + attuneBonus(s, p, 'focus'));
const inkRegen = (s, p) => (p.inkRegenBase + p.inkRegenPerLevel * (s.level.CALCULUS + s.level.OPTICS)) * tomeMul(s, p, 'regen') * (1 + attuneBonus(s, p, 'focus'));
const nSlots = (s) => 2 + ['M1', 'M2', 'M3'].filter((k) => s.mslots[k]).length + s.extraSlot;
const modSlots = (s) => nSlots(s) - 2;
const ringCapacity = (s, r) => s.ringCaps[r];
const masteredTier = (s, f) => { let t = 0; for (let i = 0; i < s.tier; i++) if (s.mastery[f][i] >= 3) t = i + 1; return t; };
const flourish = (s, p) => 1 + (p.flourishStep ?? 0.05) * Math.min(s.chain, 6);
const chorusUg = (s) => Math.max(1, F.filter((f) => s.level[f] >= 1).length);

// ---- spell evaluation ------------------------------------------------------
function spellMeta(sp, s, p) {
  const lv = sp.faculties.map((f) => s.level[f]);
  const Pw = lv.reduce((a, l) => a + power(l, p), 0) / lv.length;
  const U = new Set(sp.faculties).size;
  const H = harmony(U, p);
  return { Pw, U, H };
}
function rates(s, p, active, others) {
  // returns per-spell {f, cost, insight, sp, ink} per second at full cast rate (before ink throttle)
  const ug = chorusUg(s), ch = chorus(ug, { ...p, chorusStep: p.chorusStep + (s.axioms.chorus ? 0.02 : 0) });
  const out = [];
  const tierSolveRate = 1 / p.solveSec[s.tier - 1];
  const hasAmp = {};
  s.spells.forEach((sp) => { if (sp.eff === 'AMPLIFY') hasAmp[sp.ring] = true; });
  const perRing = {};
  s.spells.forEach((sp) => { perRing[sp.ring] = (perRing[sp.ring] || 0) + 1; });
  for (const sp of s.spells) {
    const m = spellMeta(sp, s, p);
    let f;
    if (sp.trig === 'TICK') f = p.tickRate;
    else if (sp.trig === 'THRESH') f = s.ink > 0.8 * inkCap(s, p) ? p.threshRate : 0;
    else f = active ? p.solveBurst * tierSolveRate : 0;
    const Heff = sp.mods.includes('HARMONIC') ? harmony(Math.min(6, m.U + p.harmonicU), p) : m.H;   // HARMONIC: counts as one extra discipline
    let y = m.Pw * Heff * ch;
    let cmul = 1;
    for (const md of sp.mods) {
      if (md === 'RECURSIVE') { y *= p.recursive.y; cmul *= p.recursive.c; }
      if (md === 'OVERCLOCK') { y *= p.overclock.y; cmul *= p.overclock.c; }
      if (md === 'PARALLEL') y *= 1 + Math.min(p.parallelCap, p.parallelPerOther * ((perRing[sp.ring] || 1) - 1));
    }
    if (hasAmp[sp.ring] && sp.eff !== 'AMPLIFY') y *= 1 + p.amplifyBonus;
    const cost = (p.costBase + p.costPerSlot * (2 + sp.mods.length)) * cmul;
    const r = { f, cost, insight: 0, sp: 0, ink: 0, H: Heff, y };
    if (sp.eff === 'HARVEST') r.ink = p.harvestInk * y;
    if (sp.eff === 'TRANSMUTE') r.insight = p.transmuteInsight * y * tomeMul(s, p, 'flow') * (1 + attuneBonus(s, p, 'wit'));
    if (sp.eff === 'SYNTH' && Heff >= p.synthMinHarmony) r.sp = p.synthSP * y * tomeMul(s, p, 'power') * (1 + attuneBonus(s, p, 'might'));
    out.push(r);
  }
  return out;
}

// ---- one tick (pure w.r.t. dt) --------------------------------------------
function tick(s, p, dt, active, scale = 1) {
  const R = rates(s, p, active);
  const cap = inkCap(s, p), regen = inkRegen(s, p);
  // throttle phi solves  spent = stock + regen*dt + phi*harvest*dt  with  spent = phi*demand*dt  =>  phi = (stock + regen*dt) / (net demand*dt)
  let demand = 0, harvest = 0;
  R.forEach((r) => { demand += r.f * r.cost; harvest += r.f * r.ink; });
  const net = demand - harvest;
  const phi = net * dt > 0 ? Math.min(1, (s.ink + regen * dt) / (net * dt)) : 1;
  let dIns = 0, dSP = 0, dInk = regen * dt, spent = 0, got = regen * dt;
  R.forEach((r) => {
    const c = r.f * phi * dt;
    dInk += c * (r.ink - r.cost); dIns += c * r.insight; dSP += c * r.sp; spent += c * r.cost; got += c * r.ink;
  });
  s.ctr.inkSpent = (s.ctr.inkSpent || 0) + spent; s.ctr.inkIn = (s.ctr.inkIn || 0) + got;   // conservation counters (instrument)
  s.ink = Math.max(0, Math.min(cap, s.ink + dInk * 1));
  s.insight += dIns * scale; s.sp += dSP * scale; s.lifeSP += dSP * scale;
  s.ctr.spellInsight += dIns * scale; s.ctr.spellSP += dSP * scale;
  // scribes
  for (const b of s.scribes) {
    const rate = p.shardScale * p.baseShards[b.tier - 1] / ((s.axioms.scribe ? p.scribeTimeFactor / 2 : p.scribeTimeFactor) * p.solveSec[b.tier - 1]);
    const g = rate * dt * scale * (s.axioms.shards ? 1.15 : 1);
    s.shards[b.f] += g; s.ctr.scribeShards += g;
  }
  s.t += dt;
  if (active) s.activeSec += dt;
}

// ---- manual solve (expected value) ----------------------------------------
function manualSolve(s, p, f) {
  const tier = s.tier, i = tier - 1;
  if (s.level[f] === 0) s.level[f] = 1;                       // first solve inscribes the rune (onboarding)
  if (s.lastFac && s.lastFac !== f) s.chain = Math.min(s.chain + 1, 6);
  s.lastFac = f;
  const g = p.shardScale * p.baseShards[i] * expectedStarMult(p) * flourish(s, p) * (s.axioms.shards ? 1.15 : 1);
  s.shards[f] += g; s.ctr.manualShards += g; s.ctr.solves++;
  if (tier >= p.gildedDropTierMin) { const gd = p.gildedDropProb * (1 + p.axiomGilded * (s.axioms.gilded || 0)); s.gilded += gd; s.ctr.manualGilded += gd; }
  s.mastery[f][i]++;
}

// ---- policy: purchases -----------------------------------------------------
const TOME_KEYS = ['flow', 'power', 'ink', 'regen'];
/** SP price of the next level of a Tome family. @param {any} p @param {number} n level owned @param {number} i family index */
const tomeCost = (p, n, i) => Math.round(p.tomeBase * Math.pow(p.tomeGrowth, n) * (1 + 0.07 * i));
function shopItems(s, p) {
  const it = [];
  for (let t = 2; t <= 4; t++) if (s.tier === t - 1) it.push({ k: 'tier' + t, cur: 'insight', cost: p.tierUnlockInsight[t - 1], buy: () => { s.tier = t; } });
  for (const g of Object.keys(p.glyphInsight)) if (!s.glyphs.has(g)) it.push({ k: 'glyph:' + g, cur: 'insight', cost: p.glyphInsight[g], buy: () => s.glyphs.add(g) });
  for (const k of ['M1', 'M2', 'M3']) if (!s.mslots[k]) { if (k !== 'M1' && !s.mslots[k === 'M2' ? 'M1' : 'M2']) continue; it.push({ k: 'slot:' + k, cur: 'insight', cost: p.slotUnlockInsight[k], buy: () => { s.mslots[k] = true; } }); }
  if (s.scribeSlots < 3) it.push({ k: 'scribe' + (s.scribeSlots + 1), cur: 'insight', cost: p.scribeSlotInsight[s.scribeSlots], needManual: 3, buy: () => { s.scribeSlots++; } });
  else if (s.scribeSlots < 6) it.push({ k: 'scribe' + (s.scribeSlots + 1), cur: 'sp', cost: p.scribeSlotSP[s.scribeSlots - 3], buy: () => { s.scribeSlots++; } });
  const cap0 = s.ringCaps[0] - 2;
  if (cap0 < 3) it.push({ k: 'ringcap' + (cap0 + 1), cur: 'insight', cost: p.ringSpellCapInsight[cap0], buy: () => { s.ringCaps = s.ringCaps.map((c) => c + 1); } });
  if (s.ringCaps.length < 3) it.push({ k: 'ring' + (s.ringCaps.length + 1), cur: 'sp', cost: p.ringUnlockSP[s.ringCaps.length - 1], buy: () => { s.ringCaps.push(s.ringCaps[0]); } });
  TOME_KEYS.forEach((k, i) => { const n = (s.tomes && s.tomes[k]) || 0; it.push({ k: 'tome:' + k, cur: 'sp', cost: tomeCost(p, n, i), buy: () => { s.tomes = s.tomes || {}; s.tomes[k] = n + 1; } }); });
  return it;
}
function shop(s, p) {
  for (let guard = 0; guard < 50; guard++) {
    const items = shopItems(s, p).filter((i) => s[i.cur] >= i.cost && (!i.needManual || s.ctr.solves >= i.needManual));
    if (!items.length) return;
    items.sort((a, b) => a.cost - b.cost);
    const i = items[0]; s[i.cur] -= i.cost; i.buy(); s.ms[i.k] = s.ms[i.k] ?? s.t;
    s.nextBuild = 0;
  }
}
function levelRunes(s, p) {
  for (let guard = 0; guard < 200; guard++) {
    let best = null;
    for (const f of F) {
      const L = s.level[f]; if (L < 1 || L >= p.maxLevel) continue;
      const cost = runeCost(L, p), gn = gildedNeed(L, p);
      if (s.shards[f] >= cost && s.gilded >= gn && (!best || L < best.L)) best = { f, L, cost, gn };
    }
    if (!best) return;
    s.shards[best.f] -= best.cost; s.gilded -= best.gn; s.level[best.f]++; s.nextBuild = 0;
    if (F.every((f) => s.level[f] >= 5)) s.ms.allL5 = s.ms.allL5 ?? s.t;
    if (F.every((f) => s.level[f] >= p.maxLevel)) s.ms.allL10 = s.ms.allL10 ?? s.t;
    s.ms.firstLevel2 = s.ms.firstLevel2 ?? s.t;
  }
}

// Study: Insight -> shards (late sink). Price rises with total bought; gilded still gates L5+.
function study(s, p) {
  const items = shopItems(s, p); const cheapest = items.length ? Math.min(...items.filter((i) => i.cur === 'insight').map((i) => i.cost), Infinity) : Infinity;
  const reserve = Number.isFinite(cheapest) ? cheapest * p.studyReserveMult : 0;
  for (let g = 0; g < 400; g++) {
    const price = p.studyBase * Math.pow(p.studyGrowth, s.studied);
    if (s.insight - reserve < price * 10) return;
    const need = F.filter((f) => s.level[f] >= 1 && s.level[f] < p.maxLevel).sort((a, b) => s.level[a] - s.level[b])[0];
    if (!need) return;
    s.insight -= price * 10; s.shards[need] += 10; s.studied += 10; s.ctr.studyShards = (s.ctr.studyShards || 0) + 10;
  }
}

// ---- policy: scribes + spell build ----------------------------------------
function rebindScribes(s, p) {
  s.scribes = [];
  const order = F.filter((f) => masteredTier(s, f) >= 1).sort((a, b) => s.level[a] - s.level[b]);
  for (let i = 0; i < s.scribeSlots && order.length; i++) {
    const f = order[i % order.length];
    s.scribes.push({ f, tier: masteredTier(s, f) });
  }
}
function faculties(s, k) {
  const ranked = F.filter((f) => s.level[f] >= 1).sort((a, b) => s.level[b] - s.level[a]);
  if (!ranked.length) return null;
  const out = []; for (let i = 0; i < k; i++) out.push(ranked[i % ranked.length]);
  return out;
}
function score(s, p, spells, active, wSP = 25) {
  const save = s.spells; s.spells = spells;
  const R = rates(s, p, active);
  s.spells = save;
  let demand = 0, harvest = 0;
  R.forEach((r) => { demand += r.f * r.cost; harvest += r.f * r.ink; });
  const net = demand - harvest;
  const phi = net > 0 ? Math.min(1, inkRegen(s, p) / net) : 1;
  let ins = 0, sp = 0;
  R.forEach((r) => { ins += r.f * phi * r.insight; sp += r.f * phi * r.sp; });
  return { total: ins + wSP * sp, ins, sp, phi };
}
/** Coordinate ascent over the slots of a built arrangement. Edits `spells` in place. Never lowers Insight or Spell Power. @param {any} s @param {any} p @param {any[]} spells @param {string[]} trigs @param {string[]} effs @param {string[][]} modSets @param {boolean} spNeed */
function polish(s, p, spells, trigs, effs, modSets, spNeed) {
  let cur = score(s, p, spells, false, 0);
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (let i = 0; i < spells.length; i++) {
      const forSP = spNeed && i % 2 === 1; let bestC = null, bestX = cur;
      for (const tr of trigs) for (const ef of effs) for (const ms of modSets) {
        const fac = faculties(s, 2 + ms.length); if (!fac) continue;
        const cand = { ring: spells[i].ring, trig: tr, eff: ef, mods: ms, faculties: fac };
        const nl = spells.slice(); nl[i] = cand; const x = score(s, p, nl, false, 0);
        if (x.ins < cur.ins - 1e-9 || x.sp < cur.sp - 1e-9) continue;
        const gain = forSP ? (x.sp - bestX.sp) + 1e-3 * (x.ins - bestX.ins) : (x.ins - bestX.ins) + 1e-3 * (x.sp - bestX.sp);
        if (gain > 1e-9) { bestX = x; bestC = cand; }
      }
      if (bestC) { spells[i] = bestC; cur = bestX; moved = true; }
    }
    if (!moved) break;
  }
}
/** @param {any} s @param {any} p @param {boolean=} deep when true, the greedy arrangement is then polished slot by slot: a change is kept only if it raises that slot's own aim (Insight, or Spell Power for the Power slots) without lowering either rate, so the result is never worse than the greedy one. */
function buildSpells(s, p, deep) {
  if (sumLevels(s) === 0) return;
  const spells = [];
  const mslots = modSlots(s);
  const trigs = TRIGS.filter((t) => s.glyphs.has(t)), effs = EFFS.filter((e) => s.glyphs.has(e)), mods = MODS.filter((m) => s.glyphs.has(m));
  const modSets = [[]];
  const grow = (start, cur) => { if (cur.length >= mslots) return; for (let i = start; i < mods.length; i++) { const n = [...cur, mods[i]]; modSets.push(n); grow(i + 1, n); } };
  grow(0, []);
  const picks = {};
  const spNeed = p.spAlways || shopItems(s, p).some((i) => i.cur === 'sp');
  let idx = 0;
  for (let r = 0; r < s.ringCaps.length; r++) {
    for (let k = 0; k < ringCapacity(s, r); k++, idx++) {
      const wantSP = spNeed && idx % 2 === 1;     // alternate: half the spells chase SP while an SP sink is unbought
      let best = null;
      for (const tr of trigs) for (const ef of effs) for (const ms of modSets) {
        const fac = faculties(s, 2 + ms.length); if (!fac) continue;
        const cand = { ring: r, trig: tr, eff: ef, mods: ms, faculties: fac };
        const sc = wantSP ? (() => { const x = score(s, p, [...spells, cand], false, 1e6); return { total: x.sp * 1e6 + x.ins * 1e-3 }; })() : score(s, p, [...spells, cand], false, 0);   // idle objective: spells must stand on their own
        if (!best || sc.total > best.sc.total + 1e-12) best = { cand, sc };
      }
      if (best) { spells.push(best.cand); }
    }
  }
  if (deep && spells.length) polish(s, p, spells, trigs, effs, modSets, spNeed);
  s.spells = spells;
  for (const sp of spells) { const key = `${sp.trig}/${sp.eff}/${sp.mods.join('+')}`; picks[key] = (picks[key] || 0) + 1; }
  s.lastPicks = picks;
  s.buildLog = (s.buildLog || []);
  s.buildLog.push({ modded: spells.filter((x) => x.mods.length).length, t: s.activeSec, mods: spells.flatMap((x) => x.mods), effs: spells.map((x) => x.eff), trigs: spells.map((x) => x.trig) });
}

// ---- drivers ---------------------------------------------------------------
function chooseFaculty(s, p, allowed) {
  // allowed: the faculties on screen (staged unlock). A bot may only play what a player could see.
  const FF = allowed && allowed.length ? F.filter((f) => allowed.includes(f)) : F;
  // onboarding: a new player focuses the first rune until it levels once, then spreads (lowest rune first)
  if (FF.every((f) => s.level[f] <= 1)) { const started = FF.filter((f) => s.level[f] === 1).sort((a, b) => s.shards[b] - s.shards[a])[0]; if (started) return started; return FF[0]; }
  const cand = FF.slice().sort((a, b) => (s.level[a] === 0 ? -1 : 0) - (s.level[b] === 0 ? -1 : 0) || s.level[a] - s.level[b]);
  // need-based: lowest rune level first; ties broken by fewest masteries so scribes get unlocked
  cand.sort((a, b) => (s.level[a] - s.level[b]) || (s.mastery[a][s.tier - 1] - s.mastery[b][s.tier - 1]));
  return cand[0];
}
function step(s, p, dt, active) {
  if (active) {
    s.solveTimer += dt;
    const need = p.solveSec[s.tier - 1] * (1 - p.axiomSolve * (s.axioms.solve || 0));
    while (s.solveTimer >= need) {
      s.solveTimer -= need;
      manualSolve(s, p, chooseFaculty(s, p));
      // SOLVE-trigger spells fire a burst on each solve: handled as rate in rates()
      if (s.ctr.solves === 1) s.ms.firstSolve = s.t;
    }
  }
  tick(s, p, dt, active);
  levelRunes(s, p); shop(s, p); study(s, p); levelRunes(s, p);
  if (s.t >= s.nextBuild) { rebindScribes(s, p); buildSpells(s, p); s.nextBuild = s.t + 120; if (s.spells.length) s.ms.firstSpell = s.ms.firstSpell ?? s.t; }
  if (s.sp > 0) s.ms.firstSP = s.ms.firstSP ?? s.t;
  if (s.scribes.length) s.ms.firstScribe = s.ms.firstScribe ?? s.t;
}

function runPolicy(p, mode, maxHours, opts = {}) {
  const s = opts.state || newState(p);
  const dt = opts.dt ?? 5;
  const log = [];
  let nextLog = 0;
  while (s.t < maxHours * 3600 && !(opts.stopAtL10 && s.ms.allL10 != null)) {
    let active;
    if (mode === 'ACTIVE') active = true;
    else if (mode === 'IDLE') active = s.t < (opts.idleAfter ?? 300);
    else active = ((s.t % 86400) < 1200) || ((s.t % 86400) >= 43200 && (s.t % 86400) < 44400);   // CASUAL: two 20-minute sessions a day
    step(s, p, dt, active);
    if (s.t >= nextLog) { log.push({ t: s.t, act: s.activeSec, lv: F.map((f) => s.level[f]), ins: s.insight, sp: s.sp, lifeSP: s.lifeSP, man: s.ctr.manualShards, scr: s.ctr.scribeShards }); nextLog += 600; }
  }
  return { s, log };
}

// ---- prestige -----------------------------------------------------------------
const AXIOMS = [['chorus', 1], ['scribe', 1], ['shards', 1], ['gilded', 2], ['solve', 2], ['gilded', 3], ['solve', 3], ['gilded', 4], ['solve', 4], ['gilded', 5], ['solve', 5]];
function ascend(s, p) {
  const gained = Math.floor(Math.pow(s.lifeSP / p.apDivisor, p.apExp)); let ap = (s.apBank || 0) + gained; const ax = { ...s.axioms };
  const own = (k) => (k === 'gilded' || k === 'solve') ? (ax[k] || 0) : (ax[k] ? 1 : 0);
  const todo = []; let gl = 0, sv = 0; for (const [k, cost] of AXIOMS) { if (k === 'gilded') { gl++; if (gl > (ax.gilded || 0)) todo.push([k, cost]); } else if (k === 'solve') { sv++; if (sv > (ax.solve || 0)) todo.push([k, cost]); } else if (!ax[k]) todo.push([k, cost]); }
  const pri = (k) => (k === 'gilded' ? 0 : k === 'solve' ? 1 : 2);   // optimizer buys the pacing axioms first, then the cheap quality-of-life ones
  todo.sort((x, y) => (pri(x[0]) - pri(y[0])) || (x[1] - y[1]));
  for (const [k, cost] of todo) { if (ap < cost) continue; ap -= cost; if (k === 'gilded' || k === 'solve') ax[k] = (ax[k] || 0) + 1; else ax[k] = 1; }
  return { next: newState(p, { axioms: ax, apBank: ap, runs: (s.runs || 0) + 1 }), gained, ax };
}
function campaign(p, nRuns, dt = 5) {
  let s = newState(p); const out = [];
  for (let i = 0; i < nRuns; i++) {
    const res = runPolicy(p, 'ACTIVE', 60, { state: s, stopAtL10: true, dt }); s = res.s;
    const t = s.ms.allL10; const a = ascend(s, p); out.push({ run: i + 1, hours: t == null ? null : t / 3600, lifeSP: s.lifeSP, apGained: a.gained, axioms: a.ax }); s = a.next;
  }
  return out;
}

module.exports = { attuneBonus, TOME_KEYS, tomeCost, tomeMul, score, ascend, campaign, newState, runPolicy, step, tick, rates, buildSpells, rebindScribes, levelRunes, shop, F, sumLevels, inkCap, inkRegen, TRIGS, EFFS, MODS, manualSolve, masteredTier, chooseFaculty, shopItems, study, AXIOMS, nSlots, modSlots };

};
/*<<< sim.js*/
/*>>> puzzles.js*/
__defs["puzzles"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — six v1 puzzle generators. Pure functions of (difficulty 1..4, seed). No Math.random, no Date.
// Interface per puzzle: generateState(d, seed), validateInput(state, input), getAccessibleVariant(state, cfg),
//                       solve(state) -> input, hint(state, current) -> next input (one step closer), difficultyScore(state).

function createRng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const ri = (r, n) => Math.floor(r() * n);
function shuffle(r, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const clampD = (d) => Math.max(1, Math.min(4, d | 0));

// ============================ LEXICON: Anagram ============================
const WORDS = {
  4: 'RUNE MANA GLOW FLUX VOID AURA WARD TOME SEAL MYTH FATE BANE HEAL MIST RUIN SAGE STAR MOON FIRE WIND DUSK DAWN GALE'.split(' '),
  5: 'EMBER SPELL GLYPH ORBIT PRISM RELIC CHARM TOWER SHADE FLAME STORM LUNAR SOLAR MAGIC WITCH BLAZE FROST CRYPT SIGIL ELDER'.split(' '),
  6: 'SCRIBE ORACLE ARCANE ASTRAL WIZARD CIPHER SPHINX NEBULA CASTER ENIGMA ZENITH VORTEX'.split(' '),
  7: 'PHOENIX SORCERY WARLOCK COMPASS MYSTERY ALCHEMY ECLIPSE SPECTRE CRYSTAL LANTERN GRIFFIN'.split(' '),
};
const ALL_WORDS = new Set([].concat(...Object.values(WORDS)));
const sortLetters = (w) => w.split('').sort().join('');
const anagram = {
  id: 'lexicon_anagram', faculty: 'LEXICON',
  generateState(d, seed) {
    d = clampD(d); const r = createRng(seed); const list = WORDS[3 + d]; const target = list[ri(r, list.length)];
    let letters; let guard = 0;
    do { letters = shuffle(r, target.split('')).join(''); guard++; } while (letters === target && guard < 100);
    return { letters, length: target.length, target };      // target kept for hints; renderer must not display it
  },
  validateInput(state, input) { const w = String(input && input.word || '').toUpperCase(); return ALL_WORDS.has(w) && sortLetters(w) === sortLetters(state.letters); },
  getAccessibleVariant(state, cfg) { return cfg && cfg.openDyslexicFont ? { ...state, spacing: 'wide' } : state; },
  solve(state) { return { word: state.target }; },
  hint(state, cur) { const have = String(cur && cur.word || ''); return { word: state.target.slice(0, Math.min(state.length, have.length + 1)) }; },
  isComplete(state, cur) { return anagram.validateInput(state, cur); },
  difficultyScore(state) { return state.length; },
};

// ============================ CALCULUS: Mini 4x4 Sudoku ============================
function okCell(b, rw, cl, v) {
  for (let i = 0; i < 4; i++) if (b[rw][i] === v || b[i][cl] === v) return false;
  const br = (rw >> 1) << 1, bc = (cl >> 1) << 1;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (b[br + i][bc + j] === v) return false;
  return true;
}
function solvedBoard(r) {
  const b = Array.from({ length: 4 }, () => Array(4).fill(0));
  (function fill(pos) { if (pos === 16) return true; const rw = pos >> 2, cl = pos & 3; for (const v of shuffle(r, [1, 2, 3, 4])) if (okCell(b, rw, cl, v)) { b[rw][cl] = v; if (fill(pos + 1)) return true; b[rw][cl] = 0; } return false; })(0);
  return b;
}
function countSolutions(b0, limit) {
  const b = b0.map((x) => x.slice()); let n = 0;
  (function go() { if (n >= limit) return; let rw = -1, cl = -1; outer: for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!b[i][j]) { rw = i; cl = j; break outer; }
    if (rw < 0) { n++; return; } for (let v = 1; v <= 4; v++) if (okCell(b, rw, cl, v)) { b[rw][cl] = v; go(); b[rw][cl] = 0; } })();
  return n;
}
const SUDOKU_CLUES = [0, 10, 8, 6, 5];
const sudoku = {
  id: 'calculus_sudoku_4x4', faculty: 'CALCULUS',
  generateState(d, seed) {
    d = clampD(d); const r = createRng(seed); const sol = solvedBoard(r); const board = sol.map((x) => x.slice());
    let clues = 16; const order = shuffle(r, [...Array(16).keys()]);
    for (const p of order) { if (clues <= SUDOKU_CLUES[d]) break; const rw = p >> 2, cl = p & 3; const keep = board[rw][cl]; board[rw][cl] = 0; if (countSolutions(board, 2) !== 1) board[rw][cl] = keep; else clues--; }
    return { initial: board };
  },
  validateInput(state, input) {
    const b = input && input.board; if (!Array.isArray(b) || b.length !== 4) return false;
    for (let i = 0; i < 4; i++) { if (!Array.isArray(b[i]) || b[i].length !== 4) return false; for (let j = 0; j < 4; j++) { const v = b[i][j]; if (!(v >= 1 && v <= 4) || (state.initial[i][j] && state.initial[i][j] !== v)) return false; } }
    for (let i = 0; i < 4; i++) { const row = new Set(b[i]), col = new Set([0, 1, 2, 3].map((k) => b[k][i])); if (row.size !== 4 || col.size !== 4) return false; }
    for (const [br, bc] of [[0, 0], [0, 2], [2, 0], [2, 2]]) { const s = new Set(); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s.add(b[br + i][bc + j]); if (s.size !== 4) return false; }
    return true;
  },
  getAccessibleVariant(state) { return { ...state, symbols: ['1', '2', '3', '4'] }; },
  solve(state) { const b = state.initial.map((x) => x.slice()); (function go() { let rw = -1, cl = -1; outer: for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (!b[i][j]) { rw = i; cl = j; break outer; } if (rw < 0) return true; for (let v = 1; v <= 4; v++) if (okCell(b, rw, cl, v)) { b[rw][cl] = v; if (go()) return true; b[rw][cl] = 0; } return false; })(); return { board: b }; },
  hint(state, cur) { const sol = sudoku.solve(state).board; const b = (cur && cur.board ? cur.board : state.initial).map((x) => x.slice()); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (b[i][j] !== sol[i][j]) { b[i][j] = sol[i][j]; return { board: b }; } return { board: b }; },
  isComplete(state, cur) { return sudoku.validateInput(state, cur); },
  startInput(state) { return { board: state.initial.map((x) => x.slice()) }; },
  difficultyScore(state) { return 16 - state.initial.flat().filter(Boolean).length; },     // blanks
  clueCount(state) { return state.initial.flat().filter(Boolean).length; },
};

// ============================ OPTICS: Pipe rotation ============================
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];   // N E S W
const opp = (d) => (d + 2) % 4;
function conns(type, rot) { if (type === 'S') return rot % 2 === 0 ? [0, 2] : [1, 3]; if (type === 'C') return [rot % 4, (rot + 1) % 4]; return []; }
function flowValid(n, tiles, rots) {
  let cur = 0, entry = 3; const seen = new Set();
  for (let step = 0; step < n * n * 4 + 4; step++) {
    const t = tiles[cur]; const c = conns(t.type, rots[cur]); if (!c.includes(entry)) return false;
    const exit = c[0] === entry ? c[1] : c[0]; const key = cur * 4 + entry; if (seen.has(key)) return false; seen.add(key);
    if (cur === n * n - 1 && exit === 1) return true;
    const rw = (cur / n | 0) + DR[exit], cl = (cur % n) + DC[exit]; if (rw < 0 || cl < 0 || rw >= n || cl >= n) return false;
    cur = rw * n + cl; entry = opp(exit);
  }
  return false;
}
function randomPath(r, n) {
  const seen = new Set([0]); const path = [0];
  (function dfs(cur) { if (cur === n * n - 1) return true; for (const d of shuffle(r, [0, 1, 2, 3])) { const rw = (cur / n | 0) + DR[d], cl = (cur % n) + DC[d]; if (rw < 0 || cl < 0 || rw >= n || cl >= n) continue; const nx = rw * n + cl; if (seen.has(nx)) continue; seen.add(nx); path.push(nx); if (dfs(nx)) return true; path.pop(); seen.delete(nx); } return false; })(0);
  return path;
}
const PIPE_N = [0, 3, 4, 5, 6];
const pipe = {
  id: 'optics_pipe', faculty: 'OPTICS',
  generateState(d, seed) {
    d = clampD(d); const r = createRng(seed); const n = PIPE_N[d]; const path = randomPath(r, n);
    const tiles = Array.from({ length: n * n }, () => { const x = r(); return { type: x < 0.4 ? 'S' : x < 0.8 ? 'C' : 'E' }; });
    path.forEach((cell, i) => {
      const inSide = i === 0 ? 3 : opp(dirBetween(n, path[i - 1], cell)); const outSide = i === path.length - 1 ? 1 : dirBetween(n, cell, path[i + 1]);
      tiles[cell] = (inSide + 2) % 4 === outSide ? { type: 'S' } : { type: 'C' };
    });
    let rots, guard = 0; do { rots = tiles.map(() => ri(r, 4)); guard++; } while (flowValid(n, tiles, rots) && guard < 200);
    return { n, tiles, rots };
  },
  validateInput(state, input) { const rots = input && input.rots; return Array.isArray(rots) && rots.length === state.n * state.n && rots.every((x) => Number.isInteger(x) && x >= 0 && x < 4) && flowValid(state.n, state.tiles, rots); },
  getAccessibleVariant(state) { return { ...state, patternFill: true }; },
  solve(state) {
    const { n, tiles } = state; const rots = tiles.map(() => 0); const path = []; const seen = new Set();
    function dfs(cur, entry) {
      const t = tiles[cur]; if (t.type === 'E') return false;
      for (let rot = 0; rot < 4; rot++) { const c = conns(t.type, rot); if (!c.includes(entry)) continue; const exit = c[0] === entry ? c[1] : c[0];
        rots[cur] = rot; path.push(cur); seen.add(cur);
        if (cur === n * n - 1 && exit === 1) return true;
        const rw = (cur / n | 0) + DR[exit], cl = (cur % n) + DC[exit];
        if (rw >= 0 && cl >= 0 && rw < n && cl < n && !seen.has(rw * n + cl) && dfs(rw * n + cl, opp(exit))) return true;
        path.pop(); seen.delete(cur); }
      return false;
    }
    const ok = dfs(0, 3); return ok ? { rots: rots.slice(), path: path.slice() } : null;
  },
  hint(state, cur) {
    const sol = pipe.solve(state); const rots = (cur && cur.rots ? cur.rots : state.rots).slice();
    for (const cell of sol.path) { const a = conns(state.tiles[cell].type, rots[cell]).slice().sort().join(), b = conns(state.tiles[cell].type, sol.rots[cell]).slice().sort().join(); if (a !== b) { rots[cell] = sol.rots[cell]; return { rots }; } }
    return { rots };
  },
  isComplete(state, cur) { return pipe.validateInput(state, cur); },
  startInput(state) { return { rots: state.rots.slice() }; },
  difficultyScore(state) { return state.n * state.n; },
};
function dirBetween(n, a, b) { const dr = (b / n | 0) - (a / n | 0), dc = (b % n) - (a % n); return dr === -1 ? 0 : dc === 1 ? 1 : dr === 1 ? 2 : 3; }

// ============================ PERCEPTION: Color gradient sorting ============================
function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2; let r, g, b;
  if (h < 60) [r, g, b] = [c, x, 0]; else if (h < 120) [r, g, b] = [x, c, 0]; else if (h < 180) [r, g, b] = [0, c, x]; else if (h < 240) [r, g, b] = [0, x, c]; else if (h < 300) [r, g, b] = [x, 0, c]; else [r, g, b] = [c, 0, x];
  return [r + m, g + m, b + m]; }
const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const lumY = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
function rgbForLum(h, s, Y) { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (lumY(hsl2rgb(h, s, mid)) < Y) lo = mid; else hi = mid; } return hsl2rgb(h, s, (lo + hi) / 2); }
const GRAD_N = [0, 5, 5, 6, 7], GRAD_SAT = [0, 0.8, 0.65, 0.5, 0.4], GRAD_SPAN = [0, 100, 80, 60, 40];
const ORDINAL = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const gradient = {
  id: 'perception_gradient', faculty: 'PERCEPTION',
  generateState(d, seed) {
    d = clampD(d); const r = createRng(seed); const n = GRAD_N[d]; const h0 = 180 + ri(r, 40);
    const tiles = []; for (let k = 0; k < n; k++) { const Y = 0.06 + 0.78 * k / (n - 1); const rgb = rgbForLum(h0 + GRAD_SPAN[d] * k / (n - 1), GRAD_SAT[d], Y); tiles.push({ id: k, rgb, Y }); }
    let order, guard = 0; do { const mid = shuffle(r, [...Array(n - 2).keys()].map((x) => x + 1)); order = [0, ...mid, n - 1]; guard++; } while (order.slice(1, -1).every((v, i) => v === i + 1) && guard < 100);
    return { n, tiles, order, locked: [0, n - 1] };       // ends are anchors (direction of the gradient is unambiguous)
  },
  validateInput(state, input) { const o = input && input.order; return Array.isArray(o) && o.length === state.n && o.every((v, i) => v === i); },
  getAccessibleVariant(state) { return { ...state, tiles: state.tiles.map((t) => ({ ...t, glyph: ORDINAL[t.id] })), ladder: true }; },   // ordinal glyph on every tile: order is readable without colour
  solve(state) { return { order: [...Array(state.n).keys()] }; },
  hint(state, cur) { const o = (cur && cur.order ? cur.order : state.order).slice(); for (let i = 0; i < o.length; i++) if (o[i] !== i) { const j = o.indexOf(i); [o[i], o[j]] = [o[j], o[i]]; return { order: o }; } return { order: o }; },
  isComplete(state, cur) { return gradient.validateInput(state, cur); },
  startInput(state) { return { order: state.order.slice() }; },
};
// difficulty score: tile count scaled by how washed-out the colours are (sat recorded in state)
gradient.difficultyScore = (state) => { const d = state.n === 7 ? 4 : state.n === 6 ? 3 : (state.sat === 0.65 ? 2 : 1); return state.n * (1.5 - GRAD_SAT[d]); };
const _gradGen = gradient.generateState; gradient.generateState = (d, seed) => { const s = _gradGen(d, seed); s.sat = GRAD_SAT[clampD(d)]; return s; };

// ============================ CYBERNETICS: Logic gate routing ============================
const GATE_N = [0, 3, 4, 5, 6], GATE_NOT = [0, 0.2, 0.3, 0.4, 0.5];
function evalRef(state, ref, inputs, memo) { if ('in' in ref) return inputs[ref.in]; if (memo[ref.g] !== undefined) return memo[ref.g]; const g = state.gates[ref.g]; const v = g.type === 'NOT' ? 1 - evalRef(state, g.ins[0], inputs, memo) : g.type === 'AND' ? (evalRef(state, g.ins[0], inputs, memo) & evalRef(state, g.ins[1], inputs, memo)) : (evalRef(state, g.ins[0], inputs, memo) | evalRef(state, g.ins[1], inputs, memo)); memo[ref.g] = v; return v; }
const evalGates = (state, inputs) => evalRef(state, state.out, inputs, {});
function allSolutions(state) { const out = []; for (let m = 0; m < (1 << state.n); m++) { const inp = [...Array(state.n).keys()].map((i) => (m >> i) & 1); if (evalGates(state, inp)) out.push(inp); } return out; }
const gates = {
  id: 'cybernetics_gates', faculty: 'CYBERNETICS',
  generateState(d, seed) {
    d = clampD(d); const r = createRng(seed); const n = GATE_N[d];
    for (let attempt = 0; attempt < 200; attempt++) {
      const list = []; const mk = (type, ins) => { list.push({ type, ins }); return { g: list.length - 1 }; };
      let pool = shuffle(r, [...Array(n).keys()]).map((i) => { let ref = /** @type {any} */ ({ in: i }); if (r() < GATE_NOT[d]) ref = mk('NOT', [ref]); return ref; });
      while (pool.length > 1) { const a = pool.splice(ri(r, pool.length), 1)[0]; const b = pool.splice(ri(r, pool.length), 1)[0]; let ref = mk(r() < 0.5 ? 'AND' : 'OR', [a, b]); if (r() < GATE_NOT[d]) ref = mk('NOT', [ref]); pool.push(ref); }
      const state = { n, gates: list, out: pool[0] };
      if (!evalGates(state, Array(n).fill(0))) return state;       // reject: already TRUE with every input off
    }
    throw new Error('gates: no valid circuit in 200 attempts');
  },
  validateInput(state, input) { const a = input && input.inputs; return Array.isArray(a) && a.length === state.n && a.every((x) => x === 0 || x === 1) && evalGates(state, a) === 1; },
  getAccessibleVariant(state) { return { ...state, labels: 'text' }; },
  solve(state) { const sols = allSolutions(state); sols.sort((a, b) => a.reduce((x, y) => x + y, 0) - b.reduce((x, y) => x + y, 0)); return { inputs: sols[0] }; },
  hint(state, cur) { const have = (cur && cur.inputs ? cur.inputs : Array(state.n).fill(0)).slice(); const sols = allSolutions(state); let best = null, bd = 1e9; for (const s of sols) { const dist = s.reduce((x, v, i) => x + (v !== have[i] ? 1 : 0), 0); if (dist < bd) { bd = dist; best = s; } } for (let i = 0; i < have.length; i++) if (have[i] !== best[i]) { have[i] = best[i]; return { inputs: have }; } return { inputs: have }; },
  isComplete(state, cur) { return gates.validateInput(state, cur); },
  startInput(state) { return { inputs: Array(state.n).fill(0) }; },
  difficultyScore(state) { return state.gates.length; },
  solutionCount(state) { return allSolutions(state).length; },
};

// ============================ CHRONOS: Stopwatch precision (with Zen variant) ============================
const SW_PERIOD = [0, 3000, 2200, 1600, 1200], SW_WINDOW = [0, 600, 300, 180, 110];
const meterPos = (state, t) => { const f = (((t + state.phaseMs) / state.periodMs) % 1 + 1) % 1; return f < 0.5 ? 2 * f : 2 * (1 - f); };
const stopwatch = {
  id: 'chronos_stopwatch', faculty: 'CHRONOS',
  generateState(d, seed) {
    d = clampD(d); const r = createRng(seed); const periodMs = SW_PERIOD[d]; const zoneW = SW_WINDOW[d] / (periodMs / 2);
    return { periodMs, zoneW, zoneStart: 0.1 + r() * (0.8 - zoneW), phaseMs: ri(r, periodMs), zen: false };
  },
  validateInput(state, input) { const t = input && input.tMs; if (!Number.isFinite(t)) return false; const p = meterPos(state, t); return p >= state.zoneStart && p <= state.zoneStart + state.zoneW; },
  getAccessibleVariant(state, cfg) {
    if (!(cfg && cfg.zenMode)) return state;
    const windowMs = Math.max(4 * stopwatch.windowMs(state), 800); const periodMs = state.periodMs * 3;
    const zoneW = windowMs / (periodMs / 2); return { ...state, periodMs, zoneW, zoneStart: Math.min(state.zoneStart, 0.9 - zoneW), phaseMs: state.phaseMs * 3, zen: true };
  },
  windowMs(state) { return state.zoneW * state.periodMs / 2; },
  solve(state) { const target = state.zoneStart + state.zoneW / 2; for (let t = 0; t < state.periodMs; t += 1) if (Math.abs(meterPos(state, t) - target) < 2 / state.periodMs * 1.2 + 1e-9) return { tMs: t }; return { tMs: 0 }; },
  hint(state) { return stopwatch.solve(state); },
  isComplete(state, cur) { return stopwatch.validateInput(state, cur); },
  startInput() { return { tMs: NaN }; },
  difficultyScore(state) { return 1 / stopwatch.windowMs(state); },
};

const PUZZLES = { anagram, sudoku, pipe, gradient, gates, stopwatch };
module.exports = { PUZZLES, createRng, shuffle, ri, WORDS, ALL_WORDS, hsl2rgb, lumY, lin, conns, flowValid, DR, DC, countSolutions, evalGates, allSolutions, meterPos, SW_PERIOD, SW_WINDOW, GRAD_N, GRAD_SAT, ORDINAL, SUDOKU_CLUES };

};
/*<<< puzzles.js*/
/*>>> trials.js*/
__defs["trials"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Radiance: a pure score of the whole save, and the weight of one faculty. (The fight that used to live here is now battle.js.) No state, no randomness.
const C = /** @type {any} */ (require)('./core');
const P = C.P, F = C.FACULTIES;
/** Shards sunk into one faculty so far. @param {number} L */
function sunk(L) { let a = 0; for (let l = 1; l < L; l++) a += C.runeCost(l, P); return a; }
/** Shards sunk by a faculty at max level: the yardstick for a whole save. */
const FULL = sunk(P.maxLevel);
/** A faculty's weight, 0 to 1, tracking the time it took to build (shards sunk), softened by an exponent so early play still moves it. @param {number} L */
function weight(L) { return Math.pow(sunk(L) / FULL, 0.85); }
/** Radiance: runes by cost (log), plus spell harmony, tier, Scribes, gilded, Axioms, Ascensions. @param {any} s @param {number} H best spell Harmony @param {number} [asc] */
function radiance(s, H, asc) {
  let r = 0; for (const f of F) r += weight(s.level[f]);
  r = 100 * r / F.length;
  r += 2 * Math.log2(Math.max(1, H)) + 2 * Math.max(0, (s.tier | 0) - 1) + 1 * (s.scribes ? s.scribes.length : 0) + 2 * Math.log2(1 + (s.gilded | 0)) + 2 * Math.log2(1 + Object.values(s.axioms || {}).reduce((a, b) => a + (+b || 0), 0)) + 5 * ((asc || 0) | 0);
  return r;
}
module.exports = { weight, radiance, sunk };

};
/*<<< trials.js*/
/*>>> battle.js*/
__defs["battle"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — the Battle. A pure, seeded, fixed-step survivor-style fight: Iri casts auto-firing spells at waves of foes,
// you pick one of three upgrades at each level, and spells evolve when a faculty is strong enough. Ported from the Spellsurge
// engine (no DOM, no clock, no Math.random: the same seed and the same choices always give the same fight).
// What changed from Spellsurge: the hero comes from your six faculty levels, there is no essence, no prestige and no offline gain,
// and a death ends the run. Battle pays Level XP only for a NEW best wave (see engine.battleBank), so it can never be farmed.
const C = /** @type {any} */ (require)('./core'), T = /** @type {any} */ (require)('./trials');
const { P, FACULTIES: F } = C;

/** Every balance number in one place, so the pacing model can move them and the gate can pin them. */
const TUNE = { slamR: 120, slamWarn: 0.8, moveSpeed: 120, assistSpeed: 0.8, edge: 16, contact: 0.45, hpG: 0.14, hpExp: 1.07, dmgG: 0.05, bossHp: 0.02, heroDmg: 3.0, heroCd: 0.40, heroArea: 0.9, heroArmor: 9, heroHp: 260, heroRegen: 2.5, heroCrit: 0.30, lvHp: 7, baseRegen: 2, lvDmg: 0.02, quotaG: 3, spawnG: 0.045, bossBase: 220, enrageAt: 60, enrageRamp: 45, bossCalm: 3, bossSlam: 0.8, end: 50 };
const W = 640, H = 400, TICK = 1 / 30, MAX_SPELL = 8, MAX_PASSIVE = 5, SLOTS_S = 4, SLOTS_P = 4, ENEMY_CAP = 110, PROJ_CAP = 260;

/** @typedef {any} Bt */

// ---------- data ----------
/** @type {Record<string, any>} */
const SPELLS = {
  ember: { id: 'ember', name: 'Ember Bolt', ab: 'Em', color: '#ff8a3d', desc: 'Hurls a searing bolt at the nearest foe.', dmg: 11, cd: 0.72, speed: 270, count: 1, pierce: 0, radius: 5, perLevel: { dmg: 0.38, cd: 0.05, countAt: [4, 7] }, kind: 'bolt' },
  frost: { id: 'frost', name: 'Frost Nova', ab: 'Fr', color: '#7fd4ff', desc: 'A freezing ring pulses outward, chilling everything it touches.', dmg: 7, cd: 2.6, speed: 150, count: 1, pierce: 99, radius: 0, perLevel: { dmg: 0.36, cd: 0.05, novaRange: 12 }, kind: 'nova', novaRange: 70, slow: 0.45, slowDur: 1.6 },
  arc: { id: 'arc', name: 'Arc Lightning', ab: 'Ar', color: '#c9a5ff', desc: 'Lightning leaps between foes in a jagged chain.', dmg: 6, cd: 1.5, speed: 0, count: 1, pierce: 0, radius: 0, perLevel: { dmg: 0.34, cd: 0.04, chainAt: [2, 3, 5, 6, 8] }, kind: 'chain', chains: 3, chainRange: 95 },
  void: { id: 'void', name: 'Void Orbs', ab: 'Vo', color: '#b06bff', desc: 'Dark orbs orbit Iri, grinding whatever wanders close.', dmg: 5, cd: 0, speed: 2.2, count: 2, pierce: 99, radius: 8, perLevel: { dmg: 0.32, countAt: [3, 5, 7], speed: 0.06 }, kind: 'orbit', orbitR: 52 },
  wisp: { id: 'wisp', name: 'Wisp Swarm', ab: 'Wi', color: '#8dffc0', desc: 'Loyal wisps seek out foes and burst on impact.', dmg: 8, cd: 1.9, speed: 190, count: 1, pierce: 0, radius: 5, perLevel: { dmg: 0.34, cd: 0.04, countAt: [3, 5, 7] }, kind: 'homing' },
  rune: { id: 'rune', name: 'Rune Prison', ab: 'Ru', color: '#ffd76b', desc: 'Glyphs sear the ground where foes gather.', dmg: 12, cd: 2.8, speed: 0, count: 1, pierce: 99, radius: 34, perLevel: { dmg: 0.38, cd: 0.05, countAt: [4, 7], radius: 2 }, kind: 'ground', linger: 1.1 },
  gale: { id: 'gale', name: 'Gale Blades', ab: 'Ga', color: '#a9f3ff', desc: 'Razor winds boomerang through the horde and return.', dmg: 7, cd: 1.7, speed: 230, count: 1, pierce: 99, radius: 7, perLevel: { dmg: 0.34, cd: 0.04, countAt: [3, 6] }, kind: 'boomerang' },
  blood: { id: 'blood', name: 'Sanguine Pact', ab: 'Sa', color: '#ff5d7a', desc: 'A crimson aura drains nearby foes to mend Iri.', dmg: 4, cd: 0.55, speed: 0, count: 1, pierce: 99, radius: 0, perLevel: { dmg: 0.32, radius: 5 }, kind: 'aura', auraR: 62, lifesteal: 0.12 },
};
/** Each passive is fed by one faculty: that faculty's level lifts the passive's whole effect, and unlocks the spell it evolves. */
/** @type {Record<string, any>} */
const PASSIVES = {
  focus: { id: 'focus', name: 'Focus', ab: 'Fo', color: '#f2c14e', fac: 'LEXICON', desc: '+12% spell damage per rank.' },
  swiftcast: { id: 'swiftcast', name: 'Swiftcast', ab: 'Sw', color: '#c9a0ff', fac: 'CYBERNETICS', desc: '7% faster spells per rank.' },
  overflow: { id: 'overflow', name: 'Overflow', ab: 'Ov', color: '#ff8fa3', fac: 'OPTICS', desc: '+1 projectile every 2 ranks, +6% area.' },
  ward: { id: 'ward', name: 'Arcane Ward', ab: 'Wd', color: '#7ee0a5', fac: 'PERCEPTION', desc: '+3 armor per rank.' },
  verdant: { id: 'verdant', name: 'Verdant Heart', ab: 'Vh', color: '#ffa86b', fac: 'CHRONOS', desc: '+0.8 HP/s and +15 max HP per rank.' },
  lodestone: { id: 'lodestone', name: 'Lodestone', ab: 'Lo', color: '#6fb1ff', fac: 'CALCULUS', desc: '+10% XP and wider pickup per rank.' },
};
/** @type {Record<string, any>} */
const EVOLUTIONS = {
  ember: { with: 'focus', id: 'solar', name: 'Solar Lance', color: '#ffcf5c', desc: 'Ember Bolt evolved: piercing lances of fused sunlight.', mods: { dmg: 2.6, pierce: 4, speed: 1.4, count: 1 } },
  frost: { with: 'ward', id: 'glacier', name: 'Glacial Bastion', color: '#bfe9ff', desc: 'Frost Nova evolved: colossal rings that freeze solid.', mods: { dmg: 2.2, novaRange: 1.6, slow: 0.75 } },
  arc: { with: 'swiftcast', id: 'storm', name: 'Stormcall', color: '#e6d4ff', desc: 'Arc Lightning evolved: the sky itself answers.', mods: { dmg: 2.4, chains: 4, cd: 0.7 } },
  void: { with: 'overflow', id: 'horizon', name: 'Event Horizon', color: '#d29bff', desc: 'Void Orbs evolved: a crushing ring of singularities.', mods: { dmg: 2.5, count: 2, orbitR: 1.35, speed: 1.3 } },
  wisp: { with: 'verdant', id: 'seraph', name: 'Seraph Choir', color: '#c8ffe2', desc: 'Wisp Swarm evolved: radiant spirits that never miss.', mods: { dmg: 2.4, count: 2, speed: 1.3 } },
  rune: { with: 'lodestone', id: 'pact', name: 'Worldglyph', color: '#ffe9a8', desc: 'Rune Prison evolved: the battlefield becomes the sigil.', mods: { dmg: 2.6, radius: 1.6, linger: 1.6 } },
};
/** @type {Record<string, any>} */
const ENEMIES = {
  mote: { id: 'mote', name: 'Gloam Mote', hp: 6, dmg: 4, speed: 62, r: 7, xp: 1.0, color: '#7f8cff' },
  husk: { id: 'husk', name: 'Hollow Husk', hp: 14, dmg: 7, speed: 40, r: 10, xp: 1.3, color: '#8fe0a8' },
  brute: { id: 'brute', name: 'Fell Brute', hp: 46, dmg: 14, speed: 26, r: 15, xp: 2.4, color: '#ff9670' },
  stalker: { id: 'stalker', name: 'Duskstalker', hp: 10, dmg: 9, speed: 88, r: 8, xp: 1.6, color: '#ff7ad9' },
  spitter: { id: 'spitter', name: 'Hex Spitter', hp: 18, dmg: 8, speed: 30, r: 11, xp: 2.0, color: '#c7f26b', ranged: { cd: 2.4, speed: 110, range: 170 } },
  boss: { id: 'boss', name: 'Sigil Tyrant', hp: 520, dmg: 22, speed: 22, r: 26, xp: 30, color: '#ffd76b', slamCd: 4.5 },
};
const waveMix = (/** @type {number} */ w) => { const m = [['mote', 10], ['husk', Math.max(0, w - 1) * 3]]; if (w >= 4) m.push(['stalker', (w - 3) * 2.5]); if (w >= 6) m.push(['brute', (w - 5) * 2]); if (w >= 8) m.push(['spitter', (w - 7) * 2]); return m; };
const waveQuota = (/** @type {number} */ w) => 8 + w * TUNE.quotaG;
const spawnEvery = (/** @type {number} */ w) => Math.max(0.22, 1.15 - w * TUNE.spawnG);
const enemyScale = (/** @type {number} */ w) => ({ hp: (1 + w * TUNE.hpG) * Math.pow(TUNE.hpExp, w), dmg: 1 + w * TUNE.dmgG, speed: 1 + Math.min(0.6, w * 0.012) });
const xpForLevel = (/** @type {number} */ lv) => Math.round(9 * Math.pow(lv, 1.30));
const xpPerKill = (/** @type {number} */ w, /** @type {number} */ base) => base * (1 + w * 0.07);

// ---------- hero: six faculty levels become the starting strength ----------
/** What each faculty adds, 0 to 1: mostly its level, a little of the work sunk into it (the weight Iri's size uses, which only moves near the top). @param {any} s the run state of the save */
function heroOf(s) {
  const lv = /** @type {Record<string, number>} */ ({}), b = /** @type {Record<string, number>} */ ({});
  for (const f of F) { lv[f] = Math.max(0, Math.min(P.maxLevel, Math.floor(Number(s && s.level && s.level[f]) || 0))); b[f] = lv[f] >= 1 ? 0.6 * (lv[f] / P.maxLevel) + 0.4 * T.weight(lv[f]) : 0; }
  return { lv, dmg: 1 + TUNE.heroDmg * b.LEXICON, cd: 1 - TUNE.heroCd * b.CYBERNETICS, area: 1 + TUNE.heroArea * b.OPTICS, armor: TUNE.heroArmor * b.PERCEPTION, hp: TUNE.heroHp * b.CHRONOS, regen: TUNE.heroRegen * b.CHRONOS, crit: TUNE.heroCrit * b.CALCULUS };
}

// ---------- state ----------
/** @param {number} seed @param {any} hero @returns {Bt} */
function create(seed, hero, opts) {
  const st = {
    seed: seed >>> 0, rng: mulberry32(seed), uid: 1, t: 0, w: W, h: H, px: W / 2, py: H / 2, mx: 0, my: 0, kite: false, moved: 0, hero: hero || heroOf(null), auto: false,
    wave: 1, waveKills: 0, waveT: 0, spawnT: 0, level: 1, xp: 0, hp: 100, hpMax: 100, burst: 0, over: false, won: false, bossAlive: false, bossSpawned: false,
    pending: /** @type {any[][]} */ ([]), spells: /** @type {Record<string, any>} */ ({ ember: { level: 1, cdT: 0, evolved: false, phase: 0, orbit: null } }), passives: /** @type {Record<string, any>} */ ({}),
    enemies: /** @type {any[]} */ ([]), proj: /** @type {any[]} */ ([]), grounds: /** @type {any[]} */ ([]), pickups: /** @type {any[]} */ ([]), events: /** @type {any[]} */ ([]),
    stats: { kills: 0, bosses: 0, bursts: 0, evos: 0, levels: 0 }, d: /** @type {any} */ (null),
  };
  st.surge = null; st.riteWave = 0; st.wallHit = false; st.ring = ringInit(seed, opts);
  if (opts && opts.loadout && typeof opts.loadout === 'object') for (const pid of Object.keys(opts.loadout)) if (PASSIVES[pid]) st.passives[pid] = { level: Math.max(1, Math.min(MAX_PASSIVE, Math.floor(Number(opts.loadout[pid])) || 1)) };
  st.d = derived(st); st.hpMax = 100 + st.d.hpBonus; st.hp = st.hpMax; ringUpdate(st, 0);
  return st;
}
/** @param {number} seed */
function mulberry32(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** A Rite lends one passive extra ranks for a while. It never changes evolution or offers, and it never touches max health. */
const SURGE_RANKS = 2;
/** @param {Bt} st @param {string} id @param {number} secs */
function surge(st, id, secs) { if (!PASSIVES[id] || !(secs > 0) || st.over) return false; const keep = st.surge && st.surge.id === id ? st.surge.t : 0; st.surge = { id, t: Math.max(secs, keep) }; st.d = derived(st); emit(st, 'surge', { id, secs }); return true; }
/** @param {Bt} st @param {string} id */
const rank = (st, id) => (st.passives[id] ? st.passives[id].level : 0);
/** Everything that scales with rank and hero, in one place. Recomputed on a pick, not on every hit. @param {Bt} st */
function derived(st) {
  const h = st.hero, rb = (/** @type {string} */ id) => rank(st, id), r = (/** @type {string} */ id) => rb(id) + (st.surge && st.surge.t > 0 && st.surge.id === id ? SURGE_RANKS : 0);
  return {
    dmgMult: (1 + r('focus') * 0.12) * h.dmg * (1 + (st.level - 1) * TUNE.lvDmg), cdMult: Math.max(0.35, (1 - r('swiftcast') * 0.07) * h.cd), areaMult: (1 + r('overflow') * 0.06) * h.area, extraProj: Math.floor(r('overflow') / 2),
    armor: r('ward') * 3 + h.armor, regen: TUNE.baseRegen + r('verdant') * 0.8 + h.regen, hpBonus: (st.level - 1) * TUNE.lvHp + rb('verdant') * 15 + h.hp, xpMult: 1 + r('lodestone') * 0.10, magnet: 46 + r('lodestone') * 12, crit: Math.min(0.6, h.crit),
  };
}
/** @param {Bt} st @param {string} id */
function spellStats(st, id) {
  const sp = st.spells[id], b = SPELLS[id], d = st.d, lv = sp.level, evo = sp.evolved ? EVOLUTIONS[id] : null, pl = b.perLevel;
  let dmg = b.dmg * (1 + (lv - 1) * pl.dmg) * d.dmgMult, cd = (b.cd || 0) * Math.pow(1 - (pl.cd || 0), lv - 1) * d.cdMult;
  let count = b.count + (pl.countAt || []).filter((/** @type {number} */ x) => lv >= x).length + (b.kind !== 'aura' && b.kind !== 'nova' ? d.extraProj : 0);
  let speed = b.speed * (1 + (pl.speed || 0) * (lv - 1)), radius = (b.radius + (pl.radius || 0) * (lv - 1)) * d.areaMult, chains = (b.chains || 0) + (pl.chainAt || []).filter((/** @type {number} */ x) => lv >= x).length;
  let novaRange = ((b.novaRange || 0) + (pl.novaRange || 0) * (lv - 1)) * d.areaMult, orbitR = b.orbitR || 0, linger = b.linger || 0; const auraR = ((b.auraR || 0) + (pl.radius || 0) * (lv - 1)) * d.areaMult; let slow = b.slow || 0;
  if (evo) { const m = evo.mods; if (m.dmg) dmg *= m.dmg; if (m.cd) cd *= m.cd; if (m.count) count += m.count; if (m.speed) speed *= m.speed; if (m.chains) chains += m.chains; if (m.novaRange) novaRange *= m.novaRange; if (m.orbitR) orbitR *= m.orbitR; if (m.radius) radius *= m.radius; if (m.linger) linger *= m.linger; if (m.slow) slow = Math.max(slow, m.slow); }
  return { b, lv, evo, dmg, cd, count, speed, radius, chains, novaRange, orbitR, linger, auraR, slow, slowDur: b.slowDur || 0, pierce: b.pierce + (evo ? evo.mods.pierce || 0 : 0) };
}

// ---------- events ----------
const emit = (/** @type {Bt} */ st, /** @type {string} */ type, /** @type {any} */ o) => { if (st.events.length < 400) st.events.push({ type, ...o }); };
/** Take what happened since the last call. @param {Bt} st */
function drain(st) { const e = st.events; st.events = []; return e; }

// ---------- spawning and combat ----------
/** @param {Bt} st @param {number} wave */
function pickType(st, wave) { const mix = waveMix(wave), tot = mix.reduce((/** @type {number} */ a, /** @type {any} */ m) => a + m[1], 0); let roll = st.rng() * tot; for (const [id, wt] of mix) { roll -= /** @type {number} */ (wt); if (roll <= 0) return /** @type {string} */ (id); } return 'mote'; }
/** @param {Bt} st @param {string} typeId */
function spawn(st, typeId) {
  if (st.enemies.length >= ENEMY_CAP) return;
  const t = ENEMIES[typeId], sc = enemyScale(st.wave), ang = st.rng() * Math.PI * 2, dd = Math.max(0, ringEdge(st, ang) - t.r * 0.6 - 2), x = st.ring.cx + Math.cos(ang) * dd, y = st.ring.cy + Math.sin(ang) * dd;
  const hp = (typeId === 'boss' ? TUNE.bossBase : t.hp) * sc.hp * (typeId === 'boss' ? 1 + st.wave * TUNE.bossHp : 1);
  st.enemies.push({ id: st.uid++, type: typeId, x, y, hp, hpMax: hp, dmg: t.dmg * sc.dmg, speed: t.speed * sc.speed, r: t.r, slowT: 0, slowAmt: 0, hitT: 0, warn: 0, rangedCd: t.ranged ? t.ranged.cd * (0.5 + st.rng()) : 0, slamT: t.slamCd || 0, orbT: 0 });
  if (typeId === 'boss') st.bossAlive = true;
}
/** @param {Bt} st @param {number} x @param {number} y @param {Set<number> | null} [skip] */
function nearest(st, x, y, skip) { let best = null, bd = Infinity; for (const e of st.enemies) { if (skip && skip.has(e.id)) continue; const d = (e.x - x) ** 2 + (e.y - y) ** 2; if (d < bd) { bd = d; best = e; } } return best; }
/** @param {Bt} st @param {any} e @param {number} amount @param {string} color */
function hurt(st, e, amount, color) {
  if (st.d.crit > 0 && st.rng() < st.d.crit) amount *= 2;
  e.hp -= amount; e.hitT = 0.12; emit(st, 'hit', { x: e.x, y: e.y, amount: Math.round(amount), color });
  if (e.hp <= 0) kill(st, e);
}
/** @param {Bt} st @param {any} e */
function kill(st, e) {
  const i = st.enemies.indexOf(e); if (i === -1) return; st.enemies.splice(i, 1);
  const t = ENEMIES[e.type];
  st.pickups.push({ id: st.uid++, x: e.x, y: e.y, xp: xpPerKill(st.wave, t.xp) * st.d.xpMult, t: 0 });
  st.ring.R = Math.min(ringMax(st), st.ring.R + (e.type === 'boss' ? RING.pushBoss : RING.push));
  st.waveKills++; st.stats.kills++; st.burst = Math.min(100, st.burst + (e.type === 'boss' ? 25 : 1.6));
  if (e.type === 'boss') { st.stats.bosses++; st.bossAlive = false; emit(st, 'bosskill', { x: e.x, y: e.y }); }
  emit(st, 'kill', { x: e.x, y: e.y, color: t.color, boss: e.type === 'boss' });
}
/** @param {Bt} st @param {any} p */
function pushProj(st, p) { if (st.proj.length < PROJ_CAP) { p.id = st.uid++; st.proj.push(p); } }
/** @param {Bt} st @param {string} id @param {number} cx @param {number} cy @returns {boolean} true if it fired */
function fire(st, id, cx, cy) {
  const k = spellStats(st, id), color = k.evo ? k.evo.color : k.b.color;
  switch (k.b.kind) {
    case 'bolt': for (let i = 0; i < k.count; i++) { const tg = nearest(st, cx, cy); if (!tg) return i > 0; const a = Math.atan2(tg.y - cy, tg.x - cx) + (i - (k.count - 1) / 2) * 0.16; pushProj(st, { kind: 'bolt', x: cx, y: cy, vx: Math.cos(a) * k.speed, vy: Math.sin(a) * k.speed, dmg: k.dmg, r: k.radius, pierce: k.pierce, life: 2.2, color, hit: new Set() }); } return true;
    case 'nova': pushProj(st, { kind: 'nova', x: cx, y: cy, r: 8, speed: k.b.speed, dmg: k.dmg, slow: k.slow, slowDur: k.slowDur, life: k.novaRange / k.b.speed + 0.05, color, hit: new Set() }); return true;
    case 'chain': { let tg = nearest(st, cx, cy); if (!tg) return false; const struck = new Set(), seg = []; let from = { x: cx, y: cy };
      for (let hop = 0; hop <= k.chains && tg; hop++) { hurt(st, tg, k.dmg, color); struck.add(tg.id); seg.push({ x1: from.x, y1: from.y, x2: tg.x, y2: tg.y }); from = tg; const nx = nearest(st, tg.x, tg.y, struck); tg = nx && Math.hypot(nx.x - from.x, nx.y - from.y) <= k.b.chainRange + k.lv * 4 ? nx : null; }
      emit(st, 'chain', { segments: seg, color }); return true; }
    case 'homing': for (let i = 0; i < k.count; i++) { const a = st.rng() * Math.PI * 2; pushProj(st, { kind: 'homing', x: cx, y: cy, vx: Math.cos(a) * k.speed * 0.4, vy: Math.sin(a) * k.speed * 0.4, speed: k.speed, dmg: k.dmg, r: k.radius, pierce: k.pierce, life: 4.5, color, turn: 6.5, hit: new Set() }); } return true;
    case 'ground': for (let i = 0; i < k.count; i++) { const tg = nearest(st, cx + (st.rng() - 0.5) * 60, cy + (st.rng() - 0.5) * 60); const x = tg ? tg.x : cx + (st.rng() - 0.5) * 160, y = tg ? tg.y : cy + (st.rng() - 0.5) * 160; st.grounds.push({ id: st.uid++, x, y, r: k.radius, dmg: k.dmg, tick: 0.35, tickT: 0, life: k.linger, color }); } return true;
    case 'boomerang': for (let i = 0; i < k.count; i++) { const tg = nearest(st, cx, cy), a = tg ? Math.atan2(tg.y - cy, tg.x - cx) + (i - (k.count - 1) / 2) * 0.35 : st.rng() * Math.PI * 2; pushProj(st, { kind: 'boomerang', x: cx, y: cy, vx: Math.cos(a) * k.speed, vy: Math.sin(a) * k.speed, dmg: k.dmg, r: k.radius, pierce: k.pierce, life: 2.6, phase: 0, homeX: cx, homeY: cy, color, hit: new Set(), rehit: 0.5 }); } return true;
    default: return false;
  }
}
/** The click nuke, charged by kills. Returns false when it is not ready. @param {Bt} st @param {number} [x] @param {number} [y] */
function burst(st, x, y) {
  if (st.over || st.burst < 100) return false;
  st.burst = 0; st.stats.bursts++;
  const dmg = (30 + st.level * 6) * st.d.dmgMult;
  for (const e of [...st.enemies]) hurt(st, e, dmg * (e.type === 'boss' ? 0.6 : 1), '#ffffff');
  emit(st, 'burst', { x: x == null ? st.px : x, y: y == null ? st.py : y }); return true;
}

// ---------- level-ups ----------
/** @param {Bt} st */
function evoReady(st, sid) { const sp = st.spells[sid], ev = EVOLUTIONS[sid]; return !!(sp && ev && !sp.evolved && sp.level >= MAX_SPELL && rank(st, ev.with) >= 3 && st.hero.lv[PASSIVES[ev.with].fac] >= P.battle.evoLevel); }
/** The offers a level-up can make, with weights. @param {Bt} st */
function pool(st) {
  /** @type {any[]} */ const out = [];
  for (const sid of Object.keys(st.spells)) if (evoReady(st, sid)) out.push({ kind: 'evolve', id: sid, w: 100, name: EVOLUTIONS[sid].name, ab: SPELLS[sid].ab, color: EVOLUTIONS[sid].color, desc: EVOLUTIONS[sid].desc });
  for (const [sid, sp] of Object.entries(st.spells)) if (sp.level < MAX_SPELL) out.push({ kind: 'spell-up', id: sid, w: 16, name: SPELLS[sid].name + ' to level ' + (sp.level + 1), ab: SPELLS[sid].ab, color: SPELLS[sid].color, desc: SPELLS[sid].desc });
  if (Object.keys(st.spells).length < SLOTS_S) for (const sid of Object.keys(SPELLS)) if (!st.spells[sid]) out.push({ kind: 'spell-new', id: sid, w: 8, name: 'Learn ' + SPELLS[sid].name, ab: SPELLS[sid].ab, color: SPELLS[sid].color, desc: SPELLS[sid].desc });
  for (const [pid, pv] of Object.entries(st.passives)) if (pv.level < MAX_PASSIVE) out.push({ kind: 'passive-up', id: pid, w: 13, name: PASSIVES[pid].name + ' to rank ' + (pv.level + 1), ab: PASSIVES[pid].ab, color: PASSIVES[pid].color, desc: PASSIVES[pid].desc });
  if (Object.keys(st.passives).length < SLOTS_P) for (const pid of Object.keys(PASSIVES)) if (!st.passives[pid]) out.push({ kind: 'passive-new', id: pid, w: 7, name: 'Bind ' + PASSIVES[pid].name, ab: PASSIVES[pid].ab, color: PASSIVES[pid].color, desc: PASSIVES[pid].desc });
  if (!out.length) out.push({ kind: 'heal', id: 'heal', w: 1, name: 'Mend wounds', ab: '+', color: '#8dffc0', desc: 'Restore 40% of Iri\'s health.' });
  return out;
}
/** @param {Bt} st */
function queue(st) {
  const all = pool(st), picks = [], taken = new Set();
  for (let i = 0; i < 3; i++) {
    const av = all.filter((c) => !taken.has(c.kind + c.id)); if (!av.length) break;
    let roll = st.rng() * av.reduce((/** @type {number} */ a, /** @type {any} */ c) => a + c.w, 0), ch = av[av.length - 1];
    for (const c of av) { roll -= c.w; if (roll <= 0) { ch = c; break; } }
    taken.add(ch.kind + ch.id); picks.push(ch);
  }
  st.pending.push(picks); st.stats.levels++; emit(st, 'levelup', { level: st.level });
}
/** @param {Bt} st @param {number} n */
function grantXp(st, n) { st.xp += n; let need = xpForLevel(st.level); while (st.xp >= need && st.level < 500) { st.xp -= need; st.level++; need = xpForLevel(st.level); queue(st); } }
/** Take offer i of the first waiting level-up. Returns false when there is none or i is not an offer. @param {Bt} st @param {number} i */
function choose(st, i) {
  const picks = st.pending[0]; if (!picks || !(i >= 0 && i < picks.length) || st.over) return false;
  const c = picks[i];
  switch (c.kind) {
    case 'spell-new': st.spells[c.id] = { level: 1, cdT: 0, evolved: false, phase: 0, orbit: null }; break;
    case 'spell-up': st.spells[c.id].level++; break;
    case 'passive-new': st.passives[c.id] = { level: 1 }; break;
    case 'passive-up': st.passives[c.id].level++; break;
    case 'evolve': st.spells[c.id].evolved = true; st.stats.evos++; emit(st, 'evolve', { name: EVOLUTIONS[c.id].name }); break;
    case 'heal': st.hp = Math.min(st.hpMax, st.hpMax * 0.4 + st.hp); break;
  }
  st.pending.shift(); st.d = derived(st);
  const nm = 100 + st.d.hpBonus; if (nm !== st.hpMax) { st.hp += Math.max(0, nm - st.hpMax); st.hpMax = nm; }
  return true;
}
/** Iri's own pick: finish an evolution, race a spell's partner passive to rank 3, otherwise level what is highest. @param {Bt} st */
function autoPick(st) {
  const picks = st.pending[0]; if (!picks || !picks.length) return false;
  const want = new Set(Object.keys(st.spells).filter((s) => !st.spells[s].evolved && EVOLUTIONS[s]).map((s) => EVOLUTIONS[s].with));
  const score = (/** @type {any} */ c) => {
    if (c.kind === 'evolve') return 1000;
    if (c.kind === 'passive-up') { const lv = st.passives[c.id].level; return want.has(c.id) && lv < 3 ? 400 + lv : 95 + lv * 3; }
    if (c.kind === 'passive-new') return want.has(c.id) ? 350 : Object.keys(st.passives).length < 2 ? 120 : 40;
    if (c.kind === 'spell-up') return 100 + st.spells[c.id].level;
    if (c.kind === 'spell-new') return Object.keys(st.spells).length < 3 ? 110 : 55;
    return 1;
  };
  let bi = 0; for (let i = 1; i < picks.length; i++) if (score(picks[i]) > score(picks[bi])) bi = i;
  return choose(st, bi);
}

/** Where a careful player would drift: away from crowds and shots, toward gems, off the walls. Pure, no rng. @param {Bt} st */
function kiteVec(st) {
  let x = 0, y = 0; const px = st.px, py = st.py;
  for (const e of st.enemies) { const dx = px - e.x, dy = py - e.y, dd = Math.hypot(dx, dy) || 1, R = 70 + e.r + (e.type === 'boss' ? 90 : 0); if (dd < R * 2) { const w = (R * 2 - dd) / (R * 2) * (e.type === 'boss' ? 2.2 : 1) * (dd < R ? 2 : 1); x += dx / dd * w; y += dy / dd * w; } }
  for (const p of st.proj) if (p.kind === 'hostile') { const rx = p.x - px, ry = p.y - py, sp = Math.hypot(p.vx, p.vy) || 1, along = (rx * p.vx + ry * p.vy) / sp; if (along < 0 && along > -160) { const perp = (rx * p.vy - ry * p.vx) / sp; if (Math.abs(perp) < 40) { const sg = perp >= 0 ? 1 : -1; x += (-p.vy / sp) * sg * 3; y += (p.vx / sp) * sg * 3; } } }
  let best = null, bd = 1e9; for (const g of st.pickups) { const dd = Math.hypot(g.x - px, g.y - py); if (dd < bd) { bd = dd; best = g; } }
  const crowd = Math.hypot(x, y); if (best && bd < 260 && crowd < 0.9) { x += (best.x - px) / bd * (0.9 - crowd) * 0.8; y += (best.y - py) / bd * (0.9 - crowd) * 0.8; }
  { const mc = ringClear(st, px, py); if (mc < 60) { const f = Math.max(0.2, (mc - 8) / 52); x *= f; y *= f; } }   // near a wall the walls outrank the crowd
  { const r = st.ring, lu = r.lunge, lf = lu ? (st.t < lu.t0 ? 0.7 : Math.max(0, 0.7 - Math.sin(Math.PI * Math.min(1, (st.t - lu.t0) / lu.T)))) : 0; for (const k of r.act) { const cl = r.d[k] - (lu ? (lu.k === k ? lu.L * lf : lu.k2 === k ? lu.L2 * lf : 0) : 0) - ((px - r.cx) * r.nx[k] + (py - r.cy) * r.ny[k]); if (cl < 90) { const w = (90 - cl) / 90 * 2.8 + (cl < 40 ? (40 - cl) / 40 * 6 : 0); x -= r.nx[k] * w; y -= r.ny[k] * w; } } { const tgw = r.ghost ? r.ghost.w : r.tw < 1 ? r.wt : null; if (tgw) for (let k = 0; k < NP; k++) if (tgw[k] > 0.5) { const cl = r.R - ((px - r.cx) * r.nx[k] + (py - r.cy) * r.ny[k]); if (cl < 90) { const w = (90 - cl) / 90 * 2.8 + (cl < 40 ? (40 - cl) / 40 * 6 : 0); x -= r.nx[k] * w; y -= r.ny[k] * w; } } } const dx = r.cx - px, dy = r.cy - py, dd = Math.hypot(dx, dy) || 1; x += dx / dd * 0.35; y += dy / dd * 0.35; }
  const m = 60; if (px < m) x += (m - px) / m * 1.5; if (px > st.w - m) x -= (px - (st.w - m)) / m * 1.5; if (py < m) y += (m - py) / m * 1.5; if (py > st.h - m) y -= (py - (st.h - m)) / m * 1.5;
  if (!crowd && !best) { x += (st.w / 2 - px) / st.w * 0.6; y += (st.h / 2 - py) / st.h * 0.6; }
  return { x, y };
}
// ---------- the Closing Ring: walls that close in, morph and lunge ----------
// The arena is the inside of a polygon made of up to 60 half-planes on a 6-degree grid. A morph changes which planes are live (6, 5, 4 or 3 sides),
// a lunge drives one wall inward and back, the centre drifts, and the whole thing turns. Lunge targets read the hero's position, so the walls are a pure function of the seed, the clock and the hero's moves: same fight, same walls.
// Touching a wall ends the run (a Ward, if you chose one, forgives the first touch). Kills push the walls back; time and depth pull them in.
const RING = { R0: 175, minR: 22, hr: 9, settle: 6, close: 1.0, closeG: 0.03, push: 0.75, pushBoss: 8, shrinkG: 0.02, shrinkMin: 0.34, slowBelow: 50, aim0: 0.4, aimG: 0.03, aimMax: 0.9, twinFrom: 8, twinG: 0.05, twinMax: 0.55, shove: 30, shoveMax: 80, warnMin: 0.9, warnG: 0.015, tMin: 1.6, tG: 0.02, morphEvery: 16, morphMin: 9, morphG: 0.15, warn: 1.4, tween: 1.1, lungeEvery: 6, lungeMin: 3.2, lungeG: 0.1, lungeT: 2.4, lungeWarn: 1.2, lungeFrac: 0.5, lungeFracG: 0.03, lungeMax: 1.05, drift: 10, driftG: 0.8, driftMax: 38, ward: 45, grace: 1.5, lungeRoom: 23, bossR: 60, calmClose: 0.6, calmDrift: 0.5, calmTurn: 0.5 };
const NP = 60, BIG = 900, STEP_A = Math.PI * 2 / NP, SIDES = [6, 5, 4, 3];
/** The widest the ring may be at this wave: the arena shrinks as you go deeper. @param {Bt} st */
const ringMax = (st) => RING.R0 * Math.max(RING.shrinkMin, 1 - RING.shrinkG * (st.wave - 1));
/** @param {number} n @param {number} off @returns {Float64Array} */
function sidesW(n, off) { const w = new Float64Array(NP), g = NP / n; for (let j = 0; j < n; j++) w[(off + j * g) % NP] = 1; return w; }
/** @param {number} seed @param {any} opts */
function ringInit(seed, opts) {
  const rng = mulberry32((seed ^ 0x9e3779b9) >>> 0), w = sidesW(6, 0);
  return { rng, R: RING.R0, cx: W / 2, cy: H / 2, rot: 0, rotV: 0.1, n: 6, wf: w.slice(), wt: w.slice(), tw: 1, nextMorph: RING.morphEvery, ghost: /** @type {any} */ (null), lunge: /** @type {any} */ (null), nextLunge: 5, grace: 0, ward: opts && opts.ward ? 1 : 0, calm: opts && opts.calm ? 1 : 0, ph1: rng() * 6.283, ph2: rng() * 6.283,
    d: new Float64Array(NP), nx: new Float64Array(NP), ny: new Float64Array(NP), act: /** @type {number[]} */ ([]), mk: 0 };
}
/** Pick the next lunge. It aims at the wall the hero is nearest (more often as the waves rise), and from wave 8 it can pincer: a second wall opposite lunges with it. Both always leave a pocket to stand in. @param {Bt} st @param {number} t */
function newLunge(st, t) {
  const r = st.ring, w = st.wave, live = []; for (let k = 0; k < NP; k++) if (r.wt[k] > 0.5) live.push(k);
  let k = live[Math.floor(r.rng() * live.length)];
  if (r.rng() < Math.min(RING.aimMax, RING.aim0 + RING.aimG * w)) { let bc = 1e9; for (const j of live) { const c = r.R - ((st.px - r.cx) * r.nx[j] + (st.py - r.cy) * r.ny[j]); if (c < bc) { bc = c; k = j; } } }
  const L = Math.max(0, Math.min(r.R * Math.min(RING.lungeMax, RING.lungeFrac + RING.lungeFracG * w), r.R - RING.lungeRoom));
  const lu = { k, t0: t + Math.max(RING.warnMin, RING.lungeWarn - RING.warnG * w), T: Math.max(RING.tMin, RING.lungeT - RING.tG * w), L, k2: -1, L2: 0 };
  if (w >= RING.twinFrom && r.rng() < Math.min(RING.twinMax, RING.twinG * (w - RING.twinFrom + 1)) && live.length > 2) {
    let k2 = -1, bd = 1; for (const j of live) { if (j === k) continue; const d = r.nx[j] * r.nx[k] + r.ny[j] * r.ny[k]; if (d < bd) { bd = d; k2 = j; } }
    if (k2 >= 0) { let L2 = L; for (let i = 0; i < 6; i++) { if (pocket(st, k, L, k2, L2) >= RING.lungeRoom - 3) { lu.k2 = k2; lu.L2 = L2; break; } L2 *= 0.8; } }
  }
  return lu;
}
/** The roomiest spot's clearance if wall a lunges La and wall b lunges Lb (and the ring is as it is now). @param {Bt} st @param {number} a @param {number} La @param {number} b @param {number} Lb */
function pocket(st, a, La, b, Lb) { const r = st.ring; let best = -1e9; for (let y = TUNE.edge; y <= st.h - TUNE.edge; y += 12) for (let x = TUNE.edge; x <= st.w - TUNE.edge; x += 12) { let m = 1e9; for (const k of r.act) { const c = r.d[k] - (k === a ? La : k === b ? Lb : 0) - ((x - r.cx) * r.nx[k] + (y - r.cy) * r.ny[k]); if (c < m) m = c; } if (m > best) best = m; } return best; }
/** Advance the walls by dt: closing, morphs, lunges, drift, turn; then rebuild the plane distances. @param {Bt} st @param {number} dt */
function ringUpdate(st, dt) {
  const r = st.ring, w = st.wave, t = st.t;
  const slow = r.R < RING.slowBelow ? Math.max(0.25, (r.R - RING.minR) / (RING.slowBelow - RING.minR)) : 1;   // the last few pixels close slowly: never a wall that cannot be read
  r.R = Math.max(RING.minR, Math.min(1e9, r.R - (RING.close + RING.closeG * w) * slow * (r.calm ? RING.calmClose : 1) * dt));
  { const cap = ringMax(st); if (r.R > cap) r.R = Math.max(cap, r.R - RING.settle * dt); }   // a new wave lowers the ceiling gradually, never in one tick
  if (r.grace > 0) r.grace -= dt;
  if (!r.ghost && t >= r.nextMorph - RING.warn) {
    const pool = SIDES.filter((n) => n !== r.n), wt = pool.map((n) => n === 6 ? Math.max(0.3, 3 - w * 0.06) : n === 5 ? 2 : n === 4 ? 1 + w * 0.05 : 0.3 + w * 0.06), tot = wt.reduce((a, b) => a + b, 0);
    let roll = r.rng() * tot, n = pool[0]; for (let i = 0; i < pool.length; i++) { roll -= wt[i]; if (roll <= 0) { n = pool[i]; break; } }
    const off = Math.floor(r.rng() * (NP / n)); r.ghost = { n, off, w: sidesW(n, off) }; emit(st, 'morphWarn', { n, secs: RING.warn });
  }
  if (r.ghost && t >= r.nextMorph) {
    const s = r.tw * r.tw * (3 - 2 * r.tw), cur = new Float64Array(NP); for (let k = 0; k < NP; k++) cur[k] = r.wf[k] + (r.wt[k] - r.wf[k]) * s;
    r.wf = cur; r.wt = r.ghost.w; r.tw = 0; r.n = r.ghost.n; r.rotV = (0.08 + Math.min(0.14, w * 0.003)) * (r.rng() < 0.5 ? -1 : 1); r.ghost = null; r.nextMorph = t + Math.max(RING.morphMin, RING.morphEvery - RING.morphG * w); r.mk++; emit(st, 'morph', { n: r.n });
  }
  if (r.tw < 1) { r.tw = Math.min(1, r.tw + dt / RING.tween); if (r.tw >= 1) r.wf = r.wt; }
  const s = r.tw * r.tw * (3 - 2 * r.tw); let off = 0;
  if (!r.calm && !r.lunge && t >= r.nextLunge) { r.lunge = newLunge(st, t); emit(st, 'lungeWarn', { k: r.lunge.k, k2: r.lunge.k2, secs: r.lunge.t0 - t }); }
  const lu = r.lunge; let env = 0;
  if (lu) { lu.L = Math.max(0, Math.min(lu.L, r.R - RING.lungeRoom)); if (lu.k2 >= 0) lu.L2 = Math.max(0, Math.min(lu.L2, r.R - RING.lungeRoom));   // a lunge never leaves less room than a hero can stand in
    if (t >= lu.t0) { const tau = (t - lu.t0) / lu.T; if (tau >= 1) { r.lunge = null; r.nextLunge = t + Math.max(RING.lungeMin, RING.lungeEvery - RING.lungeG * w); } else env = Math.sin(Math.PI * tau); } }
  // the centre never wanders further than a small ring can follow
  const ax = Math.min(RING.driftMax, RING.drift + RING.driftG * w, r.R * 0.4) * (r.calm ? RING.calmDrift : 1); r.cx = W / 2 + ax * Math.sin(0.23 * t + r.ph1); r.cy = H / 2 + ax * 0.6 * Math.sin(0.31 * t + r.ph2); r.rot += r.rotV * (r.calm ? RING.calmTurn : 1) * dt;
  r.act.length = 0;
  for (let k = 0; k < NP; k++) { const a = r.rot + k * STEP_A, wk = r.wf[k] + (r.wt[k] - r.wf[k]) * s; r.nx[k] = Math.cos(a); r.ny[k] = Math.sin(a); r.d[k] = BIG + (r.R - BIG) * wk - (r.lunge ? (r.lunge.k === k ? r.lunge.L * env : r.lunge.k2 === k ? r.lunge.L2 * env : 0) : 0); if (r.d[k] < 600) r.act.push(k); }
}
/** How far inside the nearest live wall a point is (negative: outside). @param {Bt} st @param {number} x @param {number} y */
function ringClear(st, x, y) { const r = st.ring; let m = 1e9; for (const k of r.act) { const c = r.d[k] - ((x - r.cx) * r.nx[k] + (y - r.cy) * r.ny[k]); if (c < m) m = c; } return m; }
/** The safest spot in the arena right now, by a coarse search. Pure. @param {Bt} st */
function ringBest(st) { let bx = st.px, by = st.py, bc = -1e9; for (let y = TUNE.edge; y <= st.h - TUNE.edge; y += 12) for (let x = TUNE.edge; x <= st.w - TUNE.edge; x += 12) { const c = ringClear(st, x, y); if (c > bc) { bc = c; bx = x; by = y; } } return { x: bx, y: by, clear: bc }; }
/** Ends the run if the hero touches a wall (a Ward forgives the first touch). Returns true when the run ended. @param {Bt} st */
function ringTouch(st) {
  const r = st.ring; if (ringClear(st, st.px, st.py) >= RING.hr || r.grace > 0) return false;
  if (r.ward > 0) { r.ward--; r.grace = RING.grace; r.R = Math.min(ringMax(st), r.R + RING.ward); ringUpdate(st, 0); const b = ringBest(st); st.px = b.x; st.py = b.y; emit(st, 'ward', {}); return false; }
  st.hp = 0; st.over = true; st.wallHit = true; st.enemies.length = 0; st.proj.length = 0; st.grounds.length = 0; st.bossAlive = false; emit(st, 'over', { wave: st.wave, wall: true }); return true;
}
/** @param {number[][]} pts @param {number} nx @param {number} ny @param {number} d @param {number} cx @param {number} cy */
function clipPoly(pts, nx, ny, d, cx, cy) { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], fa = (a[0] - cx) * nx + (a[1] - cy) * ny - d, fb = (b[0] - cx) * nx + (b[1] - cy) * ny - d; if (fa <= 0) out.push(a); if ((fa <= 0) !== (fb <= 0)) { const q = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); } } return out; }
/** The wall polygon (or the ghost of the next shape) as points, for drawing. @param {Bt} st @param {boolean} [ghost] */
function ringPoly(st, ghost) {
  const r = st.ring; let pts = [[r.cx - 2000, r.cy - 2000], [r.cx + 2000, r.cy - 2000], [r.cx + 2000, r.cy + 2000], [r.cx - 2000, r.cy + 2000]];
  if (ghost && !r.ghost) return [];
  const planes = ghost ? r.ghost.w : null; for (let k = 0; k < NP; k++) { if (ghost ? planes[k] < 0.5 : !r.act.includes(k)) continue; pts = clipPoly(pts, r.nx[k], r.ny[k], ghost ? r.R : r.d[k], r.cx, r.cy); if (!pts.length) break; }
  return pts;
}
/** A point on the wall in a direction from the centre, for spawning foes out of the walls. @param {Bt} st @param {number} ang */
function ringEdge(st, ang) { const r = st.ring, ux = Math.cos(ang), uy = Math.sin(ang); let best = 1e9; for (const k of r.act) { const c = ux * r.nx[k] + uy * r.ny[k]; if (c > 1e-6) { const dd = r.d[k] / c; if (dd < best) best = dd; } } return best; }

// ---------- the step ----------
/** One fixed step of dt seconds. Does nothing once the run is over, and waits while a level-up is unanswered (unless Iri is choosing). @param {Bt} st @param {number} [dt] */
function step(st, dt) {
  dt = dt || TICK; if (st.over) return;
  if (st.pending.length) { if (st.auto) autoPick(st); else return; }
  st.t += dt; st.waveT += dt;
  if (st.surge) { st.surge.t -= dt; if (st.surge.t <= 0) { const id = st.surge.id; st.surge = null; st.d = derived(st); emit(st, 'surgeEnd', { id }); } }
  const enrage = 1 + Math.max(0, st.waveT - TUNE.enrageAt) / TUNE.enrageRamp, d = st.d;
  if (st.kite && !(st.mx || st.my)) { const kv = kiteVec(st); st.mx = kv.x; st.my = kv.y; st.kiteOn = true; } else st.kiteOn = false;
  { const ml = Math.hypot(st.mx, st.my); if (ml > 0) { const f = Math.min(1, ml) / ml * TUNE.moveSpeed * (st.kiteOn ? TUNE.assistSpeed : 1) * dt; st.px = Math.max(TUNE.edge, Math.min(st.w - TUNE.edge, st.px + st.mx * f)); st.py = Math.max(TUNE.edge, Math.min(st.h - TUNE.edge, st.py + st.my * f)); st.moved += Math.min(1, ml) * TUNE.moveSpeed * dt; } if (st.kiteOn) { st.mx = 0; st.my = 0; } }
  ringUpdate(st, dt); if (ringTouch(st)) return;
  const cx = st.px, cy = st.py;
  const wantMax = 100 + d.hpBonus; if (wantMax > st.hpMax) { st.hp += wantMax - st.hpMax; st.hpMax = wantMax; } else if (wantMax < st.hpMax) { st.hpMax = wantMax; st.hp = Math.min(st.hp, wantMax); }
  st.hp = Math.min(st.hpMax, st.hp + d.regen * dt);
  st.spawnT -= dt; const boss = st.wave % 10 === 0;
  if (st.spawnT <= 0 && st.enemies.length < ENEMY_CAP) { if (boss && !st.bossAlive && !st.bossSpawned) { if (st.ring.R < RING.bossR) { st.ring.R = Math.min(ringMax(st), RING.bossR); emit(st, 'wallsPart', {}); }  spawn(st, 'boss'); st.bossSpawned = true; emit(st, 'boss', { wave: st.wave }); } spawn(st, pickType(st, st.wave)); st.spawnT = spawnEvery(st.wave) * (st.bossAlive ? TUNE.bossCalm : 1); }
  if (st.waveKills >= waveQuota(st.wave) && (boss ? !st.bossAlive && st.bossSpawned : true)) { st.wave++; st.waveKills = 0; st.waveT = 0; st.bossSpawned = false; emit(st, 'wave', { wave: st.wave });
    if (st.wave > TUNE.end) { st.wave = TUNE.end; st.won = true; st.over = true; st.enemies.length = 0; st.proj.length = 0; st.grounds.length = 0; emit(st, 'won', { wave: st.wave }); return; } }
  let shx = 0, shy = 0;   // a crowd shoves the hero: foes against you and a wall behind you is how a run ends
  for (const e of [...st.enemies]) {
    const slowF = e.slowT > 0 ? 1 - e.slowAmt : 1; if (e.slowT > 0) e.slowT -= dt; if (e.hitT > 0) e.hitT -= dt;
    const dx = cx - e.x, dy = cy - e.y, dist = Math.hypot(dx, dy) || 1, t = ENEMIES[e.type], stop = t.ranged ? t.ranged.range * 0.8 : 0;
    if (dist > stop) { e.x += dx / dist * e.speed * slowF * dt; e.y += dy / dist * e.speed * slowF * dt; }
    { const rg = st.ring; for (const k of rg.act) { const pr = (e.x - rg.cx) * rg.nx[k] + (e.y - rg.cy) * rg.ny[k], lim = rg.d[k] - e.r * 0.6; if (pr > lim) { e.x -= rg.nx[k] * (pr - lim); e.y -= rg.ny[k] * (pr - lim); } } }
    if (dist < e.r + 12) { st.hp -= Math.max(1, e.dmg * enrage - d.armor) * dt * TUNE.contact; shx += dx / dist; shy += dy / dist; }
    if (t.ranged) { e.rangedCd -= dt; if (e.rangedCd <= 0 && dist < t.ranged.range) { e.rangedCd = t.ranged.cd; pushProj(st, { kind: 'hostile', x: e.x, y: e.y, vx: dx / dist * t.ranged.speed, vy: dy / dist * t.ranged.speed, dmg: e.dmg * 0.8, r: 5, life: 3, color: '#c7f26b' }); } }
    if (e.type === 'boss') { e.slamT -= dt; if (e.warn > 0) { e.warn -= dt; if (e.warn <= 0) { e.warn = 0; if (dist < TUNE.slamR) st.hp -= Math.max(1, e.dmg * TUNE.bossSlam * enrage - d.armor); emit(st, 'slam', { x: e.x, y: e.y, hit: dist < TUNE.slamR }); } } else if (e.slamT <= 0 && dist < TUNE.slamR + 40) { e.slamT = t.slamCd; e.warn = TUNE.slamWarn; emit(st, 'slamwarn', { x: e.x, y: e.y, r: TUNE.slamR, t: TUNE.slamWarn }); } }
  }
  { const sl = Math.hypot(shx, shy); if (sl > 0) { const f = Math.min(RING.shoveMax, RING.shove * sl) * dt / sl; st.px = Math.max(TUNE.edge, Math.min(st.w - TUNE.edge, st.px + shx * f)); st.py = Math.max(TUNE.edge, Math.min(st.h - TUNE.edge, st.py + shy * f)); } }
  if (st.hp <= 0) { st.over = true; st.enemies.length = 0; st.proj.length = 0; st.grounds.length = 0; st.bossAlive = false; emit(st, 'over', { wave: st.wave }); return; }
  for (const [sid, sp] of Object.entries(st.spells)) {
    const b = SPELLS[sid];
    if (b.kind === 'orbit') { const k = spellStats(st, sid); sp.phase += k.speed * dt; sp.orbit = k; continue; }
    if (b.kind === 'aura') { sp.cdT -= dt; if (sp.cdT <= 0) { const k = spellStats(st, sid); sp.cdT = b.cd * d.cdMult; let heal = 0; for (const e of [...st.enemies]) if (Math.hypot(e.x - cx, e.y - cy) <= k.auraR + e.r) { hurt(st, e, k.dmg, k.b.color); heal += k.dmg * b.lifesteal; } if (heal > 0) st.hp = Math.min(st.hpMax, st.hp + heal); } continue; }
    sp.cdT -= dt; if (sp.cdT <= 0) { const fired = fire(st, sid, cx, cy); sp.cdT = fired ? spellStats(st, sid).cd : 0.2; }
  }
  for (const sp of Object.values(st.spells)) {
    const k = sp.orbit; if (!k) continue;
    for (let i = 0; i < k.count; i++) { const a = sp.phase + i / k.count * Math.PI * 2, ox = cx + Math.cos(a) * k.orbitR, oy = cy + Math.sin(a) * k.orbitR; for (const e of [...st.enemies]) if (Math.hypot(e.x - ox, e.y - oy) < e.r + k.radius && st.t - e.orbT > 0.4) { e.orbT = st.t; hurt(st, e, k.dmg, k.evo ? k.evo.color : k.b.color); } }
  }
  for (const p of [...st.proj]) {
    p.life -= dt;
    if (p.kind === 'nova') { p.r += p.speed * dt; for (const e of [...st.enemies]) if (!p.hit.has(e.id) && Math.abs(Math.hypot(e.x - p.x, e.y - p.y) - p.r) < e.r + 8) { p.hit.add(e.id); if (p.slow) { e.slowT = p.slowDur; e.slowAmt = p.slow; } hurt(st, e, p.dmg, p.color); } }
    else if (p.kind === 'hostile') { p.x += p.vx * dt; p.y += p.vy * dt; if (Math.hypot(p.x - cx, p.y - cy) < 12 + p.r) { st.hp -= Math.max(1, p.dmg * enrage - d.armor); p.life = 0; } }
    else {
      if (p.kind === 'homing') { const tg = nearest(st, p.x, p.y, p.hit); if (tg) { const want = Math.atan2(tg.y - p.y, tg.x - p.x), cur = Math.atan2(p.vy, p.vx); let df = want - cur; while (df > Math.PI) df -= Math.PI * 2; while (df < -Math.PI) df += Math.PI * 2; const na = cur + Math.max(-p.turn * dt, Math.min(p.turn * dt, df)); p.vx = Math.cos(na) * p.speed; p.vy = Math.sin(na) * p.speed; } }
      if (p.kind === 'boomerang') { p.phase += dt; if (p.phase > 1.0) { const dx = p.homeX - p.x, dy = p.homeY - p.y, dd = Math.hypot(dx, dy) || 1, sp2 = Math.hypot(p.vx, p.vy); p.vx = dx / dd * sp2; p.vy = dy / dd * sp2; if (dd < 14) p.life = 0; } p.rehit -= dt; if (p.rehit <= 0) { p.hit.clear(); p.rehit = 0.5; } }
      p.x += p.vx * dt; p.y += p.vy * dt;
      for (const e of [...st.enemies]) if (!p.hit.has(e.id) && Math.hypot(e.x - p.x, e.y - p.y) < e.r + p.r) { p.hit.add(e.id); hurt(st, e, p.dmg, p.color); if (p.pierce < 90) { if (p.pierce <= 0) { p.life = 0; break; } p.pierce--; } if (p.kind === 'homing') { p.life = 0; break; } }
    }
    if (p.life <= 0 || p.x < -60 || p.x > st.w + 60 || p.y < -60 || p.y > st.h + 60) { const i = st.proj.indexOf(p); if (i > -1) st.proj.splice(i, 1); }
  }
  for (const g of [...st.grounds]) { g.life -= dt; g.tickT -= dt; if (g.tickT <= 0) { g.tickT = g.tick; for (const e of [...st.enemies]) if (Math.hypot(e.x - g.x, e.y - g.y) < g.r + e.r) hurt(st, e, g.dmg, g.color); } if (g.life <= 0) st.grounds.splice(st.grounds.indexOf(g), 1); }
  for (const pk of [...st.pickups]) {
    pk.t += dt; const dx = cx - pk.x, dy = cy - pk.y, dist = Math.hypot(dx, dy) || 1, pull = pk.t < 0.35 ? 0 : Math.min(560, 90 + d.magnet * 2 + pk.t * 140);
    pk.x += dx / dist * pull * dt; pk.y += dy / dist * pull * dt;
    if (dist < 14 || pk.t > 25) { st.pickups.splice(st.pickups.indexOf(pk), 1); if (dist < 14) grantXp(st, pk.xp); }
  }
}
/** What the screen and a screen reader need, as plain values. @param {Bt} st */
function view(st) {
  return {
    ring: { cx: st.ring.cx, cy: st.ring.cy, R: st.ring.R, max: ringMax(st), n: st.ring.n, ward: st.ring.ward, grace: st.ring.grace, warn: st.ring.ghost ? Math.max(0, st.ring.nextMorph - st.t) : 0, ghostN: st.ring.ghost ? st.ring.ghost.n : 0, lunge: st.ring.lunge ? { k: st.ring.lunge.k, k2: st.ring.lunge.k2, live: st.t >= st.ring.lunge.t0, warn: Math.max(0, st.ring.lunge.t0 - st.t) } : null },
    px: st.px, py: st.py, kite: !!st.kite, wave: st.wave, level: st.level, hp: Math.max(0, st.hp), hpMax: st.hpMax, xpPct: Math.min(100, 100 * st.xp / xpForLevel(st.level)), burst: st.burst, over: st.over, won: st.won, t: st.t, quota: waveQuota(st.wave), kills: st.waveKills, boss: st.bossAlive,
    offers: st.pending.length ? st.pending[0] : null, waiting: st.pending.length, stats: { ...st.stats },
    spells: Object.entries(st.spells).map(([id, s]) => ({ id, name: s.evolved ? EVOLUTIONS[id].name : SPELLS[id].name, ab: SPELLS[id].ab, color: s.evolved ? EVOLUTIONS[id].color : SPELLS[id].color, level: s.level, evolved: !!s.evolved })),
    passives: Object.entries(st.passives).map(([id, s]) => ({ id, name: PASSIVES[id].name, ab: PASSIVES[id].ab, color: PASSIVES[id].color, level: s.level })),
  };
}

// ---------- the record, and what a wave pays ----------
/** The lifetime record kept in the save. */
const blank = () => ({ best: 0, paid: 0, runs: 0, wins: 0, kills: 0, bosses: 0, bursts: 0, evos: 0, levels: 0, secs: 0 });
const CAPS = /** @type {Record<string, number>} */ ({ best: 50, paid: 50, runs: 1e9, wins: 1e9, kills: 1e12, bosses: 1e9, bursts: 1e9, evos: 1e9, levels: 1e9, secs: 1e10 });
/** Re-type the record from an untrusted save: whole numbers, in range, and paid never ahead of best. @param {any} raw */
function clean(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, o = /** @type {Record<string, number>} */ (blank());
  for (const k of Object.keys(o)) { const n = Math.floor(Number(r[k])); o[k] = Number.isFinite(n) ? Math.max(0, Math.min(CAPS[k], n)) : 0; }
  o.best = Math.min(o.best, TUNE.end); o.paid = Math.min(o.paid, o.best, TUNE.end); return o;
}
/** Level XP for clearing wave w for the first time. @param {number} w */
function waveXp(w) { w = Math.floor(w); if (!(w >= 1) || w > TUNE.end) return 0; const b = P.battle; return Math.round(b.xpWave + b.xpPer * w) + (w % 10 === 0 ? b.xpBoss : 0); }
/** What each faculty lends the Battle, in words and numbers, for the card and the tour. @param {any} hero */
function heroLines(hero) {
  const pc = (/** @type {number} */ x) => Math.round(100 * x) + '%';
  return [
    { f: 'LEXICON', text: pc(hero.dmg - 1) + ' more spell damage' }, { f: 'CALCULUS', text: pc(hero.crit) + ' chance of a double hit' }, { f: 'OPTICS', text: pc(hero.area - 1) + ' wider spells' },
    { f: 'PERCEPTION', text: Math.round(hero.armor) + ' armor' }, { f: 'CYBERNETICS', text: pc(1 - hero.cd) + ' faster casting' }, { f: 'CHRONOS', text: '+' + Math.round(hero.hp) + ' health, ' + hero.regen.toFixed(1) + ' per second back' },
  ];
}
module.exports = { blank, clean, waveXp, heroLines, TUNE, W, H, TICK, SPELLS, PASSIVES, EVOLUTIONS, ENEMIES, MAX_SPELL, MAX_PASSIVE, waveMix, waveQuota, enemyScale, xpForLevel, heroOf, create, derived, spellStats, surge, SURGE_RANKS, step, drain, burst, RING, ringClear, ringBest, ringPoly, ringMax, choose, autoPick, pool, evoReady, view, mulberry32 };

};
/*<<< battle.js*/
/*>>> replay.js*/
__defs["replay"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Replay: a fight is a pure function of its seed, the hero, the options and what the player did, so recording those is enough to play it again tick for tick.
// What is recorded: per fixed tick the four inputs the step reads (move vector, kite, auto), and the three things a player does between ticks (pick an upgrade, Surgeburst, a Rite surge).
// Memory only, never saved: nothing here touches the save or any storage key. No DOM, no clock, no Math.random.
const BT = /** @type {any} */ (require)('./battle');
/** Ticks kept: 60,000 is 33 minutes of fight. Past it the record is cut and a replay is not offered (the fight itself goes on). */
const CAP = 60000;
/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v === undefined ? null : v));
/** Begin a record for a fight just created. @param {number} seed @param {any} hero @param {any} opts */
function start(seed, hero, opts) { return { v: 1, seed: seed >>> 0, hero: clone(hero), opts: clone(opts || {}), n: 0, runs: /** @type {any[]} */ ([]), ev: /** @type {any[]} */ ([]), cut: false }; }
/** Call immediately before every BT.step on a live fight: stores what the step is about to read. @param {any} rec @param {any} st */
function tick(rec, st) {
  if (!rec || rec.cut || st.over) return;
  if (rec.n >= CAP) { rec.cut = true; return; }
  const mx = st.mx, my = st.my, k = st.kite ? 1 : 0, a = st.auto ? 1 : 0, last = rec.runs[rec.runs.length - 1];
  if (last && last[0] === mx && last[1] === my && last[2] === k && last[3] === a) last[4]++; else rec.runs.push([mx, my, k, a, 1]);
  rec.n++;
}
/** @param {any} rec @param {any[]} e */
function note(rec, e) { if (rec && !rec.cut) rec.ev.push(e); }
/** The player took upgrade i (call only when BT.choose returned true). @param {any} rec @param {number} i */
function pick(rec, i) { note(rec, [rec.n, 'p', i]); }
/** Surgeburst fired (call only when BT.burst returned true). @param {any} rec @param {number} [x] @param {number} [y] */
function burst(rec, x, y) { note(rec, [rec.n, 'b', x === undefined ? null : x, y === undefined ? null : y]); }
/** A Rite surge landed. @param {any} rec @param {string} pid @param {number} secs */
function surge(rec, pid, secs) { note(rec, [rec.n, 's', pid, secs]); }
/** A player that steps a replayed fight one tick at a time. `st` is the live state; `n` ticks done; `done` when the record is used up. @param {any} rec */
function player(rec) {
  if (!rec || rec.cut || !rec.runs.length) return null;
  const st = BT.create(rec.seed, clone(rec.hero), clone(rec.opts)), ins = /** @type {any[]} */ ([]);
  for (const r of rec.runs) for (let i = 0; i < r[4]; i++) ins.push(r);
  let ei = 0;
  const p = {
    st, n: 0, total: ins.length, get done() { return p.n >= ins.length || st.over; },
    /** One tick: the between-tick actions due now, then the step. Returns false when there is nothing left to play. */
    step() {
      if (p.n >= ins.length) return false;
      while (ei < rec.ev.length && rec.ev[ei][0] <= p.n) { const e = rec.ev[ei++]; if (e[1] === 'p') BT.choose(st, e[2]); else if (e[1] === 'b') BT.burst(st, e[2] === null ? undefined : e[2], e[3] === null ? undefined : e[3]); else if (e[1] === 's') { BT.surge(st, e[2], e[3]); st.riteWave = st.wave; } }
      const r = ins[p.n]; st.mx = r[0]; st.my = r[1]; st.kite = !!r[2]; st.auto = !!r[3];
      BT.step(st, BT.TICK); p.n++; return true;
    },
  };
  return p;
}
/** Play a record to its end (or to tick `to`) with no drawing. Returns the final state, or null when the record was cut. @param {any} rec @param {number} [to] */
function run(rec, to) { const p = player(rec); if (!p) return null; const lim = to === undefined ? p.total : Math.min(to, p.total); while (p.n < lim && !p.st.over && p.step()); return p.st; }
/** A short fingerprint of a fight's whole state, for comparing a live run with its replay. Not a security hash. @param {any} st */
function fingerprint(st) {
  const s = JSON.stringify(st, (k, v) => (typeof v === 'function' || k === 'events' || k === 'banked' ? undefined : v));
  let a = 0x811c9dc5, b = 0x01000193 ^ s.length;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b + c + (i & 255), 2246822519) >>> 0; b ^= b >>> 13; }
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
const COMPASS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
/** Which wall ended a run that a wall ended, and what it was doing. Null when a wall did not. `side` is the wall's index; `dir` is where it stands; `act` is lunging, shifting or closing. @param {any} st */
function killer(st) {
  if (!st || !st.wallHit || !st.ring) return null;
  const r = st.ring; let m = 1e9, k = -1;
  for (const j of r.act) { const c = r.d[j] - ((st.px - r.cx) * r.nx[j] + (st.py - r.cy) * r.ny[j]); if (c < m) { m = c; k = j; } }
  if (k < 0) return null;
  const ang = Math.atan2(r.ny[k], r.nx[k]), dir = COMPASS[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8], lu = r.lunge;
  const act = lu && st.t >= lu.t0 && (lu.k === k || lu.k2 === k) ? 'lunging' : r.tw < 1 ? 'shifting' : 'closing';
  return { side: k, dir, act, pincer: !!(lu && lu.k2 >= 0 && act === 'lunging') };
}
module.exports = { CAP, start, tick, pick, burst, surge, player, run, fingerprint, killer };

};
/*<<< replay.js*/
/*>>> flame.js*/
__defs["flame"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Iri: a procedural, iridescent, sentient flame. Nothing here is drawn from a file.
// Two halves: a PURE model (what the save says Iri looks like, and how Iri reacts to events) that node can test,
// and a renderer that takes any 2d context, so a counting stub can test it too. No network, no LLM: reactions are a trigger table.
const C = /** @type {any} */ (require)('./core'), T = /** @type {any} */ (require)('./trials');
const F = C.FACULTIES;
/** One hue per faculty, matching the faculty colours already in the page. */
/** @type {Record<string, number>} */
const HUE = { LEXICON: 45, CALCULUS: 212, OPTICS: 350, PERCEPTION: 148, CYBERNETICS: 268, CHRONOS: 24 };
/** @type {Record<string, string>} */
const FNAME = { LEXICON: 'Lexicon', CALCULUS: 'Calculus', OPTICS: 'Optics', PERCEPTION: 'Perception', CYBERNETICS: 'Cybernetics', CHRONOS: 'Chronos' };
/** Growth stages by the highest Radiance ever reached, so Ascension (which resets levels) never shrinks Iri. */
/** @type {[string, number][]} */
const STAGES = [['Spark', 0], ['Flicker', 8], ['Flame', 24], ['Blaze', 45], ['Radiant', 70], ['Iridescent', 100]];
const clamp = (/** @type {number} */ x, /** @type {number} */ a, /** @type {number} */ b) => (x < a ? a : x > b ? b : x);
const lerp = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ k) => a + (b - a) * k;
/** Shortest-way hue blend. */
const hueMix = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ k) => { let d = ((b - a + 540) % 360) - 180; return (a + d * k + 360) % 360; };

/** What the save says Iri is. @param {any} s the run state @param {any} m the meta state @param {number} H best spell Harmony */
function modelOf(s, m, H) {
  const R = T.radiance(s, H, (m && m.ascensions) | 0), peak = Math.max((m && m.peakR) || 0, R);
  let stage = 0; for (let i = 0; i < STAGES.length; i++) if (peak >= STAGES[i][1]) stage = i;
  const size = 0.3 + 0.7 * Math.pow(Math.min(1, peak / 110), 0.7);
  const slots = F.filter((/** @type {string} */ f) => s.level[f] >= 1).map((/** @type {string} */ f) => ({ f, w: T.weight(s.level[f]), echo: false }));
  if (!slots.length) slots.push({ f: /** @type {any} */ (null), w: 0.1, echo: false });
  const n = Math.min(9, Math.max(slots.length, 2 + stage)), tongues = [];
  for (let k = 0; k < n; k++) { const b = slots[k % slots.length]; tongues.push(k < slots.length ? b : { f: b.f, w: b.w * 0.6, echo: true }); }
  const coherence = clamp((H - 1) / 1.55, 0, 1);
  const strong = slots.reduce((/** @type {any} */ a, /** @type {any} */ x) => (a && a.w >= x.w ? a : x), null);
  return { peak, R, stage, stageName: STAGES[stage][0], size, tongues, coherence, rings: Math.min(3, (m && m.ascensions) | 0), strong: strong && strong.f };
}
/** Words for a screen reader and for anyone who cannot tell the hues apart. @param {any} md @param {string} expr */
function describe(md, expr) {
  const tune = md.coherence >= 0.85 ? 'fully in tune' : md.coherence >= 0.5 ? 'mostly in tune' : md.coherence > 0.05 ? 'a little in tune' : 'not yet in tune';
  return 'Iri, a living flame. Stage ' + (md.stage + 1) + ' of ' + STAGES.length + ': ' + md.stageName + '. ' + md.tongues.filter((/** @type {any} */ t) => !t.echo && t.f).length + ' of 6 colours lit, ' + tune + ' (' + Math.round(md.coherence * 100) + '%).' + (md.strong ? ' Tallest tongue: ' + FNAME[md.strong] + '.' : '') + (md.rings ? ' ' + md.rings + (md.rings === 1 ? ' ring' : ' rings') + ' from Ascension.' : '') + ' Feeling ' + expr + '.';
}

// ---------- expressions ----------
// eye openness, pupil size, brow lift, brow tilt (+ = worried), mouth curve (+ = smile), mouth open, lean, flame height, glow, flicker, happy-arc eyes
const KEYS = ['eye', 'pupil', 'brow', 'tilt', 'curve', 'open', 'lean', 'rise', 'glow', 'flick', 'happy'];
/** @type {Record<string, number[]>} */
const EXPR = {
  dormant:   [0.00, 0.5, 0.0, 0.0, 0.10, 0.0, 0.00, 0.55, 0.45, 0.3, 0],
  drowsy:    [0.30, 0.5, -0.2, 0.2, 0.05, 0.0, 0.00, 0.75, 0.60, 0.5, 0],
  content:   [0.85, 0.6, 0.1, 0.0, 0.50, 0.0, 0.00, 1.00, 1.00, 1.0, 0],
  curious:   [1.00, 0.75, 0.5, -0.3, 0.10, 0.1, 0.25, 1.05, 1.05, 1.0, 0],
  delighted: [0.60, 0.6, 0.4, 0.0, 0.90, 0.5, 0.00, 1.20, 1.30, 1.3, 1],
  focused:   [0.70, 0.5, -0.3, -0.5, -0.05, 0.0, 0.00, 0.95, 1.00, 0.6, 0],
  startled:  [1.00, 0.35, 0.9, 0.6, 0.00, 0.7, -0.30, 1.25, 1.40, 1.6, 0],
  proud:     [0.75, 0.6, 0.3, 0.0, 0.70, 0.0, 0.00, 1.15, 1.25, 0.8, 0],
  awed:      [1.00, 0.9, 0.8, 0.5, 0.05, 0.4, 0.00, 1.30, 1.60, 0.7, 0],
};
const EXPR_NAMES = Object.keys(EXPR);
/** The trigger table: event -> expression, seconds held, priority, flash/pulse. Authored, deterministic, no network. */
const TRIG = {
  meet: { x: 'curious', d: 6, p: 3 }, solve: { x: 'content', d: 2.2, p: 1 }, solve2: { x: 'delighted', d: 2.8, p: 2 }, solve3: { x: 'proud', d: 3.6, p: 2 },
  miss: { x: 'startled', d: 1, p: 2 }, gilded: { x: 'delighted', d: 4, p: 3, flash: 1 }, level: { x: 'proud', d: 3.5, p: 3, pulse: true }, tier: { x: 'awed', d: 4.5, p: 4, flash: 1 },
  ascend: { x: 'awed', d: 9, p: 5, flash: 1 }, welcome: { x: 'delighted', d: 4, p: 3 },
  battleBoss: { x: 'startled', d: 2, p: 2 }, riteWin: { x: 'delighted', d: 2.5, p: 2 }, chapter: { x: 'awed', d: 3, p: 2 }, battleUp: { x: 'delighted', d: 1.5, p: 1 }, battleEvo: { x: 'awed', d: 4, p: 3, flash: 1 }, battleBest: { x: 'proud', d: 3.5, p: 3 }, battleWin: { x: 'proud', d: 6, p: 4, flash: 1 }, battleLose: { x: 'drowsy', d: 3, p: 2 },
};
const DROWSY_S = 300, DORMANT_S = 1500, STEP = 1 / 30, BLINK_CLOSE = 0.1, BLINK_OPEN = 0.2;
const rng = (/** @type {number} */ seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** A fresh reaction state. @param {number} [seed] */
function newMood(seed) {
  return { name: 'content', hold: 0, prio: 0, idle: 0, focus: false, flash: 0, pulseF: /** @type {any} */ (null), pulse: 0, p: EXPR.content.slice(), blinkT: 0, nextBlink: 3, blinkPh: 0, r: rng(seed || 1), t: 0 };
}
/** Feed an event. Higher priority interrupts a held expression; equal or higher replaces. @param {any} st @param {string} ev @param {any} [arg] faculty for 'level' */
function react(st, ev, arg) {
  const tr = /** @type {any} */ (TRIG)[ev]; if (!tr) return false;
  st.idle = 0;
  if (st.hold > 0 && tr.p < st.prio) return false;
  st.name = tr.x; st.hold = tr.d; st.prio = tr.p;
  if (tr.flash) st.flash = 1;
  if (tr.pulse && arg) { st.pulseF = arg; st.pulse = 1; }
  return true;
}
/** The expression Iri settles into when nothing is happening. @param {any} st */
function baseline(st) { return st.focus ? 'focused' : st.idle > DORMANT_S ? 'dormant' : st.idle > DROWSY_S ? 'drowsy' : 'content'; }
/** The expression Iri is showing now. @param {any} st */
function current(st) { return st.hold > 0 ? st.name : baseline(st); }
/** Advance the reaction state by dt seconds. With reduced motion the pose snaps and nothing blinks. @param {any} st @param {number} dt @param {boolean} [rm] */
function stepMood(st, dt, rm) {
  st.t += dt; st.idle += dt; if (st.hold > 0) { st.hold -= dt; if (st.hold <= 0) { st.hold = 0; st.prio = 0; } }
  st.flash = Math.max(0, st.flash - dt * 0.6); st.pulse = Math.max(0, st.pulse - dt * 0.7);
  const tgt = EXPR[current(st)], k = rm ? 1 : 1 - Math.exp(-dt * 7);
  for (let i = 0; i < KEYS.length; i++) st.p[i] = lerp(st.p[i], tgt[i], k);
  if (rm) { st.blinkPh = 0; return; }
  // Blink: fast close, slower open, 3 to 7 seconds apart (a natural blink is asymmetric).
  if (st.blinkT > 0) { st.blinkT += dt; if (st.blinkT > BLINK_CLOSE + BLINK_OPEN) { st.blinkT = 0; st.nextBlink = 3 + 4 * st.r(); } }
  else { st.nextBlink -= dt; if (st.nextBlink <= 0) st.blinkT = 1e-6; }
  st.blinkPh = st.blinkT <= 0 ? 0 : st.blinkT < BLINK_CLOSE ? st.blinkT / BLINK_CLOSE : 1 - (st.blinkT - BLINK_CLOSE) / BLINK_OPEN;
}

// ---------- renderer ----------
const W = 160, H = 200, CX = 80, CY = 140, SEG = 7;
/** Build an instance. mk(w,h) makes an offscreen canvas (document.createElement in a page, a stub in a test). @param {{ mk: (w: number, h: number) => any, seed?: number, rm?: boolean }} o */
function create(o) {
  const sprites = /** @type {Record<string, any>} */ ({});
  /** A soft additive disc in one hue bucket, baked once. @param {number} hue */
  function sprite(hue) {
    const b = Math.round(hue / 10) % 36, key = 'h' + b; if (sprites[key]) return sprites[key];
    const c = o.mk(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'hsla(' + b * 10 + ',100%,78%,0.95)'); g.addColorStop(0.35, 'hsla(' + b * 10 + ',100%,58%,0.55)'); g.addColorStop(1, 'hsla(' + b * 10 + ',100%,45%,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (sprites[key] = c);
  }
  function core() {
    if (sprites.core) return sprites.core;
    const c = o.mk(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,252,235,1)'); g.addColorStop(0.55, 'rgba(255,228,160,0.9)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (sprites.core = c);
  }
  const st = newMood(o.seed), rm = { v: !!o.rm };
  /** @type {any} */ let md = null; let chains = /** @type {any[]} */ ([]); let acc = 0, dirty = true;
  function rest(/** @type {any} */ ch, /** @type {number} */ i) { return { x: ch.ax + ch.dx * ch.L * i, y: ch.ay + ch.dy * ch.L * i }; }
  function build() {
    chains = []; const n = md.tongues.length, r = 14 + 20 * md.size;
    for (let k = 0; k < n; k++) {
      const a = lerp(-2.7, -0.44, (k + 0.5) / n), ax = CX + Math.cos(a) * r * 0.75, ay = CY + Math.sin(a) * r * 0.75, tg = md.tongues[k];
      const len = (20 + 62 * md.size) * (0.55 + 0.45 * tg.w), dx = Math.cos(a) * 0.45, dy = -1, nn = Math.hypot(dx, dy);
      const ch = { ax, ay, dx: dx / nn, dy: dy / nn, L: len / SEG, ph: st.r() * 6.28, hue: tg.f ? /** @type {any} */ (HUE)[tg.f] : 40, w: tg.w, echo: tg.echo, pts: /** @type {any[]} */ ([]) };
      for (let i = 0; i <= SEG; i++) { const q = rest(ch, i); ch.pts.push({ x: q.x, y: q.y, px: q.x, py: q.y }); }
      chains.push(ch);
    }
    dirty = true;
  }
  function stepChains() {
    const t = st.t, c = md.coherence, f = st.p[9] * (1.3 - 0.6 * c);
    for (const ch of chains) {
      const ph = lerp(ch.ph, 0, c);
      for (let i = 1; i <= SEG; i++) {
        const p = ch.pts[i], q = rest(ch, i), u = i / SEG;
        const sway = Math.sin(t * 2.2 + ph + i * 0.5) * 14 * f * u * u + st.p[6] * 18 * u;
        const vx = (p.x - p.px) * 0.86, vy = (p.y - p.py) * 0.86; p.px = p.x; p.py = p.y;
        p.x += vx + (q.x + sway - p.x) * 0.2; p.y += vy + (q.y - Math.sin(t * 3.1 + ph + i) * 3 * f * u - p.y) * 0.2 - 0.05;
      }
      for (let it = 0; it < 3; it++) for (let i = 1; i <= SEG; i++) {
        const a = ch.pts[i - 1], b = ch.pts[i]; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1e-6, e = (d - ch.L) / d * (i === 1 ? 1 : 0.5);
        if (i > 1) { a.x += dx * e; a.y += dy * e; } b.x -= dx * e; b.y -= dy * e;
      }
      // Structural, not hoped-for: no link can ever stray past its own reach from the anchor.
      for (let i = 1; i <= SEG; i++) { const p = ch.pts[i], dx = p.x - ch.ax, dy = p.y - ch.ay, m = i * ch.L * 1.02, d = Math.hypot(dx, dy); if (d > m) { p.x = ch.ax + dx / d * m; p.y = ch.ay + dy / d * m; } }
    }
  }
  /** Set the model; rebuilds the chains only when its shape changed. @param {any} next */
  function setModel(next) {
    const sig = next.tongues.map((/** @type {any} */ t) => (t.f || '-') + Math.round(t.w * 20) + (t.echo ? 'e' : '')).join() + '|' + next.stage + '|' + Math.round(next.size * 50) + '|' + next.rings + '|' + Math.round(next.coherence * 20);
    const same = md && md.sig === sig; next.sig = sig; md = next; if (!same) build();
  }
  /** Advance by real milliseconds; physics runs at a fixed 30 Hz however fast frames arrive. @param {number} ms */
  function advance(ms) {
    if (!md) return 0; acc += Math.min(ms, 250) / 1000; let n = 0;
    while (acc >= STEP && n < 5) { acc -= STEP; stepMood(st, STEP, rm.v); if (!rm.v) stepChains(); n++; }
    if (n === 5) acc = 0; if (n) dirty = true; return n;
  }
  /** Draw one frame. @param {any} ctx a 2d context @param {number} [w] @param {number} [h] */
  function draw(ctx, w, h) {
    if (!md) return; dirty = false;
    const sx = (w || W) / W, sy = (h || H) / H; ctx.setTransform(sx, 0, 0, sy, 0, 0); ctx.clearRect(0, 0, W, H);
    const p = st.p, glow = p[8], r = (14 + 20 * md.size) * (0.92 + 0.08 * p[7]), c = md.coherence, t = rm.v ? 0 : st.t;   // the colour drift is motion too
    ctx.globalCompositeOperation = 'lighter';
    // aura
    const aur = r * 3.4 * (0.9 + 0.1 * Math.sin(t * 2) * (rm.v ? 0 : 1)); ctx.globalAlpha = clamp(0.35 * glow + 0.4 * st.flash, 0, 1); ctx.drawImage(sprite(hueMix(40, 300, c)), CX - aur / 2, CY - aur / 2, aur, aur);
    // tongues
    for (const ch of chains) {
      const tgt = ch.hue;
      for (let i = 0; i <= SEG; i++) {
        const a = ch.pts[i], b = ch.pts[Math.min(SEG, i + 1)], u = i / SEG;
        for (let j = 0; j < 2; j++) {
          const x = lerp(a.x, b.x, j * 0.5), y = lerp(a.y, b.y, j * 0.5), s = r * (0.95 - 0.7 * u) * (ch.echo ? 0.75 : 1) * (0.85 + 0.15 * p[7]);
          const iri = (t * 24 + i * 22 + ch.hue * 0.3) % 360, hue = hueMix(tgt, iri, c * 0.85);
          ctx.globalAlpha = clamp((0.5 - 0.3 * u) * (ch.echo ? 0.7 : 1) * glow * (st.pulse && st.pulseF && /** @type {any} */ (HUE)[st.pulseF] === ch.hue ? 1 + st.pulse : 1), 0, 1);
          ctx.drawImage(sprite(hue), x - s, y - s, s * 2, s * 2);
        }
      }
    }
    // body: a brightness core that the face sits on
    ctx.globalAlpha = 1; for (let i = 0; i < 3; i++) { const s = r * (2.1 - i * 0.45); ctx.globalAlpha = 0.55 + 0.15 * i; ctx.drawImage(core(), CX - s / 2, CY - s / 2, s, s); }
    // rings: one per Ascension, not colour alone (each ring is dashed differently)
    ctx.globalAlpha = 0.45; ctx.lineWidth = 1.2;
    for (let k = 1; k <= md.rings; k++) { ctx.strokeStyle = 'hsl(' + ((t * 18 + k * 90) % 360) + ',90%,70%)'; if (ctx.setLineDash) ctx.setLineDash(k === 1 ? [] : k === 2 ? [6, 4] : [2, 4]); ctx.beginPath(); ctx.arc(CX, CY, r * (1.5 + 0.22 * k), 0, 6.283); ctx.stroke(); }
    if (ctx.setLineDash) ctx.setLineDash([]);
    // face, painted normally over the glow
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const lean = p[6] * r * 0.25, ex = r * 0.36, ey = CY - r * 0.04, eo = clamp(p[0] * (1 - 0.92 * st.blinkPh), 0, 1), er = r * 0.21;
    ctx.fillStyle = '#2b1238'; ctx.strokeStyle = '#2b1238'; ctx.lineWidth = Math.max(1.6, r * 0.085); ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const x = CX + lean + sd * ex;
      if (p[10] > 0.5) { ctx.beginPath(); ctx.arc(x, ey + er * 0.4, er * 0.9, 3.5, 5.9); ctx.stroke(); }
      else if (eo < 0.08) { ctx.beginPath(); ctx.moveTo(x - er, ey); ctx.lineTo(x + er, ey); ctx.stroke(); }
      else { ctx.beginPath(); ctx.ellipse(x, ey, er * 0.9, er * eo * 1.15, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(x + er * 0.28, ey - er * 0.3 * eo, er * 0.28 * p[1] / 0.6, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#2b1238'; }
      const by = ey - er * (1.5 + p[2] * 1.2), tl = p[3] * er * 0.9 * sd;
      ctx.beginPath(); ctx.moveTo(x - er, by + tl); ctx.lineTo(x + er, by - tl); ctx.stroke();
    }
    const my = CY + r * 0.38, mw = r * 0.3, cv = p[4] * r * 0.24, op = p[5] * r * 0.25;
    ctx.beginPath(); ctx.moveTo(CX + lean - mw, my); ctx.quadraticCurveTo(CX + lean, my + cv + op, CX + lean + mw, my); ctx.stroke();
    if (op > 1) { ctx.beginPath(); ctx.ellipse(CX + lean, my + op * 0.5, mw * 0.55, op * 0.55, 0, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  return { st, get model() { return md; }, setModel, advance, draw, react: (/** @type {string} */ ev, /** @type {any} */ a) => { const r = react(st, ev, a); if (r) dirty = true; return r; }, touch: () => { st.idle = 0; }, setFocus: (/** @type {boolean} */ v) => { st.focus = !!v; }, setReduced: (/** @type {boolean} */ v) => { rm.v = !!v; dirty = true; }, get dirty() { return dirty; }, expr: () => current(st), chains: () => chains, spriteCount: () => Object.keys(sprites).length };
}
module.exports = { HUE, FNAME, STAGES, EXPR, EXPR_NAMES, KEYS, TRIG, modelOf, describe, newMood, react, baseline, current, stepMood, create, W, H };

};
/*<<< flame.js*/
/*>>> voice.js*/
__defs["voice"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Iri's voice: authored lines on a trigger table. No LLM, no network, nothing generated at run time.
// Pure: given an event, a context and the clock it returns a line or null. Deterministic for a seed, so it can be tested.
/** @type {Record<string, string>} */
const FNAME = { LEXICON: 'Lexicon', CALCULUS: 'Calculus', OPTICS: 'Optics', PERCEPTION: 'Perception', CYBERNETICS: 'Cybernetics', CHRONOS: 'Chronos' };
const STAGE_NAMES = ['Spark', 'Flicker', 'Flame', 'Blaze', 'Radiant', 'Iridescent'];
/** How loud each event is. 3 = a milestone (always gets through, is announced); 0 = idle chatter. */
const PRIO = { riteWin: 2, chapter: 2, meet: 3, stageUp: 3, ascend: 3, allTop: 3, tier: 3, welcome: 2, harmonyUp: 2, level: 2, levelTop: 2, gilded: 2, battleBoss: 2, battleEvo: 3, battleBest: 3, battleWin: 3, battleLose: 3, solve: 1, solve2: 1, solve3: 1, chatter: 0, drowsy: 0, wake: 0 };
/** Minimum seconds since the last line, by priority. Chatter is rare on purpose. */
const GAP = [120, 25, 8, 4], CAP_N = 6, CAP_S = 300;
/**
 * @typedef {{ t: string, hi?: string, stage?: [number, number], asc?: [number, number], f?: string, tier?: [number, number], away?: [number, number], n?: number }} Line
 * Filters: stage band, Ascension count band, faculty, tier band, seconds away, streak length.
 */
/** @type {Record<string, Line[]>} */
const LINES = {
  meet: [
    { t: 'Oh! Hello. You are the one who has been writing. I am Iri, a flame made of whatever you ink.' },
    { t: 'This is your grade. Puzzles earn XP, and your level climbs the ranks E, D, C, B, A and S.', hi: '#lvl-chip' },
    { t: 'The more you build, the brighter I get. I never get smaller. Pick a puzzle to begin.' },
  ],
  solve: [{ t: 'Got it.' }, { t: 'Neat.' }, { t: 'One more in the ink.' }, { t: 'Steady. Keep going.' }, { t: 'There we go.' }, { t: 'Another one down.' }, { t: 'Smooth.' }, { t: 'That settles it.' }],
  solve2: [{ t: 'Nicely done.' }, { t: 'Two stars. I felt that.' }, { t: 'Clean work.' }, { t: 'That one rang.' }, { t: 'Two stars, and it shows.' }, { t: 'Good eye.' }],
  solve3: [{ t: 'Three stars! I flared a little.' }, { t: 'Perfect. I am glowing about it.' }, { t: 'Not a wasted move.' }, { t: 'That was beautiful.' }, { t: 'Full marks. I am practically humming.' }, { t: 'Flawless. Do it again?' }],
  gilded: [{ t: 'A gilded shard! Level-ups past level 5 need these.' }, { t: 'Gold. I can feel it humming.' }, { t: 'A gilded shard. Hold on to it.' }, { t: 'Gilded! Save a few for the higher levels.' }],
  level: [
    { f: 'LEXICON', t: 'Lexicon climbs. Words come easier now.' }, { f: 'LEXICON', t: 'More Lexicon: the gold in me burns brighter.' },
    { f: 'CALCULUS', t: 'Calculus climbs. Everything adds up.' }, { f: 'CALCULUS', t: 'More Calculus: a cool blue steadies me.' },
    { f: 'OPTICS', t: 'Optics climbs. I can see further.' }, { f: 'OPTICS', t: 'More Optics: rose at my edges now.' },
    { f: 'PERCEPTION', t: 'Perception climbs. I notice everything.' }, { f: 'PERCEPTION', t: 'More Perception: green, and very awake.' },
    { f: 'CYBERNETICS', t: 'Cybernetics climbs. Faster, somehow.' }, { f: 'CYBERNETICS', t: 'More Cybernetics: violet, and humming.' },
    { f: 'CHRONOS', t: 'Chronos climbs. There is always time.' }, { f: 'CHRONOS', t: 'More Chronos: amber, and patient.' },
  ],
  levelTop: [{ t: '{F} is at level 10. {n} of 6 runes are at the top.' }, { t: '{F} is full. {n} of 6 tongues of mine are fully lit.' }],
  tier: [
    { tier: [2, 2], t: 'Tier 2! Gilded shards can drop from these.' }, { tier: [2, 2], t: 'A harder tier, and gilded shards. I like it.' },
    { tier: [3, 3], t: 'Tier 3. Proper puzzles. Gilded shards still drop.' }, { tier: [3, 3], t: 'Tier 3. Good. I was getting comfortable.' },
    { tier: [4, 9], t: 'Another tier up. You are doing the hard ones now.' }, { tier: [4, 9], t: 'Higher again. I can barely keep up.' },
  ],
  stageUp: [
    { stage: [1, 1], t: 'I am a Flicker now. I can hold a shape.' }, { stage: [2, 2], t: 'A real Flame! Look at all the colours.' },
    { stage: [3, 3], t: 'Blaze. I am taller than I have ever been.' }, { stage: [4, 4], t: 'Radiant. They will see me from the next room.' },
    { stage: [5, 5], t: 'Iridescent. Every colour at once. Thank you.' },
   { stage: [1, 1], t: 'Flicker! I can stand on my own now.' }, { stage: [2, 2], t: 'I am a Flame now. Do you see the colours?' }, { stage: [3, 3], t: 'Blaze! I can feel every rune you have inked.' }, { stage: [4, 4], t: 'Radiant. I am casting shadows on the Codex.' }, { stage: [5, 5], t: 'Iridescent at last. Every colour is mine.' }],
  ascend: [
    { asc: [1, 1], t: 'A fresh page. Your Axioms stayed, I stayed, and I earned a ring.' }, { asc: [1, 1], t: 'Everything starts again, but not from nothing. Axioms stayed. So did I.' },
    { asc: [2, 2], t: 'A second ring. The runes come back quicker each time.' }, { asc: [2, 2], t: 'Again! You know the way now, and so do I.' },
    { asc: [3, 99], t: 'Three rings is the most I can wear. I will keep count for you.' }, { asc: [3, 99], t: 'Another page turned. Let us write the next one.' },
   { asc: [1, 1], t: 'Ring one. I will wear it proudly.' }, { asc: [2, 2], t: 'Ring two. The pattern is getting interesting.' }, { asc: [3, 99], t: 'You turn pages faster every time.' }],
  allTop: [{ t: 'Every rune at level 10! {n} of 6 tongues of mine are fully lit.' }],
  welcome: [
    { away: [90, 1800], t: 'Back already? Your spells kept working.' }, { away: [90, 1800], t: 'There you are. Nothing went wrong.' },
    { away: [1801, 28800], t: 'Welcome back. Your spells were busy.' }, { away: [1801, 28800], t: 'I kept the light on for you.' },
    { away: [28801, 1e9], t: 'It has been a while. I dimmed a little, but nothing was lost.' }, { away: [28801, 1e9], t: 'Oh, you came back. I was getting sleepy.' },
   { away: [90, 1800], t: 'Quick trip? Your spells did fine without us.' }, { away: [1801, 28800], t: 'You are back. I counted the hours, gently.' }, { away: [28801, 1e9], t: 'Long time. I am still here, and so is everything you inked.' }],
  harmonyUp: [{ t: 'Harmony is past 2.0. Spell Power flows now, and I feel steadier.' }, { t: 'Your spell is in tune. Past 2.0 is where Spell Power starts.' }],
  chatter: [
    { stage: [0, 1], t: 'I am small, but I am paying attention.' }, { stage: [0, 1], t: 'Ink a few more runes and I will find my shape.' },
    { stage: [0, 1], t: 'Every solve makes me a little warmer.' }, { stage: [0, 1], t: 'Lexicon first, then the rest. I can wait.' },
    { stage: [2, 3], t: 'Spells keep working while we are apart. I check on them.' }, { stage: [2, 3], t: 'The Engine panel in the Scriptorium shows what your spells earn.' },
    { stage: [2, 3], t: 'Try three different runes in one spell. Harmony likes variety.' }, { stage: [2, 3], t: 'A low rune is the cheapest one to raise.' },
    { stage: [2, 3], t: 'Gilded shards come from tier 2 and up.' },
    { stage: [4, 5], t: 'I am nearly everything now. Nearly.' }, { stage: [4, 5], t: 'If you Ascend, I stay. So do your Axioms.' },
    { stage: [4, 5], t: 'Steadier means more in tune. I like steady.' },
    { asc: [1, 99], t: 'Second time round, the runes come quicker.' }, { asc: [1, 99], t: 'My rings are for the pages you have turned.' },
   { stage: [0, 1], t: 'A spark is a good place to start.' }, { stage: [0, 1], t: 'Solve one more, and I will grow a little.' }, { stage: [2, 3], t: 'Different runes in one spell raise your Harmony.' }, { stage: [2, 3], t: 'Check the Engine panel when you come back from a break.' }, { stage: [2, 3], t: 'I wonder what colour the next rune will be.' }, { stage: [4, 5], t: 'Look at that. Almost every colour of the spectrum.' }, { stage: [4, 5], t: 'I never get smaller. That is the one promise I can keep.' }, { asc: [2, 99], t: 'You have been round the Codex before. So have I.' }, { asc: [1, 99], t: 'Axioms carry over. That is a lot of head start.' }],
  battleBoss: [{ t: 'A boss. Stay calm, I have you.' }, { t: 'Something big is coming.' }, { t: 'That one is a Tyrant. Steady.' }, { t: 'A big shadow ahead. Keep casting.' }],
  battleEvo: [{ t: 'I just changed. Did you feel that?' }, { t: 'An evolution! I am more than I was.' }, { t: 'That spell grew up.' }, { t: 'Look at that. Brighter and stronger.' }],
  battleBest: [{ t: 'Wave {n}: my deepest yet.' }, { t: 'A new best. Wave {n}.' }, { t: 'Further than ever before. Wave {n}.' }],
  riteWin: [{ t: 'That one went straight into the spell.' }, { t: 'A puzzle in the middle of a fight. Show-off.' }, { t: 'The surge is yours.' }],
  chapter: [{ t: 'A new chapter. Do read it.' }, { t: 'The story moved. I felt it.' }, { t: 'Something got written down about us.' }],
  battleWin: [{ t: 'Every wave, cleared. We did it!' }, { t: 'Nothing left standing. Well fought.' }, { t: 'Victory. I am glowing.' }],
  battleLose: [{ t: 'That was close. We try again.' }, { t: 'They got me. I will be back.' }, { t: 'Only singed. Another round?' }, { t: 'Rest a moment, then once more.' }],
  drowsy: [{ t: 'Mm. Still here. Just resting my eyes.' }, { t: 'Quiet in here. I like it.' }, { t: 'I will dim a little while you are away.' }, { t: 'Take your time.' }],
  wake: [{ t: 'Oh! You are back.' }, { t: 'Was I asleep? I was not asleep.' }, { t: 'There you are. I was only resting.' }, { t: 'Oh, hello again.' }],
};
const inBand = (/** @type {number} */ x, /** @type {[number, number] | undefined} */ b) => !b || (x >= b[0] && x <= b[1]);
/** @param {Line} l @param {any} c */
function fits(l, c) {
  return inBand(c.stage | 0, l.stage) && inBand(c.asc | 0, l.asc) && (!l.f || l.f === c.f) && inBand(c.tier | 0, l.tier) && inBand(c.away || 0, l.away) && (l.n === undefined || l.n === (c.n | 0));
}
const rng = (/** @type {number} */ seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** A fresh voice. @param {number} [seed] */
function newVoice(seed) { return { r: rng(seed || 1), bags: /** @type {Record<string, number[]>} */ ({}), lastIdx: /** @type {Record<string, number>} */ ({}), last: -1e9, times: /** @type {number[]} */ ([]), step: 0 }; }
/** Fill a template. @param {string} t @param {any} c */
function fill(t, c) { return t.replace(/\{F\}/g, FNAME[c.f] || 'That rune').replace(/\{n\}/g, String(c.n | 0)); }
/**
 * Ask Iri to say something. Returns the line, or null when nothing fits or it would be too soon.
 * Each pool is a shuffle bag: every eligible line is heard once before any is heard again.
 * @param {any} v the voice state @param {string} ev @param {any} ctx stage, asc, f, tier, away, n @param {number} now seconds
 * @returns {{ text: string, prio: number, ev: string, hi?: string } | null}
 */
function say(v, ev, ctx, now) {
  const pool = LINES[ev]; if (!pool) return null;
  const prio = PRIO[/** @type {keyof typeof PRIO} */ (ev)] | 0, c = ctx || {};
  if (ev === 'meet') { if (v.step >= pool.length) return null; if (now - v.last < GAP[3]) return null; const l = pool[v.step++]; v.last = now; return { text: fill(l.t, c), prio, ev, hi: l.hi || '' }; }
  if (now - v.last < GAP[prio]) return null;
  if (prio < 3) { v.times = v.times.filter((/** @type {number} */ x) => now - x < CAP_S); if (v.times.length >= CAP_N) return null; }
  const elig = []; for (let i = 0; i < pool.length; i++) if (fits(pool[i], c)) elig.push(i);
  if (!elig.length) return null;
  const key = ev + '|' + elig.join(',');
  let bag = v.bags[key];
  if (!bag || !bag.length) {
    bag = elig.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(v.r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    if (bag.length > 1 && bag[bag.length - 1] === v.lastIdx[key]) { const t = bag[0]; bag[0] = bag[bag.length - 1]; bag[bag.length - 1] = t; }
    v.bags[key] = bag;
  }
  const idx = bag.pop(); v.lastIdx[key] = idx; v.last = now; if (prio < 3) v.times.push(now);
  return { text: fill(pool[idx].t, c), prio, ev };
}
/** How long a line stays up, in ms: long enough to read at a calm pace, never under three seconds. @param {string} text */
const holdMs = (text) => Math.min(9000, 3000 + 55 * text.length);
module.exports = { LINES, PRIO, GAP, CAP_N, CAP_S, STAGE_NAMES, FNAME, newVoice, say, fits, fill, holdMs };

};
/*<<< voice.js*/
/*>>> profile.js*/
__defs["profile"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — Profile: your pace per faculty, read from the solve log. Pure functions, no state of its own.
// It is a game record (your solve time against the design time for that tier), not a test of anything else.

/** @typedef {{f: string, tier: number, ms: number}} LogRow */
/** @typedef {{minN: number, margin: number, trendMin: number, trendEdge: number, recent: number}} ProfCfg */

/** @param {number[]} a @returns {number} */
function median(a) { const b = a.slice().sort((x, y) => x - y); return b.length ? (b.length % 2 ? b[b.length >> 1] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2) : 0; }

/** Solve time over design time for its tier; null for a row that cannot be read (a hand-edited save).
 *  @param {LogRow} l @param {number[]} solveSec @returns {number | null} */
function ratio(l, solveSec) {
  const d = solveSec[(l && l.tier | 0) - 1], ms = l && Number(l.ms);
  return d > 0 && Number.isFinite(ms) && ms > 0 ? ms / 1000 / d : null;
}

/** One faculty's record. trend is 'new' (no solves), 'warming' (too few to say), 'improving', 'steady' or 'slower'.
 *  @param {LogRow[]} log @param {string} f @param {number[]} solveSec @param {ProfCfg} c */
function facProfile(log, f, solveSec, c) {
  /** @type {number[]} */ const r = [];
  for (const l of log) if (l && l.f === f) { const x = ratio(l, solveSec); if (x !== null) r.push(x); }
  const n = r.length;
  if (!n) return { f, n: 0, med: null, best: null, trend: 'new' };
  const med = median(r.slice(-c.recent)), best = Math.min(...r);
  let trend = 'warming';
  if (n >= c.trendMin) {
    const k = Math.min(8, n >> 1), now = median(r.slice(-k)), before = median(r.slice(-2 * k, -k));
    trend = now < before * (1 - c.trendEdge) ? 'improving' : now > before * (1 + c.trendEdge) ? 'slower' : 'steady';
  }
  return { f, n, med, best, trend };
}

/** The faculty to practise next. The slowest one when at least three have enough solves and one clearly leads;
 *  otherwise the one practised least. A planted weak faculty was recovered 24 of 24 times at low noise; a shuffled-label control got 3 of 24.
 *  @param {LogRow[]} log @param {string[]} open @param {number[]} solveSec @param {ProfCfg} c
 *  @returns {{f: string, why: 'slowest' | 'least'} | null} */
function weakest(log, open, solveSec, c) {
  if (!open.length) return null;
  const ps = open.map((f) => facProfile(log, f, solveSec, c)), ok = ps.filter((p) => p.n >= c.minN && p.med !== null);
  if (ok.length >= 3) {
    ok.sort((a, b) => /** @type {number} */ (b.med) - /** @type {number} */ (a.med));
    if (/** @type {number} */ (ok[0].med) >= /** @type {number} */ (ok[1].med) * (1 + c.margin)) return { f: ok[0].f, why: 'slowest' };
  }
  const least = ps.reduce((a, b) => (b.n < a.n ? b : a));
  return { f: least.f, why: 'least' };
}

/** Median pace over the most recent solves, all faculties; null until there are some.
 *  @param {LogRow[]} log @param {number[]} solveSec @param {ProfCfg} c @returns {{n: number, med: number} | null} */
function overall(log, solveSec, c) {
  /** @type {number[]} */ const r = [];
  for (const l of log.slice(-c.recent)) { const x = ratio(l, solveSec); if (x !== null) r.push(x); }
  return r.length ? { n: r.length, med: median(r) } : null;
}

module.exports = { median, ratio, facProfile, weakest, overall };

};
/*<<< profile.js*/
/*>>> history.js*/
__defs["history"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — puzzle history and lifetime statistics. Pure functions over the solve log (the last 500 solves, each viewable)
// and a set of running counters that never expire (so a solve that falls off the log is still counted).
const C = require('./core');
const F = /** @type {string[]} */ (C.FACULTIES), TIERS = C.P.baseShards.length, LOG_MAX = 500;

/** @param {any} v @param {number} lo @param {number} hi @param {number} d */
const num = (v, lo, hi, d) => { const x = typeof v === 'number' || typeof v === 'string' ? Number(v) : NaN; return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : d; };

/** @typedef {{ f: string, tier: number, ms: number, stars: number, hints: number, mistakes: number, seed: number | null, at: number, shards: number, gilded: number, xp: number, daily: number }} Row */
/** One log row made safe, or null when it cannot be read at all. Older rows lack the newer fields and get quiet zeros. @param {any} r @returns {Row | null} */
function cleanRow(r) {
  if (!r || typeof r !== 'object' || !F.includes(r.f)) return null;
  const tier = Math.floor(num(r.tier, 0, TIERS, 0)); if (tier < 1) return null;
  return { f: r.f, tier, ms: Math.round(num(r.ms, 0, 6e7, 0)), stars: Math.floor(num(r.stars, 1, 3, 1)), hints: Math.floor(num(r.hints, 0, 999, 0)), mistakes: Math.floor(num(r.mistakes, 0, 999, 0)),
    seed: Number.isSafeInteger(r.seed) ? r.seed : null, at: Math.floor(num(r.at, 0, 8.64e15, 0)), shards: Math.round(num(r.shards, 0, 1e18, 0) * 100) / 100, gilded: num(r.gilded, 0, 1, 0) ? 1 : 0, xp: Math.round(num(r.xp, 0, 1e9, 0)), daily: r.daily ? 1 : 0 };
}
/** @param {any} log @returns {Row[]} */
function cleanLog(log) { return (Array.isArray(log) ? log : []).map(cleanRow).filter((x) => x !== null).slice(-LOG_MAX); }

const blockBlank = () => ({ n: 0, st: [0, 0, 0], ms: 0, best: 0, hints: 0, mist: 0, gild: 0, shards: 0, xp: 0, daily: 0, tiers: Array.from({ length: TIERS }, () => ({ n: 0, st3: 0, ms: 0, best: 0 })) });
/** @returns {{ base: number, f: Record<string, ReturnType<typeof blockBlank>> }} */
const blank = () => ({ base: 0, f: Object.fromEntries(F.map((f) => [f, blockBlank()])) });
/** @param {number} cur @param {number} ms */
const better = (cur, ms) => (ms > 0 && (cur === 0 || ms < cur) ? ms : cur);
/** Count one solve. @param {ReturnType<typeof blank>} st @param {Row} r */
function add(st, r) {
  const b = st.f[r.f]; b.n++; b.st[r.stars - 1]++; b.ms += r.ms; b.best = better(b.best, r.ms); b.hints += r.hints; b.mist += r.mistakes; b.gild += r.gilded; b.shards += r.shards; b.xp += r.xp; b.daily += r.daily;
  const t = b.tiers[r.tier - 1]; t.n++; if (r.stars === 3) t.st3++; t.ms += r.ms; t.best = better(t.best, r.ms);
}
/** Counters rebuilt from a log, for a save that has none yet. @param {Row[]} log */
function rebuild(log) { const st = blank(); for (const r of log) add(st, r); st.base = log.length; return st; }
/** Counters from a save, repaired field by field; rebuilt from the log when missing or unreadable. @param {any} raw @param {Row[]} log */
function sane(raw, log) {
  if (!raw || typeof raw !== 'object' || !raw.f || typeof raw.f !== 'object') return rebuild(log);
  const st = blank(); st.base = Math.floor(num(raw.base, 0, 1e9, 0));
  for (const f of F) {
    const s = raw.f[f], b = st.f[f]; if (!s || typeof s !== 'object') continue;
    b.n = Math.floor(num(s.n, 0, 1e9, 0)); for (let i = 0; i < 3; i++) b.st[i] = Math.floor(num(Array.isArray(s.st) ? s.st[i] : 0, 0, 1e9, 0));
    for (const k of ['ms', 'best', 'hints', 'mist', 'gild', 'shards', 'xp', 'daily']) /** @type {any} */ (b)[k] = num(s[k], 0, 1e18, 0);
    for (let i = 0; i < TIERS; i++) { const t = Array.isArray(s.tiers) ? s.tiers[i] : null, o = b.tiers[i]; if (t && typeof t === 'object') { o.n = Math.floor(num(t.n, 0, 1e9, 0)); o.st3 = Math.floor(num(t.st3, 0, 1e9, 0)); o.ms = num(t.ms, 0, 1e18, 0); o.best = num(t.best, 0, 1e12, 0); } }
  }
  return st;
}
/** Rows for the statistics table: one per faculty, or one per tier when a faculty is chosen; plus the total line. @param {ReturnType<typeof blank>} st @param {string | null} f */
function view(st, f) {
  /** @param {string} name @param {any} b @param {any} t */
  const line = (name, key, b, t) => ({ name, key, n: t ? t.n : b.n, st: t ? null : b.st.slice(), three: t ? t.st3 : b.st[2], ms: t ? t.ms : b.ms, avg: (t ? t.n : b.n) ? (t ? t.ms : b.ms) / (t ? t.n : b.n) : 0, best: t ? t.best : b.best, hints: t ? null : b.hints, mist: t ? null : b.mist, gild: t ? null : b.gild, shards: t ? null : b.shards, xp: t ? null : b.xp });
  const rows = f && st.f[f] ? st.f[f].tiers.map((t, i) => line('Tier ' + (i + 1), String(i + 1), st.f[f], t)) : F.map((x) => line(x, x, st.f[x], null));
  const tot = blockBlank(); for (const x of F) { const b = st.f[x]; tot.n += b.n; for (let i = 0; i < 3; i++) tot.st[i] += b.st[i]; tot.ms += b.ms; tot.best = better(tot.best, b.best); for (const k of ['hints', 'mist', 'gild', 'shards', 'xp', 'daily']) /** @type {any} */ (tot)[k] += /** @type {any} */ (b)[k]; }
  return { rows, total: tot, base: st.base };
}
module.exports = { LOG_MAX, TIERS, cleanRow, cleanLog, blank, add, rebuild, sane, view };

};
/*<<< history.js*/
/*>>> rift.js*/
__defs["rift"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — the Rift: an endless climb of timed floors. Pure ladder and run bookkeeping; no state, no randomness.
// Difficulty comes from the floor number alone: more puzzles in a row, and a clock that closes in toward a floor. Puzzle size never grows.

/** @typedef {{lives: number, nEvery: number, nCap: number, clock0: number, shrink: number, slack: number, relax: number, openFacs: number, xpBase: number, xpPer: number, xpBest: number}} RiftCfg */
/** @typedef {{floor: number, lives: number, cleared: number, over: boolean}} RiftRun */

/** What a floor asks. clock is a multiple of the design time per puzzle; the words are only a description of the two numbers.
 *  @param {number} fl floor, from 1 @param {RiftCfg} c */
function floorSpec(fl, c) {
  const k = Math.max(0, Math.floor(Number(fl) || 1) - 1);
  const n = Math.min(c.nCap, 1 + Math.floor(k / c.nEvery)), clock = c.clock0 + (1 - c.clock0) * Math.pow(c.shrink, k);
  /** @type {string[]} */ const mods = [];
  if (n > 1) mods.push('Chain of ' + n);
  if (clock < 0.75) mods.push('Swift');
  if (clock < 0.5) mods.push('Frantic');
  return { floor: k + 1, n, clock, mods };
}
/** Seconds a floor allows: puzzles x clock x slack x the design time for the tier, doubled when the player chose relaxed clocks.
 *  @param {{n: number, clock: number}} spec @param {number} parSec @param {RiftCfg} c @param {boolean} relaxed */
function budgetSec(spec, parSec, c, relaxed) { return spec.n * spec.clock * c.slack * parSec * (relaxed ? c.relax : 1); }
/** XP for clearing a floor. @param {number} fl @param {RiftCfg} c */
function xpFloor(fl, c) { return Math.round(c.xpBase + c.xpPer * Math.max(1, Math.floor(fl))); }
/** @param {RiftCfg} c @returns {RiftRun} */
function newRun(c) { return { floor: 1, lives: c.lives, cleared: 0, over: false }; }
/** The next state after a floor. The climb always moves on; a missed floor costs a life and two missed floors end the climb.
 *  @param {RiftRun} run @param {boolean} ok @returns {RiftRun} */
function settle(run, ok) { const lives = run.lives - (ok ? 0 : 1); return { floor: run.floor + 1, lives, cleared: run.cleared + (ok ? 1 : 0), over: lives <= 0 }; }

module.exports = { floorSpec, budgetSec, xpFloor, newRun, settle };

};
/*<<< rift.js*/
/*>>> engine.js*/
__defs["engine"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — game engine. A thin layer over the verified reference model (core.js, sim.js, puzzles.js).
// Rule: every economy number comes from core.js P and every state transition reuses sim.js; this file only adds
// what a human player needs that the policy sim did not: real stars, a gilded roll with a pity timer, purchases,
// spell editing, saves, offline replay, gifts and achievements.
const C = require('./core'), S = require('./sim'), PZ = require('./puzzles'), TR = /** @type {any} */ (require)('./trials'), PF = /** @type {any} */ (require)('./profile'), HS = /** @type {any} */ (require)('./history'), RF = /** @type {any} */ (require)('./rift'), BT = /** @type {any} */ (require)('./battle');
const { P, FACULTIES: F, harmony, power, runeCost, gildedNeed } = C;

const VERSION = '1.6.0';
const ATT = ['wit', 'might', 'focus', 'lore'];   // Attunement stats
const KEY = 'codex-omnia:codex_omnia_v1';
const PITY_N = 10;                       // guaranteed gilded after this many eligible solves without one
const STAR_GILD = [0.10, 0.20, 0.30];    // relative gilded chance by stars; averages 0.22 under starProb
const ACTIVE_WINDOW_MS = 30000;          // SOLVE-trigger spells run while you solved in the last 30 s
const CHAIN_RESET_MS = 180000;           // Flourish chain resets after 3 idle minutes
const PUZZLE_KEY = { LEXICON: 'anagram', CALCULUS: 'sudoku', OPTICS: 'pipe', PERCEPTION: 'gradient', CYBERNETICS: 'gates', CHRONOS: 'stopwatch' };

const LABEL = {
  LEXICON: 'Lexicon', CALCULUS: 'Calculus', OPTICS: 'Optics', PERCEPTION: 'Perception', CYBERNETICS: 'Cybernetics', CHRONOS: 'Chronos',
  TICK: 'Tick', THRESH: 'Threshold', SOLVE: 'Solve', HARVEST: 'Harvest', TRANSMUTE: 'Transmute', SYNTH: 'Synth', AMPLIFY: 'Amplify',
  RECURSIVE: 'Recursive', PARALLEL: 'Parallel', HARMONIC: 'Harmonic', OVERCLOCK: 'Overclock',
};
const GLYPH_TEXT = {
  TICK: 'fires steadily', THRESH: 'fires fast while Ink is nearly full', SOLVE: 'fires a burst while you are solving',
  HARVEST: 'pulls Ink', TRANSMUTE: 'turns power into Insight', SYNTH: 'makes Spell Power (needs Harmony 2.0 or more)', AMPLIFY: 'gives other spells in its ring +35%',
  RECURSIVE: '1.5x yield for 1.25x Ink cost', PARALLEL: '+25% per other spell in the ring (max +50%)', HARMONIC: 'counts as one more discipline', OVERCLOCK: '3x yield for 3x Ink cost',
};
const AX_NAME = { chorus: 'Wider Chorus', scribe: 'Swift Scribes', shards: 'Rich Ink', gilded: 'Gilded Fortune', solve: 'Quickened Mind' };
const AX_TEXT = {
  chorus: 'Chorus grows faster with each faculty you have inscribed.', scribe: '',
  shards: 'All shards you earn are 15% larger.', gilded: 'Each level: +15% gilded shard chance.', solve: 'Each level: every solve counts as if you were 5% faster.',
};
AX_TEXT.scribe = 'Scribes take half as long per puzzle.';

const tierName = (t) => ['', 'Novice', 'Adept', 'Master', 'Grand'][t] || '';

// ---------- the Weave: Transcription, Rites, Field Notes, the Chronicle and its chapters ----------
const PASS_OF = /** @type {Record<string, string>} */ ({}); for (const p of Object.values(BT.PASSIVES)) PASS_OF[/** @type {any} */ (p).fac] = /** @type {any} */ (p).id;
const WV = { chronMax: 120, noteMax: 10, surgeBase: 20, surgePerNote: 3, transMax: 3, cinMax: 1e7 };
const noteCost = (/** @type {number} */ n) => 8 + 4 * n;
/** @type {{id: string, name: string, text: string, at: (g: any) => boolean}[]} */
const CHAPTERS = [
  { id: 'c1', name: 'The Blank Page', text: 'The Codex opened to a blank page, and Iri looked at you as if you had opinions. You did. Solve a puzzle: that is how ink gets made here.', at: () => true },
  { id: 'c2', name: 'First Ink', text: 'The first rune held. Iri has stopped pretending it was not impressed, and has started pretending it was not watching.', at: (g) => g.m.cx.lvl >= 3 },
  { id: 'c3', name: 'The Shelves Hum', text: 'Two spells, scribed and stacked. The Scriptorium now sounds like a small, polite storm that has read the manual.', at: (g) => g.s.spells.length >= 2 },
  { id: 'c4', name: 'Something at the Window', text: 'Wave five. Whatever is out there has noticed the lamp. Iri has noticed it noticing, and moved the lamp.', at: (g) => g.m.battle.best >= 5 },
  { id: 'c5', name: 'The First Rite', text: 'You solved a puzzle in the middle of a fight, which is either brave or very good manners. The spell listened either way.', at: (g) => g.m.wv.riteWins >= 1 },
  { id: 'c6', name: 'The Rift Answers', text: 'Floor five of the Rift. It turns out the place keeps count, and is oddly fair about it.', at: (g) => g.m.rift.best >= 5 },
  { id: 'c7', name: 'The Last Page', text: 'Every wave cleared. Iri sat down at last and asked what we write next. For once, nobody had a rule for that.', at: (g) => g.m.battle.wins >= 1 },
];
/** Open Questions: Iri asks, play answers. Nothing is ever locked behind them. */
const QUESTIONS = [
  { id: 'q1', q: 'What does a Rite cost?', a: 'Nothing. Only a little attention, which Iri says is the good kind.', at: (/** @type {any} */ g) => g.m.wv.riteWins >= 1 },
  { id: 'q2', q: 'How many voices does the fire have?', a: 'Six, and every one of them answers to a puzzle.', at: (/** @type {any} */ g) => F.every((/** @type {string} */ f) => g.m.wv.rf[f] > 0) },
  { id: 'q3', q: 'Does the Rift keep count?', a: 'Floor by floor, and it is oddly fair about it.', at: (/** @type {any} */ g) => g.m.rift.best >= 3 },
  { id: 'q4', q: 'What do the waves leave behind?', a: 'Cinders, which turn into notes in the margin.', at: (/** @type {any} */ g) => g.m.wv.cinders > 0 || F.some((/** @type {string} */ f) => g.m.wv.notes[f] > 0) },
  { id: 'q5', q: 'Who is the Scriptorium for?', a: 'Whoever scribes next. Keep the lamp lit.', at: (/** @type {any} */ g) => g.s.spells.length >= 3 },
  { id: 'q6', q: 'What happens after the last wave?', a: 'Iri asks what we write next.', at: (/** @type {any} */ g) => g.m.battle.wins >= 1 },
];
function wvBlank() { return { chron: /** @type {any[]} */ ([]), n: 0, cinders: 0, notes: Object.fromEntries(F.map((f) => [f, 0])), rites: 0, riteWins: 0, rf: Object.fromEntries(F.map((f) => [f, 0])), qs: /** @type {string[]} */ ([]), chs: /** @type {string[]} */ ([]) }; }
/** Re-type the Weave record from an untrusted save. @param {any} raw */
function wvClean(raw) {
  const b = wvBlank(), r = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const num = (/** @type {any} */ v, /** @type {number} */ lo, /** @type {number} */ hi, /** @type {number} */ d) => { const x = Math.floor(Number(v)); return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : d; };
  b.cinders = num(r.cinders, 0, WV.cinMax, 0); b.rites = num(r.rites, 0, 1e6, 0); b.riteWins = Math.min(b.rites, num(r.riteWins, 0, 1e6, 0)); b.n = num(r.n, 0, 1e9, 0);
  for (const f of F) { b.notes[f] = num(r.notes && typeof r.notes === 'object' ? r.notes[f] : 0, 0, WV.noteMax, 0); b.rf[f] = num(r.rf && typeof r.rf === 'object' ? r.rf[f] : 0, 0, 1e6, 0); }
  const ids = new Set(CHAPTERS.map((c) => c.id)); b.chs = Array.isArray(r.chs) ? [...new Set(r.chs.filter((/** @type {any} */ x) => typeof x === 'string' && ids.has(x)))].map(String) : [];
  { const qids = new Set(QUESTIONS.map((q) => q.id)); b.qs = Array.isArray(r.qs) ? [...new Set(r.qs.filter((/** @type {any} */ x) => typeof x === 'string' && qids.has(x)))].map(String) : []; }
  if (Array.isArray(r.chron)) b.chron = r.chron.filter((/** @type {any} */ e) => e && typeof e === 'object' && typeof e.k === 'string' && typeof e.x === 'string').slice(-WV.chronMax).map((/** @type {any} */ e) => ({ n: num(e.n, 0, 1e9, 0), k: e.k.slice(0, 12), x: e.x.slice(0, 160) }));
  return b;
}
/** One event spine: everything worth remembering lands here, as plain text. @param {any} g @param {string} k @param {string} x */
function chron(g, k, x) { const w = g.m.wv; w.n++; w.chron.push({ n: w.n, k, x: String(x).slice(0, 160) }); if (w.chron.length > WV.chronMax) w.chron.splice(0, w.chron.length - WV.chronMax); }
/** Grant every chapter whose moment has come. Returns the new ones. @param {any} g */
function wvSync(g) { const w = g.m.wv, out = []; for (const c of CHAPTERS) if (!w.chs.includes(c.id) && c.at(g)) { w.chs.push(c.id); chron(g, 'ch', c.name); out.push({ id: c.id, name: c.name, text: c.text }); } for (const q of QUESTIONS) if (!w.qs.includes(q.id) && q.at(g)) { w.qs.push(q.id); chron(g, 'ask', 'Answered: ' + q.q); } return out; }
/** Transcription: the faculties your scribed spells are made of become Iri's starting passives, strongest first. @param {any} g */
function loadoutOf(g) {
  const cnt = /** @type {Record<string, number>} */ ({}); for (const sp of g.s.spells) for (const f of (Array.isArray(sp.faculties) ? sp.faculties : [])) if (F.includes(f)) cnt[f] = (cnt[f] || 0) + 1;
  const order = F.filter((/** @type {string} */ f) => cnt[f]).sort((/** @type {string} */ a, /** @type {string} */ b) => cnt[b] - cnt[a] || F.indexOf(a) - F.indexOf(b)).slice(0, WV.transMax);
  const passives = /** @type {Record<string, number>} */ ({}), lines = [];
  for (const f of order) { const pid = PASS_OF[f], rank = cnt[f] >= 3 ? 2 : 1; passives[pid] = rank; lines.push({ f, pid, name: BT.PASSIVES[pid].name, rank, from: cnt[f] }); }
  return { passives, lines, on: !!g.m.set.transcribe };
}
/** The puzzle a Rite casts: a real puzzle of that faculty, seeded from the save so it is the same every time you load. @param {any} g @param {string} f @param {number} wave */
function riteBuild(g, f, wave) {
  const i = F.indexOf(f), tier = Math.max(1, Math.min(g.s.tier, 1 + Math.floor(wave / 15)));
  return buildPuzzle(g, f, tier, mix(mix(g.m.seedBase, g.m.wv.rites + 1), mix(i * 11 + 3, wave + 7000)));
}
const riteSecs = (/** @type {any} */ g, /** @type {string} */ f) => WV.surgeBase + WV.surgePerNote * g.m.wv.notes[f];
/** A Rite was solved: start its surge on the fight and write it down. @param {any} g @param {string} f @param {any} st */
function riteDone(g, f, st) {
  const w = g.m.wv; w.rites++; w.riteWins++; w.rf[f] = (w.rf[f] || 0) + 1; const pid = PASS_OF[f], secs = riteSecs(g, f);
  BT.surge(st, pid, secs); st.riteWave = st.wave;
  if (w.riteWins === 1 || w.riteWins % 10 === 0) chron(g, 'rite', 'Rite ' + w.riteWins + ': ' + LABEL[f] + ' lent Iri ' + BT.PASSIVES[pid].name + ' on wave ' + st.wave + '.');
  return { pid, secs, name: BT.PASSIVES[pid].name, chapters: wvSync(g) };
}
/** @param {any} g @param {string} f */
function noteBuy(g, f) { const w = g.m.wv; if (!F.includes(f)) return false; const n = w.notes[f]; if (n >= WV.noteMax) return false; const c = noteCost(n); if (w.cinders < c) return false; w.cinders -= c; w.notes[f] = n + 1; return true; }
/** @param {any} g */
function weaveView(g) {
  const w = g.m.wv, lo = loadoutOf(g);
  return { cinders: w.cinders, rites: w.rites, riteWins: w.riteWins, lo,
    notes: F.map((/** @type {string} */ f) => ({ f, n: w.notes[f], max: WV.noteMax, cost: w.notes[f] < WV.noteMax ? noteCost(w.notes[f]) : 0, secs: riteSecs(g, f), pid: PASS_OF[f], name: BT.PASSIVES[PASS_OF[f]].name })),
    qs: QUESTIONS.map((q) => ({ id: q.id, q: q.q, a: q.a, got: w.qs.includes(q.id) })), chron: w.chron.slice().reverse().slice(0, 40), chapters: CHAPTERS.map((c) => ({ id: c.id, name: c.name, text: c.text, got: w.chs.includes(c.id) })) };
}

// ---------- state ----------
function defaults(seedBase) {
  return {
    v: 2,
    s: S.newState(P),
    m: {
      seedBase: (seedBase >>> 0) || 1, pity: 0, lastSolveAt: 0, lastSeen: 0, lastGift: null, created: 0, streak: { n: 0, best: 0, last: null, grace: -1 }, today: null, threes: 0,
      stamps: Object.fromEntries(F.map((f) => [f, []])), cx: { lvl: 1, xp: 0, total: 0, seenLv: 0 }, quests: { seq: 0, done: 0, list: [] }, rift: { best: 0, runs: 0, floors: 0 }, titles: [], title: '', battle: BT.blank(), wv: wvBlank(), tips: {}, ach: {}, log: [], stats: HS.blank(), hats: [], gifts: 0, ascensions: 0, peakR: 0,
      set: { sound: true, volume: 0.6, music: true, musicVol: 0.5, reduce: null, colour: false, zen: false, dyslexia: false, keys: true, autoLevel: true, autoCompose: true, autoNext: false, patterns: false, haptics: false, iriVoice: true, transcribe: true, riftRelax: false, battleAuto: false, battleKite: false, battleWard: false, calm: false, numfmt: 'short', bind: { up: 'w', down: 's', left: 'a', right: 'd', burst: 'b', pause: 'p', rite: 'r' } },
    },
  };
}
function toJSON(g) {
  const s = { ...g.s, glyphs: [...g.s.glyphs] };
  return JSON.stringify({ v: g.v, s, m: g.m, app: 'codex-omnia', version: VERSION });
}
function fromJSON(txt) {
  // A shared save file is attacker-controlled input: cap its size, refuse prototype keys, then re-type every value that reaches markup or maths.
  if (typeof txt !== 'string' || txt.length > 3e6) throw new Error('This is not a Codex Omnia save.');
  const d = JSON.parse(txt, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
  if (!d || d.app !== 'codex-omnia' || !d.s || !d.m) throw new Error('This is not a Codex Omnia save.');
  const g = defaults(d.m.seedBase);
  const base = S.newState(P), def = S.newState(P);      // def stays untouched: Object.assign below overwrites base's nested objects
  const s = Object.assign(base, d.s);
  s.glyphs = new Set(Array.isArray(d.s.glyphs) ? d.s.glyphs.filter((x) => typeof x === 'string') : [...def.glyphs]);
  for (const k of Object.keys(def)) if (s[k] === undefined || s[k] === null) s[k] = def[k];
  s.ctr = Object.assign({}, def.ctr, d.s.ctr || {});
  s.mslots = Object.assign({}, def.mslots, d.s.mslots || {});
  s.tomes = {}; for (const k of Object.keys(def.tomes)) { const v = d.s.tomes && typeof d.s.tomes === 'object' ? Number(d.s.tomes[k]) : 0; s.tomes[k] = Number.isFinite(v) ? Math.max(0, Math.min(200, Math.floor(v))) : 0; }   // a shared save is untrusted: whole levels, capped
  s.attune = {}; for (const k of ATT) { const v = d.s.attune && typeof d.s.attune === 'object' ? Number(d.s.attune[k]) : 0; s.attune[k] = Number.isFinite(v) ? Math.max(0, Math.min(1e6, Math.floor(v))) : 0; }
  for (const k of Object.keys(def.ctr)) if (!Number.isFinite(s.ctr[k])) s.ctr[k] = def.ctr[k];
  for (const k of ['shards', 'level', 'mastery', 'ms']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = JSON.parse(JSON.stringify(def[k]));   // a container of the wrong type would throw on first use
  F.forEach((f) => { s.shards[f] = Number.isFinite(+s.shards[f]) ? Math.max(0, +s.shards[f]) : 0; s.level[f] = Math.max(0, Math.min(P.maxLevel, s.level[f] | 0)); if (!Array.isArray(s.mastery[f])) s.mastery[f] = [0, 0, 0, 0]; });
  { const rc = /** @type {any} */ (s).ringCaps; s.ringCaps = Array.isArray(rc) && rc.length >= 1 && rc.length <= 12 && rc.every((/** @type {any} */ x) => Number.isInteger(x) && x >= 0 && x <= 12) ? rc : def.ringCaps.slice();
    s.spells = (Array.isArray(s.spells) ? s.spells : []).filter((/** @type {any} */ sp) => sp && typeof sp === 'object' && Number.isInteger(sp.ring) && sp.ring >= 0 && sp.ring < s.ringCaps.length && typeof sp.trig === 'string' && typeof sp.eff === 'string' && Array.isArray(sp.mods) && sp.mods.every((/** @type {any} */ x) => typeof x === 'string') && Array.isArray(sp.faculties) && sp.faculties.every((/** @type {any} */ x) => F.includes(x))).slice(0, 60);
    s.scribes = (Array.isArray(s.scribes) ? s.scribes : []).filter((/** @type {any} */ b) => b && typeof b === 'object' && F.includes(b.f) && Number.isInteger(b.tier) && b.tier >= 1 && b.tier <= 4).slice(0, 12); }
  s.studied = Number.isFinite(+s.studied) ? Math.max(0, Math.floor(+s.studied)) : 0;
  g.s = s;
  const m = Object.assign({}, g.m, d.m);
  m.set = Object.assign({}, g.m.set, d.m.set || {});
  m.stamps = Object.assign({}, g.m.stamps, d.m.stamps || {});
  for (const f of F) if (!Array.isArray(m.stamps[f])) m.stamps[f] = [];
  m.log = HS.cleanLog(m.log); m.stats = HS.sane(d.m.stats, m.log);
  m.streak = Object.assign({}, g.m.streak, d.m.streak || {});
  for (const k of ['n', 'best', 'grace']) if (!Number.isFinite(m.streak[k])) m.streak[k] = g.m.streak[k];
  if (!Number.isFinite(m.streak.last)) m.streak.last = null;
  if (!m.today || !Array.isArray(m.today.goals)) m.today = null;
  m.threes = +m.threes || 0;
  const dm = defaults(1).m, ds = dm.set, set = /** @type {any} */ ({}), src = /** @type {any} */ (m.set);
  for (const k of Object.keys(ds)) { const dv = /** @type {any} */ (ds)[k], v = src[k]; set[k] = k === 'bind' ? bindClean(v) : typeof dv === 'boolean' ? (typeof v === 'boolean' ? v : dv) : (k === 'volume' || k === 'musicVol') ? (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(1, Math.max(0, +v)) : dv) : k === 'numfmt' ? (v === 'full' ? 'full' : 'short') : (typeof v === 'boolean' ? v : null); }
  m.set = set;
  m.hats = Array.isArray(m.hats) ? m.hats.filter((/** @type {any} */ h) => HATS.includes(h)) : [];
  for (const k of ['seedBase', 'pity', 'lastSolveAt', 'lastSeen', 'created', 'gifts', 'ascensions', 'threes', 'peakR']) if (typeof m[k] !== 'number' || !Number.isFinite(m[k])) m[k] = /** @type {any} */ (dm)[k];
  if (m.lastGift !== null && !Number.isFinite(m.lastGift)) m.lastGift = null;
  for (const k of ['tips', 'ach']) if (!m[k] || typeof m[k] !== 'object' || Array.isArray(m[k])) m[k] = {};
  for (const k of Object.keys(def)) if (typeof def[k] === 'number' && (typeof s[k] !== 'number' || Number.isNaN(s[k]))) s[k] = def[k];
  { const sa = /** @type {any} */ (s).axioms, o = /** @type {any} */ ({}); if (sa && typeof sa === 'object') for (const k of Object.keys(sa)) if (Number.isFinite(sa[k])) o[k] = Math.max(0, Math.min(1e3, sa[k] | 0)); /** @type {any} */ (s).axioms = o; }
  for (const k of ['apBank', 'runs']) if (s[k] !== undefined && (typeof s[k] !== 'number' || !Number.isFinite(s[k]))) s[k] = 0;
  g.m = m;
  if (d.m.cx && typeof d.m.cx === 'object') {
    const c = d.m.cx, L = Math.floor(Number(c.lvl)), X = Number(c.xp), T = Number(c.total), Q = Math.floor(Number(c.seenLv));
    m.cx = { lvl: Number.isFinite(L) ? Math.max(1, Math.min(99999, L)) : 1, xp: Number.isFinite(X) ? Math.max(0, X) : 0, total: Number.isFinite(T) ? Math.max(0, T) : 0, seenLv: Number.isFinite(Q) ? Math.max(0, Q) : S.sumLevels(s) };
    if (m.cx.xp >= xpNeed(m.cx.lvl)) m.cx.xp = 0;
  } else seedCx(g);   // an older save has no Level yet: build it from the history it does have
  if (ATT.reduce((a, k) => a + s.attune[k], 0) > ptsEarned(m.cx.lvl)) for (const k of ATT) s.attune[k] = 0;   // more points than levels earned: refund them all
  questClean(m, d.m.quests);
  riftClean(m, d.m.rift);
  titlesClean(m, d.m);
  m.wv = wvClean(d.m.wv);
  return g;
}

// ---------- puzzles ----------
const mix = (a, b) => { let h = (a ^ (b + 0x9e3779b9 + (a << 6) + (a >>> 2))) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
/** Build one puzzle with its accessibility variant. Shared by the normal puzzle, the daily and the Rift. @param {any} g @param {string} f @param {number} tier @param {number} seed */
function buildPuzzle(g, f, tier, seed) {
  const key = PUZZLE_KEY[f], gen = PZ.PUZZLES[key];
  let state = gen.generateState(tier, seed);
  const st = g.m.set;
  const wantVariant = (key === 'stopwatch' && st.zen) || (key === 'gradient' && st.colour) || (key === 'pipe' && st.patterns) || (key === 'anagram' && st.dyslexia) || key === 'gates';
  if (wantVariant) state = gen.getAccessibleVariant(state, { zenMode: st.zen, openDyslexicFont: st.dyslexia });
  return { faculty: f, key, tier, seed, state, input: gen.startInput ? gen.startInput(state) : {}, hints: 0, mistakes: 0, startedAt: 0, done: false };
}
function startPuzzle(g, f, nowMs) {
  const s = g.s, i = F.indexOf(f);
  const tier = s.tier;
  const seed = mix(mix(g.m.seedBase, s.ctr.solves + 1), mix(i * 7 + 1, tier + 100 * (s.runs || 0)));
  const pz = buildPuzzle(g, f, tier, seed);
  pz.startedAt = nowMs || 0;
  return pz;
}
function pzValid(pz, input) { return PZ.PUZZLES[pz.key].validateInput(pz.state, input); }
function pzHint(pz) {
  const gen = PZ.PUZZLES[pz.key];
  pz.hints++;
  const h = gen.hint(pz.state, pz.input);
  return h;
}
function starsFor(tier, key, res) {
  const parMs = P.solveSec[tier - 1] * 1500;
  let pen = 0;
  if (res.hints > 0) pen++;
  if (key !== 'stopwatch' && res.ms > parMs) pen++;
  if (res.mistakes >= 3) pen++;
  return Math.max(1, 3 - pen);
}

// ---------- gilded roll (pity) ----------
function pityRate(q, n = PITY_N) { return q / (1 - Math.pow(1 - q, n)); }
function pityQ(target, n = PITY_N) {
  if (target <= 1 / n) return 0.0001;
  if (target >= 1) return 1;
  let lo = 0.0001, hi = 1;
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (pityRate(mid, n) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}
const solveMult = (s) => 1 / (1 - P.axiomSolve * (s.axioms.solve || 0));
const gildedTarget = (s) => P.gildedDropProb * (1 + P.axiomGilded * (s.axioms.gilded || 0)) * solveMult(s);
const flourishOf = (s) => 1 + (P.flourishStep ?? 0.05) * Math.min(s.chain, 6);
function rollRng(g) { const r = PZ.createRng(mix(g.m.seedBase, g.s.ctr.solves * 31 + 7)); return r(); }

function finishPuzzle(g, pz, res, nowMs) {
  const s = g.s, f = pz.faculty, i = pz.tier - 1;
  const stars = res.stars != null ? res.stars : starsFor(pz.tier, pz.key, res);
  if (nowMs && g.m.lastSolveAt && nowMs - g.m.lastSolveAt > CHAIN_RESET_MS) { s.chain = 0; s.lastFac = null; }
  const first = s.level[f] === 0;
  if (first) s.level[f] = 1;
  if (s.lastFac && s.lastFac !== f) s.chain = Math.min(s.chain + 1, 6);
  s.lastFac = f;
  const mult = solveMult(s);
  const shards = P.shardScale * P.baseShards[i] * P.starMult[stars - 1] * flourishOf(s) * (s.axioms.shards ? 1.15 : 1) * mult;
  s.shards[f] += shards; s.ctr.manualShards += shards; s.ctr.solves++;
  let gilded = 0, pityHit = false;
  if (pz.tier >= P.gildedDropTierMin) {
    const target = gildedTarget(s);
    const avg = P.starProb.reduce((a, pr, k) => a + pr * STAR_GILD[k], 0);
    const q = pityQ(target);
    const p = Math.min(1, q * STAR_GILD[stars - 1] / avg);
    if (g.m.pity + 1 >= PITY_N) { gilded = 1; pityHit = true; } else if (rollRng(g) < p) gilded = 1;
    g.m.pity = gilded ? 0 : g.m.pity + 1;
    s.gilded += gilded; s.ctr.manualGilded += gilded;
  }
  s.mastery[f][i]++;
  if (s.ctr.solves === 1) s.ms.firstSolve = s.t;
  g.m.lastSolveAt = nowMs || g.m.lastSolveAt;
  const row = HS.cleanRow({ f, tier: pz.tier, ms: Math.round(res.ms || 0), stars, hints: pz.hints, mistakes: pz.mistakes, seed: pz.seed, at: nowMs || 0, shards, gilded, daily: pz.daily != null ? 1 : 0 }) || { f, tier: pz.tier, ms: 0, stars, hints: 0, mistakes: 0, seed: null, at: 0, shards: 0, gilded: 0, xp: 0, daily: 0 };
  g.m.log.push(row);
  if (g.m.log.length > HS.LOG_MAX) g.m.log = g.m.log.slice(-HS.LOG_MAX);
  if (stars === 3) g.m.threes++;
  let dailyBonus = 0;
  if (pz.daily != null && g.m.today && g.m.today.day === pz.daily && !g.m.today.dailyPaid) {
    g.m.today.dailyPaid = true; g.m.today.daily = stars; dailyBonus = P.baseShards[i] * 2; s.shards[f] += dailyBonus;
  }
  let stamp = false;
  if (stars === 3 && !g.m.stamps[f].includes(pz.seed)) { g.m.stamps[f].push(pz.seed); if (g.m.stamps[f].length > 300) g.m.stamps[f].shift(); stamp = true; }
  pz.done = true;
  S.rebindScribes(s, P); s.nextBuild = 0;
  post(g);
  const xp = P.cx.xpSolve[i] + P.cx.xpStar * stars + (dailyBonus ? P.cx.xpDaily : 0), lvBefore = g.m.cx.lvl;
  addXp(g, xp); row.xp = Math.round(xp); HS.add(g.m.stats, row);
  const quests = questNote(g, g.m.log[g.m.log.length - 1]);
  const newAch = checkAch(g), titles = titleSync(g), chapters = wvSync(g);
  return { stars, shards, gilded, pityHit, chain: s.chain, first, stamp, dailyBonus, newAch, xp, quests, titles, chapters, levelUp: g.m.cx.lvl > lvBefore };
}

/** Lifetime statistics for one faculty (or all of them): counts, stars, times and totals that never expire. @param {any} g @param {string | null} [f] */
function statsView(g, f) { return HS.view(g.m.stats, f && F.includes(f) ? f : null); }
/** The saved solves, newest first, each with its place in the log so it can be opened. @param {any} g @param {string | null} [f] */
function historyView(g, f) { const out = []; for (let i = g.m.log.length - 1; i >= 0; i--) { const r = g.m.log[i]; if (!f || r.f === f) out.push(Object.assign({ i }, r)); } return out; }
// ---------- ticking ----------
/** Everything Compose reads. @param {any} s */
function composeKey(s) { return JSON.stringify([s.level, [...s.glyphs], s.mslots, s.extraSlot, s.ringCaps, s.tier, s.scribeSlots, s.axioms, s.ink > 0.8 * S.inkCap(s, P)]); }
/** @type {WeakMap<object, string>} */
const _auto = new WeakMap();
function post(g) {
  const s = g.s;
  if (g.m.set.autoLevel) S.levelRunes(s, P);
  if (s.t >= s.nextBuild) {
    S.rebindScribes(s, P);
    if (g.m.set.autoCompose) { const k = composeKey(s) + JSON.stringify(s.spells); if (_auto.get(s) !== k) { S.buildSpells(s, P, true); _auto.set(s, composeKey(s) + JSON.stringify(s.spells)); } }   // the polish is costly and deterministic: redo it only when its inputs or the spells themselves changed
    s.nextBuild = s.t + 120;
    if (s.spells.length) s.ms.firstSpell = s.ms.firstSpell ?? s.t;
  }
  { const R = TR.radiance(s, bestHarmony(s).H, g.m.ascensions | 0); if (R > g.m.peakR) g.m.peakR = R; }   // Iri's size follows the highest Radiance ever, so Ascension never shrinks it
  if (s.sp > 0) s.ms.firstSP = s.ms.firstSP ?? s.t;
  if (s.scribes.length) s.ms.firstScribe = s.ms.firstScribe ?? s.t;
  cxSync(g);
}
const isActive = (g, nowMs) => !!g.m.lastSolveAt && nowMs - g.m.lastSolveAt < ACTIVE_WINDOW_MS;
function tick(g, dt, active, scale) {
  const s = g.s, i0 = s.ctr.spellInsight, p0 = s.ctr.spellSP;
  S.tick(s, P, dt, !!active, scale == null ? 1 : scale);
  addXp(g, (s.ctr.spellInsight - i0) * P.cx.trickleIns + (s.ctr.spellSP - p0) * P.cx.trickleSP);   // your spells working while you are away still grow the Level
  post(g);
}
function offline(g, secs) {
  const s = g.s, cap = P.offlineCapSec, use = Math.max(0, Math.min(secs, cap));
  const before = { ins: s.insight, sp: s.sp, scr: s.ctr.scribeShards, lv: S.sumLevels(s), ink: s.ink, sh: F.reduce((a, f) => a + s.shards[f], 0) };
  let best = { sp: 0, at: 0 };
  for (let t = 0; t < use; t += 5) {
    const dt = Math.min(5, use - t), sp0 = s.sp;
    tick(g, dt, false, P.offlineRate);
    if (s.sp - sp0 > best.sp) best = { sp: s.sp - sp0, at: t };
  }
  return { secs, used: use, capped: secs > cap, dInsight: s.insight - before.ins, dSP: s.sp - before.sp, dScribe: s.ctr.scribeShards - before.scr, dLevels: S.sumLevels(s) - before.lv, ink: s.ink, bestSP: best.sp, affordable: affordableRunes(g) };
}

// ---------- runes, shop, study ----------
function runeView(g, f) {
  const s = g.s, L = s.level[f];
  const cost = L >= 1 && L < P.maxLevel ? runeCost(L, P) : 0, gn = L >= 1 && L < P.maxLevel ? gildedNeed(L, P) : 0;
  const reasons = [];
  if (L === 0) reasons.push('Solve one ' + LABEL[f] + ' puzzle to inscribe this rune.');
  else if (L >= P.maxLevel) reasons.push('At the highest level.');
  else { if (s.shards[f] < cost) reasons.push(Math.ceil(cost - s.shards[f]) + ' more shards'); if (s.gilded < gn) reasons.push('needs ' + gn + ' gilded (' + Math.floor(s.gilded) + ' held; they drop from solves at tier 2 or higher)'); }
  return { f, L, cost, gn, power: power(L, P), can: L >= 1 && L < P.maxLevel && s.shards[f] >= cost && s.gilded >= gn, reasons, mastered: S.masteredTier(s, f) };
}
function levelRune(g, f) {
  const v = runeView(g, f); if (!v.can) return false;
  const s = g.s; s.shards[f] -= v.cost; s.gilded -= v.gn; s.level[f]++; s.nextBuild = 0;
  if (F.every((x) => s.level[x] >= 5)) s.ms.allL5 = s.ms.allL5 ?? s.t;
  if (F.every((x) => s.level[x] >= P.maxLevel)) s.ms.allL10 = s.ms.allL10 ?? s.t;
  s.ms.firstLevel2 = s.ms.firstLevel2 ?? s.t;
  post(g); checkAch(g); return true;
}
function affordableRunes(g) { return F.filter((f) => runeView(g, f).can); }

/** @type {Record<string, { name: string, text: (x: number) => string }>} */
const TOME_TEXT = {
  flow: { name: 'Tome of Flow', text: (x) => 'Transmute spells yield ' + x + '% more Insight per level.' },
  power: { name: 'Tome of Power', text: (x) => 'Synth spells yield ' + x + '% more Spell Power per level.' },
  ink: { name: 'Tome of Deep Wells', text: (x) => 'Ink capacity +' + x + '% per level.' },
  regen: { name: 'Tome of Springs', text: (x) => 'Ink regeneration +' + x + '% per level.' },
};
/** @param {string} k @param {any} [s] */
function itemLabel(k, s) {
  if (k.startsWith('tier')) { const t = +k.slice(4); return { name: 'Tier ' + t + ' puzzles (' + tierName(t) + ')', text: 'Harder puzzles that pay more shards. Unlocks gilded shard drops from tier 2.' }; }
  if (k.startsWith('glyph:')) { const g = k.slice(6); return { name: 'Glyph: ' + LABEL[g], text: LABEL[g] + ' ' + GLYPH_TEXT[g] + '.' }; }
  if (k.startsWith('slot:')) return { name: 'Modifier slot ' + k.slice(5), text: 'Adds one modifier slot to every spell.' };
  if (k.startsWith('tome:')) { const f = k.slice(5), T = TOME_TEXT[f], step = Math.round(P.tomeStep[f] * 100), n = s && s.tomes ? s.tomes[f] || 0 : 0; return { name: T.name + ' (level ' + n + ')', text: T.text(step) + (n ? ' Now +' + Math.round(P.tomeStep[f] * n * 100) + '%.' : '') + ' Repeatable; resets on Ascension.' }; }
  if (k.startsWith('scribe')) return { name: 'Scribe familiar ' + k.slice(6), text: 'A familiar solves puzzles for you at one star, three times slower than you. Needs 3 solves by hand first.' };
  if (k.startsWith('ringcap')) return { name: 'Ring capacity +1', text: 'Each ring holds one more spell.' };
  if (k.startsWith('ring')) return { name: 'Execution ring ' + k.slice(4), text: 'A whole new ring of spells.' };
  return { name: k, text: '' };
}
function shopView(g) {
  const s = g.s;
  return S.shopItems(s, P).map((it) => {
    const lab = itemLabel(it.k, s), have = s[it.cur];
    const lock = it.needManual && s.ctr.solves < it.needManual ? 'Solve ' + (it.needManual - s.ctr.solves) + ' more by hand first.' : '';
    return { k: it.k, cur: it.cur, cost: it.cost, name: lab.name, text: lab.text, can: have >= it.cost && !lock, lock, short: Math.max(0, Math.ceil(it.cost - have)) };
  }).sort((a, b) => (a.cur === b.cur ? a.cost - b.cost : a.cur < b.cur ? -1 : 1));
}
function buyItem(g, k) {
  const s = g.s, it = S.shopItems(s, P).find((x) => x.k === k);
  if (!it || s[it.cur] < it.cost || (it.needManual && s.ctr.solves < it.needManual)) return false;
  s[it.cur] -= it.cost; it.buy(); s.ms[it.k] = s.ms[it.k] ?? s.t; s.nextBuild = 0;
  S.rebindScribes(s, P); post(g); checkAch(g); return true;
}
const studyPrice = (s) => P.studyBase * Math.pow(P.studyGrowth, s.studied) * 10 * (1 - S.attuneBonus(s, P, 'lore'));
/** Insight for n packs of ten shards bought in a row (the price rises with every pack). @param {any} s @param {number} n */
function studyCost(s, n) { let c = 0; const d = 1 - S.attuneBonus(s, P, 'lore'); for (let k = 0; k < n; k++) c += P.studyBase * Math.pow(P.studyGrowth, s.studied + 10 * k) * 10 * d; return c; }
/** How many packs of ten bring this rune's shards up to the cost of its next level (0 when it already has enough or cannot level). @param {any} s @param {string} f */
function studyFill(s, f) { const L = s.level[f]; if (L < 1 || L >= P.maxLevel) return 0; return Math.max(0, Math.ceil((runeCost(L, P) - s.shards[f]) / 10)); }
/** The most packs of ten the Insight in hand can buy in a row, counting the price rise with every pack. Walks the same prices studyBuyN pays, so it never promises a pack that buying would refuse. 0 when the rune cannot be studied. @param {any} s @param {string} f */
function studyMax(s, f) {
  if (s.level[f] < 1 || s.level[f] >= P.maxLevel) return 0;
  const d = 1 - S.attuneBonus(s, P, 'lore'); let ins = s.insight, n = 0;
  while (n < 100000) { const price = P.studyBase * Math.pow(P.studyGrowth, s.studied + 10 * n) * 10 * d; if (!(ins >= price)) break; ins -= price; n++; }
  return n;
}
/** Buy up to n packs for one rune; returns how many were bought. @param {any} g @param {string} f @param {number} n */
function studyBuyN(g, f, n) {
  const s = g.s; if (s.level[f] < 1 || s.level[f] >= P.maxLevel) return 0;
  let bought = 0;
  while (bought < n) { const price = studyPrice(s); if (s.insight < price) break; s.insight -= price; s.shards[f] += 10; s.studied += 10; s.ctr.studyShards = (s.ctr.studyShards || 0) + 10; bought++; }
  if (bought) post(g); return bought;
}
function studyBuy(g, f) { return studyBuyN(g, f, 1) === 1; }

// ---------- spells ----------
const modSlotCount = (s) => S.modSlots(s);
function ringsOf(s) { const out = s.ringCaps.map(() => []); s.spells.forEach((sp) => { (out[sp.ring] || (out[sp.ring] = [])).push(sp); }); return out; }
function spellInfo(s, sp) {
  const U = new Set(sp.faculties).size, Ueff = sp.mods.includes('HARMONIC') ? Math.min(6, U + P.harmonicU) : U;
  const H = harmony(Ueff, P);
  return { U, Ueff, H, synth: sp.eff === 'SYNTH', flows: sp.eff !== 'SYNTH' || H >= P.synthMinHarmony };
}
function validateSpell(s, spec) {
  if (!S.TRIGS.includes(spec.trig) || !s.glyphs.has(spec.trig)) return 'Unknown or locked trigger.';
  if (!S.EFFS.includes(spec.eff) || !s.glyphs.has(spec.eff)) return 'Unknown or locked effect.';
  if (!Array.isArray(spec.mods) || spec.mods.length > modSlotCount(s) || new Set(spec.mods).size !== spec.mods.length) return 'Too many or repeated modifiers.';
  if (!spec.mods.every((m) => S.MODS.includes(m) && s.glyphs.has(m))) return 'A modifier is locked.';
  if (!Array.isArray(spec.faculties) || spec.faculties.length !== 2 + spec.mods.length) return 'Every slot needs a rune.';
  if (!spec.faculties.every((f) => F.includes(f) && s.level[f] >= 1)) return 'A slot uses a rune you have not inscribed.';
  return '';
}
function setSpell(g, ring, k, spec) {
  const s = g.s, rings = ringsOf(s);
  if (ring < 0 || ring >= s.ringCaps.length || k < 0 || k >= s.ringCaps[ring]) return 'No such place in that ring.';
  if (spec) { const err = validateSpell(s, spec); if (err) return err; }
  const list = rings[ring];
  const sp = spec ? { ring, trig: spec.trig, eff: spec.eff, mods: spec.mods.slice(), faculties: spec.faculties.slice() } : null;
  if (sp) { if (k < list.length) list[k] = sp; else list.push(sp); } else if (k < list.length) list.splice(k, 1);
  s.spells = rings.flat();
  g.m.set.autoCompose = false;
  return '';
}
// Undo for spell edits: a plain snapshot of the spell list (spells carry no runtime state) plus the auto-compose switch.
/** @param {any} g */
function spellSnap(g) { return JSON.stringify({ spells: g.s.spells, auto: !!g.m.set.autoCompose }); }
/** @param {any} g @param {string} txt */
function spellRestore(g, txt) {
  let d; try { d = JSON.parse(txt); } catch (e) { return false; }
  if (!d || !Array.isArray(d.spells)) return false;
  const ok = d.spells.every((sp) => sp && Number.isInteger(sp.ring) && sp.ring >= 0 && sp.ring < g.s.ringCaps.length && typeof sp.trig === 'string' && typeof sp.eff === 'string' && Array.isArray(sp.mods) && Array.isArray(sp.faculties));
  if (!ok) return false;
  g.s.spells = d.spells; g.m.set.autoCompose = !!d.auto; g.s.nextBuild = g.s.t + 120; post(g);
  return true;
}
function autoCompose(g) { S.buildSpells(g.s, P, true); g.s.nextBuild = g.s.t + 120; return g.s.spells.length; }

/** Best Harmony among the player's spells (1 when there are none). @param {any} s */
function bestHarmony(s) { let H = 1, U = 1; for (const sp of s.spells) { const i = spellInfo(s, sp); if (i.H > H) { H = i.H; U = i.Ueff; } } return { H, U }; }
/** @type {{ key: string, val: any }} */
const _sug = { key: '', val: null };
/** What the composer would build now, without touching the save. @param {any} s */
function suggestedSpells(s) {
  const key = composeKey(s);
  if (_sug.key === key) return _sug.val;
  const keep = { spells: s.spells, picks: s.lastPicks, log: s.buildLog, n: s.buildLog ? s.buildLog.length : 0 };
  S.buildSpells(s, P, true); const sug = s.spells;
  s.spells = keep.spells; s.lastPicks = keep.picks; if (keep.log) { keep.log.length = keep.n; s.buildLog = keep.log; } else delete s.buildLog;
  _sug.key = key; _sug.val = sug; return sug;
}
/** The engine room, as numbers: idle rates now and for the suggested arrangement, and the Harmony meter. @param {any} g */
function engineView(g) {
  const s = g.s, cur = S.score(s, P, s.spells, false, 0), sug = suggestedSpells(s), alt = S.score(s, P, sug, false, 0), b = bestHarmony(s);
  const nIns = F.filter((/** @type {string} */ f) => s.level[f] >= 1).length;
  const blocker = b.H >= P.synthMinHarmony ? '' : nIns < 3 ? 'Inscribe a third faculty first.' : S.modSlots(s) < 1 ? 'Buy a Modifier slot in the Library (' + P.slotUnlockInsight.M1 + ' Insight) so a spell can hold three runes.' : !S.MODS.some((/** @type {string} */ m) => s.glyphs.has(m)) ? 'Buy a Modifier glyph in the Library (Recursive, ' + P.glyphInsight.RECURSIVE + ' Insight).' : 'Edit a spell and give its Trigger, Effect and Modifier three different runes.';
  return { insMin: cur.ins * 60, spMin: cur.sp * 60, sugInsMin: alt.ins * 60, sugSpMin: alt.sp * 60, better: alt.ins > cur.ins * 1.02 + 1e-9, same: JSON.stringify(sug) === JSON.stringify(s.spells),
    harm: b.H, mixed: Math.min(3, b.U), need: P.synthMinHarmony, ok: b.H >= P.synthMinHarmony, blocker };
}

// ---------- ascension ----------
function apGain(s) { return Math.floor(Math.pow(Math.max(0, s.lifeSP) / P.apDivisor, P.apExp)); }
function axiomView(g) {
  const ax = g.s.axioms, bank = g.s.apBank || 0, out = [];
  const costs = { gilded: [2, 3, 4, 5], solve: [2, 3, 4, 5] };
  for (const k of ['chorus', 'scribe', 'shards']) out.push({ k, name: AX_NAME[k], text: AX_TEXT[k], owned: !!ax[k], level: ax[k] ? 1 : 0, max: 1, cost: 1, can: !ax[k] && bank >= 1 });
  for (const k of ['gilded', 'solve']) { const L = ax[k] || 0, cost = costs[k][L]; out.push({ k, name: AX_NAME[k], text: AX_TEXT[k], owned: L >= 4, level: L, max: 4, cost: cost || 0, can: L < 4 && bank >= cost }); }
  return out;
}
function buyAxiom(g, k) { const v = axiomView(g).find((x) => x.k === k); if (!v || !v.can) return false; g.s.apBank -= v.cost; g.s.axioms[k] = (g.s.axioms[k] || 0) + 1; checkAch(g); return true; }
function ascend(g) {
  const s = g.s, gained = apGain(s); if (gained < 1) return null;
  const bank = (s.apBank || 0) + gained;
  const t0 = g.m.today, got = t0 && Array.isArray(t0.goals) ? t0.goals.map((/** @type {any} */ o) => { const d = /** @type {any} */ (GOALS.find((x) => x.k === o.k)); return d ? Math.max(0, Math.min(o.n, d.val(g) - o.base)) : 0; }) : [];   // today's progress, kept across the reset
  g.s = S.newState(P, { axioms: { ...s.axioms }, apBank: bank, runs: (s.runs || 0) + 1, attune: { ...s.attune } });
  g.m.ascensions++; g.m.pity = 0; g.m.lastSolveAt = 0;
  if (t0 && Array.isArray(t0.goals)) { t0.goals.forEach((/** @type {any} */ o, /** @type {number} */ i) => { const d = /** @type {any} */ (GOALS.find((x) => x.k === o.k)); if (d) o.base = d.val(g) - got[i]; }); t0.solves = 0; }   // the counters restarted: rebase so Ascending never erases a goal
  g.m.cx.seenLv = 0; addXp(g, P.cx.xpAsc + P.cx.xpAscAp * gained);
  checkAch(g);
  return { gained, bank, titles: titleSync(g) };
}


// ---------- Codex System: Level, rank and Attunement (never lost, never reset; no penalty of any kind) ----------
/** XP needed to go from level L to L+1. @param {number} L */
const xpNeed = (L) => Math.round(P.cx.xpA + P.cx.xpB * Math.pow(L, P.cx.xpExp));
const RANKS = /** @type {[number, string][]} */ ([[1, 'E'], [10, 'D'], [25, 'C'], [45, 'B'], [70, 'A'], [100, 'S']]);
/** Rank letter for a level; past S the ranks are S+1, S+2, … every 50 levels. @param {number} L */
function rankOf(L) {
  if (L >= 100) { const n = Math.floor((L - 100) / 50); return { name: n ? 'S+' + n : 'S', from: 100 + 50 * n, next: 150 + 50 * n }; }
  let i = 0; while (i + 1 < RANKS.length && L >= RANKS[i + 1][0]) i++;
  return { name: RANKS[i][1], from: RANKS[i][0], next: RANKS[i + 1][0] };
}
/** Attunement points earned by reaching level L. @param {number} L */
const ptsEarned = (L) => P.cx.ptsPerLevel * (L - 1);
/** Add XP and roll levels over. Returns the levels gained. @param {any} g @param {number} n */
function addXp(g, n) {
  const cx = g.m.cx; if (!(n > 0) || !Number.isFinite(n)) return 0;
  cx.total += n; cx.xp += n; let up = 0;
  while (cx.xp >= xpNeed(cx.lvl) && up < 5000) { cx.xp -= xpNeed(cx.lvl); cx.lvl++; up++; }
  return up;
}
/** Level for a save made before the Codex System: an estimate from the history it does have. @param {any} g */
function seedCx(g) {
  const m = g.m, s = g.s, c = P.cx;
  m.cx = { lvl: 1, xp: 0, total: 0, seenLv: S.sumLevels(s) };
  addXp(g, (m.log ? m.log.length : 0) * c.xpSeedSolve + (m.ascensions | 0) * c.xpAsc + Object.keys(m.ach || {}).length * c.xpAch + S.sumLevels(s) * c.xpRune);
}
/** Pay XP for rune levels gained since the last look (auto-levelling happens inside post). @param {any} g */
function cxSync(g) {
  const cx = g.m.cx, L = S.sumLevels(g.s);
  if (L > cx.seenLv) addXp(g, (L - cx.seenLv) * P.cx.xpRune);
  cx.seenLv = L;
}
const attuneUsed = (/** @type {any} */ s) => ATT.reduce((a, k) => a + s.attune[k], 0);
const attuneFree = (/** @type {any} */ g) => Math.max(0, ptsEarned(g.m.cx.lvl) - attuneUsed(g.s));
/** Put up to n free points into one stat. Returns the points placed. @param {any} g @param {string} k @param {number} n */
function attuneAdd(g, k, n) {
  if (!ATT.includes(k)) return 0;
  const add = Math.max(0, Math.min(attuneFree(g), Math.floor(Number(n) || 0)));
  if (add) g.s.attune[k] += add;
  return add;
}
/** Take every point back, free and at any time. @param {any} g */
function attuneRespec(g) { const had = attuneUsed(g.s); for (const k of ATT) g.s.attune[k] = 0; return had; }
const ATT_TEXT = /** @type {Record<string, { name: string, text: string }>} */ ({
  wit: { name: 'Wit', text: 'More Insight from your Transmute spells.' },
  might: { name: 'Might', text: 'More Spell Power from your Synth spells.' },
  focus: { name: 'Focus', text: 'A bigger Ink well and faster refill.' },
  lore: { name: 'Lore', text: 'Cheaper Study packs.' },
});
/** Everything the status window shows. @param {any} g */
function cxView(g) {
  const cx = g.m.cx, s = g.s, need = xpNeed(cx.lvl), rk = rankOf(cx.lvl);
  return {
    lvl: cx.lvl, xp: cx.xp, need, pct: Math.min(100, 100 * cx.xp / need), total: cx.total, rank: rk.name, nextRank: rankOf(rk.next).name, toRank: rk.next - cx.lvl,
    free: attuneFree(g), earned: ptsEarned(cx.lvl), used: attuneUsed(s),
    stats: ATT.map((k) => ({ k, name: ATT_TEXT[k].name, text: ATT_TEXT[k].text, pts: s.attune[k], bonus: S.attuneBonus(s, P, k), cap: P.cx.cap[k] })),
  };
}

// ---------- Profile + quests: your pace per faculty, and three no-penalty quests that read it ----------
// A quest never expires and costs nothing to swap; finishing one pays XP and a fresh one takes its place. Nothing here is ever taken away.
const QK = ['weak', 'beat', 'breadth', 'clean'];
const FNAME = (/** @type {string} */ f) => LABEL[/** @type {keyof typeof LABEL} */ (f)] || f;
/** @param {any} g */
const profLog = (g) => g.m.log;
/** @param {any} g */
function profileView(g) {
  const c = P.cx.prof, open = openFaculties(g), rows = open.map((/** @type {string} */ f) => PF.facProfile(profLog(g), f, P.solveSec, c)), w = PF.weakest(profLog(g), open, P.solveSec, c);
  return { rows: rows.map((/** @type {any} */ r) => ({ ...r, name: FNAME(r.f), need: Math.max(0, c.minN - r.n) })), overall: PF.overall(profLog(g), P.solveSec, c), focus: w ? { f: w.f, name: FNAME(w.f), why: w.why } : null, minN: c.minN };
}
/** One shape for a quest, so a save round-trips byte for byte. @param {any} o */
const qObj = (o) => ({ id: o.id, k: o.k, f: o.f, n: o.n, got: o.got, ratio: o.ratio, tier: o.tier, xp: o.xp, why: o.why, seen: o.seen });
/** One quest for a slot (0 weak spot, 1 beat your pace, 2 breadth or clean). avoid: a faculty a swap should move away from.
 *  @param {any} g @param {number} slot @param {string} [avoid] */
function questMake(g, slot, avoid) {
  const q = g.m.quests, r = PZ.createRng(mix(g.m.seedBase, q.seq * 17 + slot * 5 + 3)), open = openFaculties(g), c = P.cx.quest, pc = P.cx.prof;
  const pick = (/** @type {any[]} */ a) => a[Math.floor(r() * a.length) % a.length];
  const away = open.filter((/** @type {string} */ f) => f !== avoid), pool = away.length ? away : open;
  const base = { id: q.seq, got: 0, f: '', ratio: 0, tier: g.s.tier, why: '', seen: /** @type {string[]} */ ([]) };
  if (slot === 0) {
    const w = avoid ? null : PF.weakest(profLog(g), open, P.solveSec, pc), f = w ? w.f : pick(pool);
    return qObj({ ...base, k: 'weak', f, n: pick(c.weakN), xp: c.xp.weak, why: w ? w.why : 'swap' });
  }
  if (slot === 1) {
    const f = pick(pool), p = PF.facProfile(profLog(g), f, P.solveSec, pc);
    const t = p.n >= pc.minN && p.med !== null ? Math.min(2, Math.max(c.beatMin, p.med * c.beatEdge)) : 1;
    return qObj({ ...base, k: 'beat', f, n: 1, ratio: t, xp: c.xp.beat, why: p.n >= pc.minN ? 'median' : 'par' });
  }
  if (q.seq % 2 === 0 && open.length >= 3) return qObj({ ...base, k: 'breadth', n: Math.min(3, open.length), xp: c.xp.breadth });
  return qObj({ ...base, k: 'clean', n: pick(c.cleanN), xp: c.xp.clean });
}
/** Re-type quest state from an untrusted save: bad slots are dropped and refilled on the next sync. @param {any} m @param {any} raw */
function questClean(m, raw) {
  const num = (/** @type {any} */ v, /** @type {number} */ lo, /** @type {number} */ hi) => { const x = Math.floor(Number(v)); return Number.isFinite(x) ? Math.max(lo, Math.min(hi, x)) : lo; };
  const out = { seq: 0, done: 0, list: /** @type {any[]} */ ([]) };
  if (raw && typeof raw === 'object') {
    out.seq = num(raw.seq, 0, 1e9); out.done = num(raw.done, 0, 1e9);
    if (Array.isArray(raw.list)) for (const q of raw.list.slice(0, 3)) {
      if (!q || typeof q !== 'object' || !QK.includes(q.k)) continue;
      const n = num(q.n, 1, 20), r = Number(q.ratio);
      out.list.push(qObj({ id: num(q.id, 0, 1e9), k: q.k, f: F.includes(q.f) ? q.f : '', n, got: Math.min(n, num(q.got, 0, 20)), ratio: Number.isFinite(r) ? Math.max(0, Math.min(2, r)) : 0, tier: num(q.tier, 1, P.solveSec.length), xp: num(q.xp, 0, 500), why: ['slowest', 'least', 'swap', 'median', 'par', ''].includes(q.why) ? q.why : '', seen: Array.isArray(q.seen) ? q.seen.filter((/** @type {any} */ x) => F.includes(x)).slice(0, 6) : [] }));
    }
  }
  m.quests = out;
}
/** Keep three valid quests on the book; a quest that needs a faculty that is not open yet is replaced. @param {any} g */
function questSync(g) {
  const q = g.m.quests, open = openFaculties(g);
  const slotKind = (/** @type {number} */ i) => (i === 0 ? ['weak'] : i === 1 ? ['beat'] : ['breadth', 'clean']);
  for (let i = 0; i < 3; i++) {
    const cur = q.list[i];
    if (!cur || !slotKind(i).includes(cur.k) || ((cur.k === 'weak' || cur.k === 'beat') && !open.includes(cur.f)) || (cur.k === 'breadth' && open.length < 3)) { q.seq++; q.list[i] = questMake(g, i); }
  }
  q.list.length = 3;
}
/** @param {any} g @param {number} i a free swap: never costs anything */
function questSwap(g, i) {
  questSync(g); i = i | 0; if (i < 0 || i > 2) return false;
  const q = g.m.quests, was = q.list[i]; q.seq++; q.list[i] = questMake(g, i, was.f || undefined); return true;
}
/** @param {any} q */
function questText(q) {
  const fn = FNAME(q.f), sec = Math.round(q.ratio * P.solveSec[Math.max(0, q.tier - 1)]);
  return ({
    weak: 'Practise ' + fn + ': solve ' + q.n + ' puzzles',
    beat: q.why === 'median' ? 'Beat your ' + fn + ' pace: finish a tier ' + q.tier + ' puzzle in under ' + sec + ' s' : 'Finish a tier ' + q.tier + ' ' + fn + ' puzzle in under ' + sec + ' s',
    breadth: 'Solve a puzzle in ' + q.n + ' different faculties',
    clean: q.n > 1 ? 'Solve ' + q.n + ' puzzles with no hints and no mistakes' : 'Solve a puzzle with no hints and no mistakes',
  })[q.k] || '';
}
const QWHY = /** @type {Record<string, string>} */ ({ slowest: 'Your slowest faculty right now', least: 'The faculty you have practised least', median: 'Faster than your recent median', par: 'Faster than the design time', swap: '' });
/** @param {any} g */
function questView(g) {
  questSync(g);
  return { done: g.m.quests.done, list: g.m.quests.list.map((/** @type {any} */ q, /** @type {number} */ i) => ({ i, k: q.k, f: q.f, text: questText(q), why: QWHY[q.why] || '', got: q.got, n: q.n, pct: Math.min(100, 100 * q.got / q.n), xp: q.xp })) };
}
/** Credit one finished solve to the quests; pays the XP of any it completes. @param {any} g @param {any} row @returns {{text: string, xp: number}[]} */
function questNote(g, row) {
  questSync(g);
  const q = g.m.quests, r = PF.ratio(row, P.solveSec), done = /** @type {{text: string, xp: number}[]} */ ([]);
  for (let i = 0; i < 3; i++) {
    const x = q.list[i];
    if (x.k === 'weak') { if (row.f === x.f) x.got++; }
    else if (x.k === 'beat') { if (row.f === x.f && row.tier >= x.tier && r !== null && r < x.ratio) x.got = 1; }
    else if (x.k === 'breadth') { if (!x.seen.includes(row.f)) { x.seen.push(row.f); x.got = x.seen.length; } }
    else if (x.k === 'clean') { if (!row.hints && !row.mistakes) x.got++; }
    if (x.got >= x.n) { done.push({ text: questText(x), xp: x.xp }); addXp(g, x.xp); q.done++; q.seq++; q.list[i] = questMake(g, i); }
  }
  return done;
}

// ---------- The Rift: an endless climb. It pays XP and a best floor and nothing else, so it cannot move the pace of the game ----------
/** @param {any} g */
const riftOpen = (g) => openFaculties(g).length >= P.cx.rift.openFacs;
/** Re-type the Rift record from an untrusted save. @param {any} m @param {any} raw */
function riftClean(m, raw) {
  const num = (/** @type {any} */ v) => { const x = Math.floor(Number(v)); return Number.isFinite(x) ? Math.max(0, Math.min(1e6, x)) : 0; };
  m.rift = raw && typeof raw === 'object' ? { best: num(raw.best), runs: num(raw.runs), floors: num(raw.floors) } : { best: 0, runs: 0, floors: 0 };
}
/** Start a climb. Counting the climb is all it does to the save. @param {any} g */
function riftBegin(g) {
  if (!riftOpen(g)) return null;
  g.m.rift.runs++;
  return { ...RF.newRun(P.cx.rift), n: g.m.rift.runs };
}
/** The floor a run is on: its spec, its time budget in seconds, and its puzzles (never the same faculty twice in a row, same floor and run give the same puzzles).
 *  @param {any} g @param {{floor: number, n: number}} run */
function riftFloor(g, run) {
  const c = P.cx.rift, spec = RF.floorSpec(run.floor, c), open = openFaculties(g), tier = g.s.tier;
  const r = PZ.createRng(mix(mix(g.m.seedBase, 0x51f7), run.n * 1009 + run.floor));
  /** @type {any[]} */ const pzs = []; let prev = '';
  for (let i = 0; i < spec.n; i++) {
    const pool = open.filter((/** @type {string} */ f) => f !== prev), f = (pool.length ? pool : open)[Math.floor(r() * (pool.length || open.length)) % (pool.length || open.length)];
    prev = f; pzs.push(buildPuzzle(g, f, tier, mix(mix(g.m.seedBase, run.n * 7919 + run.floor), i + 1)));
  }
  return { spec, budget: RF.budgetSec(spec, P.solveSec[tier - 1], c, !!g.m.set.riftRelax), pzs };
}
/** Close a floor. A cleared floor pays XP (and a bonus for a new best); a missed one costs a life; neither touches shards, gilded or the solve log.
 *  @param {any} g @param {any} run @param {{floor: number}} spec @param {boolean} ok */
function riftSettle(g, run, spec, ok) {
  const R = g.m.rift, c = P.cx.rift; let xp = 0, bonus = 0, newBest = false;
  if (ok) {
    xp = RF.xpFloor(spec.floor, c); R.floors++;
    if (spec.floor > R.best) { R.best = spec.floor; bonus = c.xpBest; newBest = true; }
    addXp(g, xp + bonus);
  }
  const next = RF.settle(run, ok);
  return { ok, xp, bonus, newBest, floor: spec.floor, run: { ...next, n: run.n }, over: next.over, best: R.best, titles: ok ? titleSync(g) : [] };
}

// ---------- Titles and Iri's Trial: names for what you have done, and a fight to watch. Cosmetic only: they pay nothing and unlock nothing ----------
/** @type {{id: string, name: string, how: string, ok: (v: {depth: number, rift: number, asc: number, quests: number, lvl: number}) => boolean}[]} */
const TITLES = [
  { id: 'd5', name: 'Spark-bearer', how: "Reach wave 5 in Iri's Battle", ok: (v) => v.depth >= 5 },
  { id: 'd10', name: 'Trialist', how: "Reach wave 10 in Iri's Battle", ok: (v) => v.depth >= 10 },
  { id: 'd15', name: 'Flame-tempered', how: "Reach wave 15 in Iri's Battle", ok: (v) => v.depth >= 15 },
  { id: 'd22', name: 'Unyielding', how: "Reach wave 22 in Iri's Battle", ok: (v) => v.depth >= 22 },
  { id: 'd35', name: 'Ember Warden', how: "Reach wave 35 in Iri's Battle", ok: (v) => v.depth >= 35 },
  { id: 'd50', name: 'Cinder Sovereign', how: "Reach wave 50 in Iri's Battle", ok: (v) => v.depth >= 50 },
  { id: 'r5', name: 'Rift Walker', how: 'Reach floor 5 of the Rift', ok: (v) => v.rift >= 5 },
  { id: 'r15', name: 'Rift Strider', how: 'Reach floor 15 of the Rift', ok: (v) => v.rift >= 15 },
  { id: 'r30', name: 'Rift Warden', how: 'Reach floor 30 of the Rift', ok: (v) => v.rift >= 30 },
  { id: 'r60', name: 'Rift Sovereign', how: 'Reach floor 60 of the Rift', ok: (v) => v.rift >= 60 },
  { id: 'a1', name: 'Ascended', how: 'Ascend once', ok: (v) => v.asc >= 1 },
  { id: 'a3', name: 'Thrice Risen', how: 'Ascend three times', ok: (v) => v.asc >= 3 },
  { id: 'q10', name: 'Dutiful', how: 'Finish 10 quests', ok: (v) => v.quests >= 10 },
  { id: 'q50', name: 'Tireless', how: 'Finish 50 quests', ok: (v) => v.quests >= 50 },
  { id: 'l25', name: 'Adept', how: 'Reach Level 25', ok: (v) => v.lvl >= 25 },
  { id: 'l60', name: 'Archivist', how: 'Reach Level 60', ok: (v) => v.lvl >= 60 },
];
const TITLE_IDS = TITLES.map((t) => t.id);
/** Re-type titles and the Battle record from an untrusted save. @param {any} m @param {any} raw */
function titlesClean(m, raw) {
  const r = raw && typeof raw === 'object' ? raw : {}, got = Array.isArray(r.titles) ? r.titles : [];
  m.titles = TITLE_IDS.filter((/** @type {string} */ id) => got.includes(id));
  m.title = typeof r.title === 'string' && m.titles.includes(r.title) ? r.title : '';
  m.battle = BT.clean(r.battle);
}
/** Award every title now earned. Titles are never taken back, and depth counts as the best Iri has reached, since a new run starts weaker. Returns the names just earned. @param {any} g @returns {string[]} */
function titleSync(g) {
  const v = { depth: g.m.battle.best, rift: g.m.rift.best, asc: g.m.ascensions | 0, quests: g.m.quests.done, lvl: g.m.cx.lvl };
  /** @type {string[]} */ const fresh = [];
  for (const t of TITLES) if (!g.m.titles.includes(t.id) && t.ok(v)) { g.m.titles.push(t.id); fresh.push(t.name); }
  if (fresh.length) g.m.titles = TITLE_IDS.filter((/** @type {string} */ id) => g.m.titles.includes(id));
  return fresh;
}
/** @param {any} g */
function titleView(g) {
  const got = g.m.titles, worn = got.includes(g.m.title) ? g.m.title : '';
  const w = TITLES.find((t) => t.id === worn);
  return { worn, wornName: w ? w.name : '', n: got.length, total: TITLES.length, list: TITLES.map((t) => ({ id: t.id, name: t.name, how: t.how, earned: got.includes(t.id), worn: t.id === worn })) };
}
/** Wear an earned title, or '' to wear none. @param {any} g @param {string} id */
function titleWear(g, id) { if (id !== '' && !(TITLE_IDS.includes(id) && g.m.titles.includes(id))) return false; g.m.title = id; return true; }
// ---------- Iri's Battle: a played fight. Pays Level XP once for each wave cleared for the first time, never for repeats ----------
// ---------- fight keys: one key per action, the arrows always move too ----------
/** The default fight keys. @type {Record<string, string>} */
const BIND_DEF = { up: 'w', down: 's', left: 'a', right: 'd', burst: 'b', pause: 'p', rite: 'r' };
const BIND_LABEL = { up: 'Move up', down: 'Move down', left: 'Move left', right: 'Move right', burst: 'Surgeburst', pause: 'Pause', rite: 'Cast a Rite' };
/** Keys the game already uses somewhere, so a fight key may not take them. */
const BIND_TAKEN = ['1', '2', '3', '?', 'j', 'h', 'n', ' ', 'enter', 'escape', 'tab'];
/** Whether one key is allowed for an action. Returns '' when it is, else the reason. @param {Record<string, string>} b @param {string} a @param {any} key */
function bindWhy(b, a, key) {
  const k = typeof key === 'string' ? key.toLowerCase() : ''; if (k.length !== 1 || k === ' ') return 'Use a single letter, number or symbol key.';
  if (BIND_TAKEN.includes(k)) return k.toUpperCase() + ' is already used elsewhere in the game.';
  for (const o of Object.keys(BIND_DEF)) if (o !== a && b[o] === k) return k.toUpperCase() + ' is already ' + BIND_LABEL[o] + '.';
  return '';
}
/** A saved key map made safe: any bad, repeated or reserved entry sends the whole map back to the defaults. @param {any} v */
function bindClean(v) {
  if (!v || typeof v !== 'object') return Object.assign({}, BIND_DEF);
  const out = /** @type {Record<string, string>} */ ({});
  for (const a of Object.keys(BIND_DEF)) out[a] = typeof v[a] === 'string' ? v[a].toLowerCase() : '';
  for (const a of Object.keys(BIND_DEF)) if (bindWhy(out, a, out[a])) return Object.assign({}, BIND_DEF);
  return out;
}
/** Give an action a new key. Returns {ok, msg}. @param {any} g @param {string} a @param {any} key */
function bindSet(g, a, key) {
  if (!Object.prototype.hasOwnProperty.call(BIND_DEF, a)) return { ok: false, msg: 'Unknown action.' };
  const why = bindWhy(bindClean(g.m.set.bind), a, key); if (why) return { ok: false, msg: why };
  g.m.set.bind = Object.assign(bindClean(g.m.set.bind), { [a]: String(key).toLowerCase() }); return { ok: true, msg: BIND_LABEL[a] + ' is now ' + String(key).toUpperCase() + '.' };
}
/** @param {any} g */
function bindReset(g) { g.m.set.bind = Object.assign({}, BIND_DEF); }
/** What a fresh fight is built from: the seed, the hero and the options. Kept apart so a replay can be built from the same three. @param {any} g */
function battleSetup(g) {
  return { seed: (g.m.seedBase ^ Math.imul(g.m.battle.runs + 1, 2654435761)) >>> 0, hero: BT.heroOf(g.s), opts: { loadout: g.m.set.transcribe ? loadoutOf(g).passives : null, ward: !!g.m.set.battleWard, calm: !!g.m.set.calm } };
}
/** Begin a run: a fresh fight seeded from the save and the run count, with the hero your six faculties make. @param {any} g @param {any} [setup] */
function battleNew(g, setup) {
  const u = setup || battleSetup(g), st = BT.create(u.seed, u.hero, u.opts);
  st.auto = !!g.m.set.battleAuto; st.kite = !!g.m.set.battleKite; return st;
}
/** Write what a run has done so far into the record and pay for new waves. Safe to call again and again: it only adds what is new since the last call. Returns what it paid.
 *  @param {any} g @param {any} st */
function battleBank(g, st) {
  const b = g.m.battle, k = st.banked || (st.banked = { kills: 0, bosses: 0, bursts: 0, evos: 0, levels: 0, secs: 0, counted: false, won: false });
  if (!k.counted) { k.counted = true; b.runs++; }
  for (const key of ['kills', 'bosses', 'bursts', 'evos', 'levels']) { const now = st.stats[key] | 0; b[key] += Math.max(0, now - k[key]); k[key] = Math.max(k[key], now); }
  const secs = Math.floor(st.t); b.secs += Math.max(0, secs - k.secs); k.secs = Math.max(k.secs, secs);
  if (st.won && !k.won) { k.won = true; b.wins++; }
  const reached = Math.min(BT.TUNE.end, st.wave), cleared = st.won ? BT.TUNE.end : reached - 1;
  if (reached > b.best) b.best = reached;
  let xp = 0; const fresh = []; while (b.paid < cleared) { b.paid++; xp += BT.waveXp(b.paid); fresh.push(b.paid); }
  let cin = 0; for (const wn of fresh) cin += 2 + (wn % 10 === 0 ? 4 : 0); g.m.wv.cinders = Math.min(WV.cinMax, g.m.wv.cinders + cin);
  { const m5 = fresh.filter((x) => x % 5 === 0).pop(); if (m5) chron(g, 'bt', "Iri's wave " + m5 + ' is cleared.'); }
  const chapters = wvSync(g);
  const ups = xp > 0 ? addXp(g, xp) : 0;
  return { xp, fresh, ups, cinders: cin, chapters, titles: titleSync(g), best: b.best };
}
/** The Battle card and window: your record, what each faculty lends Iri, and what the next new wave pays. @param {any} g */
function battleView(g) {
  const b = g.m.battle, hero = BT.heroOf(g.s);
  return { ...b, end: BT.TUNE.end, hero: BT.heroLines(hero), next: b.paid < BT.TUNE.end ? BT.waveXp(b.paid + 1) : 0, auto: !!g.m.set.battleAuto, done: b.paid >= BT.TUNE.end, lv: hero.lv };
}

// ---------- gift, achievements ----------
function dayKey(ms, tzMin) { return Math.floor((ms - tzMin * 60000) / 86400000); }
const giftReady = (g, day) => g.m.lastGift === null || g.m.lastGift < day;
const HATS = ['Star cap', 'Moon hood', 'Ember crest', 'Frost bow', 'Leaf crown', 'Comet pin'];
/** @param {any} s */
const lowFac = (s) => F.filter((x) => s.level[x] >= 1 && s.level[x] < P.maxLevel).sort((a, b) => s.level[a] - s.level[b])[0] || null;
// ---------- Today: streak (one grace day a week), three goals, a daily puzzle ----------
const STREAK_STEP = 0.02, STREAK_CAP = 7;            // gift shards +2% per streak day, capped at +14%; nothing else scales with the streak
/** @param {number} n */
const streakMult = (n) => 1 + STREAK_STEP * Math.min(Math.max(n | 0, 0), STREAK_CAP);
/** @param {any} g @param {number} day */
function streakView(g, day) {
  const st = g.m.streak;
  if (st.last === null || st.n <= 0) return { n: 0, best: st.best, state: 'none' };
  const gap = day - st.last;
  if (gap <= 0) return { n: st.n, best: st.best, state: 'kept' };
  if (gap === 1) return { n: st.n, best: st.best, state: 'open' };
  if (gap === 2 && st.grace !== Math.floor(day / 7)) return { n: st.n, best: st.best, state: 'grace' };
  return { n: 0, best: st.best, state: 'lost' };
}
/** @param {any} g @param {number} day */
function streakTouch(g, day) {
  const st = g.m.streak, v = streakView(g, day);
  if (st.last !== null && day <= st.last) return false;
  if (v.state === 'open') st.n++;
  else if (v.state === 'grace') { st.n++; st.grace = Math.floor(day / 7); }
  else st.n = 1;
  st.last = day; st.best = Math.max(st.best, st.n);
  return true;
}
/** @type {{k: string, n: number[], text: (n: number) => string, val: (g: any) => number, ok: (g: any) => boolean, abs?: boolean}[]} */
const GOALS = [
  { k: 'solve', n: [3, 4, 5], text: (n) => 'Solve ' + n + ' puzzles', val: (g) => g.s.ctr.solves, ok: () => true },
  { k: 'level', n: [2, 3], text: (n) => 'Raise your runes ' + n + ' levels', val: (g) => S.sumLevels(g.s), ok: (g) => F.some((/** @type {string} */ f) => g.s.level[f] >= 1 && g.s.level[f] < P.maxLevel) },
  { k: 'star3', n: [1, 2], text: (n) => 'Earn three stars ' + (n > 1 ? n + ' times' : 'once'), val: (g) => g.m.threes, ok: () => true },
  { k: 'gild', n: [1], text: () => 'Find a gilded shard', val: (g) => g.s.ctr.manualGilded, ok: (g) => g.s.tier >= P.gildedDropTierMin },
  { k: 'chain', n: [3, 4], text: (n) => 'Reach a chain of ' + n, val: (g) => g.s.chain, ok: (g) => g.s.ctr.solves >= 4, abs: true },
];
/** @param {any} g @param {number} day */
function todaySync(g, day) {
  let t = g.m.today;
  if (!t || t.day !== day) {
    const r = PZ.createRng(mix(g.m.seedBase, day * 13 + 5)), pool = GOALS.filter((x) => x.ok(g));
    /** @type {{k: string, n: number, base: number}[]} */ const goals = [];
    while (goals.length < 3 && pool.length) { const x = pool.splice(Math.floor(r() * pool.length), 1)[0]; goals.push({ k: x.k, n: x.n[Math.floor(r() * x.n.length)], base: x.abs ? 0 : x.val(g) }); }
    t = g.m.today = { day, goals, paid: false, daily: 0, dailyPaid: false, solves: g.s.ctr.solves };
  }
  if (g.s.ctr.solves > t.solves) streakTouch(g, day);
  return t;
}
/** The daily puzzle's faculty: among the open ones, fixed for the day once rolled. @param {any} g @param {number} day */
function dailyFacOf(g, day) {
  const t = g.m.today; if (t && t.day === day && t.fac && F.includes(t.fac)) return t.fac;
  const o = openFaculties(g), f = o[((day % o.length) + o.length) % o.length];
  if (t && t.day === day) t.fac = f;
  return f;
}
/** @param {any} g @param {number} day */
function todayView(g, day) {
  const t = todaySync(g, day);
  const goals = t.goals.map((/** @type {any} */ o) => { const d = /** @type {any} */ (GOALS.find((x) => x.k === o.k)), now = d.val(g), got = Math.max(0, Math.min(o.n, now - o.base)); return { k: o.k, text: d.text(o.n), got, n: o.n, done: got >= o.n }; });
  const all = goals.every((/** @type {any} */ x) => x.done);
  const v = streakView(g, day), hat = HATS[g.m.gifts % HATS.length];
  return { day, goals, all, paid: t.paid, canPay: all && !t.paid, reward: P.baseShards[g.s.tier - 1] * 3, streak: v, giftMult: streakMult(v.n), dailyFac: dailyFacOf(g, day), dailyStars: t.daily, dailyPaid: t.dailyPaid, teaser: { hat, mult: streakMult(v.state === 'kept' ? v.n : v.state === 'open' || v.state === 'grace' ? v.n + 1 : 1) } };
}
/** @param {any} g @param {number} day */
function payToday(g, day) {
  const v = todayView(g, day);
  if (!v.canPay) return null;
  const f = lowFac(g.s); if (f) g.s.shards[f] += v.reward;
  g.m.today.paid = true; post(g);
  return { f, shards: f ? v.reward : 0 };
}
/** @param {any} g @param {number} day @param {number} [nowMs] */
function startDaily(g, day, nowMs) {
  const t = todaySync(g, day), f = dailyFacOf(g, day), s = g.s;
  const key = /** @type {any} */ (PUZZLE_KEY)[f], gen = PZ.PUZZLES[key], seed = mix(0xC0DE5EED, day);
  let state = gen.generateState(s.tier, seed);
  const st = g.m.set, wantVariant = (key === 'stopwatch' && st.zen) || (key === 'gradient' && st.colour) || (key === 'pipe' && st.patterns) || (key === 'anagram' && st.dyslexia) || key === 'gates';
  if (wantVariant) state = gen.getAccessibleVariant(state, { zenMode: st.zen, openDyslexicFont: st.dyslexia });
  return { faculty: f, key, tier: s.tier, seed, state, input: gen.startInput ? gen.startInput(state) : {}, hints: 0, mistakes: 0, startedAt: nowMs || 0, done: false, daily: t.day };
}
/** @param {any} g @param {number} day */
function claimGift(g, day) {
  if (!giftReady(g, day)) return null;
  const s = g.s, tier = s.tier;
  const f = lowFac(s);
  const mult = streakMult(streakView(g, day).n);
  const shards = P.baseShards[tier - 1] * 5 * mult;
  if (f) s.shards[f] += shards;
  const hat = HATS[g.m.gifts % HATS.length];
  if (!g.m.hats.includes(hat)) g.m.hats.push(hat);
  g.m.lastGift = day; g.m.gifts++;
  post(g);
  return { f, shards: f ? shards : 0, hat };
}
const ACH = [
  ['rite1', 'Spell in the Margin', 'Solve your first Rite in a fight.', (g) => g.m.wv.riteWins >= 1],
  ['rite10', 'Fluent in Interruptions', 'Solve 10 Rites.', (g) => g.m.wv.riteWins >= 10],
  ['rite50', 'A Marginal Genius', 'Solve 50 Rites.', (g) => g.m.wv.riteWins >= 50],
  ['rite6', 'Six Voices', 'Solve a Rite of every faculty.', (g) => F.every((f) => g.m.wv.rf[f] > 0)],
  ['note1', 'Field Notes', 'Add your first Field Note.', (g) => F.some((f) => g.m.wv.notes[f] >= 1)],
  ['note10', 'A Well-Annotated Fire', 'Add 10 Field Notes in all.', (g) => F.reduce((a, f) => a + g.m.wv.notes[f], 0) >= 10],
  ['ask6', 'Every Question Answered', 'Answer all of Iri\'s Open Questions.', (g) => g.m.wv.qs.length >= QUESTIONS.length],
  ['chap4', 'Halfway Through the Story', 'Write four chapters of the Chronicle.', (g) => g.m.wv.chs.length >= 4],
  ['chap7', 'The Whole Story', 'Write every chapter of the Chronicle.', (g) => g.m.wv.chs.length >= CHAPTERS.length],
  ['first', 'First ink', 'Solve your first puzzle.', (g) => g.s.ctr.solves >= 1],
  ['three', 'Three stars', 'Earn three stars on a puzzle.', (g) => F.some((f) => g.m.stamps[f].length)],
  ['rune2', 'The rune wakes', 'Raise a rune to level 2.', (g) => F.some((f) => g.s.level[f] >= 2)],
  ['spell', 'First spell', 'Have a spell running.', (g) => g.s.spells.length > 0],
  ['scribe', 'A helper arrives', 'Get a Scribe familiar.', (g) => g.s.scribes.length > 0],
  ['chain', 'Full flourish', 'Reach a chain of six.', (g) => g.s.chain >= 6],
  ['resonance', 'In harmony', 'Make Spell Power.', (g) => g.s.lifeSP > 0],
  ['gilded', 'Something gold', 'Find a gilded shard.', (g) => g.s.ctr.manualGilded > 0],
  ['l5', 'Halfway scholar', 'Every rune at level 5.', (g) => F.every((f) => g.s.level[f] >= 5)],
  ['l10', 'Polymath', 'Every rune at level 10.', (g) => F.every((f) => g.s.level[f] >= P.maxLevel)],
  ['asc', 'Begin again', 'Ascend once.', (g) => g.m.ascensions >= 1],
];

// ---------- staged unlock: what is visible is a PURE function of the save, so an old save keeps everything it reached ----------
const GATE_L = 3;                                   // a faculty opens when the one before it reaches this level
const TAB_ORDER = ['solve', 'runes', 'script', 'library', 'codex'];
/** @param {any} g */
function isVeteran(g) { return (g.m.ascensions || 0) > 0 || (g.s.runs || 0) > 0 || (g.s.apBank || 0) > 0; }
/** The faculties on screen. Lexicon always; Calculus once Lexicon is inscribed; each later one when the one before reaches GATE_L.
 *  A faculty already inscribed stays open, and a veteran sees all six.
 *  @param {any} g @returns {string[]} */
function openFaculties(g) {
  const s = g.s; if (isVeteran(g)) return F.slice();
  return F.filter((/** @type {string} */ f, /** @type {number} */ i) => i === 0 || s.level[f] >= 1 || (i === 1 ? s.level[F[0]] >= 1 : s.level[F[i - 1]] >= GATE_L));
}
/** @param {any} g @returns {string[]} */
function openTabs(g) {
  const s = g.s, tp = g.m.tips || {}, vet = isVeteran(g), vis = (/** @type {string} */ k) => !!tp['V:' + k];
  const top = Math.max(...F.map((/** @type {string} */ f) => s.level[f])), nF = openFaculties(g).length;
  const codex = vet || vis('codex') || top >= 8;
  const libGrand = codex || vis('library') || s.tier >= 2 || s.scribes.length > 0;
  const scriptBase = vis('script') || (s.ctr.solves >= 3 && nF >= 3);
  const lib = libGrand || (scriptBase && (s.ctr.spellInsight >= 30 || shopView(g).some((/** @type {any} */ i) => i.can)) && (vis("script") || s.ctr.spellInsight >= 200));   // one new door at a time: the Scriptorium is looked at (or Insight has piled up) before the Library opens
  const script = scriptBase || lib, runes = script || vis('runes') || s.ctr.solves >= 1 || top >= 1;
  return TAB_ORDER.filter((t) => t === 'solve' || (t === 'runes' && runes) || (t === 'script' && script) || (t === 'library' && lib) || (t === 'codex' && codex));
}
/** Median of the player's last solves of a faculty at this tier, else the design assumption. @param {any} g @param {string} f */
function paceSec(g, f) {
  const a = g.m.log.filter((/** @type {any} */ l) => l.f === f && l.tier === g.s.tier).slice(-12).map((/** @type {any} */ l) => l.ms / 1000).sort((/** @type {number} */ x, /** @type {number} */ y) => x - y);
  return a.length >= 3 ? a[Math.floor(a.length / 2)] : P.solveSec[g.s.tier - 1];
}
/** Solves and seconds still needed to bring one rune to a level at the player's own pace (gilded gates ignored: only used below level 5).
 *  @param {any} g @param {string} f @param {number} target @returns {{solves: number, secs: number}} */
function levelPlan(g, f, target) {
  const s = g.s, per = P.baseShards[s.tier - 1] * P.shardScale * C.expectedStarMult(P), L = s.level[f];
  if (L >= target) return { solves: 0, secs: 0 };
  let need = 0; for (let l = Math.max(L, 1); l < target; l++) need += runeCost(l, P);
  const have = s.shards[f] + (L === 0 ? per : 0), solves = (L === 0 ? 1 : 0) + Math.ceil(Math.max(0, need - have) / per);
  return { solves, secs: Math.round(solves * paceSec(g, f)) };
}
/** @typedef {{ id: string, name: string, opens: string, why: string, done: (g: any) => boolean, prog: (g: any) => {have: number, need: number, unit: string, eta?: {solves: number, secs: number}}, next?: (g: any) => string }} Goal */
/** @param {string} f @param {number} t @returns {Goal['prog']} */
const lvl = (f, t) => (g) => ({ have: Math.min(t, g.s.level[f]), need: t, unit: 'levels', eta: levelPlan(g, f, t) });
const fn = (/** @type {string} */ f) => /** @type {any} */ (LABEL)[f];
/** The main line, in order. The first goal not yet done is the player's goal. @type {Goal[]} */
const GOAL_LINE = [
  { id: 'lex1', name: 'Solve a Lexicon puzzle', opens: 'Calculus, a second puzzle', why: 'Solving inscribes your first rune. Runes power every spell.', done: (g) => g.s.level.LEXICON >= 1, prog: (g) => ({ have: g.s.level.LEXICON >= 1 ? 1 : 0, need: 1, unit: 'puzzle', eta: levelPlan(g, 'LEXICON', 1) }) },
  { id: 'calc3', name: 'Ink Calculus to level 3', opens: 'Optics and the Scriptorium', why: 'Each new faculty opens when the one before it reaches level 3.', done: (g) => g.s.level.CALCULUS >= GATE_L, prog: lvl('CALCULUS', GATE_L) },
  { id: 'look', name: 'Visit the Scriptorium', opens: 'the Library', why: 'Spells turn your solves into Insight, even while you play. Insight buys upgrades.', done: (g) => !!g.m.tips['V:script'] || openTabs(g).includes('library'), prog: (g) => openTabs(g).includes('script') ? { have: 0, need: 1, unit: 'visit' } : { have: Math.min(3, g.s.ctr.solves), need: 3, unit: 'solves' } },
  { id: 'insight30', name: 'Earn 30 Insight from spells', opens: 'the Library', why: 'Your spells run by themselves and turn solves into Insight. Insight buys upgrades.', done: (g) => g.s.ctr.spellInsight >= 30 || g.s.tier >= 2 || g.s.scribes.length > 0, prog: (g) => ({ have: Math.min(30, Math.floor(g.s.ctr.spellInsight)), need: 30, unit: 'Insight' }) },
  { id: 'tier2', name: 'Unlock tier 2 puzzles', opens: 'bigger rewards and gilded shards', why: 'Tier 2 pays about two and a half times more shards, and can drop gilded shards.', done: (g) => g.s.tier >= 2, prog: (g) => ({ have: Math.min(P.tierUnlockInsight[1], Math.floor(g.s.insight)), need: P.tierUnlockInsight[1], unit: 'Insight' }) },
  { id: 'four', name: 'Ink the other four faculties to level 3', opens: 'Scribe familiars', why: 'Spells that mix three or more faculties earn Harmony, which is where the power is.', done: (g) => F.slice(2).every((/** @type {string} */ f) => g.s.level[f] >= GATE_L), prog: (g) => ({ have: F.slice(2).reduce((/** @type {number} */ a, /** @type {string} */ f) => a + Math.min(GATE_L, g.s.level[f]), 0), need: 4 * GATE_L, unit: 'levels' }) },
  { id: 'harmony', name: 'Mix three faculties in one spell', opens: 'Harmony 2.0 and Spell Power', why: 'A spell with three different runes reaches Harmony 2.0. Synth spells only make Spell Power from there.', done: (g) => bestHarmony(g.s).H >= P.synthMinHarmony || g.s.scribes.length > 0 || g.s.scribeSlots > 0 || isVeteran(g), prog: (g) => ({ have: Math.min(3, bestHarmony(g.s).U), need: 3, unit: 'faculties in one spell' }) },
  { id: 'scribe1', name: 'Hire your first Scribe', opens: 'progress while you are away', why: 'A Scribe solves puzzles slowly, even when you close the tab.', done: (g) => g.s.scribes.length > 0 || g.s.scribeSlots > 0, prog: (g) => ({ have: Math.min(P.scribeSlotInsight[0], Math.floor(g.s.insight)), need: P.scribeSlotInsight[0], unit: 'Insight' }) },
  { id: 'l8', name: 'Raise a rune to level 8', opens: 'the Codex', why: 'From level 5 each level also needs gilded shards. They drop from tier 2 puzzles.', done: (g) => Math.max(...F.map((/** @type {string} */ f) => g.s.level[f])) >= 8 || isVeteran(g), prog: (g) => ({ have: Math.min(8, Math.max(...F.map((/** @type {string} */ f) => g.s.level[f]))), need: 8, unit: 'levels' }) },
  { id: 'top', name: 'Ink all six runes to level 10', opens: 'Ascension', why: 'When every rune is at the top, you can Ascend for Axiom points.', done: (g) => F.every((/** @type {string} */ f) => g.s.level[f] >= P.maxLevel) || isVeteran(g), prog: (g) => ({ have: F.reduce((/** @type {number} */ a, /** @type {string} */ f) => a + g.s.level[f], 0), need: F.length * P.maxLevel, unit: 'levels' }) },
  { id: 'ascend', name: 'Ascend in the Codex', opens: 'a faster second run', why: 'You keep your Axioms and begin again, stronger.', done: (g) => (g.m.ascensions || 0) > 0, prog: () => ({ have: 0, need: 1, unit: 'ascension' }) },
];
/** The player's current goal with what / why / how much / what next. @param {any} g */
function goalView(g) {
  const i = GOAL_LINE.findIndex((d) => { try { return !d.done(g); } catch (e) { return false; } });
  if (i < 0) { const sum = F.reduce((/** @type {number} */ a, /** @type {string} */ f) => a + g.s.level[f], 0); return { id: 'again', n: GOAL_LINE.length, name: 'Climb again, faster', why: 'Axioms make each run quicker. Beat your last time.', have: sum, need: F.length * P.maxLevel, unit: 'levels', pct: Math.round(100 * sum / (F.length * P.maxLevel)), eta: null, opens: '', then: '' }; }
  const d = GOAL_LINE[i], p = d.prog(g), nx = GOAL_LINE[i + 1];
  return { id: d.id, n: i + 1, name: d.name, why: d.why, have: p.have, need: p.need, unit: p.unit, pct: Math.round(100 * Math.min(1, p.have / p.need)), eta: p.eta || null, opens: d.opens, then: nx ? nx.name : '' };
}
/** The seven acts, for the Journey list in Help: the destination is visible from minute zero, the doors open by earning. @param {any} g */
function journeyView(g) {
  const tabs = openTabs(g), nF = openFaculties(g).length;
  return [
    { n: 1, name: 'First Rune', open: true, line: 'Solve a puzzle and inscribe Lexicon.' },
    { n: 2, name: 'Second Voice', open: nF >= 2, line: 'Opens when Lexicon is inscribed: Calculus.' },
    { n: 3, name: 'The Six', open: nF >= 3, line: 'Opens at Calculus level ' + GATE_L + ': the other faculties arrive one at a time.' },
    { n: 4, name: 'Scriptorium', open: tabs.includes('script'), line: 'Opens at three solves with three faculties: spells you can arrange.' },
    { n: 5, name: 'Library', open: tabs.includes('library'), line: 'Opens at 30 Insight: upgrades, tier 2 and Scribes.' },
    { n: 6, name: 'Scribes and Gilded', open: g.s.tier >= 2 || g.s.scribes.length > 0, line: 'Opens with tier 2: gilded shards and familiars.' },
    { n: 7, name: 'Ascension', open: tabs.includes('codex'), line: 'Opens at a rune of level 8: ink all six to level 10, then Ascend.' },
  ];
}
function checkAch(g) { const out = []; for (const [k, name, , test] of /** @type {any[]} */ (ACH)) if (!g.m.ach[k] && test(g)) { g.m.ach[k] = 1; out.push(name); addXp(g, P.cx.xpAch); } return out; }

module.exports = {
  loadoutOf, riteBuild, riteDone, riteSecs, noteBuy, noteCost, weaveView, wvSync, CHAPTERS, WV, wvBlank, wvClean,
  xpNeed, rankOf, riftOpen, statsView, historyView, riftBegin, riftFloor, riftSettle, titleView, titleWear, titleSync, battleSetup, battleNew, BIND_DEF, BIND_LABEL, bindSet, bindReset, bindClean, battleBank, battleView, TITLES, buildPuzzle, profileView, questView, questSwap, questSync, questText, QK, ptsEarned, addXp, seedCx, cxView, attuneAdd, attuneRespec, attuneFree, ATT,
  VERSION, KEY, PITY_N, ACTIVE_WINDOW_MS, CHAIN_RESET_MS, PUZZLE_KEY, LABEL, GLYPH_TEXT, ACH, STAR_GILD,
  defaults, toJSON, fromJSON, startPuzzle, pzValid, pzHint, starsFor, finishPuzzle, pityQ, pityRate, gildedTarget, solveMult, flourishOf,
  tick, post, isActive, offline, runeView, levelRune, affordableRunes, shopView, buyItem, studyPrice, studyCost, studyFill, studyMax, studyBuyN, studyBuy, ringsOf, spellInfo, validateSpell,
  setSpell, spellSnap, spellRestore, autoCompose, suggestedSpells, engineView, bestHarmony, apGain, axiomView, buyAxiom, ascend, dayKey, giftReady, claimGift, streakView, streakTouch, streakMult, openFaculties, openTabs, goalView, journeyView, levelPlan, GOAL_LINE, GATE_L, isVeteran, todaySync, todayView, payToday, startDaily, STREAK_CAP, STREAK_STEP, checkAch, tierName, modSlotCount, mix,
};

};
/*<<< engine.js*/
/*>>> lessons.js*/
__defs["lessons"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Codex Omnia — first-hour curriculum. Pure: no DOM. The UI (game/ui5_lessons.js) renders what pick() returns.
// One beat = one idea + one verb, shown when the game state makes it matter, never as an opening wall of text.
// Persistence reuses G.m.tips (no save-format change): 'L:<id>' = seen, 'L:off' = lessons skipped, 'V:<tab>' = tab visited.
const E = require('./engine'), C = require('./core');
const P = C.P, F = /** @type {string[]} */ (C.FACULTIES);

const TAB_NAME = { solve: 'Solve', runes: 'Runes', script: 'Scriptorium', library: 'Library', codex: 'Codex' };
/** @param {any} s */
const inscribed = (s) => F.filter((f) => s.level[f] >= 1);
/** @param {any} g @param {string} t */
const visited = (g, t) => !!g.m.tips['V:' + t];
/** @param {string} t */
const nav = (t) => '#nav [data-t="' + t + '"]';
/** @param {any} g */
const canBuy = (g) => E.shopView(g).some((/** @type {any} */ i) => i.can);
/** @param {number} n */
const fmtX = (n) => (Math.round(n * 10) / 10).toString();

/** The five puzzles that open after Lexicon: faculty, name, how to play. */
const NEWPUZ = /** @type {[string, string, string][]} */ ([['CALCULUS', 'Mini Sudoku', 'Fill every row, column and 2 by 2 box with the numbers 1 to 4. Pick a cell, then a number. Numbers you were given cannot change.'], ['OPTICS', 'Pipe', 'Turn the tiles so one pipe runs from the left edge of the top tile to the right edge of the last tile. Blocked tiles stay empty.'], ['PERCEPTION', 'Shade sorting', 'Order the shades from darkest on the left to lightest on the right. Pick a tile, then pick another to swap them.'], ['CYBERNETICS', 'Logic gates', 'Switch the inputs ON or OFF so the final output turns ON. Each gate shows its own answer as you go.'], ['CHRONOS', 'Stopwatch', 'Press Stop while the moving marker is inside the green zone. A slower marker and wider zone are in Settings.']]);
// when: becomes relevant. done: the player already did / knows it (the beat is retired silently or on the next look).
// tabs: only shown on these tabs (stays pending elsewhere). sel(g,c): CSS selector to spotlight, or null.
/** @typedef {{ id: string, concept: string, optional?: boolean, chain?: boolean, tabs?: string[], when: (g: any, c: any) => boolean, done: (g: any, c: any) => boolean, sel: (g: any, c: any) => string | null, title: string, body: (g: any) => string }} Beat */
/** @type {Beat[]} */
const LESSONS = [
  { id: 'first-win', concept: 'stars', tabs: ['solve'], when: (g, c) => g.s.ctr.solves >= 1 && !!c.hasResult, done: (g) => g.s.ctr.solves >= 2,
    sel: () => null, title: 'Stars multiply shards',
    body: () => 'One star pays ' + fmtX(P.starMult[0]) + 'x, two stars ' + fmtX(P.starMult[1]) + 'x, three stars ' + fmtX(P.starMult[2]) + 'x. Using a hint, making three or more mistakes, or going slow each cost a star.' },
  { id: 'runes', concept: 'runes', when: (g) => g.s.ctr.solves >= 1 && F.some((f) => g.s.level[f] >= 1), done: (g) => visited(g, 'runes'),
    sel: () => nav('runes'), title: 'Shards raise your runes',
    body: () => 'Your shards have inscribed a rune on their own (you can switch that off on the Runes tab). Open Runes to see them.' },
  { id: 'variety', concept: 'faculties', optional: true, tabs: ['solve'], when: (g) => g.s.ctr.solves >= 2 && inscribed(g.s).length === 1, done: (g) => inscribed(g.s).length >= 2,
    sel: (g) => { const f = F.find((x) => g.s.level[x] === 0); return f ? '[data-act="play"][data-f="' + f + '"]' : null; }, title: 'Try a different faculty',
    body: () => 'Each faculty has its own puzzle. Spells that mix different faculties are far stronger, so inscribe a second one.' },
  { id: 'scriptorium', concept: 'spells', when: (g) => g.s.spells.length >= 1 && g.s.ctr.solves >= 3, done: (g) => visited(g, 'script'),
    sel: () => nav('script'), title: 'Your first spell is running',
    body: () => 'Your solves feed an engine room: spells turn Ink into Insight, even while you are away, and Insight buys harder puzzles. Open the Scriptorium to see it.' },
  { id: 'anatomy', concept: 'spells', chain: true, tabs: ['script'], when: (g) => g.s.spells.length >= 1 && visited(g, 'script'), done: () => false,
    sel: () => '#main .spell', title: 'Trigger, Effect, Modifiers',
    body: () => 'A spell has a Trigger (when it fires), an Effect (what it makes) and Modifiers (tweaks). The Engine panel shows what they earn: ' + P.tierUnlockInsight[1] + ' Insight unlocks tier 2.' },
  { id: 'ink', concept: 'ink', when: (g) => g.s.spells.length >= 1 && g.s.ctr.solves >= 2, done: () => false,
    sel: () => '#hud .chip-ink', title: 'Ink fuels your spells',
    body: () => 'Spells spend Ink and slow down when it runs low. Ink refills by itself, faster with Calculus and Optics, and holds more as your runes grow.' },
  { id: 'library', concept: 'insight', when: (g) => (canBuy(g) || g.s.ctr.spellInsight >= 30) && g.s.ctr.solves >= 3, done: (g) => visited(g, 'library'),
    sel: () => nav('library'), title: 'Spend your Insight',
    body: () => 'Insight buys upgrades: new glyphs, spell slots, harder puzzle tiers and Scribe familiars. A dot on a tab means something is ready.' },
  { id: 'tier2', concept: 'tiers', tabs: ['solve'], when: (g) => g.s.tier >= 2, done: () => false,
    sel: () => null, title: 'Tier 2 puzzles',
    body: () => 'Puzzles are now harder and pay about ' + fmtX(P.baseShards[1] / P.baseShards[0]) + 'x the shards. They can also drop gilded shards, which you will need soon.' },
  { id: 'gilded', concept: 'gilded', when: (g) => g.s.ctr.manualGilded > 0 || g.s.gilded >= 1, done: () => false,
    sel: () => '#hud .chip-gilded', title: 'A gilded shard',
    body: () => 'Rune levels ' + P.gildedFrom + ' to ' + P.maxLevel + ' need gilded shards. They only drop from puzzles at tier ' + P.gildedDropTierMin + ' or higher, and more stars means better odds.' },
  { id: 'scribe', concept: 'scribes', when: (g) => g.s.scribes.length >= 1, done: () => false,
    sel: (g, c) => (c && c.tab === 'runes' ? null : nav('runes')), title: 'A Scribe joined you',
    body: () => 'A Scribe familiar solves puzzles slowly by itself, always for one star. Find it on the Runes tab.' },
  { id: 'synth', concept: 'harmony', when: (g) => g.s.glyphs.has('SYNTH'), done: () => false,
    sel: () => null, title: 'Synth needs Harmony',
    body: () => 'Synth spells make Spell Power, but only when the spell mixes three or more different faculties (Harmony ' + P.synthMinHarmony.toFixed(1) + '). Mix faculties in one spell to switch it on.' },
  { id: 'sp', concept: 'spellpower', when: (g) => g.s.lifeSP > 0, done: () => false,
    sel: () => '#hud .chip-sp', title: 'Spell Power',
    body: () => 'Spell Power buys spell rings and Scribe slots 4 to 6 in the Library. Only Synth spells at high Harmony make it.' },
  { id: 'gate', concept: 'gilded', optional: true, tabs: ['solve'], when: (g) => F.some((f) => g.s.level[f] >= P.gildedFrom && g.s.level[f] < P.maxLevel && g.s.gilded < C.gildedNeed(g.s.level[f], P)), done: () => false,
    sel: () => null, title: 'Waiting on gilded shards',
    body: () => 'A rune at level ' + P.gildedFrom + ' or higher needs gilded shards as well as shards. Solve puzzles at tier ' + P.gildedDropTierMin + ' or higher to find them.' },
  { id: 'save', concept: 'save', when: (g) => g.s.ctr.solves >= 10 || g.s.t >= 600, done: () => false,
    sel: () => '[data-act="open-settings"]', title: 'Keep a copy of your game',
    body: () => 'Your game is saved only in this browser. Clearing browser data erases it, so download a save from Settings now and then.' },
  { id: 'codex', concept: 'codex', optional: true, when: (g) => E.openTabs(g).indexOf('codex') >= 0, done: (g) => visited(g, 'codex'),
    sel: () => nav('codex'), title: 'The Codex is open',
    body: () => 'Your grade, Iri the flame, your pace in each faculty and a record of every puzzle you have solved live here. Open any past puzzle to look at it again.' },
  { id: 'battle', concept: 'battle', optional: true, tabs: ['solve', 'runes', 'script', 'library', 'codex'], when: (g) => g.s.ctr.solves >= 8, done: (g) => g.m.battle.runs >= 1,
    sel: () => '#iri-chip', title: "Iri can fight",
    body: () => 'Click Iri, then Fight. Move her with W A S D, the arrows or a drag, and step out of red rings. Your runes lend her strength, you pick an upgrade at each level, and a new best wave pays Level XP once.' },
  ...NEWPUZ.map(([f, name, how]) => /** @type {Beat} */ ({ id: 'fac-' + f, concept: 'newpuzzles', tabs: ['solve'], when: (g) => E.openFaculties(g).indexOf(f) >= 0 && g.s.level[f] === 0, done: (g) => g.s.level[f] >= 1,
    sel: () => '[data-act="play"][data-f="' + f + '"]', title: 'A new puzzle: ' + name, body: () => how })),
  { id: 'away', concept: 'offline', when: (g) => g.s.t >= 900 && g.s.spells.length >= 1, done: () => false,
    sel: () => null, title: 'You can step away',
    body: () => 'Close the tab whenever you like. Spells and Scribes keep working for up to ' + Math.round(P.offlineCapSec / 3600) + ' hours at ' + Math.round(P.offlineRate * 100) + '% speed, and a report greets you on return.' },
];

// Every idea a newcomer needs inside the first hour, and the beat that teaches it. Exclusions are named, not forgotten.
// 'goal' is taught by the always-visible goal line, the coach and the pulsing first button; the dom group proves all three.
const STATIC = { goal: 'header goal line + coach + first-button cue (dom group, FIRST-MINUTE checks)' };
const CONCEPTS = ['goal', 'stars', 'runes', 'faculties', 'ink', 'spells', 'insight', 'tiers', 'gilded', 'scribes', 'harmony', 'spellpower', 'save', 'offline', 'codex', 'newpuzzles', 'battle'];
const EXCLUDED = { chain: 'Flourish chain: a small bonus, visible in the result line, not needed to progress', gift: 'Daily gift: self-explaining panel with its own button', axioms: 'Ascension: first reachable after about 8 hours, outside the first hour', stamps: 'Stamps: cosmetic, never needed to progress', hats: 'Hats: cosmetic, never needed to progress', keys: 'Keyboard: listed in Help and Settings' };

// The tab a beat teaches about: the beat waits until that door is open.
/** @type {Record<string, string>} */
const NEEDS = { codex: 'codex', scriptorium: 'script', anatomy: 'script', ink: 'script', synth: 'script', library: 'library', sp: 'library', scribe: 'library', runes: 'runes' };

// Pacing: after a beat is dismissed, the next waits this long in GAME time (active play), so ideas arrive one at a time.
const GAP_S = 75;
/** @param {any} g */
const on = (g) => !g.m.tips['L:off'];
/** @param {any} g @param {string} id */
const seen = (g, id) => !!g.m.tips['L:' + id];
/** @param {any} g @param {string} id @param {boolean=} quiet */
const mark = (g, id, quiet) => { g.m.tips['L:' + id] = 1; if (!quiet) g.m.tips['T:last'] = g.s.t; };
/** @param {any} g */
function skipAll(g) { g.m.tips['L:off'] = 1; }
/** @param {any} g */
function replay(g) { for (const k of Object.keys(g.m.tips)) if (/^[LVT]:/.test(k)) delete g.m.tips[k]; }
/** @param {any} g @param {string} tab */
function markVisit(g, tab) { g.m.tips['V:' + tab] = 1; }

// c: { tab, inPuzzle, hasResult, overlay }. Returns the first unseen beat that is relevant and visible now, or null.
// A beat the player has already made moot (done) is retired silently.
/** @param {any} g @param {any} c @returns {Beat | null} */
function pick(g, c) {
  if (!on(g) || c.overlay || (c.inPuzzle && !c.hasResult)) return null;
  for (const L of LESSONS) {
    if (seen(g, L.id)) continue;
    let w = false, d = false;
    try { d = !!L.done(g, c); w = !!L.when(g, c); } catch (e) { continue; }
    if (d) { mark(g, L.id, true); continue; }
    if (!w) continue;
    if (L.tabs && L.tabs.indexOf(c.tab) < 0) continue;
    if (NEEDS[L.id] && E.openTabs(g).indexOf(NEEDS[L.id]) < 0) continue;   // never teach a door that is still shut
    const last = g.m.tips['T:last'];
    if (!L.chain && typeof last === 'number' && g.s.t >= last && g.s.t - last < GAP_S) continue;   // too soon after the last lesson
    return L;
  }
  return null;
}
/** @param {Beat} L @param {any} g @param {any=} c */
const view = (L, g, c) => ({ id: L.id, title: L.title, body: L.body(g), sel: L.sel(g, c || {}) });

module.exports = { GAP_S, LESSONS, CONCEPTS, STATIC, EXCLUDED, TAB_NAME, on, seen, mark, skipAll, replay, markVisit, pick, view, visited };

};
/*<<< lessons.js*/
/*>>> music.js*/
__defs["music"] = function (/** @type {any} */ module, /** @type {any} */ exports, /** @type {any} */ require) {
'use strict';
// Background music as DATA: a pure note plan. The page plays it with Web Audio (ui1_base Mus); the gate checks it here, without a browser.
// Soft lofi: warm seventh and ninth chords on a detuned electric-piano pair, a slow swung groove, a round bass, a hush of vinyl and a brushed hat.
// Time is counted in steps (eighth notes), eight to a bar. Frequencies are Hz. A note may carry lp (a low-pass cut-off in Hz) and the type 'noise' (filtered hiss; f is its centre).

const PENT_MIN = [0, 3, 5, 7, 10], PENT_MAJ = [0, 2, 4, 7, 9];
const PROG = {
  MIN: [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]],     // i7  VImaj7  IIImaj7(9)  VII7
  MAJ: [[0, 4, 7, 11], [5, 9, 12, 16], [2, 5, 9, 12], [7, 11, 14, 17]],   // Imaj7  IVmaj7(9)  ii7  V7sus
  LYD: [[0, 4, 7, 11], [2, 6, 9, 12], [4, 7, 11, 14], [7, 11, 14, 18]],   // Imaj7  II7  iii7  V(9): the raised fourth keeps it floating
};
// Melody shapes over the scale degrees (0-4 low octave, 5-9 high octave, -1 rest). Mostly rests: lofi leaves room.
const PATS = [
  [4, -1, -1, 2, -1, -1, 3, -1],
  [-1, -1, 2, -1, 4, -1, -1, 1],
  [0, -1, 2, -1, 4, 2, -1, -1],
  [2, -1, -1, 4, -1, 5, -1, -1],
  [0, -1, -1, 2, 4, -1, 2, -1],
];

/** @typedef {{ root: number, bpm: number, scale: number[], prog: number[][], lead: string, pad: string, leadG: number, pats: number[], bass: boolean, tick: number, shimmer: boolean }} Mood */
/** @type {Record<string, Mood>} */
const MOODS = {
  hub:         { root: 110.00, bpm: 62, scale: PENT_MIN, prog: PROG.MIN, lead: 'sine',     pad: 'triangle', leadG: 0.07, pats: [0, 1, 4, 3], bass: false, tick: 0, shimmer: false },   // calm: between puzzles
  LEXICON:     { root: 146.83, bpm: 72, scale: PENT_MAJ, prog: PROG.MAJ, lead: 'triangle', pad: 'sine',     leadG: 0.08, pats: [2, 4, 3, 1], bass: false, tick: 0, shimmer: false },   // warm, plucked
  CALCULUS:    { root: 164.81, bpm: 66, scale: PENT_MIN, prog: PROG.MIN, lead: 'sine',     pad: 'sine',     leadG: 0.08, pats: [0, 4, 1, 4], bass: false, tick: 0, shimmer: false },   // thoughtful, sparse
  OPTICS:      { root: 174.61, bpm: 76, scale: PENT_MAJ, prog: PROG.LYD, lead: 'sine',     pad: 'sine',     leadG: 0.07, pats: [3, 0, 3, 2], bass: false, tick: 0, shimmer: true  },   // airy, bright
  PERCEPTION:  { root: 196.00, bpm: 80, scale: PENT_MAJ, prog: PROG.MAJ, lead: 'triangle', pad: 'triangle', leadG: 0.08, pats: [2, 2, 3, 0], bass: false, tick: 0, shimmer: false },   // flowing
  CYBERNETICS: { root: 110.00, bpm: 84, scale: PENT_MIN, prog: PROG.MIN, lead: 'triangle', pad: 'sine',     leadG: 0.07, pats: [2, 3, 2, 0], bass: true,  tick: 0, shimmer: false },   // steady, a little deeper
  CHRONOS:     { root: 130.81, bpm: 88, scale: PENT_MIN, prog: PROG.MIN, lead: 'sine',     pad: 'triangle', leadG: 0.07, pats: [4, 0, 4, 1], bass: true,  tick: 1, shimmer: false },   // a soft clock in the groove
};
const KEYS = Object.keys(MOODS);

const hz = (/** @type {number} */ root, /** @type {number} */ semis) => root * Math.pow(2, semis / 12);
const stepSec = (/** @type {string} */ key) => 60 / MOODS[key].bpm / 2;
/** Which mood plays now. @param {{ inPuzzle?: boolean, faculty?: string | null }} c */
const moodFor = (c) => (c && c.inPuzzle && c.faculty && MOODS[c.faculty] ? c.faculty : 'hub');
/** A fixed scatter of 0..1 from the bar and step, so the crackle is the same every loop. */
const scatter = (/** @type {number} */ bar, /** @type {number} */ step) => { const x = Math.sin((bar % 4) * 12.9898 + step * 78.233) * 43758.5453; return x - Math.floor(x); };
const SWING = 0.2;   // off-beat eighths land a fifth of a step late

/** The notes that START on one step. s = offset in steps from this step (under one), len in steps. Tier 1 is the keys, a lazy lead and vinyl hush; tier 2 adds a bass, tier 3 the soft kick and brushed hat, tier 4 a second voice and high sparkle.
 *  @param {string} key @param {number} tier @param {number} bar @param {number} step @returns {{ s: number, len: number, f: number, type: string, g: number, lp?: number }[]} */
function stepNotes(key, tier, bar, step) {
  const m = MOODS[key] || MOODS.hub, out = /** @type {{ s: number, len: number, f: number, type: string, g: number, lp?: number }[]} */ ([]), chord = m.prog[((bar % 4) + 4) % 4], sw = step % 2 ? SWING : 0;
  if (step === 0) chord.forEach((x, i) => {     // the electric piano: each key is a pair, one a hair sharp, so it breathes
    out.push({ s: i * 0.07, len: 8, f: hz(m.root * 2, x), type: m.pad, g: 0.032, lp: 1500 });
    out.push({ s: i * 0.07, len: 8, f: hz(m.root * 2, x) * 1.0035, type: 'sine', g: 0.016, lp: 1800 });
  });
  const bass = m.bass || tier >= 2;
  if (bass && (step === 0 || step === 3 || step === 4)) out.push({ s: step === 3 ? 0.2 : 0, len: step === 3 ? 1.5 : 3, f: hz(m.root, step === 3 ? chord[2] : chord[0]), type: 'sine', g: step === 3 ? 0.07 : 0.1, lp: 420 });
  const pat = PATS[m.pats[((bar % m.pats.length) + m.pats.length) % m.pats.length]], d = pat[step];
  if (d >= 0) {
    const semi = m.scale[d % 5] + 12 * Math.floor(d / 5), f = hz(m.root * 2, semi);
    out.push({ s: sw, len: 2.5, f, type: m.lead, g: m.leadG, lp: 1900 });
    if (m.shimmer) out.push({ s: sw + 0.5, len: 2, f: f * 2, type: 'sine', g: m.leadG * 0.4, lp: 3000 });
    if (tier >= 4 && step % 2 === 0) out.push({ s: sw, len: 2.5, f: f * Math.pow(2, 7 / 12), type: 'sine', g: m.leadG * 0.5, lp: 2200 });
  }
  if (tier >= 3) {
    if (step === 0 || step === 5) out.push({ s: step === 5 ? SWING : 0, len: 1, f: 62, type: 'sine', g: 0.12, lp: 160 });         // soft kick
    if (step % 2 === 1) out.push({ s: SWING, len: 0.5, f: 4000, type: 'noise', g: step === 5 ? 0.018 : 0.012 });                      // brushed hat on the swung off-beats
    if (step === 2 || step === 6) out.push({ s: 0, len: 0.6, f: 1800, type: 'noise', g: 0.02 });                                    // a rim of snare on two and four
  }
  if (m.tick) out.push({ s: sw, len: 0.2, f: 2400, type: 'triangle', g: 0.018, lp: 3000 });
  if (scatter(bar, step) > 0.82) out.push({ s: scatter(bar + 1, step) * 0.9, len: 0.12, f: 3600, type: 'noise', g: 0.006 });          // vinyl crackle
  if (tier >= 4 && step === 4 && bar % 2 === 1) out.push({ s: 0, len: 3, f: hz(m.root * 8, chord[3]), type: 'sine', g: 0.018, lp: 3600 });    // a high bell now and then
  return out;
}

/** Worst-case sum of note gains sounding together, over a long run of bars (a bound on the pre-master peak). @param {string} key @param {number} tier */
function peakBound(key, tier) {
  let worst = 0; const live = /** @type {{ end: number, g: number }[]} */ ([]);
  for (let t = 0; t < 8 * 16; t++) {
    const bar = Math.floor(t / 8), step = t % 8;
    for (const n of stepNotes(key, tier, bar, step)) live.push({ end: t + n.s + n.len, g: n.g });
    for (let i = live.length - 1; i >= 0; i--) if (live[i].end <= t) live.splice(i, 1);
    worst = Math.max(worst, live.reduce((a, n) => a + n.g, 0));
  }
  return worst;
}

module.exports = { MOODS, KEYS, stepSec, moodFor, stepNotes, peakBound, hz };

};
/*<<< music.js*/
/*>>> game/ui1_base.js*/
'use strict';
// ===== UI part 1: helpers, audio, effects, save, main loop =====
const E = require('./engine'), PZ = require('./puzzles'), C = require('./core'), S = require('./sim');
const { P, FACULTIES: F } = C;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FCOL = { LEXICON: '#f2c14e', CALCULUS: '#6fb1ff', OPTICS: '#ff8fa3', PERCEPTION: '#7ee0a5', CYBERNETICS: '#c9a0ff', CHRONOS: '#ffa86b' };
const FN = E.LABEL;
/** Optional haptics: off by default, silent when reduced motion is on, never throws. */
/** @param {number | number[]} p */
function buzz(p) { try { if (G && G.m.set.haptics && !document.body.classList.contains('rm') && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* unsupported */ } }
const todayKey = () => E.dayKey(Date.now(), new Date().getTimezoneOffset());
const RUNE = {
  LEXICON: 'M14 6 V34 M14 14 L28 6 M14 22 L28 14',
  CALCULUS: 'M7 33 L20 7 L33 33 M13 24 H27',
  OPTICS: 'M4 20 Q20 4 36 20 Q20 36 4 20 M20 14 A6 6 0 1 0 20.01 14',
  PERCEPTION: 'M14 20 A6 6 0 1 0 26 20 A6 6 0 1 0 14 20 M20 4 V10 M20 30 V36 M4 20 H10 M30 20 H36',
  CYBERNETICS: 'M7 8 H16 V16 H24 V24 H33 M7 32 H16 V24',
  CHRONOS: 'M10 6 H30 L20 20 L30 34 H10 L20 20 Z',
};
const runeSvg = (f, cls) => `<svg class="rune ${cls || ''}" viewBox="0 0 40 40" aria-hidden="true" focusable="false" style="--c:${FCOL[f]}"><path d="${RUNE[f]}"/></svg>`;
function fmt(n) {
  n = +n || 0; const a = Math.abs(n);
  if (typeof G !== 'undefined' && G && G.m.set.numfmt === 'full' && a < 1e15) return (a < 10 ? Math.round(n * 10) / 10 : Math.floor(n)).toLocaleString('en-US');
  if (a < 10) return (Math.round(n * 10) / 10).toString();
  if (a < 1e4) return Math.floor(n).toLocaleString('en-US');
  const u = ['K', 'M', 'B', 'T']; let i = -1, x = a; while (x >= 1000 && i < 3) { x /= 1000; i++; }
  return (n < 0 ? '-' : '') + x.toFixed(x < 100 ? 1 : 0) + u[i];
}
function dur(sec) { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60; return h ? h + ' h ' + m + ' min' : m ? m + ' min ' + s + ' s' : s + ' s'; }

let G = /** @type {any} */ (null);
const U = { lvlSig: '', lvlSeen: /** @type {number | null} */ (null), lvlRank: '', lessonId: /** @type {string | null} */ (null), lessonSel: /** @type {string | null} */ (null), lessonGap: 0, lessonT: 0, hudSig: '', moment: false, lvlF: /** @type {string | null} */ (null), undo: /** @type {string | null} */ (null), lessonMin: false, momentOpener: /** @type {any} */ (null), momentT: 0, tab: 'solve', screen: null, pz: /** @type {any} */ (null), result: /** @type {any} */ (null), rift: /** @type {any} */ (null), riftRes: /** @type {any} */ (null), bt: /** @type {any} */ (null), hist: { f: /** @type {string | null} */ (null), n: 20, at: -1 }, view: -1, editor: null, word: [], sel: -1, cur: 0, raf: 0, storageOK: true, sig: '', saveAt: 0, hop: {}, famT: {}, openT: /** @type {string[] | null} */ (null), openF: /** @type {string[] | null} */ (null) };

// ---------- accessibility helpers ----------
function announce(t) { const el = $('#live'); if (!el) return; el.textContent = ''; setTimeout(() => { el.textContent = t; }, 30); }
const RM = () => !!(G && (G.m.set.reduce === true || (G.m.set.reduce === null && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)));
function applyRM() { document.body.classList.toggle('rm', RM()); }
/** @param {string} msg @param {string} [key] @param {boolean} [now] show at once even over a window: the answer to what the person just did there (an error, a refusal) */
function toast(msg, key, now) {
  if (key) { if (G.m.tips[key]) return; G.m.tips[key] = 1; }
  if (U.screen && !now) { announce(msg); toastLog(msg); const q = U.toastQ = U.toastQ || [], k = toastKind(msg).k, i = q.findIndex((m) => toastKind(m).k === k); if (i >= 0) q.splice(i, 1); q.push(msg); while (q.length > 4) { let lo = 0; q.forEach((m, j) => { if (toastKind(m).pri < toastKind(q[lo]).pri) lo = j; }); q.splice(lo, 1); } return; }   // a window is open: say it now, show it when the window closes so it never covers the window
  toastLog(msg); showToast(msg); announce(msg);
}
/** What a toast is about, so a newer one of the same kind replaces it, and how much it matters (3 = story or a new door). @param {string} m */
function toastKind(m) {
  let x;
  if ((x = /^Level \d+/.exec(m))) return { k: 'lvl', pri: 1 };
  if ((x = /^(\w+) rune reached level/.exec(m))) return { k: 'rune:' + x[1], pri: 1 };
  if (/^New title/.test(m)) return { k: 'title', pri: 1 };
  if (/^Goal done/.test(m)) return { k: 'goal', pri: 2 };
  if (/chapter|opens|A new puzzle|Rite|Achievement/i.test(m)) return { k: 'hi:' + m, pri: 3 };
  return { k: 'm:' + m, pri: 2 };
}
/** Every toast is kept for this session, so one that slid away can be read in the Hall. @param {string} m */
function toastLog(m) { const L = U.toastLog = U.toastLog || []; if (L.length && L[L.length - 1].m === m) return; L.push({ m, at: Date.now() }); if (L.length > 60) L.shift(); }
function showToast(/** @type {string} */ msg) {
  const box = $('#toasts'); if (!box) return;
  const kd = toastKind(msg), old = /** @type {HTMLElement[]} */ ([...box.children]).find((c) => c.dataset.k === kd.k); if (old) old.remove();
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; el.dataset.k = kd.k; el.dataset.p = String(kd.pri); box.appendChild(el);
  while (box.children.length > 2) { const kids = /** @type {HTMLElement[]} */ ([...box.children]); let lo = kids[0]; for (const c of kids) if (+(c.dataset.p || 2) < +(lo.dataset.p || 2)) lo = c; lo.remove(); }
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 8000);
}
/** After a redraw, put the focus back on the control that replaces the one that had it (same action and target); a keyboard user keeps their place. @param {any} was */
function refocus(was) {
  if (!was || !was.dataset || !was.dataset.act) return;
  let sel = '[data-act="' + was.dataset.act + '"]';
  for (const k of ['f', 'id', 'k', 'n', 'i']) if (was.dataset[k] !== undefined) sel += '[data-' + k + '="' + String(was.dataset[k]).replace(/"/g, '') + '"]';
  const root = U.screen ? $('#overlay') : $('#main'), t = /** @type {HTMLElement | null} */ (root && root.querySelector(sel));
  if (t && !(/** @type {any} */ (t)).disabled) { t.focus({ preventScroll: true }); return; }
  const nx = root && [...root.querySelectorAll('[data-act="' + was.dataset.act + '"]')].find((e) => !(/** @type {any} */ (e)).disabled);   // the control went away (bought, used up): the next one of its kind, else the page body
  const to = /** @type {HTMLElement | null} */ (nx || (root && (U.screen ? root.querySelector('button') : root)));
  if (to) to.focus({ preventScroll: true });
}

/** Level chip parts: the text, the screen-reader label and the numbers behind them. */
function lvlParts() {
  const cx = G.m.cx, rank = E.rankOf(cx.lvl).name, free = E.attuneFree(G);
  return { cx, rank, free, sig: cx.lvl + ':' + rank + ':' + free,
    inner: hico('lvl') + '<span class="sr">Level </span><b>' + cx.lvl + '</b> <span class="rk rk-' + esc(rank.charAt(0)) + '">' + esc(rank) + '</span>' + (free > 0 ? '<span class="pts" aria-hidden="true">' + (free > 99 ? '99+' : free) + ' pts</span>' : ''),
    label: 'Codex level ' + cx.lvl + ', rank ' + rank + (free > 0 ? ', ' + free + ' points to spend' : '') + '. Open your status.' };
}
let titleAt = 0;
/** Award titles now earned and say so. Depth moves with rune levels and spells, which change without a click, so this also runs every ten seconds. @param {boolean} force */
function titleWatch(force) {
  if (!G) return;
  const now = performance.now(); if (!force && now - titleAt < 10000) return; titleAt = now;
  const f = E.titleSync(G); if (f.length) titleToast(f);
}
/** @param {string[]} names */
function titleToast(names) { if (!names.length) return; const t = 'New title: ' + names.join(', ') + '.'; setTimeout(() => { if (G) toast(t); }, 1500); save(); }   // delayed so the solve announcement is heard first
/** Keeps the Level chip current and says so when the Level or Rank rises. Runs every frame; touches the page only when something changed. */
function lvlWatch() {
  if (!G) return;
  const p = lvlParts(); if (U.lvlSig === p.sig) return;
  U.lvlSig = p.sig;
  const chip = $('#lvl-chip'); if (chip) { chip.innerHTML = p.inner; chip.setAttribute('aria-label', p.label); }
  if (U.screen === 'battle') { if (U.lvlSeen != null && p.cx.lvl > U.lvlSeen) announce('Codex level ' + p.cx.lvl + '.'); }   // never redraw the fight window, and a toast would sit on the arena
  else if (U.screen === 'status') { renderOverlay(); if (U.lvlSeen != null && p.cx.lvl > U.lvlSeen) announce('Level ' + p.cx.lvl + (p.rank !== U.lvlRank ? ', rank ' + p.rank : '')); }   // the open window shows it; a toast on top would hide the window
  else if (U.lvlSeen != null && p.cx.lvl > U.lvlSeen) {
    toast('Level ' + p.cx.lvl + (p.rank !== U.lvlRank ? ' and rank ' + p.rank + '!' : '.') + (p.free > 0 ? ' ' + p.free + ' point' + (p.free === 1 ? '' : 's') + ' to spend in your status.' : ''));
    if (chip) { chip.classList.add('pop'); setTimeout(() => chip.classList.remove('pop'), 900); }
  }
  U.lvlSeen = p.cx.lvl; U.lvlRank = p.rank;
}

// ---------- celebrations: three tiers, one queue ----------
// tier 1 = a pulse or count-up where the number changes; tier 2 = an achievement card in the toast stack; tier 3 = a skippable full-screen moment for rare firsts
const STAR_D = 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8l-5.3 2.8 1.1-6L3.4 9.4l6-.8z';
const CELE_BIG = ['three', 'gilded', 'l5', 'l10', 'asc'];
const celeQ = /** @type {{tier:number,title:string,text:string}[]} */ ([]);
let celeAt = 0;
/** @param {string[]} names */
function celebrateAch(names) {
  for (const nm of names) { const a = E.ACH.find((/** @type {any} */ x) => x[1] === nm); celeQ.push({ tier: a && CELE_BIG.indexOf(a[0]) >= 0 ? 3 : 2, title: nm, text: a ? a[2] : '' }); }
  celeTick();
}
/** A door opened: one card in the toast stack, named for what it holds. */
function unlockWatch() {
  const tabs = E.openTabs(G), facs = E.openFaculties(G);
  const prevT = U.openT, prevF = U.openF; U.openT = tabs; U.openF = facs;   // remember first: render() below runs bind() again
  if (prevT && prevF) {
    const nt = tabs.filter((/** @type {string} */ t) => prevT.indexOf(t) < 0), nf = facs.filter((/** @type {string} */ f) => prevF.indexOf(f) < 0);
    if (nt.length + nf.length > 2) celeQ.push({ tier: 2, title: 'More of the game opens', text: 'New sections and faculties are ready.' });
    else {
      const TXT = /** @type {Record<string, string[]>} */ ({ runes: ['The Runes tab opens', 'Raise your runes here.'], script: ['The Scriptorium opens', 'Arrange spells from your runes.'], library: ['The Library opens', 'Spend Insight on upgrades, tier 2 and Scribes.'], codex: ['The Codex opens', 'Ascension and Axioms live here.'] });
      for (const t of nt) if (TXT[t]) celeQ.push({ tier: 2, title: TXT[t][0], text: TXT[t][1] });
      for (const f of nf) celeQ.push({ tier: 2, title: FN[f] + ' opens', text: 'A new puzzle: ' + (/** @type {any} */ ({ sudoku: 'Mini Sudoku', pipe: 'Pipe rotation', gradient: 'Shade sorting', gates: 'Logic gates', stopwatch: 'Stopwatch' }))[E.PUZZLE_KEY[f]] + '.' });
    }
    if (nt.length || nf.length) { celeTick(); if (typeof renderNav === 'function') renderNav(); if (U.tab === 'solve' && !U.screen && !U.pz && !U.result) render(); }
  }
}
function celeTick() {
  if (!celeQ.length || U.moment || Date.now() < celeAt) return;
  if (U.rite || (U.screen === 'battle' && U.bt && U.bt.phase === 'fight')) return;   // a full-screen moment would freeze the fight under it
  const inPz = !!(/** @type {any} */ (U.pz) && !/** @type {any} */ (U.pz).done);
  const i = celeQ.findIndex((c) => c.tier === 2 || !inPz);          // a full-screen moment waits until the puzzle is over
  if (i < 0) return;
  const c = celeQ.splice(i, 1)[0];
  if (c.tier === 3) { showMoment(c); celeAt = Date.now() + 1500; } else { achCard(c); celeAt = Date.now() + 2800; }
}
/** @param {{title:string,text:string}} c */
function achCard(c) {
  const box = $('#toasts'); if (!box) return;
  const el = document.createElement('div'); el.className = 'toast ach';
  el.innerHTML = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_D}"/></svg><div><b>${esc(c.title)}</b><br><span class="mut">${esc(c.text)}</span></div>`;
  box.appendChild(el); while (box.children.length > 3) box.removeChild(box.firstChild);
  announce('Achievement: ' + c.title + '. ' + c.text); Snd.coin(); setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 5200);
}
/** @param {{title:string,text:string}} c */
function showMoment(c) {
  const host = $('#moment'); if (!host) return;
  U.moment = true; U.momentOpener = document.activeElement;
  const sparks = Array.from({ length: 14 }, (_, i) => `<i style="--a:${Math.round(i * 360 / 14)}deg;--d:${(i % 3) * 0.06}s"></i>`).join('');
  host.innerHTML = `<div class="moment" data-act="moment-close"><div class="moment-card" role="dialog" aria-modal="true" aria-labelledby="mo-h"><div class="rays" aria-hidden="true"></div><div class="sparks" aria-hidden="true">${sparks}</div><svg class="emblem" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_D}"/></svg><p class="mo-k">Achievement</p><h2 id="mo-h">${esc(c.title)}</h2><p>${esc(c.text)}</p><button class="primary" data-act="moment-close" data-focus>Continue</button></div></div>`;
  announce('Achievement: ' + c.title + '. ' + c.text); Snd.ascend();
  const b = host.querySelector('button'); if (b) b.focus();
  U.momentT = setTimeout(closeMoment, 12000);
}
function closeMoment() {
  if (!U.moment) return;
  clearTimeout(U.momentT); const host = $('#moment'); if (host) host.innerHTML = ''; U.moment = false; celeAt = Date.now() + 700;
  const op = U.momentOpener; U.momentOpener = null; if (op && op.focus && document.contains(op) && op !== document.body) op.focus({ preventScroll: true });
}
/** Counts a number up in place. The final text is already in the page, so a skipped frame never leaves a wrong number.
 * @param {Element|null} el @param {number} to @param {number} ms @param {string} pre @param {string} suf */
function countUp(el, to, ms, pre, suf) {
  if (!el || RM() || typeof requestAnimationFrame !== 'function' || !(to > 0)) return;
  const t0 = performance.now();
  const step = (/** @type {number} */ t) => { if (!el.isConnected) return; const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + fmt(k < 1 ? Math.round(to * e) : to) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
/** A short ring-and-glow on a card when something levels up. @param {Element|null} el */
function lvlBurst(el) { if (!el || RM()) return; el.classList.remove('lvlup'); void /** @type {any} */ (el).offsetWidth; el.classList.add('lvlup'); setTimeout(() => el.classList.remove('lvlup'), 1000); }

// ---------- audio (Web Audio synthesis, no files) ----------
const Snd = (() => {
  let ctx = null, master = null, sfx = /** @type {any} */ (null);
  const SC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];   // one pentatonic scale: any mix sounds consonant
  function ensure() {
    if (ctx) return ctx; const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); if (!AC) return null;
    try {
      ctx = new AC(); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.knee.value = 0; comp.ratio.value = 20; comp.attack.value = 0.002; comp.release.value = 0.15;
      master = ctx.createGain(); master.gain.value = 0.35; master.connect(comp); comp.connect(ctx.destination);
      sfx = softBus(ctx, master);
    } catch (e) { ctx = null; }
    return ctx;
  }
  const on = () => !!(G && G.m.set.sound);
  /** Every effect goes through one warm low-pass and a faint echo, so nothing is sharper than the music under it. Returns null where the host has no filters. @param {any} c @param {any} out */
  function softBus(c, out) {
    try {
      if (!c.createBiquadFilter) return null; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = 0.5; lp.connect(out);
      if (c.createDelay) { const dl = c.createDelay(1), fb = c.createGain(), lp2 = c.createBiquadFilter(), wet = c.createGain(); dl.delayTime.value = 0.34; fb.gain.value = 0.28; lp2.type = 'lowpass'; lp2.frequency.value = 1500; wet.gain.value = 0.16; lp.connect(dl); dl.connect(lp2); lp2.connect(fb); fb.connect(dl); lp2.connect(wet); wet.connect(out); }
      return lp;
    } catch (e) { return null; }
  }
  function tone(freq, at, len, type, gain, tail) {
    const c = ensure(); if (!c || !on()) return;
    try {
      const o = c.createOscillator(), g = c.createGain(), v = gain * (G.m.set.volume != null ? G.m.set.volume : 0.6), t0 = c.currentTime + at;
      o.type = type === 'square' || type === 'sawtooth' ? 'triangle' : (type || 'sine'); o.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(Math.max(0.0002, v), t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len + (tail || 0));
      o.connect(g); g.connect(sfx || master); o.start(t0); o.stop(t0 + len + (tail || 0) + 0.05);
    } catch (e) { /* audio is optional */ }
  }
  return {
    resume() { const c = ensure(); if (c && c.state === 'suspended') c.resume().then(() => Mus.update(), () => {}); else Mus.update(); },
    peek() { return ctx && master ? { c: ctx, out: master } : null; },
    /** The master switch: Sound off silences everything at once, effects and music, and anything already scheduled. */
    sync() { if (!ctx || !master) return; try { const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(on() ? 0.35 : 0, t); } catch (e) { /* audio is optional */ } },
    solve(f, stars) { const n = SC[F.indexOf(f)]; for (let k = 0; k < stars; k++) tone(n * [1, 1.25, 1.5][k], k * 0.1, 0.2, 'triangle', 0.55); },
    pip(n) { tone(SC[n % 6] * (n >= 6 ? 2 : 1), 0, 0.12, 'sine', 0.35); },
    bell() { tone(1318.5, 0, 0.1, 'sine', 0.5, 0.9); tone(1975.5, 0.04, 0.1, 'sine', 0.3, 0.7); },
    level(f, big) { const n = SC[F.indexOf(f)]; [1, 1.25, 1.5].forEach((m, k) => tone(n * m, k * 0.05, 0.4, 'sine', 0.5, 0.3)); if (big) tone(n * 2, 0.2, 0.6, 'triangle', 0.45, 0.5); },
    synth() { const c = ensure(); if (!c || !on()) return; [262, 330, 392, 523].forEach((fq, k) => tone(fq, k * 0.07, 0.15, 'sawtooth', 0.22, 0.25)); },
    tap() { tone(520, 0, 0.04, 'square', 0.18); },
    miss() { tone(180, 0, 0.14, 'sine', 0.4, 0.08); },
    coin() { tone(880, 0, 0.06, 'square', 0.2); tone(1320, 0.06, 0.1, 'square', 0.2, 0.1); },
    rustle() { tone(300, 0, 0.05, 'triangle', 0.15); tone(380, 0.05, 0.08, 'triangle', 0.15); },
    chord(fs) { (fs || F).forEach((f, k) => tone(SC[F.indexOf(f)] * (k > 2 ? 2 : 1), k * 0.12, 0.9, 'sine', 0.4, 0.9)); },
    ascend() { F.forEach((f, k) => tone(SC[k], k * 0.1, 1.2, 'sine', 0.4, 1.4)); tone(130.8, 0.8, 2, 'sine', 0.5, 1); },
    rite() { [392, 523, 659, 880].forEach((fq, k) => tone(fq, k * 0.07, 0.32, 'triangle', 0.35, 0.3)); },
    surgeEnd() { tone(440, 0, 0.22, 'sine', 0.22, 0.2); tone(330, 0.1, 0.3, 'sine', 0.2, 0.2); },
    chapter() { tone(1318.5, 0, 0.12, 'sine', 0.4, 0.9); tone(988, 0.1, 0.4, 'sine', 0.3, 0.8); tone(659, 0.2, 0.7, 'sine', 0.3, 1); },
    gift() { [523, 659, 784, 1046].forEach((fq, k) => tone(fq, k * 0.08, 0.25, 'triangle', 0.4, 0.2)); },
  };
})();

// ---------- background music (plays the pure plan in music.js; one track per mood, crossfaded) ----------
const Mus = (() => {
  const M = require('./music');
  let nbuf = /** @type {any} */ (null), nctx = /** @type {any} */ (null);
  /** Two seconds of hiss, made once per audio context. @param {any} c */
  function noiseBuf(c) { if (nbuf && nctx === c) return nbuf; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nbuf = b; nctx = c; return b; }
  let timer = 0, key = /** @type {string | null} */ (null), tier = 1, trk = /** @type {GainNode | null} */ (null), bus = /** @type {GainNode | null} */ (null), bar = 0, step = 0, nextT = 0;
  const vol = () => (G && typeof G.m.set.musicVol === 'number' ? G.m.set.musicVol : 0.5);
  const wanted = () => !!(G && G.m.set.sound && G.m.set.music && vol() > 0 && document.visibilityState !== 'hidden');
  /** @param {AudioContext} c @param {{ s: number, len: number, f: number, type: string, g: number, lp?: number }} n @param {number} at @param {number} ss */
  function note(c, n, at, ss) {
    try {
      const cc = /** @type {any} */ (c), dst = /** @type {GainNode} */ (/** @type {any} */ (trk)), g = c.createGain(), t0 = at + n.s * ss, len = n.len * ss;
      if (n.type === 'noise') {
        if (!cc.createBufferSource || !cc.createBuffer || !cc.createBiquadFilter) return;
        const src = cc.createBufferSource(), bp = cc.createBiquadFilter(); src.buffer = noiseBuf(cc); src.loop = true; bp.type = 'bandpass'; bp.frequency.value = n.f; bp.Q.value = 0.7;
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(n.g * 3, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len + 0.05);
        src.connect(bp); bp.connect(g); g.connect(dst); src.start(t0, Math.random()); src.stop(t0 + len + 0.1); return;
      }
      const o = c.createOscillator(), atk = n.f < 100 && n.len <= 1 ? 0.008 : Math.min(0.5, Math.max(0.01, len * 0.3));
      o.type = /** @type {OscillatorType} */ (n.type); o.frequency.setValueAtTime(n.f, t0); if (o.detune) o.detune.value = (Math.random() - 0.5) * 12;
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(n.g, t0 + atk); g.gain.setValueAtTime(n.g, t0 + Math.max(atk, len - 0.1)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len + 0.35);
      if (n.lp && cc.createBiquadFilter) { const f = cc.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = n.lp; f.Q.value = 0.3; o.connect(f); f.connect(g); } else o.connect(g);
      g.connect(dst); o.start(t0); o.stop(t0 + len + 0.4);
    } catch (e) { /* music is optional */ }
  }
  function pump() {
    const k = Snd.peek(); if (!k || !trk || !key) return; const c = k.c;
    while (nextT < c.currentTime + 0.5) {
      const ss = M.stepSec(key);
      for (const n of M.stepNotes(key, tier, bar, step)) note(c, n, nextT, ss);
      nextT += ss; step++; if (step >= 8) { step = 0; bar++; }
    }
  }
  function stop() {
    if (timer) { clearInterval(timer); timer = 0; }
    const k = Snd.peek(); if (bus && k) { const t = k.c.currentTime; bus.gain.cancelScheduledValues(t); if (G && G.m.set.sound) bus.gain.setTargetAtTime(0, t, 0.2); else bus.gain.setValueAtTime(0, t); }
    trk = null; key = null;
  }
  function update() {
    Snd.sync(); const k = Snd.peek();
    if (!k || k.c.state !== 'running' || !wanted()) { stop(); return; }
    const c = k.c, now = c.currentTime;
    if (!bus) {
      const nb = c.createGain(), cc = /** @type {any} */ (c); nb.gain.value = 0; let tail = /** @type {any} */ (nb);
      try {   // a warm roll-off and a slow echo, so the layers melt into one room
        if (cc.createBiquadFilter) { const w = cc.createBiquadFilter(); w.type = 'lowpass'; w.frequency.value = 4800; w.Q.value = 0.4; nb.connect(w); tail = w;
          if (cc.createDelay) { const dl = cc.createDelay(1), fb = c.createGain(), lp2 = cc.createBiquadFilter(), wet = c.createGain(); dl.delayTime.value = 0.43; fb.gain.value = 0.3; lp2.type = 'lowpass'; lp2.frequency.value = 1700; wet.gain.value = 0.22; w.connect(dl); dl.connect(lp2); lp2.connect(fb); fb.connect(dl); lp2.connect(wet); wet.connect(k.out); } }
      } catch (e) { tail = nb; }
      tail.connect(k.out); bus = nb;
    }
    const b = /** @type {GainNode} */ (/** @type {any} */ (bus));
    b.gain.setTargetAtTime(vol(), now, 0.3);
    const pz = /** @type {any} */ (U.pz), playing = !!(pz && !pz.done && U.tab === 'solve'), want = M.moodFor({ inPuzzle: playing, faculty: playing ? pz.faculty : null });
    tier = playing ? Math.max(1, Math.min(4, pz.tier | 0)) : 1;
    if (want !== key || !trk) {
      if (trk) { const old = trk; old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value, now); old.gain.linearRampToValueAtTime(0, now + 1.6); setTimeout(() => { try { old.disconnect(); } catch (e) { /* gone */ } }, 4500); }
      const t = trk = c.createGain(); t.gain.setValueAtTime(0, now); t.gain.linearRampToValueAtTime(1, now + 2); t.connect(b);
      key = want; bar = 0; step = 0; nextT = now + 0.15;
    }
    if (!timer) timer = setInterval(pump, 120);
    pump();
  }
  return { update, stop, get key() { return key; } };
})();

// ---------- effects ----------
function flash(el) { if (!el || !el.classList) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 800); }
function fly(fromEl, toEl, cls) {
  if (!fromEl || !toEl) return;
  if (RM() || !document.body.animate || !fromEl.getBoundingClientRect) { flash(toEl); return; }
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), d = document.createElement('div');
  d.className = 'fly ' + (cls || ''); d.style.left = (a.left + a.width / 2) + 'px'; d.style.top = (a.top + a.height / 2) + 'px'; document.body.appendChild(d);
  const an = d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.5)`, opacity: .9 }], { duration: 650, easing: 'cubic-bezier(.3,.7,.3,1)' });
  an.onfinish = () => { d.remove(); flash(toEl); };
}
function shake() { const b = $('#pzbox'); if (!b || RM()) return; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }

// ---------- persistence ----------
function probeStorage() { try { localStorage.setItem('codex-omnia:__co_probe', '1'); localStorage.removeItem('codex-omnia:__co_probe'); return true; } catch (e) { return false; } }
function save() { if (!G) return; if (!U.storageOK) return; try { localStorage.setItem(E.KEY, E.toJSON(G)); U.saveAt = Date.now(); const el = $('#savestate'); if (el) el.textContent = 'Saved'; } catch (e) { U.storageOK = false; banner(); } }
function load() { try { const t = localStorage.getItem(E.KEY); if (t) return E.fromJSON(t); } catch (e) { U.loadErr = String(e && e.message || e); } return null; }
function banner() {
  const el = $('#banner'); if (!el) return;
  el.innerHTML = U.storageOK ? '' : '<p><b>Saving is off in this browser</b> (private mode or blocked storage). Your progress will be lost when you close this tab. Open Help (the ? button) and use Download save to keep it.</p>';
  if (U.loadErr) el.innerHTML += `<p>Your last save could not be read (${esc(U.loadErr)}). A new game was started; your old data is still in the browser until you save.</p>`;
}

// ---------- coach: the always-visible next objective ----------
function objective() {
  const s = G.s, L = (f) => s.level[f];
  if (s.ctr.solves === 0) return { text: 'Start here: pick Lexicon and unscramble the letters into a word.', tab: 'solve', cta: 'Pick Lexicon', act: 'play', arg: 'LEXICON' };
  const aff = E.affordableRunes(G); if (aff.length && !G.m.set.autoLevel) return { text: 'You can raise ' + FN[aff[0]] + '. Open Runes and inscribe it.', tab: 'runes', cta: 'Open Runes' };
  const lowest = F.filter((f) => L(f) >= 1).sort((a, b) => L(a) - L(b))[0];
  if (E.openFaculties(G).some((f) => L(f) === 0) && s.level.LEXICON >= 1 && sumLv(s) < 6) { const nf = E.openFaculties(G).find((f) => L(f) === 0); if (nf) return { text: 'Inscribe another rune: solve a ' + FN[nf] + ' puzzle. More faculties make your spells stronger.', tab: 'solve', cta: 'Play ' + FN[nf], act: 'play', arg: nf }; }
  if (E.goalView(G).id === 'look' && E.openTabs(G).includes('script')) return { text: 'Open the Scriptorium to see the spells that turn your solves into Insight.', tab: 'script', cta: 'Open Scriptorium' };
  if (E.goalView(G).id === 'harmony') { const b = E.engineView(G).blocker, lib = /Library/.test(b); return { text: b || 'Let a spell mix three runes.', tab: lib ? 'library' : /Inscribe/.test(b) ? 'solve' : 'script', cta: lib ? 'Open Library' : /Inscribe/.test(b) ? 'Solve puzzles' : 'Open Scriptorium' }; }
  if (s.ctr.solves >= 3 && s.scribeSlots === 0 && E.openTabs(G).includes('library')) { const sc = E.shopView(G).find((i) => i.k === 'scribe1'); if (sc) return { text: sc.can ? 'You can afford your first Scribe familiar in the Library.' : 'Next: ' + (sc.lock || 'collect ' + sc.short + ' more Insight (spells make it)') + ' to get a Scribe familiar.', tab: 'library', cta: 'Open Library' }; }
  if (s.tier === 1 && E.openTabs(G).includes('library')) { const t2 = E.shopView(G).find((i) => i.k === 'tier2'); if (t2 && t2.can) return { text: 'Unlock tier 2 puzzles in the Library: they pay more and can drop gilded shards.', tab: 'library', cta: 'Open Library' }; }
  const gb = F.find((f) => L(f) >= 5 && L(f) < P.maxLevel && s.gilded < C.gildedNeed(L(f), P) && s.shards[f] >= C.runeCost(L(f), P));
  if (gb) return { text: 'You have the shards but need gilded ones. Solve tier 2 puzzles (or higher) to find them.', tab: 'solve', cta: 'Solve puzzles' };
  if (E.apGain(s) >= 1 && F.every((f) => L(f) >= P.maxLevel)) return { text: 'Every rune is at the top. Ascend in the Codex to begin again, stronger.', tab: 'codex', cta: 'Open Codex' };
  if (lowest) return { text: 'Raise ' + FN[lowest] + ' next. It is your lowest rune.', tab: 'solve', cta: 'Play ' + FN[lowest], act: 'play', arg: lowest };
  return { text: 'Solve any puzzle to keep growing.', tab: 'solve', cta: 'Solve' };
}
const sumLv = (s) => F.reduce((a, f) => a + s.level[f], 0);

// ---------- hud, binds ----------
// A resource appears when it first matters, so the first screen shows one number and each new one arrives with its lesson.
function hudShow() {
  const s = G.s;
  const sc = E.openTabs(G).includes('script');
  return { ink: sc, insight: sc && (s.insight > 0 || s.ctr.spellInsight > 0 || s.spells.length > 0 || s.tier > 1), sp: s.lifeSP > 0 || s.sp > 0, gilded: s.gilded > 0 || s.ctr.manualGilded > 0 || s.tier >= 2 || F.some((f) => s.level[f] >= C.P.gildedFrom - 1),
    ap: (s.apBank || 0) > 0 || (s.runs || 0) > 0 || G.m.ascensions > 0 };
}
/** Resource icons: each is drawn, never a word. The name stays for screen readers (.sr) and the tooltip. */
const HICO = {
  lvl: '<path d="M12 2.5l7.5 3.2v5.6c0 4.600-3.100 8.200-7.500 10.200-4.400-2-7.500-5.600-7.500-10.200V5.700z"/>',
  ink: '<defs><clipPath id="ink-drop"><path d="M12 3c3.400 4.200 6 7.200 6 10.700a6 6 0 01-12 0C6 10.200 8.600 7.200 12 3z"/></clipPath></defs><rect class="ink-level" data-ink-level x="0" y="24" width="24" height="0" clip-path="url(#ink-drop)"/><path d="M12 3c3.400 4.200 6 7.200 6 10.700a6 6 0 01-12 0C6 10.200 8.600 7.200 12 3z"/>',
  insight: '<path d="M2 12s3.800-6.500 10-6.500S22 12 22 12s-3.800 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  sp: '<path d="M13.500 2L4.500 13.500h6L9.500 22l9-11.500h-6z"/>',
  gilded: '<path d="M12 2.500l8 6.800-8 12.200-8-12.200z"/><path d="M4 9.300h16M9 9.300l3 12.200 3-12.200"/>',
  ap: '<path d="M12 3l9 16H3z"/><path d="M12 9.500v5M12 17h.01"/>',
};
/** @param {keyof typeof HICO} k */
const hico = (k) => `<svg class="hico hico-${k}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${HICO[k]}</svg>`;
function hudHtml() {
  const v = hudShow();
  return (v.ink ? `<span class="chip chip-ink" title="Ink">${hico('ink')}<span class="sr">Ink </span><b data-b="ink"></b><span class="sr" data-b="inkcap"></span></span>` : '')
    + (v.insight ? `<span class="chip chip-insight" title="Insight. Spells make it. Spend it in the Library">${hico('insight')}<span class="sr">Insight </span><b data-b="insight"></b></span>` : '')
    + (v.sp ? `<span class="chip chip-sp" title="Spell Power. Synth spells make it. Spend it in the Library">${hico('sp')}<span class="sr">Spell Power </span><b data-b="sp"></b></span>` : '')
    + (v.gilded ? `<span class="chip chip-gilded" title="Gilded shards. They gate rune levels 5 to 10">${hico('gilded')}<span class="sr">Gilded </span><b data-b="gilded"></b></span>` : '')
    + (v.ap ? `<span class="chip chip-ap" title="Axiom points to spend">${hico('ap')}<span class="sr">Axiom points </span><b data-b="ap"></b></span>` : '');
}
function bind() {
  const s = G.s;
  { const hv = JSON.stringify(hudShow()); if (hv !== U.hudSig) { U.hudSig = hv; const hud = $('#hud'); if (hud) hud.innerHTML = hudHtml(); lessonSpot(); } }
  unlockWatch();
  const v = { ink: fmt(s.ink), inkcap: ' of ' + fmt(S.inkCap(s, P)), insight: fmt(s.insight), sp: fmt(s.sp), gilded: String(Math.floor(s.gilded * 100) / 100 >= 10 ? Math.floor(s.gilded) : (Math.floor(s.gilded * 10) / 10)), ap: String(s.apBank || 0) };
  F.forEach((f) => { v['sh:' + f] = fmt(s.shards[f]); });
  $$('[data-b]').forEach((el) => { const x = v[el.getAttribute('data-b')]; if (x !== undefined && el.textContent !== x) el.textContent = x; });
  const w = $('[data-ink-level]'); if (w) { const f = Math.max(0, Math.min(1, s.ink / S.inkCap(s, P))), h = +(24 * f).toFixed(1); w.setAttribute('height', String(h)); w.setAttribute('y', String(24 - h)); }
  const sig = [E.affordableRunes(G).join(), E.shopView(G).filter((i) => i.can).map((i) => i.k).join(), Math.floor(s.gilded), s.scribes.length, s.spells.length, E.giftReady(G, E.dayKey(Date.now(), new Date().getTimezoneOffset())) ? 'g' : '', E.apGain(s) >= 1 ? 'a' : ''].join('|');
  if (sig !== U.sig) { U.sig = sig; if (!U.screen && !(U.pz && !U.pz.done && U.tab === 'solve') && ['runes', 'library', 'scribe', 'codex', 'script'].includes(U.tab)) render(); renderNav(); }
}

// ---------- main loop ----------
let lastSeen = 0;
function frame() {
  if (!G) return;
  const now = Date.now(); let gap = (now - (G.m.lastSeen || now)) / 1000;
  if (gap < 0) gap = 0;
  if (gap > 60) { doOffline(gap); G.m.lastSeen = now; return; }
  const active = E.isActive(G, now); let left = gap;
  while (left > 0.0001) { const d = Math.min(left, 5); E.tick(G, d, active); left -= d; }
  G.m.lastSeen = now;
  famHops(); watch(); bind(); iriSync(); lvlWatch(); riftWatch(); titleWatch(false);
  if (now - (U.lessonT || 0) > 1000) { U.lessonT = now; lessonRender(); }
  if (now - U.saveAt > 10000) save();
  E.todaySync(G, todayKey());
  const ach = E.checkAch(G); if (ach.length) celebrateAch(ach); celeTick();
}
function doOffline(gap) {
  const had = G.s.ctr.solves > 0;
  const rep = E.offline(G, gap); watchReset(); save(); if (had && gap > 90) iriEv('welcome', gap);
  if (had && gap > 90) { U.screen = 'eureka'; U.eureka = rep; renderOverlay(); Snd.chord(); countUp($('#eu-i'), rep.dInsight, 1200, '', ''); countUp($('#eu-sp'), rep.dSP, 1200, '', ''); countUp($('#eu-sc'), rep.dScribe, 1200, '', ''); } else bind();
}
function famHops() {
  const s = G.s; s.scribes.forEach((b, i) => {
    const cyc = P.scribeTimeFactor / (s.axioms.scribe ? 2 : 1) * P.solveSec[b.tier - 1], k = Math.floor(s.t / cyc);
    if (U.famT[i] !== undefined && k > U.famT[i]) { const el = $('#fam' + i); if (el && !RM()) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); } if (i === 0 && U.tab === 'runes') Snd.rustle(); }
    U.famT[i] = k;
  });
}

/*<<< game/ui1_base.js*/
/*>>> game/ui2_puzzles.js*/
'use strict';
// ===== UI part 2: the six puzzle renderers and their input =====
const PUZ = PZ.PUZZLES;

/** Put a built puzzle on screen. pre: words said before the usual announcement. @param {any} pz @param {string} [pre] */
function openPz(pz, pre) {
  if (U.raf) { cancelAnimationFrame(U.raf); U.raf = 0; }
  const f = pz.faculty;
  pz.t0 = performance.now();
  if (pz.key === 'sudoku') pz.sol = PUZ.sudoku.solve(pz.state).board;
  U.pz = pz; U.result = null; U.word = []; U.sel = -1; U.cur = 0; U.tab = 'solve'; U.hintMsg = '';
  Snd.resume(); render();
  announce((pre || '') + FN[f] + ' puzzle, tier ' + pz.tier + '. ' + promptFor(pz.key));
}
function beginPuzzle(f, daily) {
  const pz = daily ? E.startDaily(G, todayKey(), Date.now()) : E.startPuzzle(G, f, Date.now());
  U.rift = null; U.riftRes = null; U.rite = null;
  openPz(pz);
}
function promptFor(key) {
  return { anagram: 'Unscramble the letters into a word. Type the letters.', sudoku: 'Fill the grid so every row, column and 2 by 2 box holds 1 to 4. Arrow keys move, number keys fill.',
    pipe: 'Rotate tiles so a pipe runs from the left side of the top-left tile to the right side of the bottom-right tile. Enter rotates the tile.',
    gradient: 'Arrange the shades from darkest on the left to lightest on the right. Enter picks a tile, then Enter on another swaps them.',
    gates: 'Switch the inputs so the final output is ON. Number keys toggle inputs.', stopwatch: 'Press Space or the Stop button while the marker is inside the green zone.' }[key];
}
function winPuzzle() {
  const pz = U.pz; if (!pz || pz.done) return;
  if (U.rite) { riteWin(); return; }
  if (U.rift) { riftWin(); return; }
  if (U.raf) { cancelAnimationFrame(U.raf); U.raf = 0; }
  const ms = performance.now() - pz.t0;
  const before = E.runeView(G, pz.faculty).L, dk = todayKey(), doneBefore = new Set(E.todayView(G, dk).goals.filter((x) => x.done).map((x) => x.k));
  const res = E.finishPuzzle(G, pz, { ms, hints: pz.hints, mistakes: pz.mistakes }, Date.now());
  U.result = Object.assign(res, { f: pz.faculty, tier: pz.tier, ms, before });
  Snd.solve(pz.faculty, res.stars); buzz(res.stars === 3 ? [14, 50, 14] : 14);
  iriEv(res.gilded ? 'gilded' : res.stars >= 3 ? 'solve3' : res.stars === 2 ? 'solve2' : 'solve');
  if (res.gilded) { setTimeout(() => Snd.bell(), 350); setTimeout(() => buzz([24, 60, 24]), 350); }
  if (res.chain > 0) setTimeout(() => Snd.pip(res.chain - 1), 450);
  render();
  announce('Solved. ' + res.stars + ' star' + (res.stars > 1 ? 's' : '') + '. ' + fmt(res.shards) + ' ' + FN[pz.faculty] + ' shards' + (res.gilded ? ' and a gilded shard' : '') + '.' + (res.quests.length ? ' Quest done: ' + res.quests.map((/** @type {{text: string}} */ q) => q.text).join('; ') + '.' : ''));
  if (res.gilded) tipToast('A gilded shard! Rune levels 5 to 10 need these. They only drop from tier 2 or higher solves.', 'tip-gilded');
  if (res.newAch.length) celebrateAch(res.newAch);
  if (res.chapters && res.chapters.length) chapterToast(res.chapters);
  titleToast(res.titles);
  const tv = E.todayView(G, dk), newDone = tv.goals.filter((x) => x.done && !doneBefore.has(x.k));
  if (res.dailyBonus) toast('Daily puzzle done: +' + fmt(res.dailyBonus) + ' bonus shards.');
  if (newDone.length) { if (tv.canPay) toast('All three goals done. Claim your reward on the puzzle screen.'); else { const gm = 'Goal done: ' + newDone[0].text + '.'; toastLog(gm); announce(gm); } }   // one goal is progress, not news: it lives in the Today card and the Hall log
  countUp($('#res-shards'), res.shards, 800, '+', ' ' + FN[pz.faculty] + ' shards');
  setTimeout(() => {
    const from = $('#res-shards'), to = $('[data-b="sh:' + pz.faculty + '"]') || $('#hud');
    if (from) fly(from, $('#hud .chip'), '');
    if (res.gilded) fly($('#res-gilded'), $('[data-b=gilded]'), 'gilded');
  }, 50);
  save();
}
// ---------- the Rift: floors of timed puzzles. The clock stops while a window is open, and leaving costs nothing ----------
function riftEnter() {
  if (U.rift && !U.riftRes) return;   // a second tap on Start must not begin a second climb
  const run = E.riftBegin(G); if (!run) return;
  U.rift = { run, spec: null, budget: 0, pzs: [], i: 0, t0: 0, last: 0, warned: false, shown: -1 };
  riftFloor(); save();
}
function riftFloor() {
  const R = U.rift, fl = E.riftFloor(G, R.run);
  R.spec = fl.spec; R.budget = fl.budget; R.pzs = fl.pzs; R.i = 0; R.warned = false; R.shown = -1; U.riftRes = null;
  R.t0 = R.last = performance.now(); riftPuzzle();
}
function riftPuzzle() { const R = U.rift; openPz(R.pzs[R.i], 'Floor ' + R.spec.floor + ', puzzle ' + (R.i + 1) + ' of ' + R.spec.n + '. '); }
function riftWin() {
  const pz = U.pz, R = U.rift; stopRaf(); pz.done = true; Snd.solve(pz.faculty, 2); buzz(14);
  if (++R.i < R.spec.n) { riftPuzzle(); return; }
  riftEnd(true);
}
/** @param {boolean} ok */
function riftEnd(ok) {
  const R = U.rift; if (!R) return; stopRaf(); if (U.pz) U.pz.done = true; U.pz = null;
  const sec = (performance.now() - R.t0) / 1000, res = E.riftSettle(G, R.run, R.spec, ok);
  R.run = res.run; U.riftRes = { ...res, mods: R.spec.mods, sec: Math.min(sec, R.budget), budget: R.budget };
  if (ok) { Snd.gift(); buzz([14, 50, 14]); iriEv('solve3'); } else { Snd.miss(); iriEv('miss'); }
  render(); titleToast(res.titles);
  announce(ok ? 'Floor ' + res.floor + ' cleared. ' + (res.xp + res.bonus) + ' XP.' + (res.newBest ? ' A new best floor.' : '') : 'Time ran out on floor ' + res.floor + '. ' + (res.over ? 'This climb is over.' : res.run.lives + ' ' + (res.run.lives === 1 ? 'life' : 'lives') + ' left.'));
  save();
}
function riftLeave() { stopRaf(); U.pz = null; U.rift = null; U.riftRes = null; render(); { const b = $('[data-act="rift-start"]'); if (b) /** @type {HTMLElement} */ (b).focus({ preventScroll: true }); } announce('You left the Rift. Nothing was lost.'); }
function riftWatch() {
  const R = U.rift; if (!R || !U.pz || U.pz.done || U.riftRes) return;
  const now = performance.now(); if (U.screen) R.t0 += now - R.last; R.last = now;
  const left = Math.max(0, R.budget - (now - R.t0) / 1000), sec = Math.ceil(left);
  if (sec !== R.shown) {
    R.shown = sec; const i = $('#rift-i'), t = $('#rift-left'), b = $('#rift-pb');
    if (i) i.style.width = (100 * left / R.budget) + '%'; if (t) t.textContent = sec + ' s left'; if (b) b.setAttribute('aria-valuenow', String(sec));
    const bar = $('.rift-bar'); if (bar) bar.classList.toggle('low', left <= Math.min(10, 0.25 * R.budget));
  }
  if (!R.warned && left <= 10 && R.budget > 20) { R.warned = true; announce('10 seconds left.'); }
  if (left <= 0) riftEnd(false);
}
function missPuzzle(msg) { const pz = U.pz; if (!pz || pz.done) return; iriEv('miss'); pz.mistakes++; shake(); Snd.miss(); U.hintMsg = msg; announce(msg); const m = $('#pzmsg'); if (m) m.textContent = msg; }
function abandonPuzzle() { if (U.rite) { riteBack(false); return; } if (U.rift) { riftLeave(); return; } if (U.raf) { cancelAnimationFrame(U.raf); U.raf = 0; } U.pz = null; U.result = null; render(); }
function hintPuzzle() {
  const pz = U.pz; if (!pz || pz.done) return;
  if (U.rift) { announce('No hints in the Rift.'); return; }
  const h = E.pzHint(pz);
  if (pz.key === 'anagram') { const w = h.word; U.word = []; const used = new Set(); for (const ch of w) { const i = pz.state.letters.split('').findIndex((x, k) => x === ch && !used.has(k)); if (i >= 0) { used.add(i); U.word.push(i); } } }
  else if (pz.key === 'sudoku') pz.input = h;
  else if (pz.key === 'pipe') pz.input = h;
  else if (pz.key === 'gradient') pz.input = h;
  else if (pz.key === 'gates') pz.input = h;
  else if (pz.key === 'stopwatch') U.hintMsg = 'Hint: the green zone is brightest when the marker is inside it. Listen for the pip.';
  Snd.tap(); drawPuzzle(); checkWin();
  announce('Hint used. This puzzle will earn fewer stars.');
}
function checkWin() {
  const pz = U.pz; if (!pz || pz.done) return;
  if (pz.key === 'anagram') { if (U.word.length === pz.state.length) { const w = U.word.map((i) => pz.state.letters[i]).join(''); if (E.pzValid(pz, { word: w })) winPuzzle(); } return; }
  if (pz.key !== 'stopwatch' && E.pzValid(pz, pz.input)) winPuzzle();
}

// ---------- drawing ----------
function drawPuzzle() {
  const box = $('#pzbox'); if (!box || !U.pz || U.pz.done) return;
  const k = U.pz.key, html = { anagram: drawAna, sudoku: drawSudoku, pipe: drawPipe, gradient: drawGrad, gates: drawGates, stopwatch: drawSw }[k]();
  box.innerHTML = html + `<p id="pzmsg" class="mut" role="status">${esc(U.hintMsg || '')}</p>`;
  const f = box.querySelector('[data-focus]'); if (f && document.activeElement !== f) f.focus({ preventScroll: true });
  if (k === 'stopwatch') swLoop();
  pzFx();
}
function drawAna() {
  const st = U.pz.state, L = st.letters.split(''), used = new Set(U.word);
  const slots = Array.from({ length: st.length }, (_, i) => (U.word[i] != null ? `<span class="slot filled">${esc(L[U.word[i]])}</span>` : '<span class="slot"></span>')).join('');
  const tiles = L.map((ch, i) => `<button class="tile" data-act="ana-tile" data-i="${i}" ${used.has(i) ? 'disabled' : ''} aria-label="Letter ${esc(ch)}">${esc(ch)}</button>`).join('');
  return `<div class="ana ${G.m.set.dyslexia ? 'wide' : ''}"><p class="pz-prompt">Unscramble these ${st.length} letters into a word.</p>
<div class="slots" role="text" aria-label="Your word so far: ${esc(U.word.map((i) => L[i]).join(' ') || 'empty')}">${slots}</div>
<div class="tiles" data-focus tabindex="-1">${tiles}</div>
<div class="row"><button data-act="ana-back">Backspace</button><button data-act="ana-clear">Clear</button></div></div>`;
}
function anaAdd(i) {
  const pz = U.pz, st = pz.state; if (U.word.includes(i) || U.word.length >= st.length) return;
  U.word.push(i); Snd.tap(); drawPuzzle();
  if (U.word.length === st.length) {
    const w = U.word.map((x) => st.letters[x]).join('');
    if (E.pzValid(pz, { word: w })) winPuzzle(); else { missPuzzle('"' + w + '" is not a Codex word with those letters. Backspace and try again.'); }
  }
}
function drawSudoku() {
  const pz = U.pz, st = pz.state, b = pz.input.board;
  const dup = (r, c) => { const v = b[r][c]; if (!v) return false; for (let k = 0; k < 4; k++) { if (k !== c && b[r][k] === v) return true; if (k !== r && b[k][c] === v) return true; } const br = (r >> 1) << 1, bc = (c >> 1) << 1; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { if ((br + i !== r || bc + j !== c) && b[br + i][bc + j] === v) return true; } return false; };
  let cells = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const i = r * 4 + c, g = st.initial[r][c], v = b[r][c], bad = dup(r, c);
    cells += `<button data-act="su-cell" data-i="${i}" class="${g ? 'given' : 'mine'} ${U.cur === i ? 'cur' : ''} ${bad ? 'bad' : ''} ${c === 1 ? 'bx' : ''} ${r === 1 ? 'by' : ''}" ${U.cur === i ? 'data-focus' : ''} aria-label="Row ${r + 1} column ${c + 1}, ${v ? v : 'empty'}${g ? ', given' : ''}${bad ? ', repeats a number' : ''}">${v || ''}</button>`;
  }
  return `<p class="pz-prompt">Fill every row, column and 2 by 2 box with 1 to 4. Arrow keys move, number keys fill, 0 clears.</p><div class="su" role="group" aria-label="Sudoku grid">${cells}</div>
<div class="row">${[1, 2, 3, 4].map((n) => `<button data-act="su-num" data-n="${n}" aria-label="Put ${n}">${n}</button>`).join('')}<button data-act="su-num" data-n="0">Clear</button></div>`;
}
function suSet(v) {
  const pz = U.pz, st = pz.state, r = U.cur >> 2, c = U.cur & 3;
  if (st.initial[r][c]) { announce('That square is given.'); return; }
  pz.input.board[r][c] = v; Snd.tap();
  if (v && v !== pz.sol[r][c]) missPuzzle('That number does not fit the solution.'); else drawPuzzle();
  checkWin();
}
function pipeLit(st, rots) {
  const n = st.n, lit = new Set(); let cur = 0, entry = 3;
  for (let k = 0; k < n * n * 4 + 4; k++) {
    const c = PZ.conns(st.tiles[cur].type, rots[cur]); if (!c.includes(entry)) break; lit.add(cur);
    const exit = c[0] === entry ? c[1] : c[0]; if (cur === n * n - 1 && exit === 1) break;
    const r = ((cur / n) | 0) + PZ.DR[exit], cc = (cur % n) + PZ.DC[exit]; if (r < 0 || cc < 0 || r >= n || cc >= n) break;
    cur = r * n + cc; entry = (exit + 2) % 4;
  }
  return lit;
}
function drawPipe() {
  const pz = U.pz, st = pz.state, n = st.n, rots = pz.input.rots, lit = pipeLit(st, rots), E4 = [[50, 0], [100, 50], [50, 100], [0, 50]];
  let cells = '';
  for (let i = 0; i < n * n; i++) {
    const t = st.tiles[i], cn = PZ.conns(t.type, rots[i]);
    let path = '';
    if (t.type === 'S') path = `<path class="p" d="M${E4[cn[0]].join(' ')} L${E4[cn[1]].join(' ')}"/>`;
    else if (t.type === 'C') path = `<path class="p" d="M${E4[cn[0]].join(' ')} Q50 50 ${E4[cn[1]].join(' ')}"/>`;
    else path = '<path class="e" d="M30 30 L70 70 M70 30 L30 70"/>';
    if (lit.has(i) && t.type !== 'E') path += path.replace('class="p"', 'class="fl"');
    const desc = t.type === 'S' ? 'straight pipe' : t.type === 'C' ? 'bent pipe' : 'blocked tile';
    cells += `<button data-act="pipe-rot" data-i="${i}" class="${lit.has(i) ? 'lit' : ''} ${st.patternFill ? 'pat' : ''}" ${U.cur === i ? 'data-focus' : ''} aria-label="Row ${((i / n) | 0) + 1} column ${(i % n) + 1}, ${desc}${t.type !== 'E' ? ', ' + (['up and down', 'left and right'][rots[i] % 2] && t.type === 'S' ? ['up and down', 'left and right'][rots[i] % 2] : 'opens ' + cn.map((d) => ['up', 'right', 'down', 'left'][d]).join(' and ')) : ''}${lit.has(i) ? ', connected' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true">${path}</svg></button>`;
  }
  return `<p class="pz-prompt">Connect the left side of the top-left tile to the right side of the bottom-right tile. Enter rotates the tile.</p>
<div class="pipe" style="grid-template-columns:repeat(${n},minmax(0,1fr));max-width:${n * 74 - 4}px" role="group" aria-label="Pipe grid, ${n} by ${n}">${cells}<span class="io" style="left:-38px;top:24px">IN &rarr;</span><span class="io" style="right:-44px;bottom:24px">&rarr; OUT</span></div>`;
}
function pipeRot(i) {
  const pz = U.pz, t = pz.state.tiles[i]; U.cur = i; if (t.type === 'E') { announce('Blocked tile.'); return; }
  pz.input.rots[i] = (pz.input.rots[i] + 1) % 4; Snd.tap(); drawPuzzle(); checkWin();
}
function drawGrad() {
  const pz = U.pz, st = pz.state, o = pz.input.order;
  const tiles = o.map((id, pos) => {
    const t = st.tiles[id], lock = st.locked.includes(pos), rgb = t.rgb.map((x) => Math.round(x * 255)).join(',');
    return `<button data-act="gr-pick" data-i="${pos}" class="${U.sel === pos ? 'sel' : ''} ${U.cur === pos ? 'cur' : ''}" style="background:rgb(${rgb})" ${U.cur === pos ? 'data-focus' : ''} aria-pressed="${U.sel === pos}" aria-label="Position ${pos + 1}: lightness ${Math.round(t.Y * 100)} percent${lock ? ', fixed' : ''}${t.glyph ? ', mark ' + t.glyph : ''}">${t.glyph ? esc(t.glyph) : ''}${lock ? '<span class="lk">fixed</span>' : ''}</button>`;
  }).join('');
  return `<p class="pz-prompt">Order the shades from darkest on the left to lightest on the right. The two end tiles are fixed. Pick a tile, then pick another to swap.${st.glyph || st.ladder ? ' Roman numerals show the right order: I is darkest.' : ''}</p><div class="grad" role="group" aria-label="Shades">${tiles}</div>`;
}
function grPick(pos) {
  const pz = U.pz, st = pz.state; U.cur = pos;
  if (st.locked.includes(pos)) { announce('That tile is fixed.'); drawPuzzle(); return; }
  if (U.sel < 0) { U.sel = pos; Snd.tap(); drawPuzzle(); return; }
  if (U.sel === pos) { U.sel = -1; drawPuzzle(); return; }
  const o = pz.input.order; [o[U.sel], o[pos]] = [o[pos], o[U.sel]]; U.sel = -1; Snd.tap(); drawPuzzle(); checkWin();
}
function gateVal(st, ref, inp, memo) {
  if ('in' in ref) return inp[ref.in]; if (memo[ref.g] !== undefined) return memo[ref.g];
  const g = st.gates[ref.g], a = gateVal(st, g.ins[0], inp, memo); const v = g.type === 'NOT' ? 1 - a : g.type === 'AND' ? (a & gateVal(st, g.ins[1], inp, memo)) : (a | gateVal(st, g.ins[1], inp, memo)); memo[ref.g] = v; return v;
}
const refName = (r) => ('in' in r ? 'Input ' + (r.in + 1) : 'Gate ' + (r.g + 1));
function drawGates() {
  const pz = U.pz, st = pz.state, inp = pz.input.inputs, memo = {};
  const ins = inp.map((v, i) => `<button data-act="gate-in" data-i="${i}" aria-pressed="${v === 1}" ${i === U.cur ? 'data-focus' : ''}>Input ${i + 1}: <span class="badge ${v ? 'on' : 'off'}">${v ? 'ON' : 'OFF'}</span></button>`).join('');
  const rows = st.gates.map((g, i) => { const v = gateVal(st, { g: i }, inp, memo); const txt = g.type === 'NOT' ? 'NOT ' + refName(g.ins[0]) : refName(g.ins[0]) + ' ' + g.type + ' ' + refName(g.ins[1]); return `<div class="gate-row"><b>Gate ${i + 1}</b> = ${esc(txt)} <span class="badge ${v ? 'on' : 'off'}">${v ? 'ON' : 'OFF'}</span></div>`; }).join('');
  const out = gateVal(st, st.out, inp, {});
  return `<div class="gates"><p class="pz-prompt">Switch inputs so the final output (${esc(refName(st.out))}) is ON. Number keys toggle inputs.</p><div class="row">${ins}</div>${rows}<p><b>Output:</b> <span class="badge ${out ? 'on' : 'off'}">${out ? 'ON' : 'OFF'}</span></p></div>`;
}
function drawSw() {
  const st = U.pz.state, win = Math.round(st.zoneW * st.periodMs / 2);
  return `<p class="pz-prompt">${st.zen ? 'Zen mode: a slower marker and a wider zone. ' : ''}Press Space or Stop while the marker is inside the green zone (${win} ms wide).</p>
<div class="sw" role="img" aria-label="A marker sweeps back and forth. Stop it inside the green zone."><div class="zone" style="left:${(st.zoneStart * 100).toFixed(2)}%;width:${(st.zoneW * 100).toFixed(2)}%"></div><span class="zlab" style="left:${(st.zoneStart * 100 + 0.8).toFixed(2)}%">zone</span><div class="marker" id="swm"></div></div>
<div class="row"><button class="big primary" data-act="sw-stop" data-focus>Stop</button></div>`;
}
function swLoop() {
  const pz = U.pz; if (!pz || pz.key !== 'stopwatch' || pz.done) return;
  if (U.raf) cancelAnimationFrame(U.raf);
  let was = false;
  const step = () => {
    if (!U.pz || U.pz !== pz || pz.done) return;
    const t = performance.now() - pz.t0, pos = PZ.meterPos(pz.state, t), m = $('#swm');
    if (m) m.style.left = (pos * 100).toFixed(2) + '%';
    const inz = pos >= pz.state.zoneStart && pos <= pz.state.zoneStart + pz.state.zoneW;
    if (inz && !was) Snd.pip(4); was = inz;
    U.raf = requestAnimationFrame(step);
  };
  U.raf = requestAnimationFrame(step);
}
function swStop() {
  const pz = U.pz; if (!pz || pz.done || pz.key !== 'stopwatch') return;
  const t = performance.now() - pz.t0;
  if (E.pzValid(pz, { tMs: t })) winPuzzle(); else missPuzzle('Not quite. The marker comes round again.');
}

// ---------- keyboard ----------
function puzzleKey(e) {
  const pz = U.pz; if (!pz || pz.done || U.tab !== 'solve' || U.screen) return false;
  const k = e.key, t = e.target, tag = t && t.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return false;
  const inBox = !!(t && t.closest && t.closest('#pzbox'));
  const outsideButton = tag === 'BUTTON' && !inBox;
  if (outsideButton && (k === ' ' || k === 'Enter')) return false;     // a focused control outside the puzzle keeps its own Space and Enter
  if (G.m.set.keys && (k === 'h' || k === 'H') && !e.ctrlKey && !e.metaKey) { hintPuzzle(); return true; }
  if (k === 'Escape') { abandonPuzzle(); return true; }
  const arrows = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
  switch (pz.key) {
    case 'anagram': {
      if (k === 'Backspace') { U.word.pop(); drawPuzzle(); return true; }
      if (k === 'Delete') { U.word = []; drawPuzzle(); return true; }
      if (k.length === 1 && /[a-z]/i.test(k)) { const L = pz.state.letters.split(''), i = L.findIndex((c, x) => c === k.toUpperCase() && !U.word.includes(x)); if (i >= 0) anaAdd(i); else Snd.miss(); return true; }
      return false;
    }
    case 'sudoku': {
      if (k in arrows) { const d = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -4 : 4; const n = U.cur + d; if (n >= 0 && n < 16 && !(Math.abs(d) === 1 && ((U.cur >> 2) !== (n >> 2)))) U.cur = n; drawPuzzle(); return true; }
      if (/^[0-4]$/.test(k)) { suSet(+k); return true; }
      if (k === 'Backspace' || k === 'Delete') { suSet(0); return true; }
      return false;
    }
    case 'pipe': {
      const n = pz.state.n;
      if (k in arrows) { const d = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -n : n; const nx = U.cur + d; if (nx >= 0 && nx < n * n && !(Math.abs(d) === 1 && ((U.cur / n | 0) !== (nx / n | 0)))) U.cur = nx; drawPuzzle(); return true; }
      if (k === 'Enter' || k === ' ' || k === 'r' || k === 'R') { pipeRot(U.cur); return true; }
      return false;
    }
    case 'gradient': {
      if (k === 'ArrowLeft' || k === 'ArrowUp') { U.cur = Math.max(0, U.cur - 1); drawPuzzle(); return true; }
      if (k === 'ArrowRight' || k === 'ArrowDown') { U.cur = Math.min(pz.state.n - 1, U.cur + 1); drawPuzzle(); return true; }
      if (k === 'Enter' || k === ' ') { grPick(U.cur); return true; }
      return false;
    }
    case 'gates': {
      if (/^[1-9]$/.test(k) && +k <= pz.state.n) { U.cur = +k - 1; pz.input.inputs[U.cur] ^= 1; Snd.tap(); drawPuzzle(); checkWin(); return true; }
      return false;
    }
    case 'stopwatch': { if (k === ' ' || k === 'Enter') { swStop(); return true; } return false; }
  }
  return false;
}

/*<<< game/ui2_puzzles.js*/
/*>>> game/ui3_screens.js*/
'use strict';
// ===== UI part 3: screens (pure functions of state, returning markup) =====
const TABS = [['solve', 'Solve'], ['runes', 'Runes'], ['script', 'Scriptorium'], ['library', 'Library'], ['codex', 'Codex']];
/** @type {Record<string,string>} */
const TABICO = { solve: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', runes: 'M12 3v18M7 8l5 4 5-4M7 16l5-4 5 4', script: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM9 9h6M9 13h6', library: 'M4 4h6v16H4zM12 4h8v16h-8z', codex: 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8l-5.3 2.8 1.1-6L3.4 9.4l6-.8z' };
/** Three-letter faculty tags keep spell chips short; the full names stay in the accessible text. */
const FAB = { LEXICON: 'Lex', CALCULUS: 'Cal', OPTICS: 'Opt', PERCEPTION: 'Per', CYBERNETICS: 'Cyb', CHRONOS: 'Chr' };
const pips = (n, max) => `<span class="pips" role="img" aria-label="${n} of ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
const arc = (n) => `<span class="arc ${n >= 6 ? 'full' : ''}" role="img" aria-label="Flourish chain ${n} of 6">${Array.from({ length: 6 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

function familiar(f, i, hat) {
  const c = FCOL[f], v = F.indexOf(f);
  const ears = [`<path d="M14 18 L18 6 L24 16Z M46 18 L42 6 L36 16Z"/>`, `<circle cx="16" cy="12" r="6"/><circle cx="44" cy="12" r="6"/>`, `<path d="M12 22 L14 4 L26 16Z M48 22 L46 4 L34 16Z"/>`, `<path d="M18 14 L10 4 L26 10Z M42 14 L50 4 L34 10Z"/>`, `<rect x="12" y="4" width="8" height="16" rx="4"/><rect x="40" y="4" width="8" height="16" rx="4"/>`, `<path d="M20 12 L30 2 L40 12Z"/>`][v];
  return `<svg class="fam bob" id="fam${i}" viewBox="0 0 60 60" role="img" aria-label="${FN[f]} familiar${hat ? ' wearing ' + esc(hat) : ''}" style="animation-delay:${(i * 0.4).toFixed(1)}s"><g fill="${c}" stroke="#0007" stroke-width="1.5">${ears}<ellipse cx="30" cy="38" rx="20" ry="17"/></g><circle cx="23" cy="34" r="3.4" fill="#fff"/><circle cx="37" cy="34" r="3.4" fill="#fff"/><circle cx="23.8" cy="34.6" r="1.7" fill="#111"/><circle cx="37.8" cy="34.6" r="1.7" fill="#111"/><path d="M26 43 Q30 47 34 43" stroke="#111" stroke-width="1.6" fill="none"/>${hat ? '<path d="M18 22 L30 6 L42 22Z" fill="#fff" stroke="#0007"/><circle cx="30" cy="6" r="3" fill="#ffd166"/>' : ''}</svg>`;
}
/** Themed line icons for icon buttons (stroke follows the text colour). @param {string} n */
function ico(n) {
  const d = { edit: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18' }[n] || '';
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
}
function constellation(sp, info) {
  const n = sp.faculties.length, pts = [];
  for (let i = 0; i < n; i++) { const a = Math.PI * (0.9 + 1.2 * (n === 1 ? 0 : i / (n - 1))) * -1; pts.push([75 + 52 * Math.cos(a * 1) * (i === 0 ? 1 : 1), 62 + 38 * Math.sin(a)]); }
  const lines = pts.slice(1).map((p, i) => `<line x1="${pts[i][0].toFixed(1)}" y1="${pts[i][1].toFixed(1)}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`).join('') + (info.U >= 3 && n > 2 ? `<line x1="${pts[n - 1][0].toFixed(1)}" y1="${pts[n - 1][1].toFixed(1)}" x2="${pts[0][0].toFixed(1)}" y2="${pts[0][1].toFixed(1)}"/>` : '');
  const stars = pts.map((p, i) => `<circle class="st" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5.5" fill="${FCOL[sp.faculties[i]]}"/>`).join('');
  const pulse = pts.length > 1 && !RM() ? `<polyline class="pulse" fill="none" points="${pts.map((p) => p.map((x) => x.toFixed(1)).join(',')).join(' ')}"/>` : '';
  return `<svg class="cons ${info.U >= 3 ? 'bright' : ''}" viewBox="0 0 150 110" role="img" aria-label="Spell map with ${n} stars, ${info.U} different faculties">${lines}${pulse}${stars}</svg>`;
}

// ----- coach + gift -----
/** @param {number} secs */
function etaText(secs) { return secs < 45 ? 'under a minute' : secs < 5400 ? 'about ' + Math.max(1, Math.round(secs / 60)) + ' min' : 'about ' + (secs / 3600).toFixed(1) + ' h'; }
/** One goal, with what / how much / when / what it opens, and the single next step beneath it. */
function coachHtml() {
  const o = objective(), gv = E.goalView(G), inPz = !!(U.pz && !U.pz.done);
  const btn = inPz || (o.act === 'play' && U.tab === 'solve') || (U.tab === o.tab && o.act !== 'play') ? '' : o.act === 'play' ? `<button class="primary go pulse" data-act="play" data-f="${o.arg}">${esc(o.cta)}</button>` : `<button class="go" data-act="tab" data-t="${o.tab}">${esc(o.cta)}</button>`;
  const e = gv.eta && gv.eta.solves > 0 ? (gv.eta.solves === 1 ? 'one solve' : 'about ' + gv.eta.solves + ' solves') + ', ' + etaText(gv.eta.secs) : '';
  const meta = [e, gv.opens ? 'opens ' + gv.opens : ''].filter(Boolean).join(' \u00b7 ');
  const cnt = fmt(gv.have) + ' / ' + fmt(gv.need) + ' ' + gv.unit;
  return `<div class="coach goalcard" role="region" aria-label="Your goal: ${esc(gv.name)}" title="${esc(gv.why)}"><div class="gc-top"><small class="gc-tag">Goal ${gv.n}</small><b class="gc-name">${esc(gv.name)}</b></div>
<div class="gc-bar"><span class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="${gv.need}" aria-valuenow="${gv.have}" aria-label="Goal progress"><i style="width:${gv.pct}%"></i></span><small class="gc-n">${cnt}</small></div>
${meta ? `<small class="gc-meta">${esc(meta.charAt(0).toUpperCase() + meta.slice(1))}</small>` : ''}<small class="gc-why">${esc(gv.why)}</small>
<div class="gc-next"><b>Next:</b><span>${esc(o.text)}</span>${btn}</div></div>`;
}

// ----- solve -----
/** The Rift entry: best floor, what a climb is, and what it never does. */
function riftCardHtml() {
  const R = G.m.rift;
  return `<section class="panel rift-card" aria-label="The Rift"><div class="today-h"><h3>The Rift</h3><span class="tag">${R.best ? 'Best floor ' + R.best : 'Not entered yet'}</span></div>
<p class="mut" style="margin:.3rem 0">Climb floors of timed puzzles. Higher floors ask for more puzzles in a row and a tighter clock. No hints. Opening a window pauses the clock.</p>
<div class="today-f"><button data-act="rift-start"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 9-8 9-8-9z"/></svg><span class="bl">${R.runs ? 'Climb again' : 'Enter the Rift'}</span></button><small class="mut">Missing two floors ends a climb. It costs you nothing.${G.m.set.riftRelax ? ' Relaxed clocks are on.' : ''}</small></div></section>`;
}
/** The bar above a Rift puzzle: which floor, how many lives, and the clock as a bar and as words. */
function riftBarHtml() {
  const R = U.rift, sp = R.spec, left = Math.max(0, R.budget - (performance.now() - R.t0) / 1000), lives = R.run.lives;
  return `<div class="panel rift-bar" role="group" aria-label="Rift floor ${sp.floor}"><div class="rb-top"><b>Floor ${sp.floor}</b><span>Puzzle ${R.i + 1} of ${sp.n}</span><span class="lives" role="img" aria-label="${lives} ${lives === 1 ? 'life' : 'lives'} left">${'&#9670;'.repeat(lives)}</span></div>
<span class="gbar" id="rift-pb" role="progressbar" aria-valuemin="0" aria-valuemax="${Math.ceil(R.budget)}" aria-valuenow="${Math.ceil(left)}" aria-label="Time left on this floor"><i id="rift-i" style="width:${(100 * left / R.budget).toFixed(1)}%"></i></span><small id="rift-left">${Math.ceil(left)} s left</small>
${sp.mods.length ? `<small class="mut rb-mods">${esc(sp.mods.join(' / '))}</small>` : ''}</div>`;
}
/** After a floor: cleared or missed, what it paid, and the next step. Wording never blames. @param {any} r */
function riftResHtml(r) {
  const lives = r.run.lives, head = r.ok ? `Floor ${r.floor} cleared` : `Time ran out on floor ${r.floor}`;
  const paid = r.ok ? `<p><b>+${r.xp + r.bonus} XP</b>${r.newBest ? ' <span class="tag good">New best floor</span>' : ''}</p>` : '';
  const end = r.over ? `<p>That ends this climb. You reached floor ${r.floor}; your best is floor ${r.best}. Nothing is lost.</p>` : `<p class="mut">${lives} ${lives === 1 ? 'life' : 'lives'} left. ${r.ok ? '' : 'The climb goes on.'}</p>`;
  const sparks = r.ok ? '<div class="sparks" aria-hidden="true">' + Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg;--d:${(i % 3) * 0.05}s"></i>`).join('') + '</div>' : '';
  return `${coachHtml()}<div class="panel rift-res${r.ok ? ' cleared' : ''}" aria-live="polite">${sparks}<h3 style="margin-top:0">${head}</h3>${paid}<p class="mut">${Math.round(r.sec)} s of ${Math.round(r.budget)} s${r.mods.length ? ' &middot; ' + esc(r.mods.join(' / ')) : ''}</p>${end}
<div class="row">${r.over ? '<button class="primary" data-act="rift-start" data-focus>Climb again</button>' : '<button class="primary" data-act="rift-next" data-focus>Climb to floor ' + (r.floor + 1) + '</button>'}<button data-act="rift-leave">Leave the Rift</button></div></div>`;
}
/** Quests the last solve finished. @param {any} r */
function questDoneHtml(r) { return (r.quests || []).map((/** @type {{text: string, xp: number}} */ q) => `<p class="qdone"><span class="tag good">Quest done</span> ${esc(q.text)} <b>+${q.xp} XP</b></p>`).join(''); }
/** Three quests that read your own record: nothing expires, swapping is free, and nothing is ever taken away. @param {any} v */
function questsHtml(v) {
  const rows = v.list.map((/** @type {any} */ x) => `<li class="quest${x.got >= x.n ? ' done' : ''}"><div class="q-t"><span class="q-n">${esc(x.text)}</span>${x.why ? `<small class="mut">${esc(x.why)}</small>` : ''}</div><span class="gp" role="progressbar" aria-valuemin="0" aria-valuemax="${x.n}" aria-valuenow="${x.got}" aria-label="${esc(x.text)}"><i style="width:${x.pct}%"></i></span><span class="q-x">${x.got}/${x.n}</span><span class="tag">+${x.xp} XP</span><button class="ghost" data-act="quest-swap" data-i="${x.i}" aria-label="Swap quest: ${esc(x.text)}" title="Swap this quest. It costs nothing.">Swap</button></li>`).join('');
  return `<section class="panel quests" aria-label="Quests"><div class="today-h"><h3>Quests</h3><small class="mut">${v.done ? v.done + ' done. ' : ''}No timer, no penalty.</small></div><ul class="qlist">${rows}</ul></section>`;
}
/** @param {any} v */
function todayHtml(v) {
  const sv = v.streak, flame = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-9z"/></svg>';
  const note = /** @type {Record<string, string>} */ ({ kept: 'Streak kept for today.', open: 'Play today to keep it.', grace: 'Grace day: play today to keep it.' })[sv.state] || '';
  const chip = sv.n > 0 ? `<span class="streak ${sv.state}" role="img" aria-label="${sv.n}-day streak. ${note}" title="${note}">${flame}<b>${sv.n}</b><span class="mut"> day${sv.n === 1 ? '' : 's'}</span></span>` : '';
  const goals = v.goals.map((/** @type {any} */ x) => `<li class="goal${x.done ? ' done' : ''}"><span class="gt">${esc(x.text)}</span><span class="gp" role="progressbar" aria-valuemin="0" aria-valuemax="${x.n}" aria-valuenow="${x.got}" aria-label="${esc(x.text)}"><i style="width:${Math.round(100 * x.got / x.n)}%"></i></span><b class="gn">${x.done ? '&#10003;' : x.got + '/' + x.n}</b></li>`).join('');
  const dstars = v.dailyPaid ? `<span class="stars sm" aria-label="${v.dailyStars} of 3 stars today">${[0, 1, 2].map((i) => `<span class="${i < v.dailyStars ? '' : 'dim'}">&#9733;</span>`).join('')}</span>` : '<span class="tag">+bonus</span>';
  const pay = v.paid ? '<span class="tag good">Goals claimed</span>' : v.canPay ? `<button class="primary" data-act="pay-today">Claim ${fmt(v.reward)} shards</button>` : '';
  const tmw = `Tomorrow: the ${v.teaser.hat} for your familiar${v.teaser.mult > 1 ? ', and gift shards +' + Math.round((v.teaser.mult - 1) * 100) + '%' : ''}.`;
  return `<section class="panel today" aria-label="Today"><div class="today-h"><h3>Today</h3>${v.dailyPaid ? `<span class="tag good" aria-label="Daily puzzle done, ${v.dailyStars} of 3 stars">Daily done ${'&#9733;'.repeat(v.dailyStars)}</span>` : ''}${chip}</div><ul class="goals">${goals}</ul>
<div class="today-f">${v.dailyPaid ? '' : `<button class="play" data-act="daily" style="--c:${FCOL[v.dailyFac]}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span class="bl">Daily: ${FN[v.dailyFac]}</span>${dstars}</button>`}${pay}</div><p class="mut teaser">${tmw}</p></section>`;
}
function screenSolve() {
  const s = G.s;
  if (U.pz && !U.pz.done) {
    const pz = U.pz;
    return `${U.rift ? riftBarHtml() : U.rite ? riteBarHtml() : coachHtml()}<div class="panel"><div class="fhead">${runeSvg(pz.faculty)}<div><b>${FN[pz.faculty]}</b> &middot; tier ${pz.tier} (${E.tierName(pz.tier)})<br><span class="mut">${pz.key === 'stopwatch' ? 'Time never costs stars here; hints and many misses do.' : (U.rite ? 'No stars and no timer here. Hints are fine; nothing is lost.' : U.rift ? 'Beat the clock above. Hints are off here, and three or more mistakes cost a star.' : 'Solve within ' + P.solveSec[pz.tier - 1] * 1.5 + ' s for full stars. Hints cost a star.')}</span></div></div>
<div id="pzbox" role="group" aria-label="${FN[pz.faculty]} puzzle"></div>
<div class="row">${U.rift ? '' : `<button data-act="hint">Hint${G.m.set.keys ? ' (H)' : ''}</button>`}<button data-act="abandon" title="${U.rite ? 'Return to the fight. Nothing is lost.' : U.rift ? 'Leave the Rift. Nothing is lost.' : 'Choose another puzzle'}">${U.rite ? 'Back to the fight' : U.rift ? 'Leave the Rift' : 'Back to puzzles'}${G.m.set.keys ? " (Esc)" : ""}</button></div></div>`;
  }
  if (U.riftRes) return riftResHtml(U.riftRes);
  if (U.result) {
    const r = U.result, f = r.f, nx = nextFac(f);
    return `${coachHtml()}<div class="panel" aria-live="polite"><div class="fhead">${runeSvg(f)}<b>${FN[f]} solved</b></div>
<div class="stars" role="img" aria-label="${r.stars} of 3 stars">${[0, 1, 2].map((i) => `<span class="${i < r.stars ? '' : 'dim'}">&#9733;</span>`).join('')}</div>
<p><b id="res-shards">+${fmt(r.shards)} ${FN[f]} shards</b> ${r.gilded ? '<b id="res-gilded" class="tag good">+1 gilded shard' + (r.pityHit ? ' (lucky streak bonus)' : '') + '</b>' : ''} ${r.stamp ? '<span class="tag warn">New stamp</span>' : ''}</p>
${r.dailyBonus ? `<p><b>Daily puzzle bonus: +${fmt(r.dailyBonus)} ${FN[f]} shards</b></p>` : ''}<p>Flourish chain: ${arc(r.chain)} <span class="mut">${r.chain ? '+' + (r.chain * 5) + '% shards. Switch faculty to grow it.' : 'Switch to a different faculty to start a chain.'}</span></p>
${questDoneHtml(r)}<p class="mut">Time ${(r.ms / 1000).toFixed(1)} s${U.pz && U.pz.hints ? ', hints ' + U.pz.hints : ''}${U.pz && U.pz.mistakes ? ', mistakes ' + U.pz.mistakes : ''}.</p>
<div class="row">${nx !== f ? `<button class="primary" data-act="play" data-f="${nx}" data-focus>Next: ${FN[nx]}<span class="mut"> (lowest rune${r.chain || nx !== f ? ', grows your chain' : ''})</span></button><button data-act="play" data-f="${f}">Another ${FN[f]}</button>` : `<button class="primary" data-act="play" data-f="${f}" data-focus>Another ${FN[f]} puzzle</button>`}<button data-act="clear-result">Choose another faculty</button></div>${G.m.set.autoNext && !U.rift && !U.rite ? (U.autoStay && U.autoArmed === U.result ? '<p class="mut" id="auto-next" role="status">Staying here.</p>' : `<p class="mut" id="auto-next" role="status">Next puzzle in 2 seconds. <button class="quiet" data-act="auto-stay">Stay here</button></p>`) : ''}</div>`;
  }
  const day = E.dayKey(Date.now(), new Date().getTimezoneOffset()), gift = s.ctr.solves >= 1 && E.giftReady(G, day);
  const low = F.filter((/** @type {string} */ f) => s.level[f] >= 1).sort((/** @type {string} */ a, /** @type {string} */ b) => s.level[a] - s.level[b])[0];
  const todayCard = s.ctr.solves >= 3 ? todayHtml(E.todayView(G, day)) + questsHtml(E.questView(G)) : '';
  const openF = E.openFaculties(G), nxtF = F.find((/** @type {string} */ f) => openF.indexOf(f) < 0);
  const cards = openF.map((f) => {
    const L = s.level[f], first = s.ctr.solves === 0 && f === 'LEXICON';
    return `<div class="panel faculty-card pick" style="--c:${FCOL[f]}"><div class="fhead">${runeSvg(f)}<div><b>${FN[f]}</b><br><span class="mut">${L ? 'Rune level ' + L : 'Not yet inscribed'} &middot; ${E.PUZZLE_KEY[f] === 'anagram' ? 'Word anagram' : { sudoku: 'Mini Sudoku', pipe: 'Pipe rotation', gradient: 'Shade sorting', gates: 'Logic gates', stopwatch: 'Stopwatch' }[E.PUZZLE_KEY[f]]}</span>${f === low && s.ctr.solves > 0 ? '<br><span class="need">Your lowest rune.</span>' : ''}${f === 'CHRONOS' && G.m.set.zen ? '<br><span class="need">Zen mode is on.</span>' : ''}</div></div>
<button class="play ${first ? 'primary pulse' : ''}" data-act="play" data-f="${f}" ${first ? 'data-focus' : ''}><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span class="bl">Solve a ${FN[f]} puzzle</span></button></div>`;
  }).join('') + (nxtF ? `<div class="panel faculty-card pick locked" style="--c:${FCOL[nxtF]}"><div class="fhead">${runeSvg(nxtF)}<div><b>${FN[nxtF]}</b><br><span class="mut">Opens when ${F.indexOf(nxtF) === 1 ? FN[F[0]] + ' is inscribed' : FN[F[F.indexOf(nxtF) - 1]] + ' reaches level ' + E.GATE_L}.</span></div></div></div>` : '');
  return `${coachHtml()}${gift ? `<div class="ribbon"><span><b>A daily gift is waiting.</b></span><button class="primary" data-act="gift">Open it</button></div>` : ''}${todayCard}${E.riftOpen(G) ? riftCardHtml() : ''}${s.ctr.solves === 0 && LS.on(G) ? '<p class="mut veteran">Played idle games before? <button class="quiet" data-act="lesson-skip">Turn off lessons</button> and learn by doing. The goal bar still points the way.</p>' : ''}<h2>Choose a puzzle</h2><p class="mut">Tier ${s.tier} (${E.tierName(s.tier)}). Each faculty has its own puzzle. Solving pays shards for that faculty's rune.${openF.length < F.length ? ' <span class="opencount">' + openF.length + ' of ' + F.length + ' faculties open.</span>' : ''}</p><div class="grid">${cards}</div>${solveBattleHtml()}`;
}

// ----- runes -----
function screenRunes() {
  const s = G.s;
  const cards = E.openFaculties(G).map((f) => {
    const v = E.runeView(G, f);
    const status = v.L === 0 ? '<span class="need">Solve one puzzle to inscribe this rune.</span>' : v.L >= P.maxLevel ? '<span class="tag good">Highest level</span>' : `<p class="need">Next level: <b>${fmt(s.shards[f])}</b> / ${fmt(v.cost)} shards${v.gn ? ` &middot; gilded <b>${Math.floor(s.gilded)}</b> / ${v.gn}` : ''}</p>${v.can ? '' : `<p class="need">${esc(v.reasons.join('; '))}</p>`}`;
    return `<div class="panel faculty-card" style="--c:${FCOL[f]}"><div class="fhead">${runeSvg(f, U.lvlF === f ? 'inking' : '')}<div><b>${FN[f]}</b> &middot; level ${v.L}<br><span class="mut">Power ${v.power.toFixed(1)}&times; &middot; tier mastered ${v.mastered}</span></div></div>
<p>${pips(v.L, P.maxLevel)}</p>${status}${v.L >= 1 && v.L < P.maxLevel ? `<button class="${v.can ? 'primary' : ''}" data-act="level" data-f="${f}" ${v.can ? '' : 'disabled'}>Inscribe level ${v.L + 1}</button>` : ''}<p class="mut" style="margin-bottom:0">Shards held: <b data-b="sh:${f}"></b></p></div>`;
  }).join('');
  const fam = s.scribes.length ? s.scribes.map((b, i) => `<div class="fhead">${familiar(b.f, i, G.m.hats[i % Math.max(1, G.m.hats.length)] && G.m.hats[i % G.m.hats.length])}<span>${FN[b.f]} Scribe<br><span class="mut">tier ${b.tier}, one star, ${E.tierName(b.tier)}</span></span></div>`).join('') : '<p class="mut">No Scribes yet. Solve three puzzles by hand, then buy a Scribe familiar in the Library.</p>';
  return `${coachHtml()}<h2>Runes</h2><label class="opt"><input type="checkbox" data-set="autoLevel" ${G.m.set.autoLevel ? 'checked' : ''}> Inscribe runes automatically when I can afford them (lowest rune first)</label><div class="grid">${cards}</div>${s.scribes.length || E.openTabs(G).includes('library') ? `<h3>Scribes</h3><div class="panel"><div class="row" style="gap:18px">${fam}</div></div>` : ''}`;
}

// ----- scriptorium -----
/** The glyph and rune chips of one spell. @param {any} sp */
function spellChips(sp) {
  const slots = [['Trigger', sp.trig, sp.faculties[0]], ['Effect', sp.eff, sp.faculties[1]]].concat(sp.mods.map((/** @type {string} */ m, /** @type {number} */ i) => ['Modifier', m, sp.faculties[2 + i]]));
  return slots.map((x) => `<span class="tag" style="border-color:${FCOL[x[2]]}" title="${x[0]}: ${FN[x[1]]}, ${FN[x[2]]}. ${FN[x[1]]} ${E.GLYPH_TEXT[x[1]]}."><span class="sr">${x[0]}: ${FN[x[1]]}, ${FN[x[2]]}</span><span aria-hidden="true">${FN[x[1]]} &middot; ${FAB[x[2]] || FN[x[2]]}</span></span>`).join('');
}
/** What a spell does, in plain words. @param {any} sp */
function spellWords(sp) { return [sp.trig, sp.eff].concat(sp.mods).map((/** @type {string} */ g) => E.LABEL[g] + ' ' + E.GLYPH_TEXT[g]).join('; ') + '.'; }
function spellCard(sp, ring, k) {
  const info = E.spellInfo(G.s, sp), chips = spellChips(sp);
  const verdict = info.synth ? (info.flows ? '<span class="tag good">makes Spell Power</span>' : '<span class="tag warn">needs 3 faculties for Spell Power</span>') : '';
  return `<div class="spell">${constellation(sp, info)}<div class="spell-main"><div class="chips">${chips}</div><p class="harm">Harmony <b>${info.H.toFixed(2)}</b> (${info.Ueff} faculties) ${verdict}</p></div>
<button class="ic" data-act="edit-spell" data-r="${ring}" data-k="${k}" aria-label="Edit this spell" title="Edit this spell">${ico('edit')}</button></div>`;
}
function screenScript() {
  const s = G.s, rings = E.ringsOf(s);
  const body = rings.map((list, r) => {
    const cap = s.ringCaps[r], items = list.map((sp, k) => spellCard(sp, r, k)).join('');
    const empty = Array.from({ length: Math.max(0, cap - list.length) }, (_, j) => `<div class="spell empty"><span class="mut spell-main">Empty place</span><button class="ic" aria-label="Write a spell here" title="Write a spell here" data-act="edit-spell" data-r="${r}" data-k="${list.length + j}" ${S.sumLevels(s) ? '' : 'disabled'}>${ico('plus')}</button></div>`).join('');
    const inf = list.map((/** @type {any} */ sp) => E.spellInfo(s, sp)), best = inf.reduce((/** @type {number} */ a, /** @type {any} */ x) => Math.max(a, x.H), 0), flow = inf.filter((/** @type {any} */ x) => x.synth && x.flows).length;
    const shut = U.ringShut ? U.ringShut[r] : undefined, open = shut === undefined ? !(s.spells.length >= 3 && r > 0) : !shut; (U.ringSeen = U.ringSeen || {})[r] = open;   // fold the outer rings only once there are many spells; Ring 1 always starts open
    return `<details class="panel ring" data-r="${r}"${open ? ' open' : ''}><summary><span class="rh">Ring ${r + 1} <span class="mut">(${list.length} of ${cap} places${list.length ? ' &middot; best Harmony ' + best.toFixed(2) : ''}${flow ? ' &middot; ' + flow + ' make Spell Power' : ''})</span></span></summary>${items}${empty}</details>`;
  }).join('');
  const ev = E.engineView(G), rt = (/** @type {number} */ x) => (x < 10 ? x.toFixed(1) : fmt(Math.round(x))), hp = Math.round(100 * Math.min(1, (ev.harm - 1) / (ev.need - 1)));
  const gain = ev.sugInsMin > ev.insMin ? Math.round(100 * (ev.sugInsMin / Math.max(1e-9, ev.insMin) - 1)) : 0;
  const sugLine = ev.same ? 'Your arrangement is the suggested one.' : ev.better ? `The suggested arrangement would make <b>+${rt(ev.sugInsMin)} Insight a minute</b>${ev.insMin > 0 ? ' (' + gain + '% more)' : ''}.` : 'Your arrangement makes at least as much Insight as the suggested one.';
  const engine = `<div class="panel engine"><h3 style="margin-top:0">Engine room</h3><p style="margin:.2rem 0">Your spells make <b>+${rt(ev.insMin)} Insight a minute</b> while idle${ev.spMin > 0 ? ' and <b>+' + rt(ev.spMin) + ' Spell Power</b>' : ''}. Insight buys harder puzzles and upgrades in the Library.</p>
<p style="margin:.2rem 0" class="harm">Harmony of your best spell: <b>${ev.harm.toFixed(2)}</b> of ${ev.need.toFixed(2)} ${ev.ok ? '<span class="tag good">Spell Power is on</span>' : ''}</p><span class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${hp}" aria-label="Harmony toward ${ev.need.toFixed(1)}"><i style="width:${hp}%"></i></span>
${ev.blocker ? `<p class="need" style="margin:.3rem 0 0">${esc(ev.blocker)}</p>` : ''}<p class="mut" style="margin:.3rem 0 0">${sugLine}${(G.m.ascensions || 0) > 0 ? ' After you Ascend your spells begin again and your Axioms stay.' : ''}</p></div>`;
  const glyphKey = `<details class="glyphkey"><summary>What do my glyphs do?</summary><ul>${[...s.glyphs].filter((g) => E.GLYPH_TEXT[g]).map((g) => `<li><b>${FN[g]}</b> ${esc(E.GLYPH_TEXT[g])}.</li>`).join('')}</ul></details>`;
  return `${coachHtml()}<h2>Scriptorium</h2>${engine}<details class="glyphkey"><summary>How spells work</summary><p class="mut">A spell has a Trigger, an Effect and up to ${E.modSlotCount(s)} Modifiers. Each slot takes a glyph and a rune. <b>Mixing three or more faculties</b> pushes Harmony to 2.0, which is when Synth spells make Spell Power.</p></details>${glyphKey}
<div class="row"><label class="opt"><input type="checkbox" data-set="autoCompose" ${G.m.set.autoCompose ? 'checked' : ''}> Compose my spells for me (re-arranges every couple of minutes)</label>${U.undo ? '<button data-act="undo-spell">Undo last change</button>' : ''}<button data-act="auto-compose" class="${ev.better ? 'primary' : ''}">${ev.better ? 'Preview suggested arrangement' : 'Preview Compose'}</button></div>${S.sumLevels(s) ? body : '<p class="panel">Inscribe a rune first. Solve a puzzle and your first spell appears here.</p>'}`;
}

// ----- library -----
function screenLibrary() {
  const s = G.s, items = E.shopView(G), cur = { insight: 'Insight', sp: 'Spell Power' };
  const list = items.map((i) => `<div class="panel shopitem"><b>${esc(i.name)}</b> <span class="tag">${fmt(i.cost)} ${cur[i.cur] || i.cur}</span><p class="mut" style="margin:.2rem 0">${esc(i.text)}</p>${i.lock ? `<p class="need">${esc(i.lock)}</p>` : i.can ? '' : `<p class="need">${fmt(i.short)} more ${cur[i.cur] || i.cur} needed.</p>`}<button class="${i.can ? 'primary' : ''}" data-act="buy" data-k="${i.k}" ${i.can ? '' : 'disabled'}>Buy</button></div>`).join('');
  const price = E.studyPrice(s), studyRows = F.map((f) => {
    const L = s.level[f], ok = L >= 1 && L < P.maxLevel, rv = E.runeView(G, f), fill = E.studyFill(s, f), c1 = E.studyCost(s, 1), c5 = E.studyCost(s, 5), cf = fill > 0 ? E.studyCost(s, fill) : 0, mx = ok ? E.studyMax(s, f) : 0, cm = mx > 0 ? E.studyCost(s, mx) : 0;
    const dis = (/** @type {number} */ c) => (ok && s.insight >= c ? '' : 'disabled');
    const state = L === 0 ? 'Solve a puzzle to inscribe this rune first.' : L >= P.maxLevel ? 'At the highest level.' : `Level ${L}: ${Math.floor(s.shards[f])} of ${rv.cost} shards for the next level${rv.gn ? ' and ' + rv.gn + ' gilded (you hold ' + Math.floor(s.gilded) + ')' : ''}.`;
    const fillBtn = ok && fill > 0 ? `<button data-act="study-n" data-n="fill" data-f="${f}" ${dis(cf)} aria-label="To next level: +${fill * 10} shards &middot; ${fmt(cf)} Insight, ${FN[f]}" title="Buy ${fill} pack${fill > 1 ? 's' : ''} of ten shards: exactly enough shards for the next level">To next level: +${fill * 10} shards &middot; ${fmt(cf)} Insight</button>` : '';
    const maxBtn = mx > 5 ? `<button data-act="study-n" data-n="max" data-f="${f}" aria-label="Buy max: +${mx * 10} shards &middot; ${fmt(cm)} Insight, ${FN[f]}" title="Buy ${mx} packs of ten shards: all the Insight you can spend here">Buy max: +${mx * 10} shards &middot; ${fmt(cm)} Insight</button>` : '';
    return `<div class="studyrow" style="border-left:3px solid ${FCOL[f]}"><div class="sr-head"><b>${FN[f]}</b> <span class="mut">${esc(state)}</span></div><div class="seg"><button data-act="study" data-hold data-f="${f}" ${dis(c1)} style="border-color:${FCOL[f]}" aria-label="+10 shards &middot; ${fmt(c1)} Insight, ${FN[f]}" title="Ten shards for ${fmt(c1)} Insight">+10 shards &middot; ${fmt(c1)} Insight</button><button data-act="study-n" data-n="5" data-f="${f}" ${dis(c5)} aria-label="+50 shards &middot; ${fmt(c5)} Insight, ${FN[f]}">+50 shards &middot; ${fmt(c5)} Insight</button>${fillBtn}${maxBtn}</div></div>`;
  }).join('');
  return `${coachHtml()}<h2>Library</h2><p class="mut">Insight comes from Transmute spells. Spell Power comes from Synth spells. Spend them here.</p><div class="grid">${list || '<p class="panel">You have bought everything for now.</p>'}</div>
<div class="panel"><h3 style="margin-top:0">Study</h3><p>Turn Insight into shards for a rune: ten shards cost <b>${fmt(price)} Insight</b> now, and the price rises a little with every pack. Study cannot make gilded shards, so levels 5 to 10 still need your puzzles. You hold <b>${fmt(Math.floor(s.insight))} Insight</b>.</p>${studyRows}</div>`;
}

// ----- codex -----
function screenCodex() {
  const s = G.s, gain = E.apGain(s), ax = E.axiomView(G);
  const axHtml = ax.map((a) => `<div class="panel"><b>${esc(a.name)}</b> <span class="tag">${a.level} of ${a.max}</span><p class="mut" style="margin:.2rem 0">${esc(a.text)}</p><button data-act="axiom" data-k="${a.k}" ${a.can ? '' : 'disabled'}>${a.owned ? 'Complete' : 'Learn for ' + a.cost + ' point' + (a.cost > 1 ? 's' : '')}</button></div>`).join('');
  const ach = E.ACH.map((a) => `<li>${G.m.ach[a[0]] ? '&#10003;' : '&#9675;'} <b>${esc(a[1])}</b> <span class="mut">${esc(a[2])}</span></li>`).join('');
  const stamps = F.map((f) => `<tr><td style="color:${FCOL[f]}">${FN[f]}</td><td>${G.m.stamps[f].length}</td></tr>`).join('');
  const allTop = F.every((f) => s.level[f] >= P.maxLevel);
  return `${coachHtml()}<h2>Codex</h2>${iriCard()}${iriDeep() ? battleCardHtml() : ''}
<div class="panel hall-link"><h3 style="margin-top:0">The Hall</h3><p class="mut">The Chronicle, achievements, titles, three-star stamps, your record and puzzle times now live in one window.</p><button data-act="open-hall">Open the Hall (J)</button></div>
<div class="panel"><h3 style="margin-top:0">Ascension</h3><p>Ascending resets your runes, spells and currencies but keeps your Axioms. You earn <b>${gain}</b> axiom point${gain === 1 ? '' : 's'} from the ${fmt(s.lifeSP)} Spell Power made this run (square root of power divided by 5,000).</p>${allTop ? '' : '<p class="need">You can ascend at any time, but each run gets faster as your Axioms grow, so most players wait until every rune is at level 10.</p>'}
<p>Runs finished: <b>${G.m.ascensions}</b></p><button class="${allTop && gain ? 'primary' : ''}" data-act="ascend" ${gain >= 1 ? '' : 'disabled'}>Ascend for ${gain} point${gain === 1 ? '' : 's'}</button></div>
<h3>Axioms <span class="mut">(${s.apBank || 0} points to spend)</span></h3><div class="grid">${axHtml}</div>`;
}
/** Your pace per faculty against the design time for its tier. A game record, labelled as one. */
function recordHtml() {
  const v = E.profileView(G), TT = /** @type {Record<string, string>} */ ({ new: 'New', warming: 'Warming', improving: 'Improving', steady: 'Steady', slower: 'Slower' });
  const fmtR = (/** @type {number | null} */ x) => x === null ? '&ndash;' : x.toFixed(2) + '&times;';
  const rows = v.rows.map((/** @type {any} */ r) => `<tr><td style="color:${FCOL[r.f]}">${esc(r.name)}</td><td>${r.n}</td><td>${r.n >= v.minN ? fmtR(r.med) : '<span class="mut">' + r.need + ' to go</span>'}</td><td class="fast">${fmtR(r.best)}</td><td>${TT[r.trend] || ''}</td></tr>`).join('');
  const top = v.overall ? `Across your last ${v.overall.n} solves your median pace is <b>${v.overall.med.toFixed(2)}&times;</b> the design time.` : 'Solve a few puzzles and your pace appears here.';
  const focus = v.focus ? `<p>Next to practise: <b>${esc(v.focus.name)}</b> <span class="mut">(${v.focus.why === 'slowest' ? 'your slowest right now' : 'the one you have practised least'})</span></p>` : '';
  const rift = G.m.rift.runs ? `<p>The Rift: best floor <b>${G.m.rift.best}</b> after ${G.m.rift.runs} climb${G.m.rift.runs === 1 ? '' : 's'}.</p>` : '';
  return `<div class="panel record"><h3 style="margin-top:0">Your record</h3><p>${top}</p>${focus}${rift}<div class="tw"><table><tr><th>Faculty</th><th>Solves</th><th>Pace</th><th class="fast">Fastest</th><th>Trend</th></tr>${rows}</table></div><p class="mut">Pace is your solve time divided by the design time for that tier, so under 1&times; is faster than design. It is a record of how you play this game, not a test of anything else.</p></div>`;
}
/** What each faculty lends Iri in the Battle, as a list. */
function battleLendHtml() {
  const v = E.battleView(G);
  return `<ul class="bt-lend">${v.hero.map((/** @type {any} */ l) => `<li><b style="color:${FCOL[l.f]}">${FN[l.f]}</b> ${esc(l.text)}</li>`).join('')}</ul>`;
}
/** Iri's Battle: the card on the Codex tab, with the record and what a new wave pays. */
/** Iri's Battle opens at tier 2 (about a dozen solves) instead of waiting for the Codex tab; before that, a locked card says how to get there. */
/** The open faculty with the lowest rune; ties go to the one that is not the faculty just played, so the Flourish chain grows. @param {string} f */
function nextFac(f) { const o = E.openFaculties(G).slice().sort((/** @type {string} */ a, /** @type {string} */ b) => (G.s.level[a] - G.s.level[b]) || ((a === f ? 1 : 0) - (b === f ? 1 : 0)) || F.indexOf(a) - F.indexOf(b)); return o[0] || f; }
/** Auto-continue: after a solve, start the next lowest rune unless the player looks away or says stay. */
function autoNextArm() {
  if (!G || !G.m.set.autoNext || !U.result || U.rift || U.rite) return; const r = U.result; U.autoStay = false;
  setTimeout(() => { if (!G || U.result !== r || U.autoStay) return; if (U.screen || U.moment || U.tab !== 'solve' || document.hidden) { if (U.autoArmed === r) U.autoArmed = null; return; } beginPuzzle(nextFac(r.f)); }, 2000);   // a window or hidden tab blocked it: the next redraw arms it afresh
}
function solveBattleHtml() {
  const s = G.s; if (E.openTabs(G).includes('codex')) return '';
  if (s.tier >= 2) { const b = G.m.battle; return `<div class="panel battle-card mini"><div class="row" style="justify-content:space-between;align-items:center"><span><b>Iri's Battle</b> <span class="mut">best wave ${b.best || 0} of 50${G.m.wv.cinders ? ', ' + fmt(G.m.wv.cinders) + ' Cinders' : ''}</span></span><button class="primary" data-act="open-battle">Fight</button></div></div>`; }
  if (s.ctr.solves < 3) return '';
  return `<div class="panel battle-card teaser"><h3 style="margin-top:0">Iri's Battle <span class="tag">Locked</span></h3><p class="mut">Iri learns to fight when you reach tier 2 puzzles, which you buy in the Library. Your scribed spells become her weapons, and you can cast a Rite mid-fight by solving a puzzle.</p></div>`;
}
function battleCardHtml() {
  const v = E.battleView(G), plural = (/** @type {number} */ n, /** @type {string} */ w) => n + ' ' + w + (n === 1 ? '' : 's');
  const rec = v.runs ? `Best wave <b>${v.best}</b> of ${v.end}, ${plural(v.runs, 'run')}, ${plural(v.wins, 'win')}.` : 'No runs yet.';
  const pay = v.done ? 'Every wave has paid its Level XP.' : `Reaching a new best wave pays Level XP, ${v.next} for wave ${v.paid + 1}. Repeats pay nothing, so it cannot be farmed.`;
  return `<div class="panel battle-card"><h3 style="margin-top:0">Iri's Battle</h3><p>Iri fights waves of foes on its own. You choose an upgrade at each level and set off Surgeburst. ${v.end} waves is a win. ${rec}</p>${battleLendHtml()}<p class="mut">${pay}</p><button data-act="open-battle">Fight</button> <button data-act="open-chronicle">Chronicle</button></div>`;
}
/** Titles: names for what you have done, only for show. */
function titlesHtml() {
  const v = E.titleView(G);
  const rows = v.list.map((/** @type {any} */ t) => `<li class="tl ${t.earned ? 'on' : 'off'}"><div class="tl-n"><b>${esc(t.name)}</b> <span class="mut">${esc(t.how)}</span></div>${t.earned ? `<button data-act="title-wear" data-id="${t.id}" aria-pressed="${t.worn ? 'true' : 'false'}" aria-label="Title: ${esc(t.name)}">${t.worn ? 'Worn' : 'Wear'}</button>` : '<span class="tag">Not yet</span>'}</li>`).join('');
  return `<div class="panel titles"><h3 style="margin-top:0">Titles <span class="mut">(${v.n} of ${v.total})</span></h3><p class="mut">Names for what you have done. They are only for show: they pay nothing and unlock nothing, and none is ever taken back.</p><ul class="tls">${rows}</ul></div>`;
}
/** The Battle window: ready, fighting, or the result. Fight-time numbers are painted by btHud and btDraw, not by re-rendering this. */
function battleHtml() {
  const b = U.bt, v = E.battleView(G), on = (/** @type {any} */ x) => (x ? 'true' : 'false');
  if (b.phase === 'ready') return `<h2 id="ov-h">Iri's Battle</h2><p>Walls close in on Iri, change shape, and lunge. <b>Touching a wall ends the run.</b> The walls keep closing while you stand still, aim their lunges at the wall you are nearest, and later lunge in pairs. Steer to the open middle before they move, and into the new shape before it settles. Iri casts spells on her own; every kill pushes the walls back, so fight to keep them off. Crowds shove, so do not get pinned against a wall. Each level you pick one of three upgrades, kills charge Surgeburst, and every tenth wave has a boss. Clear ${v.end} waves to win.</p>${battleLendHtml()}${battleWeaveHtml()}
<p class="mut">${v.done ? 'Every wave has paid its Level XP.' : `Reaching a new best wave pays Level XP (${v.next} for wave ${v.paid + 1}).`} Closing this window ends the run; the waves you cleared are already banked. Keys: 1, 2 and 3 pick an upgrade, ${bkey('burst')} is Surgeburst, ${bkey('pause')} pauses${G.m.set.keys ? '' : ' (letter shortcuts are off in Settings)'}.</p>
<div class="row"><button class="primary" data-act="bt-start" data-focus>Start</button><button data-act="close-overlay">Close</button></div>`;
  if (b.phase === 'done') {
    const st = b.st, won = st.won, k = st.stats;
    return `<h2 id="ov-h">${won ? 'Iri wins the Battle' : 'Iri falls on wave ' + st.wave}</h2><p>${won ? 'All ' + v.end + ' waves are clear.' : btKillerText(st)} Best ever: wave <b>${v.best}</b> of ${v.end}.</p>
<ul class="bt-sum"><li>Level <b>${st.level}</b>, ${fmt(k.kills)} foes, ${k.bosses} boss${k.bosses === 1 ? '' : 'es'}, ${k.bursts} Surgeburst${k.bursts === 1 ? '' : 's'}, ${k.evos} evolution${k.evos === 1 ? '' : 's'}</li><li>${b.xp > 0 ? 'Banked <b>+' + b.xp + '</b> Level XP' + (b.ups > 0 ? ' and gained ' + b.ups + ' level' + (b.ups === 1 ? '' : 's') : '') : 'No new waves this run, so no Level XP'}</li></ul>
<p id="bt-say" class="bt-sayline" role="status"></p><div class="row"><button class="primary" data-act="bt-start" data-focus>Fight again</button>${!won && b.rec && !b.rec.cut && b.rec.n > 0 ? '<button data-act="bt-lb">Watch Last Breath</button>' : ''}<button data-act="close-overlay">Close</button></div>`;
  }
  return `<h2 id="ov-h">Iri's Battle</h2>${b.phase === 'replay' ? `<p class="bt-lb"><b>Last Breath:</b> the final 5 seconds, slowed down.</p><div class="row"><button data-act="bt-lb-pause" data-focus>${b.lb.paused ? 'Play' : 'Pause'}</button><button data-act="bt-lb-end">Back to result</button></div>` : ''}
<div class="bt-hud"><span>Wave <b id="bt-wave">1</b> of ${v.end}</span><span>Level <b id="bt-lv">1</b></span><span id="bt-kq" class="mut"></span><span id="bt-surge" class="bt-surge" hidden></span></div>
<div class="bt-bars"><label>Health <span class="gbar"><i id="bt-hp" style="width:100%"></i></span></label><label>Experience <span class="gbar xp"><i id="bt-xp" style="width:0%"></i></span></label><label>Surgeburst <span class="gbar bu"><i id="bt-bu" style="width:0%"></i></span></label></div>
<div class="bt-stage"><canvas id="bt-cv" width="640" height="400" role="img" aria-label="The arena, a ring of walls that closes in, changes shape and lunges; touching a wall ends the run. Iri starts in the middle and foes come out of the walls. Move her with the arrow keys or W, A, S, D, or drag on the arena."></canvas><canvas id="iri-bt" class="bt-iri" aria-hidden="true"></canvas><p id="bt-say" class="bt-say" hidden></p></div>
<div id="bt-load" class="bt-load" role="list" aria-label="Iri's spells and passives"></div>
<div id="bt-offers" class="bt-offers" role="group" aria-label="Choose an upgrade" hidden></div>
<div class="row bt-ctl"${b.phase === 'replay' ? ' hidden style="display:none"' : ''}><button data-act="bt-pause" data-focus aria-pressed="false">Pause</button><button data-act="bt-rite" id="bt-rite" aria-disabled="false">Rite${G.m.set.keys ? " (" + bkey("rite") + ")" : ""}</button><button data-act="bt-burst" id="bt-burst" aria-disabled="true">Surgeburst</button><button data-act="bt-auto" aria-pressed="${on(G.m.set.battleAuto)}">Iri chooses upgrades</button><button data-act="bt-kite" aria-pressed="${on(G.m.set.battleKite)}">Iri dodges for me</button><button data-act="bt-ward" aria-pressed="${on(G.m.set.battleWard)}">Ward: forgive one touch (next run)</button><button data-act="bt-speed" aria-pressed="${on(b.fast)}">Double speed</button><button data-act="close-overlay">Leave</button></div>
<p class="mut bt-help">Move Iri with W A S D or the arrow keys, or drag on the arena. Red rings mark a slam: step out before they close. A flashing wall is about to lunge (two flash together for a pincer); a dashed outline is the next shape. Walls never forgive a touch unless Ward is on.</p>
<div id="bt-ritepick" class="row bt-ritepick" role="group" aria-label="Choose a Rite" hidden></div>
<p id="bt-bank" class="mut" role="status"></p>`;
}
function solveTable() {
  const log = G.m.log; if (!log.length) return '<p class="mut">Solve a puzzle and your times appear here.</p>';
  const by = {}; log.forEach((l) => { const k = l.f + '|' + l.tier; (by[k] = by[k] || []).push(l.ms / 1000); });
  const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  const rows = Object.keys(by).sort().map((k) => { const [f, t] = k.split('|'); return `<tr><td style="color:${FCOL[f]}">${FN[f]}</td><td>${t}</td><td>${by[k].length}</td><td>${med(by[k]).toFixed(1)} s</td><td>${P.solveSec[/** @type {any} */ (t) - 1]} s</td></tr>`; }).join('');
  return `<div class="tw"><table><tr><th>Faculty</th><th>Tier</th><th>Solves</th><th>Median</th><th>Design assumes</th></tr>${rows}</table></div><div class="row"><button data-act="export-times">Download my times (CSV)</button></div>`;
}

// ----- navigation + render -----
function renderNav() {
  const nav = $('#nav'); if (!nav) return;
  const aff = E.affordableRunes(G).length && !G.m.set.autoLevel, buy = E.shopView(G).some((/** @type {any} */ i) => i.can), asc = E.apGain(G.s) >= 1 && F.every((/** @type {string} */ f) => G.s.level[f] >= P.maxLevel);
  const dots = { runes: aff, library: buy, codex: asc || (G.s.apBank || 0) > 0 && E.axiomView(G).some((/** @type {any} */ a) => a.can) };
  const open = E.openTabs(G); nav.hidden = open.length < 2;
  nav.innerHTML = TABS.filter(([k]) => open.indexOf(k) >= 0).map(([k, n]) => `<button data-act="tab" data-t="${k}" ${U.tab === k ? 'aria-current="page"' : ''}><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${/** @type {any} */ (TABICO)[k]}"/></svg><span class="nl">${n}</span>${/** @type {any} */ (dots)[k] ? '<span class="dot" title="Something is ready"></span><span class="sr"> (something is ready)</span>' : ''}</button>`).join('');
  lessonSpot();
}
function render() {
  if (!G) return;
  const m = $('#main'); if (!m) return;
  m.innerHTML = { solve: screenSolve, runes: screenRunes, script: screenScript, library: screenLibrary, codex: screenCodex }[U.tab]();
  renderNav(); bind();
  if (U.tab === 'solve' && U.pz && !U.pz.done) drawPuzzle();
  lessonRender();
  if (U.tab === 'solve' && U.result && G.m.set.autoNext && U.autoArmed !== U.result) { U.autoArmed = U.result; autoNextArm(); }
  const f = m.querySelector('[data-focus]'); if (f && !(U.pz && !U.pz.done)) f.focus({ preventScroll: true });
  $$('.inking').forEach((el) => { el.classList.remove('inking'); void el.offsetWidth; el.classList.add('inking'); });
  Mus.update();
}

/** The Compose preview: what would be built, in words, before anything changes. */
function composeHtml() {
  const s = G.s, ev = E.engineView(G), sug = E.suggestedSpells(s), rt = (/** @type {number} */ x) => (x < 10 ? x.toFixed(1) : fmt(Math.round(x)));
  const cards = sug.map((/** @type {any} */ sp) => { const info = E.spellInfo(s, sp); return `<div class="spell spell-pre"><div class="spell-main"><div class="chips">${spellChips(sp)}</div><p class="mut spellwords">${esc(spellWords(sp))}</p><p class="harm">Harmony <b>${info.H.toFixed(2)}</b> (${info.Ueff} faculties)</p></div></div>`; }).join('');
  const now = s.spells.length;
  const head = !sug.length ? '<p>Compose has nothing to build yet. Inscribe a rune first.</p>' : ev.same ? '<p>Your spells already match what Compose would build, so nothing would change.</p>' : `<p>Compose would replace your ${now} spell${now === 1 ? '' : 's'} with these ${sug.length}. It picks the arrangement that makes the most Insight from the runes and glyphs you own.</p>`;
  const nums = `<p class="harm">Now: <b>+${rt(ev.insMin)} Insight</b> a minute${ev.spMin > 0 ? ' and <b>+' + rt(ev.spMin) + ' Spell Power</b>' : ''}. After: <b>+${rt(ev.sugInsMin)} Insight</b> a minute${ev.sugSpMin > 0 ? ' and <b>+' + rt(ev.sugSpMin) + ' Spell Power</b>' : ''}.</p>`;
  return `<h2 id="ov-h">Compose preview</h2>${head}${sug.length ? nums : ''}${cards}<p class="mut">You can undo this right after. Applying it switches nothing else off.</p><div class="row"><button class="primary" data-act="compose-apply" ${sug.length ? 'data-focus' : 'disabled'}>Apply these spells</button><button data-act="close-overlay" ${sug.length ? '' : 'data-focus'}>Cancel</button></div>`;
}
/** The status window: Level, XP, rank and the four Attunement stats. */
function statusHtml() {
  const v = E.cxView(G), nf = v.free;
  const pc = (/** @type {number} */ x) => (Math.round(x * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%';
  const rows = v.stats.map((/** @type {any} */ st) => `<li class="att"><div class="att-t"><b>${esc(st.name)}</b> <span class="mut">${esc(st.text)}</span></div><div class="att-n"><span>${st.pts} point${st.pts === 1 ? '' : 's'}</span> <b>${st.bonus > 0 ? (st.k === 'lore' ? '-' : '+') : ''}${pc(st.bonus)}</b> <span class="mut">(cap ${pc(st.cap)})</span></div><div class="att-b"><button data-act="att-add" data-k="${st.k}" data-n="1" ${nf < 1 ? 'disabled' : ''} aria-label="Add 1 point to ${esc(st.name)}">+1</button><button data-act="att-add" data-k="${st.k}" data-n="5" ${nf < 5 ? 'disabled' : ''} aria-label="Add 5 points to ${esc(st.name)}">+5</button></div></li>`).join('');
  return `<h2 id="ov-h">Codex status</h2><div class="status-top"><span class="rank-badge rk-${esc(v.rank.charAt(0))}" aria-label="Rank ${esc(v.rank)}">${esc(v.rank)}</span><div><b class="lvl-n">Level ${v.lvl}</b>${E.titleView(G).worn ? ` <span class="tag">${esc(E.titleView(G).wornName)}</span>` : ''}<div class="mut">${fmt(v.xp)} of ${fmt(v.need)} XP</div></div></div>
<span class="gbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v.pct)}" aria-label="XP towards level ${v.lvl + 1}"><i style="width:${v.pct.toFixed(1)}%"></i></span>
<p class="mut">${v.toRank} level${v.toRank === 1 ? '' : 's'} to rank ${esc(v.nextRank)}. Total XP earned: ${fmt(v.total)}. Solving, raising runes, Ascending, achievements and your spells all earn XP, and nothing is ever taken away.</p>
<h3>Attunement</h3><p class="mut">Each level gives ${P.cx.ptsPerLevel} points. Spend them below. Every bonus has a cap, and you can take every point back for free at any time.</p>
<p><b>${nf}</b> point${nf === 1 ? '' : 's'} to spend ${nf > 0 ? '<button class="primary" data-act="att-even" data-focus>Spend evenly</button>' : ''}</p><ul class="atts">${rows}</ul>
<div class="row"><button data-act="att-respec" ${v.used ? '' : 'disabled'}>Respec (free)</button><button class="${nf > 0 ? '' : 'primary'}" data-act="close-overlay" ${nf > 0 ? '' : 'data-focus'}>Close</button></div>`;
}
// ----- overlays: settings, help, eureka, editor -----
function renderOverlay() {
  const o = $('#overlay'); if (!o) return;
  const app = $('#app'); if (app) { if (U.screen) app.setAttribute('inert', ''); else app.removeAttribute('inert'); }
  if (!U.screen) { o.innerHTML = ''; return; }
  let h = '';
  if (U.screen === 'chronicle' || U.screen === 'hall') h = hallHtml(); else if (U.screen === 'keys') h = keysHtml(); else if (U.screen === 'settings') h = settingsHtml(); else if (U.screen === 'help') h = helpHtml(); else if (U.screen === 'eureka') h = eurekaHtml(); else if (U.screen === 'editor') h = editorHtml(); else if (U.screen === 'confirm') h = confirmHtml(); else if (U.screen === 'compose') h = composeHtml(); else if (U.screen === 'battle') h = battleHtml(); else if (U.screen === 'iri') h = iriOverlayHtml(); else if (U.screen === 'status') h = statusHtml(); else if (U.screen === 'history') h = historyHtml(); else if (U.screen === 'pzview') h = pzviewHtml();
  o.innerHTML = `<div class="sheet${U.screen === 'battle' ? ' bt' : ''}" role="dialog" aria-modal="true" aria-labelledby="ov-h">${h}</div>`;
  const f = o.querySelector('[data-focus]') || o.querySelector('button'); if (f) f.focus();
}
function openOverlay(name) { if (U.rite) riteBack(false); U.opener = document.activeElement; U.screen = name; renderOverlay(); }
function closeOverlay() {
  U.bindWait = null;
  { const sh = $('#overlay .sheet'); if (sh && !RM() && typeof sh.animate === 'function') { const rc = sh.getBoundingClientRect(), gh = document.createElement('div'), cl = /** @type {HTMLElement} */ (sh.cloneNode(true)); gh.className = 'ov-ghost'; gh.setAttribute('aria-hidden', 'true'); gh.inert = true;
    const src = sh.querySelectorAll('canvas'), dst = cl.querySelectorAll('canvas'); src.forEach((s, i) => { try { const d = /** @type {HTMLCanvasElement} */ (dst[i]); d.width = s.width; d.height = s.height; const cx2 = d.getContext('2d'); if (cx2) cx2.drawImage(s, 0, 0); } catch (e) { /* tainted or unsupported */ } });
    cl.querySelectorAll('[id],[data-act]').forEach((e) => { e.removeAttribute('id'); e.removeAttribute('data-act'); }); cl.removeAttribute('role'); const cs = getComputedStyle(sh); cl.classList.remove('sheet'); Object.assign(cl.style, { position: 'fixed', left: rc.left + 'px', top: rc.top + 'px', width: rc.width + 'px', margin: '0', animation: 'none', boxSizing: 'border-box', background: cs.background, border: cs.border, borderRadius: cs.borderRadius, padding: cs.padding, color: cs.color }); gh.appendChild(cl); document.body.appendChild(gh);
    gh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, easing: 'ease-in' }).onfinish = () => gh.remove(); cl.animate([{ transform: 'none' }, { transform: 'translateY(10px) scale(.985)' }], { duration: 190, easing: 'ease-in' }); } }
  btClose();
  U.screen = null; U.editor = null; U.eureka = null; U.confirm = null; renderOverlay(); render();
  { const q = U.toastQ; U.toastQ = null; if (q) q.forEach((m) => showToast(m)); }
  const op = U.opener; U.opener = null;
  /** The page was redrawn while the window was open, so the opener may be a stale copy: find its twin by what it does. */
  const twin = op && op.dataset && op.dataset.act && !document.contains(op) ? $('[data-act="' + op.dataset.act + '"]' + (op.dataset.id ? '[data-id="' + op.dataset.id + '"]' : '')) : null;
  if (twin) twin.focus({ preventScroll: true });
  else if (op && op.focus && document.contains(op) && op !== document.body) op.focus({ preventScroll: true });
  else { const mm = $('#main'); if (mm && !(U.pz && !U.pz.done)) mm.focus({ preventScroll: true }); }
}
function confirmHtml() {
  const c = U.confirm;
  return `<h2 id="ov-h">${esc(c.title)}</h2><p>${esc(c.body)}</p><div class="row"><button class="primary" data-act="${esc(c.yes)}">${esc(c.label)}</button><button data-act="close-overlay" data-focus>Cancel</button></div>`;
}
function eurekaHtml() {
  const r = U.eureka, s = G.s;
  return `<h2 id="ov-h">Eureka! Welcome back</h2><p>You were away ${dur(r.secs)}${r.capped ? ` (your spells and Scribes worked for the first ${dur(r.used)} at half speed)` : ' (at half speed)'}.</p>
<ul><li>Spells made <b id="eu-i">${fmt(r.dInsight)}</b> Insight${r.dSP > 0 ? ` and <b id="eu-sp">${fmt(r.dSP)}</b> Spell Power` : ''}.</li><li>Scribes earned <b id="eu-sc">${fmt(r.dScribe)}</b> shards.</li>${r.dLevels ? `<li>Runes rose by <b>${r.dLevels}</b> level${r.dLevels > 1 ? 's' : ''}.</li>` : ''}</ul>
${r.bestSP > 0 ? `<p>Best moment: a Synth burst of ${fmt(r.bestSP)} Spell Power.</p>` : ''}
<p>${r.affordable.length ? 'Ready to inscribe: ' + r.affordable.map((/** @type {string} */ f) => FN[f]).join(', ') + '.' : 'Gilded shards only come from solving puzzles at tier 2 or higher, so a rune at level 5 waits for you. That is why this game rewards coming back.'}</p>
<div class="row"><button class="primary" data-act="close-overlay" data-focus>Back to the Codex</button></div>`;
}
function journeyHtml() {
  return '<ol class="journey">' + E.journeyView(G).map((/** @type {any} */ a) => `<li class="${a.open ? 'open' : 'shut'}"><b>${esc(a.name)}</b> <small>${a.open ? 'open' : 'locked'}</small><br><span class="mut">${esc(a.line)}</span></li>`).join('') + '</ol><p class="mut">The goal at the top of each screen always points at the next door.</p>';
}
function helpHtml() {
  return `<h2 id="ov-h">How to play</h2><ol><li>Solve a puzzle to earn shards for its rune. Three stars need no hints, no more than two mistakes and a quick solve.</li><li>Spend shards to inscribe the rune to a higher level. From level 5 each level also needs gilded shards, which drop only from puzzles at tier 2 or higher.</li><li>Runes power spells. A spell that mixes three or more faculties earns Harmony, and Synth spells then make Spell Power.</li><li>Scribe familiars solve puzzles slowly while you do other things, and spells work while you are away.</li><li>Ascend when every rune is at level 10 to get Axioms and run faster.
At tier 2 Iri can fight. Your scribed spells set her starting powers (Transcription). In a fight press ${bkey('rite')} to cast a Rite: solve one real puzzle, with no timer, and that faculty's power surges. New waves pay Cinders, which buy Field Notes that make Rites last longer. The Hall (J) keeps the Chronicle, achievements, titles and your record.</li></ol>
<h3>Your journey</h3>${journeyHtml()}<h3>Keys</h3><p>Arrow keys move around puzzles. Enter or Space acts. Number keys fill Sudoku and toggle gates. Letter keys type anagram words. H gives a hint (costs a star). Esc leaves a puzzle. Alt+1 to Alt+5 switch sections. N plays the next puzzle after a solve, J opens the Hall and ? lists every key. In a fight: ${bkey('pause')} pauses, ${bkey('rite')} casts a Rite, ${bkey('burst')} fires Surgeburst. You can turn the letter and number shortcuts off in Settings.</p>
<h3>Lessons you have seen</h3>${helpLessons()}<div class="row"><button data-act="lesson-replay">${LS.on(G) ? 'Replay the lessons' : 'Turn lessons back on'}</button><button class="primary" data-act="close-overlay" data-focus>Close</button></div>`;
}
function settingsHtml() {
  const st = G.m.set, chk = (k, label) => `<label class="opt"><input type="checkbox" data-set="${k}" ${st[k] ? 'checked' : ''}> ${label}</label>`;
  return `<h2 id="ov-h">Settings</h2>
<h3>Sound and motion</h3>${chk('sound', 'Sound')}<label class="opt">Volume <input type="range" min="0" max="1" step="0.05" value="${st.volume}" data-vol aria-label="Volume"></label>${chk('music', 'Background music (changes with the puzzle)')}<label class="opt">Music volume <input type="range" min="0" max="1" step="0.05" value="${st.musicVol}" data-mvol aria-label="Music volume"></label>
<label class="opt">Reduce motion <select data-rm aria-label="Reduce motion"><option value="auto" ${st.reduce === null ? 'selected' : ''}>Follow my device</option><option value="on" ${st.reduce === true ? 'selected' : ''}>Always on</option><option value="off" ${st.reduce === false ? 'selected' : ''}>Always off</option></select></label>
<h3>Puzzle helpers (take effect on the next puzzle)</h3>${chk('colour', 'Shade sorting: add Roman numerals so colour is not needed')}${chk('patterns', 'Pipe: draw connected pipes with a dashed pattern')}${chk('zen', 'Stopwatch Zen: slower marker, wider zone, same rewards')}${chk('dyslexia', 'Anagram: wide letter spacing')}${chk('keys', 'Letter and number shortcuts (H for hint)')}${chk('riftRelax', 'Rift: relaxed clocks, twice the time on every floor')}${chk('iriVoice', 'Iri speaks: short spoken lines from your flame')}${chk('battleAuto', 'Battle: Iri picks the level-up upgrades')}${chk('calm', 'Battle: Calm Mode, no lunging walls, slower closing, gentler drift and turn (same XP)')}
<h3>Display and feel</h3><label class="opt">Big numbers <select data-nf aria-label="Big numbers"><option value="short" ${st.numfmt !== 'full' ? 'selected' : ''}>Short (12.3K)</option><option value="full" ${st.numfmt === 'full' ? 'selected' : ''}>Full (12,345)</option></select></label>${chk('haptics', 'Vibrate on solves and level-ups (phones that support it)')}
<h3>Game</h3>${chk('autoLevel', 'Inscribe runes automatically')}${chk('autoCompose', 'Compose spells automatically')}${chk('autoNext', 'After a solve, start the next puzzle (lowest rune) by itself after 2 seconds')}<label class="opt"><input type="checkbox" data-lessons ${LS.on(G) ? 'checked' : ''}> Guided lessons: short cards that teach each new idea as it unlocks</label>
<h3>Fight keys</h3><p class="mut" id="bind-help">The arrow keys always move Iri too. Choose Change, then press the key you want. Esc cancels.</p><div class="binds">${Object.keys(E.BIND_LABEL).map((a) => `<div class="row"><span>${E.BIND_LABEL[a]}</span> <kbd>${esc(bkey(a))}</kbd> <button data-act="bind-start" data-a="${a}" aria-describedby="bind-help">${U.bindWait === a ? 'Press a key...' : 'Change'}</button></div>`).join('')}<div class="row"><button data-act="bind-reset">Reset fight keys</button></div></div><p class="mut" id="bind-msg" role="status" aria-live="polite">${esc(U.bindMsg || '')}</p>
<h3>Your save</h3><div class="row"><button data-act="export-save">Download save</button><label class="filebtn"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg><span>Load a save</span><input type="file" accept=".json,application/json" data-import aria-label="Load a save file"></label></div>
<div class="row"><button data-act="reset-game">Start a new game&hellip;</button></div><p class="mut">Saves stay in this browser. Clearing browser data erases them, so download a copy now and then.</p>
<div class="row"><button class="primary" data-act="close-overlay" data-focus>Done</button></div>`;
}
function editorHtml() {
  const s = G.s, ed = U.editor, spec = ed.spec, n = 2 + spec.mods.length;
  const trigs = S.TRIGS.filter((t) => s.glyphs.has(t)), effs = S.EFFS.filter((t) => s.glyphs.has(t)), mods = S.MODS.filter((t) => s.glyphs.has(t));
  const fopt = (sel) => F.filter((f) => s.level[f] >= 1).map((f) => `<option value="${f}" ${f === sel ? 'selected' : ''}>${FN[f]} (level ${s.level[f]})</option>`).join('');
  const gopt = (arr, sel, none) => (none ? `<option value="">(none)</option>` : '') + arr.map((g) => `<option value="${g}" ${g === sel ? 'selected' : ''}>${FN[g]}</option>`).join('');
  let rows = `<div class="sel-row"><b>Trigger</b><select data-ed="trig" aria-label="Trigger glyph">${gopt(trigs, spec.trig)}</select><select data-ed="f0" aria-label="Trigger rune">${fopt(spec.faculties[0])}</select></div>
<div class="sel-row"><b>Effect</b><select data-ed="eff" aria-label="Effect glyph">${gopt(effs, spec.eff)}</select><select data-ed="f1" aria-label="Effect rune">${fopt(spec.faculties[1])}</select></div>`;
  for (let i = 0; i < E.modSlotCount(s); i++) rows += `<div class="sel-row"><b>Modifier ${i + 1}</b><select data-ed="m${i}" aria-label="Modifier ${i + 1} glyph">${gopt(mods, spec.mods[i], true)}</select>${spec.mods[i] ? `<select data-ed="f${2 + i}" aria-label="Modifier ${i + 1} rune">${fopt(spec.faculties[2 + i])}</select>` : '<span class="mut">no rune needed</span>'}</div>`;
  const err = E.validateSpell(s, spec), info = err ? null : E.spellInfo(s, spec);
  const sample = { ring: ed.ring, trig: spec.trig, eff: spec.eff, mods: spec.mods, faculties: spec.faculties };
  return `<h2 id="ov-h">${ed.isNew ? 'Write a spell' : 'Edit spell'} &middot; ring ${ed.ring + 1}</h2><p class="mut">${esc(E.GLYPH_TEXT[spec.trig])}; ${esc(E.GLYPH_TEXT[spec.eff])}.</p>${rows}
<div class="row">${err ? `<span class="tag warn" role="alert">${esc(err)}</span>` : `${constellation(sample, info)}<span>Harmony <b>${info.H.toFixed(2)}</b> from ${info.Ueff} different faculties. ${info.synth ? (info.flows ? 'This Synth spell will make Spell Power.' : 'Add a third faculty to make Spell Power.') : ''}</span>`}</div>
<div class="row"><button class="primary" data-act="save-spell" ${err ? 'disabled' : ''} data-focus>Save spell</button>${ed.isNew ? '' : '<button data-act="del-spell">Remove spell</button>'}<button data-act="close-overlay">Cancel</button></div>
<p class="mut">Saving a spell by hand turns off automatic composing, so your design stays.</p>`;
}

/*<<< game/ui3_screens.js*/
/*>>> game/ui8_record.js*/
'use strict';
// ===== UI part 8: puzzle history, lifetime statistics, and a read-only look at any solved puzzle =====
const HIST_PAGE = 20;

/** @param {number} ms */
const secs = (ms) => (ms >= 60000 ? Math.floor(ms / 60000) + ' min ' + Math.round((ms % 60000) / 1000) + ' s' : (ms / 1000).toFixed(1) + ' s');
/** @param {number} n */
const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
/** @param {number} at */
const whenOf = (at) => (at > 0 ? new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'date not saved');

/** The lifetime figures that are not about one faculty. */
function lifeList() {
  const m = G.m, v = E.statsView(G, null).total, three = v.st[2], pct = v.n ? Math.round(100 * three / v.n) : 0;
  /** @type {[string, string][]} */
  const a = [['Puzzles solved', fmt(v.n)], ['Three-star solves', fmt(three) + (v.n ? ' (' + pct + '%)' : '')], ['Two-star solves', fmt(v.st[1])], ['One-star solves', fmt(v.st[0])],
    ['Time solving', v.ms ? secs(v.ms) : 'none yet'], ['Fastest solve', v.best ? secs(v.best) : 'none yet'], ['Hints used', fmt(v.hints)], ['Mistakes made', fmt(v.mist)],
    ['Gilded shards found', fmt(v.gild)], ['Shards earned by solving', fmt(Math.round(v.shards))], ['XP from solving', fmt(v.xp)], ['Daily puzzles done', fmt(v.daily)],
    ['Best daily streak', fmt(m.streak.best)], ['Rift: best floor', fmt(m.rift.best) + (m.rift.runs ? ' in ' + fmt(m.rift.runs) + ' climb' + (m.rift.runs === 1 ? '' : 's') : '')],
    ['Iri\'s Battle: best wave', fmt(m.battle.best) + ' of ' + BT.TUNE.end], ['Battle runs, wins', fmt(m.battle.runs) + ', ' + fmt(m.battle.wins)], ['Battle foes beaten', fmt(m.battle.kills)], ['Ascensions', fmt(m.ascensions)], ['Achievements', fmt(Object.keys(m.ach).length)], ['Level', fmt(m.cx.lvl) + ' (' + E.rankOf(m.cx.lvl).name + ')']];
  return a;
}
function statsTableHtml() {
  const f = U.hist.f, v = E.statsView(G, f), first = f ? 'Tier' : 'Faculty';
  const rows = v.rows.map((/** @type {any} */ r) => `<tr><td${f ? '' : ` style="color:${FCOL[r.key]}"`}>${esc(f ? r.name : FN[r.key])}</td><td>${fmt(r.n)}</td><td>${fmt(r.three)}</td><td>${r.n ? secs(r.avg) : '&ndash;'}</td><td class="fast">${r.best ? secs(r.best) : '&ndash;'}</td>${f ? '' : `<td>${fmt(r.hints)}</td><td>${fmt(r.mist)}</td><td>${fmt(r.gild)}</td>`}</tr>`).join('');
  return `<div class="tw"><table class="stats"><caption class="sr">${f ? esc(FN[f]) + ' by tier' : 'Every faculty'}</caption><tr><th>${first}</th><th>Solves</th><th>3 stars</th><th>Average</th><th class="fast">Fastest</th>${f ? '' : '<th>Hints</th><th>Mistakes</th><th>Gilded</th>'}</tr>${rows}</table></div>`;
}
/** The Codex card that opens the history. */
function historyCardHtml() {
  const t = E.statsView(G, null).total;
  return `<div class="panel history-card"><h3 style="margin-top:0">Puzzle history</h3><p>${t.n ? `You have solved <b>${fmt(t.n)}</b> puzzle${t.n === 1 ? '' : 's'}, <b>${fmt(t.st[2])}</b> with three stars. Every solved puzzle can be opened again to look at.` : 'Solve a puzzle and it is kept here, so you can look at it again and see your counts.'}</p><div class="row"><button data-act="open-history">Open puzzle history</button></div></div>`;
}
function historyHtml() {
  const f = U.hist.f, all = E.historyView(G, f), shown = all.slice(0, U.hist.n), kept = G.m.log.length, base = G.m.stats.base;
  const filt = `<div class="row filt" role="group" aria-label="Show one faculty">${[null].concat(F).map((/** @type {any} */ x) => `<button data-act="hist-f" data-f="${x || ''}" aria-pressed="${f === x}">${x ? esc(FN[x]) : 'All'}</button>`).join('')}</div>`;
  const items = shown.map((/** @type {any} */ r) => `<li><button class="hist-row" data-act="rec-view" data-i="${r.i}" aria-label="Open ${esc(FN[r.f])} tier ${r.tier}, ${r.stars} star${r.stars === 1 ? '' : 's'}, ${secs(r.ms)}, ${esc(whenOf(r.at))}${r.daily ? ', daily puzzle' : ''}"><b style="color:${FCOL[r.f]}">${esc(FN[r.f])}</b> <span>tier ${r.tier}</span> <span class="st" aria-hidden="true">${stars(r.stars)}</span> <span>${secs(r.ms)}</span>${r.daily ? ' <span class="tag">daily</span>' : ''} <span class="mut">${esc(whenOf(r.at))}</span></button></li>`).join('');
  const more = all.length > shown.length ? `<div class="row"><button data-act="hist-more">Show ${Math.min(HIST_PAGE, all.length - shown.length)} more (${all.length - shown.length} older)</button></div>` : '';
  const life = f ? '' : `<h3>Lifetime counts</h3><dl class="life">${lifeList().map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  return `<h2 id="ov-h">Puzzle history</h2><p class="mut">Counts below never expire. The list keeps your last ${fmt(500)} solves${base ? `; the first ${fmt(base)} counted came from the history your save already held` : ''}.</p>${filt}${life}<h3>${f ? esc(FN[f]) + ' by tier' : 'By faculty'}</h3>${statsTableHtml()}
<h3>Solved puzzles <span class="mut">(${fmt(all.length)}${f ? '' : ' of ' + fmt(kept)})</span></h3>${items ? `<ul class="hist">${items}</ul>` : '<p class="mut">Nothing solved here yet.</p>'}${more}
<div class="row"><button data-act="export-times">Download my times (CSV)</button><button class="primary" data-act="close-overlay" data-focus>Close</button></div>`;
}

/** The solved board of a logged puzzle, drawn by the same code as play but with nothing to press. @param {any} row */
function solvedBoard(row) {
  if (row.seed === null) return { html: '<p class="mut">This older record did not keep its puzzle, so only the numbers above can be shown.</p>', text: '' };
  let pz; try { pz = E.buildPuzzle(G, row.f, row.tier, row.seed); } catch (e) { pz = null; }
  if (!pz) return { html: '<p class="mut">This puzzle could not be rebuilt.</p>', text: '' };
  const sol = /** @type {any} */ (PUZ[pz.key]).solve(pz.state), st = pz.state, keep = { pz: U.pz, word: U.word, sel: U.sel, cur: U.cur };
  let html = '', text = '';
  try {
    if (pz.key === 'stopwatch') {
      const win = Math.round(st.zoneW * st.periodMs / 2);
      html = `<div class="sw" role="img" aria-label="The green zone, ${win} milliseconds wide"><div class="zone" style="left:${(st.zoneStart * 100).toFixed(2)}%;width:${(st.zoneW * 100).toFixed(2)}%"></div><span class="zlab" style="left:${(st.zoneStart * 100 + 0.8).toFixed(2)}%">zone</span></div>`;
      text = 'The marker had to be stopped inside the green zone, which was ' + win + ' ms wide.';
    } else {
      pz.input = Object.assign({}, sol); U.pz = pz; U.sel = -1; U.cur = -1; U.word = [];
      if (pz.key === 'anagram') { const used = new Set(); U.word = String(st.target).split('').map((/** @type {string} */ ch) => { const i = st.letters.split('').findIndex((/** @type {string} */ c, k) => c === ch && !used.has(k)); used.add(i); return i; }); text = 'The word was ' + st.target + ' (letters ' + st.letters.split('').join(' ') + ').'; }
      else if (pz.key === 'pipe') text = 'The pipe ran through ' + (sol.path ? sol.path.length : 0) + ' tiles from the top-left to the bottom-right.';
      else if (pz.key === 'gates') text = 'Inputs set: ' + sol.inputs.map((/** @type {number} */ v, /** @type {number} */ i) => (i + 1) + ' ' + (v ? 'ON' : 'OFF')).join(', ') + '.';
      else if (pz.key === 'gradient') text = 'The shades ran from darkest to lightest.';
      else text = 'The finished grid.';
      html = ({ anagram: drawAna, sudoku: drawSudoku, pipe: drawPipe, gradient: drawGrad, gates: drawGates }[/** @type {'anagram'} */ (pz.key)])();
    }
  } finally { U.pz = keep.pz; U.word = keep.word; U.sel = keep.sel; U.cur = keep.cur; }
  html = html.replace(/<p class="pz-prompt">[\s\S]*?<\/p>/, '').replace(/<button[^>]*data-act="(?:su-num|ana-back|ana-clear)"[^>]*>[\s\S]*?<\/button>/g, '')
    .replace(/ data-act="[^"]*"| data-focus| data-i="\d+"/g, '').replace(/<button /g, '<button disabled tabindex="-1" ');
  return { html: `<div class="pzview" data-key="${esc(pz.key)}">${html}</div>`, text };
}
function pzviewHtml() {
  const r = G.m.log[U.view];
  if (!r) return '<h2 id="ov-h">Solved puzzle</h2><p>That record is gone.</p><div class="row"><button class="primary" data-act="hist-back" data-focus>Back to history</button></div>';
  const b = solvedBoard(r), tiny = [['Faculty', FN[r.f]], ['Tier', String(r.tier)], ['Stars', stars(r.stars) + ' (' + r.stars + ')'], ['Time', secs(r.ms)], ['Hints', String(r.hints)], ['Mistakes', String(r.mistakes)], ['Shards', fmt(Math.round(r.shards))], ['Gilded shards', String(r.gilded)], ['XP', String(r.xp)], ['When', whenOf(r.at)]];
  return `<h2 id="ov-h">${esc(FN[r.f])}, tier ${r.tier}${r.daily ? ' <span class="tag">daily</span>' : ''}</h2><p class="mut">A solved puzzle, for looking at. Nothing here can be changed and nothing is paid again.</p>
<dl class="life">${tiny.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${b.html}${b.text ? `<p role="status">${esc(b.text)}</p>` : ''}
<div class="row"><button data-act="hist-back" data-focus>Back to history</button><button class="primary" data-act="close-overlay">Close</button></div>`;
}

/*<<< game/ui8_record.js*/
/*>>> game/ui5_lessons.js*/
'use strict';
// ===== UI part 5: lessons — a non-blocking card plus a spotlight, driven by lessons.js =====
const LS = require('./lessons');
const LESSON_GAP_MS = 3500;                 // quiet time after one lesson before the next may appear

function lessonCtx() {
  return { tab: U.tab, inPuzzle: !!(U.pz && !U.pz.done), hasResult: !!(U.result && U.tab === 'solve'), overlay: !!U.screen };
}
function lessonClearSpot() { $$('.lesson-target').forEach((el) => el.classList.remove('lesson-target')); }
function lessonSpot() {
  lessonClearSpot();
  if (!U.lessonSel) return;
  const el = $(U.lessonSel); if (el) el.classList.add('lesson-target');
}
/** @param {{ id?: string, title: string, body: string, sel: string | null }} v */
function lessonHtml(v) {
  if (U.lessonMin) return `<div class="lesson-card min" role="region" aria-label="Lesson, hidden"><span class="lesson-txt"><b>${esc(v.title)}</b></span><button class="quiet" data-act="lesson-min" aria-expanded="false">Show lesson</button></div>`;
  return `<div class="lesson-card" role="region" aria-label="Lesson">${v.id ? picHtml(v.id) : ''}<p class="lesson-txt"><b>${esc(v.title)}.</b> ${esc(v.body)}</p>
<div class="row"><button data-act="lesson-ok">Got it</button>${v.sel ? '<button data-act="lesson-show">Show me</button>' : ''}<button class="quiet" data-act="lesson-min" aria-expanded="true" title="Fold this card to one line; it comes back later">Fold away</button><button class="quiet" data-act="lesson-skip" title="No more lesson cards. Help can turn them back on.">Turn off lessons</button></div></div>`;
}
function lessonRender() {
  const box = $('#lesson'); if (!box || !G || U.screen || U.moment) return;
  if (!U.lessonId && Date.now() < (U.lessonGap || 0)) return;
  const L = LS.pick(G, lessonCtx());
  if (!L) { if (U.lessonId) { U.lessonId = null; U.lessonSel = null; box.hidden = true; box.innerHTML = ''; lessonClearSpot(); } return; }
  const v = LS.view(L, G, lessonCtx());
  if (U.lessonId !== L.id) {
    U.lessonId = L.id; box.innerHTML = lessonHtml(v); box.hidden = false; announce(v.title + '. ' + v.body);
  }
  U.lessonSel = v.sel; lessonSpot();
}
/** @param {boolean} skip */
function lessonClose(skip) {
  if (U.lessonId) LS.mark(G, U.lessonId);
  if (skip) LS.skipAll(G);
  U.lessonId = null; U.lessonSel = null; U.lessonGap = Date.now() + LESSON_GAP_MS;
  const box = $('#lesson'); if (box) { box.hidden = true; box.innerHTML = ''; }
  lessonClearSpot(); save();
  const m = $('#main'); if (m && !(U.pz && !U.pz.done)) m.focus({ preventScroll: true });
}
function lessonShow() {
  const el = U.lessonSel && $(U.lessonSel); if (!el) return;
  try { el.scrollIntoView({ block: 'center', behavior: 'auto' }); } catch (e) { /* older browsers */ }
  if (typeof el.focus === 'function') el.focus({ preventScroll: true });
}
// Lessons replace the one-line toasts for the same ideas; with lessons off the toasts come back.
/** @param {string} msg @param {string} key */
function tipToast(msg, key) { if (!LS.on(G)) toast(msg, key); }
function helpLessons() {
  const got = LS.LESSONS.filter((/** @type {any} */ L) => LS.seen(G, L.id));
  return got.length ? '<dl class="lessons">' + got.map((/** @type {any} */ L) => '<dt>' + esc(L.title) + '</dt><dd>' + esc(L.body(G)) + '</dd>').join('') + '</dl>' : '<p class="mut">None yet.</p>';
}

/*<<< game/ui5_lessons.js*/
/*>>> game/ui7_pics.js*/
'use strict';
// ===== UI part 7: the small animated pictures that go with every lesson card =====
// Each picture is plain SVG drawn on a 96 x 56 board. Motion is CSS only (style.css, ".pic"), and body.rm / prefers-reduced-motion switch it off, leaving the still picture.
const PIC_GOLD = '#ffd166', PIC_BLUE = '#6fb1ff', PIC_PINK = '#ff9ad5', PIC_VIO = '#c9a0ff', PIC_GRN = '#7ee0a5', PIC_ORG = '#ffa86b';
/** A five-point star centred on 0,0. */
const PIC_STAR = 'M0-7l2.1 4.4 4.8.6-3.500 3.400.9 4.800L0 3.500-4.300 6.200l.9-4.800-3.500-3.400 4.800-.6z';
/** @type {Record<string, string>} */
const PICS = {
  'first-win': `<g fill="${PIC_GOLD}"><path class="pa pop d0" transform="translate(24 24)" d="${PIC_STAR}"/><path class="pa pop d1" transform="translate(48 24) scale(1.3)" d="${PIC_STAR}"/><path class="pa pop d2" transform="translate(72 24) scale(1.6)" d="${PIC_STAR}"/></g>
<g fill="${PIC_BLUE}"><circle class="pa fall d0" cx="30" cy="40" r="2"/><circle class="pa fall d1" cx="48" cy="42" r="2"/><circle class="pa fall d2" cx="66" cy="40" r="2"/></g>`,
  runes: `<circle cx="48" cy="28" r="18" fill="none" stroke="#4a4690" stroke-width="4"/><circle class="pa ring" cx="48" cy="28" r="18" fill="none" stroke="${PIC_GOLD}" stroke-width="4" stroke-linecap="round"/>
<path d="M44 18v20M44 24l10-6M44 31l10-6" fill="none" stroke="${PIC_GOLD}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g fill="${PIC_BLUE}"><circle class="pa into d0" cx="10" cy="12" r="2.500"/><circle class="pa into d1" cx="10" cy="44" r="2.500"/><circle class="pa into d2" cx="86" cy="28" r="2.500"/></g>`,
  variety: `<g class="pa swapa"><rect x="8" y="10" width="34" height="36" rx="8" fill="#2c2870" stroke="${PIC_GOLD}" stroke-width="2"/><path d="M17 38l8-18 8 18M20 32h10" fill="none" stroke="${PIC_GOLD}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>
<g class="pa swapb"><rect x="54" y="10" width="34" height="36" rx="8" fill="#2c2870" stroke="${PIC_BLUE}" stroke-width="2"/><path d="M62 20h18M62 28h18M62 36h18M71 17v22" fill="none" stroke="${PIC_BLUE}" stroke-width="2.200" stroke-linecap="round"/></g><path d="M44 28h8M49 24l4 4-4 4" fill="none" stroke="#b9b3d9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  scriptorium: `<path d="M18 40L48 14 78 40" fill="none" stroke="#4a4690" stroke-width="3"/><path class="pa travel" d="M18 40L48 14 78 40" fill="none" stroke="${PIC_GOLD}" stroke-width="3" stroke-linecap="round" stroke-dasharray="14 120"/>
<circle cx="18" cy="40" r="7" fill="${PIC_BLUE}"/><circle cx="48" cy="14" r="7" fill="${PIC_PINK}"/><circle cx="78" cy="40" r="7" fill="${PIC_GRN}"/>`,
  anatomy: `<g><rect class="pa lit d0" x="6" y="18" width="26" height="20" rx="10" fill="#2c2870" stroke="${PIC_BLUE}" stroke-width="2"/><path d="M15 28h8M20 25l3 3-3 3" fill="none" stroke="${PIC_BLUE}" stroke-width="2" stroke-linecap="round"/>
<rect class="pa lit d1" x="35" y="18" width="26" height="20" rx="10" fill="#2c2870" stroke="${PIC_PINK}" stroke-width="2"/><path d="M48 23l2.200 4.500 4.800.6-3.500 3.400.9 4.800-4.400-2.300-4.300 2.300.9-4.800-3.500-3.400 4.800-.6z" fill="${PIC_PINK}" transform="translate(0 -1) scale(.9) translate(5 3)"/>
<rect class="pa lit d2" x="64" y="18" width="26" height="20" rx="10" fill="#2c2870" stroke="${PIC_GRN}" stroke-width="2"/><path d="M71 28h12M77 22v12" fill="none" stroke="${PIC_GRN}" stroke-width="2.400" stroke-linecap="round"/></g>`,
  ink: `<path d="M48 6c9 11 16 19 16 28a16 16 0 01-32 0c0-9 7-17 16-28z" fill="#1a1745" stroke="${PIC_BLUE}" stroke-width="2.500"/><clipPath id="pic-drop"><path d="M48 6c9 11 16 19 16 28a16 16 0 01-32 0c0-9 7-17 16-28z"/></clipPath><rect class="pa inkfill" x="30" y="6" width="36" height="44" fill="${PIC_BLUE}" clip-path="url(#pic-drop)"/>`,
  library: `<rect x="14" y="30" width="68" height="18" rx="4" fill="#2c2870" stroke="#4a4690" stroke-width="2"/><path d="M24 30V20h10v10M40 30V14h10v16M56 30V22h10v8" fill="#3b2f8f" stroke="${PIC_VIO}" stroke-width="2" stroke-linejoin="round"/>
<g class="pa drop"><path d="M72 12s6-5 12 0c-6 5-12 0-12 0z" fill="none" stroke="${PIC_VIO}" stroke-width="2"/><circle cx="78" cy="12" r="2" fill="${PIC_VIO}"/></g>`,
  tier2: `<path d="M8 46h24V34H8zM32 46h24V22H32zM56 46h24V10H56z" fill="#2c2870" stroke="#4a4690" stroke-width="2"/><g fill="${PIC_GOLD}"><circle class="pa rise d0" cx="20" cy="28" r="3"/><circle class="pa rise d1" cx="44" cy="16" r="3"/><circle class="pa rise d2" cx="68" cy="4" r="3"/></g>`,
  gilded: `<path d="M48 6l22 18-22 28L26 24z" fill="${PIC_GOLD}" fill-opacity=".35" stroke="${PIC_GOLD}" stroke-width="2.500" stroke-linejoin="round"/><path d="M26 24h44M38 24l10 28 10-28" fill="none" stroke="${PIC_GOLD}" stroke-width="2" stroke-linejoin="round"/><path class="pa shine" d="M30 8l8 0-20 40-8 0z" fill="#fff" fill-opacity=".55"/>`,
  scribe: `<rect x="14" y="10" width="54" height="38" rx="6" fill="#2c2870" stroke="#4a4690" stroke-width="2"/><path class="pa write" d="M22 22h38M22 31h30M22 40h34" fill="none" stroke="${PIC_BLUE}" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="40"/><path class="pa quill" d="M72 8c8 2 12 10 8 18l-6 6-4-4c-2-8 0-14 2-20z" fill="${PIC_GOLD}"/>`,
  synth: `<circle class="pa join a" cx="26" cy="20" r="10" fill="${PIC_BLUE}" fill-opacity=".8"/><circle class="pa join b" cx="70" cy="20" r="10" fill="${PIC_PINK}" fill-opacity=".8"/><circle class="pa join c" cx="48" cy="46" r="10" fill="${PIC_GRN}" fill-opacity=".8"/><path class="pa flash" d="M50 12L42 28h7l-2 14 10-18h-7z" fill="${PIC_GOLD}"/>`,
  sp: `<circle class="pa pulse1" cx="48" cy="28" r="14" fill="none" stroke="${PIC_PINK}" stroke-width="2"/><path d="M52 6L36 32h11l-3 18 18-28H50z" fill="${PIC_PINK}" fill-opacity=".4" stroke="${PIC_PINK}" stroke-width="2.500" stroke-linejoin="round"/>`,
  gate: `<g class="pa shackle"><path d="M34 26V18a14 14 0 0128 0v8" fill="none" stroke="${PIC_GOLD}" stroke-width="5" stroke-linecap="round"/></g><rect x="26" y="26" width="44" height="26" rx="6" fill="#2c2870" stroke="${PIC_GOLD}" stroke-width="2.500"/><path class="pa keygem" d="M48 33l6 5-6 8-6-8z" fill="${PIC_GOLD}"/>`,
  save: `<rect x="22" y="34" width="52" height="14" rx="4" fill="#2c2870" stroke="${PIC_BLUE}" stroke-width="2.500"/><g class="pa bobdown"><path d="M48 6v22M38 20l10 10 10-10" fill="none" stroke="${PIC_GOLD}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  away: `<path d="M30 8a20 20 0 1018 38A16 16 0 0130 8z" fill="${PIC_VIO}" fill-opacity=".5" stroke="${PIC_VIO}" stroke-width="2.500"/><g class="pa gear"><circle cx="70" cy="30" r="8" fill="none" stroke="${PIC_GOLD}" stroke-width="3"/><path d="M70 16v5M70 39v5M56 30h5M79 30h5M60 20l4 4M76 36l4 4M80 20l-4 4M64 36l-4 4" stroke="${PIC_GOLD}" stroke-width="3" stroke-linecap="round"/></g><g fill="#fff"><circle class="pa blink d0" cx="14" cy="14" r="1.600"/><circle class="pa blink d1" cx="52" cy="10" r="1.600"/><circle class="pa blink d2" cx="40" cy="48" r="1.600"/></g>`,
  codex: `<path d="M8 12c14-4 30-2 40 4v34C38 44 22 42 8 46zM88 12c-14-4-30-2-40 4v34c10-6 26-8 40-4z" fill="#2c2870" stroke="${PIC_GOLD}" stroke-width="2.500" stroke-linejoin="round"/><path class="pa flick" d="M48 4c5 6 7 9 7 13a7 7 0 01-14 0c0-4 2-7 7-13z" fill="${PIC_ORG}" stroke="${PIC_GOLD}" stroke-width="1.500"/>`,
  battle: `<circle class="pa pulse1" cx="48" cy="32" r="12" fill="none" stroke="${PIC_ORG}" stroke-width="2"/><path d="M48 16c6 7 10 12 10 18a10 10 0 01-20 0c0-6 4-11 10-18z" fill="${PIC_GOLD}" fill-opacity=".85" stroke="${PIC_ORG}" stroke-width="2" stroke-linejoin="round"/>
<g fill="${PIC_VIO}"><circle class="pa into bt-a" cx="10" cy="32" r="5"/><circle class="pa into bt-b d1" cx="86" cy="32" r="5"/><circle class="pa into bt-c d2" cx="48" cy="5" r="4"/></g>`,
  // The five puzzle kinds
  anagram: `<g class="pa hop d0"><rect x="8" y="16" width="20" height="24" rx="5" fill="#2c2870" stroke="${PIC_GOLD}" stroke-width="2"/><text x="18" y="34" text-anchor="middle" font-size="15" font-weight="700" fill="${PIC_GOLD}">R</text></g><g class="pa hop d1"><rect x="38" y="16" width="20" height="24" rx="5" fill="#2c2870" stroke="${PIC_GOLD}" stroke-width="2"/><text x="48" y="34" text-anchor="middle" font-size="15" font-weight="700" fill="${PIC_GOLD}">U</text></g><g class="pa hop d2"><rect x="68" y="16" width="20" height="24" rx="5" fill="#2c2870" stroke="${PIC_GOLD}" stroke-width="2"/><text x="78" y="34" text-anchor="middle" font-size="15" font-weight="700" fill="${PIC_GOLD}">N</text></g>`,
  sudoku: `<g fill="#2c2870" stroke="${PIC_BLUE}" stroke-width="2"><rect x="24" y="4" width="48" height="48" rx="6"/></g><path d="M48 4v48M24 28h48" stroke="${PIC_BLUE}" stroke-width="2"/><g font-size="14" font-weight="700" text-anchor="middle" fill="${PIC_BLUE}"><text x="36" y="22">1</text><text x="60" y="46">3</text><text class="pa pop d0" x="60" y="22" fill="${PIC_GOLD}">2</text><text class="pa pop d1" x="36" y="46" fill="${PIC_GOLD}">4</text></g>`,
  pipe: `<path d="M4 28h28q8 0 8-8v-4q0-8 8-8h8q8 0 8 8v24q0 8 8 8h16" fill="none" stroke="#2c2870" stroke-width="9" stroke-linecap="round"/><path class="pa travel" d="M4 28h28q8 0 8-8v-4q0-8 8-8h8q8 0 8 8v24q0 8 8 8h16" fill="none" stroke="${PIC_BLUE}" stroke-width="5" stroke-linecap="round" stroke-dasharray="16 110"/>`,
  gradient: `<g><rect class="pa shade d0" x="6" y="12" width="16" height="32" rx="4" fill="#2a2a55"/><rect class="pa shade d1" x="26" y="12" width="16" height="32" rx="4" fill="#4b4b8f"/><rect class="pa shade d2" x="46" y="12" width="16" height="32" rx="4" fill="#7777c4"/><rect class="pa shade d3" x="66" y="12" width="16" height="32" rx="4" fill="#b8b8f0"/></g><path d="M8 52h72M74 48l6 4-6 4" fill="none" stroke="#b9b3d9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  gates: `<g fill="none" stroke="${PIC_VIO}" stroke-width="2.500" stroke-linecap="round"><path d="M6 18h20M6 38h20M62 28h28"/><path d="M26 10h14q14 0 14 18t-14 18H26z" fill="#2c2870"/></g><circle class="pa toggle" cx="12" cy="18" r="4" fill="${PIC_GRN}"/><circle cx="12" cy="38" r="4" fill="#4a4690"/><circle class="pa toggle d1" cx="88" cy="28" r="4" fill="${PIC_GRN}"/>`,
  stopwatch: `<rect x="6" y="22" width="84" height="12" rx="6" fill="#2c2870" stroke="#4a4690" stroke-width="2"/><rect x="48" y="22" width="22" height="12" rx="6" fill="${PIC_GRN}" fill-opacity=".5"/><rect class="pa sweep" x="8" y="14" width="4" height="28" rx="2" fill="${PIC_GOLD}"/>`,
};
/** The animated picture for a lesson, or an empty string when it has none. @param {string} id */
function picHtml(id) {
  const key = /** @type {Record<string, string>} */ ({ 'fac-CALCULUS': 'sudoku', 'fac-OPTICS': 'pipe', 'fac-PERCEPTION': 'gradient', 'fac-CYBERNETICS': 'gates', 'fac-CHRONOS': 'stopwatch' })[id] || id;
  const body = PICS[key]; if (!body) return '';
  return `<svg class="pic" viewBox="0 0 96 56" width="96" height="56" aria-hidden="true" focusable="false" data-pic="${key}">${body}</svg>`;
}

/*<<< game/ui7_pics.js*/
/*>>> game/ui6_iri.js*/
'use strict';
// ===== UI part 6: Iri, the flame that grows with your Radiance =====
const FL = /** @type {any} */ (require)('./flame');
const VO = /** @type {any} */ (require)('./voice');
const BT = /** @type {any} */ (require)('./battle');
const RP = /** @type {any} */ (require)('./replay');
/** @type {any} */ let IRI = null;
/** @type {any} */ let iriV = null;
let iriHide = 0, iriLastLine = '', iriStageSeen = -1, iriPrevExpr = '';
const iriNow = () => performance.now() / 1000;
let iriRaf = 0, iriLast = 0;
const iriDraws = !/jsdom/i.test(navigator.userAgent);   // jsdom has no canvas; the model and the moods still run there
const iriMk = (/** @type {number} */ w, /** @type {number} */ h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const iriShown = () => !!G;
/** The Trial and the Titles wait until there is something for them to count. */
const iriDeep = () => !!G && ((G.m.peakR || 0) > 0 || G.s.ctr.solves >= 1);
/** React to a game event; safe before Iri exists. @param {string} ev @param {any} [arg] */
function iriEv(ev, arg) { if (IRI) { IRI.react(ev, arg); if (!iriRaf) iriPaint(); iriSpeak(ev, arg); } }
/** Show one line in the bubble and the Codex card; milestone lines are also announced. @param {{ text: string, prio: number, hi?: string }} r */
function iriShow(r) {
  iriLastLine = r.text;
  const el = $('#iri-say'), chip = $('#iri-chip');
  if (el && !document.hidden) {
    el.textContent = r.text; const tail = document.createElement('i'); tail.className = 'tail'; el.appendChild(tail); el.hidden = false;
    // the tail points at Iri's own chip, so the words plainly come from her
    try { const h = $('#top'), c = chip && chip.getBoundingClientRect(); if (h && c && c.width) el.style.top = (c.bottom - h.getBoundingClientRect().top + 10) + 'px'; const b = el.getBoundingClientRect(); if (c && c.width && b.width) el.style.setProperty('--tail', Math.max(14, Math.min(b.width - 14, b.right - (c.left + c.width / 2))) + 'px'); } catch (e) { /* layout not available */ }
    if (chip) chip.classList.add('speaking');
    lessonClearHi(); if (r.hi) { const t = $(r.hi); if (t) { t.classList.add('lesson-target'); iriHiEl = t; } }
    clearTimeout(iriHide); iriHide = window.setTimeout(() => { el.hidden = true; if (chip) chip.classList.remove('speaking'); lessonClearHi(); }, VO.holdMs(r.text));
  }
  const last = $('#iri-last'); if (last) last.textContent = 'Iri says: ' + r.text;
  const bs = $('#bt-say'); if (bs) { bs.textContent = r.text; bs.hidden = false; if (U.bt) { clearTimeout(U.bt.sayT); if (U.bt.phase === 'fight') U.bt.sayT = setTimeout(() => { bs.hidden = true; }, VO.holdMs(r.text)); } }
  if (r.prio >= 3) setTimeout(() => announce('Iri says: ' + r.text), 1500);
}
/** @type {Element | null} */ let iriHiEl = null;
function lessonClearHi() { if (iriHiEl) { iriHiEl.classList.remove('lesson-target'); iriHiEl = null; } }
function iriCtx(/** @type {any} */ x) { return Object.assign({ stage: iriModel().stage, asc: G.m.ascensions | 0, tier: G.s.tier | 0 }, x); }
/** The first meeting: three lines in a row, shown once. */
function iriMeet() {
  const step = () => { if (!G || !G.m.set.iriVoice) return; const r = VO.say(iriV, 'meet', iriCtx({}), iriNow()); if (r) { iriShow(r); setTimeout(step, VO.holdMs(r.text) + 300); } };
  step();
}
/** Turn a game event into a spoken line, if one is due. Never speaks for a miss: a stuck player needs quiet. @param {string} ev @param {any} [arg] */
function iriSpeak(ev, arg) {
  if (!G || !iriV || !G.m.set.iriVoice || !iriShown()) return;
  let name = ev, x = {};
  if (ev === 'level') {
    const tops = F.filter((/** @type {string} */ f) => G.s.level[f] >= 10).length;
    if (G.s.level[arg] >= 10) { name = tops >= 6 ? 'allTop' : 'levelTop'; x = { f: arg, n: tops }; } else x = { f: arg };
  } else if (ev === 'ascend') x = { asc: Math.max(1, G.m.ascensions | 0) };
  else if (ev === 'welcome') x = { away: arg | 0 };
  else if (ev === 'battleBest') x = { n: arg | 0 };
  else if (!['solve', 'solve2', 'solve3', 'gilded', 'tier', 'battleBoss', 'battleEvo', 'battleWin', 'battleLose'].includes(ev)) return;
  const r = VO.say(iriV, name, iriCtx(x), iriNow()); if (r) iriShow(r);
}
/** Stage-ups, harmony, idle chatter and waking: things that happen without a click. */
function iriVoiceTick(/** @type {any} */ md) {
  if (!iriV) { iriV = VO.newVoice((G.m.seedBase | 0) || 1); iriV.last = iriNow() - 5; }
  const first = iriStageSeen < 0;
  if (!first && md.stage > iriStageSeen && G.m.set.iriVoice) { const r = VO.say(iriV, 'stageUp', iriCtx({}), iriNow()); if (r) iriShow(r); }
  iriStageSeen = md.stage;
  if (!G.m.tips['iri:h2'] && E.bestHarmony(G.s).H >= 2) { G.m.tips['iri:h2'] = 1; if (!first && G.m.set.iriVoice) { const r = VO.say(iriV, 'harmonyUp', iriCtx({}), iriNow()); if (r) iriShow(r); } }
  const e = IRI.expr();
  if (G.m.set.iriVoice && e !== iriPrevExpr) {
    const asleep = (/** @type {string} */ n) => n === 'drowsy' || n === 'dormant';
    const nm = e === 'drowsy' && iriPrevExpr !== 'dormant' ? 'drowsy' : asleep(iriPrevExpr) && !asleep(e) ? 'wake' : '';
    if (nm) { const r = VO.say(iriV, nm, iriCtx({}), iriNow()); if (r) iriShow(r); }
  }
  iriPrevExpr = e;
  if (G.m.set.iriVoice && e === 'content') { const r = VO.say(iriV, 'chatter', iriCtx({}), iriNow()); if (r) iriShow(r); }
}
function iriModel() { return FL.modelOf(G.s, G.m, E.bestHarmony(G.s).H); }
function iriPaint() {
  if (!IRI || !iriDraws) return;
  for (const c of /** @type {any[]} */ ([$('#iri-chip canvas'), $('#iri-big'), $('#iri-ov'), $('#iri-bt')])) {
    if (!c || !c.clientWidth) continue;
    const dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    IRI.draw(c.getContext('2d'), w, h);
  }
}
function iriLoop(/** @type {number} */ t) {
  iriRaf = 0; if (!IRI || !iriDraws || document.hidden || RM() || !($('#iri-chip canvas') || $('#iri-big') || $('#iri-ov') || $('#iri-bt'))) return;
  IRI.advance(t - (iriLast || t)); iriLast = t; iriPaint(); iriRaf = requestAnimationFrame(iriLoop);
}
/** Called from the 250 ms frame: keeps the model, the labels and the animation loop in step with the save. */
function iriSync() {
  const chip = $('#iri-chip'); if (!chip || !G) return;
  const on = iriShown(); chip.hidden = !on; if (!on) return;
  if (!IRI) IRI = FL.create({ mk: iriMk, seed: (G.m.seedBase | 0) || 1, rm: RM() });
  const rm = RM(); IRI.setReduced(rm);
  const md = iriModel(); IRI.setModel(md);
  { const pz = /** @type {any} */ (U).pz; IRI.setFocus(!!(pz && !pz.done && U.tab === 'solve')); }
  if (!iriV) { iriV = VO.newVoice((G.m.seedBase | 0) || 1); iriV.last = iriNow() - 5; }
  if (!G.m.tips['iri:met']) { G.m.tips['iri:met'] = 1; IRI.react('meet'); iriMeet(); }
  iriVoiceTick(md);
  const label = FL.describe(md, IRI.expr()); chip.setAttribute('aria-label', label + ' Open Iri\'s card.');
  const big = $('#iri-big'); if (big) { big.setAttribute('aria-label', label); const t = $('#iri-text'); if (t) t.textContent = label; }
  if (rm) { IRI.advance(250); iriPaint(); } else if (iriDraws && !iriRaf && !document.hidden) { iriLast = 0; iriRaf = requestAnimationFrame(iriLoop); }
}
/** Iri's card as a window you open by clicking Iri. @returns {string} */
function iriOverlayHtml() {
  const md = iriModel(), cur = md.stage, nxt = FL.STAGES[cur + 1], label = FL.describe(md, IRI ? IRI.expr() : 'content');
  const track = FL.STAGES.map((/** @type {any} */ x, /** @type {number} */ i) => `<li ${i === cur ? 'aria-current="step"' : ''}>${i < cur ? '&#10003; ' : i === cur ? '&#9679; ' : '&#9675; '}${esc(x[0])}${i === cur ? ' <span class="mut">(now)</span>' : ''}</li>`).join('');
  const rad = `Radiance <b>${Math.round(md.peak)}</b>${nxt ? ' &middot; ' + esc(nxt[0]) + ' at ' + nxt[1] : ' &middot; the highest stage'}`;
  return `<h2 id="ov-h">Iri</h2><div class="iri-card iri-ov"><canvas id="iri-ov" width="160" height="200" role="img" aria-label="${esc(label)}"></canvas><div class="iri-info"><p class="harm">${esc(md.stageName)} &middot; ${rad}</p><p class="mut">${esc(label)}</p><p class="iri-last">${iriLastLine ? 'Iri says: ' + esc(iriLastLine) : ''}</p><ol class="iri-track">${track}</ol></div></div><p class="mut">Iri grows with your Radiance, the sum of your runes, spells and Axioms. It never shrinks, even when you Ascend.</p><div class="row">${iriDeep() ? '<button class="primary" data-act="open-battle">Fight in the Battle</button>' : ''}<button class="${iriDeep() ? '' : 'primary'}" data-act="iri-codex">Open the Codex</button><button data-act="close-overlay" data-focus>Close</button></div>`;
}
/** The Iri card at the top of the Codex. */
function iriCard() {
  if (!iriShown()) return '';
  const md = iriModel(), cur = md.stage;
  const track = FL.STAGES.map((/** @type {any} */ x, /** @type {number} */ i) => `<li ${i === cur ? 'aria-current="step"' : ''}>${i < cur ? '&#10003; ' : i === cur ? '&#9679; ' : '&#9675; '}${esc(x[0])}${i === cur ? ' <span class="mut">(now)</span>' : ''}</li>`).join('');
  return `<div class="panel iri-card"><canvas id="iri-big" width="160" height="200" role="img" aria-label=""></canvas><div class="iri-info"><h3 style="margin-top:0">Iri</h3><p id="iri-text" class="mut"></p><p id="iri-last" class="iri-last">${iriLastLine ? 'Iri says: ' + esc(iriLastLine) : ''}</p><ol class="iri-track">${track}</ol><p class="mut" style="margin-bottom:0">Iri grows with your Radiance, the sum of your runes, spells and Axioms. It never shrinks, even when you Ascend. Its colours show which runes you have inked, and its steadiness shows how well your spells harmonise.</p></div></div>`;
}
for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, () => { if (IRI) IRI.touch(); }, { passive: true });

// ----- Iri's Battle: the played fight. battle.js is the whole simulation; this is the window, the loop and the picture -----
const BT_FXCAP = 70;
/** @param {string} sel @param {string | number} v */
function btSet(sel, v) { const el = $(sel); if (el && el.textContent !== String(v)) el.textContent = String(v); }
/** @param {string} sel @param {number} pct */
function btBar(sel, pct) { const el = $(sel); if (el) el.style.width = Math.max(0, Math.min(100, pct)).toFixed(1) + '%'; }
function btFocusCtl() { const p = $('[data-act="bt-pause"]'); if (p) /** @type {HTMLElement} */ (p).focus({ preventScroll: true }); }
// ---------- motion: one helper, so every animation has the same reduced-motion twin ----------
/** Run a Web Animation unless motion is reduced or unsupported. @param {Element | null} el @param {Keyframe[]} kf @param {KeyframeAnimationOptions} o */
function fxa(el, kf, o) { if (!el || RM() || typeof (/** @type {any} */ (el)).animate !== 'function') return null; try { return /** @type {any} */ (el).animate(kf, o); } catch (e) { return null; } }
/** The Rite portal: a ring of the faculty's colour opens out of Iri (in) or closes back onto her (out). Purely visual; state has already changed underneath. @param {string} f @param {'in' | 'out'} dir */
function ritePortal(f, dir) {
  if (typeof document.body.animate !== 'function') return;
  const col = FCOL[f] || '#ffd166', ir = $('#iri-bt'), r = ir ? ir.getBoundingClientRect() : null;
  const x = r && r.width ? r.left + r.width / 2 : innerWidth / 2, y = r && r.width ? r.top + r.height / 2 : innerHeight / 2;
  const v = document.createElement('div'); v.className = 'portal'; v.setAttribute('aria-hidden', 'true');
  v.style.background = `radial-gradient(circle at ${x}px ${y}px, ${col}99 0, ${col}33 22%, #0a0818d9 60%)`;
  const ring = document.createElement('i'); ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.style.borderColor = col; ring.style.boxShadow = `0 0 24px ${col}, inset 0 0 18px ${col}`; v.appendChild(ring);
  if (ir && r && r.width) { try { const src = /** @type {HTMLCanvasElement} */ (ir), cp = document.createElement('canvas'); cp.width = src.width; cp.height = src.height; const k2 = cp.getContext('2d'); if (k2) k2.drawImage(src, 0, 0); cp.className = 'portal-iri'; Object.assign(cp.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); v.appendChild(cp); } catch (e) { /* no copy, ring only */ } }
  document.body.appendChild(v); const done = () => v.remove();
  if (RM()) { v.animate([{ opacity: 0.6 }, { opacity: 0 }], { duration: 150 }).onfinish = done; return; }
  const big = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40;
  if (dir === 'in') {
    v.animate([{ clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 1 }, { clipPath: `circle(${big}px at ${x}px ${y}px)`, opacity: 1, offset: 0.55 }, { clipPath: `circle(${big}px at ${x}px ${y}px)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.3,.6,.2,1)' }).onfinish = done;
    ring.animate([{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(9)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
  } else {
    v.animate([{ clipPath: `circle(${big}px at ${x}px ${y}px)`, opacity: 0.9 }, { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.9, offset: 0.7 }, { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = done;
    ring.animate([{ transform: 'translate(-50%,-50%) scale(9)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%,-50%) scale(1.6)', opacity: 0 }], { duration: 460, easing: 'ease-in' });
  }
}
/** Puzzle feedback after a redraw: compare with what was on screen last time and move only what changed. */
function pzFx() {
  const pz = U.pz, box = $('#pzbox'); if (!pz || !box) return; const mem = pz._fx || (pz._fx = {}), first = !mem.k; mem.k = 1;
  if (pz.key === 'pipe') { const now = pz.input.rots.slice(); if (!first) now.forEach((v, i) => { if (v !== mem.pr[i]) fxa(box.querySelector(`[data-i="${i}"] svg`), [{ transform: 'rotate(-90deg)' }, { transform: 'rotate(0)' }], { duration: 150, easing: 'cubic-bezier(.3,1.4,.5,1)' }); }); mem.pr = now; }
  else if (pz.key === 'gates') {
    const now = [...box.querySelectorAll('.gate-row .badge, .gates > p .badge')].map((e) => e.classList.contains('on'));
    if (!first) { let step = 0; now.forEach((v, i) => { if (v !== mem.gv[i]) { const row = box.querySelectorAll('.gate-row, .gates > p:last-child')[i]; fxa(row, [{ background: v ? '#7ee0a555' : '#ff8a8a33', transform: 'translateX(4px)' }, { background: '', transform: 'none' }], { duration: 420, delay: 90 * step++, easing: 'ease-out', fill: 'backwards' }); } }); }
    mem.gv = now;
  }
  else if (pz.key === 'sudoku') {
    const b = pz.input.board, now = b.map((r) => r.slice()), cells = box.querySelectorAll('.su button');
    if (!first) { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (now[r][c] !== mem.sv[r][c] && now[r][c]) fxa(cells[r * 4 + c], [{ transform: 'scale(.6)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
      const full = (/** @type {number[]} */ a) => a.every((v) => v) && new Set(a).size === 4, rows = (/** @type {number[][]} */ B) => [0, 1, 2, 3].map((r) => full(B[r])), cols = (/** @type {number[][]} */ B) => [0, 1, 2, 3].map((c) => full(B.map((r) => r[c])));
      const r0 = rows(mem.sv), r1 = rows(now), c0 = cols(mem.sv), c1 = cols(now);
      for (let k = 0; k < 4; k++) { if (r1[k] && !r0[k]) for (let c = 0; c < 4; c++) fxa(cells[k * 4 + c], [{ boxShadow: '0 0 0 0 #ffd16600' }, { boxShadow: '0 0 0 3px #ffd166cc' }, { boxShadow: '0 0 0 0 #ffd16600' }], { duration: 520, delay: c * 45 }); if (c1[k] && !c0[k]) for (let r = 0; r < 4; r++) fxa(cells[r * 4 + k], [{ boxShadow: '0 0 0 0 #ffd16600' }, { boxShadow: '0 0 0 3px #ffd166cc' }, { boxShadow: '0 0 0 0 #ffd16600' }], { duration: 520, delay: r * 45 }); } }
    mem.sv = now;
  }
  else if (pz.key === 'gradient') { const s = box.querySelector('.grad button.sel'), idx = s ? [...box.querySelectorAll('.grad button')].indexOf(s) : -1; if (!first && idx >= 0 && idx !== mem.gs) fxa(s, [{ transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }], { duration: 140, easing: 'ease-out' }); mem.gs = idx; }
}
/** Iri's battle silhouettes: one readable shape per foe, so a glance tells you what is coming. @param {CanvasRenderingContext2D} x @param {any} e @param {number} cx @param {number} cy @param {number} tm @param {boolean} rm */
function btShape(x, e, cx, cy, tm, rm) {
  const r = e.r, X = e.x, Y = e.y; x.beginPath();
  switch (e.type) {
    case 'mote': { const w = rm ? 0 : Math.sin(tm * 9 + e.id) * 0.12, k = r * (1.2 + w); x.moveTo(X, Y - k); x.lineTo(X + k * 0.95, Y + k * 0.62); x.lineTo(X - k * 0.95, Y + k * 0.62); x.closePath(); break; }
    case 'husk': { const k = r * 0.85; if (x.roundRect) x.roundRect(X - k, Y - k, 2 * k, 2 * k, r * 0.45); else x.arc(X, Y, r, 0, 6.283); break; }
    case 'brute': for (let i = 0; i < 6; i++) { const a = i * 1.0472 + 0.5236; i ? x.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r) : x.moveTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); } x.closePath(); break;
    case 'stalker': { const a = Math.atan2(cy - Y, cx - X); x.moveTo(X + Math.cos(a) * r * 1.4, Y + Math.sin(a) * r * 1.4); x.lineTo(X + Math.cos(a + 2.4) * r, Y + Math.sin(a + 2.4) * r); x.lineTo(X + Math.cos(a + Math.PI) * r * 0.35, Y + Math.sin(a + Math.PI) * r * 0.35); x.lineTo(X + Math.cos(a - 2.4) * r, Y + Math.sin(a - 2.4) * r); x.closePath(); break; }
    case 'spitter': for (let i = 0; i < 16; i++) { const a = i * 0.3927 + (rm ? 0 : tm * 0.8), rr = i % 2 ? r * 0.78 : r * 1.12; i ? x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr) : x.moveTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr); } x.closePath(); break;
    case 'boss': for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.5708 + (rm ? 0 : tm * 0.25), rr = i % 2 ? r * 0.62 : r * 1.08; i ? x.lineTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr) : x.moveTo(X + Math.cos(a) * rr, Y + Math.sin(a) * rr); } x.closePath(); break;
    default: x.arc(X, Y, r, 0, 6.283);
  }
}
// ---------- the Hall: everything you have done, in one window with tabs ----------
const HALL_TABS = [['chronicle', 'Chronicle'], ['ach', 'Achievements'], ['titles', 'Titles'], ['record', 'Record'], ['recent', 'Recent']];
function hallHtml() {
  const tab = HALL_TABS.some(([k]) => k === U.hallTab) ? U.hallTab : (U.hallTab = 'chronicle');
  const bar = '<div class="hall-tabs row" role="tablist" aria-label="Hall sections">' + HALL_TABS.map(([k, n]) => `<button role="tab" id="hall-t-${k}" aria-controls="hall-panel" tabindex="${k === tab ? 0 : -1}" data-act="hall-tab" data-t="${k}" aria-selected="${k === tab}"${k === tab ? ' data-focus' : ''}>${n}</button>`).join('') + '</div>';
  let body = '';
  if (tab === 'chronicle') body = chronicleBody();
  else if (tab === 'ach') { const got = E.ACH.filter((a) => G.m.ach[a[0]]).length; body = `<p class="mut">${got} of ${E.ACH.length} earned.</p><ul class="achs">${E.ACH.map((a) => `<li class="${G.m.ach[a[0]] ? 'got' : ''}">${G.m.ach[a[0]] ? '&#10003;' : '&#9675;'} <b>${esc(a[1])}</b> <span class="mut">${esc(a[2])}</span></li>`).join('')}</ul><h3>Three-star stamps</h3><table><tbody>${F.map((f) => `<tr><td style="color:${FCOL[f]}">${FN[f]}</td><td>${G.m.stamps[f].length}</td></tr>`).join('')}</tbody></table>`; }
  else if (tab === 'titles') body = iriDeep() ? titlesHtml() : '<p class="mut">Titles arrive with your first solve.</p>';
  else if (tab === 'record') body = recordHtml() + historyCardHtml() + `<div class="panel"><h3 style="margin-top:0">Your puzzle times</h3>${solveTable()}</div>`;
  else { const L = (U.toastLog || []).slice().reverse(); body = L.length ? '<ol class="clog">' + L.map((x) => `<li>${esc(x.m)}</li>`).join('') + '</ol>' : '<p class="mut">Nothing yet this session. Every message that pops up is kept here until you close the game.</p>'; }
  return `<h2 id="ov-h">Hall</h2>${bar}<div class="hall-body" id="hall-panel" role="tabpanel" aria-labelledby="hall-t-${tab}">${body}</div><div class="row"><button class="primary" data-act="close-overlay">Close</button></div>`;
}
function keysHtml() {
  const K = [['Anywhere', [['?', 'This list'], ['J', 'Open the Hall'], ['Alt+1 to Alt+5', 'Switch sections'], ['Esc', 'Close a window or leave a puzzle']]], ['After a solve', [['N or Enter', 'Next puzzle (lowest rune first)']]], ['In a puzzle', [['Arrows', 'Move'], ['Enter or Space', 'Act'], ['Letters', 'Type anagram words'], ['1 to 4', 'Fill Sudoku, toggle gates'], ['H', 'Hint (costs a star)']]], ['In a fight', [[bkey('up') + bkey('left') + bkey('down') + bkey('right') + ' or arrows', 'Move Iri'], [bkey('pause'), 'Pause'], [bkey('rite'), 'Cast a Rite'], [bkey('burst'), 'Surgeburst at Iri'], ['1 to 3', 'Pick an upgrade']]]];
  return `<h2 id="ov-h">Keys</h2>${K.map(([h, rows]) => `<h3>${h}</h3><dl class="keys">${/** @type {any[]} */ (rows).map(([k, d]) => `<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(d)}</dd>`).join('')}</dl>`).join('')}<p class="mut">Letter shortcuts can be turned off in Settings.</p><div class="row"><button class="primary" data-act="close-overlay" data-focus>Close</button></div>`;
}
/** Spread free Attunement points one at a time across bonuses that are still under their cap. Returns how many were placed. */
function attEven() {
  let n = 0;
  for (let guard = 0; guard < 2000 && E.attuneFree(G) > 0; guard++) {
    const open = E.cxView(G).stats.filter((/** @type {any} */ s) => s.bonus < s.cap - 1e-9); if (!open.length) break;
    open.sort((/** @type {any} */ a, /** @type {any} */ b) => a.pts - b.pts); if (!E.attuneAdd(G, open[0].k, 1)) break; n++;
  }
  return n;
}
// ---------- the Weave in the interface: Transcription panel, Rites, Chronicle ----------
function chapterToast(/** @type {{name: string}[]} */ list) { if (!list.length) return; Snd.chapter(); iriEv('chapter'); toast(list.length === 1 ? 'New chapter: ' + list[0].name + '. It is in the Hall (J).' : list.length + ' new chapters: ' + list.map((c) => c.name).join(', ') + '. They are in the Hall (J).'); }
function battleWeaveHtml() {
  const v = E.weaveView(G), lo = v.lo;
  const lines = lo.lines.length ? lo.lines.map((/** @type {any} */ l) => `<li><b style="color:${FCOL[l.f]}">${esc(FN[l.f])}</b> &rarr; Iri ${lo.on ? 'starts' : 'would start'} with ${esc(l.name)} at rank ${l.rank} <span class="mut">(${l.from} scribed spell${l.from === 1 ? '' : 's'} use it)</span></li>`).join('') : '<li class="mut">Scribe spells in the Scriptorium and their faculties become Iri\'s starting passives.</li>';
  const notes = v.notes.map((/** @type {any} */ n) => `<li><b style="color:${FCOL[n.f]}">${esc(FN[n.f])}</b> ${esc(n.name)} Rite lasts ${n.secs} s &middot; notes ${n.n} of ${n.max} ${n.n >= n.max ? '' : `<button data-act="wv-note" data-f="${n.f}"${v.cinders >= n.cost ? '' : ' aria-disabled="true"'}>Add a note (${n.cost} Cinders)</button>`}</li>`).join('');
  return `<div class="panel bt-weave"><h3 style="margin-top:0">Transcription</h3><ul>${lines}</ul><button data-act="bt-trans" aria-pressed="${lo.on ? 'true' : 'false'}">Start with my scribed spells: ${lo.on ? 'on' : 'off'}</button>
<h3>Rites and Field Notes</h3><p class="mut">In a fight, ${G.m.set.keys ? 'press ' + bkey('rite') + ' or the Rite button' : 'use the Rite button'}, pick a faculty and solve one of its real puzzles. There is no timer and the fight waits. Solving it lends Iri that faculty's passive for a while, once per wave. You have <b>${fmt(v.cinders)}</b> Cinders, which new waves pay. Rites never pay shards.</p><ul>${notes}</ul></div>`;
}
function chronicleHtml() { return `<h2 id="ov-h">Chronicle</h2>${chronicleBody()}<div class="row"><button class="primary" data-act="close-overlay" data-focus>Close</button></div>`; }
function chronicleBody() {
  const v = E.weaveView(G), got = v.chapters.filter((/** @type {any} */ c) => c.got).length;
  const seen = U.chSeen || (U.chSeen = new Set()); let fi = 0; const ch = v.chapters.map((/** @type {any} */ c) => c.got ? `<li class="got${seen.has(c.id) ? '' : ' fresh'}" style="--i:${seen.has(c.id) ? 0 : fi++}"><b>${esc(c.name)}</b><p>${esc(c.text)}</p></li>` : '<li class="lock"><b>An unwritten chapter</b><p class="mut">Something still has to happen first.</p></li>').join('');
  const lg = v.chron.length ? v.chron.map((/** @type {any} */ e) => `<li><span class="mut">#${e.n}</span> ${esc(e.x)}</li>`).join('') : '<li class="mut">Nothing yet. The Chronicle writes itself as you play, and never takes anything back.</li>';
  return `${(v.chapters.forEach((/** @type {any} */ c) => { if (c.got) seen.add(c.id); }), '')}<p class="mut">${got} of ${v.chapters.length} chapters written. ${v.riteWins} Rite${v.riteWins === 1 ? '' : 's'} solved.</p><ol class="chs">${ch}</ol><h3>Open Questions</h3><ul class="qs">${v.qs.map((/** @type {any} */ x) => `<li><b>${esc(x.q)}</b> ${x.got ? esc(x.a) : '<span class="mut">Still open. Play and it will answer itself.</span>'}</li>`).join('')}</ul><h3>What has happened</h3><ol class="clog" reversed>${lg}</ol>`;
}
function riteBarHtml() {
  const R = U.rite, n = E.weaveView(G).notes.find((/** @type {any} */ x) => x.f === R.f);
  return `<div class="panel rite-bar" role="group" aria-label="Rite"><b>Rite of ${esc(FN[R.f])}</b> <span class="mut">The fight is waiting and there is no timer. Solve this to lend Iri ${esc(n.name)} for ${n.secs} s, or go back. Nothing is lost either way.</span></div>`;
}
/** Open the Rite picker (or close it). The fight pauses while it is open. */
function btRiteMenu() {
  const b = U.bt, el = $('#bt-ritepick'); if (!b || b.phase !== 'fight' || !b.st || b.st.over || !el) return;
  if (!el.hidden) { el.hidden = true; if (!b.prePause) btPause(false); return; }
  if (b.st.riteWave === b.st.wave) { announce('The next Rite is ready on the next wave.'); btSet('#bt-bank', 'The next Rite is ready on the next wave.'); return; }
  b.prePause = b.paused; btPause(true);
  el.innerHTML = '<span class="mut">Cast which Rite? The fight waits.</span> ' + E.weaveView(G).notes.map((/** @type {any} */ n) => `<button data-act="bt-rite-go" data-f="${n.f}" style="border-color:${FCOL[n.f]}">${esc(FN[n.f])}: ${esc(n.name)}</button>`).join('');
  el.hidden = false; const first = el.querySelector('button'); if (first) /** @type {HTMLElement} */ (first).focus();
}
function riteStart(/** @type {string} */ f) {
  const b = U.bt; if (!b || b.phase !== 'fight' || !b.st || b.st.over || U.rite || E.LABEL[f] === undefined || b.st.riteWave === b.st.wave) return;
  btPause(true);
  const pz = E.riteBuild(G, f, b.st.wave);
  U.rite = { f, wave: b.st.wave, tab: U.tab }; U.rift = null; U.riftRes = null; U.result = null;
  ritePortal(f, 'in'); U.screen = null; renderOverlay();       // not closeOverlay: that would end the fight
  openPz(pz, 'Rite. The fight waits. ');
}
function riteWin() { const pz = U.pz; if (!pz || pz.done) return; stopRaf(); pz.done = true; Snd.solve(pz.faculty, 2); buzz(14); riteBack(true); }
/** Go back to the fight, with the surge if the Rite was solved. @param {boolean} won */
function riteBack(won) {
  const R = U.rite; U.rite = null; stopRaf(); if (U.pz) U.pz.done = true; U.pz = null; U.result = null;
  const b = U.bt; if (!R || !b || !b.st || b.phase !== 'fight') { render(); return; }
  let rep = null; if (won) { rep = E.riteDone(G, R.f, b.st); RP.surge(b.rec, rep.pid, rep.secs); Snd.gift(); iriEv('solve3'); save(); }
  b.sigL = ''; b.sigO = ''; if (R.tab) U.tab = R.tab; render(); U.screen = 'battle'; renderOverlay(); iriPaint(); btBindCanvas(); btHud(); btLoadout(); btOffers(); btDraw(); if (b.prePause) { b.paused = false; btPause(true); } else btPause(false);
  ritePortal(R.f, 'out');
  if (rep && !RM()) { const pc = BT.PASSIVES[rep.pid].color; b.fx.push({ k: 'ring', x: b.st.px, y: b.st.py, t: 0, max: 0.6, r1: 140, color: pc }, { k: 'flash', t: 0, max: 0.35, color: pc }); b.stop = 0.14; btDraw(); }
  if (rep) { Snd.rite(); iriEv('riteWin'); announce('Rite solved. ' + rep.name + ' surges for ' + rep.secs + ' seconds.'); if (rep.chapters.length) chapterToast(rep.chapters); } else announce('Back in the fight. Nothing was lost.');
}
/** Open the window on its first page. */
function btOpen() { titleWatch(true); U.bt = { phase: 'ready', st: null, paused: false, fast: false, acc: 0, last: 0, raf: 0, fx: [], shake: 0, xp: 0, ups: 0, sigL: '', sigO: '', low: false, sayT: 0, boss: false, keys: {}, ptr: null, best0: G.m.battle.best }; openOverlay('battle'); iriPaint(); }
/** Begin a run. */
function btStart() {
  const b = U.bt; if (!b) return; if (b.raf) cancelAnimationFrame(b.raf);
  const su = E.battleSetup(G); Object.assign(b, { phase: 'fight', lb: null, fin: null, st: E.battleNew(G, su), rec: RP.start(su.seed, su.hero, su.opts), paused: false, acc: 0, last: 0, raf: 0, fx: [], shake: 0, xp: 0, ups: 0, sigL: '', sigO: '', low: false, boss: false, keys: {}, ptr: null, best0: G.m.battle.best, trail: [], born: new Map(), stop: 0 });
  renderOverlay(); iriPaint(); btBindCanvas(); btHud(); btLoadout(); btOffers(); btDraw(); btRun();
  announce('The battle begins. Wave 1.');
}
function btBindCanvas() {
  const c = $('#bt-cv'); if (!c) return;
  const at = (/** @type {PointerEvent} */ e) => { const r = c.getBoundingClientRect(); return r.width ? { x: (e.clientX - r.left) / r.width * BT.W, y: (e.clientY - r.top) / r.height * BT.H } : null; };
  c.addEventListener('pointerdown', (/** @type {PointerEvent} */ e) => { const p = at(e), b = U.bt; if (!p || !b) return; e.preventDefault(); if (b.st && b.st.burst >= 100) { btBurst(p.x, p.y); return; } b.ptr = p; try { c.setPointerCapture(e.pointerId); } catch (_) { /* no capture in this host */ } });
  c.addEventListener('pointermove', (/** @type {PointerEvent} */ e) => { const b = U.bt; if (b && b.ptr) { const p = at(e); if (p) b.ptr = p; } });
  for (const ev of ['pointerup', 'pointercancel']) c.addEventListener(ev, () => { if (U.bt) U.bt.ptr = null; });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (U.bt && U.bt.st && document.contains(c)) btDraw(); }).observe(c);   // Iri's marker is placed in pixels, so redraw when the canvas changes size
}
function btRun() { const b = U.bt; if (!b || b.raf || b.paused || b.phase !== 'fight' || typeof requestAnimationFrame !== 'function') return; b.last = 0; b.raf = requestAnimationFrame(btFrame); }
/** @param {number} ts */
function btFrame(ts) {
  const b = U.bt; if (!b) return; b.raf = 0;
  if (U.screen !== 'battle' || b.phase !== 'fight' || b.paused) return;
  if (document.hidden) { btPause(true); return; }
  const dt = b.last ? Math.min(0.25, (ts - b.last) / 1000) : 0; b.last = ts;
  if (b.stop > 0) { b.stop -= dt; btFx(dt * 0.25); } else { btAdvance(dt * (b.fast ? 2 : 1)); btFx(dt); }
  btDraw();
  if (U.bt === b && b.phase === 'fight' && !b.paused) b.raf = requestAnimationFrame(btFrame);
}
/** Run the fight forward by sec seconds of game time, in whole fixed steps. The loop calls this; so can a test. @param {number} sec */
function btAdvance(sec) {
  const b = U.bt; if (!b || !b.st || b.phase !== 'fight') return; const st = b.st; b.acc += sec; let n = 0;
  btInput(b);
  while (b.acc >= BT.TICK && n < 12 && !st.over) {
    if (st.pending.length && !st.auto) { b.acc = 0; break; }
    RP.tick(b.rec, st); BT.step(st, BT.TICK); b.acc -= BT.TICK; n++; btEvents(); if (U.bt !== b || b.phase !== 'fight') return;
  }
  if (b.acc > 0.5) b.acc = 0;
  btHud(); btLoadout(); btOffers();
}
/** React to what the last steps did: sound, Iri's face, the log for screen readers, banking at each wave. */
function btEvents() {
  const b = U.bt; if (!b || !b.st) return; const st = b.st, rm = RM();
  for (const ev of BT.drain(st)) {
    switch (ev.type) {
      case 'hit': if (!rm && b.fx.length < BT_FXCAP) b.fx.push({ k: 'num', x: ev.x, y: ev.y, t: 0, text: String(ev.amount), color: ev.color }); break;
      case 'kill': if (!rm) for (let i = 0; i < (ev.boss ? 14 : 3) && b.fx.length < BT_FXCAP; i++) { const a = (i * 2.399) % 6.283, sp = 40 + (i % 3) * 26; b.fx.push({ k: 'p', x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, color: ev.color }); } if (!rm && b.fx.length < BT_FXCAP) b.fx.push({ k: 'ring', x: ev.x, y: ev.y, t: 0, max: ev.boss ? 0.6 : 0.28, r1: ev.boss ? 90 : 22, color: ev.color }); break;
      case 'bosskill': b.shake = rm ? 0 : 0.5; if (!rm) b.stop = 0.12; Snd.gift(); announce('The boss is down.'); break;
      case 'boss': b.boss = true; Snd.coin(); announce('A boss approaches.'); iriEv('battleBoss'); break;
      case 'wave': { const r = btBank(); announce('Wave ' + ev.wave + (r && r.xp ? ', plus ' + r.xp + ' experience.' : '.')); if (r && r.best > b.best0) { b.best0 = r.best; iriEv('battleBest', r.best); } break; }
      case 'levelup': fxa($('#bt-xp'), [{ filter: 'brightness(2.2)' }, { filter: 'brightness(1)' }], { duration: 450 }); Snd.bell(); iriEv('battleUp'); announce(st.auto ? 'Level ' + ev.level + '. Iri chooses.' : 'Level ' + ev.level + '. Choose an upgrade.'); break;
      case 'evolve': Snd.synth(); iriEv('battleEvo'); announce(ev.name + ' evolved.'); break;
      case 'burst': if (!rm) { b.fx.push({ k: 'ring', x: ev.x, y: ev.y, t: 0, max: 0.5, r1: 360, color: '#ffffff' }); b.shake = 0.35; b.stop = 0.08; } Snd.chord(); break;
      case 'slamwarn': b.fx.push({ k: 'warn', x: ev.x, y: ev.y, t: 0, max: ev.t, r1: ev.r, color: '#ff7a7a' }); announce('Boss slam. Move away.'); break;
      case 'morphWarn': if (b.sayM = (b.sayM || 0) + 1, b.sayM <= 3 || b.sayM % 3 === 0) announce('The walls will change to ' + ev.n + ' sides.'); break;
      case 'lungeWarn': announce(ev.k2 >= 0 ? 'The ' + btSide(st, ev.k) + ' and ' + btSide(st, ev.k2) + ' walls are about to lunge together.' : 'The ' + btSide(st, ev.k) + ' wall is about to lunge.'); break;
      case 'wallsPart': announce('The walls part to make room for the boss.'); break;
      case 'ward': b.shake = rm ? 0 : 0.3; announce('Ward spent. Iri is moved to safety.'); break;
      case 'slam': if (!rm) { b.fx.push({ k: 'ring', x: ev.x, y: ev.y, t: 0, max: 0.4, r1: 120, color: '#ff7a7a' }); b.shake = Math.max(b.shake, 0.2); } break;
      case 'chain': if (!rm && b.fx.length < BT_FXCAP) b.fx.push({ k: 'chain', seg: ev.segments, t: 0, max: 0.25, color: ev.color }); break;
      case 'surgeEnd': Snd.surgeEnd(); announce('The surge fades.'); break;
      case 'over': case 'won': btFinish(); return;
      default: break;
    }
  }
  if (st.hp / st.hpMax < 0.3 && !b.low) { b.low = true; announce('Health low.'); } else if (st.hp / st.hpMax > 0.5) b.low = false;
}
/** The sentence that names what ended the run. @param {any} st */
function btKillerText(st) {
  const k = RP.killer(st); if (!k) return st.wallHit ? 'A closing wall caught Iri.' : 'The foes were too many this time.';
  return 'The ' + k.dir + ' wall caught Iri' + (k.pincer ? ' in a pincer lunge' : k.act === 'lunging' ? ' as it lunged' : k.act === 'shifting' ? ' as the walls changed shape' : ' as the walls closed in') + '.';
}
const LB_TICKS = 150, LB_SLOW = 0.35;   // Last Breath: the final 5 s of game time, played at about a third of speed
/** Replay the last 5 seconds of a lost run in slow motion. Starts paused under reduced motion or Calm Mode. */
function btLb() {
  const b = U.bt; if (!b || b.phase !== 'done' || !b.rec || !b.st || b.st.won) return;
  const p = RP.player(b.rec); if (!p) { btSet('#bt-say', 'This run was too long to replay.'); return; }
  const from = Math.max(0, p.total - LB_TICKS); while (p.n < from && p.step());
  BT.drain(p.st); b.trail = []; b.born = new Map(); b.fin = b.st; b.st = p.st; b.lb = { p, acc: 0, paused: RM() || !!G.m.set.calm }; b.phase = 'replay'; b.fx = []; b.shake = 0; b.stop = 0;
  renderOverlay(); iriPaint(); btBindCanvas(); btDraw();
  announce('Last Breath. The final five seconds, in slow motion.' + (b.lb.paused ? ' Press Play to watch.' : ''));
  btLbRun();
}
function btLbRun() { const b = U.bt; if (!b || b.phase !== 'replay' || b.raf || b.lb.paused || typeof requestAnimationFrame !== 'function') return; b.last = 0; b.raf = requestAnimationFrame(btLbFrame); }
/** @param {number} ts */
function btLbFrame(ts) {
  const b = U.bt; if (!b) return; b.raf = 0;
  if (b.phase !== 'replay' || U.screen !== 'battle' || b.lb.paused) return;
  const dt = b.last ? Math.min(0.25, (ts - b.last) / 1000) : 0; b.last = ts; btLbAdvance(dt);
  if (U.bt === b && b.phase === 'replay') { btDraw(); if (!b.lb.paused) b.raf = requestAnimationFrame(btLbFrame); }
}
/** Step the replay by sec of real time (a third of that in game time). The loop calls this; so can a test. @param {number} sec */
function btLbAdvance(sec) {
  const b = U.bt; if (!b || b.phase !== 'replay') return; const L = b.lb; L.acc += sec * LB_SLOW; let n = 0;
  while (L.acc >= BT.TICK && n < 12 && !L.p.done) { L.p.step(); L.acc -= BT.TICK; n++; }
  BT.drain(L.p.st); if (L.p.done) btLbEnd(true);
}
/** @param {boolean} [natural] the replay played out */
function btLbEnd(natural) {
  const b = U.bt; if (!b || b.phase !== 'replay') return; if (b.raf) cancelAnimationFrame(b.raf); b.raf = 0;
  b.st = b.fin; b.fin = null; b.lb = null; b.phase = 'done'; renderOverlay(); iriPaint();
  announce(natural ? btKillerText(b.st) : 'Back at the result.'); const w = $('[data-act="bt-lb"]'); if (w) w.focus();
}
function btLbPause() {
  const b = U.bt; if (!b || b.phase !== 'replay') return; b.lb.paused = !b.lb.paused;
  const a = $('[data-act="bt-lb-pause"]'); if (a) { a.textContent = b.lb.paused ? 'Play' : 'Pause'; }
  if (b.lb.paused) { if (b.raf) cancelAnimationFrame(b.raf); b.raf = 0; } else btLbRun();
}
/** Bank the run so far; show and return what it paid. */
function btBank() {
  const b = U.bt; if (!b || !b.st) return null; const r = E.battleBank(G, b.st); b.xp += r.xp; b.ups += r.ups;
  if (r.xp || r.cinders) btSet('#bt-bank', 'Banked' + (r.xp ? ' +' + r.xp + ' Level XP' : '') + (r.cinders ? ' +' + r.cinders + ' Cinders' : '') + ' so far this run.');
  if (r.chapters && r.chapters.length) chapterToast(r.chapters);
  if (r.titles.length) titleToast(r.titles);
  save(); return r;
}
/** The run ended, by a win or a fall: bank it, show the result. */
function btFinish() {
  const b = U.bt; if (!b || b.phase !== 'fight') return; const st = b.st; if (b.raf) cancelAnimationFrame(b.raf); b.raf = 0;
  const r = btBank(); b.phase = 'done'; renderOverlay(); iriPaint();
  if (r && r.best > b.best0) { b.best0 = r.best; iriEv('battleBest', r.best); }
  if (st.won) { Snd.ascend(); iriEv('battleWin'); announce('Iri wins the battle. All ' + BT.TUNE.end + ' waves are clear.'); } else { Snd.miss(); iriEv('battleLose'); announce(st.wallHit ? 'A wall catches Iri on wave ' + st.wave + '.' : 'Iri falls on wave ' + st.wave + '.'); }
}
/** Stop and bank when the window closes. */
function btClose() {
  const b = U.bt; if (!b) return; if (b.raf) cancelAnimationFrame(b.raf); clearTimeout(b.sayT);
  if (b.phase === 'fight' && b.st) { btBank(); }
  U.bt = null; U.rite = null;
}
/** @param {boolean} [on] force a state */
function btPause(on) {
  const b = U.bt; if (!b || b.phase !== 'fight') return; b.paused = on === undefined ? !b.paused : !!on;
  if (b.paused) { if (b.raf) cancelAnimationFrame(b.raf); b.raf = 0; btBank(); } else btRun();
  const p = $('[data-act="bt-pause"]'); if (p) { p.textContent = b.paused ? 'Resume' : 'Pause'; p.setAttribute('aria-pressed', b.paused ? 'true' : 'false'); }
  announce(b.paused ? 'Paused.' : 'Resumed.'); btDraw();
}
/** Tab hidden: pause so nothing happens while nobody watches. */
function btAutoPause() { const b = U.bt; if (b && b.phase === 'fight' && !b.paused) btPause(true); }
/** @param {number} i */
function btPick(i) {
  const b = U.bt; if (!b || !b.st || b.phase !== 'fight') return; const v = BT.view(b.st), o = v.offers && v.offers[i]; if (!o || b.st.auto) return;
  if (BT.choose(b.st, i)) { RP.pick(b.rec, i); Snd.tap(); announce(o.name + '.'); btEvents(); btHud(); btLoadout(); btOffers(); if (!b.paused) btRun(); btDraw(); }
}
/** Surgeburst, from the button, B, or a click on the arena. @param {number} [x] @param {number} [y] */
function btBurst(x, y) {
  const b = U.bt; if (!b || !b.st || b.phase !== 'fight' || b.paused) return;
  if (BT.burst(b.st, x, y)) { RP.burst(b.rec, x, y); btEvents(); btHud(); btDraw(); } else { Snd.miss(); announce(b.st.burst >= 100 ? 'Not now.' : 'Surgeburst is charging, ' + Math.floor(b.st.burst) + ' percent.'); }
}
function btAuto() {
  const b = U.bt; if (!b || b.phase === 'replay') return; G.m.set.battleAuto = !G.m.set.battleAuto; if (b.st) b.st.auto = !!G.m.set.battleAuto; save();
  const a = $('[data-act="bt-auto"]'); if (a) a.setAttribute('aria-pressed', G.m.set.battleAuto ? 'true' : 'false');
  announce(G.m.set.battleAuto ? 'Iri now chooses upgrades.' : 'You choose upgrades.'); btOffers(); if (b.st && b.phase === 'fight' && !b.paused) btRun();
}
function btSpeed() { const b = U.bt; if (!b) return; b.fast = !b.fast; const a = $('[data-act="bt-speed"]'); if (a) a.setAttribute('aria-pressed', b.fast ? 'true' : 'false'); announce(b.fast ? 'Double speed.' : 'Normal speed.'); }
/** Keys inside the window. A key belongs to a focused button only when the button uses it, so Space is never taken here. @param {KeyboardEvent} e @returns {boolean} true when handled */
function btKey(e) {
  const b = U.bt; if (!b || b.phase !== 'fight' || !G.m.set.keys || e.ctrlKey || e.metaKey || e.altKey) return false;
  const k = e.key.toLowerCase();
  if (k === '1' || k === '2' || k === '3') { btPick(+k - 1); return true; }
  const mv = bindMap(), bd = G.m.set.bind || E.BIND_DEF;
  if (mv[k]) { b.keys[mv[k]] = true; return true; }
  if (k === bd.burst) { btBurst(); return true; }
  if (k === bd.pause) { btPause(); return true; }
  if (k === bd.rite) { btRiteMenu(); return true; }
  return false;
}
/** Movement keys: the four bound keys and the arrows, held. Returns key -> direction. */
function bindMap() { const b = G.m.set.bind || E.BIND_DEF; return /** @type {Record<string, string>} */ ({ [b.up]: 'u', [b.down]: 'd', [b.left]: 'l', [b.right]: 'r', arrowup: 'u', arrowdown: 'd', arrowleft: 'l', arrowright: 'r' }); }
/** The key an action is on, for the words on screen. @param {string} a */
function bkey(a) { const b = G && G.m.set.bind; return String((b && b[a]) || E.BIND_DEF[a]).toUpperCase(); }
/** @param {KeyboardEvent} e */
function btKeyUp(e) { const b = U.bt; if (!b || !b.keys) return; const d = bindMap()[e.key.toLowerCase()]; if (d) b.keys[d] = false; }
/** Turn held keys or a held pointer into one move vector on the simulation. @param {any} b */
function btInput(b) {
  const st = b.st; let x = (b.keys.r ? 1 : 0) - (b.keys.l ? 1 : 0), y = (b.keys.d ? 1 : 0) - (b.keys.u ? 1 : 0);
  if (!x && !y && b.ptr) { const dx = b.ptr.x - st.px, dy = b.ptr.y - st.py, dd = Math.hypot(dx, dy); if (dd > 12) { x = dx / dd * Math.min(1, dd / 40); y = dy / dd * Math.min(1, dd / 40); } }
  st.kite = !!G.m.set.battleKite; st.mx = x; st.my = y;
}
function btKite() { const b = U.bt; if (!b || b.phase === 'replay') return; G.m.set.battleKite = !G.m.set.battleKite; if (b.st) b.st.kite = !!G.m.set.battleKite; save(); const a = $('[data-act="bt-kite"]'); if (a) a.setAttribute('aria-pressed', G.m.set.battleKite ? 'true' : 'false'); announce(G.m.set.battleKite ? 'Iri dodges for you.' : 'You move Iri.'); }
/** The numbers on screen. Touches the page only when a value changed. */
function btHud() {
  const b = U.bt; if (!b || !b.st || b.phase !== 'fight') return; const v = BT.view(b.st);
  btSet('#bt-wave', v.wave); btSet('#bt-lv', v.level); btSet('#bt-kq', b.st.bossAlive || (v.wave % 10 === 0) ? 'Boss wave' : v.kills + ' of ' + v.quota + ' foes');
  { const sg = b.st.surge, sel = $('#bt-surge'); if (sel) { if (sg && sg.t > 0) { const tx = BT.PASSIVES[sg.id].name + ' surge, ' + Math.ceil(sg.t) + ' s'; if (sel.textContent !== tx) sel.textContent = tx; sel.hidden = false; } else if (!sel.hidden) { sel.hidden = true; sel.textContent = ''; } } const rb = $('#bt-rite'); if (rb) rb.setAttribute('aria-disabled', b.st.riteWave === b.st.wave ? 'true' : 'false'); }
  btBar('#bt-hp', 100 * v.hp / v.hpMax); btBar('#bt-xp', v.xpPct); btBar('#bt-bu', v.burst);
  const bu = /** @type {HTMLElement | null} */ ($('#bt-burst')); if (bu) { const ready = v.burst >= 100, t = ready ? 'Surgeburst: ready (' + bkey('burst') + ')' : 'Surgeburst ' + Math.floor(v.burst) + '%'; if (bu.textContent !== t) bu.textContent = t; bu.setAttribute('aria-disabled', ready ? 'false' : 'true'); bu.classList.toggle('ready', ready); }
}
function btLoadout() {
  const b = U.bt, el = $('#bt-load'); if (!b || !b.st || !el) return; const v = BT.view(b.st);
  const sig = v.spells.map((/** @type {any} */ s) => s.id + s.level + (s.evolved ? 'e' : '')).join() + '|' + v.passives.map((/** @type {any} */ p) => p.id + p.level).join(); if (sig === b.sigL) return; b.sigL = sig;
  const chip = (/** @type {any} */ x, /** @type {string} */ t) => `<span class="bt-chip" role="listitem" style="--c:${x.color}"><i aria-hidden="true">${esc(x.ab)}</i> ${esc(x.name)} <b>${t}</b></span>`;
  el.innerHTML = v.spells.map((/** @type {any} */ s) => chip(s, s.evolved ? 'evolved' : 'level ' + s.level)).join('') + v.passives.map((/** @type {any} */ p) => chip(p, 'rank ' + p.level)).join('');
}
function btOffers() {
  const b = U.bt, el = $('#bt-offers'); if (!b || !b.st || !el) return; const st = b.st, v = BT.view(st), show = !!v.offers && !st.auto && !st.over;
  const sig = show ? v.waiting + ':' + v.offers.map((/** @type {any} */ o) => o.kind + o.id).join() : ''; if (sig === b.sigO) return; b.sigO = sig;
  if (!show) { const inside = el.contains(document.activeElement); el.hidden = true; el.innerHTML = ''; if (inside) btFocusCtl(); return; }
  el.hidden = false;
  el.innerHTML = `<p class="bt-oh">Level ${v.level}: choose an upgrade${v.waiting > 1 ? ' (' + v.waiting + ' waiting)' : ''}</p><div class="bt-ofs">` + v.offers.map((/** @type {any} */ o, /** @type {number} */ i) => `<button class="bt-offer" data-act="bt-pick" data-i="${i}" style="--c:${o.color}"><i class="ab" aria-hidden="true">${esc(o.ab)}</i><span><b>${esc(o.name)}</b><small>${esc(o.desc)}</small></span><kbd aria-hidden="true">${i + 1}</kbd></button>`).join('') + '</div>';
  const f = el.querySelector('button'); if (f) /** @type {HTMLElement} */ (f).focus({ preventScroll: true });
}
/** Age the pictures (numbers, sparks, rings) in real time. @param {number} dt */
function btFx(dt) {
  const b = U.bt; if (!b) return; b.shake = Math.max(0, b.shake - dt);
  b.fx = b.fx.filter((/** @type {any} */ f) => { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; } return f.t < (f.max || (f.k === 'num' ? 0.7 : 0.5)); });
}

/** Toggle the Ward: the first touch of a wall is forgiven. Applies from the next run. */
function btWard() { const b = U.bt; if (!b || b.phase === 'replay') return; G.m.set.battleWard = !G.m.set.battleWard; save(); const a = $('[data-act="bt-ward"]'); if (a) a.setAttribute('aria-pressed', G.m.set.battleWard ? 'true' : 'false'); announce(G.m.set.battleWard ? 'Ward on for the next run: the first wall touch is forgiven.' : 'Ward off.'); }
/** @param {any} st @param {number} k */
function btSide(st, k) { const r = st.ring, nx = r.nx[k], ny = r.ny[k]; return Math.abs(nx) > Math.abs(ny) ? (nx > 0 ? 'right' : 'left') : (ny > 0 ? 'bottom' : 'top'); }
/** Paint the closing walls: tunnel echoes, the wall rim, the next shape, and the zone a lunge is about to take. @param {CanvasRenderingContext2D} x @param {any} st @param {boolean} rm @param {number} tm */
function btWalls(x, st, rm, tm) {
  const W = BT.W, H = BT.H, r = st.ring, poly = BT.ringPoly(st); if (poly.length < 3) return;
  const path = (/** @type {number[][]} */ p) => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); };
  const frac = Math.max(0, Math.min(1, (r.R - 22) / (BT.RING.R0 - 22))), hue = 190 - 160 * (1 - frac), edge = `hsl(${hue.toFixed(0)},95%,62%)`;
  if (!rm) for (let i = 3; i >= 1; i--) { const s = 1 + i * 0.16; x.globalAlpha = 0.10 / i; x.strokeStyle = edge; x.lineWidth = 1.5; path(poly.map((q) => [r.cx + (q[0] - r.cx) * s, r.cy + (q[1] - r.cy) * s])); x.stroke(); }
  x.globalAlpha = 1; x.save(); x.beginPath(); x.rect(0, 0, W, H); poly.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.fillStyle = 'rgba(5,3,16,.86)'; x.fill('evenodd'); x.restore();
  const lu = r.lunge;
  if (lu) for (const [lk, lL] of /** @type {[number, number][]} */ ([[lu.k, lu.L], [lu.k2, lu.L2]])) { if (lk < 0) continue;
    const live = st.t >= lu.t0, tau = live ? Math.min(1, (st.t - lu.t0) / lu.T) : 0, off = live ? lL * Math.sin(Math.PI * tau) : 0, base = r.d[lk] + off, nx = r.nx[lk], ny = r.ny[lk], tx = -ny, ty = nx, a = base - lL, bb = base - off;
    const band = [[r.cx + nx * a + tx * 900, r.cy + ny * a + ty * 900], [r.cx + nx * bb + tx * 900, r.cy + ny * bb + ty * 900], [r.cx + nx * bb - tx * 900, r.cy + ny * bb - ty * 900], [r.cx + nx * a - tx * 900, r.cy + ny * a - ty * 900]];
    x.save(); path(poly); x.clip(); const pulse = rm ? 0.5 : 0.5 + 0.5 * Math.sin(tm * 14); x.globalAlpha = live ? 0.22 : 0.12 + 0.12 * pulse; x.fillStyle = '#ff4d5e'; path(band); x.fill();
    x.globalAlpha = 0.95; x.strokeStyle = live ? '#ffffff' : '#ff4d5e'; x.lineWidth = 11; if (!live) x.setLineDash([14, 10]); x.beginPath(); x.moveTo(r.cx + nx * base + tx * 900, r.cy + ny * base + ty * 900); x.lineTo(r.cx + nx * base - tx * 900, r.cy + ny * base - ty * 900); x.stroke(); x.restore(); }
  x.save(); if (!rm) { x.shadowColor = edge; x.shadowBlur = 16; } x.strokeStyle = edge; x.lineWidth = 3.5; x.lineJoin = 'round'; path(poly); x.stroke(); x.restore();
  if (r.ghost) { const gp = BT.ringPoly(st, true); if (gp.length > 2) { x.save(); x.globalAlpha = rm ? 0.8 : 0.5 + 0.35 * Math.sin(tm * 6); x.strokeStyle = '#ffffff'; x.lineWidth = 2; x.setLineDash([9, 8]); path(gp); x.stroke(); x.restore(); } }
  if (BT.ringClear(st, st.px, st.py) < 36) { x.save(); x.globalAlpha = 0.9; x.strokeStyle = '#ff4d5e'; x.lineWidth = 3; x.beginPath(); x.arc(st.px, st.py, 20, 0, 6.283); x.stroke(); x.restore(); }
}
/** Paint the arena. Everything is drawn from the simulation state; Iri herself is the canvas laid over the middle. */
function btDraw() {
  const b = U.bt, c = /** @type {HTMLCanvasElement | null} */ ($('#bt-cv')); if (!b || !b.st || !c || !iriDraws) return;
  const st = b.st, W = BT.W, H = BT.H, cx = st.px, cy = st.py, k = Math.min(2, Math.ceil(window.devicePixelRatio || 1));
  if (c.width !== W * k) { c.width = W * k; c.height = H * k; }
  const x = c.getContext('2d'); if (!x) return; x.setTransform(k, 0, 0, k, 0, 0);
  { const ir = /** @type {HTMLElement | null} */ ($('#iri-bt')); if (ir) { const cw = c.clientWidth || W, ch = c.clientHeight || H, tf = `translate(${(cx * cw / W).toFixed(1)}px,${(cy * ch / H).toFixed(1)}px) translate(-50%,-56%)`; if (ir.style.transform !== tf) ir.style.transform = tf; const sg = st.surge && st.surge.t > 0 ? BT.PASSIVES[st.surge.id].color : '', fl = sg ? `drop-shadow(0 0 6px ${sg}) drop-shadow(0 0 14px ${sg})` : ''; if (ir.style.filter !== fl) ir.style.filter = fl; } }
  const rm = RM() || !!G.m.set.calm, tm = performance.now() / 1000;
  x.fillStyle = '#0d0b24'; x.fillRect(0, 0, W, H);
  const g = x.createRadialGradient(cx, cy, 10, cx, cy, 330); g.addColorStop(0, '#2a2266'); g.addColorStop(1, '#0d0b24'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,.04)'; x.lineWidth = 1; x.beginPath(); for (let i = 40; i < W; i += 40) { x.moveTo(i, 0); x.lineTo(i, H); } for (let j = 40; j < H; j += 40) { x.moveTo(0, j); x.lineTo(W, j); } x.stroke();
  if (!rm) { if (!b.emb) { b.emb = []; for (let i = 0; i < 26; i++) b.emb.push({ x: (i * 97.3) % W, y: (i * 61.7) % H, v: 6 + (i % 5) * 3, s: 0.8 + (i % 3) * 0.6, ph: i }); } x.fillStyle = '#b9a8ff'; for (const m of b.emb) { const yy = ((m.y - tm * m.v) % H + H) % H, xx = m.x + Math.sin(tm * 0.7 + m.ph) * 8; x.globalAlpha = 0.06 + 0.08 * Math.sin(tm * 2 + m.ph); x.beginPath(); x.arc(xx, yy, m.s, 0, 6.283); x.fill(); } x.globalAlpha = 1; }
  { const vg = b.vg || (b.vg = (() => { const q = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); q.addColorStop(0, 'rgba(8,6,22,0)'); q.addColorStop(1, 'rgba(8,6,22,.3)'); return q; })()); x.fillStyle = vg; x.fillRect(0, 0, W, H); }
  btWalls(x, st, rm, tm);
  x.save(); if (b.shake > 0 && !rm) x.translate((Math.sin(tm * 91) * 4) * b.shake, (Math.cos(tm * 77) * 4) * b.shake);
  for (const gr of st.grounds) { x.globalAlpha = 0.25 + 0.2 * Math.min(1, gr.life); x.fillStyle = gr.color; x.beginPath(); x.arc(gr.x, gr.y, gr.r, 0, 6.283); x.fill(); x.globalAlpha = 0.8; x.strokeStyle = gr.color; x.lineWidth = 2; x.stroke(); }
  x.globalAlpha = 1;
  if (st.spells.blood) { const a = BT.spellStats(st, 'blood'); x.fillStyle = 'rgba(255,93,122,.10)'; x.strokeStyle = 'rgba(255,93,122,.45)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, a.auraR, 0, 6.283); x.fill(); x.stroke(); }
  if (st.surge && st.surge.t > 0) { const pc = BT.PASSIVES[st.surge.id].color, pr = 30 + (rm ? 0 : 3 * Math.sin(tm * 5)); x.save(); x.globalAlpha = 0.18; x.fillStyle = pc; x.beginPath(); x.arc(cx, cy, pr, 0, 6.283); x.fill(); x.globalAlpha = 0.85; x.strokeStyle = pc; x.lineWidth = 2; x.setLineDash([6, 5]); x.beginPath(); x.arc(cx, cy, pr, 0, 6.283); x.stroke(); x.restore(); }
  if (!rm) { const tr = b.trail || (b.trail = []), lt = tr[tr.length - 1]; if (!lt || Math.hypot(lt.x - cx, lt.y - cy) > 2) { tr.push({ x: cx, y: cy }); if (tr.length > 14) tr.shift(); } if (tr.length > 1) { x.lineCap = 'round'; for (let i = 1; i < tr.length; i++) { x.globalAlpha = 0.18 * i / tr.length; x.strokeStyle = '#ffd9a8'; x.lineWidth = 2 + 8 * i / tr.length; x.beginPath(); x.moveTo(tr[i - 1].x, tr[i - 1].y); x.lineTo(tr[i].x, tr[i].y); x.stroke(); } x.globalAlpha = 1; } }
  x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.arc(cx, cy, 16, 0, 6.283); x.fill();
  for (const [sid, sp] of Object.entries(st.spells)) { const o = /** @type {any} */ (sp); if (BT.SPELLS[sid].kind !== 'orbit' || !o.orbit) continue; const col = o.evolved ? BT.EVOLUTIONS[sid].color : BT.SPELLS[sid].color; x.fillStyle = col; for (let i = 0; i < o.orbit.count; i++) { const a = o.phase + i / o.orbit.count * 6.283; x.beginPath(); x.arc(cx + Math.cos(a) * o.orbit.orbitR, cy + Math.sin(a) * o.orbit.orbitR, o.orbit.radius || 8, 0, 6.283); x.fill(); } }
  for (const p of st.pickups) { const s = 3 + (rm ? 0 : Math.sin(tm * 6 + p.id) * 0.8); x.fillStyle = '#7fe3ff'; x.beginPath(); x.moveTo(p.x, p.y - s); x.lineTo(p.x + s, p.y); x.lineTo(p.x, p.y + s); x.lineTo(p.x - s, p.y); x.closePath(); x.fill(); }
  for (const e of st.enemies) {
    const col = BT.ENEMIES[e.type].color, boss = e.type === 'boss';
    const born = b.born || (b.born = new Map()); if (!born.has(e.id)) { born.set(e.id, tm); if (born.size > 400) born.clear(); } const age = tm - /** @type {number} */ (born.get(e.id));
    if (!rm && age < 0.4) { const q = age / 0.4; x.globalAlpha = 0.6 * (1 - q); x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); x.arc(e.x, e.y, e.r * (3 - 2 * q), 0, 6.283); x.stroke(); }
    const sp = rm || age >= 0.25 ? 1 : 0.4 + 0.6 * age / 0.25; if (sp < 1) { x.save(); x.translate(e.x, e.y); x.scale(sp, sp); x.translate(-e.x, -e.y); }
    x.fillStyle = e.hitT > 0 ? '#ffffff' : col; x.globalAlpha = e.hitT > 0 ? 1 : 0.88; btShape(x, e, cx, cy, tm, rm); x.fill(); x.globalAlpha = 1;
    if (sp < 1) x.restore();
    x.lineWidth = boss ? 3 : 1.5; x.strokeStyle = e.slowT > 0 ? '#9fe3ff' : 'rgba(0,0,0,.55)'; x.stroke();
    if (e.r >= 10) { x.fillStyle = '#14122e'; x.beginPath(); x.arc(e.x - e.r * 0.3, e.y - e.r * 0.15, Math.max(1.5, e.r * 0.14), 0, 6.283); x.arc(e.x + e.r * 0.3, e.y - e.r * 0.15, Math.max(1.5, e.r * 0.14), 0, 6.283); x.fill(); }
    if (boss) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(e.x - 30, e.y - e.r - 12, 60, 6); x.fillStyle = '#ff7a7a'; x.fillRect(e.x - 30, e.y - e.r - 12, 60 * Math.max(0, e.hp / e.hpMax), 6); }
  }
  for (const p of st.proj) {
    x.fillStyle = p.color; x.strokeStyle = p.color;
    if (p.kind === 'nova') { x.globalAlpha = Math.max(0.15, Math.min(0.9, p.life * 2)); x.lineWidth = 4; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.stroke(); x.globalAlpha = 1; }
    else if (p.kind === 'hostile') { x.fillStyle = '#c7f26b'; x.strokeStyle = '#1b2b00'; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, p.r + 1, 0, 6.283); x.fill(); x.stroke(); }
    else if (p.kind === 'boomerang') { const a = rm ? 0 : tm * 14; x.lineWidth = 3; x.beginPath(); x.moveTo(p.x - Math.cos(a) * p.r, p.y - Math.sin(a) * p.r); x.lineTo(p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r); x.moveTo(p.x - Math.sin(a) * p.r, p.y + Math.cos(a) * p.r); x.lineTo(p.x + Math.sin(a) * p.r, p.y - Math.cos(a) * p.r); x.stroke(); }
    else { if (p.vx != null) { x.globalAlpha = 0.4; x.lineWidth = p.r * 1.2; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); x.stroke(); x.globalAlpha = 1; } x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
  }
  for (const f of b.fx) {
    const a = 1 - f.t / (f.max || 0.6);
    if (f.k === 'warn') { const q = f.t / f.max; x.globalAlpha = 0.18 + 0.25 * q; x.fillStyle = f.color; x.beginPath(); x.arc(f.x, f.y, f.r1, 0, 6.283); x.fill(); x.globalAlpha = 0.9; x.strokeStyle = f.color; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.arc(f.x, f.y, f.r1 * (1 - 0.15 * q), 0, 6.283); x.stroke(); x.setLineDash([]); }
    else if (f.k === 'ring') { x.globalAlpha = Math.max(0, a); x.strokeStyle = f.color; x.lineWidth = 5; x.beginPath(); x.arc(f.x, f.y, f.r1 * (1 - a), 0, 6.283); x.stroke(); }
    else if (f.k === 'chain') { x.globalAlpha = Math.max(0, a); x.strokeStyle = f.color; x.lineWidth = 2.5; x.beginPath(); for (const s of f.seg) { const mx = (s.x1 + s.x2) / 2 + (s.y2 - s.y1) * 0.12, my = (s.y1 + s.y2) / 2 - (s.x2 - s.x1) * 0.12; x.moveTo(s.x1, s.y1); x.lineTo(mx, my); x.lineTo(s.x2, s.y2); } x.stroke(); }
    else if (f.k === 'flash') { x.globalAlpha = 0.35 * Math.max(0, a); x.fillStyle = f.color; x.fillRect(0, 0, W, H); }
    else if (f.k === 'p') { x.globalAlpha = Math.max(0, a); x.fillStyle = f.color; x.fillRect(f.x - 1.5, f.y - 1.5, 3, 3); }
    else if (f.k === 'num') { x.globalAlpha = Math.max(0, a); x.fillStyle = '#fff'; x.font = '600 11px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText(f.text, f.x, f.y - 8 - f.t * 28); }
  }
  x.globalAlpha = 1; x.restore();
  if (b.paused) { x.fillStyle = 'rgba(13,11,36,.6)'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.font = '700 28px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText('Paused', cx, cy - 40); }
}

/*<<< game/ui6_iri.js*/
/*>>> game/ui4_boot.js*/
'use strict';
// ===== UI part 4: events, change watching, boot =====
function download(name, text, type) {
  try {
    const b = new Blob([text], { type: type || 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { try { URL.revokeObjectURL(a.href); } catch (e) { /* ignore */ } a.remove(); }, 500);
    return true;
  } catch (e) { toast('Your browser blocked the download.', undefined, true); return false; }
}
function updateSoundBtn() { const b = $('#btn-sound'); if (!b) return; b.setAttribute('aria-pressed', G.m.set.sound ? 'true' : 'false'); b.innerHTML = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (G.m.set.sound ? 'M4 9v6h4l5 4V5L8 9H4zM16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12' : 'M4 9v6h4l5 4V5L8 9H4zM17 9l5 6M22 9l-5 6') + '"/></svg><span class="sr">' + (G.m.set.sound ? 'Sound on' : 'Sound off') + '</span>'; }
function stopRaf() { if (U.raf) { cancelAnimationFrame(U.raf); U.raf = 0; } }

function go(tab) {
  if (E.openTabs(G).indexOf(tab) < 0) return;
  if (U.pz && !U.pz.done && tab !== 'solve') { stopRaf(); U.pz = null; U.rift = null; if (U.rite) riteBack(false); }
  if (tab !== 'solve') U.result = null;
  const TO = ['solve', 'runes', 'script', 'library', 'codex'], from = TO.indexOf(U.tab), to = TO.indexOf(tab);
  U.tab = tab; LS.markVisit(G, tab); render();
  if (from !== to && from >= 0) fxa($('#main'), [{ opacity: 0, transform: `translateX(${to > from ? 22 : -22}px)` }, { opacity: 1, transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.2,.7,.2,1)' });
  const m = $('#main'); if (m && !(U.pz && !U.pz.done)) m.focus({ preventScroll: true });
}

// ---------- watching state changes that happen without a click (auto-level, scribes, spells) ----------
let W = null;
function snapW() { const s = G.s; return { tier: s.tier, L: F.map((f) => s.level[f]), scr: s.scribes.length, sp: s.spells.length, sps: s.lifeSP > 0 }; }
function watchReset() { W = G ? snapW() : null; U.undo = null; }
function watch() {
  const s = G.s; if (!W) { W = snapW(); return; }
  const cur = snapW(); let changed = false;
  cur.L.forEach((v, i) => {
    if (v > W.L[i] && v > 1) {
      const f = F[i]; changed = true; U.lvlF = f; setTimeout(() => { if (U.lvlF === f) { U.lvlF = null; } }, 1800);
      iriEv('level', f); toast(FN[f] + ' rune reached level ' + v + '.'); Snd.level(f, v === 5 || v === 10);
      if (v === 5) tipToast('From level 5 each level needs gilded shards. They drop from puzzles at tier 2 or higher.', 'tip-l5');
    }
  });
  if (cur.tier > W.tier) iriEv('tier');
  if (cur.scr > W.scr) { changed = true; tipToast('A Scribe familiar joined you. It solves puzzles slowly while you do other things.', 'tip-scribe'); Snd.rustle(); }
  if (cur.sp > 0 && W.sp === 0) { changed = true; tipToast('Your first spell is running. Spells work even when you are away. See the Scriptorium.', 'tip-spell'); Snd.bell(); }
  if (cur.sps && !W.sps) { changed = true; tipToast('Spell Power! Spend it in the Library on rings and Scribes.', 'tip-sp'); }
  W = cur;
  if (changed && !(U.pz && !U.pz.done) && !U.screen) render();
}

// ---------- spell editor state ----------
function newSpec() {
  const s = G.s, lv = F.filter((f) => s.level[f] >= 1).sort((a, b) => s.level[b] - s.level[a]);
  return { trig: S.TRIGS.find((t) => s.glyphs.has(t)), eff: S.EFFS.find((t) => s.glyphs.has(t)), mods: [], faculties: [lv[0], lv[1] || lv[0]] };
}
function specFromDom() {
  const s = G.s, get = (k) => { const el = $('[data-ed="' + k + '"]'); return el ? el.value : ''; };
  const used = []; const spec = { trig: get('trig'), eff: get('eff'), mods: [], faculties: [get('f0'), get('f1')] };
  used.push(spec.faculties[0], spec.faculties[1]);
  const lv = F.filter((f) => s.level[f] >= 1);
  for (let i = 0; i < E.modSlotCount(s); i++) {
    const m = get('m' + i); if (!m) continue;
    let f = get('f' + (2 + i)); if (!f) f = lv.find((x) => !used.includes(x)) || lv[0];
    spec.mods.push(m); spec.faculties.push(f); used.push(f);
  }
  return spec;
}

// ---------- actions ----------
function act(a, el) {
  const d = el.dataset;
  switch (a) {
    case 'tab': go(d.t); break;
    case 'play': beginPuzzle(d.f); break;
    case 'daily': beginPuzzle(null, true); break;
    case 'rift-start': riftEnter(); break;
    case 'rift-next': if (U.rift && !U.rift.run.over) riftFloor(); break;
    case 'rift-leave': riftLeave(); break;
    case 'open-battle': btOpen(); break;
    case 'bt-start': btStart(); break;
    case 'bt-lb': btLb(); break;
    case 'bt-lb-pause': btLbPause(); break;
    case 'bt-lb-end': btLbEnd(false); break;
    case 'bt-rite': btRiteMenu(); break;
    case 'bt-rite-go': riteStart(String(d.f)); break;
    case 'bt-trans': G.m.set.transcribe = !G.m.set.transcribe; save(); renderOverlay(); iriPaint(); announce('Starting with your scribed spells: ' + (G.m.set.transcribe ? 'on.' : 'off.')); { const tb = $('[data-act="bt-trans"]'); if (tb) /** @type {HTMLElement} */ (tb).focus(); } break;
    case 'open-chronicle': U.hallTab = 'chronicle'; openOverlay('hall'); break;
    case 'open-hall': openOverlay('hall'); break;
    case 'hall-tab': U.hallTab = String(d.t); renderOverlay(); { const b = $('#overlay [data-act="hall-tab"][data-t="' + U.hallTab + '"]'); if (b) /** @type {HTMLElement} */ (b).focus(); } break;
    case 'open-keys': openOverlay('keys'); break;
    case 'att-even': { const n = attEven(); if (n) { Snd.coin(); lvlWatch(); renderOverlay(); save(); announce(n + ' points spread across your bonuses.'); const b = $('#overlay [data-act="att-respec"]'); if (b) /** @type {HTMLElement} */ (b).focus(); } break; }
    case 'auto-stay': U.autoStay = true; { const n = $('#main [data-focus]'); if (n) /** @type {HTMLElement} */ (n).focus({ preventScroll: true }); const a = $('#auto-next'); if (a) a.textContent = 'Staying here.'; } break;
    case 'wv-note': { const f = String(d.f); if (E.noteBuy(G, f)) { Snd.tap(); save(); renderOverlay(); iriPaint(); announce('Field note added.'); } else announce('Not enough Cinders yet. New waves pay them.'); const tb = $('[data-act="wv-note"][data-f="' + f + '"]'); if (tb) /** @type {HTMLElement} */ (tb).focus(); break; }
    case 'bt-pause': btPause(); break;
    case 'bt-burst': btBurst(); break;
    case 'bt-kite': btKite(); break;
    case 'bt-ward': btWard(); break;
    case 'bt-auto': btAuto(); break;
    case 'bt-speed': btSpeed(); break;
    case 'bt-pick': btPick(+d.i); break;
    case 'title-wear': { const was = G.m.title; if (E.titleWear(G, was === d.id ? '' : d.id)) { Snd.tap(); announce(was === d.id ? 'No title worn.' : 'Wearing ' + E.titleView(G).wornName + '.'); save(); render(); const b = $('[data-act="title-wear"][data-id="' + d.id + '"]'); if (b) b.focus({ preventScroll: true }); } break; }
    case 'quest-swap': { if (E.questSwap(G, +d.i)) { announce('Quest swapped.'); render(); save(); } break; }
    case 'pay-today': {
      const r = E.payToday(G, todayKey()); if (!r) break;
      Snd.gift(); const m = (r.f ? fmt(r.shards) + ' ' + FN[r.f] + ' shards' : 'A small treat') + ' for finishing today\'s goals.';
      toast(m); announce(m); W = snapW(); render(); save(); break;
    }
    case 'hint': hintPuzzle(); break;
    case 'abandon': abandonPuzzle(); break;
    case 'clear-result': U.result = null; U.pz = null; render(); break;
    case 'ana-tile': anaAdd(+d.i); break;
    case 'ana-back': U.word.pop(); drawPuzzle(); break;
    case 'ana-clear': U.word = []; drawPuzzle(); break;
    case 'su-cell': U.cur = +d.i; drawPuzzle(); break;
    case 'su-num': suSet(+d.n); break;
    case 'pipe-rot': pipeRot(+d.i); break;
    case 'gr-pick': grPick(+d.i); break;
    case 'gate-in': { const i = +d.i; U.cur = i; U.pz.input.inputs[i] ^= 1; Snd.tap(); drawPuzzle(); checkWin(); break; }
    case 'sw-stop': swStop(); break;
    case 'moment-close': closeMoment(); break;
    case 'level': { const f = d.f, L0 = E.runeView(G, f).L; if (E.levelRune(G, f)) { buzz(30); U.lvlF = f; setTimeout(() => { if (U.lvlF === f) U.lvlF = null; }, 1800); Snd.level(f, L0 + 1 === 5 || L0 + 1 === 10); announce(FN[f] + ' rune is now level ' + (L0 + 1) + '.'); W = snapW(); render(); { const sv = $('svg.rune.inking'); if (sv) lvlBurst(sv.closest('.faculty-card')); } save(); } break; }
    case 'buy': { const was = document.activeElement; if (E.buyItem(G, d.k)) { Snd.coin(); announce('Bought.'); W = snapW(); render(); refocus(was); save(); } break; }
    case 'study': { const was = document.activeElement; if (E.studyBuy(G, d.f)) { Snd.coin(); announce('Studied ' + FN[d.f] + '. Ten shards added.'); render(); refocus(was); save(); } break; }
    case 'axiom': { if (E.buyAxiom(G, d.k)) { Snd.chord(); announce('Axiom learned.'); render(); save(); } break; }
    case 'undo-spell': { if (U.undo && E.spellRestore(G, U.undo)) { U.undo = null; Snd.tap(); toast('Spells put back as they were.'); announce('Undone. Your previous spells are back.'); render(); save(); } break; }
    case 'lesson-min': { U.lessonMin = !U.lessonMin; const L = LS.pick(G, lessonCtx()), box = $('#lesson'); if (L && box) { box.innerHTML = lessonHtml(LS.view(L, G, lessonCtx())); const b = box.querySelector('[data-act="lesson-min"]'); if (b) b.focus({ preventScroll: true }); } break; }
    case 'gift': {
      const r = E.claimGift(G, E.dayKey(Date.now(), new Date().getTimezoneOffset())); if (!r) break;
      Snd.gift(); const msg = (r.f ? r.shards + ' ' + FN[r.f] + ' shards' : 'A small treat') + ' and a new familiar hat: ' + r.hat + '.';
      toast('Daily gift: ' + msg); announce('Daily gift. ' + msg); W = snapW(); render(); save(); break;
    }
    case 'auto-compose': openOverlay('compose'); break;
    case 'compose-apply': { U.undo = E.spellSnap(G); const n = E.autoCompose(G); Snd.rustle(); toast(n + ' spell' + (n === 1 ? '' : 's') + ' composed.'); announce(n + ' spell' + (n === 1 ? '' : 's') + ' composed. Undo is on the Scriptorium.'); save(); closeOverlay(); break; }
    case 'open-status': openOverlay('status'); break;
    case 'open-history': U.hist.n = HIST_PAGE; openOverlay('history'); break;
    case 'hist-f': U.hist.f = d.f || null; U.hist.n = HIST_PAGE; renderOverlay(); { const b = $('#overlay [data-act="hist-f"][data-f="' + (d.f || '') + '"]'); if (b) /** @type {HTMLElement} */ (b).focus(); } break;
    case 'hist-more': { const was = U.hist.n; U.hist.n += HIST_PAGE; renderOverlay(); const rows = $$('#overlay .hist-row'); if (rows[was]) /** @type {HTMLElement} */ (rows[was]).focus(); break; }
    case 'rec-view': U.hist.at = +d.i; U.view = +d.i; U.screen = 'pzview'; renderOverlay(); break;
    case 'hist-back': U.screen = 'history'; renderOverlay(); { const b = $('#overlay [data-act="rec-view"][data-i="' + U.hist.at + '"]'); if (b) /** @type {HTMLElement} */ (b).focus(); } break;
    case 'att-add': { const was = document.activeElement; if (E.attuneAdd(G, d.k, +d.n || 1)) { Snd.coin(); lvlWatch(); renderOverlay(); refocus(was); save(); } break; }
    case 'att-respec': { if (E.attuneRespec(G)) { Snd.coin(); announce('All points returned.'); lvlWatch(); renderOverlay(); const a = $('#overlay [data-act="att-add"]'); if (a) /** @type {HTMLElement} */ (a).focus({ preventScroll: true }); save(); } break; }
    case 'open-iri': openOverlay('iri'); iriPaint(); break;
    case 'iri-codex': closeOverlay(); go('codex'); break;
    case 'study-n': { const was = document.activeElement; const n = d.n === 'fill' ? E.studyFill(G.s, d.f) : d.n === 'max' ? E.studyMax(G.s, d.f) : parseInt(d.n, 10) || 0; const b = n > 0 ? E.studyBuyN(G, d.f, n) : 0; if (b) { Snd.coin(); announce('Studied ' + FN[d.f] + '. ' + b * 10 + ' shards added.'); render(); refocus(was); save(); } break; }
    case 'edit-spell': {
      const r = +d.r, k = +d.k, ex = (E.ringsOf(G.s)[r] || [])[k];
      U.editor = { ring: r, k, isNew: !ex, spec: ex ? { trig: ex.trig, eff: ex.eff, mods: ex.mods.slice(), faculties: ex.faculties.slice() } : newSpec() };
      openOverlay('editor'); break;
    }
    case 'save-spell': {
      const ed = U.editor, spec = specFromDom(), snap = E.spellSnap(G), err = E.setSpell(G, ed.ring, ed.k, spec);
      if (err) { toast(err, undefined, true); break; }
      U.undo = snap;
      Snd.coin(); announce('Spell saved. Automatic composing is now off so your design stays.'); save(); closeOverlay(); break;
    }
    case 'del-spell': { const ed = U.editor; U.undo = E.spellSnap(G); E.setSpell(G, ed.ring, ed.k, null); Snd.tap(); save(); closeOverlay(); break; }
    case 'ascend': {
      const gain = E.apGain(G.s);
      U.confirm = { title: 'Ascend?', body: 'Your runes, spells, shards and currencies reset. You keep your Axioms and gain ' + gain + ' axiom point' + (gain === 1 ? '' : 's') + '. Your puzzle times and stamps stay.', yes: 'ascend-yes', label: 'Ascend now' };
      openOverlay('confirm'); break;
    }
    case 'ascend-yes': {
      const r = E.ascend(G); U.confirm = null; U.screen = null; U.pz = null; U.result = null; U.rift = null; U.riftRes = null; stopRaf(); U.tab = 'codex'; U.opener = null;
      renderOverlay();
      if (r) { iriEv('ascend'); Snd.ascend(); toast('You ascended. ' + r.gained + ' axiom point' + (r.gained === 1 ? '' : 's') + ' gained; ' + r.bank + ' to spend in the Codex.'); announce('Ascended.'); titleToast(r.titles); }
      watchReset(); render(); save(); break;
    }
    case 'reset-game': U.confirm = { title: 'Start a new game?', body: 'This erases your current game on this device. Download your save first if you may want it back.', yes: 'reset-yes', label: 'Erase and start over' }; openOverlay('confirm'); break;
    case 'reset-yes': {
      stopRaf(); G = E.defaults(((Date.now() >>> 0) ^ Math.floor(Math.random() * 4294967296)) >>> 0); G.m.lastSeen = Date.now();
      U.pz = null; U.result = null; U.rift = null; U.riftRes = null; U.tab = 'solve'; U.confirm = null; U.screen = null; U.opener = null; U.famT = {};
      renderOverlay(); applyRM(); updateSoundBtn(); watchReset(); render(); save(); announce('New game started.'); break;
    }
    case 'toggle-sound': G.m.set.sound = !G.m.set.sound; updateSoundBtn(); Snd.sync(); if (G.m.set.sound) { Snd.resume(); Snd.coin(); } else Mus.update(); announce(G.m.set.sound ? 'Sound on.' : 'Sound off. Everything is muted.'); save(); if (U.screen === 'settings') renderOverlay(); break;
    case 'open-settings': openOverlay('settings'); break;
    case 'open-help': openOverlay('help'); break;
    case 'lesson-ok': lessonClose(false); break;
    case 'lesson-skip': lessonClose(true); announce('Lessons are off. Turn them back on in Help.'); break;
    case 'lesson-show': lessonShow(); break;
    case 'lesson-replay': LS.replay(G); U.lessonGap = 0; save(); closeOverlay(); lessonRender(); announce('Lessons restarted.'); break;
    case 'close-overlay': closeOverlay(); break;
    case 'bind-start': { const a = el.getAttribute('data-a'); U.bindWait = a; U.bindMsg = 'Press the new key for ' + E.BIND_LABEL[a] + '. Esc cancels.'; renderOverlay(); bindFocus(a); announce(U.bindMsg); break; }
    case 'bind-reset': E.bindReset(G); U.bindWait = null; U.bindMsg = 'Fight keys are back to the defaults.'; save(); renderOverlay(); announce(U.bindMsg); break;
    case 'export-save': download('codex-omnia-save.json', E.toJSON(G)); break;
    case 'export-times': {
      const rows = ['faculty,tier,ms,stars,hints,mistakes,when,shards,gilded,xp,daily'].concat(G.m.log.map((l) => [l.f, l.tier, l.ms, l.stars, l.hints, l.mistakes, l.at ? new Date(l.at).toISOString() : '', l.shards, l.gilded, l.xp, l.daily].join(',')));
      download('codex-omnia-times.csv', rows.join('\n'), 'text/csv'); break;
    }
    default: break;
  }
}

function onChange(e) {
  const t = e.target; if (!G || !t || !t.matches) return;
  if (t.matches('[data-set]')) {
    const k = t.getAttribute('data-set'); G.m.set[k] = !!t.checked;
    if (k === 'sound' || k === 'music') { if (k === 'sound') updateSoundBtn(); Snd.resume(); Mus.update(); }
    if (k === 'autoLevel' || k === 'autoCompose') E.post(G);
    save(); if (U.screen === 'settings') renderOverlay(); if (!(U.pz && !U.pz.done)) render();
  } else if (t.matches('[data-lessons]')) {
    if (t.checked) delete G.m.tips['L:off']; else LS.skipAll(G);
    U.lessonGap = 0; save(); lessonRender(); if (U.screen === 'settings') renderOverlay();
  } else if (t.matches('[data-nf]')) {
    G.m.set.numfmt = t.value === 'full' ? 'full' : 'short'; save(); render(); frame(); if (U.screen === 'settings') renderOverlay();
  } else if (t.matches('[data-rm]')) {
    G.m.set.reduce = t.value === 'on' ? true : t.value === 'off' ? false : null; applyRM(); save();
  } else if (t.matches('[data-mvol]')) {
    G.m.set.musicVol = Math.max(0, Math.min(1, +t.value)); Snd.resume(); Mus.update(); save();
  } else if (t.matches('[data-vol]')) {
    G.m.set.volume = Math.max(0, Math.min(1, +t.value)); Snd.resume(); Snd.tap(); save();
  } else if (t.matches('[data-ed]')) {
    const key = t.getAttribute('data-ed'); U.editor.spec = specFromDom(); renderOverlay();
    const again = $('[data-ed="' + key + '"]'); if (again) again.focus();
  } else if (t.matches('[data-import]')) {
    const file = t.files && t.files[0]; if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const g = E.fromJSON(String(rd.result)); stopRaf(); G = g; G.m.lastSeen = Date.now(); U.pz = null; U.result = null; U.rift = null; U.riftRes = null; U.famT = {};
        applyRM(); updateSoundBtn(); watchReset(); save(); closeOverlay(); announce('Save loaded.'); toast('Save loaded.');
      } catch (err) { toast('That file could not be loaded: ' + (err && err.message || err), undefined, true); announce('That file could not be loaded.'); }
    };
    rd.onerror = () => toast('That file could not be read.', undefined, true);
    rd.readAsText(file);
  }
}
function onInput(e) { const t = e.target; if (!G || !t || !t.matches) return; if (t.matches('[data-vol]')) G.m.set.volume = Math.max(0, Math.min(1, +t.value)); else if (t.matches('[data-mvol]')) { G.m.set.musicVol = Math.max(0, Math.min(1, +t.value)); Mus.update(); } }

function trapFocus(e) {
  const sh = $('#overlay .sheet'); if (!sh) return;
  const items = $$('button:not([disabled]),select,input,[href],[tabindex]:not([tabindex="-1"])', sh).filter((x) => !x.hidden);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1], a = document.activeElement;
  if (e.shiftKey && (a === first || !sh.contains(a))) { last.focus(); e.preventDefault(); }
  else if (!e.shiftKey && (a === last || !sh.contains(a))) { first.focus(); e.preventDefault(); }
}
function onKey(e) {
  if (!G) return;
  if (U.bindWait) { if (U.screen === 'settings') { bindCapture(e); return; } U.bindWait = null; }
  if (U.moment) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); closeMoment(); } else if (e.key === 'Tab') e.preventDefault(); return; }
  if (U.screen === 'battle' && btKey(e)) { e.preventDefault(); return; }
  if (U.screen) { if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); } else if (e.key === 'Tab') trapFocus(e); return; }
  if (e.altKey && /^[1-5]$/.test(e.key)) { e.preventDefault(); { const ot = TABS.filter(([k]) => E.openTabs(G).indexOf(k) >= 0), t = ot[+e.key - 1]; if (t) go(t[0]); } return; }
  if (e.ctrlKey || e.metaKey) return;
  if (!(U.pz && !U.pz.done) && G.m.set.keys && !/^(INPUT|SELECT|TEXTAREA)$/.test((/** @type {any} */ (e.target)).tagName || '')) {
    if (e.key === '?') { e.preventDefault(); openOverlay('keys'); return; }
    if (e.key === 'j' || e.key === 'J') { e.preventDefault(); openOverlay('hall'); return; }
    if ((e.key === 'n' || e.key === 'N') && U.result && U.tab === 'solve') { e.preventDefault(); beginPuzzle(nextFac(U.result.f)); return; }
  }
  if (puzzleKey(e)) { e.preventDefault(); if (e.key === ' ') U.eatSpaceUp = true; }
}
/** Settings is waiting for a fight key: take the next key press as the answer. @param {KeyboardEvent} e */
function bindCapture(e) {
  if (/^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
  e.preventDefault(); const a = U.bindWait; U.bindWait = null;
  if (e.key === 'Escape') U.bindMsg = 'Cancelled. ' + E.BIND_LABEL[a] + ' stays ' + bkey(a) + '.';
  else { const r = E.bindSet(G, a, e.key); U.bindMsg = r.msg; if (r.ok) save(); }
  renderOverlay(); bindFocus(a); announce(U.bindMsg);
}
/** Put focus back on the Change button for an action after the panel redraws. @param {string} a */
function bindFocus(a) { const t = /** @type {HTMLElement | null} */ ($('#overlay [data-act="bind-start"][data-a="' + String(a).replace(/"/g, '') + '"]')); if (t) t.focus(); }
function onKeyUp(e) { btKeyUp(e); if (U.eatSpaceUp && e.key === ' ') { U.eatSpaceUp = false; e.preventDefault(); } }

// ---------- boot ----------
function boot() {
  U.storageOK = probeStorage();
  let g = U.storageOK ? load() : null;
  if (!g) g = E.defaults((typeof window !== 'undefined' && window.__CO_SEED) ? window.__CO_SEED : ((Date.now() >>> 0) ^ Math.floor(Math.random() * 4294967296)) >>> 0);
  G = g; G.m.lastSeen = G.m.lastSeen || Date.now(); LS.markVisit(G, 'solve');
  $('#hud').innerHTML = hudHtml(); $('#ver').textContent = E.VERSION;
  $('#goal').textContent = 'Ink six runes up to level 10. Every puzzle you solve pays shards for one rune.';
  applyRM(); updateSoundBtn(); banner(); watchReset();
  // Hold-to-repeat: holding a [data-hold] button repeats its action (buy as many as you can afford); the click that ends a hold is swallowed.
  let holdT = 0, heldUp = 0;
  const holdStop = () => { clearTimeout(holdT); holdT = 0; };
  document.addEventListener('pointerdown', (e) => {
    const el = /** @type {any} */ (e.target).closest && /** @type {any} */ (e.target).closest('[data-hold]'); if (!el || !G || el.disabled || e.button > 0) return;
    const a = el.getAttribute('data-act'), f = el.getAttribute('data-f'), sel = '[data-act="' + a + '"][data-f="' + f + '"]'; holdStop(); heldUp = 0;
    const tick = () => { const cur = /** @type {any} */ (document.querySelector(sel)); if (!cur || cur.disabled) { holdStop(); return; } heldUp = -1; act(a, cur); holdT = setTimeout(tick, 140); };
    holdT = setTimeout(tick, 450);
  });
  const holdEnd = () => { if (heldUp === -1) heldUp = Date.now(); holdStop(); };
  document.addEventListener('pointerup', holdEnd); document.addEventListener('pointercancel', holdEnd);
  document.addEventListener('click', (e) => { if (heldUp > 0 && Date.now() - heldUp < 500) { heldUp = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('click', (e) => {
    const el = /** @type {any} */ (e.target).closest && /** @type {any} */ (e.target).closest('[data-act]'); if (!el || !G || el.disabled) return;
    Snd.resume(); act(el.getAttribute('data-act'), el);
  });
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  document.addEventListener('keydown', (e) => {   // Hall tabs: arrows, Home and End move between tabs
    const b = e.target && /** @type {any} */ (e.target).closest && /** @type {any} */ (e.target).closest('[role=tab][data-act=hall-tab]'); if (!b) return;
    const tabs = [...document.querySelectorAll('#overlay [data-act="hall-tab"]')]; let i = tabs.indexOf(b);
    if (e.key === 'ArrowRight') i++; else if (e.key === 'ArrowLeft') i--; else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = tabs.length - 1; else return;
    e.preventDefault(); e.stopPropagation(); /** @type {HTMLElement} */ (tabs[(i + tabs.length) % tabs.length]).click();
  }, true);
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKeyUp);
  document.addEventListener('toggle', (e) => { const d = /** @type {HTMLElement} */ (e.target); if (d && d.classList && d.classList.contains('ring')) { const ri = +(d.dataset.r || 0), op = !!(/** @type {HTMLDetailsElement} */ (d)).open; if (U.ringSeen && U.ringSeen[ri] === op) return; U.ringShut = U.ringShut || {}; U.ringShut[ri] = !op; (U.ringSeen = U.ringSeen || {})[ri] = op; } }, true);
  document.addEventListener('visibilitychange', () => { Mus.update(); if (document.visibilityState === 'hidden') btAutoPause(); if (document.visibilityState === 'hidden') { G.m.lastSeen = Date.now(); save(); } else frame(); });
  window.addEventListener('pagehide', () => { if (G) { G.m.lastSeen = Date.now(); save(); } });
  try { const mq = matchMedia('(prefers-reduced-motion: reduce)'); (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(applyRM); } catch (e) { /* optional */ }
  render(); bind();
  frame();
  setInterval(frame, 250);
  if (typeof window !== 'undefined' && window.__CO_TEST) window.__co = { get IRI() { return IRI; }, get VOICE() { return iriV; }, iriEv, iriShow, get G() { return G; }, set G(v) { G = v; }, U, E, S, PZ, C, Snd, Mus, render, frame, act, go, save, watch, boot, beginPuzzle, winPuzzle, LS, lessonRender, lessonCtx, celebrateAch, BT, RP, btDraw, pzFx, nextFac, attEven, hallHtml, btOpen, btStart, btRiteMenu, riteStart, riteBack, chronicleHtml, battleWeaveHtml, btAdvance, btPick, btBurst, btPause, btFinish, btLb, btLbAdvance, btLbEnd, btLbPause, btKillerText, btKey, btKeyUp, btClose, lessonHtml, picHtml, toast, celeTick, closeMoment, celeQ, celeReset() { celeAt = 0; } };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

/*<<< game/ui4_boot.js*/
})();
