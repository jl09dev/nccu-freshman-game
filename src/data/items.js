// 道具資料：背包裡顯示的圖示和說明。
// icon 是 assets/items/Items.png 的第幾格（一格 16×16，由左到右）。
// 圖是本專案自己畫的（tools/draw-pixel-art.py 產生，CC0）。
// 新增道具：先在 draw-pixel-art.py 的 ITEMS 加一格圖，再在這裡加一筆；任務用 give: '道具名' 給。

export const ITEM_SHEET = { file: 'assets/items/Items.png', count: 5 };

export const ITEMS = {
  學生證: { icon: 0, desc: '政大學生證。進圖書館、借書都要用，出門記得帶。小心藍鵲！' },
  克潮靈: {
    icon: 1,
    desc: '除濕盒。木柵超潮濕，放在衣櫃和床底下，過幾週就會積滿一盒水，記得換新的。',
  },
  新生包: { icon: 2, desc: '直屬學姊給的新生包，裡面有入學通知、選課說明跟書院介紹。' },
  宿舍鑰匙: { icon: 3, desc: '自強宿舍的房間鑰匙，要收好。' },
  冷氣卡: { icon: 4, desc: '宿舍冷氣要插這張卡才能開，錢用完要再儲值。室友給的。' },
};
