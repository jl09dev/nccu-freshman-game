// 小遊戲：搭公車到政大（開場任務）
// 三個情境，各選一條路線，看公車開到政大的時間對不對。
// 路線的優缺點整理自 Dcard 政大板網友的通勤分享文，不是官方資料。
// TODO：待確認 公車路線、班次和車程（改這裡的 ROUNDS 就好）
// 校園公車 2 元出自總務處的校園公車網頁。

import { el, button, howToPlay, showResult, loadCss } from './_common.js';

// best：最好的選擇（2 分）、ok：可以但不是最好（1 分）、bad：會出事（0 分）
// arrive：抵達時間（分鐘，從 0 點開始算），動畫的時鐘會跑到這個時間
const ROUNDS = [
  {
    title: '開學第一天早上',
    from: '台北車站',
    start: 8 * 60,
    goal: '9:00 前到正門，學姊在等你',
    note: '上班上學的尖峰時間',
    options: [
      {
        name: '捷運＋轉公車',
        desc: '先搭捷運，再轉公車到政大。要轉車，但尖峰時間比較穩。',
        rank: 'best',
        arrive: 8 * 60 + 48,
        result: '捷運不會塞車，轉車順利，8:48 就到了！網友推薦：尖峰時間這條最穩。',
      },
      {
        name: '236／295 直達公車',
        desc: '一班車坐到底，不用轉車，也比較便宜。',
        rank: 'bad',
        arrive: 9 * 60 + 15,
        result: '尖峰時間塞在路上，車上又擠，9:15 才到……直達車時間比較不準。',
      },
      {
        name: '捷運到市政府站，轉綠1／棕18',
        desc: '市政府站 3 號出口轉公車。離峰人少，尖峰很擠。',
        rank: 'ok',
        arrive: 9 * 60 + 5,
        result: '第一班車太擠沒擠上，等下一班，9:05 到。離峰時段搭這條比較舒服。',
      },
    ],
  },
  {
    title: '週末晚上回宿舍',
    from: '台北車站',
    start: 22 * 60 + 30,
    goal: '平安回到政大',
    note: '晚上 10 點半，提著大包小包',
    options: [
      {
        name: '捷運到市政府站，轉綠1／棕18',
        desc: '市政府站 3 號出口轉公車。',
        rank: 'ok',
        arrive: 23 * 60 + 25,
        result: '晚上班次少，在站牌等了好久，11:25 才到。',
      },
      {
        name: '236／295 直達公車',
        desc: '一班車坐到底，不用轉車。',
        rank: 'best',
        arrive: 23 * 60 + 5,
        result: '晚上不塞車，提著東西也不用轉車，11:05 就到了。網友說：深夜回政大首選！',
      },
      {
        name: '捷運＋轉公車',
        desc: '先搭捷運，再轉公車到政大。',
        rank: 'ok',
        arrive: 23 * 60 + 15,
        result: '可以到，但提著東西轉車很累，11:15 到。',
      },
    ],
  },
  {
    title: '在捷運站外等公車',
    from: '捷運站旁的公車站',
    start: 13 * 60 + 40,
    goal: '14:10 前到正門上課',
    note: '四班車一起進站了，要上哪一班？',
    options: [
      {
        name: '綠1',
        desc: '會開到政大正門。',
        rank: 'best',
        arrive: 14 * 60 + 5,
        result: '直直開到正門，14:05 到，趕上了！',
      },
      {
        name: '棕11',
        desc: '也會到政大。',
        rank: 'bad',
        arrive: 14 * 60 + 35,
        result: '棕11 繞進山區，14:35 才到……網友提醒：趕時間千萬別搭棕11。',
      },
      {
        name: '棕6',
        desc: '也會到政大。',
        rank: 'bad',
        arrive: 14 * 60 + 30,
        result: '棕6 繞了一大圈才到，14:30，遲到了。',
      },
      {
        name: '棕18',
        desc: '會開到政大。',
        rank: 'best',
        arrive: 14 * 60 + 8,
        result: '14:08 到，剛剛好！',
      },
    ],
  },
];

const POINTS = { best: 2, ok: 1, bad: 0 };
const fmt = (m) => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;

export function run(root, done) {
  loadCss(new URL('./bus_ride.css', import.meta.url));
  let timers = [];
  let disposed = false;
  const later = (fn, ms) => timers.push(setTimeout(() => !disposed && fn(), ms));
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function start() {
    clearTimers();
    playRound(0, 0, []);
  }

  function playRound(i, score, log) {
    if (i >= ROUNDS.length) return finish(score, log);
    const r = ROUNDS[i];
    root.replaceChildren();
    const cards = el('div', { class: 'bus-options' });
    root.append(
      el('div', { class: 'bus-head' },
        el('span', { class: 'bus-round' }, `第 ${i + 1}／${ROUNDS.length} 趟`),
        el('h2', {}, r.title),
      ),
      el('div', { class: 'bus-ticket' },
        el('div', {}, el('b', {}, '出發：'), `${r.from}　${fmt(r.start)}`),
        el('div', {}, el('b', {}, '目標：'), r.goal),
        el('div', { class: 'bus-note' }, r.note),
      ),
      cards,
    );
    r.options.forEach((o) => {
      cards.append(
        el('button', { class: 'bus-card', type: 'button', onclick: () => ride(i, o, score, log) },
          el('span', { class: 'bus-card-name' }, `🚌 ${o.name}`),
          el('span', { class: 'bus-card-desc' }, o.desc),
        ),
      );
    });
  }

  // 公車開過去的動畫：時鐘從出發時間跑到抵達時間
  function ride(i, o, score, log) {
    const r = ROUNDS[i];
    root.replaceChildren();
    const clock = el('div', { class: 'bus-clock' }, fmt(r.start));
    const bus = el('div', { class: 'bus-icon' }, '🚌');
    const track = el('div', { class: 'bus-track' },
      el('span', { class: 'bus-stop start' }, r.from),
      el('span', { class: 'bus-stop end' }, '政大'),
      bus,
    );
    root.append(el('h2', { class: 'mg-center' }, o.name), clock, track);
    const total = 1800;
    const t0 = performance.now();
    const step = () => {
      if (disposed) return;
      const p = Math.min(1, (performance.now() - t0) / total);
      clock.textContent = fmt(Math.round(r.start + (o.arrive - r.start) * p));
      bus.style.left = `calc(${p * 100}% - ${p * 28}px)`;
      if (p < 1) timers.push(setTimeout(step, 40));
      else later(() => outcome(i, o, score, log), 300);
    };
    step();
  }

  function outcome(i, o, score, log) {
    const pts = POINTS[o.rank];
    const label = { best: '⭐⭐ 最佳路線', ok: '⭐ 可以，但有更好的', bad: '😵 出事了' }[o.rank];
    const best = ROUNDS[i].options.filter((x) => x.rank === 'best').map((x) => x.name).join('、');
    root.replaceChildren(
      el('div', { class: `bus-outcome ${o.rank}` },
        el('div', { class: 'bus-outcome-label' }, label),
        el('p', {}, o.result),
        o.rank === 'best' ? null : el('p', { class: 'bus-best' }, `最好的選擇：${best}`),
      ),
      el('div', { class: 'mg-center' },
        button(i + 1 < ROUNDS.length ? '下一趟' : '看結果', () =>
          playRound(i + 1, score + pts, [...log, `${ROUNDS[i].title}：${o.name}（${label}）`])),
      ),
    );
  }

  function finish(score, log) {
    const max = ROUNDS.length * 2;
    const perfect = score === max;
    showResult(root, {
      success: score >= max - 2,
      title: `通勤分數 ${score}／${max}`,
      lines: [
        ...log,
        '小提醒：尖峰搭捷運比較穩，深夜搭 236／295 直達；趕時間別搭棕11、棕6。',
        '到了政大要上山，可以搭校園公車，一次 2 元。',
        '（路線心得整理自網友分享，實際班次以台北市公車資訊為準。）',
      ],
      onRetry: perfect ? undefined : start,
      onBack: () => done({ success: true, score }),
    });
  }

  howToPlay(root, {
    title: '搭公車到政大',
    steps: [
      '你要從台北車站去政大，共有三趟情境。',
      '每趟看出發時間和目標，選一條路線，看公車幾點開到。',
      '選到最好的路線拿 2 顆星，可以但不是最好拿 1 顆。',
    ],
  }, start);

  return () => {
    disposed = true;
    clearTimers();
  };
}
