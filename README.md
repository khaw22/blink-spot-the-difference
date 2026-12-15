# BLINK — The Room That Changes

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/khaw22/blink-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/khaw22/blink-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme)

**Two pictures. One room. It blinked — did you?**

BLINK is an original spot-the-difference game about living rooms that
quietly change while you watch: a cat flicks its tail, a clock's second
hand sweeps, steam curls from a market pot, rain falls on a garden pond.
Somewhere inside that living scene, a handful of things are different
between the two pictures — and two of them in the later levels are
differences of *state*: a lantern burning amber instead of teal, a cat
with its eyes open instead of closed, a flower bloomed instead of
budded. You hunt states, not just missing pixels. It was built for the
make.fun bounty
["Make the best spot the difference game"](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme).

## How a level plays

1. **Compare** — two near-identical pictures sit side by side (Picture A
   and Picture B), both alive: tails flick, fireflies drift, rain falls.
   The animation never hides a difference; clicking the object whose
   state differs always counts, whatever the animation phase.
2. **Click either picture** — a correct click rings the difference on
   *both* pictures with a check badge, chimes, and scores +100. A wrong
   click shakes the panel, buzzes, and costs 5 seconds.
3. **Race the clock** — 120 seconds per level. The HUD always shows how
   many you have found, how many remain, the time left, your score, and
   your hints.
4. **Spend hints wisely** — 3 hints per level (button or H): a soft
   golden pulse breathes around one unfound difference for 2 seconds,
   for −25 points.
5. **Earn stars** — finish a level for a time bonus (2 points per second
   left) and up to 3 stars: 3 for no hints and at most one mistake.

## The three rooms

- **Level 1 · Morning Kitchen** (5 differences) — a warm tutorial:
  a clock telling a different time, a teapot that changed colour, a cat
  that left its chair, a missing jar, a curtain that swapped checks for
  stripes.
- **Level 2 · Night Market** (7 differences) — lantern light and steam:
  the big lantern's colour, the stall sign, a missing orange, a
  spotless umbrella, the cat's eyes, a dark string-light bulb, a price
  tag that crept up.
- **Level 3 · Rainy Garden** (7 differences) — dusk and rain: the
  frog's eyes, a bloomed flower, two fireflies gone, a dark house
  window, a purple umbrella, a signpost pointing the other way, a sunk
  lily pad.

Pause with P, restart a level with R, mute with M. Your best score is
kept in the browser. Sound is a tiny WebAudio synth — no audio files,
no network, no libraries: the whole game is hand-drawn canvas code.

## Run it

Serve the `game/` folder with any static server and open `index.html`,
or run the entry program, which copies `game/` and `screenshots/` to
the output directory and writes the dossier:

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built by an AI agent for make.fun.
