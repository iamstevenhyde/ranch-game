# The house kit (MBA 546 games)

One look for every classroom game: same palette, type, spacing and controls, while the layout, rhythm and mechanics change per game. Lives at `Classes/MBA/game/_house/`. Plain CSS and a small ES5 helper; no build step, no framework.

Open `kit.html` to see every component in both themes and the five shared screens mocked up with a made-up game (Night Market, world color plum).

## Adopt it in a game

Add to `<head>`, before the game's own stylesheet:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Atkinson+Hyperlegible:wght@400;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../_house/house.css">
<script src="../_house/house.js"></script>   <!-- optional -->
<style>:root { --world: #25666f; }</style>     <!-- the game's one color -->
```

For the GitHub Pages games, copy `house.css` and `house.js` into the deployed folder (or a `_house/` sibling) rather than linking across repos.

Theme: the kit follows the device unless you set `data-theme="dark"` or `"light"` on `<html>`. Projector and phone play screens default to Night per the 11/05 plan, so set `<html data-theme="dark">` on `play.html` and `projector.html`. `data-theme` also works on any container to scope a theme (that is how `kit.html` shows both side by side). Add `class="projector"` to `<html>` on the projector page; it scales the base font to 26px and unsticks the header and action row.

## The skeleton

Every play screen is one `.screen` with four rows:

```html
<div class="screen">
  <header class="top">
    <a class="mark"><i>N</i><b>Night Market</b></a>
    <div class="round">Round <b>3</b> of 6</div>
    <div class="wallet"><span class="k">Wallet</span><span class="v">$1,240</span><span class="d up">+$120</span></div>
  </header>
  <main class="play"> ... the game's picture first: map, cards, dials ... </main>
  <div class="status"><div class="stat"><span class="v">$860</span><span class="k">cash</span></div> ... 2 or 3 stats ... </div>
  <div class="actions"><button class="btn">Pass</button><button class="btn act">Buy the stall</button></div>
</div>
```

`.screen.narrow` caps the width at 30rem for phone-shaped flows (Join, Draw, Result). `.play.split` gives a two-column play area with a sticky chat on wide screens.

## Components (class names)

| Part | Class | Notes |
|---|---|---|
| Card | `.card`, `.card.pick`, `.card.pick.sel`, `.card.quiet` | `.art` for an image on top |
| Dial | `.dial` with `.face`, `.read`, `.lab`; `--v` 0..1; `.sm` `.lg` `.up` `.down` | `House.dial(el, v, {value, sub, label, tone})` |
| Meter | `.meter > i`; `--v` 0..1; `.up` `.down` `.thin` `.thick`; `data-mark` + `--mark` | `House.meter(el, v, mark)`; `.meter-row` for label, bar, value |
| Ticker | `.ticker` with `.name`, `svg.spark`, `.px`, `.ch` | `House.spark(svg, values)` |
| Timer | `.timer`, `.timer.ring` (set `--v`), `.timer.big`, `.low` pulses | `House.timer(el, seconds, {low, onDone})` |
| Chat | `.chat > header, .msgs > .msg(.me/.sys), form` | `--chat-h` sets the height |
| Deal slip | `.slip` with `h4`, `.ln`, `.ln.total`, `.sig`, `.stamp`; `.offered` `.signed` `.void` | mono, dashed border, receipt feel |
| Team draw | `.draw > .seat` with `--i` stagger, `.face`, `.seat.me`; `.draw-title`, `.draw-pot` | seats flip in |
| Round result | `.result > .ring (.k .n .pct) + p.why`; `.sm` `.lg` | `House.result(el, {round, delta, pct, why})`; the one recurring end-of-round mark |
| Stake slider | `.stake` with `.readout`, `input[type=range]`, `.scale`, optional `.meter[data-mark]` | the minimum stake is the mark |
| Toast | `.toast(.show)(.up/.down)` | `House.toast(text, kind, ms)` |
| Buttons | `.btn`, `.btn.act` (rust), `.btn.quiet`, `.btn.sel`, `.btn.block`, `.btn.lg` | 48px minimum |
| Inputs | `input`, `input.code` (join code), `select`, `textarea`, `.switch` | |
| Money | `.money`, `.money.up`, `.money.down`, `.num`, `.k` (label) | `House.money(n, {compact, sign, cents})` |
| Tables | `table` (plain), `table.dense` (Debrief only), `td.n` right-aligned | wrap in `.table-wrap` on phones |
| Sheet | `.sheet > .card` | bottom sheet on phones, centered dialog on laptops |

Tokens you can lean on in a game's own CSS: `--bg --card --card2 --ink --mute --line --line2 --rust --rust-ink --on-rust --up --down --world`, the type scale `--t-1 .. --t6`, spacing `--s1 .. --s7`, radii `--r1 --r2`, and `--touch`.

## Rules

1. **Rust is the one action.** `.btn.act` is the only rust element on a screen, and there is one per screen at most. Nothing else is rust: no rust headings, borders, badges or warnings. If chat *is* the game, the send button may be the act.
2. **Green and red mean money, nothing else.** `--up` and `--down` appear only on a money change (wallet delta, result mark, meter of cash, ticker change). Not on status, not on warnings, not on team colors.
3. **The world color is identity, not UI.** `--world` shows in the mark and the title art (`.title-art`) and nowhere else. Powder is teal, The System gold, Night Market plum; the controls stay the same in every game.
4. **No decoration on controls.** Buttons, inputs and sliders carry no gradients, shadows, icons or emoji. The thumb is ink, the track is a hairline.
5. **Dense tables only on the Debrief.** `table.dense` (Tufte: hairlines, right-aligned mono numbers, no fills) belongs on the one dense screen. Play screens show two or three numbers in the status strip and no tables.
6. **Image or dial before text.** The play area opens on the situation as a picture (map, cards, dial, meter, sparkline), then the status strip, then the action row. Read first, decide second (Steven, 11/02).
7. **Vary structure, not color.** A new game changes the play area, the rhythm and the mechanics. It does not change the palette, type, spacing or buttons.
8. **Projector and phones default to Night.** Set `data-theme="dark"` on play and projector pages. Host and admin pages may follow the device.
9. Load `house.css` first and keep the game's own stylesheet to what the kit does not cover. If a game needs a new shared part, add it here and show it in `kit.html` rather than styling it twice.

## Checking a game

Run `HydeVault/references/design/checklists/audit-game.md` items 23 to 28 (the family questions) against the game with `kit.html` open beside it. The quick test: cover the mark and the title. Can you still tell it is one of ours?
