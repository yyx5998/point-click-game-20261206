// input.js — mouse, touch and keyboard: what a click means, and where it lands.
// A hotspot answers at once; the cursor and the tooltip say what will answer back.

import { CANVAS_HEIGHT, CANVAS_WIDTH, HOTSPOTS, ITEMS } from './config.js';
import { addItem, hasItem } from './state.js';
import { apprenticeLine, lampLitLine, lineFor, winLine } from './dialogue.js';
import { clickSound, lampSound, pickupSound } from './sound.js';

function hotspotAt(x, y) {
  return HOTSPOTS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) || null;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function say(state, line) {
  state.dialogue = line;
  const box = document.getElementById('dialogue-text');
  const speaker = document.getElementById('dialogue-speaker');
  if (box) box.textContent = line.text;
  if (speaker) speaker.textContent = line.speaker;
}

function refreshInventory(state) {
  const strip = document.getElementById('inventory-strip');
  if (!strip) return;
  for (const slot of strip.querySelectorAll('.inv-slot')) {
    const id = slot.dataset.item;
    const owned = state.inventory.includes(id);
    slot.classList.toggle('owned', owned);
    slot.classList.toggle('empty', !owned);
    slot.classList.toggle('selected', state.selectedItem === id && owned);
    slot.setAttribute('aria-disabled', owned ? 'false' : 'true');
  }
}

export function refreshHud(state) {
  say(state, state.dialogue);
  refreshInventory(state);
}

// What happens when the player clicks a hotspot: the story moves one step.
export function activateHotspot(state, hotspotId) {
  if (state.won) return;
  const spot = HOTSPOTS.find((s) => s.id === hotspotId);
  if (!spot) return;

  if (hotspotId === 'telescope') {
    // The line is chosen before the flag flips: the first look is the reveal.
    const line = lineFor(state, 'telescope');
    if (!state.seenShip) {
      state.seenShip = true;
      state.scopeView = true;
    }
    say(state, line);
    clickSound(state.muted);
    return;
  }

  if (hotspotId === 'chest') {
    // Same here: the line is chosen before the chest opens.
    const line = lineFor(state, 'chest');
    if (!state.chestOpen) {
      state.chestOpen = true;
      addItem(state, 'lens');
      say(state, line);
      pickupSound(state.muted);
      refreshInventory(state);
      return;
    }
    say(state, line);
    clickSound(state.muted);
    return;
  }

  if (hotspotId === 'lamp') {
    if (state.lampLit) {
      say(state, lineFor(state, 'lamp'));
      clickSound(state.muted);
      return;
    }
    if (!state.lensInstalled) {
      if (hasItem(state, 'lens')) {
        state.lensInstalled = true;
        pickupSound(state.muted);
        // The line is read after the lens goes in: it says the lamp is ready.
        say(state, lineFor(state, 'lamp'));
      } else {
        say(state, lineFor(state, 'lamp'));
        clickSound(state.muted);
      }
      return;
    }
    // The lens is in: the lamp only catches when the matches are chosen first.
    if (state.selectedItem === 'matches') {
      state.lampLit = true;
      state.won = true;
      say(state, lampLitLine());
      lampSound(state.muted);
      setTimeout(() => {
        say(state, winLine());
        const overlay = document.getElementById('win-overlay');
        if (overlay) overlay.classList.add('show');
      }, 1600);
      return;
    }
    say(state, lineFor(state, 'lamp'));
    clickSound(state.muted);
  }
}

export function bindInput(canvas, state) {
  const tooltip = document.getElementById('hotspot-tip');

  function showTip(spot, clientX, clientY) {
    if (!tooltip) return;
    if (!spot) {
      tooltip.classList.remove('show');
      return;
    }
    tooltip.textContent = `${spot.label} · 按 ${spot.key}`;
    tooltip.style.left = `${clientX + 14}px`;
    tooltip.style.top = `${clientY + 14}px`;
    tooltip.classList.add('show');
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    const spot = hotspotAt(p.x, p.y);
    state.hoveredHotspot = spot ? spot.id : null;
    canvas.style.cursor = spot ? 'pointer' : 'default';
    showTip(spot, event.clientX, event.clientY);
  });

  canvas.addEventListener('mouseleave', () => {
    state.hoveredHotspot = null;
    showTip(null, 0, 0);
  });

  canvas.addEventListener('click', (event) => {
    if (state.scopeView) {
      state.scopeView = false;
      clickSound(state.muted);
      return;
    }
    const p = canvasPoint(canvas, event);
    const spot = hotspotAt(p.x, p.y);
    if (spot) {
      activateHotspot(state, spot.id);
      return;
    }
    // Clicking the apprentice himself: he talks.
    if (Math.abs(p.x - 548) < 46 && p.y > 520 && p.y < 660) {
      say(state, apprenticeLine(state));
      clickSound(state.muted);
    }
  });

  // Inventory: click an owned item to choose it; click again to put it down.
  const strip = document.getElementById('inventory-strip');
  if (strip) {
    strip.addEventListener('click', (event) => {
      const slot = event.target.closest('.inv-slot');
      if (!slot || !state.inventory.includes(slot.dataset.item)) return;
      const id = slot.dataset.item;
      state.selectedItem = state.selectedItem === id ? null : id;
      clickSound(state.muted);
      refreshInventory(state);
      const item = ITEMS[id];
      if (state.selectedItem) say(state, { speaker: '小满', text: `拿起了${item.name}。${item.blurb}` });
    });
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      const muteBtn = document.getElementById('mute-btn');
      if (muteBtn) muteBtn.textContent = state.muted ? '🔇 已静音 (M)' : '🔊 声音 (M)';
      return;
    }
    if (event.key === 'Escape' && state.scopeView) {
      state.scopeView = false;
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const order = HOTSPOTS.map((s) => s.id);
      const idx = state.focusedHotspot ? order.indexOf(state.focusedHotspot) : -1;
      state.focusedHotspot = order[(idx + 1) % order.length];
      return;
    }
    if (event.key === 'Enter' && state.focusedHotspot) {
      activateHotspot(state, state.focusedHotspot);
      return;
    }
    const byKey = HOTSPOTS.find((s) => s.key === event.key);
    if (byKey) {
      state.focusedHotspot = byKey.id;
      activateHotspot(state, byKey.id);
    }
  });

  const muteBtn = document.getElementById('mute-btn');
  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      state.muted = !state.muted;
      muteBtn.textContent = state.muted ? '🔇 已静音 (M)' : '🔊 声音 (M)';
    });
  }

  const againBtn = document.getElementById('play-again');
  if (againBtn) {
    againBtn.addEventListener('click', () => {
      window.location.reload();
    });
  }
}
