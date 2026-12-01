// live_auction_sim.js -- does the winner's curse survive a LIVE rolling auction?
//
// Design-only harness for moving Bull Market from sealed-bid lots to an English ascending
// auction (fixed increments, soft close) played on phones. The economic engine is
// ../../model-sim.js loaded as a virtual CommonJS module (the _design-sim.js /
// _famsurv_passive_20261105.js technique). Nothing on disk is modified. Math.random is
// replaced with a seeded mulberry32 BEFORE any engine call, so --seed reproduces every
// number byte for byte.
//
// What is measured, per scenario, against the engine's own G5 definition:
//   overpaid%  = share of judged bulls (bought in years 1-2) whose accrued realized value
//                over the years owned is below the price paid  (gate band 30-65%)
//   corr(spend,win) = corr(total auction spend / eq0, won the game)  (gate < 0.35)
//   plus the full G1-G6 gate suite, the price-formation diagnostics the live format adds
//   (price / second-highest willingness, highest-willingness wins, winners pushed past
//   their own opening max by the room), and overpay by tier and by true quality.
//
// Scenarios (--scenario name, or --all):
//   sealed      engine auctionYear unchanged (first-price sealed bid)           [baseline]
//   dutch       Dutch clock: price falls from 3x anchor, first to tap at p <= M wins at p
//   eng         English ascending, disciplined bidders, 5% grid, nothing else
//   eng_inc2 / eng_inc10   increment sensitivity (2% and 10% of price)
//   eng_hidden  + hidden lot-level genetics (common shift across the five traits, sd 0.5),
//                 revealed after purchase; averaging cannot diversify it
//   sealed_hidden  the same hidden factor under sealed bids (so the lever is not confounded)
//   eng_fast    + fast clock: on each outbid a bidder taps once more past max with p=0.25
//   eng_esc     + escalation: each outbid while in the contest lifts max by 5% (fever)
//   eng_last    + last lot of the year: +25% max for bidders still empty-handed
//   eng_pkg     the recommended package (hidden .5, fast .15, esc .04, last .20, 5% grid)
//   eng_pkg_temper  package, but escalation/fast only for the hot-headed archetypes
//
// Passive check (--passive): family_survival seat on a default board under eng_pkg,
// bidding anchor x1.0 capped at 20% of cash (default) or never (hold), vs its active share.
//
// Run: node live_auction_sim.js --seed 1 --n 1500 --all
//      node live_auction_sim.js --seed 1 --n 1500 --passive

'use strict';
const path = require('path');
const fs = require('fs');
const Module = require('module');

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : dflt; };
const SEED = parseInt(opt('--seed', '1'), 10);
const N = parseInt(opt('--n', '1500'), 10);
const ONE = opt('--scenario', null);
const ALL = args.includes('--all');
const PASSIVE = args.includes('--passive');

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
Math.random = mulberry32(SEED);

const GAME_DIR = path.resolve(__dirname, '..', '..');
const ENGINE_PATH = path.join(GAME_DIR, 'model-sim.js');
function loadEngine() {
  let src = fs.readFileSync(ENGINE_PATH, 'utf8');
  const stripped = src.replace(/\r?\nmain\(\);\s*$/, '\n');
  if (stripped === src) throw new Error('could not find trailing main(); to strip');
  src = stripped + `
;module.exports = {
  ARCHETYPES, TRAITS, REGIONS, TIER, makeListings, BUY_POLICY, makeRanch,
  newWorld, stepWorld, decideYear, auctionYear, productionYear, scoreGame,
  computeKpis, equity, median, avg, gauss, clamp,
  START_CASH, CULL_POLICY, CULL_FOCUS_AI, UNLOCKS, YEARS, TECHS,
  makeBull, bullYearValue, bullCoverage, bullEstValue, bidCapacity, DISCOUNT, bullsForYear,
  activateHands, canSellSemen, bestSemenPrice, semenDemand, SEMEN_SELL, RB_BULLS,
};
`;
  const virtualPath = path.join(GAME_DIR, '__engine_virtual_do_not_create__.js');
  const m = new Module(virtualPath, module);
  m.filename = virtualPath;
  m.paths = Module._nodeModulePaths(GAME_DIR);
  m._compile(src, virtualPath);
  return m.exports;
}
const E = loadEngine();
if (!(E.RB_BULLS && E.RB_BULLS.length)) throw new Error('bull-catalog.js did not load; numbers would not match the gate logs');
const KEYS = Object.keys(E.ARCHETYPES);
const CORE_KEYS = KEYS.filter(k => !E.ARCHETYPES[k].probe);

// ---------- scenarios ----------
// hot-headed archetypes: the room's escalators when temperament is on
const HOT = new Set(['naive_roi', 'rapid_expansion', 'elite_genetics', 'seedstock']);
const BASE = { format: 'eng', incPct: 0.05, hiddenSd: 0, fastP: 0, escE: 0, lastBoost: 0, temper: false, learn: 0 };
const SCENARIOS = {
  sealed:        { ...BASE, format: 'sealed' },
  dutch:         { ...BASE, format: 'dutch' },
  eng:           { ...BASE },
  eng_inc2:      { ...BASE, incPct: 0.02 },
  eng_inc10:     { ...BASE, incPct: 0.10 },
  eng_hidden:    { ...BASE, hiddenSd: 0.5 },
  sealed_hidden: { ...BASE, format: 'sealed', hiddenSd: 0.5 },
  eng_fast:      { ...BASE, fastP: 0.25 },
  eng_esc:       { ...BASE, escE: 0.05 },
  eng_last:      { ...BASE, lastBoost: 0.25 },
  eng_learn:     { ...BASE, learn: 0.5 },
  // bounded fever sweep: escE per outbid, escMax ceiling over the opening max
  eng_esc2_10:   { ...BASE, escE: 0.02, escMax: 0.10 },
  eng_esc3_15:   { ...BASE, escE: 0.03, escMax: 0.15 },
  eng_esc3_25:   { ...BASE, escE: 0.03, escMax: 0.25 },
  eng_esc5_15:   { ...BASE, escE: 0.05, escMax: 0.15 },
  eng_esc5_30:   { ...BASE, escE: 0.05, escMax: 0.30 },
  eng_hidden1:   { ...BASE, hiddenSd: 1.0 },
  eng_fail10:    { ...BASE, failP: 0.10 },
  eng_fail15:    { ...BASE, failP: 0.15 },
  eng_pkg:       { ...BASE, hiddenSd: 0.5, fastP: 0.15, escE: 0.04, lastBoost: 0.20 },
  eng_pkg_temper:{ ...BASE, hiddenSd: 0.5, fastP: 0.15, escE: 0.04, lastBoost: 0.20, temper: true },
  // candidate packages (bounded fever + hidden soundness + last-lot scarcity)
  pkgA:          { ...BASE, escE: 0.03, escMax: 0.15, failP: 0.10, lastBoost: 0.20, fastP: 0.15 },
  pkgB:          { ...BASE, escE: 0.03, escMax: 0.25, failP: 0.10, lastBoost: 0.20, fastP: 0.15 },
  pkgC:          { ...BASE, escE: 0.05, escMax: 0.30, failP: 0.10, lastBoost: 0.25, fastP: 0.15 },
  pkgA_temper:   { ...BASE, escE: 0.03, escMax: 0.15, failP: 0.10, lastBoost: 0.20, fastP: 0.15, temper: true },
  pkgB_temper:   { ...BASE, escE: 0.03, escMax: 0.25, failP: 0.10, lastBoost: 0.20, fastP: 0.15, temper: true },
  pkgB_learn:    { ...BASE, escE: 0.03, escMax: 0.25, failP: 0.10, lastBoost: 0.20, fastP: 0.15, learn: 0.5 },
};

// ---------- game setup (identical to playGame round 0) ----------
function newGameRanches() {
  const listings = E.makeListings();
  const medianAsk = E.median(listings.map(l => l.ask));
  const shuffle = a => a.sort(() => Math.random() - 0.5);
  const order = shuffle(KEYS.slice());
  const remaining = [...listings];
  const bought = {};
  for (const k of order) {
    let bestI = 0, bestS = -Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const l = remaining[i];
      const s = E.BUY_POLICY[k](l, { left: E.START_CASH - l.ask, reg: E.REGIONS[l.region], medianAsk });
      if (s > bestS) { bestS = s; bestI = i; }
    }
    const l = remaining.splice(bestI, 1)[0];
    const paid = k === 'naive_roi' ? Math.min(Math.round(E.START_CASH * 0.99), Math.round(l.ask * 1.10)) : l.ask;
    bought[k] = { ...l, ask: paid };
  }
  return KEYS.map(k => E.makeRanch(k, bought[k]));
}

// default board for the passive seat (same as the 9/10 and 11/05 harnesses)
function decideFnDefaultBoard(r, w) {
  const a = r.a;
  E.activateHands(r);
  r.cullMode = E.CULL_POLICY[r.key] || 'normal';
  r.cullFocus = E.CULL_FOCUS_AI[r.key] || null;
  if (r.cash < 0 && a.debtCap > 0) {
    const room = a.debtCap * Math.max(0, E.equity(r, w)) - r.debt;
    const draw = Math.min(-r.cash, Math.max(0, room));
    if (draw > 0) { r.debt += draw; r.cash += draw; }
  }
  if (r.cash < 0) {
    const sell = Math.min(Math.max(0, r.herd - 100), Math.ceil(-r.cash / (1200 * w.feederIdx)));
    if (sell > 0) { r.herd -= sell; r.cash += sell * 1150 * w.feederIdx; r.rep -= 2; }
  }
  if (w.year < E.UNLOCKS.tech) return;
  for (const b of r.bulls) {
    if (w.year - b.boughtYear >= 4 || !E.canSellSemen(b)) continue;
    const p = E.bestSemenPrice(r, w, b);
    if (E.semenDemand(r, w, b, p).gross > E.SEMEN_SELL.programFee) b.semenPrice = p; else b.semenPrice = 0;
  }
}

// ---------- the lot ----------
// hidden genetics: ONE common draw shifts every trait of the truth vector. The per-trait
// noise the engine already has (sd 0.5) averages down to 0.22 across five traits; a common
// shift does not average down, so it is the common-value component the catalog cannot show.
function makeLot(w, sc) {
  const bull = E.makeBull(w);
  if (sc.hiddenSd > 0) {
    const shift = E.gauss() * sc.hiddenSd;
    for (const t of E.TRAITS) bull.truth[t] = E.clamp(bull.truth[t] + shift, 1, 10);
    bull.hiddenShift = shift;
  }
  // hidden soundness: a lot that fails a breeding season (infertile, injured, dead) after
  // the first year he breeds. The catalog cannot show it; a vet check in prep could.
  bull.fail = sc.failP > 0 && Math.random() < sc.failP;
  return bull;
}

function pedigree(r, bull) {
  return r.a.marketing === 'premium' ? Math.pow(bull.tierIdx, 1.5) * 2600 * (r.key === 'seedstock' ? 1.4 : 1.0) : 0;
}

// each bidder's opening willingness to pay, from the engine's own rule: estimate on the
// catalog, lognormal read noise, archetype shade, budget cap. Returns null if sitting out.
function openingMax(r, w, bull, yearsLeft, humanKey, bidRule) {
  const isHuman = r.key === humanKey;
  if (isHuman) { if (!bidRule) return null; } else if (r.a.bidCashCap <= 0) return null;
  const activeN = r.bulls.filter(b => !b.inherited && w.year - b.boughtYear < 4).length;
  if (activeN >= r.rosterCap) return null;
  if (isHuman) return { M: bidRule(r, w, bull), cap: r.cash * 0.2 };
  const est = E.bullEstValue(r, w, bull, yearsLeft) * Math.exp(E.gauss() * (r.a.estNoise || 0.16));
  const cap = E.bidCapacity(r, w) * r.a.bidCashCap;
  return { M: Math.min(est * r.a.shade, cap), cap };
}

function trueValue(r, w, bull, yearsLeft) {
  const cov = E.bullCoverage(r);
  let tv = 0;
  for (let y = 0; y < Math.min(4, yearsLeft); y++) tv += E.bullYearValue(r, w, bull.truth, cov) * Math.pow(E.DISCOUNT, y);
  return tv + pedigree(r, bull);
}

const grid = (p, inc) => Math.ceil(p / inc) * inc;
function increment(price, pct) {
  // fixed-increment ladder, roughly pct of price, rounded to a clean step the caller can say
  const raw = price * pct;
  const steps = [100, 250, 500, 1000, 2500, 5000, 10000];
  let inc = steps[0];
  for (const s of steps) if (s <= raw) inc = s;
  return inc;
}

// ---------- the three formats ----------
// returns { winner, price, diag } or null (no sale)
function runLot(bull, bidders, sc, isLastLot) {
  if (sc.format === 'sealed') {
    let best = null, bestBid = 0;
    for (const b of bidders) if (b.M > bestBid && b.M >= bull.reserve) { bestBid = b.M; best = b; }
    if (!best) return null;
    return { winner: best, price: bestBid, diag: { highestWon: true, pushed: false, p2: 0 } };
  }
  if (sc.format === 'dutch') {
    // clock falls from 3x anchor in grid steps; the first bidder whose max is at or above
    // the clock takes it at the clock price. Strategically first-price: pays own max.
    // the clock opens ABOVE every bidder's willingness (a real clock starts where nobody
    // taps), else elite buyers take the lot at the opening price and the format is misread
    const inc = increment(bull.anchor, sc.incPct);
    const maxM = bidders.reduce((m, b) => Math.max(m, b.M), 0);
    let p = grid(Math.max(bull.anchor * 3, maxM * 1.05), inc);
    const floor = grid(bull.reserve, inc);
    while (p >= floor) {
      const takers = bidders.filter(b => b.M >= p);
      if (takers.length) {
        const winner = takers[Math.floor(Math.random() * takers.length)];
        const sorted = bidders.map(b => b.M).sort((a, c) => c - a);
        return { winner, price: p, diag: { highestWon: winner.M === sorted[0], pushed: false, p2: sorted[1] || 0 } };
      }
      p -= inc;
    }
    return null;
  }
  // English ascending, fixed increments, soft close. The server opens at reserve; any bidder
  // willing to pay the next step may tap; who taps first is random (the fast clock). A tap
  // is always "one increment over the current price". The lot closes when nobody is willing.
  const live = bidders.map(b => ({ ...b, M0: b.M, inContest: false, lastPrice: 0 }));
  for (const b of live) {
    if (isLastLot && sc.lastBoost > 0 && b.emptyHanded) b.M = Math.min(b.cap * 1.25, b.M * (1 + sc.lastBoost));
    if (sc.temper && !HOT.has(b.key)) b.hot = false; else b.hot = true;
  }
  const sortedM0 = live.map(b => b.M0).sort((a, c) => c - a);
  let price = grid(bull.reserve, increment(bull.reserve, sc.incPct));
  let high = null;
  let dropped = []; // prices at which bidders quit (information for the room)
  // opening: anyone willing to pay the reserve
  for (let guard = 0; guard < 2000; guard++) {
    const inc = increment(price, sc.incPct);
    const ask = high ? price + inc : price;
    const willing = [];
    for (const b of live) {
      if (b === high) continue;
      let maxNow = b.M;
      // information from the room: if several rivals have already quit well below your
      // max, shade toward the highest quit price (the open-auction learning effect)
      if (sc.learn > 0 && dropped.length >= 2 && dropped[dropped.length - 1] < maxNow) {
        maxNow = maxNow - sc.learn * (maxNow - dropped[dropped.length - 1]) * (dropped.length / live.length);
      }
      let ok = maxNow >= ask && ask <= b.cap * 1.25;
      // fast clock: an outbid bidder in the contest taps once more past max
      if (!ok && b.inContest && b.hot && sc.fastP > 0 && !b.overshot && ask <= b.cap * 1.25 && Math.random() < sc.fastP) {
        ok = true; b.overshot = true;
      }
      if (ok) willing.push(b);
      else if (b.inContest && !b.quit) { b.quit = true; dropped.push(price); }
    }
    if (!willing.length) break;
    const bidder = willing[Math.floor(Math.random() * willing.length)];
    // escalation: the outbid high bidder's max rises (fever), bounded by a ceiling over the
    // opening max (escMax) and by budget. Unbounded 5% per outbid on a 5% grid never ends.
    if (high && sc.escE > 0 && high.hot) high.M = Math.min(high.cap * 1.25, high.M0 * (1 + (sc.escMax || 0)), high.M * (1 + sc.escE));
    price = ask; high = bidder; bidder.inContest = true; bidder.lastPrice = ask;
  }
  if (!high) return null;
  return { winner: high, price,
           diag: { highestWon: high.M0 === sortedM0[0], pushed: price > high.M0, p2: sortedM0[1] || 0, bidsAbove: 0 } };
}

function auctionYearLive(ranches, w, ledger, sc, humanKey, bidRule) {
  const yearsLeft = E.YEARS - w.year + 1;
  const nBidders = ranches.filter(r => r.a.bidCashCap > 0 && !(r.cash < 0 && r.herd < 150)).length;
  const nLots = E.bullsForYear(w.year, nBidders);
  const boughtThisYear = new Set();
  for (let i = 0; i < nLots; i++) {
    const bull = makeLot(w, sc);
    const bidders = [];
    let bestTrue = null, bestTrueVal = -1, bestTrueOpen = false;
    for (const r of ranches) {
      const tv = trueValue(r, w, bull, yearsLeft);
      const activeN = r.bulls.filter(b => !b.inherited && w.year - b.boughtYear < 4).length;
      const open = activeN < r.rosterCap;
      if (tv > bestTrueVal) { bestTrueVal = tv; bestTrue = r; bestTrueOpen = open; }
      const om = openingMax(r, w, bull, yearsLeft, humanKey, bidRule);
      if (!om) continue;
      bidders.push({ r, key: r.key, M: om.M, cap: om.cap, emptyHanded: !boughtThisYear.has(r.key), tv });
    }
    const res = runLot(bull, bidders, sc, i === nLots - 1);
    if (!res) { ledger.push({ unsold: true, year: w.year }); continue; }
    const best = res.winner.r, paid = res.price;
    const affordable = bestTrueOpen && E.bidCapacity(bestTrue, w) * bestTrue.a.bidCashCap >= paid;
    best.cash -= paid;
    const rec = { truth: bull.truth, tier: bull.tier, boughtYear: w.year, paid, fail: !!bull.fail,
                  covHead: best.herd * E.bullCoverage(best), realized: pedigree(best, bull) };
    best.bulls.push(rec);
    boughtThisYear.add(best.key);
    ledger.push({ rec, winnerKey: best.key, trueBestKey: bestTrue.key, affordable,
                  tier: bull.tier, avgTruth: E.avg(E.TRAITS.map(t => bull.truth[t])),
                  avgCatalog: E.avg(E.TRAITS.map(t => bull.catalog[t])),
                  hiddenShift: bull.hiddenShift || 0,
                  tvWinner: res.winner.tv, M0: res.winner.M0 != null ? res.winner.M0 : res.winner.M,
                  p2: res.diag.p2, highestWon: res.diag.highestWon, pushed: res.diag.pushed,
                  nBidders: bidders.length, last: i === nLots - 1, year: w.year });
  }
}

// ---------- one game ----------
function playGameLive(ledger, sc, ov) {
  const w = E.newWorld();
  const ranches = newGameRanches();
  for (const r of ranches) { r.cash0 = r.cash; r.peakEquity = E.equity(r, w) - r.cash0; r.eq0 = E.equity(r, w); }
  for (let y = 1; y <= E.YEARS; y++) {
    E.stepWorld(w);
    for (const r of ranches) {
      if (ov && ov.humanKey && r.key === ov.humanKey) decideFnDefaultBoard(r, w); else E.decideYear(r, w);
    }
    if (sc.format === 'sealed' && !sc.hiddenSd && !(ov && ov.humanKey)) E.auctionYear(ranches, w, ledger);
    else auctionYearLive(ranches, w, ledger, sc, ov && ov.humanKey, ov && ov.bidRule);
    for (const r of ranches) {
      E.productionYear(r, w);
      // hidden soundness: the failed lot bred this one season, then is gone (same path as
      // the engine's own BULL_DEATH removal; realized keeps the one year he did breed)
      if (sc.failP > 0) r.bulls = r.bulls.filter(b => !(b.fail && b.boughtYear === w.year));
      const opEq = E.equity(r, w) - r.cash0;
      r.peakEquity = Math.max(r.peakEquity, opEq);
      r.maxDrawdown = Math.max(r.maxDrawdown, (r.peakEquity - opEq) / Math.max(300000, r.peakEquity));
    }
  }
  const scores = E.scoreGame(ranches, w);
  let win = 0; for (let i = 1; i < scores.length; i++) if (scores[i] > scores[win]) win = i;
  const sev = w.droughtHist.filter(d => d === 'severe').length;
  const f = E.avg(w.feederHist);
  const worldType = sev >= 2 ? 'droughtHeavy' : f > 1.12 ? 'boom' : f < 0.98 ? 'soft' : 'stable';
  return { winner: ranches[win].key, worldType,
           spend: ranches.map(r => ({ key: r.key, probe: !!r.a.probe,
                                      spend: r.bulls.reduce((s, b) => s + b.paid, 0) / (r.eq0 || 1),
                                      won: ranches[win].key === r.key })) };
}

function corr(xs, ys) {
  const mx = E.avg(xs), my = E.avg(ys);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < xs.length; i++) { num += (xs[i] - mx) * (ys[i] - my); dx += (xs[i] - mx) ** 2; dy += (ys[i] - my) ** 2; }
  return dx && dy ? num / Math.sqrt(dx * dy) : 0;
}

function runMC(n, sc, ov) {
  const ledger = [], wins = {}, worldWins = {}, worldCount = {}, spendWinPairs = [];
  KEYS.forEach(k => wins[k] = 0);
  for (let i = 0; i < n; i++) {
    const g = playGameLive(ledger, sc, ov);
    wins[g.winner]++;
    worldCount[g.worldType] = (worldCount[g.worldType] || 0) + 1;
    if (!worldWins[g.worldType]) { worldWins[g.worldType] = {}; KEYS.forEach(k => worldWins[g.worldType][k] = 0); }
    worldWins[g.worldType][g.winner]++;
    g.spend.forEach(s => { if (!s.probe) spendWinPairs.push([s.spend, s.won ? 1 : 0]); });
  }
  return { n, wins, worldWins, worldCount, spendWinPairs, ledger };
}

function gates(mc) {
  const { n, wins, worldWins, worldCount, spendWinPairs } = mc;
  const ledger = mc.ledger.filter(l => !l.unsold);
  const shares = CORE_KEYS.map(k => wins[k] / n);
  const g1 = shares.every(s => s >= 0.07 && s <= 0.30);
  const naive = wins.naive_roi / n, maxCore = Math.max(...shares);
  const g2 = naive <= 0.16 && naive < maxCore;
  const g3 = wins.passive / n <= 0.05;
  const sh = (wt, k) => worldWins[wt] && worldCount[wt] > 30 ? worldWins[wt][k] / worldCount[wt] : NaN;
  const flip1 = sh('boom', 'rapid_expansion') > sh('soft', 'rapid_expansion');
  const flip2 = (sh('droughtHeavy', 'conservative') + sh('droughtHeavy', 'family_survival')) > (sh('boom', 'conservative') + sh('boom', 'family_survival'));
  const flip3 = (sh('soft', 'elite_genetics') + sh('soft', 'seedstock')) > (sh('boom', 'elite_genetics') + sh('boom', 'seedstock'));
  const g4 = [flip1, flip2, flip3].filter(Boolean).length >= 2;
  const judged = ledger.filter(l => l.rec.boughtYear <= E.YEARS - 3);
  const overpaid = judged.filter(l => l.rec.realized < l.rec.paid).length / Math.max(1, judged.length);
  const misallocAll = ledger.filter(l => l.winnerKey !== l.trueBestKey).length / Math.max(1, ledger.length);
  const afford = ledger.filter(l => l.affordable);
  const misalloc = afford.filter(l => l.winnerKey !== l.trueBestKey).length / Math.max(1, afford.length);
  const c = corr(spendWinPairs.map(p => p[0]), spendWinPairs.map(p => p[1]));
  const g5 = overpaid >= 0.30 && overpaid <= 0.65 && c < 0.35;
  const g6 = misallocAll >= 0.40 && misallocAll <= 0.85 && misalloc >= 0.08 && misalloc <= 0.40;
  const all = g1 && g2 && g3 && g4 && g5 && g6;
  const str = 'G1:' + (g1 ? 'P' : 'F') + ' G2:' + (g2 ? 'P' : 'F') + ' G3:' + (g3 ? 'P' : 'F') + ' G4:' + (g4 ? 'P' : 'F') +
              ' G5:' + (g5 ? 'P' : 'F') + ' G6:' + (g6 ? 'P' : 'F') + ' ALL:' + (all ? 'PASS' : 'FAIL');
  // live-format diagnostics
  const live = ledger.filter(l => l.p2 !== undefined);
  const ratioP2 = live.filter(l => l.p2 > 0).map(l => l.rec.paid / l.p2);
  const highestWon = live.length ? live.filter(l => l.highestWon).length / live.length : NaN;
  const pushed = live.length ? live.filter(l => l.pushed).length / live.length : NaN;
  const unsold = mc.ledger.filter(l => l.unsold).length / Math.max(1, mc.ledger.length);
  // overpay vs quality: judged bulls, log(paid/realized) against true quality and hidden shift
  const lj = judged.filter(l => l.rec.realized > 0);
  const over = lj.map(l => Math.log(l.rec.paid / l.rec.realized));
  const corrQual = corr(over, lj.map(l => l.avgTruth != null ? l.avgTruth : 0));
  const corrHidden = corr(over, lj.map(l => l.hiddenShift || 0));
  const byTier = {};
  for (const l of judged) {
    const t = l.rec.tier; if (!byTier[t]) byTier[t] = { n: 0, over: 0, paid: 0, real: 0 };
    byTier[t].n++; byTier[t].paid += l.rec.paid; byTier[t].real += l.rec.realized; if (l.rec.realized < l.rec.paid) byTier[t].over++;
  }
  const lastLots = judged.filter(l => l.last), otherLots = judged.filter(l => l.last === false);
  const overLast = lastLots.length ? lastLots.filter(l => l.rec.realized < l.rec.paid).length / lastLots.length : NaN;
  const overOther = otherLots.length ? otherLots.filter(l => l.rec.realized < l.rec.paid).length / otherLots.length : NaN;
  const meanRatio = lj.length ? E.avg(lj.map(l => l.rec.paid / l.rec.realized)) : NaN;
  const byBuyer = {};
  for (const l of judged) {
    const k = l.winnerKey; if (!byBuyer[k]) byBuyer[k] = { n: 0, over: 0 };
    byBuyer[k].n++; if (l.rec.realized < l.rec.paid) byBuyer[k].over++;
  }
  return { all, str, shares, naive, passive: wins.passive / n, overpaid, corr: c, misallocAll, misalloc,
           ratioP2: ratioP2.length ? E.avg(ratioP2) : NaN, highestWon, pushed, unsold, corrQual, corrHidden,
           byTier, overLast, overOther, meanRatio, nJudged: judged.length, nSold: ledger.length, byBuyer, wins };
}

const pc = x => isNaN(x) ? '  n/a' : (x * 100).toFixed(1).padStart(5) + '%';
function report(name, sc, g) {
  console.log('\n=== ' + name + '  ' + JSON.stringify(sc));
  console.log('  ' + g.str);
  console.log('  G1 shares: ' + CORE_KEYS.map((k, i) => k.slice(0, 8) + ' ' + (g.shares[i] * 100).toFixed(1)).join(', ') +
              ' | naive ' + (g.naive * 100).toFixed(1) + ' passive ' + (g.passive * 100).toFixed(1));
  console.log('  G5 overpaid ' + pc(g.overpaid) + '  corr(spend,win) ' + g.corr.toFixed(3) +
              '  | G6 misalloc all ' + pc(g.misallocAll) + ' affordable ' + pc(g.misalloc));
  console.log('  sold ' + g.nSold + ' judged ' + g.nJudged + ' unsold ' + pc(g.unsold) +
              '  mean paid/realized ' + (isNaN(g.meanRatio) ? 'n/a' : g.meanRatio.toFixed(2)));
  console.log('  corr(log overpay, true quality) ' + g.corrQual.toFixed(3) + '  corr(log overpay, hidden shift) ' + g.corrHidden.toFixed(3));
  if (!isNaN(g.highestWon)) console.log('  live: highest-willingness won ' + pc(g.highestWon) + '  paid/2nd-highest ' + g.ratioP2.toFixed(3) +
              '  winner pushed past own opening max ' + pc(g.pushed));
  console.log('  overpaid last lot of year ' + pc(g.overLast) + ' vs other lots ' + pc(g.overOther));
  console.log('  by tier: ' + Object.entries(g.byTier).map(([t, v]) => t + ' ' + (v.over / v.n * 100).toFixed(0) + '% (n=' + v.n + ', paid $' + (v.paid / v.n / 1000).toFixed(1) + 'K real $' + (v.real / v.n / 1000).toFixed(1) + 'K)').join('; '));
  console.log('  by buyer: ' + Object.entries(g.byBuyer).map(([k, v]) => k.slice(0, 8) + ' ' + (v.over / v.n * 100).toFixed(0) + '%').join(', '));
}

const anchorBidRule = (mult, cap) => (r, w, bull) => Math.min(bull.anchor * mult, r.cash * cap);

(function main() {
  console.log('live_auction_sim  seed=' + SEED + '  n=' + N + '  engine=' + ENGINE_PATH + '  catalog=' + E.RB_BULLS.length + ' bulls');
  if (PASSIVE) {
    const sc = SCENARIOS[opt('--scenario', 'pkgB')];
    const seat = 'family_survival';
    const cells = [
      ['active (all AI policy, live pkg)', null],
      ['default board, bids anchor x1 cap 20%', { humanKey: seat, bidRule: anchorBidRule(1.0, 0.2) }],
      ['hold (never bids)', { humanKey: seat, bidRule: null }],
    ];
    for (const [label, ov] of cells) {
      Math.random = mulberry32(SEED);
      const mc = runMC(N, sc, ov);
      const g = gates(mc);
      console.log('\n[passive] ' + seat + ' ' + label + ': seat share ' + (g.wins[seat] / N * 100).toFixed(1) + '%  ' + g.str +
                  '  G5 ' + pc(g.overpaid) + '/' + g.corr.toFixed(2));
      console.log('  shares: ' + KEYS.map(k => k.slice(0, 8) + ' ' + (g.wins[k] / N * 100).toFixed(1)).join(', '));
    }
    return;
  }
  const names = ALL ? Object.keys(SCENARIOS) : [ONE || 'eng'];
  const summary = [];
  for (const name of names) {
    const sc = SCENARIOS[name];
    if (!sc) { console.error('unknown scenario ' + name); process.exit(1); }
    Math.random = mulberry32(SEED);
    const t0 = Date.now();
    const mc = runMC(N, sc);
    const g = gates(mc);
    report(name, sc, g);
    console.log('  (' + ((Date.now() - t0) / 1000).toFixed(1) + 's)');
    summary.push({ name, overpaid: g.overpaid, corr: g.corr, misallocAll: g.misallocAll, misalloc: g.misalloc,
                   highestWon: g.highestWon, pushed: g.pushed, unsold: g.unsold, all: g.all, str: g.str, corrQual: g.corrQual });
  }
  console.log('\nSUMMARY seed=' + SEED);
  console.log('  ' + 'scenario'.padEnd(16) + 'overpaid'.padStart(9) + 'corrSW'.padStart(8) + 'misAll'.padStart(8) + 'misAff'.padStart(8) +
              'hiWon'.padStart(8) + 'pushed'.padStart(8) + 'unsold'.padStart(8) + 'corrQ'.padStart(8) + '  gates');
  for (const s of summary) {
    console.log('  ' + s.name.padEnd(16) + pc(s.overpaid).padStart(9) + s.corr.toFixed(2).padStart(8) + pc(s.misallocAll).padStart(8) + pc(s.misalloc).padStart(8) +
                pc(s.highestWon).padStart(8) + pc(s.pushed).padStart(8) + pc(s.unsold).padStart(8) + s.corrQual.toFixed(2).padStart(8) + '  ' + s.str);
  }
})();
