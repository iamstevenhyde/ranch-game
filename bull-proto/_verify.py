# Playwright check for the Bull Market prototype. Run: python -I -X utf8 _verify.py
# 390x844 phone for every screen + 1920x1080 projector. Reports scroll height, horizontal
# overflow (which element), console errors; saves shots to shots/.
import sys, json, pathlib
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
SHOTS = HERE / 'shots'; SHOTS.mkdir(exist_ok=True)
for old in SHOTS.glob('*.png'): old.unlink()
BASE = HERE.as_uri() + '/'
SCREENS = [
    ('join', 'play.html?s=join'),
    ('lobby-4', 'play.html?s=lobby&n=4&role=buyer'),
    ('lobby-3', 'play.html?s=lobby&n=3&role=partner'),
    ('lobby-5', 'play.html?s=lobby&n=5&role=scout'),
    ('call-beaverhead', 'play.html?s=call'),
    ('call-elko', 'play.html?s=call&county=elko'),
    ('prepare-buyer', 'play.html?s=prepare&n=4&role=buyer'),
    ('prepare-herdsman', 'play.html?s=prepare&n=4&role=herdsman'),
    ('prepare-banker', 'play.html?s=prepare&n=4&role=banker'),
    ('prepare-dealmaker', 'play.html?s=prepare&n=4&role=dealmaker'),
    ('prepare-locks-others', 'play.html?s=prepare&n=4&role=herdsman&locks=others'),
    ('prepare-locks-all', 'play.html?s=prepare&n=4&role=herdsman&locks=all'),
    ('prepare-partner-3', 'play.html?s=prepare&n=3&role=partner'),
    ('prepare-scout-5', 'play.html?s=prepare&n=5&role=scout'),
    ('trial-buyer-out', 'play.html?s=trial&n=4&role=buyer&bid=out&still=1'),
    ('trial-buyer-win', 'play.html?s=trial&n=4&role=buyer&bid=win&still=1'),
    ('trial-herdsman', 'play.html?s=trial&n=4&role=herdsman&bid=out'),
    ('trial-dealmaker', 'play.html?s=trial&n=4&role=dealmaker&bid=out'),
    ('trial-scout-5', 'play.html?s=trial&n=5&role=scout&bid=out'),
    ('reward', 'play.html?s=reward'),
    ('return', 'play.html?s=return'),
    ('ended', 'play.html?s=ended'),
]
MEASURE = '''() => {
  const cw = document.documentElement.clientWidth;
  const bad = [...document.querySelectorAll("body *")].filter(e => {
    if (e.closest(".ranches, .switcher, .toast, .sheet")) return false;
    const r = e.getBoundingClientRect(); return r.width > 0 && r.right > cw + 0.5; }).map(e => e.tagName + "." + String(e.className).slice(0, 30)).slice(0, 5);
  return {sh: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, cw, bad};
}'''
rows = []
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    for name, url in SCREENS:
        pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + url); pg.wait_for_timeout(900)
        m = pg.evaluate(MEASURE)
        pg.screenshot(path=str(SHOTS / f'{name}-390.png'), full_page=True)
        rows.append({'screen': name, 'scrollH': m['sh'], 'fits': m['sh'] <= 844, 'hOverflow': m['sw'] > m['cw'], 'wideEls': m['bad'], 'errors': errs})
        pg.close()
    # interaction smoke: county tap, info sheet, bid, plan change resets locks, lock
    pg = ctx.new_page(); errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + 'play.html?s=call'); pg.wait_for_timeout(500)
    pg.click('.map .dot[data-c="weld"]'); pg.wait_for_timeout(200)
    weld = pg.evaluate('document.querySelectorAll(".ranches .card").length')
    selfill = pg.evaluate('getComputedStyle(document.querySelector(".map .co.sel")).fill')
    pg.screenshot(path=str(SHOTS / 'call-weld-tapped-390.png'))
    pg.click('.info'); pg.wait_for_timeout(200); sheet = pg.evaluate('!!document.querySelector(".sheet")')
    pg.screenshot(path=str(SHOTS / 'call-info-sheet-390.png'))
    pg.click('.sheet .btn'); pg.wait_for_timeout(100)
    pg.goto(BASE + 'play.html?s=trial&n=4&role=buyer&bid=out&still=1'); pg.wait_for_timeout(400)
    before = pg.evaluate('document.querySelector(".bet .high").textContent'); pg.click('#bid'); pg.wait_for_timeout(200)
    after = pg.evaluate('document.querySelector(".bet .high").textContent'); win = pg.evaluate('!!document.querySelector(".state.win")')
    pg.goto(BASE + 'play.html?s=prepare&n=4&role=herdsman&locks=others&still=1'); pg.wait_for_timeout(400)
    locked_before = pg.evaluate('document.querySelectorAll(".locks .lk.on").length')
    pg.click('.seg[data-seg="size"] button[data-v="grow"]'); pg.wait_for_timeout(150)
    locked_after = pg.evaluate('document.querySelectorAll(".locks .lk.on").length')
    byme = pg.evaluate('document.querySelector(".plan .ln.me small").textContent')
    lock_disabled = pg.evaluate('document.querySelector("#lock").disabled')
    pg.click('.optrows[data-chips="cull"] button[data-v="feet"]'); pg.wait_for_timeout(150)
    pg.click('#lock'); pg.wait_for_timeout(200); lock_txt = pg.evaluate('document.querySelector(".actions .btn").textContent.trim()')
    pg.screenshot(path=str(SHOTS / 'prepare-after-change-390.png'))
    pg.goto(BASE + 'play.html?s=prepare&n=4&role=dealmaker&locks=others&still=1'); pg.wait_for_timeout(400)
    pg.click('[data-acc="d1"]'); pg.wait_for_timeout(150); pg.click('[data-dec="d2"]'); pg.wait_for_timeout(150)
    pg.click('.chips[data-chips="dealto"] button[data-v="Lazy J"]'); pg.wait_for_timeout(100)
    pg.click('.seg[data-seg="dealtype"] button[data-v="complementor"]'); pg.wait_for_timeout(100)
    pg.click('#addoffer'); pg.wait_for_timeout(200)
    deal_state = pg.evaluate('({offers: document.querySelectorAll(".deals .deal").length, locks: document.querySelectorAll(".locks .lk.on").length, lockEnabled: !document.querySelector("#lock").disabled, line: document.querySelector(".plan .ln.me span").textContent})')
    pg.screenshot(path=str(SHOTS / 'prepare-dealmaker-after-offer-390.png'), full_page=True)
    pg.goto(BASE + 'play.html?s=trial&n=4&role=herdsman&bid=out&still=1'); pg.wait_for_timeout(300)
    pg.click('[data-chip="stop"]'); pg.wait_for_timeout(150); chip = pg.evaluate('document.querySelector("[data-chip].sel").textContent.trim()')
    rows.append({'screen': 'interactions', 'weldRanches': weld, 'selectedCountyFill': selfill, 'sheetOpened': sheet, 'bid': [before, after, win],
                 'locksBeforeChange': locked_before, 'locksAfterChange': locked_after, 'changedBy': byme, 'lockDisabledUntilSet': lock_disabled, 'lockButton': lock_txt, 'deals': deal_state, 'chip': chip, 'errors': errs})
    pg.close(); ctx.close()
    # projector: lineup and ring
    ctx = b.new_context(viewport={'width': 1920, 'height': 1080})
    for name, url in [('projector-lineup', 'projector.html?view=lineup'), ('projector-ring', 'projector.html?view=ring&bid=out')]:
        pg = ctx.new_page(); errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + url); pg.wait_for_timeout(900)
        m = pg.evaluate(MEASURE)
        pg.screenshot(path=str(SHOTS / f'{name}-1920.png'))
        rows.append({'screen': name, 'scrollH': m['sh'], 'fits': m['sh'] <= 1080, 'hOverflow': m['sw'] > m['cw'], 'wideEls': m['bad'], 'errors': errs})
        pg.close()
    ctx.close()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE + 'index.html'); pg.wait_for_timeout(3000)
    pg.screenshot(path=str(SHOTS / 'index-1440.png'))
    rows.append({'screen': 'index-1440', 'errors': errs})
    b.close()
for r in rows: print(json.dumps(r))
