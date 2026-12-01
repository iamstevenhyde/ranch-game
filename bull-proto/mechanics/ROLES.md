# Bull Market live auction: roles and phones

Companion to `LIVE_AUCTION_SPEC.md` (sections 3, 4, 6). Design only, 2026-11-05, revised the same evening after
Steven's read of the prototype ("Scout and Paddle feel like the same job"; the alliance game was missing).

Teams are dealt at random as people arrive (ECONOMY_SPEC, Steven 11/05: "teams as we go"), so a team is
3, 4 or 5 people and its size is only known when the host locks teams. Every student is on their own phone.
Roles are a function of team size and year, computed from `team_members.seat_no` (arrival order inside the
team): `role(year) = ROLES[size][(seat_no + year) % size]`, with year 0 the ranch market. The paddle rotates
every year, so over five years every member bids at least once. The rotation is also the per-member trace the
9/08 debrief said the logs could not give ("WHO").

## The four roles (team of 4)

| role | prep phase (owns this section of the team plan) | during the live sale (phone shows) |
|---|---|---|
| **Buyer** | studies the lots (the Study toggle marks the lots the team is going for; the Banker's spending lines hang off it), orders up to two $1,500 vet checks, reads the feeder outlook and the drought map | **bet-only screen**: current price, seconds left, team cash with the "after the next bid" line, the +$500 / +$1k / +$2.5k step and one BID button, and a dot per teammate showing their latest GO / HOLD / STOP. Nothing else. The lot itself is on the projector. |
| **Herdsman** | herd size (destock, hold, grow) and what the cull is for, named by the outcome: more calves, cows that last, better calves, easier handling. Cow purchases, hiring and the tallow contract when they unlock. | price and cash, plus the three chips: GO, HOLD, STOP. |
| **Banker** | loan line, hires, the tech shelf, and a spending line per studied lot (the Paddle can go over it; everyone sees it) | price and cash, the chips, and (later) Release and Draw. |
| **Dealmaker** | alliances: the deal inbox (accept or decline what other outfits sent), proposing deals (pick an outfit, a deal type, the terms), and talking to the other tables. The four deal types are the live game's: sell a bull, share a straw, co-fund tech (same region), embryo share. | the standings strip (every outfit's cash and bulls bought, public information in a real ring), the high bidder's name on each lot, and the chips. |

The chips are the chaos. Each non-paddle phone has three big buttons, GO, HOLD, STOP; the latest tap from each
teammate shows as a dot on the Paddle's screen, nothing more. A Paddle with two GOs and a STOP has a decision to
make in four seconds, which is the point. Chips are logged (`decisions`, kind `chip`) with the lot and the price at
the moment of the tap, which is the research record of who was telling whom to stop. The chips are ink on ink
in the prototype, not green, amber and red, because the house kit keeps green and red for money; whether the
chips earn an exception is an open question in `DESIGN.md`.

## Team sizes

| size | roles by (seat_no + y) % size | notes |
|---|---|---|
| 3 | 0 Buyer, 1 Herdsman, 2 **Partner** | Partner = Banker + Dealmaker: money and deals on one phone. Its prep screen stacks both sections; its sale screen is the Dealmaker's. |
| 4 | 0 Buyer, 1 Herdsman, 2 Banker, 3 Dealmaker | the base case (25 students into fours, six teams). |
| 5 | 0 **Paddle**, 1 **Scout**, 2 Herdsman, 3 Banker, 4 Dealmaker | the Buyer splits. Scout keeps the prep work (study, vet checks, market read) and at the sale gets a whisper line to the Paddle plus the chips. Paddle has nothing to propose in prep (studies the catalogue on the projector, argues, locks) and holds the bet-only screen. |

If a member drops out mid-game (phone dies, leaves), the host console reassigns that seat's role to another
member for the rest of the year; the rotation continues from the recorded seat numbers, so a team of 4 that
loses someone plays as a team of 3 from the next year. A late arrival after lock is seated by the host into
the shortest team and takes the next free seat number.

## The shared team plan (no suggested choices)

- The plan for the year starts at the engine's hold state: nothing chosen, no bids, no defaults filled in,
  no hint of value anywhere on any screen. The sim's hold seat loses (`LIVE_AUCTION_SPEC.md` 7.6).
- Any member edits the section their role owns. The edit is a **proposal**: it appears on every teammate's
  phone at once, with who proposed it and when.
- Everyone taps **Lock**. A lock is for the plan's current `version`. A member cannot lock while a section they
  own is still unset (the button is disabled, with the reason in the plan card).
- Any new edit bumps `version` and clears every lock; the phones show who has re-locked.
- Deals follow the same rule: an accepted inbox deal or a new offer is an edit to the plan's deals section.
  It resets the locks, and the offer only leaves the team (or the acceptance only reaches the other outfit)
  when the whole team has locked. The projector never shows a deal before it is committed by both sides.
- The round **commits** when the number of valid locks equals the team size. Commit charges scouting, sends the
  deals, writes the `decisions` row, and returns the vet-check results to the Buyer or Scout.
- Prep clock at zero with locks missing: the host console offers Force Commit for that team, flagged
  `forced` and shown in the debrief. Nothing is ever auto-filled.

State lives in `team_plan` (one row per team-year, `version`, `plan jsonb`, `committed`) and `plan_locks`
(one row per member per team-year, with the `version` it locked); RPCs `propose_plan`, `lock_plan`,
`force_commit`; realtime on both tables filtered by `team_id` (spec section 4). Deals keep the live game's
`deals` table and `executeDeal` settlement; the only change is that team commit writes `proposed`, while the
Dealmaker's tap only edits the plan.

## Round 0, the ranch market

Same plan-and-lock loop with one section: the listing to buy. Roles for year 0 are dealt but only the
Banker's section exists (the listing choice), so everyone's screen is the map and listings and the lock
button. The Buyer's panel shows the regional tech fit and drought exposure of each county, which is the
information the archetype card needs read aloud.
