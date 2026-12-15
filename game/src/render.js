// BLINK scene renderer: three living dioramas drawn procedurally on canvas.
// Each scene is drawn twice per frame (left and right picture) with a
// `variant` flag flipping exactly the differences listed in config.js.
// Animation (cat tails, clock hands, fireflies, rain, steam) is a pure
// function of time `t`, so a frozen t renders a byte-stable screenshot.

import { PANEL_H, PANEL_W } from './config.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawCat(ctx, x, y, scale, t, eyesOpen, fur, belly) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // tail flicks on a slow sine; it never covers the eyes difference
  const flick = Math.sin(t * 2.2) * 10;
  ctx.strokeStyle = fur;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, 34);
  ctx.quadraticCurveTo(52, 30 + flick, 48, 4 + flick);
  ctx.stroke();
  ellipse(ctx, 0, 26, 30, 26, fur); // body
  ellipse(ctx, 0, 34, 16, 15, belly);
  circle(ctx, 0, -6, 21, fur); // head
  ctx.fillStyle = fur;
  ctx.beginPath(); // ears
  ctx.moveTo(-19, -18); ctx.lineTo(-14, -34); ctx.lineTo(-4, -22); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(19, -18); ctx.lineTo(14, -34); ctx.lineTo(4, -22); ctx.closePath(); ctx.fill();
  if (eyesOpen) {
    circle(ctx, -8, -8, 3.4, '#1d2733');
    circle(ctx, 8, -8, 3.4, '#1d2733');
    circle(ctx, -7, -9.5, 1.2, '#ffffff');
    circle(ctx, 9, -9.5, 1.2, '#ffffff');
  } else {
    ctx.strokeStyle = '#1d2733';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(-8, -10, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(8, -10, 4.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.fillStyle = '#e77d95';
  ctx.beginPath();
  ctx.moveTo(-3, -1); ctx.lineTo(3, -1); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(29,39,51,0.55)';
  ctx.lineWidth = 1.4;
  [-1, 1].forEach((s) => {
    ctx.beginPath(); ctx.moveTo(s * 10, 0); ctx.lineTo(s * 24, -3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 10, 3); ctx.lineTo(s * 24, 4); ctx.stroke();
  });
  ctx.restore();
}

// ---------- Level 1: Morning Kitchen ----------
function drawKitchen(ctx, variant, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  wall.addColorStop(0, '#ffe9c4');
  wall.addColorStop(0.72, '#ffd9a0');
  wall.addColorStop(1, '#f7c98b');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // tiled floor
  ctx.fillStyle = '#e8b07d';
  ctx.fillRect(0, 478, PANEL_W, PANEL_H - 478);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++)
    if ((i + j) % 2 === 0) ctx.fillRect(i * 77, 478 + j * 55, 77, 55);

  // window with sun and hills
  rr(ctx, 222, 36, 172, 178, 10); ctx.fillStyle = '#8a5a33'; ctx.fill();
  const sky = ctx.createLinearGradient(0, 44, 0, 206);
  sky.addColorStop(0, '#aee3ff'); sky.addColorStop(1, '#e8fbff');
  ctx.save();
  ctx.beginPath(); ctx.rect(232, 46, 152, 158); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(232, 46, 152, 158);
  circle(ctx, 352, 84, 20, '#ffd93b');
  glow(ctx, 352, 84, 52, 'rgba(255,217,59,0.35)');
  ellipse(ctx, 280, 196, 90, 26, '#7ec850');
  ellipse(ctx, 350, 202, 80, 22, '#5db53f');
  ctx.restore();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(308, 46); ctx.lineTo(308, 204); ctx.stroke();
  // curtain: checks on the left picture, stripes on the right
  const curtain = (x, w) => {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, 40, w, 120); ctx.clip();
    ctx.fillStyle = '#ff8fa3'; ctx.fillRect(x, 40, w, 120);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    if (variant === 0) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++)
        if ((i + j) % 2 === 0) ctx.fillRect(x + i * (w / 4), 40 + j * 20, w / 4, 20);
    } else {
      for (let j = 0; j < 6; j++) if (j % 2 === 0) ctx.fillRect(x, 40 + j * 20, w, 10);
    }
    ctx.restore();
  };
  curtain(226, 34);
  curtain(356, 34);
  ctx.fillStyle = '#ff8fa3';
  ctx.fillRect(226, 36, 164, 16);

  // shelf with jars (middle jar missing on the right)
  ctx.fillStyle = '#a06a3b';
  ctx.fillRect(36, 142, 188, 10);
  const jar = (x, color) => {
    rr(ctx, x - 15, 98, 30, 44, 6); ctx.fillStyle = color; ctx.fill();
    ctx.fillStyle = '#7c4a21'; ctx.fillRect(x - 11, 90, 22, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x - 9, 104, 6, 30);
  };
  jar(72, '#f4a259');
  if (variant === 0) jar(125, '#5bc0eb');
  jar(178, '#9bc53d');

  // wall clock: 7:05 vs 7:35, second hand sweeps with t
  circle(ctx, 520, 105, 46, '#fffdf5');
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(520, 105, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5b3a1a';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillRect(520 + Math.sin(a) * 36 - 2, 105 - Math.cos(a) * 36 - 2, 4, 4);
  }
  const minute = variant === 0 ? 5 : 35;
  const hourA = ((7 + minute / 60) / 12) * Math.PI * 2;
  const minA = (minute / 60) * Math.PI * 2;
  const secA = ((t % 60) / 60) * Math.PI * 2;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(520, 105); ctx.lineTo(520 + Math.sin(hourA) * 22, 105 - Math.cos(hourA) * 22); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(520, 105); ctx.lineTo(520 + Math.sin(minA) * 34, 105 - Math.cos(minA) * 34); ctx.stroke();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(520, 105); ctx.lineTo(520 + Math.sin(secA) * 38, 105 - Math.cos(secA) * 38); ctx.stroke();

  // hanging plant
  ctx.strokeStyle = '#7c4a21'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(448, 0); ctx.lineTo(448, 34); ctx.stroke();
  rr(ctx, 430, 34, 36, 26, 5); ctx.fillStyle = '#c96f4a'; ctx.fill();
  ctx.fillStyle = '#4e9b47';
  [[448, 30], [432, 38], [464, 38], [440, 46], [456, 46]].forEach(([x, y]) => circle(ctx, x, y, 9, '#4e9b47'));

  // table with teapot (red vs teal), cups and bread
  ctx.fillStyle = '#b07a45';
  ctx.fillRect(196, 376, 224, 14);
  ctx.fillRect(212, 390, 12, 92);
  ctx.fillRect(392, 390, 12, 92);
  ctx.fillStyle = '#fff3e0';
  ctx.fillRect(196, 368, 224, 10);
  const potColor = variant === 0 ? '#e4572e' : '#17a2a8';
  ellipse(ctx, 308, 344, 42, 30, potColor);
  circle(ctx, 308, 316, 9, potColor);
  ctx.strokeStyle = potColor; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(272, 338); ctx.quadraticCurveTo(250, 330, 248, 318); ctx.stroke();
  ctx.beginPath(); ctx.arc(352, 340, 16, -0.9, 0.9); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ellipse(ctx, 294, 334, 10, 6, 'rgba(255,255,255,0.55)');
  [[240, '#5bc0eb'], [376, '#f4a259']].forEach(([x, c]) => {
    rr(ctx, x - 14, 348, 28, 20, 4); ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 14, 348, 28, 5);
  });
  ellipse(ctx, 308, 372, 30, 7, '#e8e3d5');
  ellipse(ctx, 308, 366, 20, 8, '#d99a4e');

  // chair; the cat sits on it only in the left picture
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(66, 398, 10, 120);
  ctx.fillRect(168, 398, 10, 120);
  ctx.fillRect(62, 462, 120, 12);
  ctx.fillRect(62, 398, 120, 10);
  ctx.fillStyle = '#a06a3b';
  ctx.fillRect(62, 474, 120, 12);
  if (variant === 0) drawCat(ctx, 122, 424, 1.05, t, true, '#f2a65a', '#ffe3c2');

  // rug and a small wall picture
  ellipse(ctx, 380, 532, 120, 26, '#d96c6c');
  ellipse(ctx, 380, 532, 86, 17, '#e88f8f');
  rr(ctx, 452, 240, 96, 72, 6); ctx.fillStyle = '#fffdf5'; ctx.fill();
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5; ctx.stroke();
  circle(ctx, 482, 264, 10, '#ffd93b');
  ellipse(ctx, 500, 296, 34, 12, '#7ec850');
}

// ---------- Level 2: Night Market Stall ----------
function drawMarket(ctx, variant, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, '#1b2450');
  sky.addColorStop(0.55, '#2c2a5e');
  sky.addColorStop(1, '#3d2b52');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rnd = seeded(42);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 60; i++) ctx.fillRect(rnd() * PANEL_W, rnd() * 240, 2, 2);
  circle(ctx, 560, 52, 22, '#f5f0d8');
  circle(ctx, 550, 46, 19, '#1b2450');

  // string lights; one bulb at (470, 74) is dark in the right picture
  const bulbRow = (yBase, sag, missingX) => {
    ctx.strokeStyle = 'rgba(20,16,40,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, yBase);
    ctx.quadraticCurveTo(PANEL_W / 2, yBase + sag * 2, PANEL_W + 10, yBase);
    ctx.stroke();
    const colors = ['#ffd93b', '#ff8fa3', '#7bf1d3', '#ffb35c', '#a5b4fc'];
    for (let i = 0; i <= 10; i++) {
      const x = 28 + i * 56;
      const y = yBase + sag * 2 * (1 - Math.pow((x - PANEL_W / 2) / (PANEL_W / 2), 2)) * 0.5 + 8;
      const dark = missingX !== null && Math.abs(x - missingX) <= 10;
      if (dark) {
        circle(ctx, x, y + 8, 6, '#3a3f5c');
      } else {
        const tw = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
        glow(ctx, x, y + 8, 20 * tw, 'rgba(255,220,120,0.30)');
        circle(ctx, x, y + 8, 6.5, colors[i % colors.length]);
      }
      ctx.fillStyle = '#14102e';
      ctx.fillRect(x - 2, y - 2, 4, 6);
    }
  };
  bulbRow(38, 34, variant === 1 ? 470 : null);
  bulbRow(108, 26, null);

  // big lantern: amber vs teal (state difference)
  const lanternColor = variant === 0 ? '#ffb340' : '#2fd8c8';
  const sway = Math.sin(t * 1.1) * 3;
  ctx.strokeStyle = '#14102e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(308, 0); ctx.lineTo(308 + sway, 76); ctx.stroke();
  glow(ctx, 308 + sway, 128, 92, variant === 0 ? 'rgba(255,179,64,0.40)' : 'rgba(47,216,200,0.40)');
  ellipse(ctx, 308 + sway, 128, 44, 52, lanternColor);
  ctx.strokeStyle = 'rgba(90,40,0,0.35)'; ctx.lineWidth = 2;
  [-26, -13, 0, 13, 26].forEach((dx) => {
    ctx.beginPath();
    ctx.ellipse(308 + sway, 128, Math.abs(dx) + 6, 52, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = '#8a3324';
  ctx.fillRect(308 + sway - 16, 72, 32, 9);
  ctx.fillRect(308 + sway - 16, 176, 32, 9);
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(308 + sway, 185); ctx.lineTo(308 + sway, 202); ctx.stroke();
  // two small side lanterns, same in both pictures
  [[170, '#ff8fa3'], [446, '#a5b4fc']].forEach(([x, c]) => {
    glow(ctx, x, 150, 40, 'rgba(255,200,160,0.25)');
    ellipse(ctx, x, 150, 20, 25, c);
  });

  // hanging sign: MIE vs NASI
  ctx.strokeStyle = '#14102e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(60, 108); ctx.lineTo(60, 124); ctx.moveTo(160, 108); ctx.lineTo(160, 124); ctx.stroke();
  rr(ctx, 40, 124, 140, 52, 8); ctx.fillStyle = '#fff3d6'; ctx.fill();
  ctx.strokeStyle = '#8a3324'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#8a3324';
  ctx.font = '900 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(variant === 0 ? 'MIE' : 'NASI', 110, 152);

  // stall awning and counter
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e4572e' : '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(60 + i * 62, 236);
    ctx.lineTo(60 + (i + 1) * 62, 236);
    ctx.lineTo(48 + (i + 1) * 62, 264);
    ctx.lineTo(48 + i * 62, 264);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5b3a1a';
  ctx.fillRect(66, 262, 10, 132);
  ctx.fillRect(540, 262, 10, 132);
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(56, 392, 504, 16);
  ctx.fillStyle = '#7d4f2c';
  ctx.fillRect(56, 408, 504, 70);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 6; i++) ctx.fillRect(56 + i * 84, 408, 4, 70);

  // steaming pot left of the cat
  ellipse(ctx, 170, 378, 40, 14, '#39415e');
  rr(ctx, 132, 352, 76, 30, 8); ctx.fillStyle = '#4b5878'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  [0, 1, 2].forEach((i) => {
    const phase = (t * 0.7 + i * 0.33) % 1;
    ctx.globalAlpha = 0.75 * (1 - phase);
    ctx.beginPath();
    ctx.moveTo(150 + i * 20, 348 - phase * 34);
    ctx.quadraticCurveTo(142 + i * 20, 332 - phase * 34, 152 + i * 20, 318 - phase * 34);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // the stall cat: eyes open vs closed (state difference)
  drawCat(ctx, 308, 344, 1.15, t, variant === 0, '#8d99ae', '#e8ecf3');

  // paper umbrella on the right: dotted vs plain
  ctx.strokeStyle = '#5b3a1a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(520, 300); ctx.lineTo(520, 430); ctx.stroke();
  ctx.beginPath();
  ctx.arc(520, 302, 88, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#ff6b81'; ctx.fill();
  ctx.strokeStyle = 'rgba(120,20,40,0.4)'; ctx.lineWidth = 2;
  [-60, -30, 0, 30, 60].forEach((dx) => {
    ctx.beginPath(); ctx.moveTo(520, 216); ctx.lineTo(520 + dx, 300); ctx.stroke();
  });
  if (variant === 0) {
    ctx.fillStyle = '#ffffff';
    [[-56, 262], [-28, 242], [4, 232], [34, 246], [58, 268], [-8, 272], [24, 282]].forEach(([dx, y]) =>
      circle(ctx, 520 + dx, y, 7, '#ffffff'));
  }

  // ground and crates
  ctx.fillStyle = '#241a3d';
  ctx.fillRect(0, 478, PANEL_W, PANEL_H - 478);
  const crate = (x, y) => {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x, y, 150, 66);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(x, y + 20, 150, 5);
    ctx.fillRect(x, y + 42, 150, 5);
  };
  crate(52, 492); // apples, same in both
  [[84, 486], [118, 480], [152, 486], [100, 470], [136, 468]].forEach(([x, y]) => {
    circle(ctx, x, y, 15, '#e63946');
    circle(ctx, x - 5, y - 5, 4, 'rgba(255,255,255,0.6)');
  });
  crate(426, 492); // oranges: five vs four
  const orange = (x, y) => {
    circle(ctx, x, y, 16, '#ff9f1c');
    circle(ctx, x - 5, y - 6, 4, 'rgba(255,255,255,0.55)');
    ellipse(ctx, x + 6, y - 15, 6, 3, '#57a773');
  };
  orange(458, 488); orange(494, 490); orange(530, 488); orange(476, 468);
  if (variant === 0) orange(512, 466);

  // price tag on the counter front: 10 vs 12
  ctx.save();
  ctx.translate(308, 508);
  ctx.rotate(-0.06);
  rr(ctx, -34, -24, 68, 48, 8); ctx.fillStyle = '#fff7ae'; ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, 0, -15, 4, '#ffffff');
  ctx.fillStyle = '#5b4a00';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(variant === 0 ? '10' : '12', 0, 4);
  ctx.restore();
}

// ---------- Level 3: Rainy Garden at Dusk ----------
function drawGarden(ctx, variant, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, '#35506e');
  sky.addColorStop(0.5, '#4a6b7c');
  sky.addColorStop(1, '#5d7d6a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ellipse(ctx, 308, 216, 320, 38, 'rgba(255,183,120,0.12)'); // dusk glow

  // distant house; its window is lit vs dark
  ctx.fillStyle = '#3c4a63';
  ctx.fillRect(452, 108, 124, 92);
  ctx.fillStyle = '#2c3850';
  ctx.beginPath();
  ctx.moveTo(442, 110); ctx.lineTo(514, 66); ctx.lineTo(586, 110); ctx.closePath(); ctx.fill();
  rr(ctx, 496, 104, 34, 38, 3);
  ctx.fillStyle = variant === 0 ? '#ffd93b' : '#222c3f';
  ctx.fill();
  if (variant === 0) glow(ctx, 513, 123, 46, 'rgba(255,217,59,0.45)');
  ctx.strokeStyle = '#1d2733'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(513, 104); ctx.lineTo(513, 142); ctx.stroke();
  ctx.fillStyle = '#2c3850';
  ctx.fillRect(540, 150, 24, 50);

  // stone lantern, always lit
  glow(ctx, 196, 268, 44, 'rgba(255,200,120,0.35)');
  ctx.fillStyle = '#7d8aa0';
  ctx.fillRect(188, 282, 16, 44);
  rr(ctx, 180, 252, 32, 30, 4); ctx.fillStyle = '#8fa0b8'; ctx.fill();
  circle(ctx, 196, 267, 8, '#ffd98a');
  ctx.fillStyle = '#6d7d95';
  ctx.beginPath(); ctx.moveTo(172, 254); ctx.lineTo(196, 238); ctx.lineTo(220, 254); ctx.closePath(); ctx.fill();

  // signpost: arrow points left vs right
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(106, 268, 12, 120);
  ctx.fillStyle = '#a06a3b';
  ctx.beginPath();
  if (variant === 0) {
    ctx.moveTo(64, 290); ctx.lineTo(150, 290); ctx.lineTo(150, 314); ctx.lineTo(64, 314); ctx.lineTo(48, 302);
  } else {
    ctx.moveTo(74, 290); ctx.lineTo(160, 290); ctx.lineTo(176, 302); ctx.lineTo(160, 314); ctx.lineTo(74, 314);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('POND', 112, 303);

  // bench with a leaning umbrella: yellow vs purple
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(386, 392, 124, 10);
  ctx.fillRect(386, 362, 124, 8);
  ctx.fillRect(392, 402, 10, 34);
  ctx.fillRect(494, 402, 10, 34);
  const umbColor = variant === 0 ? '#ffd93b' : '#9b5de5';
  ctx.strokeStyle = '#4a3620'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(442, 392); ctx.lineTo(442, 322); ctx.stroke();
  ctx.beginPath();
  ctx.arc(442, 324, 62, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = umbColor; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  [-40, -14, 14, 40].forEach((dx) => {
    ctx.beginPath(); ctx.moveTo(442, 264); ctx.lineTo(442 + dx, 322); ctx.stroke();
  });

  // grass
  ctx.fillStyle = '#4e7d4a';
  ctx.fillRect(0, 420, PANEL_W, PANEL_H - 420);
  const rnd = seeded(7);
  ctx.strokeStyle = '#5f9455';
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = rnd() * PANEL_W;
    const y = 428 + rnd() * 140;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 10); ctx.stroke();
  }

  // pond with lily pads: three vs two
  ellipse(ctx, 308, 516, 210, 58, '#3d7ea6');
  ellipse(ctx, 308, 508, 196, 48, '#4d93bd');
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  [0, 1].forEach((i) => {
    const ph = (t * 0.4 + i * 0.5) % 1;
    ctx.globalAlpha = 0.5 * (1 - ph);
    ctx.beginPath();
    ctx.ellipse(220 + i * 160, 520, 16 + ph * 26, 5 + ph * 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
  const pad = (x, y) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 30, 12, 0, 0.5, Math.PI * 2 - 0.5);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = '#57a773';
    ctx.fill();
  };
  pad(232, 500);
  if (variant === 0) pad(308, 518);
  pad(384, 498);

  // frog on a pad: eyes open vs closed (state difference)
  pad(112, 492);
  ellipse(ctx, 112, 472, 26, 18, '#6abe30');
  circle(ctx, 96, 452, 9, '#6abe30');
  circle(ctx, 128, 452, 9, '#6abe30');
  if (variant === 0) {
    circle(ctx, 96, 452, 5, '#ffffff'); circle(ctx, 96, 452, 2.6, '#1d2733');
    circle(ctx, 128, 452, 5, '#ffffff'); circle(ctx, 128, 452, 2.6, '#1d2733');
  } else {
    ctx.strokeStyle = '#2f5d1a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(96, 450, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(128, 450, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.strokeStyle = '#2f5d1a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(112, 468, 10, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  ellipse(ctx, 84, 486, 12, 6, '#5aa92b');
  ellipse(ctx, 140, 486, 12, 6, '#5aa92b');

  // flower bed; the hero flower is bloomed vs budded (state difference)
  ellipse(ctx, 500, 516, 96, 34, '#5d4630');
  const smallFlower = (x, y, c) => {
    ctx.strokeStyle = '#3f7d3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.lineTo(x, y); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(a) * 7, y + Math.sin(a) * 7, 5, c);
    }
    circle(ctx, x, y, 4, '#ffd93b');
  };
  smallFlower(448, 492, '#f15bb5');
  smallFlower(552, 498, '#fee440');
  smallFlower(478, 520, '#ffffff');
  ctx.strokeStyle = '#3f7d3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(502, 512); ctx.lineTo(502, 478); ctx.stroke();
  if (variant === 0) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, 502 + Math.cos(a) * 13, 466 + Math.sin(a) * 13, 10, 7, '#ff5d8f');
    }
    circle(ctx, 502, 466, 8, '#ffd93b');
  } else {
    ellipse(ctx, 502, 466, 9, 15, '#ff8fab');
    ctx.strokeStyle = '#d94f70'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(502, 454); ctx.lineTo(502, 478); ctx.stroke();
    ellipse(ctx, 494, 482, 7, 4, '#57a773');
    ellipse(ctx, 510, 482, 7, 4, '#57a773');
  }

  // fireflies: six vs four, drifting on seeded paths
  const flies = [
    [272, 238], [308, 262], [344, 240], [288, 282], [330, 284], [308, 226],
  ];
  const count = variant === 0 ? 6 : 4;
  for (let i = 0; i < count; i++) {
    const [bx, by] = flies[i];
    const x = bx + Math.sin(t * 0.9 + i * 2.1) * 8;
    const y = by + Math.cos(t * 1.2 + i * 1.6) * 6;
    const pulse = 0.65 + 0.35 * Math.sin(t * 2.4 + i * 1.9);
    glow(ctx, x, y, 22 * pulse, 'rgba(255,240,150,0.55)');
    circle(ctx, x, y, 3.6, '#fff7ae');
  }

  // rain streaks, seeded so a frozen t is stable
  const rain = seeded(99);
  ctx.strokeStyle = 'rgba(200,225,255,0.5)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 70; i++) {
    const bx = rain() * PANEL_W;
    const by = rain() * PANEL_H;
    const y = (by + t * 260) % PANEL_H;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.lineTo(bx - 4, y + 14);
    ctx.stroke();
  }
}

const SCENES = { kitchen: drawKitchen, market: drawMarket, garden: drawGarden };

export function drawScene(ctx, levelId, variant, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PANEL_W, PANEL_H);
  ctx.clip();
  SCENES[levelId](ctx, variant, t);
  ctx.restore();
}

// Found marker: bold ring plus a check badge, drawn on both pictures.
export function drawFoundMarker(ctx, x, y, radius, pop) {
  const r = radius * (0.85 + 0.15 * pop);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  circle(ctx, bx, by, 13, '#22c55e');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5);
  ctx.stroke();
}

// Hint pulse: a soft breathing ring around one unfound difference.
export function drawHintPulse(ctx, x, y, radius, phase) {
  const r = radius + 8 + Math.sin(phase * Math.PI * 2) * 5;
  ctx.globalAlpha = 0.55 + 0.35 * Math.sin(phase * Math.PI * 2);
  ctx.strokeStyle = '#ffd93b';
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 7]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  glow(ctx, x, y, r + 16, 'rgba(255,217,59,0.25)');
}
