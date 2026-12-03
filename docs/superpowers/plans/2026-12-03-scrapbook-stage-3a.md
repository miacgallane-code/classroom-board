# Scrapbook Stage 3a: Class Champions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Class Champions becomes the B5 "abstract bubble" strip under the slides, which shrink to make room, with a ▼ tuck-away pill, no class goal, and no stray "false" under the teams.

**Architecture:** Plain rules (team colours, blob shapes, star row, winner line, pill) go in a new UMD file `champions-logic.js`, tested with `node --test`. `openWidget` gains a third kind of window, `strip`: always docked along the bottom, no title bar, no drag and no resize. Its height comes from its content, so the slides sit just above it. `WIDGETS.gbg.build` is rewritten to draw the B5 card or the pill.

**Tech Stack:** Vanilla JS and CSS, SVG (`#starP`, `#cut`, `#paint` from Stage 2), `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-03-scrapbook-board-design.md`, section "Class Champions (Stage 3, B5)" and "Windows and frames". Mockup: `.superpowers/brainstorm/champions-v5.html` (style `blob`, lines 151–161 CSS and 393–441 JS).

**Scope note:** The spec's Stage 3 also restyles Timer, Group maker, Dice, Hush Bush, Note, the K–2 frames and the dialogs. Those have no mockups and the teacher checks each one, so they are **Stage 3b**, a separate plan written after this ships.

## Global Constraints

- Vanilla JS and CSS. No build step and no new dependencies. Bump `sw.js` `VERSION` when assets change; new files go in `CORE`.
- Edit files with LF line endings (Python: `open(..., newline='')`).
- Saved state in existing classrooms must keep working: `state.widgets.gbg.data.byClass[*]` keeps its shape; `goal` and `reward` are left in saved data and simply ignored.
- Readable from the back of the room: team names never below 13px, scores never below 15px.
- Team colours, in team order (main / soft): `#f4c51f`/`#ffe9a3`, `#57b1a8`/`#cfeae5`, `#a98bdc`/`#e7ddf7` (lilac, not pink), `#80b0e8`/`#d6e6f8`, coral `#f2806f`/`#fcd0c8`, soft pink `#ef8fb6`/`#fbdbe8`. The last two are builder's call (spec names the colours, the mockup only has four).
- Team names stay as they are ("Team 1…", renamable). No colour picker.
- Classic mode stays.
- Never cover the slide: the strip and the pill both push the slide up.

## Review Focus

1. **Six teams with long names and six members each** on a 1280px-wide window: the strip stays one row, names don't overlap stars or the score, and the strip is no taller than about 14% of the window. Checked by hand in Task 3 (check 4).
2. **Tucked or open survives a reload and a class switch.** `d.tucked` lives on the widget data, not per class. Checked by hand in Task 4 (check 3).
3. **Classic mode over the limit:** the crosses show, the card is dimmed as today, and a team on exactly the limit still wins. Tested in Task 1 (`markRow`) and checked in Task 3 (check 5).
4. **Nobody scores, then Finish:** "Not this time!", no star, New game works. Tested in Task 1 (`headline`).
5. **Side bar hidden, full screen, window resized:** the strip's left edge follows the side bar and the slide gap updates. Checked by hand in Task 2 (check 3).

---

### Task 1: Champions logic

**Files:**
- Create: `champions-logic.js`
- Create: `tests/champions-logic.test.js`
- Modify: `index.html` (script tag before `rail-groups.js`), `sw.js` (`CORE` gets `'./champions-logic.js'`)

**Interfaces:**
- Produces `window.ChampionsLogic` / `module.exports`:
  - `COLOURS`: frozen array of 6 `{ c, soft }` (values from Global Constraints).
  - `colour(i: number) -> { c, soft }`: `COLOURS[i % 6]`.
  - `blob(i: number) -> { radius: string, rot: number, angle: number }`: radius from the mockup's `R` list `[i % 4]`, rot from `[-3, 2, -2, 3][i % 4]`, angle `35 + i * 30`.
  - `starRow(score: number, max = 5) -> { shown: number, more: number }`.
  - `markRow(score: number, limit: number) -> { shown: number, more: number, over: boolean }`: crosses; `over` is `score > limit`.
  - `headline(names: string[], teamCount: number) -> string`: the existing winner wording moved out of `app.js` unchanged.

- [ ] **Step 1: Write the failing tests** in `tests/champions-logic.test.js`:

```js
const CL = require('../champions-logic.js');
test('team colours follow team order; third is lilac', () => {
  assert.deepEqual(CL.colour(0), { c: '#f4c51f', soft: '#ffe9a3' });
  assert.equal(CL.colour(2).c, '#a98bdc');
  assert.deepEqual(CL.colour(6), CL.colour(0));
});
test('blob shapes differ by team and repeat every 4', () => {
  assert.notEqual(CL.blob(0).radius, CL.blob(1).radius);
  assert.equal(CL.blob(4).radius, CL.blob(0).radius);
  assert.equal(CL.blob(1).rot, 2);
  assert.equal(CL.blob(2).angle, 95);
});
test('up to 5 stars then +n', () => {
  assert.deepEqual(CL.starRow(0), { shown: 0, more: 0 });
  assert.deepEqual(CL.starRow(5), { shown: 5, more: 0 });
  assert.deepEqual(CL.starRow(12), { shown: 5, more: 7 });
});
test('classic marks: on the limit is not over', () => {
  assert.deepEqual(CL.markRow(4, 4), { shown: 4, more: 0, over: false });
  assert.equal(CL.markRow(5, 4).over, true);
});
test('winner headline', () => {
  assert.equal(CL.headline([], 4), 'Not this time!');
  assert.equal(CL.headline(['Team 2'], 4), 'Team 2 wins!');
  assert.equal(CL.headline(['Team 1', 'Team 3'], 4), 'Team 1 & Team 3 win!');
  assert.equal(CL.headline(['A', 'B'], 2), 'Every team wins!');
});
```

- [ ] **Step 2: Run** `node --test "tests/*.test.*"`. Expected: FAIL, cannot find `../champions-logic.js`.
- [ ] **Step 3: Implement** `champions-logic.js` in the same UMD shape as `picker-logic.js`. Add the script tag and the `CORE` entry.
- [ ] **Step 4: Run** `node --test "tests/*.test.*"`. Expected: all pass (56 + 5).
- [ ] **Step 5: Commit**: `git commit -m "Champions logic: team colours, blob shapes, star and mark rows, winner line"`

---

### Task 2: The `strip` window

**Files:**
- Modify: `app.js` `openWidget` / `closeWidget` (around lines 3495–3610)
- Modify: `styles.css` the docked block (around line 544)

**Interfaces:**
- Consumes `bare` (Stage 2).
- Produces: `def.strip: true` means:
  - the node gets the classes `widget bare docked strip`, with no title bar, no ✕, no drag and no resize grip;
  - `body.dock-bottom` is on while it's open;
  - `--dock-h` is set from the node's real height (`ResizeObserver` on the node), plus a 10px gap, so the slides sit just above it;
  - `closeWidget` removes `dock-bottom` and disconnects the observer.
- `dockable`, `ws.dock`, `ws.dockH`, the dock button and the head's dock-height drag are removed. `WIDGETS.gbg` changes `slim: true, dockable: true` to `strip: true`. Saved `dock`/`dockH` are ignored.

- [ ] **Step 1:** In `openWidget`, build strip nodes as above. `place()` for a strip only sets nothing positional (CSS places it). The resize observer writes `--dock-h`.
- [ ] **Step 2:** CSS: `.widget.strip { left: var(--rail-w) !important; right: 0; bottom: 0 !important; top: auto !important; width: auto !important; height: auto !important; padding: 0 14px 10px; background: none; border: 0; box-shadow: none; }`. `body.rail-hidden .widget.strip { left: 0 !important; }`. Drop the old `.widget.docked` rules and `.w-dock` styles.
- [ ] **Step 3: Verify by hand** on `http://localhost:5173` with the service worker unregistered (the old Champions content is fine for now):
  1. Open Champions. It sits along the bottom, and the slide's bottom edge sits just above it.
  2. Close it from the side bar. The slide goes back to full height.
  3. Hide the side bar, go full screen, and resize the window. The strip follows the left edge and the slide gap stays right.
  4. A saved state with `gbg: { dock: false, x: 100, y: 100 }` still opens as the strip.
- [ ] **Step 4:** Run `node --test "tests/*.test.*"`. Expected: all pass.
- [ ] **Step 5: Commit**: `git commit -m "Champions sits in a strip under the slides; the slides shrink to make room"`

---

### Task 3: The B5 card

**Files:**
- Modify: `app.js` `WIDGETS.gbg.build` (around line 1245), `fillGbgDialog` and the `#gbg-goal`/`#gbg-reward` listeners (around lines 740–775)
- Modify: `index.html` remove the "Class goal" / "Reward" `row fields` (around line 214)
- Modify: `styles.css` replace the `.gbg-*` board styles (lines 480–541) with `.ch-*` styles; keep the dialog's `.gbg-team-row`/`.gbg-chip` styles.

**Interfaces:**
- Consumes `ChampionsLogic.*` (Task 1), `strip` (Task 2), `#starP`, `#cut`, `#paint`.
- Keeps every existing behaviour: tap a team to add, − to take one off, the timer and ▶/❚❚, Finish / New game, ⋯ opens the set-up dialog, the rules line when `showRules`, members when `showNames`, Classic mode, keyboard (Enter/Space on a team).

- [ ] **Step 1: Draw the card** following the mockup's `blob` style, scaled with `vw` (the mockup's `cqw` × 1, with the font floors from Global Constraints):
  - a paper card `.ch-card` with a strip of sea-green washi tape top-left (mockup `.ch-card::before`)
  - `.ch-teams`, a grid of `repeat(n, minmax(0, 1fr))`
  - each team is a white card holding: the name in a blob bubble (`blob(i)` radius, tilt and stripe angle, the stripes in `colour(i)`, filter `#cut`); the star row (`starRow`) of mini stickers in `colour(i).c`, overlapping, then `+n`; the score top-right; members under it; and the − bottom-right
  - `.ch-ctrl` on the right: the clock with ▶/❚❚, then Finish (or New game) and ⋯
- [ ] **Step 2: Classic mode.** Where the stars would be, draw `markRow` crosses (small hand-drawn ✕ in cocoa). Over the limit the team card is dimmed, as today.
- [ ] **Step 3: Winner screen.** It's a taped card over the strip (mockup `.ch-win`). It shows a big star in the winning team's stripes (an inline SVG `<pattern>` from `colour(i)`, id `chw<i>`), then `headline(...)`, then New game and Show scores. With no winners, there's no star.
- [ ] **Step 4: Fix "false".** Append children through `el()` (which drops `false`), never raw `node.append(x && y)`.
- [ ] **Step 5: Remove the class goal:** the goal bar, `showGoal`, the two dialog fields and their listeners and `fillGbgDialog` lines.
- [ ] **Step 6: Verify by hand** on a test class of 24 (copy `KIDS` from `picker-v9.html`; save the browser's `classroom-board-v1` first and restore it afterwards):
  1. Four teams look like the mockup's B5. Team 3 is lilac.
  2. Tap a team 7 times. Five stars show, then "+2", and the score reads 7. − takes one off.
  3. Nothing reads "false" anywhere, with names shown or hidden.
  4. Six teams with names like "The Amazing Team Six", on a 1280px window: one row, no overlaps, strip about 14% of the window height or less.
  5. Classic mode with a limit of 4: crosses show. At 5 the team dims. Finish: teams on 4 or fewer win.
  6. Finish with no stars: "Not this time!". New game resets.
  7. The timer counts down, pauses, and Finish fires at 0 with a beep.
  8. The ⋯ dialog has no class goal or reward fields.
- [ ] **Step 7:** Run `node --test "tests/*.test.*"`. Expected: all pass.
- [ ] **Step 8: Commit**: `git commit -m "Class Champions in the abstract-bubble style; class goal removed; no stray false"`

---

### Task 4: Tuck away

**Files:**
- Modify: `app.js` `WIDGETS.gbg.build`
- Modify: `styles.css` (`.ch-pill`)

**Interfaces:**
- Consumes `strip` (Task 2), the card (Task 3).
- `d.tucked: boolean` on `state.widgets.gbg.data` (all classes).

- [ ] **Step 1:** Add a ▼ button (`aria-label="Tuck Class Champions away"`) next to ⋯. It sets `d.tucked = true`, saves, and redraws.
- [ ] **Step 2:** When tucked, the strip holds only `.ch-pill`, centred: a dot in `colour(i).c` and the score per team, then "▲ Class Champions" (mockup lines 85–87, 430). It's a `button` and tapping it untucks. The timer keeps running while tucked, and Finish at 0 untucks so the winner shows.
- [ ] **Step 3: Verify by hand:**
  1. ▼ shrinks Champions to the pill, and the slide grows back to nearly full height.
  2. Tap the pill: the card returns with the same scores.
  3. Tuck, reload, switch class and back: it stays tucked.
  4. Tuck with 5 seconds on the clock: at 0 it beeps and the winner card shows.
- [ ] **Step 4:** Run `node --test "tests/*.test.*"`. Expected: all pass.
- [ ] **Step 5: Commit**: `git commit -m "Champions tucks away to a small pill"`

---

### Task 5: Ship offline

- [ ] **Step 1:** `sw.js` `VERSION` `'v41'` → `'v42'`; `CORE` includes `'./champions-logic.js'`.
- [ ] **Step 2: Verify:** Cache Storage has `classroom-board-v42` with `champions-logic.js`; with the server stopped, a reload shows the new Champions. `node --test "tests/*.test.*"` passes.
- [ ] **Step 3: Commit**: `git commit -am "Offline: cache Stage 3a files (v42)"`
