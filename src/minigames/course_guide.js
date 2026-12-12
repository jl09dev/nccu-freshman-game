// 選課教學：怎麼查自己的必修、通識學分怎麼修（給 course_select.js 的「必修科目查詢」用）
//
// 規則來源（2026-12 查的，都是教務處網站上的官方檔案）：
//   1. 115 學年度選課說明（aca.nccu.edu.tw/download/course/115選課說明.pdf）
//      - 選課系統上方「必修科目查詢」；或教務處網頁 課務組 › 課程資訊 › 必修科目表查詢
//      - 要看「入學年度」那一年的必修科目表
//      - 認定方式三種：不限、需為本院開課、需為本系開課
//      - 第一階段初選不開放登記通識、體育；第二階段初選開放全部科目
//      - 初選時一般通識＋書院通識最多分發 3 門，書院通識至多 1 門；加退選不限門數
//      - 大學英文（一）（二）各 3 學分，上下學期開課，一學期只能修一門
//   2. 通識課程架構表（109 學年度起入學適用，113.06 修訂）
//      - 通識共 28 學分；中國語文 3～6、外國語文 6、人文學／社會科學／自然科學各 3～7、資訊 2～3、書院 0～3
//      - 人文、社會、自然三個領域中，至少修兩個「不同領域」的核心通識
//      - 超過 28 學分、或超過單一領域上限的學分，不算畢業學分
//      - 統計、資管、地政土測組、應數、資科、創國學士班可免修資訊領域，改修其他通識補足
//   3. 學士班學生共同必修科目學分表（111.06 修訂）：體育一、二年級共四學期必修，共 4 學分
//
// 這是模擬練習：「示範學系」和它的必修科目表、王小明的修課紀錄都是虛構的。
// TODO：待確認 真的必修科目表系統長什麼樣子（欄位名稱、怎麼選學院學系），這裡的版面是示意。

import { el } from './_common.js';

// 通識各領域：[名稱, 最少, 最多]（資訊 2～3；資管等系可免修）
const GE_AREAS = [
  ['中國語文', 3, 6],
  ['外國語文', 6, 6],
  ['人文學', 3, 7],
  ['社會科學', 3, 7],
  ['自然科學', 3, 7],
  ['資訊', 2, 3],
  ['書院通識', 0, 3],
];
const GE_TOTAL = 28;

// 虛構的示範學系必修科目表（115 學年度入學）。前三門就是這一關「課表查詢」裡的必修課。
const MUST = [
  { name: '程式設計（一）', credits: 3, when: '一上', rule: '需為本系開課' },
  { name: '微積分（一）', credits: 3, when: '一上', rule: '不限' },
  { name: '會計學（一）', credits: 3, when: '一上', rule: '需為本院開課' },
  { name: '程式設計（二）', credits: 3, when: '一下', rule: '需為本系開課' },
  { name: '微積分（二）', credits: 3, when: '一下', rule: '不限' },
  { name: '統計學（一）', credits: 3, when: '二上', rule: '需為本院開課' },
  { name: '資料結構', credits: 3, when: '二上', rule: '需為本系開課' },
];

// 王小明（虛構，大三）的通識修課紀錄：示範怎麼算
const EXAMPLE = [
  { area: '中國語文', taken: 3, note: '' },
  { area: '外國語文', taken: 6, note: '大學英文（一）（二）' },
  { area: '人文學', taken: 10, note: '含 1 門核心通識' },
  { area: '社會科學', taken: 3, note: '含 1 門核心通識' },
  { area: '自然科學', taken: 0, note: '' },
  { area: '資訊', taken: 2, note: '' },
  { area: '書院通識', taken: 0, note: '' },
];

const QUIZ = [
  {
    q: '你是 115 學年度入學。升上大二後，要看哪一年的必修科目表？',
    options: ['115 學年度（我入學那年）', '116 學年度（今年）', '最新一年的就好'],
    answer: 0,
    why: '要看「入學年度」的必修科目表。學校之後改了規定，通常不影響已經入學的人。',
  },
  {
    q: '必修科目表上「微積分（一）」的認定方式寫「不限」，代表什麼？',
    options: ['別的系開的微積分（一）也可以算', '一定要修本系開的那一班', '這門可以不用修'],
    answer: 0,
    why: '「不限」是不限開課單位。寫「需為本系開課」才一定要修自己系開的那一班。',
  },
  {
    q: '小華的人文學通識修了 10 學分，畢業時可以算幾學分？',
    options: ['10 學分', '7 學分', '3 學分'],
    answer: 1,
    why: '人文學最多採計 7 學分，多修的 3 學分不算畢業學分。',
  },
  {
    q: '小華修的兩門核心通識都是人文學領域，這樣符合規定嗎？',
    options: ['符合，兩門就夠了', '不符合，要兩個「不同領域」的核心通識'],
    answer: 1,
    why: '人文、社會、自然三個領域裡，至少要修兩個不同領域的核心通識。',
  },
  {
    q: '第一階段初選可以登記通識課嗎？',
    options: ['可以', '不行，第二階段初選才開放'],
    answer: 1,
    why: '第一階段初選不開放登記通識和體育，第二階段初選才開放全部科目。',
  },
];

export function newGuideState() {
  return { tab: 'must', picks: {} };
}

// 回傳教學頁面的元素。state = newGuideState()；rerender() 會重畫整個選課畫面
export function guidePage(state, rerender) {
  const tabs = [['must', '① 怎麼查必修'], ['ge', '② 通識怎麼修'], ['quiz', '③ 小測驗']];
  const body = { must: mustTab, ge: geTab, quiz: quizTab }[state.tab](state, rerender);
  return el('section', { class: 'cs-page cg' },
    el('p', { class: 'cg-lead' }, '📘 選課前先搞懂兩件事：自己有哪些必修、通識要修幾學分。'),
    el('div', { class: 'cs-tabs', role: 'tablist' }, tabs.map(([id, label]) => el('button', {
      type: 'button', role: 'tab', 'data-guide-tab': id, 'aria-selected': String(state.tab === id),
      class: `cs-tab${state.tab === id ? ' on' : ''}`,
      onclick: () => { state.tab = id; rerender(); },
    }, label))),
    body,
  );
}

function simpleTable(headers, rows, cls = '') {
  return el('div', { class: 'cs-table-wrap' }, el('table', { class: `cs-table cg-table ${cls}` },
    el('thead', {}, el('tr', {}, headers.map((h) => el('th', {}, h)))),
    el('tbody', {}, rows.map((r) => el('tr', { class: r.cls || '' }, (r.cells || r).map((v) => el('td', {}, v))))),
  ));
}

function nextButton(state, rerender, tab, label) {
  return el('div', { class: 'cg-next' },
    el('button', { type: 'button', class: 'cs-mini', onclick: () => { state.tab = tab; rerender(); } }, label));
}

// ---------- ① 怎麼查必修 ----------
function mustTab(state, rerender) {
  return el('div', {},
    el('h3', { class: 'cg-h' }, '真的要去哪裡查？'),
    el('ol', { class: 'cg-steps' },
      el('li', {}, '登入選課系統，按上面的「必修科目查詢」。'),
      el('li', {}, '或到教務處網站：課務組 › 課程資訊 › 必修科目表查詢，點你的「入學學年度」，再點「學士班」，找到自己的學系。'),
      el('li', {}, el('b', {}, '一定要看「入學那一年」的表'), '，不是最新一年的。'),
    ),
    el('h3', { class: 'cg-h' }, '模擬：示範學系 115 學年度入學 必修科目表'),
    el('p', { class: 'cs-note' }, '下面是虛構的表，版面只是示意。紅框的三門就是這一關要選的必修。'),
    simpleTable(['科目名稱', '學分', '建議修課', '認定方式'],
      MUST.map((m) => ({ cls: m.when === '一上' ? 'cg-now' : '', cells: [m.name, m.credits, m.when, m.rule] }))),
    el('div', { class: 'cg-box' },
      el('b', {}, '「認定方式」是什麼？'),
      el('ul', {},
        el('li', {}, el('b', {}, '不限：'), '哪個系開的都可以算。所以微積分（一）甲班、乙班都算數。'),
        el('li', {}, el('b', {}, '需為本院開課：'), '要修自己學院開的那一班。'),
        el('li', {}, el('b', {}, '需為本系開課：'), '只能修自己系開的那一班。'),
      ),
    ),
    el('div', { class: 'cg-box' },
      el('b', {}, '全校每個人都要修的'),
      el('ul', {},
        el('li', {}, '通識：共 28 學分（下一頁教你怎麼修）。'),
        el('li', {}, '體育：大一、大二共四學期，每學期 1 學分，共 4 學分。'),
      ),
    ),
    nextButton(state, rerender, 'ge', '下一頁：通識怎麼修 →'),
  );
}

// ---------- ② 通識怎麼修 ----------
function geTab(state, rerender) {
  // 算王小明的例子：每個領域最多採計到上限
  const rows = EXAMPLE.map((x) => {
    const [, min, max] = GE_AREAS.find(([a]) => a === x.area);
    const counted = Math.min(x.taken, max);
    let status = '✔';
    if (x.taken > max) status = `超過上限，${x.taken - max} 學分不算`;
    else if (x.taken < min) status = `還差 ${min - x.taken} 學分`;
    return { ...x, min, max, counted, status };
  });
  const counted = rows.reduce((s, r) => s + r.counted, 0);
  const short = rows.filter((r) => r.taken < r.min);

  return el('div', {},
    el('h3', { class: 'cg-h' }, `通識共 ${GE_TOTAL} 學分，分成這幾類`),
    simpleTable(['類別', '要修幾學分'], GE_AREAS.map(([a, min, max]) => [a, min === max ? `${min}` : `${min}～${max}`])),
    el('div', { class: 'cg-box' },
      el('b', {}, '四個規則'),
      el('ol', {},
        el('li', {}, '每一類都有最少和最多。超過上限的學分，畢業不算。'),
        el('li', {}, '人文學、社會科學、自然科學三類裡，至少要修兩個「不同領域」的核心通識。'),
        el('li', {}, '第一階段初選不能登記通識和體育，第二階段初選才開放。'),
        el('li', {}, '初選時一般通識加書院通識最多分到 3 門（書院最多 1 門）；加退選就不限門數。'),
      ),
      el('p', { class: 'cs-note' }, '小知識：資管、資科、統計、應數等系可以免修「資訊」這一類，改修其他通識補滿 28 學分。'),
    ),

    el('h3', { class: 'cg-h' }, '例子：王小明（虛構，大三）還差什麼？'),
    simpleTable(['類別', '已修', '最多採計', '可以算', '狀態'],
      rows.map((r) => ({
        cls: r.taken > r.max ? 'cg-over' : (r.taken < r.min ? 'cg-short' : ''),
        cells: [el('span', {}, r.area, r.note ? el('small', { class: 'cg-small' }, `（${r.note}）`) : null), r.taken, r.max, r.counted, r.status],
      }))),
    el('ol', { class: 'cg-steps' },
      el('li', {}, '人文學修了 10 學分，但最多只算 7，所以多的 3 學分白修了。'),
      el('li', {}, `每一類都算到上限後，加起來是 ${counted} 學分，離 ${GE_TOTAL} 還差 ${GE_TOTAL - counted} 學分。`),
      el('li', {}, `${short.map((r) => r.area).join('、')}還沒修到最少學分，一定要補。`),
      el('li', {}, '核心通識：人文一門、社會一門，是兩個不同領域，這條已經過了 ✔'),
      el('li', {}, el('b', {}, `結論：下學期先修 3 學分以上的自然科學，剩下的學分修人文學以外的類別。`)),
    ),
    nextButton(state, rerender, 'quiz', '下一頁：小測驗 →'),
  );
}

// ---------- ③ 小測驗 ----------
function quizTab(state, rerender) {
  const done = Object.keys(state.picks).length;
  const right = QUIZ.filter((x, i) => state.picks[i] === x.answer).length;
  return el('div', {},
    el('p', { class: 'cs-note' }, '看完前兩頁，來試試看。點選項會馬上告訴你對不對。'),
    QUIZ.map((x, i) => {
      const picked = state.picks[i];
      const answered = picked != null;
      return el('div', { class: 'cg-q' },
        el('div', { class: 'cg-q-text' }, `${i + 1}. ${x.q}`),
        el('div', { class: 'cg-opts' }, x.options.map((o, j) => el('button', {
          type: 'button',
          class: `cg-opt${answered && j === x.answer ? ' right' : ''}${answered && j === picked && j !== x.answer ? ' wrong' : ''}`,
          disabled: answered,
          onclick: () => { state.picks[i] = j; rerender(); },
        }, o))),
        answered ? el('div', { class: `cg-why ${picked === x.answer ? 'ok' : 'no'}`, role: 'status' },
          picked === x.answer ? '⭕ 答對！' : '❌ 再想想：', x.why) : null,
      );
    }),
    done === QUIZ.length
      ? el('div', { class: 'cg-box cg-score' },
        el('b', {}, `答對 ${right} / ${QUIZ.length} 題`),
        right < QUIZ.length
          ? el('button', { type: 'button', class: 'cs-mini', onclick: () => { state.picks = {}; rerender(); } }, '重新作答')
          : ' 🎉 全對！',
        el('div', {}, '接著按上面的「課表查詢」，去把這學期的必修和通識選起來。'))
      : null,
  );
}
