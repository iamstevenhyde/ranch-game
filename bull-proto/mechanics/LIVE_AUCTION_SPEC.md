# Bull Market, live rolling auction: mechanics spec

Status: DESIGN + SIMULATION ONLY (2026-11-05). Nothing in `game/supabase/` was edited. Numbers below
come from `live_auction_sim.js` in this folder (seeded, n = 1,500 games x 8 ranches x 5 years per cell,
seeds 1-3, logs `sim_all_seed1..3.log`, `sim_passive.log`). The engine is `../../model-sim.js` loaded as a
virtual module, the same technique as `_famsurv_passive_20261105.js`.

Steven's direction (11/05): each year has a prep phase, then a live sale where a new bull comes up about
every minute. One player per team holds the paddle and bids on their own phone; teammates hold other roles
(herd/cull, cash/loans, market reader). Fun and chaotic. Later the same day: the projector shows ALL of the
year's bulls together during prep and the current lot during the sale; the paddle phone is bet-only; there
are no suggested choices anywhere; non-auction decisions go through a shared team plan that every member
locks; teams are 3, 4 or 5 people, dealt at random as they arrive.

## 1. Format: English ascending, fixed increments, soft close

Compared two formats in the sim (section 7). The Dutch clock is strategically a first-price auction: the
first tap wins at the clock price, so the winner pays their own maximum, nobody sees anybody else, and the
curse comes out exactly where the sealed bid left it (42.3-43.4% vs 42.5-43.0% sealed). It would keep the
lesson for free, and it would be dull: one tap per lot, no war, no room, and the one thing it rewards is
reaction time on a wifi link, which is the fairness problem of section 5 in its worst form.

English ascending is a bull sale. It is the format that produces the "fun and chaotic" Steven asked for,
the one where a team can be pulled past the number it wrote down, and the one whose signature statistic
(how many winners went past their own opening max) is itself the debrief. Its cost is real and measured:
with disciplined bidders the price settles at the second-highest willingness, the winner overpays 21.5-22.6%
of the time instead of 42-43%, and the G5 gate fails. Section 7 shows which levers put the curse back and
by how much. Decision: **English ascending**, with the package in section 7.5.

### Rules of a lot

- The lot opens at its **reserve** (82% of the tier anchor, unchanged). That is the first ask.
- A tap on BID means "one increment over the price the server holds now". The phone never sends an amount.
- **Increment ladder** (about 5% of price, in numbers an auctioneer can say):
  $100 under $3,000; $250 to $7,500; $500 to $15,000; $1,000 to $30,000; $2,500 to $60,000; $5,000 above.
  The sim found the ladder does not move the curse (2%, 5%, 10% grids all 22.5% +/- 0.1), so the ladder is
  chosen for pace, not balance.
- **No jump bids, no proxy bids, no "bid to my max".** A proxy bid turns the sale into a second-price auction
  and the curse falls to the 16-22% band; the whole point of the format is that a human has to tap again.
- **Soft close**: the lot closes when 7 seconds pass with no accepted bid. Every accepted bid resets the
  clock to 7 s. The first window after the lot opens is 12 s so the room can read the card.
- "Going once" chip at 4 s left, "going twice" at 2 s. Audio cue from the projector, not the phones.
- **Hard close** at 75 s after opening: the lot sells to the current high bidder at the current price. This
  only bites on a war that has already gone 10+ increments; it keeps the year on schedule.
- The high bidder's own taps are ignored (no self-outbidding). Unsold if nobody bids the reserve.
- Winner pays the final price. The engine charge, roster slot and `bulls` row are written exactly as
  `resolveAuction()` does today (the `stateById` pattern, HANDOFF 336-383, stays load-bearing).

## 2. Lots per year and the clock (90 minute class)

Lot counts stay on the engine rule `bullsForYear(year, nBidders)`: 4 lots in year 1, then
`clamp(round(0.8 x bidders), 3, 6)`. Six human teams plus the AI fill to 8 archetypes gives 6 lots in years
2-5, 28 lots in all, the same book as 9/08.

| block | minutes | notes |
|---|---|---|
| QR join, teams dealt as people arrive, roles dealt | 6 | section 6; host locks teams at the bell |
| Round 0, ranch market (team plan + locks) | 10 | one commit per team |
| Year 1: prep 6, sale 4 lots (about 4), results 2 | 12 | longer prep: first time on the plan screen |
| Years 2-5: prep 4, sale 6 lots (about 5.5), results 1.5 | 4 x 11 = 44 | |
| Debrief | 18 | lead with the pushed-past-max count, section 8 |
| total | 90 | |

A lot runs 10 s of preview (card on the projector, bidding closed) plus 12 s first window plus the war.
Measured in the sim as increments: the package in 7.5 averages 3.9 accepted bids per sold lot after the
opening bid, so a typical lot is 35-55 s and a hot one hits the 75 s hard close. Six lots fit in 5.5 min with
slack; if the sale runs long the host console has a "skip preview" toggle and the prep clock for the next
year shortens by the overrun, never the sale.

The sale is **rolling**: the next lot's preview starts 3 s after the previous one closes, with no host click.
The host can pause between lots (a "hold the ring" button) and must click to end the year, so a stuck phone
can be rescued without the room waiting on a server.

## 3. Prep phase

Steven: no suggested choices. The plan starts every year at the engine's hold state (what a team that
submits nothing gets today), and nothing on any screen says what a good value is. The sim's "hold" seat
loses (section 7.6), so there is no incentive to stall.

**Projector during prep**: all of the year's lots side by side. Per lot: name, breed, sire, consignor, the
five catalogue EPD bars, the reserve (which is the opening price, so it is public anyway), and the lot order.
Not shown: tier label and tier anchor. On 9/08 every winning bid was above anchor and the median human bid
was 6-14x anchor; the anchor was the number people multiplied. Whether the catalogue card keeps showing the
anchor is Steven's call; this spec removes it from the projector and leaves it in the Scout's prep view as
"sale average for bulls like this one", so one person on the team has it and has to say it out loud.

**The shared team plan** (section 4 has the data model). Each role owns a section of the plan and proposes
edits there; every member sees every proposal live; the round commits when everyone has locked the same
version. Sections:

- Herd (Herdsman): cull mode and focus, cow purchases, hiring, tech shelf (year 2+), tallow contract.
- Money (Banker): debt action (year 3+, distress exempt), semen program, and the **wallet**: a per-lot soft
  limit the paddle will see as an amber line. Optional. When set, it is the team's written-down max and the
  instrument for the debrief statistic in section 8.
- Scouting (Scout): choose up to 2 lots for a **vet check** (breeding soundness exam), $1,500 each, charged on
  commit. Result (sound / fails) returns to the Scout's phone after commit, 90% accurate. This is the one
  place the hidden-soundness lever (7.3) can be bought down, and choosing which two lots to check is a real
  decision about where the money is going.
- Deals (Ringman, teams of 5; else Banker): team-to-team proposals, as today.
- Paddle: nothing to propose in prep. The paddle's job in prep is to read the room's catalogue and argue.

Commit rule: `locked_count == team_size` on the current `version` commits the plan and writes the
`decisions` row exactly as `lockIn()` does today. Any edit after a lock bumps `version` and clears every
lock; the phones show who has re-locked. If the prep clock ends with a team not fully locked, the host
console offers Force Commit for that team (commits the current proposal, flagged `forced = true`, visible in
the debrief). No automatic defaults are ever filled in.

## 4. State model and realtime (Supabase)

All additive to `schema.sql`; `games, teams, ranches, bulls, bids, decisions, deals` are untouched. Same
idempotent pattern as `_deals-migration.sql`.

```
team_members   (team_id uuid, student_id uuid, seat_no int, display text,
                primary key (team_id, student_id))
                -- seat_no is arrival order inside the team; role for year y is ROLES[size][(seat_no + y) % size]

team_plan      (team_id uuid, year int, version int not null default 0,
                plan jsonb not null default '{}',      -- {herd:{...}, money:{...}, scouting:[bull_id,...], wallet:{bull_id:limit}, deals:[...]}
                proposed_by uuid, proposed_at timestamptz,
                committed boolean default false, committed_at timestamptz, forced boolean default false,
                primary key (team_id, year))

plan_locks     (team_id uuid, year int, student_id uuid, version int, locked_at timestamptz default now(),
                primary key (team_id, year, student_id))
                -- a lock counts only if plan_locks.version = team_plan.version

live_lots      (id uuid pk, game_id uuid, year int, seq int, bull_id uuid references bulls,
                status text check (status in ('queued','preview','open','sold','unsold')),
                opens_at timestamptz, close_at timestamptz, hard_close_at timestamptz,
                price numeric, increment numeric, high_team uuid, bid_count int default 0,
                version int default 0)

live_bids      (id uuid pk, lot_id uuid, team_id uuid, student_id uuid, amount numeric,
                server_ts timestamptz default now(), client_seq int, client_sent_at timestamptz,
                accepted boolean, reason text)          -- rejected taps are kept: late, over_cap, not_paddle, self, closed

credit_events  (id uuid pk, team_id uuid, year int, lot_id uuid, kind text, amount numeric, by_student uuid,
                created_at timestamptz default now())   -- kind: release (wallet line lifted) | draw (sale-day credit)

scout_results  (team_id uuid, bull_id uuid, kind text, result jsonb, cost numeric, primary key (team_id, bull_id))
```

RPCs (all `security definer`, all take the server's `now()`, none trust a client amount or a client clock):

- `server_time()` returns `now()`. Phones call it three times at join and keep the median offset.
- `propose_plan(team, year, patch jsonb, student)`: merges the patch, `version = version + 1`, deletes that
  team-year's locks, returns the row. Role check: the patch may only touch the section the caller's role owns
  this year (so the Banker cannot silently change the cull).
- `lock_plan(team, year, student, version)`: inserts the lock if `version` matches the current plan, else
  returns `stale`. If locks on this version now equal `count(team_members)`, sets `committed = true`,
  charges scouting, writes the `decisions` row (`kind = 'lock_in'`) and returns `committed`.
- `force_commit(team, year)`: host only.
- `open_year_sale(game, year)`: host. Creates `live_lots` rows from this year's `bulls` in catalogue order,
  all `queued`, then moves seq 1 to `preview` with `opens_at = now() + 10s`.
- `tick_auction(game)`: idempotent, safe from any caller. Moves `preview -> open` when `opens_at <= now()`
  (sets `close_at = opens_at + 12s`, `hard_close_at = opens_at + 75s`, `price = reserve`). Moves
  `open -> sold|unsold` when `close_at <= now()` or `hard_close_at <= now()`, writes `bulls.winner_team`
  and `price`, charges the winner's `teams.state` (cash, roster, bull record with `paid`), then promotes the
  next `queued` lot to `preview` with `opens_at = now() + 3s`. Also places **bot bids** (section 5.3). The
  host console calls it every 1 s; every phone calls it every 3 s as a fallback so a sleeping host laptop
  does not stall the ring; row locks (`select ... for update skip locked`) make the overlap harmless.
- `place_bid(lot, team, student, client_seq)`: `select live_lots for update`; rejects with a reason unless
  `status = 'open'`, `now() < close_at`, `high_team <> team`, the student holds the paddle for this team and
  year, and `capacity(team) >= price + increment`. On success: `price += increment`, recompute `increment`
  from the ladder, `high_team = team`, `bid_count++`, `close_at = least(greatest(close_at, now() + 7s),
  hard_close_at)`, `version++`, inserts the accepted `live_bids` row, returns the lot. Rejected taps are
  inserted too (research: late taps per team per lot is the latency record).
- `release_credit(team, lot, kind, amount, student)`: Banker only. `release` lifts the wallet line for this
  lot (no money moves). `draw` books a sale-day credit draw against the 5% equity line (`bidCapacity`),
  allowed from `UNLOCKS.debt` (year 3) or in distress, capped at the line, written to `credit_events` and to
  `teams.state.debt` at commit of the sale. Capacity on the paddle phone updates through realtime.

`capacity(team)` = `teams.state.cash` after prep commit, minus lots won this sale, plus accepted `draw`
events, plus the engine's 5% credit line when the year allows it. It is computed inside `place_bid`, so a
team cannot bid money it does not have, whatever its phone shows.

Realtime: one channel per game. Phones subscribe to `postgres_changes` on `live_lots` (filter `game_id`),
on `team_plan` and `plan_locks` (filter `team_id`), and on `credit_events` (filter `team_id`). The projector
subscribes to `live_lots` and `live_bids` (accepted only) for the ticker. Phones render the countdown as
`close_at - (Date.now() + offset)`, and on every `live_lots` change they resync; a phone that misses an
event is at most one tick behind and self-heals on the next.

## 5. Latency, fairness, and the bots

### 5.1 Clock
The server's `now()` is the only clock. A tap is accepted if it arrives before `close_at` by that clock;
there is no grace window, because a grace window is a second soft close that nobody can see. The 7 s soft
close is the fairness budget: Supabase realtime round trips in a classroom run 100-400 ms, bad wifi 1-2 s,
so a team on the worst link still has 3-4 s of visible clock after the last bid lands on its screen. At join
each phone reports its measured RTT; the host console shows the worst and can raise the soft close to 10 s
for the whole game before the sale starts (never during a lot).

### 5.2 Acceptance rules
1. One tap, one increment, computed by the server. A stale phone cannot bid a wrong amount.
2. Serial row lock: two taps at the same price cannot both win; the second is rejected `outbid` and the
   phone shows the new price with the button live again. No auto-rebid.
3. Only the Paddle's phone has the button. Other teammates have GO / HOLD / STOP chips that appear on the
   Paddle's screen (section 6); they never bid.
4. The team's own high bid greys the button.
5. Over-capacity taps are rejected and logged; the amber wallet line is advisory, the capacity line is not.
6. A lot that closes while a tap is in flight: the tap is rejected `closed` and the phone shows "sold to X".
   The soft close resets on every accepted bid, so this can only happen to a tap sent in the final RTT.

### 5.3 How bots bid live
The AI archetypes bid inside `tick_auction`, from the same rule they use today (`bullEstValue` on the
catalogue x lognormal read noise x `shade`, capped at `bidCapacity x bidCashCap`, roster room required),
plus three live behaviours the sim measured (section 7):
- Reaction time: a bot that is willing to pay the ask taps 1-4 s after the price moved (uniform), so it never
  wins a tie against a quick human and does not look like a machine.
- Fever, bounded: each time a bot is outbid while in the contest its max rises 3%, to a ceiling of 15% over
  its opening max (package A) or 25% (package B). Package A is recommended for the bots because humans bring
  their own fever; the bots should be the room's second bidder, not its hothead.
- Fast-clock overshoot: with p = 0.15, an outbid bot taps once past its max. One extra increment.
- Last lot of the year: a bot still empty-handed with roster room lifts its max 20%.
Bots never use the wallet line, credit draws or scouting; `teamPercentiles` keeps them out of the ranking.

## 6. Roles, phones, team sizes

Full table in `ROLES.md`. In short: the **Paddle** phone during the sale is bet-only (current price, team
funds and the amber wallet line, BID, the GO/HOLD/STOP chips from teammates, seconds left). Every other phone
shows the lot card, its own role panel, and the three chips. Roles rotate every year by seat order, so with 5
years and 3-5 seats everyone holds the paddle at least once; the rotation is also the per-member trace the
9/08 debrief said was missing ("WHO").

Teams of 3: Paddle, Banker, Herdsman+Scout. Teams of 4: Paddle, Banker, Herdsman, Scout. Teams of 5: add the
Ringman (deals, semen program, and the live "who is still in" read for the Paddle). The draw deals arrivals
into the next open seat (ECONOMY_SPEC, Steven 11/05), so a team's size is known only at lock; roles are
computed from size at that moment and never reassigned mid-game except by the host.

## 7. What the simulation says

Metric is the engine's own G5: a judged bull (bought in years 1-2) is **overpaid** when the value it
accrued over the years owned is below the price paid. All cells: n = 1,500 games, 8 ranches, 5 years,
about 41,000 lots sold and 15,000 judged per cell. Seeds 1 / 2 / 3.

### 7.1 Formats, nothing else changed

| format | overpaid | corr(spend, win) | highest-willingness won | paid / 2nd-highest | gates |
|---|---|---|---|---|---|
| sealed (engine today) | 42.8 / 43.0 / 42.5% | 0.00 | n/a | n/a | ALL PASS |
| Dutch clock | 42.9 / 42.3 / 43.4% | -0.01 | 99.3% | n/a | ALL PASS |
| English, disciplined | 22.6 / 21.5 / 22.3% | 0.03 | 98.0% | 1.011 | **G5 FAIL** |
| English + drop-out learning (0.5) | 16.1 / 16.7% | 0.05 | 97.6% | | G5 FAIL |

The open format halves the curse, as the theory says: the winner pays the second-highest willingness plus
one step, and the bidder who overestimated most no longer pays their own estimate. If bidders also shade
toward the prices at which rivals quit, it falls to 16%. The increment ladder does nothing (2% / 5% / 10%
grids: 22.5 / 22.6 / 22.6%).

### 7.2 Single levers on the English format (seed 1; seeds 2-3 within 1.2 points)

| lever | overpaid | note |
|---|---|---|
| hidden genetics, common shift sd 0.5 across the five traits, revealed after purchase | 25.4% | sealed with the same shift: 44.5%. Weak: `bullYearValue` caps traits at 7.5 and floors at the herd's own, so a hidden shift on a good or poor bull moves little production value. corr(overpay, hidden shift) = -0.14 |
| hidden genetics sd 1.0 | 28.3% | corr(overpay, true quality) falls to -0.34: the catalogue stops meaning much. Not recommended |
| fast clock: outbid bidder taps once past max, p = 0.25 | 24.1% | 5.3% of winners pushed past opening max. One increment is not a curse |
| last lot of the year: +25% max for empty-handed bidders | 25.9% | last-lot overpay 27% vs 25% other lots |
| fever, +2% per outbid, ceiling 10% | 29.3% | 19.7% of winners pushed past their opening max |
| fever, +3% per outbid, ceiling 15% | 33.7% | 28.4% pushed, G5 PASS |
| fever, +3% per outbid, ceiling 25% | 40.3% | 40.8% pushed, paid/2nd-highest 1.25, ALL PASS |
| fever, +5% per outbid, ceiling 30% | 45.8% | 47.5% pushed |
| fever, +5% per outbid, no ceiling | 80.6% (n=100) | never ends; this is why the ceiling exists |
| hidden soundness: 10% of lots fail after one season (vet check in prep can find it) | 30.1% | by tier 27-34%; corr(overpay, quality) 0.00, so it is pure common-value risk |
| hidden soundness 15% | 34.4% | |

Fever (bounded escalation while in a contest) is the only single lever that reaches the gate band on its
own, and its signature is directly observable in the live data: the share of winners who went past the max
they wrote down. Hidden soundness is the honest common-value component (it cannot be read off the catalogue
and averaging cannot wash it out), and it comes with a mechanic (the vet check) rather than a number.

### 7.3 Packages

| package | contents | overpaid (s1/s2/s3) | pushed past own max | G6 affordable-loss | gates |
|---|---|---|---|---|---|
| **A** | fever 3%/15% ceiling, soundness 10%, last-lot +20%, fast p .15 | **43.2 / 42.8 / 42.0%** | 32.0% | 29.6% | ALL PASS x3 |
| B | as A, ceiling 25% | 49.8 / 50.4 / 49.6% | 44.3% | 29.8% | ALL PASS x3 |
| C | fever 5%/30%, soundness 10%, last-lot +25%, fast .15 | 53.1 / 53.0% | 50.3% | 28.8% | ALL PASS |
| B with drop-out learning 0.5 | | 42.3 / 42.7 / 43.0% | 31.5% | 30.1% | ALL PASS x3 |
| A, fever only for the hot archetypes | | 43.4 / 42.9 / 42.3% | 22.4% | 37.4% | ALL PASS x3 |
| B, fever only for the hot archetypes | | 50.0 / 50.1 / 50.4% | 31.1% | **40.3%** | **G6 FAIL x3** |

Package A reproduces today's 42-43% to the point, with every gate passing on three seeds, spend-win
correlation 0.00-0.01, and the highest-willingness bidder still winning 95.5% of lots (the sale allocates;
the curse is in the price, not the allocation). Package B is what you get if the room learns nothing from
drop-outs; if it does learn, B decays to exactly the baseline (42.3-43.0%). Giving fever only to the hot
archetypes (naive_roi, rapid_expansion, elite_genetics, seedstock) breaks G6 at the 25% ceiling: the
hotheads take bulls from the disciplined true-best buyer 40% of the time they could have paid, one point over
the band. Bots should all run the same bounded fever (A), and the humans bring the rest.

### 7.4 Overpay and value
Across every English cell, corr(log paid/realized, true quality) is between -0.03 and +0.01: the curse is
flat across quality tiers (package A by tier: elite 39%, premium 44%, mid 44%, commercial 43%), as it should
be for a common-value error, and it does not become a tax on buying good bulls. By buyer under package A:
naive_roi 66%, elite_genetics 54%, rapid_expansion 51%, seedstock 49%, family_survival 46%, conservative
36%, cost_leader 19%. Compare sealed today: naive 74%, elite 51%, seedstock 50%, cost_leader 15%. Same
ordering, so the debrief's "who overpays" story survives.

### 7.5 Recommended package (what to build)
- English ascending, ladder in section 1, 7 s soft close, 12 s first window, 75 s hard close, no proxy bids.
- Bots: fever 3% per outbid to a 15% ceiling, overshoot p .15, last-lot +20%, reaction 1-4 s (package A).
- Hidden soundness on 10% of lots: the failed bull breeds one season, then is gone (same removal path as
  `BULL_DEATH`, which already exists), with the $1,500 vet check in prep as the counter. This is a
  `model-sim.js` change (a `fail` flag on `makeBull` and a removal line in `productionYear`), and must be
  re-gated after it lands; the sim's version of it passes on three seeds.
- Last lot of the year announced as such on the projector ("last bull of the year") with the number of teams
  still holding roster room shown. The bots' +20% models the scarcity response; the humans' is what we want
  to see.
- Hidden from phones: how many bidders are still in. Shown on the projector: the high bidder's team name.
  Drop-out learning is the lever that works against the lesson (16%), and bidder count is its input.

### 7.6 The family_survival passive fix and the gates under the new format
Full `node model-sim.js` gates under package A: ALL PASS on seeds 1, 2 and 3 (G1 shares all inside 7-30%,
naive 9-12%, passive 0.0-0.1%, G4 three flips, G5 42-43% / 0.00-0.01, G6 66-67% / 29-30%). The 11/05 vector
fix (`lowDebt .20 -> .10`, `herdGrowth .15 -> .25`) was re-tested with the family_survival seat on a
default board bidding anchor x1.0 capped at 20% of cash, and on hold (never bids), against seven AI seats
bidding live under package A and B (`sim_passive.log`):

| cell | active (AI policy) | default board | hold |
|---|---|---|---|
| package A, seed 1 | 17.8% | 6.1% | 4.2% |
| package B, seeds 1 / 2 / 3 | 17.8 / 17.5 / 19.8% | 4.9 / 4.7 / 5.1% | 3.4 / 2.9 / 3.4% |
| sealed, 11/05 fix note, seeds 1-3 | 17.7 / 17.9 / 19.3% | 6.4-6.9% | 4.1-4.4% |

Coasting still costs the seat about two thirds of its share and puts it under the G1 floor; in the passive
cells the only gate that trips is G1, and only because the coasting seat itself drops under 7%. The vector
fix survives the format change unchanged. G5 in the passive cells stays at 43% (A) and 49-50% (B).

## 8. The debrief this format produces
1. "N of your M wins went past the max you wrote down." Computed from `team_plan.plan.wallet` vs
   `live_lots.price`; the sim says 30-45% of winners if the room behaves like the package.
2. "Every bull you won, somebody else quit one step below you." Paid / second-highest willingness is 1.18 in
   package A; the open ring shows this live, the sealed bid never could.
3. The vet check: who paid $1,500 twice a year and who bought the bull that failed.
4. Rejected taps per team (late, over cap): the latency record, and a fairness answer if anyone asks.
5. Last lot of the year: the room's prices on lot 6 vs lots 1-5, per year.

## 9. Open questions for Steven
- Show the tier anchor anywhere? This spec hides it from the projector and gives it to the Scout only.
- Soft close 7 s vs 10 s: 7 is measured as enough on a 1-2 s link; 10 is safer and adds about a minute a
  year.
- Hidden soundness is a change to the economic model, not just the UI. Yes or no before any build.
- The hold-the-ring pause: host only, or can a Banker call a 10 s timeout once per year (real sales do)?
