// 地圖資料：用程式「蓋」地圖，不用手畫一大堆字元。
// 之後換成 Tiled 做的地圖時，只要讓 buildMap() 回傳同樣格式就好。

import { FOOTPRINTS } from './building_footprints.js';

export const TILE = 16;

export const T = {
  GRASS: 0,
  ROAD: 1, // 紅磚道（人走的路）
  WALL: 2,
  DOOR: 3,
  TREE: 4,
  WATER: 5,
  BRIDGE: 6,
  ROOF: 7,
  STAIRS: 8,
  FLOWER: 9,
  ASPHALT: 10, // 柏油路（指南路、環山道，車子走的）
  ASPHALT_LINE: 11, // 柏油路，下緣有白色虛線（兩線道的上面那排）
};

// 走不過去的格子
export const SOLID = new Set([T.WALL, T.DOOR, T.TREE, T.WATER, T.ROOF]);

// ---------- 地圖定義 ----------
// 方向：上面是北邊。山下校區照政大官方〈山下校區地圖〉簡化重排（不照比例）：
//   西邊是景美溪，北邊是指南路二段（正門在這條路上），四維道東西向穿過中間，
//   南邊是指南溪（醉夢溪），過渡賢橋、濟賢橋往南就是上山的路。
//   山上在山下的南邊，所以好漢坡在山下地圖的下面，在山上地圖的上面。
// 原圖存在專案資料夾 reference/政大山下校區地圖.jpg（使用者提供）。
//
// building: { id, name, short, look, x, y, w, h }，門固定在最下面一排的正中間
//           short：小地圖上的簡稱；look：房子樣子 red（紅磚）／orange（橘瓦）／beige（米色）
//           沒有任務的建築（例如四維堂）也可以放，走到門口只會顯示名字
// npc:      { id, name, x, y, sprite }
// warp:     踩到 (x,y) 就傳送到 to.map 的 (to.x, to.y)
// roads：紅磚道；asphalt：柏油路（h 寫 2 會自動畫中間虛線）
// trees：一塊一塊的樹叢；labels：地上的地名（溪、路、橋），遊戲和放大的小地圖都會寫

const MAP_DEFS = {
  down: {
    name: '山下校區',
    w: 62,
    h: 34,
    water: [
      { x: 1, y: 1, w: 3, h: 32 }, // 景美溪（西邊，南北向）
      { x: 4, y: 24, w: 57, h: 2 }, // 指南溪（醉夢溪），沿南邊往西流進景美溪
      { x: 37, y: 2, w: 2, h: 3 }, // 達賢圖書館旁的水池
    ],
    asphalt: [{ x: 4, y: 7, w: 57, h: 2 }], // 指南路二段
    roads: [
      { x: 4, y: 6, w: 57, h: 1 }, // 指南路北側人行道
      { x: 4, y: 9, w: 57, h: 1 }, // 指南路南側人行道
      { x: 22, y: 9, w: 2, h: 6 }, // 正門進來
      { x: 4, y: 15, w: 57, h: 2 }, // 四維道（東西向，中間的大紅磚道）
      { x: 4, y: 21, w: 57, h: 1 }, // 南邊步道（往渡賢橋、濟賢橋）
      { x: 12, y: 22, w: 2, h: 2 }, // 往渡賢橋
      { x: 27, y: 22, w: 2, h: 2 }, // 往濟賢橋
      { x: 12, y: 26, w: 2, h: 4 }, // 過渡賢橋
      { x: 5, y: 30, w: 9, h: 1 }, // 國際大樓電梯前
      { x: 14, y: 30, w: 8, h: 1 }, // 體育館前（從渡賢橋過來）
    ],
    bridges: [
      { x: 1, y: 7, w: 3, h: 2 }, // 道南橋（指南路跨過景美溪）
      { x: 12, y: 24, w: 2, h: 2 }, // 渡賢橋
      { x: 27, y: 24, w: 2, h: 2 }, // 濟賢橋
    ],
    stairs: [{ x: 27, y: 26, w: 2, h: 7 }], // 好漢坡（過濟賢橋往山上）TODO：待確認 好漢坡是從哪座橋過去
    trees: [
      { x: 4, y: 1, w: 4, h: 4 },
      { x: 21, y: 10, w: 1, h: 4 }, // 正門進來兩旁的樹
      { x: 24, y: 11, w: 1, h: 3 },
      { x: 4, y: 10, w: 1, h: 4 },
      { x: 4, y: 22, w: 7, h: 2 },
      { x: 15, y: 22, w: 4, h: 2 },
      { x: 31, y: 22, w: 3, h: 2 },
      { x: 37, y: 22, w: 24, h: 2 },
      { x: 22, y: 26, w: 3, h: 4 }, // 體育館東邊
      { x: 31, y: 26, w: 30, h: 6 },
      { x: 14, y: 31, w: 11, h: 2 },
      { x: 46, y: 1, w: 15, h: 4 }, // 指南路北邊、達賢再過去的山坡
    ],
    buildings: [
      // 指南路北邊（大仁樓、大勇樓其實在指南路南邊靠景美溪那一角，遊戲裡空間不夠，放到對面）
      { id: 'daren', name: '大仁樓', short: '大仁', look: 'beige', x: 8, y: 2, w: 6, h: 4 }, // TODO：待確認 位置是簡化擺的
      { id: 'dayong', name: '大勇樓', short: '大勇', look: 'beige', x: 18, y: 2, w: 5, h: 4 }, // TODO：待確認 位置是簡化擺的
      { id: 'health', name: '體檢站', short: '體檢', look: 'beige', x: 25, y: 2, w: 5, h: 4 }, // 健康中心旁，TODO：待確認 新生體檢實際地點
      { id: 'zhuangjing_n', name: '莊敬四～八舍', short: '莊敬', look: 'orange', x: 31, y: 2, w: 5, h: 4 },
      { id: 'daxian', name: '達賢圖書館', short: '達賢', look: 'beige', x: 39, y: 2, w: 6, h: 4 }, // 指南校區
      // 指南路和四維道之間（由西到東：新聞館、資訊大樓｜正門｜研究大樓、商學院、逸仙樓、莊敬宿舍）
      { id: 'journalism', name: '新聞館', short: '新聞', look: 'red', x: 5, y: 10, w: 6, h: 4 },
      { id: 'information', name: '資訊大樓', short: '資訊', look: 'beige', x: 12, y: 10, w: 7, h: 4 },
      { id: 'research', name: '研究大樓', short: '研究', look: 'beige', x: 25, y: 10, w: 5, h: 4 },
      { id: 'commerce', name: '商學院', short: '商院', look: 'red', x: 31, y: 10, w: 7, h: 4 },
      { id: 'yixian', name: '逸仙樓', short: '逸仙', look: 'beige', x: 39, y: 10, w: 6, h: 4 },
      { id: 'zhuangjing', name: '莊敬宿舍', short: '莊敬', look: 'orange', x: 47, y: 10, w: 8, h: 4 },
      // 四維道南邊
      { id: 'general', name: '綜合院館', short: '綜院', look: 'orange', x: 5, y: 17, w: 6, h: 4 },
      { id: 'admin', name: '行政大樓', short: '行政', look: 'beige', x: 13, y: 17, w: 6, h: 4 },
      { id: 'siwei', name: '四維堂', short: '四維', look: 'orange', x: 20, y: 17, w: 5, h: 4 },
      { id: 'mainlib', name: '中正圖書館', short: '總圖', look: 'red', x: 26, y: 17, w: 8, h: 4 },
      // 果夫樓、志希樓其實在四維道北邊、正門進來那一帶，遊戲裡放在總圖東邊 TODO：待確認
      { id: 'guofu', name: '果夫樓', short: '果夫', look: 'beige', x: 35, y: 17, w: 6, h: 4 },
      { id: 'zhixi', name: '志希樓', short: '志希', look: 'beige', x: 42, y: 17, w: 6, h: 4 },
      // 社會科學資料中心（天放樓）：四維道東段南邊，李園附近
      { id: 'social_data', name: '社資中心', short: '社資', look: 'beige', x: 50, y: 17, w: 7, h: 4 },
      // 體育館：其實在田徑場西邊、渡賢橋北邊，遊戲裡放在渡賢橋過去的南岸 TODO：待確認
      { id: 'gym', name: '體育館', short: '體育', look: 'beige', x: 15, y: 26, w: 7, h: 4 },
      // 指南溪南邊、山腳：國際大樓電梯的山下入口（其實國際大樓在山上）TODO：待確認 電梯入口位置
      { id: 'intl_down', name: '國際大樓', short: '電梯', look: 'red', x: 5, y: 26, w: 5, h: 4 },
    ],
    npcs: [
      { id: 'senior', name: '直屬學姊', x: 24, y: 10, sprite: 'npc' },
      // 正門口的公車站「政大站」（指南路南側人行道），開場的第一個任務
      { id: 'zhinan_stop', name: '公車站牌（政大站）', x: 20, y: 9, sprite: 'sign' },
      // 社團博覽會攤位：四維堂北邊的草地 TODO：待確認 社博實際擺攤的地點
      { id: 'club_booth', name: '社團攤位', x: 19, y: 14, sprite: 'npc' },
      { id: 'huahua', name: '花花', x: 19, y: 22, sprite: 'dog' },
      { id: 'magpie', name: '台灣藍鵲', x: 35, y: 22, sprite: 'magpie' },
      // 跟室友出校園吃飯的支線（src/data/food_quest.js）：美食街招牌在指南路對面
      { id: 'food_street', name: '美食街', x: 16, y: 5, sprite: 'sign' },
    ],
    warps: [
      { x: 27, y: 32, to: { map: 'up', x: 3, y: 3 } },
      { x: 28, y: 32, to: { map: 'up', x: 4, y: 3 } },
    ],
    labels: [
      { text: '景美溪', x: 2, y: 14 },
      { text: '社團攤位', x: 19.5, y: 13.6 },
      { text: '道南橋', x: 2, y: 6.3 },
      { text: '指南路二段', x: 34, y: 8 },
      { text: '正門', x: 22.5, y: 9 },
      { text: '四維道', x: 10, y: 15.5 },
      { text: '指南溪（醉夢溪）', x: 44, y: 24.5 },
      { text: '渡賢橋', x: 12.5, y: 23.2 },
      { text: '濟賢橋', x: 27.5, y: 23.2 },
      { text: '美食街', x: 16.5, y: 4.3 },
    ],
    flowers: 60,
    start: { x: 21, y: 9, dir: 'left' }, // 剛在政大站下公車，面向站牌
  },

  up: {
    name: '山上宿舍區',
    w: 44,
    h: 24,
    water: [],
    asphalt: [{ x: 1, y: 8, w: 42, h: 2 }], // 環山道（校車走這條）
    roads: [
      { x: 1, y: 6, w: 42, h: 1 }, // 好漢坡上來的步道
      { x: 1, y: 10, w: 42, h: 1 }, // 環山道南側人行道
      { x: 16, y: 10, w: 1, h: 10 }, // 往自強十舍、人文廣場
      { x: 17, y: 16, w: 26, h: 1 }, // 國際大樓、藝文中心、道藩樓前
      { x: 3, y: 16, w: 13, h: 4 }, // 人文廣場（自強十舍圍起來的廣場）
    ],
    bridges: [],
    stairs: [{ x: 3, y: 1, w: 2, h: 5 }], // 好漢坡（往山下）
    trees: [
      { x: 1, y: 21, w: 42, h: 2 },
      { x: 6, y: 1, w: 1, h: 4 },
      { x: 18, y: 2, w: 2, h: 3 },
      { x: 30, y: 2, w: 3, h: 4 },
      { x: 18, y: 18, w: 24, h: 2 },
      { x: 1, y: 12, w: 1, h: 4 },
    ],
    buildings: [
      { id: 'ziqiang', name: '自強宿舍', short: '自強', look: 'orange', x: 8, y: 2, w: 8, h: 4 },
      { id: 'comm', name: '傳播學院', short: '傳院', look: 'red', x: 21, y: 2, w: 8, h: 4 },
      // 自強十舍：山上最高的宿舍，安九在它的 C 棟地下室
      { id: 'zi10', name: '自強十舍', short: '自十', look: 'orange', x: 3, y: 12, w: 7, h: 4 },
      { id: 'an9', name: '安九便利商店', short: '安九', look: 'beige', x: 10, y: 12, w: 5, h: 4 },
      { id: 'intl_up', name: '國際大樓電梯', short: '電梯', look: 'red', x: 18, y: 12, w: 6, h: 4 },
      { id: 'arts', name: '藝文中心', short: '藝文', look: 'beige', x: 26, y: 12, w: 6, h: 4 },
      // 季陶樓、道藩樓：山上的教學大樓，確切位置還沒對照山上校區地圖 TODO：待確認
      { id: 'jitao', name: '季陶樓', short: '季陶', look: 'orange', x: 34, y: 2, w: 8, h: 4 },
      { id: 'daofan', name: '道藩樓', short: '道藩', look: 'beige', x: 34, y: 12, w: 7, h: 4 },
    ],
    npcs: [
      // 校車「百年樓站」在國際大樓、傳院附近 TODO：待確認 站牌確切位置
      { id: 'bus_stop', name: '校車站牌', x: 22, y: 11, sprite: 'sign' },
      // 室友小遠：在自強宿舍門口附近走來走去（wander：離原位最多幾格），
      // 你走到 greet 格以內，他會走過來打招呼（每次進這張地圖一次）
      {
        id: 'roommate', name: '室友小遠', x: 14, y: 7, sprite: 'roommate',
        wander: 2, greet: 4,
        greetLines: ['小遠：欸！你就是新室友吧？', '小遠：我是小遠，住同一間。有空來找我聊聊～'],
      },
    ],
    warps: [
      { x: 3, y: 1, to: { map: 'down', x: 27, y: 30 } },
      { x: 4, y: 1, to: { map: 'down', x: 28, y: 30 } },
    ],
    labels: [
      { text: '環山道', x: 12, y: 9 },
      { text: '人文廣場', x: 9, y: 18 },
    ],
    flowers: 40,
    start: { x: 4, y: 6, dir: 'down' },
  },
};

// 國際大樓：山下和山上之間的電梯（從門互動）
export const ELEVATORS = {
  intl_down: { map: 'up', x: 21, y: 16, dir: 'down' },
  intl_up: { map: 'down', x: 7, y: 30, dir: 'down' },
};

// 簡單的固定亂數，讓花和樹每次位置都一樣
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function fill(grid, r, tile) {
  for (let y = r.y; y < r.y + r.h; y++) {
    for (let x = r.x; x < r.x + r.w; x++) grid[y][x] = tile;
  }
}

export function buildMap(key) {
  const def = MAP_DEFS[key];
  const grid = Array.from({ length: def.h }, () => Array(def.w).fill(T.GRASS));

  // 外圍種樹
  for (let x = 0; x < def.w; x++) {
    grid[0][x] = T.TREE;
    grid[def.h - 1][x] = T.TREE;
  }
  for (let y = 0; y < def.h; y++) {
    grid[y][0] = T.TREE;
    grid[y][def.w - 1] = T.TREE;
  }

  def.water.forEach((r) => fill(grid, r, T.WATER));
  (def.trees || []).forEach((r) => fill(grid, r, T.TREE));
  (def.asphalt || []).forEach((r) => {
    fill(grid, r, T.ASPHALT);
    if (r.h >= 2) fill(grid, { ...r, h: 1 }, T.ASPHALT_LINE); // 兩線道：上面那排畫虛線
  });
  def.roads.forEach((r) => fill(grid, r, T.ROAD));
  def.bridges.forEach((r) => fill(grid, r, T.BRIDGE));
  def.stairs.forEach((r) => fill(grid, r, T.STAIRS));

  const doors = {}; // "x,y" -> building id
  def.buildings.forEach((b) => {
    fill(grid, { x: b.x, y: b.y, w: b.w, h: b.h - 1 }, T.ROOF);
    fill(grid, { x: b.x, y: b.y + b.h - 1, w: b.w, h: 1 }, T.WALL);
    const dx = b.x + Math.floor(b.w / 2);
    const dy = b.y + b.h - 1;
    grid[dy][dx] = T.DOOR;
    doors[`${dx},${dy}`] = b.id;
    // 有整棟圖的建築：圖的透明邊看起來是草地，就讓它真的是草地、走得過去
    const fp = FOOTPRINTS[b.id];
    if (fp && fp.length === b.h && fp[0].length === b.w) {
      fp.forEach((row, ry) =>
        [...row].forEach((c, rx) => {
          if (c === '.') grid[b.y + ry][b.x + rx] = T.GRASS;
        }),
      );
    }
  });

  // 隨機點綴花
  const rand = seeded(key.length * 97);
  for (let i = 0; i < def.flowers; i++) {
    const x = 1 + Math.floor(rand() * (def.w - 2));
    const y = 1 + Math.floor(rand() * (def.h - 2));
    if (grid[y][x] === T.GRASS) grid[y][x] = T.FLOWER;
  }

  return { key, ...def, grid, doors };
}

export function buildingName(id) {
  for (const def of Object.values(MAP_DEFS)) {
    const b = def.buildings.find((bb) => bb.id === id);
    if (b) return b.name;
  }
  return id;
}

// 找任務目標（建築或 NPC）在哪張地圖、哪個位置，小地圖和目標箭頭會用到
export function findTarget(id) {
  for (const [map, def] of Object.entries(MAP_DEFS)) {
    const b = def.buildings.find((bb) => bb.id === id);
    if (b) return { map, kind: 'building', x: b.x, y: b.y, w: b.w, h: b.h, name: b.name };
    const n = def.npcs.find((nn) => nn.id === id);
    if (n) return { map, kind: 'npc', x: n.x, y: n.y, w: 1, h: 1, name: n.name };
  }
  return null;
}

export function mapName(key) {
  return MAP_DEFS[key] ? MAP_DEFS[key].name : key;
}

export function mapStart(key) {
  return MAP_DEFS[key].start;
}

// 這一格走得過去嗎（舊存檔換新地圖時，用來檢查存的位置還能不能站）
export function walkable(map, x, y) {
  const row = map.grid[y];
  if (!row || row[x] === undefined || SOLID.has(row[x])) return false;
  return !map.npcs.some((n) => n.x === x && n.y === y);
}
