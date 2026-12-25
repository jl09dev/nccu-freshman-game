// 遊戲進度：存在瀏覽器的 localStorage，關掉再開還在。

import { mainQuests, SIDE_QUESTS, CHAPTERS } from './data/quests.js';

const KEY = 'nccu-freshman-save-v1';

function fresh(college, commuter) {
  return {
    college,
    commuter,
    map: 'down',
    x: null,
    y: null,
    dir: 'up',
    questIndex: 0,
    done: [],
    flags: {},
    items: [],
    badges: [],
  };
}

// 舊存檔補資料（存檔 key 不變，所以舊進度要在讀進來時補齊）
function migrate(d) {
  d.items = d.items || [];
  d.flags = d.flags || {};
  d.done = d.done || [];
  // 以前學生證不是道具：查過學號、又還沒被藍鵲叼走的，補進背包
  if (d.done.includes('get_id') && !d.flags.cardStolen && !d.flags.lostCard && !d.items.includes('學生證')) {
    d.items.push('學生證');
  }
  // 主線中間插了新任務（例如開場的搭公車）時，
  // 舊存檔的 questIndex 會對錯任務，所以重新算：第一個還沒做的主線任務
  const list = mainQuests(d.college, d.commuter);
  const idx = list.findIndex((q) => !d.done.includes(q.id));
  d.questIndex = idx === -1 ? list.length : idx;
}

export const state = {
  data: null,

  hasSave() {
    try {
      return !!localStorage.getItem(KEY);
    } catch {
      return false;
    }
  },

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) this.data = JSON.parse(raw);
    } catch {
      this.data = null;
    }
    if (this.data) migrate(this.data);
    return this.data;
  },

  newGame(college, commuter = false) {
    this.data = fresh(college, commuter);
    this.save();
  },

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch {
      // 無痕模式之類存不了，就算了
    }
  },

  reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // ignore
    }
    this.data = null;
  },

  // ---------- 任務 ----------
  main() {
    return mainQuests(this.data.college, this.data.commuter);
  },

  currentMain() {
    return this.main()[this.data.questIndex] || null;
  },

  nextObjective() {
    const main = this.currentMain();
    if (main?.requireFlag && !this.data.flags[main.requireFlag]) {
      return this.activeSides().find(q => q.setFlag === main.requireFlag) || main;
    }
    return main;
  },

  isDone(id) {
    return this.data.done.includes(id);
  },

  activeSides() {
    return SIDE_QUESTS.filter(q => {
      let prerequisite = q.unlockAfter;
      if (this.data.commuter && ['magpie', 'lunch_invite'].includes(q.id)) prerequisite = 'commute_scout';
      return this.isDone(prerequisite) && !this.isDone(q.id) && (!q.needFlag || this.data.flags[q.needFlag]);
    });
  },

  // ---------- 道具 ----------
  hasItem(name) {
    return this.data.items.includes(name);
  },

  // 拿走道具（例如學生證被藍鵲叼走）
  takeItem(name) {
    this.data.items = this.data.items.filter((i) => i !== name);
    this.save();
  },

  // 回傳這次拿到的徽章（沒有就是 null）
  complete(quest) {
    if (!this.isDone(quest.id)) this.data.done.push(quest.id);
    if (quest.give && !this.data.items.includes(quest.give)) this.data.items.push(quest.give);
    if (quest.setFlag) this.data.flags[quest.setFlag] = true;

    let badge = null;
    // 支線自己的徽章（例如跟室友吃飯的「政大吃貨」）
    if (quest.badge && !this.data.badges.includes(quest.badge)) {
      this.data.badges.push(quest.badge);
      badge = quest.badge;
    }
    const cur = this.currentMain();
    if (cur && cur.id === quest.id) {
      this.data.questIndex += 1;
      // 舊存檔補做新插進來的任務後，跳過已經做過的
      while (this.currentMain() && this.isDone(this.currentMain().id)) this.data.questIndex += 1;
      const next = this.currentMain();
      if (!next || next.chapter !== quest.chapter) {
        badge = quest.chapter === 2 && this.data.commuter ? '通勤探路者' : CHAPTERS[quest.chapter].badge;
        if (!this.data.badges.includes(badge)) this.data.badges.push(badge);
      }
    }
    this.save();
    return badge;
  },

  // 通關碼：拿去課堂換小禮物
  clearCode() {
    const base = `${this.data.college}-${this.data.done.length}-${this.data.badges.length}`;
    let h = 0;
    for (const ch of base) h = (h * 31 + ch.charCodeAt(0)) % 1000000;
    return `NCCU-${String(h).padStart(6, '0')}`;
  },
};
