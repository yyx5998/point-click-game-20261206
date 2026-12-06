// dialogue.js — every line the game speaks, and how the old keeper remembers.
// 老莫 is the keeper: what he says depends on what the player has already done,
// so a line never repeats once the story has moved past it.

import { KEEPER_NAME, SHIP_NAME } from './config.js';
import { hasItem } from './state.js';

export function lineFor(state, hotspotId) {
  if (hotspotId === 'telescope') {
    if (!state.seenShip) {
      return {
        speaker: KEEPER_NAME,
        text: `雾里有船影……是${SHIP_NAME}！天黑前必须把灯点亮，它正朝着礁石开过来。`,
      };
    }
    return {
      speaker: '小满',
      text: '雾越来越浓了。海雾号等不了太久，得抓紧点灯。',
    };
  }

  if (hotspotId === 'chest') {
    if (!state.chestOpen) {
      return {
        speaker: '小满',
        text: '箱底躺着一块备用的透镜，正好补灯罩的缺口。老莫总说，东西收好了就是救命的。',
      };
    }
    return { speaker: '小满', text: '箱子空了，只剩一股樟脑味儿。' };
  }

  if (hotspotId === 'lamp') {
    if (state.lampLit) {
      return { speaker: KEEPER_NAME, text: '灯亮着呢，光正一圈一圈扫过雾海。海雾号看得见咱们了。' };
    }
    if (!state.lensInstalled) {
      if (hasItem(state, 'lens')) {
        return {
          speaker: KEEPER_NAME,
          text: '灯罩缺了一块透镜，光散得到处都是。你不是刚翻到一块备用的吗？把它嵌回去。',
        };
      }
      if (!state.seenShip) {
        return {
          speaker: '小满',
          text: '灯罩缺了一块透镜，光聚不起来。先找找有没有备用的透镜，再看看雾里有什么。',
        };
      }
      return {
        speaker: KEEPER_NAME,
        text: '灯罩缺了一块透镜。雾港的老箱子里兴许还收着备用的，找找看。',
      };
    }
    return {
      speaker: '小满',
      text: '透镜装好了。划根火柴点上它——先点一下物品栏里的火柴，再点灯室。',
    };
  }

  return { speaker: '小满', text: '……' };
}

// The line spoken when the lamp finally catches, and the one that closes the night.
export function lampLitLine() {
  return {
    speaker: '小满',
    text: `火柴划亮了——灯塔的光刺破雾海！${SHIP_NAME}正调头往灯光这边来。`,
  };
}

export function winLine() {
  return {
    speaker: KEEPER_NAME,
    text: `亮了！${SHIP_NAME}安全进港了。今晚的雾港，又是你守住的，小满。`,
  };
}

// Idle lines the keeper offers when the player clicks the apprentice himself.
export function apprenticeLine(state) {
  if (state.lampLit) return { speaker: '小满', text: '灯亮着，海雾号进港了。今晚可以睡个好觉了。' };
  if (state.seenShip) return { speaker: '小满', text: '海雾号还在雾里。先装透镜，再点火——别慌，一步一步来。' };
  return { speaker: '小满', text: '我是小满，雾港灯塔的学徒。老莫说，灯亮着，船就找得到家。' };
}
