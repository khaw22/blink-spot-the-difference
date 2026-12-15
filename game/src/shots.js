// BLINK frozen screenshot scenes. Each scene builds a genuine run state
// through the real engine (clicks and a hint, replayed), then freezes time
// so the capture is a real mid-game frame, identical on every render.

import { LEVELS } from './config.js';
import { clickPanel, createRun, nextLevel, useHint } from './engine.js';

export const FROZEN_TIME = 12.4;

function advanceTo(run, levelIndex) {
  while (run.levelIndex < levelIndex) {
    const level = LEVELS[run.levelIndex];
    level.differences.forEach((d) => clickPanel(run, d.x, d.y, 0));
    nextLevel(run);
  }
}

function findById(run, id) {
  const level = LEVELS[run.levelIndex];
  const d = level.differences.find((x) => x.id === id);
  clickPanel(run, d.x, d.y, 0);
}

export function buildShot(name) {
  const run = createRun();
  if (name === 'cover') {
    // Level 2 mid-play: the three largest differences found (lantern
    // colour, oranges, cat eyes), a hint pulse on the umbrella, 84s left.
    advanceTo(run, 1);
    findById(run, 'lantern');
    findById(run, 'oranges');
    findById(run, 'cateyes');
    useHint(run, FROZEN_TIME - 1);
    run.level.hintTarget = LEVELS[1].differences.findIndex((d) => d.id === 'umbrella');
    run.level.hintUntil = FROZEN_TIME + 1;
    run.level.secondsLeft = 84;
    run.totalScore = 0;
    return { run, t: FROZEN_TIME, foundAge: 0.9 };
  }
  if (name === 'kitchen') {
    findById(run, 'teapot');
    findById(run, 'clock');
    run.level.secondsLeft = 96;
    return { run, t: 7.2, foundAge: 0.9 };
  }
  if (name === 'garden') {
    advanceTo(run, 2);
    findById(run, 'frog');
    findById(run, 'window');
    findById(run, 'fireflies');
    findById(run, 'lily');
    run.level.secondsLeft = 61;
    run.level.mistakes = 1;
    return { run, t: 21.6, foundAge: 0.9 };
  }
  if (name === 'complete') {
    advanceTo(run, 1);
    const diffs = LEVELS[1].differences;
    diffs.slice(0, -1).forEach((d) => clickPanel(run, d.x, d.y, 0));
    run.level.secondsLeft = 47;
    const last = diffs[diffs.length - 1];
    clickPanel(run, last.x, last.y, 0);
    return { run, t: FROZEN_TIME, foundAge: 1 };
  }
  return { run, t: FROZEN_TIME, foundAge: 1 };
}
