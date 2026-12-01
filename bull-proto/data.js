/* Bull Market prototype: FAKE data only. Numbers are shaped like the engine's
   (START_CASH $6.5M, 10 counties in 4 regions, six secret objectives, $Beef 100-195)
   but nothing here is computed. Not for class. */
var FAKE = {
  startCash: 6500000,
  year: 1, years: 5,
  team: { name: 'Sage Creek', code: 'BULL7' },
  /* teams are 3, 4 or 5 phones (Steven 11/05). 4 = Buyer, Herdsman, Banker, Dealmaker.
     3 merges Banker and Dealmaker into Partner. 5 splits Buyer into Scout and Paddle. */
  sizes: {
    3: [ { name: 'Maya', role: 'buyer' }, { name: 'Luis', role: 'herdsman' }, { name: 'Priya', role: 'partner' } ],
    4: [ { name: 'Maya', role: 'buyer' }, { name: 'Luis', role: 'herdsman' }, { name: 'Priya', role: 'banker' }, { name: 'Tom', role: 'dealmaker' } ],
    5: [ { name: 'Maya', role: 'paddle' }, { name: 'Tom', role: 'scout' }, { name: 'Luis', role: 'herdsman' }, { name: 'Priya', role: 'banker' }, { name: 'Ana', role: 'dealmaker' } ]
  },
  /* covers = the sections of the team plan this phone edits. 'paddle' is the sale itself. */
  roles: {
    buyer:     { label: 'Buyer',     icon: 'paddle',    does: 'studies the lots and orders vet checks; holds the paddle at the sale', covers: ['scout', 'paddle'] },
    paddle:    { label: 'Paddle',    icon: 'paddle',    does: 'holds the paddle at the sale', covers: ['paddle'] },
    scout:     { label: 'Scout',     icon: 'eye',       does: 'studies the lots, orders vet checks, reads the market; whispers to the Paddle', covers: ['scout'] },
    herdsman:  { label: 'Herdsman',  icon: 'cow',       does: 'sets herd size and what the cull is for', covers: ['herd'] },
    banker:    { label: 'Banker',    icon: 'bank',      does: 'cash, loans, hires, tech and the spending line per lot', covers: ['bank'] },
    dealmaker: { label: 'Dealmaker', icon: 'handshake', does: 'alliances: proposes, accepts and declines deals with other outfits', covers: ['deals'] },
    partner:   { label: 'Partner',   icon: 'handshake', does: 'money and deals (Banker + Dealmaker)', covers: ['bank', 'deals'] }
  },
  /* the plan as other phones left it when this one opens: who set what. Nothing is
     pre-filled by the game; every value here was set by a teammate. */
  proposal: {
    herd:  { size: 'hold', cull: null, by: 'Luis', ago: '40s' },
    bank:  { loan: 'hold', hire: 1, tech: ['genomic'], caps: {}, by: 'Priya', ago: '2m' },
    scout: { watch: [1, 6], vet: [], by: 'Maya', ago: '1m' },
    deals: { offers: [], accepted: [], declined: [], by: null },
    paddle:{ by: null }
  },
  /* the cull options, named for the outcome, not the trait (Steven 11/05) */
  culls: [
    { key: 'fertility',   icon: 'cow',  label: 'More calves',     gloss: ['More calves', 'Cull the cows that come up open. Calving rate climbs about a point a year, for three years.'] },
    { key: 'feet',        icon: 'hand', label: 'Cows that last',  gloss: ['Cows that last', 'Cull on feet and legs. The cows you keep stay sound for more seasons, so fewer replacements.'] },
    { key: 'genetics',    icon: 'dna',  label: 'Better calves',   gloss: ['Better calves', 'Cull the bottom of the herd\'s genetics. $Beef climbs faster, up to what your own best cows allow.'] },
    { key: 'disposition', icon: 'rep',  label: 'Easier handling', gloss: ['Easier handling', 'Cull the wild ones. Quiet cattle need fewer hands, so the crew stretches further.'] }
  ],
  /* team-to-team deals (the live game's four types) */
  dealTypes: [
    { key: 'bull_trade',   icon: 'bull',  label: 'Sell a bull',     terms: 'price' },
    { key: 'semen_split',  icon: 'semen', label: 'Share a straw',   terms: 'split' },
    { key: 'infra_coop',   icon: 'tech',  label: 'Co-fund tech',    terms: 'project' },
    { key: 'complementor', icon: 'dna',   label: 'Embryo share',    terms: 'price' }
  ],
  inbox: [
    { id: 'd1', from: 'Two Dot', type: 'semen_split', line: 'Sitz Stellar straw · 50/50 · $1,900 each' },
    { id: 'd2', from: 'Lazy J',  type: 'complementor', line: 'their embryos into your herd · you pay $8,500' }
  ],
  bullPhotos: ['art/bulls/bull-01.jpg', 'art/bulls/bull-02.jpg', 'art/bulls/bull-03.jpg', 'art/bulls/bull-04.jpg', 'art/bulls/bull-05.jpg', 'art/bulls/bull-06.jpg', 'art/bulls/bull-07.jpg', 'art/bulls/bull-08.jpg', 'art/bulls/bull-09.jpg', 'art/bulls/bull-10.jpg', 'art/bulls/bull-11.jpg', 'art/bulls/bull-12.jpg', 'art/bulls/bull-13.jpg', 'art/bulls/bull-14.jpg', 'art/bulls/bull-15.jpg', 'art/bulls/bull-16.jpg', 'art/bulls/bull-17.jpg', 'art/bulls/bull-18.jpg', 'art/bulls/bull-19.jpg', 'art/bulls/bull-20.jpg', 'art/bulls/bull-21.jpg', 'art/bulls/bull-22.jpg', 'art/bulls/bull-23.jpg', 'art/bulls/bull-24.jpg', 'art/bulls/bull-25.jpg', 'art/bulls/bull-26.jpg', 'art/bulls/bull-27.jpg', 'art/bulls/bull-28.jpg'],
  /* scorecard: icon, WORD, weight. The word is always shown next to the icon. */
  objective: { key: 'elite_genetics', label: 'Elite Genetics',
    kpi: [ ['dna', 'Genetics', 45], ['tag', 'Brand', 25], ['coin', 'Cost', 15], ['cash', 'Cash', 15] ],
    line: 'Scored on herd genetics and brand premium. Keep it secret.' },
  rivalCash: { 'Dry Creek': 2100000, 'Two Dot': 3400000, 'Lazy J': 1800000, 'Box Elder Co': 900000, 'Hat Ranch': 2900000 },
  /* the map: 10 counties, 4 regions, x/y on a 0..100 box of the interior West */
  regions: { basin: 'Great Basin', foothill: 'Foothill Brush', plains: 'High Plains', corn: 'Feedlot Corridor' },
  counties: [
    { id: 'weld',    name: 'Weld, CO',        region: 'corn',     x: 70, y: 62, drought: 0.85, price: 1.12 },
    { id: 'gooding', name: 'Gooding, ID',     region: 'corn',     x: 30, y: 38, drought: 0.85, price: 1.12 },
    { id: 'morrow',  name: 'Morrow, OR',      region: 'foothill', x: 18, y: 18, drought: 1.0,  price: 0.95 },
    { id: 'elko',    name: 'Elko, NV',        region: 'basin',    x: 24, y: 55, drought: 1.25, price: 0.91 },
    { id: 'beaver',  name: 'Beaverhead, MT',  region: 'plains',   x: 46, y: 24, drought: 1.1,  price: 1.07 },
    { id: 'goshen',  name: 'Goshen, WY',      region: 'plains',   x: 72, y: 46, drought: 1.1,  price: 1.07 },
    { id: 'boxelder',name: 'Box Elder, UT',   region: 'basin',    x: 38, y: 58, drought: 1.25, price: 0.91 },
    { id: 'lemhi',   name: 'Lemhi, ID',       region: 'foothill', x: 38, y: 30, drought: 1.0,  price: 0.95 },
    { id: 'juab',    name: 'Juab, UT',        region: 'basin',    x: 44, y: 72, drought: 1.25, price: 0.91 },
    { id: 'hotspr',  name: 'Hot Springs, WY', region: 'plains',   x: 60, y: 34, drought: 1.1,  price: 1.07 }
  ],
  /* ranches for sale, by county (one to two each). ask in $, herd and cap in head */
  ranches: [
    { id: 'r1',  county: 'weld',     name: 'Platte Bend',    herd: 2350, cap: 3100, ask: 6300000, hands: 9 },
    { id: 'r2',  county: 'weld',     name: 'Crow Creek',     herd: 1900, cap: 2500, ask: 5400000, hands: 7 },
    { id: 'r3',  county: 'gooding',  name: 'Snake Flats',    herd: 2050, cap: 2700, ask: 5900000, hands: 8 },
    { id: 'r4',  county: 'morrow',   name: 'Willow Creek',   herd: 1550, cap: 2600, ask: 4600000, hands: 6 },
    { id: 'r5',  county: 'elko',     name: 'Ruby Valley',    herd: 1420, cap: 2800, ask: 3600000, hands: 5 },
    { id: 'r6',  county: 'elko',     name: 'Lamoille Bench', herd: 1150, cap: 2300, ask: 3000000, hands: 4 },
    { id: 'r7',  county: 'beaver',   name: 'Rafter B',       herd: 1180, cap: 1900, ask: 3900000, hands: 4 },
    { id: 'r8',  county: 'beaver',   name: 'Big Hole',       herd: 1320, cap: 2100, ask: 4300000, hands: 5 },
    { id: 'r9',  county: 'goshen',   name: 'Horse Creek',    herd: 1080, cap: 1750, ask: 3600000, hands: 4 },
    { id: 'r10', county: 'boxelder', name: 'Promontory',     herd: 920,  cap: 1850, ask: 2500000, hands: 3 },
    { id: 'r11', county: 'lemhi',    name: 'Salmon Bar',     herd: 510,  cap: 870,  ask: 2200000, hands: 2 },
    { id: 'r12', county: 'juab',     name: 'Tintic',         herd: 430,  cap: 860,  ask: 1600000, hands: 2 },
    { id: 'r13', county: 'hotspr',   name: 'Owl Creek',      herd: 380,  cap: 610,  ask: 1700000, hands: 2 }
  ],
  /* the team after year 0: bought Rafter B */
  ranch: { id: 'r7', county: 'beaver', name: 'Rafter B', herd: 1180, cap: 1900, hands: 4, handsNeed: 5, bulls: 0, bullsNeed: 8, rep: 58, cash: 2600000, debt: 0, beef: 128 },
  /* the world this year */
  world: { drought: 'mild', droughtV: 0.3, feeder: 1.00, feederHist: [0.92, 0.95, 1.00], shock: 'calm' },
  /* this year's sale, in lot order. b = $Beef, ce calving ease, gr growth, mb marbling, fe forage; 1..10 */
  lots: [
    { lot: 1, name: 'Chex Pistol 315L',      sire: 'Sitz Stellar', tier: 'elite',   b: 172, ce: 8, gr: 7, mb: 6, fe: 7, age: 2, guide: [9450, 20250] },
    { lot: 2, name: 'RR Silver Sage 3022',   sire: 'Connealy Confidence', tier: 'premium', b: 151, ce: 7, gr: 8, mb: 5, fe: 6, age: 2, guide: [8500, 17000] },
    { lot: 3, name: 'Shandar Showdown 91K',  sire: 'Baldridge Beast', tier: 'mid',     b: 139, ce: 5, gr: 6, mb: 7, fe: 5, age: 2, guide: [5900, 10500] },
    { lot: 4, name: 'Rafter E Regiment 2206',sire: 'Musgrave 316', tier: 'premium', b: 158, ce: 6, gr: 8, mb: 8, fe: 4, age: 2, guide: [9000, 18000] },
    { lot: 5, name: 'Bar 7 Ironside 44',     sire: 'Hoover Dam', tier: 'mid',     b: 131, ce: 9, gr: 5, mb: 4, fe: 8, age: 3, guide: [5500, 9800] },
    { lot: 6, name: 'Sitz Resolve 118',      sire: 'Sitz Resilient', tier: 'elite',   b: 181, ce: 7, gr: 9, mb: 7, fe: 6, age: 2, guide: [11000, 24000] }
  ],
  rivals: ['Dry Creek', 'Two Dot', 'Lazy J', 'Box Elder Co', 'Hat Ranch'],
  /* suggested plan the game pre-fills for year 1 (each role adjusts its own line) */
  suggested: {
    herd:   { size: 'hold', cull: 'genetics' },
    bank:   { loan: 'hold', hire: 1, tech: ['genomic'] },
    scout:  { bulls: 2, watch: [1, 6] },
    paddle: { caps: { 1: 16000, 6: 21000 } }
  },
  /* year result (fake) */
  result: { year: 1, cashDelta: -412000, pct: 'top third', why: 'Two elite bulls bought under cap. Calf crop held in a mild drought. Payroll up one hand.',
    equity: 6210000, equityDelta: -290000, beef: 134, beefDelta: 6, herd: 1180, herdDelta: 0, rep: 61, repDelta: 3 },
  standings: [
    { team: 'Two Dot',     equity: 6520000, beef: 125, herd: 2310, rep: 55 },
    { team: 'Sage Creek',  equity: 6210000, beef: 134, herd: 1180, rep: 61, me: true },
    { team: 'Dry Creek',   equity: 6140000, beef: 119, herd: 1410, rep: 52 },
    { team: 'Lazy J',      equity: 5880000, beef: 141, herd: 900,  rep: 64 },
    { team: 'Box Elder Co',equity: 5700000, beef: 112, herd: 1990, rep: 49 },
    { team: 'Hat Ranch',   equity: 5410000, beef: 122, herd: 760,  rep: 58 }
  ],
  /* year 2 world, to show the path moving on */
  world2: { drought: 'severe', droughtV: 0.8, feeder: 1.08, feederHist: [0.92, 0.95, 1.00, 1.08], shock: 'rate_hike' },
  final: { place: 2, of: 6, equity: 7900000, equityDelta: 1400000, beef: 161, herd: 1390, rep: 72, bulls: 7 },
  /* one line per term, opened from an info dot */
  gloss: {
    beef:    ['$Beef', 'Dollar index of a bull\'s genetic merit. Sale bulls run about 100 to 195.'],
    feeder:  ['Feeder index', 'Calf price level. 1.00 is normal; bull prices and costs ride it.'],
    exposure:['Exposure', 'How hard a drought hits this ground. Great Basin 1.25, Feedlot Corridor 0.85.'],
    crew:    ['Crew', 'Hands on payroll against hands the outfit needs. A hole means bulls sit idle.'],
    bulls:   ['Bulls', 'Active bulls against the herd\'s need, about one per 150 cows.'],
    rep:     ['Reputation', '0 to 100. Better prices as it climbs; fire sales push it down.'],
    cull:    ['Cull', 'Selling the worst cows each year. You pick what you are culling for; the result shows in two or three years.'],
    vet:     ['Vet check', '$1,500 to have a vet look at a lot before the sale. You learn his true $Beef, not the catalog estimate. Two per year.'],
    deals:   ['Deals', 'Alliances with other outfits. An offer goes out only when your whole team has locked the plan.'],
    spend:   ['Spending line', 'The most the Banker will let the Paddle pay for this lot. The Paddle can still go over; everyone sees it.'],
    chips:   ['Go, hold, stop', 'Your read for the Paddle. The latest tap from each teammate shows on the Paddle\'s phone as a dot.'],
    cap:     ['Cap', 'The most the Bank will let the Paddle pay for this lot.'],
    equity:  ['Equity', 'Cash minus debt plus the herd at market. The real scoreboard.'],
    land:    ['Land cap', 'Head the ground can carry. Room to grow is cap minus herd.'],
    drought: ['Drought', 'This year\'s dryness. Feed costs rise and calf crops fall with it.'],
    guide:   ['Guide', 'The catalog\'s price range for a bull of this tier last year.'],
    tier:    ['Tier', 'Elite, premium or mid: where his $Beef sits among sale bulls.'],
    objective:['Objective', 'Your investors\' secret scorecard. Weights shown as percent of your score.']
  }
};
