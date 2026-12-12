// 政大美食地圖的資料。改店家只要改這個檔案。
//
// ⚠️ 目前全部是「範例」假資料，不是真的店！等找好政大美食清單再換掉。
//
// 每一間店一行，欄位：
//   name   店名
//   area   在哪一區，要對到下面 AREAS 的 id（campus / zhinan / east / hill）
//   type   類型，例如 飯、麵、早餐、小吃、飲料、甜點、宵夜（篩選按鈕會自動照這欄產生）
//   price  價位，直接寫文字，例如 '100 以下'、'100–200'
//   note   一句話介紹（推薦什麼、營業時間、要不要排隊…）
//   x, y   （可以不寫）在美食地圖上的位置，0～100，左上角是 0,0。
//          不寫的話會自動排在那一區的框框裡。

export const FOODS = [
  { name: '範例店家 A（待填）', area: 'campus', type: '飯', price: '100 以下', note: '這是假資料，之後換成真的店' },
  { name: '範例店家 B（待填）', area: 'campus', type: '飲料', price: '100 以下', note: '這是假資料' },
  { name: '範例店家 C（待填）', area: 'zhinan', type: '麵', price: '100–200', note: '這是假資料' },
  { name: '範例店家 D（待填）', area: 'zhinan', type: '早餐', price: '100 以下', note: '這是假資料' },
  { name: '範例店家 E（待填）', area: 'zhinan', type: '小吃', price: '100 以下', note: '這是假資料' },
  { name: '範例店家 F（待填）', area: 'east', type: '甜點', price: '100–200', note: '這是假資料' },
  { name: '範例店家 G（待填）', area: 'east', type: '飯', price: '100–200', note: '這是假資料' },
  { name: '範例店家 H（待填）', area: 'hill', type: '宵夜', price: '100 以下', note: '這是假資料' },
];

// 地圖上的區域（示意圖，不照比例）。方向跟遊戲地圖一樣：上面是北邊。
// box：[左, 上, 寬, 高]，單位是地圖的百分比。
// TODO：待確認 各區的名字和位置，等店家清單來了照實際情況調整
export const AREAS = [
  { id: 'zhinan', name: '正門對面・指南路', color: '#e8834a', box: [12, 6, 50, 16] },
  { id: 'east', name: '指南路往東', color: '#cdb27a', box: [66, 6, 30, 16] },
  { id: 'campus', name: '山下校區', color: '#d27058', box: [12, 34, 84, 30] },
  { id: 'hill', name: '山上宿舍區', color: '#8fb8de', box: [30, 78, 50, 18] },
];
