# Scrapbook Board, Stage 2 (Student Picker) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the student picker window with a small taped cream card. It shows the child's name and a chunky star in that child's own painted pattern as a centred pair. Tapping the card picks, and it has no title bar.

**Architecture:**
- Pure logic goes in two UMD files, so it runs both in the board and under `node --test`:
  - `picker-logic.js`: pattern index, picking, count text and name size.
  - `patterns.js`: the 24 painted patterns as SVG `<pattern>` markup.
- `openWidget` in `app.js` gains a `bare` option: no title bar, drag the card itself, ✕ on hover, still resizable. Only the picker uses it in this stage. Stage 3 moves the other tools over.
- The picker draws one SVG card (`viewBox 0 0 200 74`) that scales with its window.

**Tech Stack:** Vanilla JS, CSS and inline SVG. No build step. Offline support through `sw.js`. Tests use `node --test "tests/*.test.*"`.

**Spec:** `docs/superpowers/specs/2026-12-03-scrapbook-board-design.md`, under "Student picker (Stage 2)" and "Windows and frames". The visual reference is `.superpowers/brainstorm/picker-v9.html`: the `P` table (lines 126–137), `tape()`, `star()`, `PK.new`, `layout()`, and the `<defs>` at lines 87–96. Serve it with the "mockups" config in `.claude/launch.json` and open `http://localhost:5175/picker-v9.html`.

## Global Constraints

- No new dependencies. New files go in `CORE` in `sw.js`, and `VERSION` is bumped.
- Names use Edu NSW ACT Foundation (`--hand`) at weight 700. Small text uses Figtree 600 in `#a08670`.
- Pattern assignment is **class-list order**: `cls.students.indexOf(name) % 24`. Nothing extra is stored. With more than 24 children the patterns repeat in order.
- Copy, exactly:
  - before the first pick: `?`, a cream star, and `<N> here · tap to pick`
  - after a pick with No repeats on: `<left> of <N> left`
  - after a pick with No repeats off: `<N> here`
  - menu items: `No repeats` and `Start over`
- Saved picker data keeps its current shape (`d.picked[classId]`, `d.noRepeat`), so existing boards carry on.
- The slides are never covered by anything new. The card stays small, and its default size is 300×111.

## Review Focus

1. **A long name** (e.g. "Maximilian-Alexander") must fit on the card next to the star without overlapping it. The name shrinks via `nameSize`. Tested in Task 1 (`nameSize` long-name test), and checked by hand in Task 4.
2. **A child who isn't in the class list,** such as a stale saved pick, must not break the star. They get the cream star. Tested in Task 1 (`patternIndex` returns -1), and wired in Task 4.
3. **A small drag on a touch board must not count as a pick, and a tap must not move the card.** There's a 6px threshold. Checked by hand in Task 3.
4. **Children away today** are left out of picking and the count. That stays as it works today (`present(cls)`). Tested in Task 1 (count with a smaller `here` list).
5. **All children picked with No repeats on:** the next tap starts a fresh round instead of doing nothing. Tested in Task 1 (`pickFrom` wraps).

---

### Task 1: Picker logic and painted patterns

**Files:**
- Create: `picker-logic.js` (exports `window.PickerLogic`)
- Create: `patterns.js` (exports `window.Patterns`)
- Create: `tests/picker-logic.test.js`
- Create: `tests/patterns.test.js`
- Modify: `index.html`: add `<script src="patterns.js"></script>` and `<script src="picker-logic.js"></script>` before `rail-groups.js`
- Modify: `sw.js`: add `'./patterns.js'` and `'./picker-logic.js'` to `CORE`

**Interfaces (produced):**
- `PickerLogic.patternIndex(students: string[], name: string) -> number`: the index into the 24 patterns, or `-1` if the name isn't in the list
- `PickerLogic.pickFrom(here: string[], done: string[], noRepeat: boolean, rnd = Math.random) -> { winner: string|null, done: string[] }`. If `here` is empty, `winner` is `null`. When No repeats is on and everyone has been picked, it starts a fresh round, so `done` becomes `[winner]`. When No repeats is off, `done` comes back unchanged.
- `PickerLogic.countText(hereCount: number, doneCount: number, noRepeat: boolean, picked: boolean) -> string`: the copy from Global Constraints. The `·` is U+00B7.
- `PickerLogic.nameSize(name: string) -> number`: the font size in card units, `name ? Math.min(30, 112 / (Math.max(name.length, 3) * .5)) : 30` (from `PK.new`)
- `Patterns.COUNT = 24`, `Patterns.TABLE` (the `P` array from `picker-v9.html` line 126, copied exactly), and `Patterns.markup(prefix = 'pp') -> string`: all 24 `<pattern id="${prefix}${i}">` elements, built the way `picker-v9.html` lines 127–137 build them

- [ ] **Step 1: Write the failing tests**

```js
// tests/picker-logic.test.js
const PL = require('../picker-logic.js');
test('pattern follows class-list order and repeats after 24', () => {
  const kids = Array.from({ length: 26 }, (_, i) => 'K' + i);
  assert.equal(PL.patternIndex(kids, 'K0'), 0);
  assert.equal(PL.patternIndex(kids, 'K23'), 23);
  assert.equal(PL.patternIndex(kids, 'K25'), 1);
});
test('a name not in the class gets no pattern', () => {
  assert.equal(PL.patternIndex(['Ava'], 'Zed'), -1);
});
test('no repeats: never picks someone already done', () => {
  for (let i = 0; i < 50; i++) {
    const r = PL.pickFrom(['Ava', 'Ben', 'Cy'], ['Ava', 'Ben'], true);
    assert.equal(r.winner, 'Cy');
    assert.deepEqual(r.done, ['Ava', 'Ben', 'Cy']);
  }
});
test('no repeats: when everyone is done a fresh round starts', () => {
  const r = PL.pickFrom(['Ava', 'Ben'], ['Ava', 'Ben'], true, () => 0);
  assert.equal(r.winner, 'Ava');
  assert.deepEqual(r.done, ['Ava']);
});
test('repeats allowed: done list is left alone', () => {
  const r = PL.pickFrom(['Ava', 'Ben'], ['Ava'], false, () => 0);
  assert.equal(r.winner, 'Ava');
  assert.deepEqual(r.done, ['Ava']);
});
test('nobody here: no winner', () => {
  assert.equal(PL.pickFrom([], [], true).winner, null);
});
test('count text before and after a pick', () => {
  assert.equal(PL.countText(24, 0, true, false), '24 here · tap to pick');
  assert.equal(PL.countText(24, 12, true, true), '12 of 24 left');
  assert.equal(PL.countText(22, 3, false, true), '22 here');   // two away today
});
test('long names get smaller, short names cap at 30', () => {
  assert.equal(PL.nameSize('Ava'), 30);
  assert.equal(PL.nameSize(''), 30);
  assert.ok(PL.nameSize('Maximilian-Alexander') < 12);
});
```

```js
// tests/patterns.test.js
const PT = require('../patterns.js');
test('24 patterns, one per child', () => {
  assert.equal(PT.COUNT, 24);
  assert.equal(PT.TABLE.length, 24);
});
test('markup has 24 pattern elements with prefixed ids', () => {
  const m = PT.markup('pp');
  assert.equal((m.match(/<pattern /g) || []).length, 24);
  assert.ok(m.includes('id="pp0"') && m.includes('id="pp23"'));
});
test('table is the approved one from picker-v9 (first and last entries)', () => {
  assert.deepEqual(PT.TABLE[0], ['hs', '#ef6aa0', '#2f9a5a']);
  assert.deepEqual(PT.TABLE[23], ['wave', '#e6e0f7', '#7c6bd0']);
});
```

- [ ] **Step 2: Run the tests and check they fail**

Run: `node --test "tests/*.test.*"`
Expected: FAIL with `Cannot find module '../picker-logic.js'` and `'../patterns.js'`.

- [ ] **Step 3: Implement `picker-logic.js` and `patterns.js`** with the same UMD wrapper as `rail-groups.js`.
- [ ] **Step 4: Run the tests and check they pass**

Run: `node --test "tests/*.test.*"`
Expected: all pass (45 existing plus the new ones).

- [ ] **Step 5: Commit**: `git add picker-logic.js patterns.js tests/picker-logic.test.js tests/patterns.test.js index.html sw.js && git commit -m "Picker logic and the 24 painted patterns"`

---

### Task 2: Shared scrapbook SVG pieces

**Files:**
- Modify: `index.html`: extend the hidden `<svg>` added in Stage 1 (it holds `#cut`)
- Modify: `app.js`: one line after the helpers that fills the patterns

**Interfaces:**
- Consumes `Patterns.markup`.
- Produces these SVG ids, usable anywhere on the page:
  - `#paint`, `#grain` and `#cut` (filters)
  - `#tape` (the washi-tape pattern)
  - `#starP` (the star path)
  - `#pp0`–`#pp23` (the children's patterns)

- [ ] **Step 1:** Into the hidden SVG, add `<defs>` holding `#paint`, `#grain`, `#tape` and `#starP`, copied exactly from `picker-v9.html` lines 89 and 91–93. Also add an empty `<defs id="pats"></defs>`.
- [ ] **Step 2:** In `app.js`, after `const clamp = …`, add `$('#pats').innerHTML = Patterns.markup('pp');`.
- [ ] **Step 3: Verify.** Load `http://localhost:5173` with the service worker unregistered. In the console, `document.querySelectorAll('#pats pattern').length` returns `24`, and `document.getElementById('starP')` isn't null. There are no console errors, and `node --test "tests/*.test.*"` passes.
- [ ] **Step 4: Commit**: `git commit -am "Shared scrapbook SVG pieces: paint, grain, tape, star, patterns"`

---

### Task 3: Windows without a title bar (`bare`)

**Files:**
- Modify: `app.js`: `openWidget` (around lines 3454–3530)
- Modify: `styles.css`: the widget section (around line 262)

**Interfaces:**
- Produces a new optional WIDGETS field, `bare: true`. A bare window has:
  - no `.w-head`
  - the whole node as the drag handle (the same `track()` move code)
  - a `button.w-x` (✕, `aria-label="Close <title>"`), top right, shown on `:hover` and `:focus-within`
  - the resize grip kept
  - the class `bare`, with a transparent background and no border or shadow; the content draws its own card
- Produces `node.dataset.dragged = '1'` for one click after a drag of 6px or more. A capture-phase `click` listener on the node swallows that click and clears the flag, so a drag never counts as a pick.
- Docked and slim behaviour stay as they are, and they never combine with `bare` in this stage.

- [ ] **Step 1:** In `openWidget`, when `def.bare`:
  - build the node without `head`
  - add the ✕ button
  - call `track(node, …)` with the same move function as the head
  - make `track` ignore pointerdowns on `button, select, input, label, .w-resize, .pk-menu`
  - only start moving once the pointer has moved 6px or more, then set `dataset.dragged`
- [ ] **Step 2:** In CSS, add:
  - `.widget.bare { background: none; border: 0; box-shadow: none; min-height: 0; min-width: 0; overflow: visible; touch-action: none; cursor: grab; }`
  - `.widget.bare .w-inner { padding: 0; }`
  - `.w-x { position: absolute; top: -10px; right: -10px; width: 26px; height: 26px; border-radius: 50%; border: 0; background: var(--paper); color: var(--ink-soft); box-shadow: 0 2px 6px rgba(62,42,30,.2); opacity: 0; transition: opacity .15s; z-index: 2; }`
  - `.widget.bare:hover .w-x, .widget.bare:focus-within .w-x { opacity: 1; }`

  On a touch board with no hover, the teacher closes the picker from its side bar tile, which still toggles it.
- [ ] **Step 3: Verify by hand** (checked in Task 4 once the picker is bare). Temporarily set `bare: true` on `note`, open Note, drag it by its body, resize it, and close it with ✕. A tap without moving doesn't move it. Then remove the temporary flag.
- [ ] **Step 4: Commit**: `git commit -am "Windows can go without a title bar: drag the card, hover ✕, still resizable"`

---

### Task 4: The taped picker card

**Files:**
- Modify: `app.js`: `WIDGETS.picker` (around line 869)
- Modify: `styles.css`: the `/* picker */` block (around line 315)

**Interfaces:**
- Consumes `PickerLogic.*` (Task 1), `#cut`, `#grain`, `#tape`, `#starP`, `#paint` and `#pp0`–`#pp23` (Task 2), `bare` (Task 3), and the existing `present`, `activeClass`, `classSwitch`, `needClass`, `openClassDialog`, `save` and `rand`.
- `WIDGETS.picker` becomes `{ title: 'Student picker', icon: 'picker', tone: 'rose', bare: true, w: 300, h: 111, minH: 60, build }`.

- [ ] **Step 1: Draw the card.** It's one `<svg class="pk" viewBox="0 0 200 74">` that fills the window (default `preserveAspectRatio`, so it stays centred). It's built from `picker-v9.html` `PK.new`:
  - a paper rect (`#fffaf0`, `filter="url(#cut)"`)
  - a grain overlay (opacity .12, multiply)
  - `tape(-6, 10, 38, 10, -32)`
  - a `<g class="grp">` holding the name `<text class="nm">` (Edu 700, size `nameSize(name)`, fill `#3e2a1e`), the count `<text class="ct">` (Figtree 600, 7.5, `#a08670`), and `<g class="stw">` with `star(0, 0, .4, patternId)`

  The star uses the pattern `url(#pp<i>)` when `patternIndex >= 0`. Otherwise it uses cream `#f1e6cf` with a `?`, which is the before-first-pick look and the look for a name not in the list.
- [ ] **Step 2: Centre the pair.** After each draw, measure as `layout()` does in `picker-v9.html` lines 297–303: `w = max(nm, ct)` text length, `gap = 12`, `sw = 42`, centred in the 196-wide card. Run it after `document.fonts.ready` too, so the Edu font is measured, not the fallback.
- [ ] **Step 3: Picking.**
  - Tapping anywhere on the card (`click` on the svg) calls `pickFrom(present(cls), done, d.noRepeat)`.
  - It runs the existing spin: 16 ticks at 70ms of random names, each tick redrawn with that name's star. Then it shows the winner with the `pop` animation on `.grp`, saves `d.picked[cls.id] = result.done` when No repeats is on, updates the count with `countText`, and calls `save()`.
  - A tap during a spin is ignored.
- [ ] **Step 4: Menu.**
  - A small `button.pk-more` (⋯) sits at the card's bottom-right, at opacity .45, and 1 on hover.
  - It toggles `div.pk-menu`, a paper popover holding a `No repeats` checkbox (`d.noRepeat`), a `Start over` button (clears `d.picked[cls.id]` and shows `?`), and `classSwitch()`.
  - Clicks inside the menu never pick.
  - It closes when you click outside it.
- [ ] **Step 5: Empty class.** With no students, the card shows `No names yet` in the name slot and a cream star. Tapping it calls `openClassDialog()`.
- [ ] **Step 6:** Remove the unused `.big-name` CSS. Keep `@keyframes pop`, and apply it to `.pk .grp.pop` with `transform-box: fill-box; transform-origin: center`.
- [ ] **Step 7: Verify by hand** on `http://localhost:5173` with the service worker unregistered, using a test class of 24 names copied from `KIDS` in `picker-v9.html`. Save the browser's `classroom-board-v1` first and restore it afterwards.
  1. The card is about 300×111, with tape top-left. It shows `?`, a cream star and `24 here · tap to pick`.
  2. Tap the card. Names spin, then one lands with their own patterned star, centred with the name. The count reads `23 of 24 left`.
  3. Make every child in the class the winner in turn (in the console, set `d.picked` to all but one name, then tap). The patterns all differ, and a 25th name repeats the first pattern.
  4. Drag the card 50px. It moves and nothing is picked. Resize it larger and the card scales up.
  5. Use ⋯ to turn No repeats off. The count reads `24 here`. Start over shows `?` again.
  6. Mark two children away today in Edit classes. The count reads `22 here · tap to pick`.
  7. Add the name "Maximilian-Alexander" and force-pick it. The name doesn't overlap the star.
  8. Hover the card and ✕ appears. Close it, then reopen it from the side bar.

  Run `node --test "tests/*.test.*"`. Expected: all pass.
- [ ] **Step 8: Commit**: `git commit -am "Student picker: small taped card with each child's painted star"`

---

### Task 5: Ship offline

- [ ] **Step 1:** In `sw.js`, bump `VERSION` `'v40'` → `'v41'`. Check that `CORE` has `'./patterns.js'` and `'./picker-logic.js'`.
- [ ] **Step 2: Verify.** After loading, Cache Storage has `classroom-board-v41` containing both files. With the board server stopped, a reload shows the new picker. `node --test "tests/*.test.*"` passes.
- [ ] **Step 3: Commit**: `git commit -am "Offline: cache Stage 2 files (v41)"`
