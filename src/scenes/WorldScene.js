// 主要的走地圖場景：一格一格走（寶可夢那種），面向東西按 A 互動。

import { TILE, T, SOLID, buildMap, mapStart, walkable, ELEVATORS, buildingName, findTarget } from '../data/maps.js';
import * as minimap from '../ui/minimap.js';
import { SMALL_TALK, MAGPIE_STEAL } from '../data/quests.js';
import { state } from '../state.js';
import { say, dialogOpen, advanceDialog, updateHud, toast, input, buildingInfo } from '../ui/ui.js';
import { BUILDING_INFO } from '../data/building_info.js';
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
    const guideButton = document.getElementById('guide-go');
    guideButton.disabled = false;
    guideButton.onclick = () => this.visitObjective();
    this.events.once('shutdown', () => { guideButton.onclick = null; guideButton.disabled = true; });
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
    this.stopWander();
    if (this.layer) this.layer.destroy(true);
    this.map = buildMap(key);
    this.layer = this.add.container(0, 0);

    // 每一格屬於哪種房子（屋頂顏色不同，比較好認）
    // 有整棟建築圖（bld-<id>）的，底下先鋪草地，再把整張圖蓋上去（圖有透明邊）
    this.lookAt = {};
    const underSprite = new Set();
    this.map.buildings.forEach((b) => {
      const hasSprite = this.textures.exists(`bld-${b.id}`);
      for (let y = b.y; y < b.y + b.h; y++)
        for (let x = b.x; x < b.x + b.w; x++) {
          this.lookAt[`${x},${y}`] = b.look;
          if (hasSprite) underSprite.add(`${x},${y}`);
        }
    });

    this.map.grid.forEach((row, ty) =>
      row.forEach((t, tx) => {
        const key = underSprite.has(`${tx},${ty}`) ? `tile-${T.GRASS}` : this.tileKey(t, tx, ty);
        this.layer.add(this.add.image(tx * TILE, ty * TILE, key).setOrigin(0));
      }),
    );

    // 整棟建築圖：左上角對齊建築的格子（碰撞、門的位置還是照 maps.js 的格子）
    this.map.buildings.forEach((b) => {
      if (!this.textures.exists(`bld-${b.id}`)) return;
      this.layer.add(this.add.image(b.x * TILE, b.y * TILE, `bld-${b.id}`).setOrigin(0));
    });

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

    // 藍鵲叼走學生證、還沒追回來：牠停在另一個地方（buildMap 的 npcs 是共用的，要複製一份再改）
    if (this.magpieAway(key)) {
      this.map.npcs = this.map.npcs.map((n) => (n.id === 'magpie' ? { ...n, ...MAGPIE_STEAL.perch } : n));
    }

    // NPC
    this.npcs = this.map.npcs.map((n) => {
      const spr = this.add.image(n.x * TILE, n.y * TILE, `${n.sprite}-down`).setOrigin(0);
      this.layer.add(spr);
      return { ...n, spr, home: { x: n.x, y: n.y } };
    });
    this.greeted = new Set();
    this.startWander();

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
    this.checkBuildingInfo();
  }

  // 走到建築門口附近（門前那格 INFO_RANGE 步以內），畫面下方跳出這棟樓的介紹；走開就收起來
  checkBuildingInfo() {
    const INFO_RANGE = 2;
    let best = null;
    this.map.buildings.forEach((b) => {
      if (!BUILDING_INFO[b.id]) return;
      const fx = b.x + Math.floor(b.w / 2);
      const fy = b.y + b.h; // 門前那一格
      const d = Math.abs(fx - this.tx) + Math.abs(fy - this.ty);
      if (d <= INFO_RANGE && (!best || d < best.d)) best = { b, d };
    });
    if (best && !dialogOpen()) buildingInfo(best.b.name, BUILDING_INFO[best.b.id].text);
    else buildingInfo(null);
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

    if (document.querySelector('#handbook[open], #log:not([hidden]), #bag:not([hidden]), #minimap.big:not([hidden])') || foodmapOpen()) return;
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

  // 帶到門前再走原本的互動流程，進度仍由任務和小遊戲決定。
  visitObjective() {
    if (!this.sys.isActive() || this.busy || this.moving || dialogOpen() || foodmapOpen()) return;
    const quest = state.nextObjective();
    const target = quest && findTarget(quest.target);
    if (!target) return;
    const map = buildMap(target.map);
    const x = target.x + (target.kind === 'building' ? Math.floor(target.w / 2) : 0);
    const y = target.y + (target.kind === 'building' ? target.h - 1 : 0);
    for (const [dir, [dx, dy]] of Object.entries(VEC)) {
      if (!walkable(map, x - dx, y - dy)) continue;
      this.loadMap(target.map, x - dx, y - dy, dir);
      this.interact();
      return;
    }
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
        this.checkGreet();
        this.checkBuildingInfo();
      },
    });
  }

  checkWarp() {
    const w = this.map.warps.find((ww) => ww.x === this.tx && ww.y === this.ty);
    if (!w) {
      this.checkMagpie();
      return;
    }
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
    const q = state.nextObjective();
    const found = q && findTarget(q.target);
    if (!found || found.map !== this.map.key) return;
    // 會走動的 NPC（室友）：箭頭跟著他現在的位置
    const live = this.npcs.find((n) => n.id === q.target);
    const t = live ? { ...found, x: live.x, y: live.y } : found;
    this.markerFor = live ? live.id : null;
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

  // ---------- 會走動的 NPC（maps.js 的 wander、greet） ----------
  // wander：每隔一下隨機走一步，離原位最多 wander 格；
  // greet：玩家走到 greet 格以內，他會走過來打招呼（每次進這張地圖一次）。
  // 之後要做「跟室友出去吃飯」之類的支線，直接用 npc id 'roommate' 當 target 就好。
  startWander() {
    if (!this.npcs.some((n) => n.wander)) return;
    this.wanderTimer = this.time.addEvent({ delay: 1100, loop: true, callback: () => this.wanderTick() });
  }

  stopWander() {
    if (this.wanderTimer) this.wanderTimer.remove();
    this.wanderTimer = null;
    (this.npcs || []).forEach((n) => this.tweens.killTweensOf(n.spr));
  }

  // 這格 NPC 能不能站：不是牆、不是別人、不是玩家、不是傳送點、不在門口
  npcCanStand(n, x, y) {
    const t = this.tileAt(x, y);
    if (t === undefined || SOLID.has(t)) return false;
    if (x === this.tx && y === this.ty) return false;
    if (this.npcs.some((o) => o !== n && o.x === x && o.y === y)) return false;
    if (this.map.warps.some((w) => w.x === x && w.y === y)) return false;
    // 別擋在門口（玩家要進建築）
    if (Object.values(VEC).some(([dx, dy]) => this.map.doors[`${x + dx},${y + dy}`])) return false;
    return true;
  }

  wanderTick() {
    if (this.busy || dialogOpen()) return;
    this.npcs.forEach((n) => {
      if (!n.wander || n.walking || Math.random() < 0.35) return;
      const dirs = Object.keys(VEC).filter((d) => {
        const [dx, dy] = VEC[d];
        const x = n.x + dx;
        const y = n.y + dy;
        return Math.abs(x - n.home.x) + Math.abs(y - n.home.y) <= n.wander && this.npcCanStand(n, x, y);
      });
      if (dirs.length) this.npcStep(n, dirs[Math.floor(Math.random() * dirs.length)]);
    });
  }

  npcFace(n, dir) {
    const key = `${n.sprite}-${dir}`;
    if (this.textures.exists(key)) n.spr.setTexture(key);
  }

  // 走一格；先改 x、y（別人和玩家就不會走進這格），再播動畫
  npcStep(n, dir, done) {
    const [dx, dy] = VEC[dir];
    n.x += dx;
    n.y += dy;
    n.walking = true;
    n.steps = (n.steps || 0) + 1;
    const walkKey = `${n.sprite}-${dir}-${n.steps % 2 ? 1 : 3}`;
    if (this.textures.exists(walkKey)) n.spr.setTexture(walkKey);
    else this.npcFace(n, dir);
    this.tweens.add({
      targets: n.spr,
      x: n.x * TILE,
      y: n.y * TILE,
      duration: STEP_MS * 2,
      onComplete: () => {
        this.npcFace(n, dir);
        n.walking = false;
        if (this.markerFor === n.id) this.refreshMarker();
        if (done) done();
      },
    });
  }

  // 玩家走近：NPC 一步一步走到玩家旁邊，轉向玩家，說招呼語
  checkGreet() {
    if (this.busy || dialogOpen()) return;
    const n = this.npcs.find(
      (o) => o.greet && !this.greeted.has(o.id) && Math.abs(o.x - this.tx) + Math.abs(o.y - this.ty) <= o.greet,
    );
    if (!n) return;
    this.greeted.add(n.id);
    this.busy = true; // 他走過來的時候玩家先別動
    const toward = (tries) => {
      const dist = Math.abs(n.x - this.tx) + Math.abs(n.y - this.ty);
      const options = Object.keys(VEC)
        .map((d) => [d, n.x + VEC[d][0], n.y + VEC[d][1]])
        .filter(([, x, y]) => Math.abs(x - this.tx) + Math.abs(y - this.ty) < dist && this.npcCanStand(n, x, y));
      if (dist <= 1 || !options.length || tries > 8) {
        this.greetNow(n);
        return;
      }
      if (n.walking) {
        this.time.delayedCall(STEP_MS, () => toward(tries + 1));
        return;
      }
      this.npcStep(n, options[0][0], () => toward(tries + 1));
    };
    toward(0);
  }

  greetNow(n) {
    // 彼此轉向對方
    const dx = this.tx - n.x;
    const dy = this.ty - n.y;
    const face = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    const back = { up: 'down', down: 'up', left: 'right', right: 'left' }[face];
    this.npcFace(n, face);
    if (Math.abs(dx) + Math.abs(dy) === 1) {
      this.dir = back;
      this.player.setTexture(`player-${back}`);
    }
    this.busy = false;
    say(n.greetLines || [`${n.name}：嗨！`]);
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

    // 藍鵲還沒搶學生證就被你走到旁邊：先搶再說
    if (target === 'magpie' && this.magpieCanSteal()) {
      this.magpieSteal(npc);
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
    const info = !npc && BUILDING_INFO[target];
    say(SMALL_TALK[target] || (info ? [`【${name}】${info.text}`] : [`（${name}）`]));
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

  onMinigameDone(result) {
    this.busy = false;
    const base = this.pendingQuest;
    this.pendingQuest = null;
    if (!base) return;
    if (result?.deferred) {
      toast('已回到校園。再訪任務地點就能重新練習。');
      return;
    }
    // 小遊戲贏／輸結果不同（例如藍鵲：贏了拿回學生證，輸了要補辦）
    const o = base.outcomes && base.outcomes[result && result.success === false ? 'lose' : 'win'];
    const quest = o ? { ...base, ...o } : base;
    if (quest.after) say(quest.after, () => this.finishQuest(quest));
    else this.finishQuest(quest);
  }

  finishQuest(quest) {
    const badge = state.complete(quest);
    updateHud();
    this.refreshMarker();
    minimap.draw();
    play(quest.give ? 'item' : 'quest');
    if (!quest.give && !badge && !quest.finale && state.nextObjective()) toast('下一步：' + state.nextObjective().title);
    if (quest.give) toast(`獲得道具：${quest.give}`, quest.give);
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
        '學姊：明天出門前看一次課表、班別和教室。碰到問題，右上角的手冊還在，隨時都能查。',
      ]);
    }
    // 檢查有沒有新的支線解鎖（needFlag 沒打開的不算，例如學生證拿回來就不用補辦）
    const newSide = state.activeSides().find((s) => s.unlockAfter === quest.id);
    if (newSide) setTimeout(() => toast(`★ 新支線：${newSide.title}`), 2800);
  }

  // ---------- 藍鵲搶學生證（支線 magpie） ----------
  // 學生證已經被叼走、還沒追回來，藍鵲停在 MAGPIE_STEAL.perch
  magpieAway(mapKey = this.map.key) {
    return mapKey === MAGPIE_STEAL.map && !!state.data.flags.cardStolen && !state.isDone('magpie');
  }

  // 支線開了、還沒搶過、你身上有學生證
  magpieCanSteal() {
    return (
      this.map.key === MAGPIE_STEAL.map &&
      !state.data.flags.cardStolen &&
      state.hasItem('學生證') &&
      state.activeSides().some((q) => q.id === 'magpie')
    );
  }

  // 每走一步檢查：離藍鵲夠近就發動
  checkMagpie() {
    if (this.busy || !this.magpieCanSteal()) return;
    const m = this.npcs.find((n) => n.id === 'magpie');
    if (!m) return;
    if (Math.abs(m.x - this.tx) + Math.abs(m.y - this.ty) > MAGPIE_STEAL.radius) return;
    this.magpieSteal(m);
  }

  magpieSteal(m) {
    this.busy = true;
    const bird = m.spr;
    const perch = MAGPIE_STEAL.perch;
    const cam = this.cameras.main;
    const has = (k) => this.textures.exists(k);
    const fly = (cfg) => new Promise((res) => this.tweens.add({ targets: bird, ...cfg, onComplete: res }));
    const wait = (ms) => new Promise((res) => this.time.delayedCall(ms, res));

    // 先存檔：動畫播到一半關掉遊戲，下次藍鵲也已經在新位置
    state.takeItem('學生證');
    state.data.flags.cardStolen = true;
    state.save();

    // 拍翅膀：兩張飛行圖輪流換；叼到學生證之後換成嘴裡有卡片的圖
    let carrying = false;
    let flap = 0;
    const flapTimer = this.time.addEvent({
      delay: 110,
      loop: true,
      callback: () => {
        flap += 1;
        const key = `magpie-fly-${carrying ? 'card-' : ''}${(flap % 2) + 1}`;
        if (has(key)) bird.setTexture(key);
      },
    });
    // 藍鵲本來在地圖的 container 裡（會被主角蓋住），飛的時候拿出來放到最上層
    this.layer.remove(bird);
    bird.addToDisplayList();
    bird.setDepth(20);
    // 藍鵲的圖是面向左邊，要往右飛就左右翻
    const face = (x) => bird.setFlipX(x > bird.x);

    play('magpie');
    (async () => {
      const px = this.tx * TILE;
      const py = this.ty * TILE;
      face(px);
      await fly({ y: bird.y - 14, duration: 220, ease: 'Sine.easeOut' }); // 起飛
      await fly({ x: px, y: py - 6, duration: 420, ease: 'Quad.easeIn' }); // 俯衝
      cam.shake(160, 0.006);
      play('locked');

      // 學生證從你身上飛進藍鵲嘴裡
      if (has('item-card')) {
        const card = this.add.image(px + 8, py + 8, 'item-card').setScale(0.7).setDepth(21);
        await new Promise((res) =>
          this.tweens.add({ targets: card, x: bird.x + (bird.flipX ? 13 : 3), y: bird.y + 9, duration: 180, onComplete: res }),
        );
        card.destroy();
      }
      carrying = true;

      // 飛走，鏡頭跟著藍鵲
      cam.startFollow(bird, true, 0.08, 0.08);
      await fly({ y: bird.y - 20, duration: 250, ease: 'Sine.easeOut' });
      face(perch.x * TILE);
      await fly({ x: perch.x * TILE, y: perch.y * TILE - 18, duration: 900, ease: 'Sine.easeInOut' });
      await fly({ y: perch.y * TILE, duration: 220, ease: 'Quad.easeOut' }); // 降落
      flapTimer.remove();
      bird.setTexture('magpie-down').setDepth(0);
      this.layer.add(bird);
      play('magpie');

      // 更新 NPC 位置（擋路、互動、小地圖都要跟著換）
      Object.assign(m, perch);
      this.map.npcs = this.map.npcs.map((n) => (n.id === 'magpie' ? { ...n, ...perch } : n));
      minimap.setMap(this.map);
      minimap.setPlayer(this.tx, this.ty);

      await wait(500);
      cam.startFollow(this.player, true, 0.2, 0.2);
      say(MAGPIE_STEAL.lines, () => {
        this.busy = false;
        updateHud();
      });
    })();
  }
}
