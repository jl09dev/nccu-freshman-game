// 地圖資料：用程式「蓋」地圖，不用手畫一大堆字元。
// 之後換成 Tiled 做的地圖時，只要讓 buildMap() 回傳同樣格式就好。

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
// 方向：上面是北邊。山下校區北邊是景美溪，南邊（下面）是指南山，所以好漢坡在山下地圖的右下角，
//       在山上地圖的上面。
// 位置參考：政大官方〈校內平面圖〉的建築清單（山下／山上各有哪些樓）和公開資料；
//          官方圖沒有座標，相對位置是簡化、推估的，不照比例。
//          TODO：待確認 各建築實際的東西南北關係，請熟悉校園的人看過再微調。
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
    w: 44,
    h: 32,
    water: [
      { x: 1, y: 1, w: 42, h: 2 }, // 景美溪
      { x: 33, y: 3, w: 2, h: 23 }, // 醉夢溪（南北向，往北流進景美溪）
      { x: 35, y: 24, w: 8, h: 2 }, // 醉夢溪（從東邊山裡流下來）
      { x: 28, y: 4, w: 3, h: 3 }, // 達賢圖書館旁的水池
    ],
    asphalt: [{ x: 1, y: 9, w: 42, h: 2 }], // 指南路二段
    roads: [
      { x: 1, y: 3, w: 42, h: 1 }, // 河堤步道
      { x: 1, y: 8, w: 42, h: 1 }, // 指南路北側人行道
      { x: 1, y: 11, w: 42, h: 1 }, // 指南路南側人行道
      { x: 10, y: 11, w: 2, h: 8 }, // 正門進來的四維道
      { x: 9, y: 18, w: 6, h: 1 }, // 四維堂前廣場
      { x: 1, y: 17, w: 42, h: 1 }, // 行政大樓、商院、莊敬前
      { x: 1, y: 23, w: 32, h: 1 }, // 總圖、四維堂前
      { x: 20, y: 17, w: 1, h: 13 }, // 南北向小路
      { x: 38, y: 17, w: 1, h: 13 }, // 莊敬往好漢坡
      { x: 1, y: 29, w: 39, h: 1 }, // 南邊山腳步道
    ],
    bridges: [
      { x: 6, y: 1, w: 2, h: 2 }, // 道南橋（跨景美溪）
      { x: 33, y: 3, w: 2, h: 1 },
      { x: 33, y: 8, w: 2, h: 1 },
      { x: 33, y: 11, w: 2, h: 1 },
      { x: 33, y: 17, w: 2, h: 1 }, // 濟賢橋（跨醉夢溪）TODO：待確認 橋名對應位置
      { x: 38, y: 24, w: 1, h: 2 }, // 渡賢橋 TODO：待確認 橋名對應位置
    ],
    stairs: [{ x: 40, y: 27, w: 2, h: 4 }], // 好漢坡（往山上）
    trees: [
      { x: 9, y: 13, w: 1, h: 4 }, // 四維道兩旁的行道樹
      { x: 12, y: 13, w: 1, h: 4 },
      { x: 35, y: 4, w: 8, h: 3 },
      { x: 2, y: 25, w: 4, h: 3 },
      { x: 9, y: 25, w: 3, h: 2 },
      { x: 35, y: 26, w: 2, h: 2 },
      { x: 22, y: 19, w: 3, h: 3 },
      { x: 36, y: 19, w: 1, h: 4 },
      { x: 40, y: 19, w: 2, h: 4 },
    ],
    buildings: [
      // 指南路北邊（靠景美溪）
      { id: 'general', name: '綜合院館', short: '綜院', look: 'orange', x: 12, y: 4, w: 8, h: 4 },
      { id: 'daxian', name: '達賢圖書館', short: '達賢', look: 'beige', x: 22, y: 4, w: 6, h: 4 },
      // 正門進來
      { id: 'health', name: '體檢站', short: '體檢', look: 'beige', x: 3, y: 13, w: 5, h: 4 },
      { id: 'admin', name: '行政大樓', short: '行政', look: 'beige', x: 13, y: 13, w: 7, h: 4 },
      { id: 'commerce', name: '商學院', short: '商院', look: 'red', x: 22, y: 13, w: 8, h: 4 },
      { id: 'mainlib', name: '中正圖書館', short: '總圖', look: 'red', x: 1, y: 19, w: 7, h: 4 },
      { id: 'siwei', name: '四維堂', short: '四維', look: 'orange', x: 10, y: 19, w: 5, h: 4 },
      // 醉夢溪東邊
      { id: 'zhuangjing', name: '莊敬宿舍', short: '莊敬', look: 'orange', x: 36, y: 13, w: 7, h: 4 },
      // 山腳：國際大樓的電梯（其實國際大樓在山上，這裡是電梯的山下入口）TODO：待確認
      { id: 'intl_down', name: '國際大樓', short: '電梯', look: 'red', x: 27, y: 25, w: 5, h: 4 },
    ],
    npcs: [
      { id: 'senior', name: '直屬學姊', x: 12, y: 12, sprite: 'npc' },
      { id: 'huahua', name: '花花', x: 16, y: 18, sprite: 'dog' },
      { id: 'magpie', name: '台灣藍鵲', x: 31, y: 20, sprite: 'magpie' },
    ],
    warps: [
      { x: 40, y: 30, to: { map: 'up', x: 3, y: 3 } },
      { x: 41, y: 30, to: { map: 'up', x: 4, y: 3 } },
    ],
    labels: [
      { text: '景美溪', x: 22, y: 1.5 },
      { text: '道南橋', x: 7, y: 0.5 },
      { text: '指南路二段', x: 28, y: 10 },
      { text: '正門', x: 11, y: 11.5 },
      { text: '醉夢溪', x: 34, y: 21 },
      { text: '四維道', x: 11, y: 15 },
    ],
    flowers: 45,
    start: { x: 10, y: 12, dir: 'down' },
  },

  up: {
    name: '山上宿舍區',
    w: 34,
    h: 24,
    water: [],
    asphalt: [{ x: 1, y: 8, w: 32, h: 2 }], // 環山道（校車走這條）
    roads: [
      { x: 1, y: 6, w: 32, h: 1 }, // 好漢坡上來的步道
      { x: 1, y: 10, w: 32, h: 1 }, // 環山道南側人行道
      { x: 16, y: 10, w: 1, h: 10 }, // 往自強十舍、人文廣場
      { x: 17, y: 16, w: 16, h: 1 }, // 國際大樓、藝文中心前
      { x: 3, y: 16, w: 13, h: 4 }, // 人文廣場（自強十舍圍起來的廣場）
    ],
    bridges: [],
    stairs: [{ x: 3, y: 1, w: 2, h: 5 }], // 好漢坡（往山下）
    trees: [
      { x: 1, y: 21, w: 32, h: 2 },
      { x: 6, y: 1, w: 1, h: 4 },
      { x: 18, y: 2, w: 2, h: 3 },
      { x: 30, y: 2, w: 3, h: 4 },
      { x: 18, y: 18, w: 14, h: 2 },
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
    ],
    npcs: [
      // 校車「百年樓站」在國際大樓、傳院附近 TODO：待確認 站牌確切位置
      { id: 'bus_stop', name: '校車站牌', x: 22, y: 11, sprite: 'sign' },
    ],
    warps: [
      { x: 3, y: 1, to: { map: 'down', x: 40, y: 28 } },
      { x: 4, y: 1, to: { map: 'down', x: 41, y: 28 } },
    ],
    labels: [
      { text: '環山道', x: 12, y: 9 },
      { text: '人文廣場', x: 9, y: 18 },
    ],
    flowers: 30,
    start: { x: 4, y: 6, dir: 'down' },
  },
};

// 國際大樓：山下和山上之間的電梯（從門互動）
export const ELEVATORS = {
  intl_down: { map: 'up', x: 21, y: 16, dir: 'down' },
  intl_up: { map: 'down', x: 29, y: 29, dir: 'down' },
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
