// 像素素材清單：Ninja Adventure Asset Pack（Pixel-boy & AAA，CC0 授權）
// 台灣藍鵲、道具圖示是本專案自己畫的（tools/draw-pixel-art.py 產生，CC0）
// https://pixel-boy.itch.io/ninja-adventure-asset-pack
//
// SHEETS：素材圖片。w、h 是每一格的寬高，沒寫就是 16×16。
// 格子編號從 0 開始，由左到右、由上到下數（例如一排 22 格，第 2 排第 1 格就是 22）。
//
// TEXTURES：texture key → 要疊哪些格子，[素材名稱, 格子編號, (可選) { x, y } 位移]，
// 由下往上畫成一張 16×16 的圖。key 名稱跟以前程式畫的一樣，其他檔案不用改。

export const SHEETS = {
  field: { file: 'assets/tiles/TilesetField.png' }, // 一排 5 格：草地
  floor: { file: 'assets/tiles/TilesetFloor.png' }, // 一排 22 格：地板、道路
  nature: { file: 'assets/tiles/TilesetNature.png' }, // 一排 24 格：樹叢、花、木牌
  water: { file: 'assets/tiles/TilesetWater.png' }, // 一排 28 格：水、木橋
  house: { file: 'assets/tiles/TilesetHouse.png' }, // 一排 33 格：紅磚房子
  element: { file: 'assets/tiles/TilesetElement.png' }, // 一排 16 格：石階
  campus: { file: 'assets/tiles/CampusExtra.png' }, // 本專案自己畫的（CC0）：0 紅磚道、1 柏油路、2 柏油路＋虛線
  boy: { file: 'assets/characters/Boy.png' }, // 主角
  girl: { file: 'assets/characters/Princess.png' }, // 學姊
  roommate: { file: 'assets/characters/Roommate.png' }, // 室友小遠（素材包的 Villager3）
  dog: { file: 'assets/animals/DogOrange.png', w: 18, h: 16 }, // 校狗花花
  magpie: { file: 'assets/animals/BlueMagpie.png' }, // 台灣藍鵲（本專案自己畫的，CC0）：0 停著、1～2 飛、3～4 叼著學生證飛
  items: { file: 'assets/items/Items.png' }, // 道具（本專案自己畫的，CC0）：順序見 src/data/items.js
};

// 校園建築整棟的像素圖（Codex 依政大照片原創，透明背景，見 assets/buildings/README.md）
// 圖的大小剛好是 maps.js 那棟建築的 w × h 格；檔名＝建築 id。
// 不在這個清單裡的建築（安九、山上電梯口）照舊用 TilesetHouse 拼的房子。
export const BUILDING_SPRITES = [
  'health', 'zhuangjing_n', 'daxian', 'journalism', 'commerce', 'zhuangjing', 'general', 'admin', 'siwei',
  'mainlib', 'intl_down', 'ziqiang', 'comm', 'zi10', 'arts',
  'daren', 'dayong', 'information', 'research', 'yixian', 'guofu', 'zhixi', 'social_data', 'gym',
  'jitao', 'daofan',
];

// 草地放在最底層，有透明邊的圖（樹叢、花、房子邊角）才不會露出黑底
const GRASS = ['field', 36];

// 角色圖一排 4 格：下、上、左、右；第 1 排站著，第 2、4 排是走路的兩隻腳
const DIRS = ['down', 'up', 'left', 'right'];
function character(prefix, sheet, withWalk) {
  const out = {};
  DIRS.forEach((dir, col) => {
    out[`${prefix}-${dir}`] = [[sheet, col]];
    if (withWalk) {
      out[`${prefix}-${dir}-1`] = [[sheet, 4 + col]];
      out[`${prefix}-${dir}-3`] = [[sheet, 12 + col]];
    }
  });
  return out;
}

// 一種房子在 TilesetHouse 佔 4 格寬：第 1 排屋頂上緣、第 2 排屋簷、第 3 排牆（左牆、門、窗、右牆）
// col 是最左邊那格是第幾欄；一排 33 格
function house(look, col) {
  const f = (row, dx) => [GRASS, ['house', row * 33 + col + dx]];
  return {
    [`tile-7-${look}-top-l`]: f(0, 0),
    [`tile-7-${look}-top-m`]: f(0, 1),
    [`tile-7-${look}-top-r`]: f(0, 3),
    [`tile-7-${look}-mid-l`]: f(1, 0),
    [`tile-7-${look}-mid-m`]: f(1, 1),
    [`tile-7-${look}-mid-r`]: f(1, 3),
    [`tile-2-${look}-l`]: f(2, 0),
    [`tile-2-${look}-m`]: f(2, 2),
    [`tile-2-${look}-r`]: f(2, 3),
    [`tile-3-${look}`]: f(2, 1),
  };
}

export const TEXTURES = {
  'tile-0': [GRASS], // 草地
  'tile-1': [['campus', 0]], // 紅磚道
  'tile-2': [GRASS, ['house', 80]], // 牆（有窗戶）
  'tile-3': [GRASS, ['house', 79]], // 門
  'tile-4': [GRASS, ['nature', 241]], // 樹叢
  'tile-5': [['water', 67]], // 水
  'tile-6': [['water', 365]], // 木橋
  'tile-7': [GRASS, ['house', 46]], // 屋頂
  'tile-8': [GRASS, ['element', 201]], // 石階（好漢坡）
  'tile-9': [GRASS, ['nature', 267]], // 花
  'tile-10': [['campus', 1]], // 柏油路（指南路、環山道）
  'tile-11': [['campus', 2]], // 柏油路，下緣有白色虛線

  // 三種房子（maps.js 的 look）＋邊角，WorldScene 會看旁邊的格子挑圖
  ...house('red', 12),
  ...house('orange', 0),
  ...house('beige', 4),

  ...character('player', 'boy', true),
  ...character('npc', 'girl', false),
  ...character('roommate', 'roommate', true), // 會走動，要有走路格
  'dog-down': [['dog', 0, { x: -1 }]],
  'magpie-down': [['magpie', 0]],
  'magpie-fly-1': [['magpie', 1]],
  'magpie-fly-2': [['magpie', 2]],
  'magpie-fly-card-1': [['magpie', 4]], // 叼著學生證，翅膀往上
  'magpie-fly-card-2': [['magpie', 3]], // 叼著學生證，翅膀往下
  'item-card': [['items', 0]], // 被藍鵲叼走時飛起來的學生證
  'sign-down': [['nature', 197]],
};
