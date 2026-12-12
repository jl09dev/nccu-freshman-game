// 主要的走地圖場景：一格一格走（寶可夢那種），面向東西按 A 互動。

import { TILE, T, SOLID, buildMap, mapStart, walkable, ELEVATORS, buildingName, findTarget } from '../data/maps.js';
import * as minimap from '../ui/minimap.js';
import { SIDE_QUESTS, SMALL_TALK } from '../data/quests.js';
import { state } from '../state.js';
import { say, dialogOpen, advanceDialog, updateHud, toast, input } from '../ui/ui.js';
import { foodmapOpen } from '../ui/foodmap.js';
import { play } from '../ui/sound.js';

const STEP_MS = 150;
const VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export class WorldScene extends Phaser.Scene {
  constructor() {
    super('World');
  }

  create() {
    this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,SPACE,ENTER,Z');
    this.moving = false;
    this.busy = false; // 小遊戲或對話中

    const d = state.data;
    this.loadMap(d.map, d.x, d.y, d.dir);
    updateHud();
    this.scale.on('resize', () => this.cameras.main.setZoom(this.zoomForScreen()));

    // 小遊戲結束回來
    this.events.on('resume', (_sys, result) => this.onMinigameDone(result));
  }

  // ---------- 地圖 ----------
  // 屋頂、牆、門：看是哪種房子（look），再看左右上方的格子挑邊角圖
  // 素材沒有這張圖就用一般的 tile-7、tile-2、tile-3
  tileKey(t, tx, ty) {
    if (t !== T.ROOF && t !== T.WALL && t !== T.DOOR) return `tile-${t}`;
    const g = this.map.grid;
    const at = (x, y) => (g[y] ? g[y][x] : undefined);
    const look = this.lookAt[`${tx},${ty}`] || 'red';
    const same = (v) => (t === T.ROOF ? v === T.ROOF : v === T.WALL || v === T.DOOR);
    const left = !same(at(tx - 1, ty));
    const right = !same(at(tx + 1, ty));
    const col = left && !right ? 'l' : right && !left ? 'r' : 'm';
    let key;
    if (t === T.ROOF) key = `tile-7-${look}-${at(tx, ty - 1) === T.ROOF ? 'mid' : 'top'}-${col}`;
    else if (t === T.WALL) key = `tile-2-${look}-${col}`;
    else key = `tile-3-${look}`;
    return this.textures.exists(key) ? key : `tile-${t}`;
  }

  loadMap(key, x, y, dir) {
    if (this.layer) this.layer.destroy(true);
    this.map = buildMap(key);
    this.layer = this.add.container(0, 0);

    // 每一格屬於哪種房子（屋頂顏色不同，比較好認）
    this.lookAt = {};
    this.map.buildings.forEach((b) => {
      for (let y = b.y; y < b.y + b.h; y++)
        for (let x = b.x; x < b.x + b.w; x++) this.lookAt[`${x},${y}`] = b.look;
    });

    this.map.grid.forEach((row, ty) =>
      row.forEach((t, tx) => {
        this.layer.add(this.add.image(tx * TILE, ty * TILE, this.tileKey(t, tx, ty)).setOrigin(0));
      }),
    );

    // 地名（溪、路、橋）：直接寫在地上，淡淡的
    (this.map.labels || []).forEach((l) => {
      const txt = this.add
        .text((l.x + 0.5) * TILE, (l.y + 0.5) * TILE, l.text, {
          fontFamily: 'sans-serif',
          fontSize: '7px',
          color: '#ffffff',
          stroke: '#00000088',
          strokeThickness: 2,
        })
        .setOrigin(0.5)
        .setAlpha(0.85)
        .setResolution(6);
      this.layer.add(txt);
    });

    // 建築名牌：掛在門的正上方
    this.map.buildings.forEach((b) => {
      const label = this.add
        .text((b.x + Math.floor(b.w / 2) + 0.5) * TILE, (b.y + b.h - 1) * TILE - 3, b.name, {
          fontFamily: 'sans-serif',
          fontSize: '7px',
          color: '#fffbea',
          backgroundColor: '#3b2a20dd',
          padding: { x: 3, y: 1 },
        })
        .setOrigin(0.5, 1)
        .setResolution(6);
      this.layer.add(label);
    });

    // NPC
    this.npcs = this.map.npcs.map((n) => {
      const spr = this.add.image(n.x * TILE, n.y * TILE, `${n.sprite}-down`).setOrigin(0);
      this.layer.add(spr);
      return { ...n, spr };
    });

    const start = mapStart(key);
    this.tx = x ?? start.x;
    this.ty = y ?? start.y;
    this.dir = dir || start.dir;
    // 舊存檔的位置在新地圖上可能變成房子或水裡，站不住就回到這張地圖的起點
    if (!walkable(this.map, this.tx, this.ty)) {
      this.tx = start.x;
      this.ty = start.y;
      this.dir = start.dir;
    }
    if (this.player) this.player.destroy();
    this.player = this.add.image(this.tx * TILE, this.ty * TILE, `player-${this.dir}`).setOrigin(0);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.map.w * TILE, this.map.h * TILE);
    cam.startFollow(this.player, true, 0.2, 0.2);
    cam.setZoom(this.zoomForScreen());
    cam.setRoundPixels(true);

    state.data.map = key;
    this.savePos();
    minimap.setMap(this.map);
    minimap.setPlayer(this.tx, this.ty);
    this.refreshMarker();
    toast(this.map.name);
  }

  zoomForScreen() {
    const short = Math.min(this.scale.width, this.scale.height);
    return Math.max(2, Math.floor(short / 180));
  }

  savePos() {
    Object.assign(state.data, { x: this.tx, y: this.ty, dir: this.dir });
    state.save();
  }

  tileAt(x, y) {
    return this.map.grid[y] ? this.map.grid[y][x] : undefined;
  }

  npcAt(x, y) {
    return this.npcs.find((n) => n.x === x && n.y === y);
  }

  blocked(x, y) {
    const t = this.tileAt(x, y);
    return t === undefined || SOLID.has(t) || !!this.npcAt(x, y);
  }

  // ---------- 每一幀 ----------
  update() {
    const k = this.keys;
    const pressA =
      Phaser.Input.Keyboard.JustDown(k.SPACE) ||
      Phaser.Input.Keyboard.JustDown(k.ENTER) ||
      Phaser.Input.Keyboard.JustDown(k.Z) ||
      input.pressA;
    input.pressA = false;

    if (dialogOpen()) {
      if (pressA) advanceDialog();
      return;
    }
    if (this.busy || this.moving || foodmapOpen()) return; // 開著美食地圖時角色不動

    if (pressA) {
      this.interact();
      return;
    }

    let dir = input.dir;
    if (k.UP.isDown || k.W.isDown) dir = 'up';
    else if (k.DOWN.isDown || k.S.isDown) dir = 'down';
    else if (k.LEFT.isDown || k.A.isDown) dir = 'left';
    else if (k.RIGHT.isDown || k.D.isDown) dir = 'right';
    if (dir) this.step(dir);
  }

  step(dir) {
    this.dir = dir;
    this.player.setTexture(`player-${dir}`);
    const [dx, dy] = VEC[dir];
    const nx = this.tx + dx;
    const ny = this.ty + dy;

    if (this.blocked(nx, ny)) {
      // 撞到門也算互動
      if (this.map.doors[`${nx},${ny}`]) this.interact();
      return;
    }

    this.moving = true;
    this.tx = nx;
    this.ty = ny;
    minimap.setPlayer(nx, ny);
    // 走路動畫：素材有走路格（player-down-1 這種）才換，左右腳輪流
    this.stepCount = (this.stepCount || 0) + 1;
    const walkKey = `player-${dir}-${this.stepCount % 2 ? 1 : 3}`;
    if (this.textures.exists(walkKey)) this.player.setTexture(walkKey);
    this.tweens.add({
      targets: this.player,
      x: nx * TILE,
      y: ny * TILE,
      duration: STEP_MS,
      onComplete: () => {
        this.player.setTexture(`player-${dir}`);
        this.moving = false;
        this.savePos();
        this.checkWarp();
      },
    });
  }

  checkWarp() {
    const w = this.map.warps.find((ww) => ww.x === this.tx && ww.y === this.ty);
    if (!w) return;
    play('warp');
    this.cameras.main.fadeOut(200);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.loadMap(w.to.map, w.to.x, w.to.y, this.dir);
      this.cameras.main.fadeIn(200);
    });
  }

  // 目前主線目標上方的黃色箭頭（目標在別張地圖就不顯示，小地圖會提示怎麼走）
  refreshMarker() {
    if (this.marker) {
      this.tweens.killTweensOf(this.marker);
      this.marker.destroy();
      this.marker = null;
    }
    const q = state.currentMain();
    const t = q && findTarget(q.target);
    if (!t || t.map !== this.map.key) return;
    // 建築指向門，NPC 指向頭上
    const x = t.kind === 'building' ? t.x + Math.floor(t.w / 2) : t.x;
    const y = t.kind === 'building' ? t.y + t.h - 1 : t.y;
    this.marker = this.add
      .text((x + 0.5) * TILE, y * TILE - 2, '▼', {
        fontFamily: 'sans-serif',
        fontSize: '10px',
        color: '#f4d35e',
        stroke: '#3b2a20',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setResolution(6)
      .setDepth(10);
    if (t.kind === 'building') this.marker.y -= 11; // 讓開名牌
    this.tweens.add({ targets: this.marker, y: this.marker.y - 4, duration: 450, yoyo: true, repeat: -1 });
  }

  // ---------- 互動 ----------
  interact() {
    const [dx, dy] = VEC[this.dir];
    const fx = this.tx + dx;
    const fy = this.ty + dy;
    const npc = this.npcAt(fx, fy);
    const building = this.map.doors[`${fx},${fy}`];
    const target = npc ? npc.id : building;
    if (!target) return;

    // 國際大樓電梯
    if (ELEVATORS[target]) {
      const e = ELEVATORS[target];
      say(['（搭國際大樓的電梯……叮！）'], () => {
        play('warp');
        this.cameras.main.fadeOut(200);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.loadMap(e.map, e.x, e.y, e.dir);
          this.cameras.main.fadeIn(200);
        });
      });
      return;
    }

    // 先看主線，再看支線
    const main = state.currentMain();
    if (main && main.target === target) {
      if (main.requireFlag && !state.data.flags[main.requireFlag]) {
        play('locked');
        say(main.lockedLines || ['（還不能做這件事。）']);
        return;
      }
      this.runQuest(main);
      return;
    }
    const side = state.activeSides().find((q) => q.target === target);
    if (side) {
      this.runQuest(side);
      return;
    }

    const name = npc ? npc.name : buildingName(target);
    say(SMALL_TALK[target] || [`（${name}）`]);
  }

  runQuest(quest) {
    say(quest.lines, () => {
      if (quest.minigame) {
        this.busy = true;
        this.pendingQuest = quest;
        this.scene.launch('Minigame', { id: quest.minigame, quest });
        this.scene.pause();
      } else {
        this.finishQuest(quest);
      }
    });
  }

  onMinigameDone() {
    this.busy = false;
    const quest = this.pendingQuest;
    this.pendingQuest = null;
    if (!quest) return;
    if (quest.after) say(quest.after, () => this.finishQuest(quest));
    else this.finishQuest(quest);
  }

  finishQuest(quest) {
    const badge = state.complete(quest);
    updateHud();
    this.refreshMarker();
    minimap.draw();
    play(quest.give ? 'item' : 'quest');
    if (quest.give) toast(`獲得道具：${quest.give}`);
    if (badge)
      setTimeout(
        () => {
          play('badge');
          toast(`🏅 獲得徽章：${badge}`);
        },
        quest.give ? 1400 : 500,
      );
    if (quest.finale) {
      say([
        '🎉 恭喜通關！',
        `你的通關碼是 ${state.clearCode()}`,
        '（拿這組通關碼去課堂上換小禮物吧！）',
      ]);
    }
    // 檢查有沒有新的支線解鎖
    const newSide = SIDE_QUESTS.find((s) => s.unlockAfter === quest.id);
    if (newSide) setTimeout(() => toast(`★ 新支線：${newSide.title}`), 2800);
  }
}
