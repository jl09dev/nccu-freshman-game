// 政大美食地圖的資料。改店家只要改這個檔案。
//
// 店家來源：一篇政大學長姐整理的正門口平價餐廳分享文（使用者提供），
// 2026-12-13 用 Google 地圖逐間確認還有營業才放進來。
// 文章裡的豬芙蕾、一家烤肉飯在 Google 地圖上標「永久歇業」，所以沒放；
// 原汁牛肉麵、首思義、Q burger 在政大附近查不到，也先沒放。
// 介紹是照文章內容重新寫的，是個人心得，不是官方資料；營業時間常變，所以不放。
//
// 每一間店一行，欄位：
//   name   店名（照 Google 地圖上的名字）
//   area   在哪一區，要對到下面 AREAS 的 id
//   type   類型（篩選按鈕會自動照這欄產生，類型越少越好按）
//   price  價位，照文章的分法：低＝100 內、中＝100～150、高＝150 以上
//   stars  （可以不寫）學長姐給幾顆星
//   note   一句話介紹
//   x, y   （可以不寫）在美食地圖上的位置，0～100，左上角是 0,0。
//          不寫的話會自動排在那一區的框框裡（同一區照陣列順序，由西往東排）。

export const PRICE_NOTE = '價位：低＝100 元內、中＝100～150、高＝150 以上';

export const FOODS = [
  // ---- 新光路一段 ----
  { name: 'Mr. Light 輕食先生', area: 'xinguang', type: '健康餐', price: '中～高', stars: 5, note: '主食、肉、配菜、醬汁都能自己配，離學校稍遠' },

  // ---- 指南路二段 西段 ----
  { name: '樂坡 BonBox', area: 'west', type: '健康餐', price: '中～高', stars: 5, note: '舒肥健康餐盒，種類多，可以線上預訂' },
  { name: '雞肉本家 政大店', area: 'west', type: '便當・飯', price: '中', stars: 3, note: '雞肉飯餐盒，高麗菜給得多' },
  { name: '尚欣早午餐', area: 'west', type: '早午餐', price: '低～中', stars: 4, note: '品項多又便宜，推薦辣奶辛拉麵；沒有洗手間、常常客滿' },

  // ---- 指南路二段 中段（119 巷、萬壽路口） ----
  { name: '食鼎鵝肉', area: 'middle', type: '便當・飯', price: '中～高', stars: 5, note: '鵝肉便當可以挑 3 樣小菜，店面變大位子比較多' },
  { name: '血盅紅', area: 'middle', type: '鍋物', price: '低～中', stars: 3, note: '小火鍋、麻辣鴨血，推薦豆腐鍋；內用位子很少' },
  { name: '高句麗', area: 'middle', type: '異國料理', price: '中～高', stars: 4, note: '韓式料理在二樓，小菜、飯、湯、飲料可以自己拿' },
  { name: '喜記港式燒臘', area: 'middle', type: '便當・飯', price: '中', stars: 5, note: '推薦烤雞飯、油雞飯，偏油偏鹹；有免費紅茶和湯' },

  // ---- 指南路二段 東段 ----
  { name: '花漾夯夯鍋', area: 'east', type: '鍋物', price: '高', note: '火鍋，自助吧的蔬菜和飲料很多；Google 上寫 259 元起' },
  { name: '提洛斯義式廚房', area: 'east', type: '異國料理', price: '高', stars: 5, note: '義大利麵，推薦南瓜口味；有免費飲料和玉米濃湯' },
  { name: '滇味廚房', area: 'east', type: '異國料理', price: '中～高', stars: 3, note: '雲南菜，位子多，適合一群人去' },
  { name: '政大關東煮', area: 'east', type: '小吃', price: '低', stars: 5, note: '只有幾個吧台座位，常常要排隊；內用可以續湯' },
  { name: '金鮨日式料理', area: 'east', type: '異國料理', price: '中～高', stars: 4, note: '推薦照燒雞腿定食，味噌湯和麥茶免費' },
  { name: '華越美食', area: 'east', type: '便當・飯', price: '低～中', stars: 3, note: '中式和越式便當都有，有免費紅茶和湯；油煙味比較重' },
  { name: '富美豚骨麻辣燙', area: 'east', type: '鍋物', price: '中', stars: 5, note: '秤重計價，大約 100～150；湯頭好喝，愛吃辣必去' },

  // ---- 校內 ----
  { name: '小尚品（達賢館）', area: 'campus', type: '鍋物', price: '高', note: '達賢圖書館 1 樓的火鍋，自助吧只有飲料和冰淇淋' },
];

// 地圖上的區域（示意圖，不照比例）。方向跟遊戲地圖一樣：上面是北邊。
// 店家都在指南路北邊那一排，所以示意圖把北邊畫大、校園畫小。
// box：[左, 上, 寬, 高]，單位是地圖的百分比。
// 分區是照 Google 地圖上的位置由西往東切的。
export const AREAS = [
  { id: 'xinguang', name: '新光路（稍遠）', color: '#8fb8de', box: [7, 6, 15, 50] },
  { id: 'west', name: '指南路 西段', color: '#e8834a', box: [24, 6, 22, 50] },
  { id: 'middle', name: '中段・119巷', color: '#f4d35e', box: [48, 6, 22, 50] },
  { id: 'east', name: '指南路 東段', color: '#cdb27a', box: [72, 6, 25, 50] },
  { id: 'campus', name: '校內（達賢圖書館）', color: '#d27058', box: [60, 72, 36, 22] },
];
