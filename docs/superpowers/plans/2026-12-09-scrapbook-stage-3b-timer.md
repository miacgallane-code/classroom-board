# Stage 3b, part 1: the Timer

> Executed natively (inline), one reviewer at the end.

**Goal:** the Timer becomes a taped cream card with a sand timer beside big numbers, resizable with everything scaling together, and louder, longer alarm sounds the teacher can choose.

**Spec:** `docs/superpowers/specs/2026-12-03-scrapbook-board-design.md` ("Other tools (Stage 3)", "Windows and frames"). Mockup the teacher picked: `.superpowers/brainstorm/timer-v6.html`.

## Decided with the teacher (2026-12-09)

- Sand timer: cornflower-blue glass, orange cut-paper sand with a cream line on its surface, dark cocoa caps with a light speckle. The top level drops evenly, a thin stream with a few grains falls through the neck while running, and a mound builds in the bottom.
- Big Fredoka numbers beside it, play/pause and reset, then 1 / 2 / 5 / 10 / − / + and Stopwatch. No title bar: drag the card, ✕ on hover (the `bare` window, as for the picker).
- Drag the corner to resize; the sand timer, numbers and buttons all scale together. Small enough for a corner, up to about half the screen.
- Sound: much louder than the old beep and about 6 seconds long. A ⋯ menu picks Chimes, Marimba, Bells or Gentle (picking one plays a preview). A "Ring until I tap" switch keeps it going until the card is tapped. Choices are remembered.

## Builder's calls

- Stopwatch mode: the sand runs through once a minute and starts again, so it still moves.
- "Ring until I tap" stops on any tap on the card, and on its own after 2 minutes so it can't ring forever.
- The old `beep()` stays for the other tools that use it (Champions, games).
- Sounds are synthesised with Web Audio (no files, works offline), through a compressor so they are loud without clipping.

## Tasks

1. `timer-logic.js` (UMD) + `tests/timer-logic.test.js`: `fmt(secs)`, `sandFraction(mode, ms, totalMs)`, `sandShape(f)` → `{ level, dip, mound, peak }`, `SOUNDS` (`chimes`, `marimba`, `bells`, `gentle`), `notes(name)` → `[{ t, f, dur, gain, partials }]`, `length(name)`.
2. `app.js` Timer: bare card, SVG sand timer drawn from `sandShape`, sound player using `notes()`, ⋯ menu, ring-until-tap. Default size 340×196, minH 110.
3. `styles.css`: `.tm*` styles sized from one unit `--u: min(1cqh, .57cqw)`; old `.tmain/.tbtns/.tpresets/.tclock` removed.
4. `index.html` script tag, `sw.js` CORE + VERSION bump to v44.
5. Check in the browser at 1280×720: small, default and large sizes; countdown, pause, reset, presets, stopwatch, each sound, ring until tap; an old saved Timer window comes back as the new card.
