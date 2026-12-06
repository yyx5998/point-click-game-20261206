// state.js — the game's memory: flags, inventory, selection, and the win.
// One object holds everything the render and the dialogue read, so a reset is one call.

import { INVENTORY_START } from './config.js';

export function freshState() {
  return {
    // Story flags. The keeper's lines change as these flip; that is his memory.
    seenShip: false,
    chestOpen: false,
    lensInstalled: false,
    lampLit: false,
    won: false,
    // Telescope view overlay (the round scope picture of the ship in the fog).
    scopeView: false,
    // Inventory: item ids in strip order. The lens joins it when the chest opens.
    inventory: [...INVENTORY_START],
    // The item the player last clicked in the strip, or null.
    selectedItem: null,
    // The hotspot the mouse or Tab is resting on, or null.
    hoveredHotspot: null,
    // The hotspot Tab has focused, for keyboard play.
    focusedHotspot: null,
    // Dialogue line on screen: { speaker, text }.
    dialogue: {
      speaker: '小满',
      text: '雾又起来了。今晚海雾号要进港，可灯还是暗的——得先把灯点亮。',
    },
    // Mute state for the little WebAudio blips.
    muted: false,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function resetState(state) {
  const fresh = freshState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
