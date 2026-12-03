# Scrapbook board redesign

Date: 2026-12-03
Mockups: `.superpowers/brainstorm/` (not committed). The final ones are `picker-v9.html` (board, side bar, picker) and `champions-v5.html` (Class Champions, style B5). Serve them with the "mockups" config in `.claude/launch.json` (port 5175).

## Why

The teacher (K–2) uses this board on the classroom screen every lesson. They want it to feel like theirs and less like a generic app: warm, handmade, scrapbook-like, using the colours, painted patterns, hand-drawn stars and doodles from their design inspo (`Design inspo/`). The board must stay **calm**, and the **slides must never be crowded**. The redesign lives in the tools, not on the slides.

## Goals

- A warm cream base with the inspo palette, plus a hand-drawn scrapbook feel: washi tape, cut paper and painted stripes.
- A much smaller student picker that shows each child's own painted pattern.
- A side bar grouped into every day tools and K–2 tools, with the K–2 tools only showing for K–2 classes.
- Class Champions restyled, and never covering the slide.
- The same look carried through the other tools.

## Non-goals

- No change to what the tools do, except removing Counter and the Champions class goal.
- No new tools or games.
- No change to how class lists are stored or locked (`classes.locked.js`).

## Anti-goals (a failure even if it works)

- Busy or loud. Doodles and patterns stay small and soft. The slide area stays plain.
- Bright, clashing colour pairs, such as lime with magenta.
- Anything covering the slide that the teacher can't tuck away.
- Names that are hard to read from the back of the room.

## Approaches considered

1. **Build in stages (picked).** Three stages, each one shipped and usable before the next:
   - Stage 1: base, side bar and grouping.
   - Stage 2: picker and patterns.
   - Stage 3: the other tools.
   The teacher can live with each stage in class and correct course early. The cost is a few days where some tools are old-style and some new.
2. **All at once.** One big change. Simpler to reason about, but the board is in daily use, a long branch is risky, and feedback only comes at the end.
3. **Switchable theme.** Keep the old look and add the new one as an option. Safest, but it doubles the styling work and keeps two looks alive forever. The teacher wants the new look, not a choice.

The teacher picked stages.

## The design (as decided with the teacher)

### Base and palette

- Warm cream board and side bar. Slides sit on white with a thin warm edge, otherwise untouched.
- Colours come from the inspo palette cards: butter yellow, sea green, lilac purple, cornflower blue, coral, soft pink, cocoa for text. Pairs are kept soft (see patterns).
- Fonts: Edu NSW ACT Foundation for children's names (a kids' handwriting font they know). Fredoka and Figtree for labels and numbers, as in the mockups.
- Texture comes from SVG filters, used lightly: a paper grain, `#paint` (brushed stripe edges) and `#cut` (cut-paper edges). Doodles stay faint (grain alpha around `-1.1 1.5`).

### Side bar (Stage 1)

- Width about 9cqw. Tool icons are **layered cut paper in solid block colours**, each on a **cream paper tile**, small (about 2.6cqw), in a **two-column grid**.
- **No section labels.** The groups are separated by a plain gap.
- **Every day group, shown for all classes:** Student picker, Group maker, Timer, Class Champions, Dice, Hush Bush, Note. *(Note added: builder's call.)*
- **K–2 group, shown only when the selected class is ticked as K–2:**
  - Whiteboards and Pip as normal tiles.
  - A **Maths** tile that opens Magic Jewels and Mr MixUp.
  - An **English** tile that opens Santa's Sleigh and Snow Globe.
  - Maths and English open **inside the side bar**, as a small list just under the tile. No connecting lines.
- **Counter is removed** from the board.
- **Edit classes** gains a tick box: "This is a K–2 class", stored per class.
  - The teacher also teaches 3–6 classes, which must never show the K–2 tools. So **every class starts unticked**, including the ones that already exist. The teacher ticks their K–2 classes once in Edit classes after Stage 1 ships. *(Decided with the teacher.)*
  - *(Builder's call)* Switching to a class that isn't K–2 hides any open K–2 tools. Their saved progress is kept, and they come back when the teacher switches back.

### Student picker (Stage 2)

- About 200×74 px at the mockup board size, so it should scale with the board. It's a cream card with a strip of washi tape across the top-left corner.
- The child's name and a **chunky star in that child's painted pattern** sit together as a **centred pair**.
- Tap the star or anywhere on the card to pick. There is no separate Pick button.
- Before the first pick it shows "?", a plain cream star, and "24 here · tap to pick".
- No-repeats and Start over move into a small menu on the card.
- **24 painted patterns, one per child**, given out in class-list order so no two children share one. Nothing extra is stored. If the list changes, some children may get a different pattern, and the teacher is fine with that because it's the simplest option. Pattern types are horizontal stripes, vertical stripes, pinstripe, gingham, dots, check and two waves, all in soft colour pairs (see the `P` table in `picker-v9.html`). With more than 24 children the patterns repeat in order.
- The star is drawn as a sticker: a cream border and a soft shadow.

### Class Champions (Stage 3, B5 "abstract bubble")

- One slim strip under the slide. It spans the slide's width, and **the slide shrinks upwards to make room**, so it is never covered. About 5cqw tall.
- Each team has a white card. The team name sits in a **loose, hand-cut blob**: a striped rim in the team's two colours and a plain cream middle, each blob a slightly different shape and tilt. The **stars sit on the same line as the name**, as small overlapping stickers in the team colour. Up to 5 stars show, then "+n". The full score sits in the corner, members underneath, and a − button.
- Team colours follow **team order**: yellow, sea green, **lilac purple** (not pink), cornflower blue, then coral and soft pink for teams 5 and 6. Each colour has a main shade and a soft shade for the striped rim, as in `champions-v5.html`. Team names stay as they are now ("Team 1…", renamable). There is no colour picker. *(Builder's call.)*
- **Classic mode** (stay under a mark limit) stays. It's restyled the same way, with marks shown as small crosses on the name line where the stars would be. *(Builder's call.)*
- The timer, play/pause, Finish and ⋯ stay, now smaller. A **▼ tuck-away** button shrinks Champions to a small pill at the bottom showing each team's colour and score, and the slide goes back to full size. Tapping the pill opens Champions again.
- **The class goal and reward bar is removed**, because the class only has the teacher for an hour.
- The winner screen is a taped-on card with a big star in the winning team's colours.

### Windows and frames (all stages, decided with the teacher)

- Tools stay **movable and resizable** but **lose the title bar**. You drag the card itself, and a small ✕ appears when you hover over it. This applies to the picker and the other tools.
- **Class Champions no longer floats.** It is either the strip under the slide or the tucked-away pill.

### Other tools (Stage 3)

Timer, Group maker, Dice, Hush Bush, Note, the K–2 games' frames, and dialogs such as Edit classes take on the same look without separate mockups. That means cream paper cards, washi tape, block-colour accents, sticker stars and soft patterns. The teacher checks each one as it's built.

## Constraints

- Vanilla JS and CSS. No build step and no new dependencies. It works offline through `sw.js`, so bump the cache version when assets change.
- It must stay readable on a classroom display. The real app fills the browser window, with no 16:9 box. Sizes scale with the window or stage width the way the mockups scale with the board. *(Builder's call.)*
- Saved state in existing classrooms must keep working.

## Left to the builder

- How to fit this into the existing `app.js` and `styles.css` structure.
- Exact pixel and colour values where the mockups are rough.
- How saved Counter data is dropped or ignored.
- Tests for new logic (pattern assignment, the K–2 filter).
