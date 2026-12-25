// 小遊戲：搭公車到政大（開場任務）
// 四個情境，各選一條路線，看公車開到目的地的時間對不對。
//
// 路線資料（2026-12 查）：
// - 到政大的公車、捷運轉乘站：政大華語中心「交通資訊」頁、社工所交通資訊（2024-11）
//   → 236 已改名「羅斯福路幹線（原236）」，另有「236區」；綠1 已改成「南環幹線（原綠1）」（2024-07-01 起）
// - 羅斯福路幹線：大臺北公車網站，動物園站⇄臺北車站，05:30～00:30，平日尖峰 4～6 分一班，兩段票
// - 295：大臺北公車網站，富德⇄臺北車站，經政大，平日一天約 18 班，末班 23:00
// - 棕18：大臺北公車網站，政治大學⇄松山車站，經市政府站，平日一天約 17 班，末班 23:00
// - 南環幹線：大臺北公車網站，新店⇄臺北市政府，末班 22:30，平日離峰 15～20 分一班
// - 往公館：使用者提供的 Dcard 政大板文章＋政大交通資訊（公館站轉羅斯福路幹線、236區、530、棕11 到政大）
// - 棕11、棕6 會繞路、尖峰別搭：Dcard 政大板網友分享，不是官方資料
// 車程、塞車、抵達時間是遊戲裡編的情境，不是真的時刻表。
// TODO：待確認 南環幹線停的「政大一」站是不是在正門（官方站名不同），236區的起訖站
// 校園公車 2 元出自總務處的校園公車網頁。

import { el, button, howToPlay, showResult, loadCss } from './_common.js';

// best：最好的選擇（2 分）、ok：可以但不是最好（1 分）、bad：會出事（0 分）
// arrive：抵達時間（分鐘，從 0 點開始算），動畫的時鐘會跑到這個時間
// to：目的地（沒寫就是政大）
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
        desc: '搭捷運到動物園站或公館站，再轉公車到政大。要轉一次車，但捷運不會塞車。',
        rank: 'best',
        arrive: 8 * 60 + 48,
        result: '捷運不會塞車，動物園站外很多班公車都到政大，8:48 就到了！尖峰時間這條最穩。',
      },
      {
        name: '羅斯福路幹線（原236）直達',
        desc: '台北車站上車坐到政大，不用轉車。尖峰 4～6 分鐘就有一班。',
        rank: 'ok',
        arrive: 9 * 60 + 5,
        result: '馬上就等到車，可是尖峰時間羅斯福路很塞，9:05 才到，遲到一點點。',
      },
      {
        name: '295 直達',
        desc: '也是台北車站直達政大，不用轉車。',
        rank: 'bad',
        arrive: 9 * 60 + 25,
        result: '295 一天只有十幾班，在站牌等了好久，9:25 才到……出發前要先查班次！',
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
        name: '捷運到市政府站，轉棕18／南環幹線',
        desc: '市政府站 3 號出口轉公車。',
        rank: 'bad',
        arrive: 23 * 60 + 50,
        result: '南環幹線（原綠1）末班 10:30 早就開走了，棕18 假日一天只有十班左右，等到 11:50 才回到政大。',
      },
      {
        name: '羅斯福路幹線（原236）直達',
        desc: '台北車站上車坐到政大，不用轉車。末班車到半夜 12 點半。',
        rank: 'best',
        arrive: 23 * 60 + 5,
        result: '晚上不塞車，提著東西也不用轉車，11:05 就到了。深夜回政大首選！',
      },
      {
        name: '捷運到動物園站，再轉公車',
        desc: '捷運坐到底，在動物園站外轉公車。',
        rank: 'ok',
        arrive: 23 * 60 + 15,
        result: '可以到，但提著東西轉車很累，11:15 到。',
      },
    ],
  },
  {
    title: '在動物園站外等公車',
    from: '捷運動物園站',
    start: 13 * 60 + 40,
    goal: '14:10 前到正門上課',
    note: '四班車都會到政大，要上哪一班？',
    options: [
      {
        name: '棕11',
        desc: '也會到政大。',
        rank: 'bad',
        arrive: 14 * 60 + 35,
        result: '棕11 繞進山區，14:35 才到……網友提醒：趕時間千萬別搭棕11。',
      },
      {
        name: '棕18',
        desc: '也會到政大。',
        rank: 'bad',
        arrive: 14 * 60 + 40,
        result: '棕18 一天只有十幾班，下一班要等快一個小時……14:40 才到。',
      },
      {
        name: '羅斯福路幹線（原236）',
        desc: '在政大站停，正門就在旁邊。班次很多。',
        rank: 'best',
        arrive: 14 * 60 + 2,
        result: '車子一下就來了，14:02 到正門，趕上了！',
      },
      {
        name: '棕6',
        desc: '也會到政大。',
        rank: 'bad',
        arrive: 14 * 60 + 30,
        result: '棕6 繞了一大圈才到，14:30，遲到了。',
      },
    ],
  },
  {
    title: '週六下午去公館',
    from: '政大站',
    to: '公館',
    start: 14 * 60,
    goal: '跟高中同學約 15:00 在公館捷運站',
    note: '從正門口的政大站出發',
    options: [
      {
        name: '棕11 到動物園站，轉捷運',
        desc: '先搭到動物園站，換文湖線，再轉兩次捷運到公館。',
        rank: 'ok',
        arrive: 14 * 60 + 58,
        result: '轉了三次捷運，14:58 才到，好累……網友說直接搭公車去公館比較快。',
      },
      {
        name: '南環幹線（原綠1）',
        desc: '也在政大附近有站。',
        rank: 'bad',
        arrive: 15 * 60 + 30,
        result: '南環幹線往新店或市政府，不會經過公館！只好在半路下車轉車，15:30 才到。',
      },
      {
        name: '羅斯福路幹線（原236）／236區',
        desc: '在政大站上車，坐到公館下車，不用轉車。',
        rank: 'best',
        arrive: 14 * 60 + 35,
        result: '一班車就到公館，14:35 到，還能先去買杯飲料！',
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
      el('span', { class: 'bus-stop end' }, r.to || '政大'),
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
        i === 0 ? button('抵達校門，結束通勤練習', () => finish(score + pts, [...log, `${ROUNDS[i].title}：${o.name}（${label}）`])) : null,
        button(i + 1 < ROUNDS.length ? '再練下一趟' : '看結果', () =>
          playRound(i + 1, score + pts, [...log, `${ROUNDS[i].title}：${o.name}（${label}）`])),
      ),
    );
  }

  function finish(score, log) {
    const max = log.length * 2;
    const perfect = score === max;
    showResult(root, {
      success: score >= Math.ceil(max * 0.75),
      title: `通勤分數 ${score}／${max}`,
      lines: [
        ...log,
        '小提醒：尖峰搭捷運再轉公車比較穩；深夜從台北車站搭羅斯福路幹線（原236）直達；去公館也搭它或 236區。',
        '班次少的車（295、棕18）出發前先查時刻；趕時間別搭會繞路的棕11、棕6。',
        '到了政大要上山，可以搭校園公車，一次 2 元。',
        '（路線名稱查自政大交通資訊和大臺北公車網站，車程是遊戲裡的情境，實際班次以大臺北公車網站為準。）',
      ],
      onRetry: perfect ? undefined : start,
      onBack: () => done({ success: true, score }),
    });
  }

  howToPlay(root, {
    title: '搭公車到政大',
    steps: [
      '先練第一次到校。抵達後可以去找學姊，也能再練三趟通勤。',
      '每趟看出發時間和目標，選一條路線，看公車幾點開到。',
      '選到最好的路線拿 2 顆星，可以但不是最好拿 1 顆。',
    ],
  }, start);

  return () => {
    disposed = true;
    clearTimers();
  };
}
