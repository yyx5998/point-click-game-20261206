// shots.js — stages the game for its screenshots, and nothing else in play.
// ?shot=start shows the opening; ?shot=cover the fullest mid-game moment
// (ship seen, lens found, two objects in the strip); ?shot=scope the telescope
// view; ?shot=win the lamp lit and the ship safe. The game itself never reads
// the query string while it is being played.

import { addItem } from './state.js';

export const SHOT_NAMES = ['start', 'cover', 'scope', 'win'];

export function shotFromUrl() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  return SHOT_NAMES.includes(shot) ? shot : null;
}

// Put the state where the named shot needs it, then tell the caller the frame
// is ready to capture. A fixed clock keeps the beam and the fog still.
export function stageShot(state, shot) {
  if (shot === 'start') {
    // The opening, as a new player meets it: one object in the strip.
    state.dialogue = {
      speaker: '小满',
      text: '雾又起来了。今晚海雾号要进港，可灯还是暗的——得先把灯点亮。',
    };
  } else if (shot === 'cover') {
    state.seenShip = true;
    state.chestOpen = true;
    addItem(state, 'lens');
    state.dialogue = {
      speaker: '老莫',
      text: '雾里有船影……是海雾号！天黑前必须把灯点亮，它正朝着礁石开过来。',
    };
  } else if (shot === 'scope') {
    state.seenShip = true;
    state.scopeView = true;
    state.dialogue = {
      speaker: '老莫',
      text: '瞧见了吗？雾里那盏一闪一闪的灯，就是海雾号的船头灯。',
    };
  } else if (shot === 'win') {
    state.seenShip = true;
    state.chestOpen = true;
    addItem(state, 'lens');
    state.lensInstalled = true;
    state.lampLit = true;
    state.won = true;
    state.frozenBeamAngle = -0.42;
    state.dialogue = {
      speaker: '老莫',
      text: '亮了！海雾号安全进港了。今晚的雾港，又是你守住的，小满。',
    };
    const overlay = document.getElementById('win-overlay');
    if (overlay) overlay.classList.add('show');
  }
  window.__shotReady = true;
}
