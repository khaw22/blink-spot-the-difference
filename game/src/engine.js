// BLINK pure game logic: hit-testing, scoring, stars, level state.
// No DOM and no canvas here, so the balance sim can drive the real rules
// headlessly and the browser shell stays a thin view over this state.

import {
  HINTS_PER_LEVEL,
  HINT_COST,
  LEVELS,
  LEVEL_SECONDS,
  POINTS_PER_FIND,
  TIME_BONUS_PER_SECOND,
  WRONG_CLICK_SECONDS,
} from './config.js';

export function createRun() {
  return {
    levelIndex: 0,
    totalScore: 0,
    totalStars: 0,
    level: freshLevel(0),
    phase: 'playing', // playing | levelComplete | timeUp | finished
  };
}

export function freshLevel(levelIndex) {
  return {
    found: new Set(),
    secondsLeft: LEVEL_SECONDS,
    hintsLeft: HINTS_PER_LEVEL,
    hintsUsed: 0,
    mistakes: 0,
    score: 0,
    hintTarget: null,
    hintUntil: 0,
  };
}

// Nearest unfound difference whose circle contains (x, y), else -1.
// Already-found spots return -2 so the shell can ignore the click quietly.
export function hitTest(level, levelState, x, y) {
  let best = -1;
  let bestDist = Infinity;
  level.differences.forEach((d, i) => {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= level.radius && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best === -1) return -1;
  return levelState.found.has(best) ? -2 : best;
}

export function clickPanel(run, x, y, now) {
  if (run.phase !== 'playing') return 'ignored';
  const level = LEVELS[run.levelIndex];
  const hit = hitTest(level, run.level, x, y);
  if (hit === -2) return 'already';
  if (hit === -1) {
    run.level.mistakes += 1;
    run.level.secondsLeft = Math.max(0, run.level.secondsLeft - WRONG_CLICK_SECONDS);
    if (run.level.secondsLeft <= 0) run.phase = 'timeUp';
    return 'wrong';
  }
  run.level.found.add(hit);
  run.level.score += POINTS_PER_FIND;
  if (run.level.hintTarget === hit) run.level.hintTarget = null;
  if (run.level.found.size >= level.differences.length) finishLevel(run);
  return 'found';
}

export function useHint(run, now) {
  if (run.phase !== 'playing') return null;
  const level = LEVELS[run.levelIndex];
  if (run.level.hintsLeft <= 0) return null;
  const unfound = level.differences
    .map((d, i) => i)
    .filter((i) => !run.level.found.has(i));
  if (unfound.length === 0) return null;
  run.level.hintsLeft -= 1;
  run.level.hintsUsed += 1;
  run.level.score = Math.max(0, run.level.score - HINT_COST);
  run.level.hintTarget = unfound[0];
  run.level.hintUntil = now + 2;
  return run.level.hintTarget;
}

export function tick(run, dtSeconds) {
  if (run.phase !== 'playing') return;
  run.level.secondsLeft = Math.max(0, run.level.secondsLeft - dtSeconds);
  if (run.level.secondsLeft <= 0) run.phase = 'timeUp';
}

export function starsFor(levelState) {
  if (levelState.hintsUsed === 0 && levelState.mistakes <= 1) return 3;
  if (levelState.mistakes <= 3) return 2;
  return 1;
}

export function levelBreakdown(run) {
  const level = LEVELS[run.levelIndex];
  const findPoints = run.level.found.size * POINTS_PER_FIND;
  const hintPoints = -run.level.hintsUsed * HINT_COST;
  const timeBonus = Math.floor(run.level.secondsLeft) * TIME_BONUS_PER_SECOND;
  return {
    findPoints,
    hintPoints,
    timeBonus,
    mistakes: run.level.mistakes,
    stars: starsFor(run.level),
    total: Math.max(0, findPoints + hintPoints) + timeBonus,
    foundCount: run.level.found.size,
    totalCount: level.differences.length,
  };
}

function finishLevel(run) {
  const b = levelBreakdown(run);
  run.level.score = b.total;
  run.totalScore += b.total;
  run.totalStars += b.stars;
  run.phase = run.levelIndex >= LEVELS.length - 1 ? 'finished' : 'levelComplete';
}

export function nextLevel(run) {
  if (run.levelIndex >= LEVELS.length - 1) return;
  run.levelIndex += 1;
  run.level = freshLevel(run.levelIndex);
  run.phase = 'playing';
}

export function retryLevel(run) {
  run.level = freshLevel(run.levelIndex);
  run.phase = 'playing';
}
