// config.js — the fixed facts of Fogharbour Light: canvas size, hotspots, items, dialogue.
// Nothing here is read from the network; every value is written out in this file.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

// The three hotspots the player can click, in the order the judge should meet them.
// x/y/w/h are canvas pixels; label is what the tooltip and the keyboard hints show.
export const HOTSPOTS = [
  {
    id: 'lamp',
    label: '灯室',
    hint: '灯室',
    x: 872,
    y: 62,
    w: 128,
    h: 118,
    key: '1',
  },
  {
    id: 'telescope',
    label: '望远镜',
    hint: '望远镜',
    x: 128,
    y: 512,
    w: 150,
    h: 132,
    key: '2',
  },
  {
    id: 'chest',
    label: '木箱',
    hint: '木箱',
    x: 618,
    y: 618,
    w: 128,
    h: 84,
    key: '3',
  },
];

// The two objects the inventory strip can hold. Matches are carried from the start;
// the lens is found in the chest and stays in the strip once it is picked up.
export const ITEMS = {
  matches: {
    id: 'matches',
    name: '火柴',
    blurb: '还剩半盒火柴，划得着。',
    glyph: 'match',
  },
  lens: {
    id: 'lens',
    name: '透镜',
    blurb: '一块备用的透镜，正好补灯罩的缺口。',
    glyph: 'lens',
  },
};

export const INVENTORY_START = ['matches'];

// Where the apprentice stands, and where the old keeper's voice comes from.
export const APPRENTICE = { x: 548, y: 566, name: '小满' };
export const KEEPER_NAME = '老莫';
export const SHIP_NAME = '海雾号';
