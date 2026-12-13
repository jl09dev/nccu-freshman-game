// 支線「跟室友出校園吃飯」（接政大美食地圖）。
// 流程：做完宿舍生存問答（dorm_life）後，山上宿舍門口的室友小遠約你吃飯、給一個條件
//      → 小遊戲 eat_out 裡從學長姐推薦的店挑一間符合的
//      → 下山走出正門、過指南路，到對面的「美食街」招牌跟小遠會合 → 拿到「政大吃貨」徽章。
// 店家資料在 src/data/food.js；條件的判斷寫在下面的 LUNCH_REQUESTS。
//
// 室友就是 maps.js 山上地圖的「室友小遠」（id roommate），美食街招牌在山下指南路對面（id food_street）。

import { FOODS } from './food.js';

const isCheap = (f) => f.price.startsWith('低');

// 室友每次會隨機挑一個條件。test(food) 回傳 true 代表這間店符合。
export const LUNCH_REQUESTS = [
  {
    say: '我這個月生活費快沒了……找一間「價位低」的好不好？',
    hint: '價位是「低」或「低～中」的店',
    test: isCheap,
  },
  {
    say: '天氣好冷，好想吃熱熱的鍋！',
    hint: '類型是「鍋物」的店',
    test: (f) => f.type === '鍋物',
  },
  {
    say: '最近吃太多炸的了，想吃健康一點的。',
    hint: '類型是「健康餐」的店',
    test: (f) => f.type === '健康餐',
  },
  {
    say: '好想吃異國料理喔，韓式、日式、義大利麵都可以！',
    hint: '類型是「異國料理」的店',
    test: (f) => f.type === '異國料理',
  },
  {
    say: '想吃便當，但是要學長姐給 5 顆星的那種！',
    hint: '類型是「便當・飯」而且有 ★★★★★ 的店',
    test: (f) => f.type === '便當・飯' && f.stars === 5,
  },
];

// 確保每個條件至少有一間店符合（改店家清單後，整合測試會檢查）
export function matchingFoods(req) {
  return FOODS.filter(req.test);
}

export const LUNCH_SIDE_QUESTS = [
  {
    id: 'lunch_invite',
    title: '跟室友出校園吃飯',
    hint: '回宿舍門口找室友小遠，他說想一起去吃飯。',
    unlockAfter: 'dorm_life', // 先跟小遠聊完宿舍
    target: 'roommate',
    lines: ['小遠：欸，你也還沒吃飯吧？', '小遠：正門對面整條指南路都是吃的，我們下山去吃！不過我有個條件……'],
    minigame: 'eat_out',
    after: ['小遠：就這間！我先下山排隊，你等等來找我～', '（下山走出正門、過指南路，到對面的「美食街」招牌跟小遠會合。）'],
  },
  {
    id: 'lunch_eat',
    title: '去指南路吃飯',
    hint: '下山走出正門、過指南路，到對面的「美食街」招牌跟小遠會合。',
    unlockAfter: 'lunch_invite',
    target: 'food_street',
    lines: [
      '小遠：你來啦！剛好輪到我們～',
      '（你們邊吃邊聊選課、社團和宿舍的事。）',
      '小遠：以後不知道吃什麼，就打開美食地圖看學長姐推薦吧！',
    ],
    badge: '政大吃貨',
  },
];

// 沒有任務時的閒聊
export const LUNCH_TALK = {
  food_street: ['（指南路上一整排餐廳。）', '（打開美食地圖：任務清單裡的「美食地圖」，電腦也可以按 F。）'],
};
