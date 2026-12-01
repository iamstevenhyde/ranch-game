# Bull Market redesign: prototype notes

Prototype only. Fake data in `data.js`, no Supabase, the live game in `../supabase/` is untouched. Open `index.html`
to see every screen as a phone frame (390×844) plus the projector at half size. Each frame is a live page.
Built 2026-11-05 from Steven's nine points, then revised three times the same evening on his reads.

## Files

| file | what |
|---|---|
| `index.html` | launcher: every screen as a phone frame, the projector at half size |
| `play.html` | every phone screen. `?s=join\|lobby\|call\|prepare\|trial\|reward\|return\|ended`, `?n=3\|4\|5` team size, `?role=buyer\|herdsman\|banker\|dealmaker\|partner\|scout\|paddle`, `?bid=win\|out`, `?locks=all\|others`, `?still=1` (stops the faked teammates) |
| `projector.html` | `?view=lineup` all the year's bulls on one screen; `?view=ring` the live lot |
| `proto.css` | on top of `../_house/house.css`; only what the kit does not cover |
| `icons.js` | the icon set, one SVG sprite, `currentColor` only |
| `geomap.js` | the real western map (`../supabase/county-geo.js`) as a selector |
| `auction.js` | the fake live sale: a clock per lot, rival bots, last-12-seconds extension |
| `data.js` | the fake ranch, world, lots, team, proposal, deals, gloss lines |
| `mechanics/ROLES.md` | the role set, team sizes, the plan-and-lock rule |
| `_verify.py` | Playwright check (Chrome, 390×844 and 1920×1080) that wrote `shots/` |

## Decisions

1. **Hero's journey as the frame.** Every year is Call → Prepare → Trial → Reward → Return. A path strip under
   the header shows all five words with the current stage filled, so a student always knows where they are.
   Year 0 (buying the ranch) is the first Call.
2. **Symbols with their word until the word is learnt.** Every icon carries a label the first time it appears
   (scorecard chips, the team strip, the world dials, the result deltas). Icon-only is allowed only after that
   (the lot rows, the lineup pills). Steven read the first scorecard as "a person, a star and N.K. flags".
3. **Tap-to-explain.** An `i` dot opens a one-line sheet for $Beef, feeder index, exposure, cull, vet check,
   spending line, deals, chips, equity, land cap, drought, guide, tier, objective, and each cull outcome.
   No paragraphs on any play screen.
4. **The real map as the selector.** Same projection as `team.html`. Counties with ranches get a dot with the
   count inside; a tap fills the county (a world-color tint, the one place the world color is used outside the
   mark) and swaps the ranch cards under it. Only the selected county is labelled, so nothing collides. The map
   leaves the screen once a ranch is bought; the county name lives in the plan header after that.
5. **One shared team plan, nothing pre-filled.** The plan starts empty. A phone edits only its role's sections;
   the edit shows on every phone with who made it and when. Each member locks; the round commits only when all
   have locked; any edit after a lock resets every lock. Lock is disabled while a section you own is unset, so a
   team cannot commit a blank. Deals follow the same rule: accepting or offering edits the plan and resets locks.
6. **Bet-only phone at the sale.** Price, who has it, the clock, "you're winning / outbid", team cash with the
   after-the-next-bid line, the step and one BID button. The lot lives on the projector. Non-paddle phones see
   the price and cash and tap GO / HOLD / STOP; the paddle sees one dot per teammate with their latest chip.
7. **Roles for 3, 4 and 5 phones** (Steven's set): Buyer, Herdsman, Banker, Dealmaker. Three phones merge
   Banker and Dealmaker into Partner. Five split the Buyer into Scout and Paddle. The pills at the top of the
   Lobby, Prepare and Trial frames switch size and phone. The Dealmaker owns the alliance game: an inbox
   (accept or decline), propose a deal (outfit, type, terms by slider), and offers out.
8. **Cull named by the outcome.** More calves, cows that last, better calves, easier handling; each with its
   own explain line. "Cull for feet" was unreadable.
9. **Projector shows the bulls.** At the start of the year, all six lots on one screen, photo first, so teams
   compare. During the sale, the current lot with a big photo, the high bid, the clock, the bid feed, and the
   teams' cash and bulls along the bottom. Photos are the live game's stock set (`../supabase/assets/bulls/`),
   mapped by lot index as `team.html` does.
10. **House rules kept.** One rust action per screen. Green and red only on money. Dials, meters, rings and
    the result mark are the kit's. Night theme on phones and projector.

## Icon audit (would a first-time MBA student name it at 20px?)

| icon | meaning | word shown? | risk |
|---|---|---|---|
| cow | herd (count) | yes, strip and cards | low: the live game's glyph, Steven likes it |
| hand | crew (count) | yes | low: same source |
| bull | bulls (count), lot | yes, strip; lot pills say "lot" | low-medium: horns read, but close to cow at 16px; always has a number |
| cash | cash, equity | yes | medium: a banknote at 16px once read as a flag; now always labelled and never used twice on one card |
| coin | cost efficiency (scorecard) | yes | medium: coin stack is generic; label carries it |
| bank | loans, market | yes | medium: a bank building for "market" is a stretch; label carries it |
| land | land cap (fence) | yes | medium: fence reads as a grid; label carries it |
| dna | genetics (scorecard, cull, tech) | yes | low |
| tag | brand premium (scorecard) | yes | low |
| beef | $Beef index (rosette) | yes, "$Beef" or "$B" beside every number | medium: a rosette says "prize" not "index"; the number does the work |
| rep | reputation (star) | yes | low |
| feeder | feeder index (trend line) | yes | low |
| drought / water | drought level | yes | low |
| tech | technology (bolt) | yes | medium: bolt reads as power; label carries it |
| cull | cull (crossed) | sheet only | not shown on screens; reserved |
| debt | loan | not used on screens | reserved |
| paddle | the paddle, the bid, the Buyer | yes | medium: a lollipop until the word "paddle" appears beside it, which it does |
| gavel | Trial stage | yes, "Trial" | low |
| eye | study, Scout, standings | yes | low |
| vet | vet check (plus) | yes in the lead line; icon-only on the row toggles after that | medium: a plus reads as "add"; the lead line defines it one line above |
| handshake | Dealmaker, deals | yes | low |
| bell / list / trophy / loop | the five stages | yes | low |
| pin | county, map hint | yes | low |
| clock | seconds left (projector) | yes, "sec" | low |
| info | the explain dot | the letter i | low |
| lock / check / x | lock, done, decline | yes or paired with a check | low |
| team | other outfits, team plan | yes | low |
| up / down / hold | grow, destock, hold | yes | low |
| semen | a straw (deal type) | yes | medium: a straw at 16px is a line; label carries it |
| shield | durability (reserved for other objectives) | not used yet | reserved |

Rule applied: nothing is icon-only on its first appearance in a screen. The two exceptions (study and vet toggles
on the lot rows) are defined by a lead line directly above the list.

## Screens and fit (390×844, final run, no console errors, no horizontal overflow)

| screen | scroll height | note |
|---|---|---|
| join, lobby ×3 | 844 (lobby-5 861) | fits |
| call (both counties) | 922 | scorecard, map and the first ranch card above the fold; Buy is sticky |
| prepare: Herdsman | 923 | |
| prepare: Buyer | 1219 | six lot rows with photos |
| prepare: Banker | 1269 | loan, hire, tech, two spending lines |
| prepare: Dealmaker | 1211 | inbox of two, propose form, plan |
| prepare: Scout (5) | 1133 | |
| prepare: Partner (3) | 1863 | Banker and Dealmaker stacked; the price of a 3-person team |
| trial: Buyer, Herdsman, Scout | 844 | fits; bet-only |
| trial: Dealmaker | 925 | standings strip under the chips |
| reward, return, ended | 844 | fit |
| projector lineup, ring | 1080 | fit at 1920×1080 |

Interactions checked by script: tapping Weld shows its two ranches and fills the county; the info dot opens a
sheet; a bid moves the high bid and flips the state to winning; with three teammates locked, one change resets
all locks to zero and the plan line reads "you · now"; the lock button is disabled until the role's section is
set; accepting one inbox deal, declining the other and adding an offer resets locks and enables Lock; the STOP
chip registers. Shots are in `shots/`.

## Resolved 2026-11-23 (Steven: colour the chips, defaults on the rest)

1. Chips are coloured: GO green (`--up`), HOLD amber (`--hold`), STOP red (`--down`), word kept on each. Paddle dots match.
2. Herdsman and Banker get price, cash and chips only. No change.
3. Lock stays disabled until your sections are set. No change.
4. Countdown ring stays on the phone. No change.
5. A bid over the Banker's line needs a second tap; the button turns red and names the line.
6. Year 0 uses the team lock loop: every phone locks the pick, changing county or ranch resets all locks.
7. The Dealmaker/Partner inbox collapses to one line once every offer is answered.
8. Photos: the set is now 28 (`art/bulls/`), so 30 lots over five years repeat at most twice. Closed.
9. World-colour tint on the selected county stays as the one exception.

Backups of the pre-change files: `*.bak.20261123`. `_verify.py` run clean after the change (no console errors, no overflow).

## Open questions for Steven (as of 11/05, now resolved above)

1. **Chip colours.** GO / HOLD / STOP are ink in the prototype because the kit keeps green and red for money.
   Do the chips earn an exception, or is ink plus the word enough in the heat of a lot?
2. **What non-paddle phones see at the sale.** He said bet-only, then gave the Dealmaker a standings strip and
   the Scout a whisper line. The prototype gives every non-paddle phone price, cash and chips, and only those two
   roles an extra. Confirm the Herdsman and Banker get nothing more.
3. **Lock while unset.** The prototype disables Lock until your sections are set (the Dealmaker must answer the
   inbox). Alternative: allow a lock on "no change", with the plan card saying so.
4. **The clock on the phone.** The countdown ring is on the bet-only phone as well as the projector. "Nothing
   else" could mean drop it; the Paddle would then bid on the projector's clock alone.
5. **Spending line vs cap.** The Banker's line is advisory (the Paddle can go over, everyone sees it). Should
   going over need a second tap?
6. **Round 0 roles.** The Call screen shows one phone picking the ranch. Should year 0 use the same lock loop
   with the whole team, as ROLES.md says?
7. **Partner at 3 phones is long** (1863px). Collapse the Dealmaker inbox when it is empty, or split prep into
   two tabs on that phone?
8. **Photos.** The stock set has ten images for six lots a year; across five years lots repeat a photo.
9. **World-color tint on the selected county** breaks the kit's "world color only in the mark" rule. Keep as the
   one exception, or use ink?
