# Scrapbook Board, Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the board its cream scrapbook base and a new grouped side bar, with paper-tile icons, an every day group, and a K–2 group with Maths and English menus. K–2 tools only show for classes ticked "This is a K–2 class". Counter is removed.

**Architecture:** The new pure logic goes in `rail-groups.js`. It decides which tools belong to which group, and what to hide or restore when the class changes. It's a UMD file like `whiteboard-steps.js`, so it runs both in the board and under `node --test`. `app.js` uses it to build the side bar and to close or reopen K–2 windows. All the styling lives in `styles.css`. The paper icon artwork replaces the drawings in `colourIcon()` in `app.js`.

**Tech Stack:** Vanilla JS, CSS and inline SVG. No build step. Offline support through `sw.js`. Tests use `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-03-scrapbook-board-design.md`. The visual reference is `.superpowers/brainstorm/picker-v9.html`: its `ICONS`, `icon()`, `boxed()`, `paperStack()` and `.rail2` CSS. Serve it with the "mockups" config in `.claude/launch.json` and open `http://localhost:5175/picker-v9.html`.

## Global Constraints

- No build step and no new dependencies. Everything must work offline: every new file goes in `CORE` in `sw.js`, and `VERSION` is bumped.
- The palette is cream `#fbf6ec`, cream-2 `#f3ead7`, paper `#fffaf0` and cocoa `#3e2a1e`. The block colours are sun `#f4c51f`, tomato `#ef6545`, pool `#3fa89c`, sky `#6fa6e0`, gum `#f08cba`, lav `#9b8fdc`, olive `#7f9a4a`, tang `#f49625`, peach `#f6b48f` and rust `#c8673f`.
- Children's and class names use Edu NSW ACT Foundation (`--hand`). Labels use Fredoka or Figtree.
- The side bar has **no section labels** and **no connecting lines**.
- The slides are never covered by anything new.
- Saved boards from before this change must load without errors.
- The `k2` flag is stored per class, and every class starts unticked, including classes that already exist.
- The copy for the tick box is exactly: `This is a K–2 class`.

## Review Focus

1. **A saved board with Counter open loads cleanly.** Counter doesn't appear and nothing throws. Tested in Task 1 (`dropRemoved`) and checked by hand in Task 2.
2. **The board opens on a class that isn't K–2 while K–2 windows were saved as open.** They stay closed, and they're remembered so they reopen when a K–2 class is chosen. Tested in Task 1 (`classSwitch` with an empty `away` list) and wired in Task 3.
3. **Switching K–2 → not K–2 → K–2 brings back exactly the windows that were open,** with their game progress. Tested in Task 1 (round-trip test). Progress is kept because `closeWidget` never deletes `state.widgets[id].data`.
4. **Unticking K–2 in Edit classes while K–2 windows are open** hides them the same way as switching class. It goes through `refreshClass()`, which runs when the dialog closes. Checked by hand in Task 3.
5. **On a small projector (1280×720) the side bar fits and the labels are readable.** Minimum sizes are set with `clamp()` in Task 5, and the side bar scrolls if it's ever taller than the screen. Checked by hand in Task 5.

---

### Task 1: Side bar groups logic (`rail-groups.js`)

**Files:**
- Create: `rail-groups.js`
- Create: `tests/rail-groups.test.js`
- Modify: `index.html`: add `<script src="rail-groups.js"></script>` before `app.js` (around line 234)
- Modify: `sw.js`: add `'./rail-groups.js'` to `CORE`

**Interfaces:**
- Produces `window.RailGroups` (or `module.exports`) containing:
  - `EVERYDAY: string[]`, which is exactly `['picker', 'groups', 'timer', 'gbg', 'dice', 'hush', 'note']`
  - `K2_TILES: string[]`, which is exactly `['whiteboard', 'pip']`
  - `K2_MENUS: { maths: string[], english: string[] }`, which is exactly `{ maths: ['jewels', 'mixup'], english: ['sleigh', 'globe'] }`
  - `K2_IDS: string[]`, the tiles followed by every menu id: `['whiteboard', 'pip', 'jewels', 'mixup', 'sleigh', 'globe']`
  - `REMOVED: string[]`, which is `['counter']`
  - `LABELS: Record<string, string>`, the short side bar labels: picker `Picker`, groups `Groups`, timer `Timer`, gbg `Champions`, dice `Dice`, hush `Hush Bush`, note `Note`, whiteboard `Whiteboards`, pip `Pip`, jewels `Magic Jewels`, mixup `Mr MixUp`, sleigh `Santa's Sleigh`, globe `Snow Globe`, maths `Maths`, english `English`
  - `isK2(cls) -> boolean`: true only when `cls && cls.k2 === true`
  - `classSwitch(cls, openIds: string[], away: string[]) -> { close: string[], open: string[], away: string[] }`
  - `dropRemoved(widgets: object) -> object`: returns the same object with the `REMOVED` keys deleted

- [ ] **Step 1: Write the failing tests** in `tests/rail-groups.test.js`. Start with `const RG = require('../rail-groups.js');` and use `node:test` and `node:assert/strict`, like `tests/whiteboard-steps.test.js`.

```js
test('every day tools are the same for every class, in side bar order', () => {
  assert.deepEqual(RG.EVERYDAY, ['picker', 'groups', 'timer', 'gbg', 'dice', 'hush', 'note']);
  assert.ok(!RG.EVERYDAY.includes('counter'));
});
test('K–2 ids are the two tiles plus the Maths and English games', () => {
  assert.deepEqual(RG.K2_IDS, ['whiteboard', 'pip', 'jewels', 'mixup', 'sleigh', 'globe']);
});
test('only a class with k2 === true is K–2; old classes and new ones are not', () => {
  assert.equal(RG.isK2({ name: 'Kinder K', students: [] }), false);  // name alone never counts
  assert.equal(RG.isK2({ k2: true }), true);
  assert.equal(RG.isK2({ k2: 'yes' }), false);
  assert.equal(RG.isK2(undefined), false);
});
test('switching to a 3–6 class closes open K–2 windows and remembers them', () => {
  const r = RG.classSwitch({ k2: false }, ['picker', 'jewels', 'pip'], []);
  assert.deepEqual(r, { close: ['jewels', 'pip'], open: [], away: ['jewels', 'pip'] });
});
test('switching back to a K–2 class reopens exactly the remembered windows', () => {
  const r = RG.classSwitch({ k2: true }, ['picker'], ['jewels', 'pip']);
  assert.deepEqual(r, { close: [], open: ['jewels', 'pip'], away: [] });
});
test('round trip K–2 → 3–6 → K–2 gives back the same windows', () => {
  const a = RG.classSwitch({ k2: false }, ['timer', 'sleigh'], []);
  const b = RG.classSwitch({ k2: false }, ['timer'], a.away);      // another 3–6 class: nothing changes
  assert.deepEqual(b, { close: [], open: [], away: ['sleigh'] });
  const c = RG.classSwitch({ k2: true }, ['timer'], b.away);
  assert.deepEqual(c.open, ['sleigh']);
});
test('a 3–6 class with a remembered window already open keeps it once only', () => {
  const r = RG.classSwitch({ k2: false }, ['globe'], ['globe']);
  assert.deepEqual(r.away, ['globe']);
});
test('a K–2 class does not reopen a window that is already open', () => {
  const r = RG.classSwitch({ k2: true }, ['pip'], ['pip', 'mixup']);
  assert.deepEqual(r.open, ['mixup']);
});
test('saved Counter state is dropped and everything else is kept', () => {
  const w = { counter: { open: true, data: {} }, timer: { open: true } };
  assert.deepEqual(Object.keys(RG.dropRemoved(w)), ['timer']);
});
```

- [ ] **Step 2: Run the tests and check they fail**

Run: `node --test tests/`
Expected: FAIL with `Cannot find module '../rail-groups.js'`.

- [ ] **Step 3: Implement `rail-groups.js`**, using the same UMD wrapper as `whiteboard-steps.js` and exporting `root.RailGroups`.

`classSwitch` works like this:
- For a class that isn't K–2: `close` is the open ids that are in `K2_IDS`, and `away` is the union of the old `away` and `close`, without duplicates and in first-seen order.
- For a K–2 class: `open` is the `away` ids that aren't already in `openIds`, and `away` becomes `[]`.

Freeze the constant arrays and objects.

- [ ] **Step 4: Run the tests and check they pass**

Run: `node --test tests/`
Expected: all pass, including the 36 existing tests.

- [ ] **Step 5: Commit**

```bash
git add rail-groups.js tests/rail-groups.test.js index.html sw.js
git commit -m "Side bar groups: every day and K–2 tool lists with class-switch logic"
```

---

### Task 2: Remove Counter

**Files:**
- Modify: `app.js`:
  - remove the `counter` entry from `ICONS` (line ~36)
  - remove it from `colourIcon` pics (~80)
  - remove `WIDGETS.counter` (~1026–1055)
  - remove `'counter'` from the `refreshClass` list (~535)
- Modify: `styles.css`: remove the `/* counter */` block (~418–437)

**Interfaces:**
- Consumes `RailGroups.dropRemoved` from Task 1.

- [ ] **Step 1: Delete the Counter code** listed above. Search `app.js` for any other `counter` references (`grep -n "counter" app.js`) and remove only the ones that belong to the Counter tool.
- [ ] **Step 2: Drop saved Counter state on load.** After `state.classDeck ||= {};` (~line 152) add `state.widgets = RailGroups.dropRemoved(state.widgets || {});`.
- [ ] **Step 3: Verify by hand.**
  - In the browser console on the "board" server (`http://localhost:5173`), run `localStorage.setItem('classroom-board-v1', JSON.stringify({...JSON.parse(localStorage.getItem('classroom-board-v1')), widgets: { counter: { open: true, x: 100, y: 100, w: 320, h: 240, data: {} } }}))`, then reload.
  - Expected: no console errors and no Counter window or button.
  - Run `node --test tests/`. Expected: all pass.
- [ ] **Step 4: Commit**: `git commit -am "Remove Counter (not used)"`

---

### Task 3: "This is a K–2 class" tick, and hiding K–2 windows

**Files:**
- Modify: `index.html`: in `#dlg-class`, after the Class name `<label class="field">` (~line 114), add `<label class="mix-check"><input type="checkbox" id="class-k2"> This is a K–2 class</label>`.
- Modify: `app.js`: `fillClassDialog` (~434), the listeners near `#class-mix` (~500), `refreshClass` (~533), and the load loop at the end (~3655).

**Interfaces:**
- Consumes `RailGroups.isK2` and `RailGroups.classSwitch`, plus `openWidget(id)`, `closeWidget(id)` and `live` from `app.js`.
- Produces `applyK2(): void` in `app.js`. It calls `classSwitch(activeClass(), Object.keys(live), state.k2Away || [])`, closes each id in `close`, opens each id in `open`, stores `away` in `state.k2Away`, toggles `document.body.classList` `'k2'` to `isK2(activeClass())`, and calls `save()`. Task 5 uses `body.k2` to show or hide the K–2 group.

- [ ] **Step 1:** In `fillClassDialog`, set `$('#class-k2').checked = RailGroups.isK2(cls);`.
- [ ] **Step 2:** Add a `change` listener on `#class-k2` that sets `activeClass().k2 = e.target.checked`, then `save()`, then `applyK2()`. This applies straight away; the dialog's close handler runs it again harmlessly.
- [ ] **Step 3:** Add `applyK2()` as described above. Call it at the end of `refreshClass()`.
- [ ] **Step 4:** In the load loop at the end of `app.js`, skip K–2 ids when the class isn't K–2. Build `const startOpen = Object.entries(state.widgets).filter(([id, ws]) => ws.open && WIDGETS[id]).map(([id]) => id);`, then run `classSwitch(activeClass(), startOpen, state.k2Away || [])`. Open `startOpen` minus `close` plus `open`, store `away`, and set `body.k2`. Do this without opening and then closing windows.
- [ ] **Step 5: Verify by hand** on `http://localhost:5173`:
  1. Tick K–2 on class A and open Magic Jewels and Pip.
  2. Switch to class B (unticked). Expected: both windows close.
  3. Switch back to A. Expected: both reopen with the same game state.
  4. With A active and Jewels open, untick K–2 in Edit classes. Expected: Jewels closes.
  5. Reload while B is active. Expected: Jewels doesn't flash open.
  - Run `node --test tests/`. Expected: all pass.
- [ ] **Step 6: Commit**: `git commit -am "Edit classes: 'This is a K–2 class' tick; K–2 windows hide for other classes"`

---

### Task 4: Cream scrapbook base

**Files:**
- Modify: `styles.css` `:root` (lines 10–33), `#stage` and `.slides-frame` (~134–135)
- Modify: `index.html`: the Google Fonts link (line 13), plus a hidden SVG with shared filters straight after `<body>`
- Modify: `sw.js`: the matching Google Fonts URL in `OUTSIDE` (line 18)

**Interfaces:**
- Produces the CSS variables `--cream`, `--cream-2`, `--paper` and `--cocoa`, the font variable `--round: "Fredoka", var(--ui)`, and the SVG filter `#cut` (for cut-paper edges), all used by Task 5.

- [ ] **Step 1:** In `:root`, add `--cream: #fbf6ec; --cream-2: #f3ead7; --paper: #fffaf0; --cocoa: #3e2a1e; --round: "Fredoka", var(--ui);`. Then set:
  - `--bg: var(--cream)` and `--surface: var(--paper)`
  - `--hover: #f1e7d3`, `--line: #eadcc2` and `--line-strong: #dccbb0`
  - `--ink: var(--cocoa)`, `--ink-soft: #7a6555`, `--ink-faint: #b8a896` and `--charcoal: var(--cocoa)`

  Leave the `.tone-*` classes alone; the tools are restyled in Stage 3.
- [ ] **Step 2:** Make the slides sit on white with a thin warm edge, inset from the cream:
  - `#stage { background: var(--cream); padding: 14px; }`
  - `.slides-frame { background: #fff; border-radius: 14px; box-shadow: 0 0 0 1px #ece2cf; }`

  Check that `body.dock-bottom #stage` still lifts the slides above a docked tool.
- [ ] **Step 3:** Change the fonts URL in both `index.html` and `sw.js` to `https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&family=Fredoka:wght@600;700&display=swap`.
- [ ] **Step 4:** After `<body>`, add `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="cut" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="1" seed="9"/><feDisplacementMap in="SourceGraphic" scale="2"/></filter></svg>`. These values are copied from `picker-v9.html` line 90.
- [ ] **Step 5: Verify by hand.** Load `http://localhost:5173` with a deck showing.
  - The board is cream, and the slide is white with rounded corners and a thin warm edge.
  - Open the Timer and Class Champions (docked). The slide is never covered, and dialogs are still readable.
- [ ] **Step 6: Commit**: `git commit -am "Cream scrapbook base: palette, Fredoka, cut-paper filter, slides on white"`

---

### Task 5: Grouped side bar with paper-tile icons

**Files:**
- Modify: `app.js`: replace the `pics` drawings in `colourIcon()` (~70–125); rewrite the rail block (`/* ---------- rail ---------- */`, ~3564–3571)
- Modify: `index.html`: in `#rail`, replace `<div id="rail-widgets"></div>` (line 22) with `<div id="rail-everyday" class="rail-grid"></div><div id="rail-k2" class="rail-grid"></div>`, and remove `<div class="rail-sep"></div>` (line 21)
- Modify: `styles.css`: the rail section (~60–131)

**Interfaces:**
- Consumes `RailGroups.EVERYDAY`, `K2_TILES`, `K2_MENUS` and `LABELS` (Task 1); `body.k2` (Task 3); `--cream-2`, `--paper`, `--cocoa`, `--round` and `#cut` (Task 4); and `openWidget`, `closeWidget`, `live` and `WIDGETS`.
- Keeps `railButtons[id]` for every widget id, so `openWidget` and `closeWidget` can still set `aria-pressed`.

- [ ] **Step 1: Port the paper icons.**
  - In `colourIcon(name)`, replace the drawings with the mockup's paper style from `picker-v9.html`: the `C` colours, the `ICONS` entries, `icon(o, 'C')`, `boxed(o, 'paper')` and `paperStack()`. The output is a `viewBox="0 0 62 62"` SVG of a cream paper tile holding a layered block-colour shape.
  - Map widget ids to the mockup's icon names: picker→Picker, groups→Groups, timer→Timer, gbg→Champions, dice→Dice, hush→Hush Bush, whiteboard→Whiteboards, pip→Pip, jewels→Jewels, mixup→Mr MixUp, sleigh→Sleigh, globe→Snow Globe. Add `maths` and `english` using `paperStack('1+2', sun, pool, sky, 14)` and `paperStack('abc', tang, lav, gum, 15)`.
  - **Note** has no mockup icon. Draw a sun-yellow sticky note with a folded corner in the same layered style: `s` is the note shape and `l` is two cocoa lines plus a rust corner fold.
  - Inline the `#starP` path that Picker uses, or add it to the hidden SVG from Task 4.
  - Keep the `ICONS` line-icon fallback for `slides`, `list`, `full`, `hide` and `install`.
- [ ] **Step 2: Build the side bar from `RailGroups`.**
  - Create `railButtons[id]` for every id in `EVERYDAY` and `K2_TILES`. Each is a `button.rail-tile` with the icon and a `span` holding `LABELS[id]`, and it toggles that widget like it does today. Append them in list order to `#rail-everyday` and `#rail-k2`.
  - Append two menu buttons to `#rail-k2`: `button.rail-tile.rail-menu[data-menu="maths"]` and `[data-menu="english"]`, with the `maths` and `english` icons and labels.
  - Append one `div.rail-inl` (spanning both columns) after them, empty and hidden.
  - Clicking a menu button sets the open menu to that one, or closes it if it's already open. The `.rail-inl` then fills with tiles for `K2_MENUS[menu]` (`railButtons[id]`, created up front for all four game ids), with `aria-expanded` set on the menu button.
  - A menu button gets `aria-pressed="true"` while any of its games is open. Recompute this inside `openWidget` and `closeWidget` with a small `syncMenus()` helper.
  - Only one menu is open at a time. Clicking anywhere outside the side bar closes it.
- [ ] **Step 3: Style the side bar** (values from `picker-v9.html` `.rail2`, scaled to the window):
  - `#rail { --rail-w: clamp(96px, 9vw, 176px); background: var(--cream-2); border-right: 0; padding: 12px 6px 10px; gap: 6px; }`
  - `.rail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 2px; }`
  - `#rail-k2 { margin-top: clamp(14px, 1.6vw, 30px); }`
  - `body:not(.k2) #rail-k2 { display: none; }`
  - `.rail-tile { border: 0; background: none; display: grid; justify-items: center; gap: 2px; font: 600 clamp(10.5px, .62vw, 13px) var(--ui); color: var(--cocoa); text-align: center; }`
  - `.rail-tile .ico-colour svg { width: clamp(34px, 2.6vw, 52px); height: clamp(34px, 2.6vw, 52px); overflow: visible; }`
  - Pressed tiles get a soft sun glow: `filter: drop-shadow(0 0 .5vw rgba(244,197,31,.7))` on the svg.
  - `.rail-inl { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: 8px 2px; background: #eadfc7; border-radius: 12px; padding: 8px 2px; }`
  - **Class button:** a paper card (`background: var(--paper)`, soft shadow, `CLASS` kicker), with the name in `--hand`.
  - **Slides button:** a cocoa pill (`background: var(--cocoa); color: var(--paper); border-radius: 99px`).
  - **Edit classes, Full screen, Hide and Install:** small quiet text buttons at the bottom (`font: 600 clamp(10.5px,.68vw,13px)`, colour `#8a7d70`), with their icons hidden, as in the mockup.
  - Delete the CSS that's no longer used: `.rail-sep`, `#rail-widgets`, and the tone backgrounds on rail buttons.
- [ ] **Step 4: Verify by hand** on `http://localhost:5173`. Compare with `http://localhost:5175/picker-v9.html` (layout C).
  1. With a 3–6 class active, only the 7 every day tiles show in 2 columns, with no labels and no lines.
  2. Tick K–2. After a gap, Whiteboards, Pip, Maths and English appear.
  3. Tap Maths. Magic Jewels and Mr MixUp appear inside the side bar under the tiles. Tapping one opens the game, and Maths shows as pressed. Tap English and its games replace Maths'.
  4. Set the window to 1280×720 (`resize_window`). Everything fits or scrolls, and the labels are readable.
  5. Hide and Show the side bar, and Full screen, still work.
  - Run `node --test tests/`. Expected: all pass.
- [ ] **Step 5: Commit**: `git commit -am "Side bar: paper-tile icons, every day and K–2 groups, Maths and English menus"`

---

### Task 6: Ship offline

**Files:**
- Modify: `sw.js`: `VERSION` `'v39'` → `'v40'`

- [ ] **Step 1:** Bump `VERSION` to `'v40'`. Check that `CORE` contains `'./rail-groups.js'` (from Task 1).
- [ ] **Step 2: Verify.**
  - Load `http://localhost:5173`, then reload once. In DevTools Application → Cache Storage, `classroom-board-v40` exists and contains `rail-groups.js` and the Fredoka CSS URL.
  - With DevTools set to Offline, reload. The board opens with the cream look and the new side bar.
  - `node --test tests/` passes.
- [ ] **Step 3: Commit**: `git commit -am "Offline: cache Stage 1 files (v40)"`
