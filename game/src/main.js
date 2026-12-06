// main.js — the game loop: one frame at a time, paint the scene, keep the HUD true.
// This is the file index.html loads; everything else is a module it pulls in.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { freshState } from './state.js';
import { paintScene } from './art.js';
import { bindInput, refreshHud } from './input.js';
import { shotFromUrl, stageShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const state = freshState();

// A staged screenshot freezes the clock so the beam and the fog hold still.
const shot = shotFromUrl();
const frozenNow = shot ? 1200 : null;

function frame(now) {
  const t = frozenNow !== null ? frozenNow : now;
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  paintScene(ctx, state, t);
  if (frozenNow === null) requestAnimationFrame(frame);
}

// The first paint happens at once, so a screenshot never catches a blank frame.
bindInput(canvas, state);
refreshHud(state);
if (shot) {
  // A staged shot hides the page chrome so the frame is the game itself.
  document.body.classList.add('shot-mode');
  stageShot(state, shot);
  refreshHud(state);
}
frame(frozenNow !== null ? frozenNow : performance.now());

// Exposed for play-testing in the browser console, and for the screenshot run.
window.__game = { state, canvas };
window.__shotReady = window.__shotReady || false;
