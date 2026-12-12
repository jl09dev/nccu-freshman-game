// 像素素材清單：Ninja Adventure Asset Pack（Pixel-boy & AAA，CC0 授權）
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
  boy: { file: 'assets/characters/Boy.png' }, // 主角
  girl: { file: 'assets/characters/Princess.png' }, // 學姊
  dog: { file: 'assets/animals/DogOrange.png', w: 18, h: 16 }, // 校狗花花
  bird: { file: 'assets/animals/ParrotBlue.png' }, // 台灣藍鵲
};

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

export const TEXTURES = {
  'tile-0': [GRASS], // 草地
  'tile-1': [['floor', 418]], // 道路（淺灰石板）
  'tile-2': [GRASS, ['house', 80]], // 牆（有窗戶）
  'tile-3': [GRASS, ['house', 79]], // 門
  'tile-4': [GRASS, ['nature', 241]], // 樹叢
  'tile-5': [['water', 67]], // 水
  'tile-6': [['water', 365]], // 木橋
  'tile-7': [GRASS, ['house', 46]], // 屋頂
  'tile-8': [GRASS, ['element', 201]], // 石階（好漢坡）
  'tile-9': [GRASS, ['nature', 267]], // 花

  // 房子邊角：WorldScene 會看旁邊的格子，有這些圖就用，沒有就用上面的 tile-7、tile-2
  'tile-7-top-l': [GRASS, ['house', 12]],
  'tile-7-top-m': [GRASS, ['house', 13]],
  'tile-7-top-r': [GRASS, ['house', 15]],
  'tile-7-mid-l': [GRASS, ['house', 45]],
  'tile-7-mid-r': [GRASS, ['house', 48]],
  'tile-2-l': [GRASS, ['house', 78]],
  'tile-2-r': [GRASS, ['house', 81]],

  ...character('player', 'boy', true),
  ...character('npc', 'girl', false),
  'dog-down': [['dog', 0, { x: -1 }]],
  'magpie-down': [['bird', 0]],
  'sign-down': [['nature', 197]],
};
