// 遊戲進度：存在瀏覽器的 localStorage，關掉再開還在。

import { mainQuests, SIDE_QUESTS, CHAPTERS } from './data/quests.js';

const KEY = 'nccu-freshman-save-v1';

function fresh(college) {
  return {
    college,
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
    return this.data;
  },

  newGame(college) {
    this.data = fresh(college);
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
    return mainQuests(this.data.college);
  },

  currentMain() {
    return this.main()[this.data.questIndex] || null;
  },

  isDone(id) {
    return this.data.done.includes(id);
  },

  activeSides() {
    return SIDE_QUESTS.filter((q) => this.isDone(q.unlockAfter) && !this.isDone(q.id));
  },

  // 回傳這次拿到的徽章（沒有就是 null）
  complete(quest) {
    if (!this.isDone(quest.id)) this.data.done.push(quest.id);
    if (quest.give && !this.data.items.includes(quest.give)) this.data.items.push(quest.give);
    if (quest.setFlag) this.data.flags[quest.setFlag] = true;

    let badge = null;
    const cur = this.currentMain();
    if (cur && cur.id === quest.id) {
      this.data.questIndex += 1;
      const next = this.currentMain();
      if (!next || next.chapter !== quest.chapter) {
        badge = CHAPTERS[quest.chapter].badge;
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
