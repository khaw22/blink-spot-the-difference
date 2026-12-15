// BLINK — The Room That Changes: level data and difference tables.
// Panel-local coordinates: each picture is 616 x 588 units, origin top-left.
// A difference is a circle the player can click on either picture; `state`
// marks differences of living state (a lantern's colour, a cat's eyes)
// rather than of missing pixels.

export const PANEL_W = 616;
export const PANEL_H = 588;
export const LEVEL_SECONDS = 120;
export const POINTS_PER_FIND = 100;
export const HINT_COST = 25;
export const WRONG_CLICK_SECONDS = 5;
export const TIME_BONUS_PER_SECOND = 2;
export const HINTS_PER_LEVEL = 3;

export const LEVELS = [
  {
    id: 'kitchen',
    name: 'Level 1 · Morning Kitchen',
    radius: 34,
    differences: [
      { id: 'clock', x: 520, y: 105, label: 'The clock tells a different time' },
      { id: 'teapot', x: 308, y: 338, label: 'The teapot changed colour' },
      { id: 'cat', x: 122, y: 448, label: 'The cat left the chair' },
      { id: 'jar', x: 125, y: 118, label: 'A jar vanished from the shelf' },
      { id: 'curtain', x: 243, y: 102, label: 'The curtain pattern changed' },
    ],
  },
  {
    id: 'market',
    name: 'Level 2 · Night Market',
    radius: 30,
    differences: [
      { id: 'lantern', x: 308, y: 128, state: true, label: 'The big lantern burns a different colour' },
      { id: 'sign', x: 110, y: 150, label: 'The stall sign says something else' },
      { id: 'oranges', x: 500, y: 468, label: 'One orange is missing' },
      { id: 'umbrella', x: 520, y: 272, label: 'The umbrella lost its spots' },
      { id: 'cateyes', x: 308, y: 332, state: true, label: 'The cat opened its eyes' },
      { id: 'bulb', x: 470, y: 74, label: 'A string-light bulb went out' },
      { id: 'pricetag', x: 308, y: 508, label: 'The price tag changed' },
    ],
  },
  {
    id: 'garden',
    name: 'Level 3 · Rainy Garden',
    radius: 26,
    differences: [
      { id: 'frog', x: 112, y: 468, state: true, label: 'The frog closed its eyes' },
      { id: 'flower', x: 502, y: 472, state: true, label: 'The flower bloomed' },
      { id: 'fireflies', x: 308, y: 258, label: 'Two fireflies drifted away' },
      { id: 'window', x: 512, y: 122, label: 'The house window went dark' },
      { id: 'gardenumbrella', x: 442, y: 322, label: 'The umbrella changed colour' },
      { id: 'signpost', x: 112, y: 302, label: 'The signpost points the other way' },
      { id: 'lily', x: 308, y: 514, label: 'A lily pad sank' },
    ],
  },
];
