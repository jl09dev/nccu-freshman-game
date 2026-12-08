// 暫時用程式畫出所有圖塊和角色（先不用素材檔）。
// 之後換成免費素材包時，改成 this.load.image / spritesheet 就好，key 保持一樣。

import { TILE, T } from '../data/maps.js';

const TILE_COLORS = {
  [T.GRASS]: { base: 0x7cc576, dot: 0x6ab364 },
  [T.ROAD]: { base: 0xd8c9a3, dot: 0xcbb98f },
  [T.WALL]: { base: 0xe8e0d0, dot: 0xb8ae9a },
  [T.DOOR]: { base: 0x8a5a3c, dot: 0x5e3a24 },
  [T.TREE]: { base: 0x3f8a4a, dot: 0x2d6b37 },
  [T.WATER]: { base: 0x5aa9e6, dot: 0x8cc8f2 },
  [T.BRIDGE]: { base: 0xa87b52, dot: 0x8a6440 },
  [T.ROOF]: { base: 0xc8554a, dot: 0xa8443b },
  [T.STAIRS]: { base: 0xbdb3a0, dot: 0x8f8676 },
  [T.FLOWER]: { base: 0x7cc576, dot: 0xf4d35e },
};

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    Object.entries(TILE_COLORS).forEach(([t, c]) => this.makeTile(Number(t), c));
    this.makeCharacter('player', 0x2f5d9e, 0xf2c9a0);
    this.makeCharacter('npc', 0x9e2f6b, 0xf2c9a0);
    this.makeDog();
    this.makeMagpie();
    this.makeSign();
    this.scene.start('World');
  }

  makeTile(type, { base, dot }) {
    const g = this.add.graphics();
    g.fillStyle(base).fillRect(0, 0, TILE, TILE);
    g.fillStyle(dot);
    if (type === T.TREE) {
      g.fillCircle(8, 7, 6);
      g.fillStyle(0x6b4a2b).fillRect(7, 12, 2, 4);
    } else if (type === T.WATER) {
      g.fillRect(2, 5, 5, 1).fillRect(9, 11, 5, 1);
    } else if (type === T.STAIRS || type === T.BRIDGE) {
      for (let y = 0; y < TILE; y += 4) g.fillRect(0, y, TILE, 1);
    } else if (type === T.ROOF) {
      for (let y = 2; y < TILE; y += 5) g.fillRect(0, y, TILE, 1);
    } else if (type === T.WALL) {
      g.fillRect(3, 4, 4, 5).fillRect(10, 4, 4, 5);
    } else if (type === T.DOOR) {
      g.fillRect(3, 2, 10, 14);
      g.fillStyle(0xf4d35e).fillRect(10, 9, 2, 2);
    } else if (type === T.FLOWER) {
      g.fillRect(4, 4, 2, 2).fillRect(11, 9, 2, 2);
      g.fillStyle(0xffffff).fillRect(7, 12, 2, 2);
    } else {
      g.fillRect(3, 3, 1, 1).fillRect(11, 7, 1, 1).fillRect(6, 12, 1, 1);
    }
    g.generateTexture(`tile-${type}`, TILE, TILE);
    g.destroy();
  }

  // 四個方向各一格：down, left, right, up
  makeCharacter(key, shirt, skin) {
    const dirs = ['down', 'left', 'right', 'up'];
    dirs.forEach((dir) => {
      const g = this.add.graphics();
      g.fillStyle(0x3b2a20).fillRect(4, 1, 8, 4); // 頭髮
      g.fillStyle(skin).fillRect(4, 4, 8, 5); // 臉
      g.fillStyle(shirt).fillRect(3, 9, 10, 5); // 衣服
      g.fillStyle(0x333344).fillRect(4, 14, 3, 2).fillRect(9, 14, 3, 2); // 腳
      g.fillStyle(0x222222);
      if (dir === 'down') g.fillRect(5, 6, 2, 2).fillRect(9, 6, 2, 2);
      if (dir === 'left') g.fillRect(4, 6, 2, 2);
      if (dir === 'right') g.fillRect(10, 6, 2, 2);
      if (dir === 'up') g.fillStyle(0x3b2a20).fillRect(4, 4, 8, 4);
      g.generateTexture(`${key}-${dir}`, TILE, TILE);
      g.destroy();
    });
  }

  makeDog() {
    const g = this.add.graphics();
    g.fillStyle(0xb5834f).fillRect(2, 7, 11, 6);
    g.fillRect(10, 4, 5, 5);
    g.fillStyle(0x6b4a2b).fillRect(3, 8, 9, 1).fillRect(3, 10, 9, 1);
    g.fillStyle(0x222222).fillRect(13, 5, 1, 1);
    g.fillStyle(0xb5834f).fillRect(3, 13, 2, 3).fillRect(10, 13, 2, 3).fillRect(0, 6, 2, 2);
    g.generateTexture('dog-down', TILE, TILE);
    g.destroy();
  }

  makeMagpie() {
    const g = this.add.graphics();
    g.fillStyle(0x2a5fbf).fillRect(4, 6, 8, 5);
    g.fillStyle(0x111111).fillRect(9, 3, 5, 4);
    g.fillStyle(0xd93a2b).fillRect(14, 5, 2, 1);
    g.fillStyle(0x2a5fbf).fillRect(0, 9, 5, 2);
    g.fillStyle(0xffffff).fillRect(0, 11, 4, 1);
    g.generateTexture('magpie-down', TILE, TILE);
    g.destroy();
  }

  makeSign() {
    const g = this.add.graphics();
    g.fillStyle(0x6b4a2b).fillRect(7, 8, 2, 8);
    g.fillStyle(0x2f5d9e).fillRect(2, 2, 12, 7);
    g.fillStyle(0xffffff).fillRect(4, 4, 8, 1).fillRect(4, 6, 6, 1);
    g.generateTexture('sign-down', TILE, TILE);
    g.destroy();
  }
}
