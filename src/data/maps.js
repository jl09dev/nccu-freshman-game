// 地圖資料：用程式「蓋」地圖，不用手畫一大堆字元。
// 之後換成 Tiled 做的地圖時，只要讓 buildMap() 回傳同樣格式就好。

export const TILE = 16;

export const T = {
  GRASS: 0,
  ROAD: 1,
  WALL: 2,
  DOOR: 3,
  TREE: 4,
  WATER: 5,
  BRIDGE: 6,
  ROOF: 7,
  STAIRS: 8,
  FLOWER: 9,
};

// 走不過去的格子
export const SOLID = new Set([T.WALL, T.DOOR, T.TREE, T.WATER, T.ROOF]);

// ---------- 地圖定義 ----------
// building: { id, name, short, look, x, y, w, h }，門固定在最下面一排的正中間
//           short：小地圖上的簡稱；look：房子樣子 red（紅磚）／orange（橘瓦）／beige（米色）
// npc:      { id, name, x, y, sprite }
// warp:     踩到 (x,y) 就傳送到 to.map 的 (to.x, to.y)

const MAP_DEFS = {
  down: {
    name: '山下校區',
    w: 40,
    h: 30,
    roads: [
      { x: 1, y: 6, w: 38, h: 1 },   // 北邊道路（商院、傳院、達賢前）
      { x: 1, y: 11, w: 38, h: 1 },  // 醉夢溪南岸
      { x: 1, y: 17, w: 38, h: 1 },  // 行政大樓、總圖前
      { x: 1, y: 23, w: 38, h: 1 },  // 綜院、宿舍前
      { x: 19, y: 6, w: 2, h: 24 },  // 校門主幹道
    ],
    water: [{ x: 1, y: 8, w: 38, h: 2 }], // 醉夢溪
    bridges: [{ x: 19, y: 8, w: 2, h: 2 }],
    stairs: [{ x: 36, y: 1, w: 2, h: 5 }], // 好漢坡（往山上）
    buildings: [
      { id: 'commerce', name: '商學院', short: '商院', look: 'red', x: 3, y: 2, w: 7, h: 4 },
      { id: 'comm', name: '傳播學院', short: '傳院', look: 'orange', x: 11, y: 2, w: 6, h: 4 },
      { id: 'daxian', name: '達賢圖書館', short: '達賢', look: 'beige', x: 23, y: 2, w: 6, h: 4 },
      { id: 'intl_down', name: '國際大樓', short: '國際', look: 'red', x: 30, y: 2, w: 5, h: 4 },
      { id: 'admin', name: '行政大樓', short: '行政', look: 'beige', x: 3, y: 13, w: 7, h: 4 },
      { id: 'mainlib', name: '中正圖書館', short: '總圖', look: 'red', x: 23, y: 13, w: 8, h: 4 },
      { id: 'general', name: '綜合院館', short: '綜院', look: 'orange', x: 3, y: 19, w: 7, h: 4 },
      { id: 'health', name: '體檢站', short: '體檢', look: 'beige', x: 11, y: 19, w: 5, h: 4 },
      { id: 'zhuangjing', name: '莊敬宿舍', short: '莊敬', look: 'orange', x: 26, y: 19, w: 8, h: 4 },
    ],
    npcs: [
      { id: 'senior', name: '直屬學姊', x: 21, y: 26, sprite: 'npc' },
      { id: 'huahua', name: '花花', x: 13, y: 15, sprite: 'dog' },
      { id: 'magpie', name: '台灣藍鵲', x: 33, y: 12, sprite: 'magpie' },
    ],
    warps: [
      { x: 36, y: 1, to: { map: 'up', x: 14, y: 17 } },
      { x: 37, y: 1, to: { map: 'up', x: 15, y: 17 } },
    ],
    flowers: 40,
    start: { x: 19, y: 27, dir: 'up' },
  },

  up: {
    name: '山上宿舍區',
    w: 30,
    h: 20,
    roads: [
      { x: 1, y: 7, w: 28, h: 1 },
      { x: 14, y: 7, w: 2, h: 12 },
    ],
    water: [],
    bridges: [],
    stairs: [{ x: 14, y: 18, w: 2, h: 1 }], // 好漢坡（往山下）
    buildings: [
      { id: 'ziqiang', name: '自強宿舍', short: '自強', look: 'orange', x: 3, y: 2, w: 8, h: 5 },
      { id: 'an9', name: '安九便利商店', short: '安九', look: 'beige', x: 16, y: 4, w: 5, h: 3 },
      { id: 'intl_up', name: '國際大樓電梯', short: '電梯', look: 'red', x: 22, y: 3, w: 5, h: 4 },
    ],
    npcs: [
      { id: 'bus_stop', name: '校車站牌', x: 9, y: 9, sprite: 'sign' },
    ],
    warps: [
      { x: 14, y: 18, to: { map: 'down', x: 36, y: 2 } },
      { x: 15, y: 18, to: { map: 'down', x: 37, y: 2 } },
    ],
    flowers: 25,
    start: { x: 14, y: 16, dir: 'up' },
  },
};

// 國際大樓：山下和山上之間的電梯（從門互動）
export const ELEVATORS = {
  intl_down: { map: 'up', x: 24, y: 8, dir: 'down' },
  intl_up: { map: 'down', x: 32, y: 7, dir: 'down' },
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
