// art.js — paints the whole scene on the canvas: dusk sky, sea, fog, the cliff,
// the lighthouse, the apprentice, the hotspots and the lamp beam.
// Every picture in the game is drawn here in code; the game loads no image file.

import { APPRENTICE, CANVAS_HEIGHT, CANVAS_WIDTH, HOTSPOTS } from './config.js';

const GROUND_Y = 640;
const LAMP = { x: 936, y: 122 };

// A tiny seeded random so the stars sit in the same places every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rand = mulberry32(20261207);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: rand() * CANVAS_WIDTH,
      y: rand() * 420,
      r: 0.6 + rand() * 1.6,
      tw: rand() * Math.PI * 2,
    });
  }
  return stars;
})();

const GULLS = [
  { x: 240, y: 150, s: 1 },
  { x: 330, y: 110, s: 0.8 },
  { x: 420, y: 190, s: 0.9 },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function paintSky(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, 540);
  sky.addColorStop(0, '#1b2340');
  sky.addColorStop(0.45, '#3a3a63');
  sky.addColorStop(0.75, '#8a5570');
  sky.addColorStop(1, '#e08a54');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 540);
  for (const star of STARS) {
    const a = 0.35 + 0.55 * Math.abs(Math.sin(now / 1400 + star.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function paintMoon(ctx) {
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(1120, 120, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 234, 208, 0.25)';
  ctx.beginPath();
  ctx.arc(1120, 120, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3d3ae';
  ctx.beginPath();
  ctx.arc(1106, 108, 8, 0, Math.PI * 2);
  ctx.arc(1132, 132, 6, 0, Math.PI * 2);
  ctx.fill();
}

export function paintSea(ctx, now) {
  const sea = ctx.createLinearGradient(0, 520, 0, 660);
  sea.addColorStop(0, '#b06a52');
  sea.addColorStop(0.4, '#5d4a68');
  sea.addColorStop(1, '#2c3352');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 520, CANVAS_WIDTH, 150);
  // Moon road and slow wave lines.
  ctx.fillStyle = 'rgba(247, 234, 208, 0.20)';
  for (let i = 0; i < 7; i++) {
    const y = 536 + i * 16;
    const wob = Math.sin(now / 900 + i * 1.7) * 14;
    ctx.fillRect(1060 + wob, y, 130 - i * 10, 3);
  }
  ctx.strokeStyle = 'rgba(255, 220, 180, 0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 552 + i * 20;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 32) {
      const yy = y + Math.sin(x / 90 + now / 1100 + i * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

export function paintFog(ctx, now) {
  ctx.fillStyle = 'rgba(214, 205, 214, 0.16)';
  const bands = [
    { y: 470, w: 620, drift: 26 },
    { y: 540, w: 760, drift: -18 },
    { y: 610, w: 540, drift: 34 },
  ];
  for (const [i, band] of bands.entries()) {
    const x = 180 + i * 260 + Math.sin(now / 5200 + i * 2.1) * band.drift;
    ctx.beginPath();
    ctx.ellipse(x, band.y, band.w / 2, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintCliff(ctx) {
  ctx.fillStyle = '#3d3348';
  ctx.beginPath();
  ctx.moveTo(0, 668);
  ctx.lineTo(430, 648);
  ctx.lineTo(640, 622);
  ctx.lineTo(830, 606);
  ctx.lineTo(1000, 600);
  ctx.lineTo(1280, 618);
  ctx.lineTo(1280, CANVAS_HEIGHT);
  ctx.lineTo(0, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fill();
  // Rock shading and tufts of grass on the cliff top.
  ctx.fillStyle = '#332b3e';
  ctx.beginPath();
  ctx.moveTo(0, 700);
  ctx.lineTo(520, 668);
  ctx.lineTo(1280, 648);
  ctx.lineTo(1280, CANVAS_HEIGHT);
  ctx.lineTo(0, CANVAS_HEIGHT);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a4a5e';
  ctx.lineWidth = 3;
  for (const [x, y] of [[180, 652], [420, 640], [700, 612], [1120, 606]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8, y - 12);
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 16, y - 14);
    ctx.moveTo(x + 20, y);
    ctx.lineTo(x + 26, y - 10);
    ctx.stroke();
  }
}

export function paintLighthouse(ctx, lampLit, now) {
  // Tower: a tapered cream tower with rust-red bands, standing on the cliff.
  const tower = ctx.createLinearGradient(860, 0, 1010, 0);
  tower.addColorStop(0, '#d8c9a8');
  tower.addColorStop(0.5, '#f2e6c8');
  tower.addColorStop(1, '#c9b48c');
  ctx.fillStyle = tower;
  ctx.beginPath();
  ctx.moveTo(884, 186);
  ctx.lineTo(988, 186);
  ctx.lineTo(1008, 604);
  ctx.lineTo(864, 604);
  ctx.closePath();
  ctx.fill();
  // Rust-red bands.
  ctx.fillStyle = '#a34a3a';
  ctx.fillRect(876, 300, 120, 34);
  ctx.fillRect(870, 452, 132, 34);
  // Gallery platform under the lamp room.
  ctx.fillStyle = '#2e2a33';
  ctx.fillRect(856, 178, 160, 12);
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 3;
  for (let x = 862; x <= 1006; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 178);
    ctx.lineTo(x, 158);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(856, 158);
  ctx.lineTo(1016, 158);
  ctx.stroke();
  paintLampRoom(ctx, lampLit, now);
  // Door at the tower base, and a small round window.
  ctx.fillStyle = '#4a3430';
  ctx.beginPath();
  ctx.arc(936, 240, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 140, 0.85)';
  ctx.beginPath();
  ctx.arc(936, 240, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c28';
  roundRect(ctx, 912, 520, 48, 84, 22);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(952, 562, 3, 0, Math.PI * 2);
  ctx.fill();
}

export function paintLampRoom(ctx, lampLit, now) {
  // Dome roof.
  ctx.fillStyle = '#2e2a33';
  ctx.beginPath();
  ctx.moveTo(876, 84);
  ctx.quadraticCurveTo(936, 40, 996, 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(936, 46, 5, 0, Math.PI * 2);
  ctx.fill();
  // Glass room: dark when unlit, warm gold when lit.
  const glow = lampLit ? 0.55 + 0.25 * Math.sin(now / 300) : 0.12;
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#3a3f52';
  ctx.fillRect(884, 88, 104, 72);
  ctx.fillStyle = `rgba(255, 214, 130, ${glow})`;
  ctx.beginPath();
  ctx.arc(936, 124, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 4;
  ctx.strokeRect(884, 88, 104, 72);
  ctx.beginPath();
  ctx.moveTo(936, 88);
  ctx.lineTo(936, 160);
  ctx.moveTo(910, 88);
  ctx.lineTo(910, 160);
  ctx.moveTo(962, 88);
  ctx.lineTo(962, 160);
  ctx.stroke();
  if (lampLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(936, 124, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function paintBeam(ctx, now, frozenAngle) {
  const angle = frozenAngle !== undefined ? frozenAngle : -0.5 + 0.45 * Math.sin(now / 2400);
  const cx = LAMP.x;
  const cy = LAMP.y;
  const len = 900;
  const spread = 0.16;
  const beam = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
  beam.addColorStop(0, 'rgba(255, 232, 160, 0.55)');
  beam.addColorStop(1, 'rgba(255, 232, 160, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(angle - spread) * len, cy + Math.sin(angle - spread) * len);
  ctx.lineTo(cx + Math.cos(angle + spread) * len, cy + Math.sin(angle + spread) * len);
  ctx.closePath();
  ctx.fill();
}

export function paintTelescope(ctx) {
  // Brass telescope on a wooden tripod, standing on the headland.
  ctx.strokeStyle = '#5a4230';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(203, 560);
  ctx.lineTo(178, 648);
  ctx.moveTo(203, 560);
  ctx.lineTo(228, 648);
  ctx.moveTo(203, 560);
  ctx.lineTo(203, 650);
  ctx.stroke();
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.moveTo(140, 540);
  ctx.lineTo(262, 512);
  ctx.lineTo(268, 532);
  ctx.lineTo(146, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(254, 508, 22, 26);
  ctx.fillStyle = '#e8d9a0';
  ctx.beginPath();
  ctx.arc(142, 550, 10, 0, Math.PI * 2);
  ctx.fill();
}

export function paintChest(ctx, open) {
  // An old wooden chest with iron bands, beside the lighthouse door.
  ctx.fillStyle = '#6b4a2f';
  roundRect(ctx, 626, 636, 112, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#54371f';
  ctx.beginPath();
  ctx.moveTo(626, 644);
  ctx.quadraticCurveTo(682, 606, 738, 644);
  ctx.lineTo(738, 652);
  ctx.lineTo(626, 652);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a3f52';
  ctx.fillRect(626, 660, 112, 6);
  ctx.fillRect(676, 636, 8, 62);
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(676, 664, 10, 14);
  if (open) {
    ctx.fillStyle = 'rgba(255, 220, 140, 0.35)';
    ctx.beginPath();
    ctx.moveTo(630, 640);
    ctx.quadraticCurveTo(682, 596, 734, 640);
    ctx.closePath();
    ctx.fill();
  }
}

export function paintApprentice(ctx, now) {
  // 小满, the apprentice: dark blue coat, red scarf, a little lantern in hand.
  const x = APPRENTICE.x;
  const feet = GROUND_Y;
  const bob = Math.sin(now / 700) * 1.5;
  // Lantern glow.
  ctx.fillStyle = 'rgba(255, 214, 130, 0.28)';
  ctx.beginPath();
  ctx.arc(x + 34, feet - 58 + bob, 30, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = '#2c3a5e';
  ctx.beginPath();
  ctx.moveTo(x - 16, feet - 58 + bob);
  ctx.quadraticCurveTo(x - 20, feet - 96 + bob, x - 8, feet - 100 + bob);
  ctx.lineTo(x + 10, feet - 100 + bob);
  ctx.quadraticCurveTo(x + 20, feet - 94 + bob, x + 16, feet - 58 + bob);
  ctx.lineTo(x + 20, feet);
  ctx.lineTo(x - 20, feet);
  ctx.closePath();
  ctx.fill();
  // Head and hair bun.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x + 1, feet - 112 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2a33';
  ctx.beginPath();
  ctx.arc(x + 1, feet - 116 + bob, 13, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 1, feet - 128 + bob, 5, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 10, feet - 100 + bob);
  ctx.quadraticCurveTo(x + 2, feet - 96 + bob, x + 12, feet - 100 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 10, feet - 98 + bob);
  ctx.quadraticCurveTo(x + 22, feet - 84 + bob, x + 18, feet - 72 + bob);
  ctx.stroke();
  // Little lantern in the hand.
  ctx.fillStyle = '#3a2c28';
  ctx.fillRect(x + 26, feet - 66 + bob, 16, 20);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x + 29, feet - 63 + bob, 10, 14);
}

export function paintGulls(ctx, now) {
  ctx.strokeStyle = 'rgba(30, 30, 44, 0.8)';
  ctx.lineWidth = 2;
  for (const gull of GULLS) {
    const flap = Math.sin(now / 300 + gull.x) * 4;
    const x = gull.x + Math.sin(now / 4000 + gull.x) * 12;
    const y = gull.y + Math.sin(now / 3000) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 10 * gull.s, y);
    ctx.quadraticCurveTo(x - 4 * gull.s, y - 5 * gull.s - flap, x, y);
    ctx.quadraticCurveTo(x + 4 * gull.s, y - 5 * gull.s - flap, x + 10 * gull.s, y);
    ctx.stroke();
  }
}

export function paintHotspotMarkers(ctx, state, now) {
  for (const spot of HOTSPOTS) {
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const active = state.hoveredHotspot === spot.id || state.focusedHotspot === spot.id;
    const pulse = 0.5 + 0.3 * Math.sin(now / 350);
    ctx.globalAlpha = active ? 0.95 : 0.55 + 0.25 * pulse;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = active ? 3 : 2;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, spot.x, spot.y, spot.w, spot.h, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // Golden sparkle at the hotspot's heart, so it reads as usable at a glance.
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(cx, cy, active ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Key chip: 1 / 2 / 3.
    ctx.fillStyle = 'rgba(20, 20, 34, 0.8)';
    roundRect(ctx, spot.x + 4, spot.y + 4, 22, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.key, spot.x + 15, spot.y + 16);
    // Label chip under the hotspot when it is active.
    if (active) {
      ctx.font = 'bold 15px sans-serif';
      const label = `${spot.label} · 按 ${spot.key}`;
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(20, 20, 34, 0.88)';
      roundRect(ctx, cx - w / 2, spot.y + spot.h + 6, w, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(label, cx, spot.y + spot.h + 20);
    }
  }
}

export function paintScopeView(ctx) {
  // Round telescope view: the fog-bound ship, seen through the lens.
  ctx.fillStyle = 'rgba(8, 10, 22, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const cx = CANVAS_WIDTH / 2;
  const cy = 380;
  const r = 300;
  const sea = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sea.addColorStop(0, '#8a7a80');
  sea.addColorStop(1, '#2c3352');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  // The ship in the fog: hull, masts, funnel, a row of lit portholes.
  ctx.fillStyle = '#1d2233';
  ctx.beginPath();
  ctx.moveTo(cx - 210, cy + 40);
  ctx.lineTo(cx + 210, cy + 40);
  ctx.lineTo(cx + 170, cy + 110);
  ctx.lineTo(cx - 170, cy + 110);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 60, cy - 60, 10, 100);
  ctx.fillRect(cx + 40, cy - 90, 10, 130);
  ctx.fillRect(cx + 90, cy - 30, 34, 70);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(cx - 150 + i * 48, cy + 66, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(214, 205, 214, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cx - 120, cy - 40, 150, 30, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 140, cy + 10, 170, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Ring and crosshair.
  ctx.strokeStyle = '#e8d9a0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 217, 160, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx - r + 26, cy);
  ctx.moveTo(cx + r - 26, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy - r + 26);
  ctx.moveTo(cx, cy + r - 26);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('望远镜 · 雾里的海雾号', cx, cy + r + 44);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = 'rgba(255, 233, 168, 0.85)';
  ctx.fillText('点一下任意处，收起望远镜', cx, cy + r + 72);
}

// The whole scene, in the order a painter would lay it down.
export function paintScene(ctx, state, now) {
  paintSky(ctx, now);
  paintMoon(ctx);
  paintSea(ctx, now);
  paintFog(ctx, now);
  paintGulls(ctx, now);
  paintCliff(ctx);
  paintTelescope(ctx);
  paintChest(ctx, state.chestOpen);
  paintLighthouse(ctx, state.lampLit, now);
  paintApprentice(ctx, now);
  if (state.lampLit) paintBeam(ctx, now, state.frozenBeamAngle);
  paintHotspotMarkers(ctx, state, now);
  if (state.scopeView) paintScopeView(ctx);
}
