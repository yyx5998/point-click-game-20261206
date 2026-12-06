# 雾港灯塔 · The Fogharbour Light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yyx5998/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yyx5998/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point and click adventure for the [make.fun bounty “Make the best point and click game”](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

雾夜将至，海雾号正在进港。You are 小满 (Xiao Man), the young apprentice of the
Fogharbour lighthouse. The great lamp is dark, its lens cracked, and a ship is
coming through the fog toward the rocks. Light the lamp before it is too late.

- **A painted scene, drawn in code** — dusk sky, moon road on the sea, drifting
  fog, gulls, and the lighthouse on its cliff. No image or sound file is loaded;
  every picture is drawn on the canvas and every blip is made with WebAudio.
- **Three hotspots that answer back** — the lamp room (1), the telescope (2) and
  the old chest (3). Hover for a tooltip, click to use, or play by keyboard:
  number keys activate, Tab cycles, Enter uses.
- **A keeper who remembers** — 老莫 (Old Mo) speaks differently once you have
  seen the ship, found the lens, or lit the lamp.
- **Two objects in the inventory strip** — matches, carried from the start, and a
  spare lens found in the chest. Pick up the matches, then light the lamp.
- **A real puzzle, not trial and error** — the story tells you what is missing:
  the lens mends the lamp, the matches light it, the ship comes home.

## Play it

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). It plays offline, with mouse and keyboard, no network request.

## Layout

- `game/index.html` — the page: canvas, dialogue box, inventory strip, win card.
- `game/styles.css` — the page around the canvas.
- `game/src/config.js` — canvas size, hotspots, items, names.
- `game/src/state.js` — flags, inventory, selection, reset.
- `game/src/dialogue.js` — every line, and how the keeper remembers.
- `game/src/art.js` — paints the whole scene.
- `game/src/input.js` — mouse, touch and keyboard.
- `game/src/sound.js` — WebAudio blips, M to mute.
- `game/src/shots.js` — stages the four screenshots (`?shot=start|cover|scope|win`).
- `game/src/main.js` — the game loop.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and
  writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the game's own code.

## License

MIT — see [LICENSE](LICENSE).
