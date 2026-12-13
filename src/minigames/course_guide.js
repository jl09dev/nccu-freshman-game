// 選課前的教學：用模擬的搜尋和網頁，教新生自己查必修、查通識規定（給 course_select.js 的「必修科目查詢」用）
//
// 流程照使用者 2026-12-13 給的截圖：
//   查必修：搜尋「政大必修」→ 教務處「必修科目表查詢」頁（列出學年度）→ 115 學年度 → 學士班
//           → 必修科目表系統：選學院（商學院）→ 選學系（資訊管理學系）→ 必修科目表
//   查通識：搜尋「政大通識規定」→ 下載「通識課程架構表」PDF → 看重點
//
// 資料來源：
//   - 資管系 115 學年度必修科目表：使用者的截圖（規定必修 57 學分、最低畢業 128 學分、群A、修課特殊規定 1～5）
//   - 學院、學系清單：使用者的截圖（只有文學院、商學院看得到學系）
//   - 通識課程架構表：教務處網站「109學年度起通識課程架構表_11306修訂版」（使用者截圖是 109.08 版，課名有幾門不一樣）
//   - 115 學年度選課說明：認定方式三種、第一階段初選不開放通識、初選通識最多 3 門
//   - 學士班學生共同必修科目學分表（111.06）：體育四學期共 4 學分
//
// 全部是示意畫面，標「模擬練習」，不放學校 logo。搜尋結果裡的論壇文章是虛構的。
// TODO：待確認 必修科目表右邊兩組「認定方式／代碼」欄位的標題（截圖上方被切掉），這裡只放第一組。
// TODO：待確認 通識架構表 113.06 版的課程和向度對應（網頁轉出來的文字排版不清楚，以 PDF 原檔為準）。

import { el } from './_common.js';

// ---------- 資料 ----------

const YEARS = [115, 114, 113, 112, 111, 110];
const YEAR_ITEMS = ['學士班', '碩士班', '碩士在職專班', '博士班', '學士班學生共同必修科目學分表', '必修科目表使用說明'];

const COLLEGES = [
  ['文學院', 'Liberal Arts'], ['社會科學學院', 'Social Sciences'], ['商學院', 'Commerce'],
  ['傳播學院', 'Communication'], ['外國語文學院', 'Foreign Languages'], ['法學院', 'College of Law'],
  ['理學院', 'Science'], ['國際事務學院', 'International Affairs'], ['教育學院', 'Education'],
  ['創新國際學院', 'International College of Innovation'], ['資訊學院', 'Informatics'], ['X實驗學院', 'Xperimental College'],
];
const DEPTS = {
  文學院: [['中國文學系', 'Chinese Literature'], ['歷史學系', 'History'], ['哲學系', 'Philosophy']],
  商學院: [
    ['國際經營與貿易學系', 'International Business'], ['金融學系', 'Money and Banking'], ['會計學系', 'Accounting'],
    ['統計學系', 'Statistics'], ['企業管理學系', 'Business Administration'], ['資訊管理學系', 'Management Information Systems'],
    ['財務管理學系', 'Finance'], ['風險管理與保險學系', 'Risk Management and Insurance'],
  ],
};

// 資管系 115 學年度必修科目表（照截圖）。when = 表上打勾的學期
const MIS = [
  { name: '微積分', type: '必修', credits: 3, when: '一上、一下', rule: '不限', note: '商院共同必修' },
  { name: '初級會計學（一）', type: '必修', credits: 3, when: '一上', rule: '需為本院開課', note: '商院共同必修' },
  { name: '計算機概論', type: '必修', credits: 2, when: '一上', rule: '需為本系開課', note: '' },
  { name: '程式設計一', type: '必修', credits: 2, when: '一上', rule: '需為本系開課', note: '' },
  { name: '經濟學', type: '必修', credits: 3, when: '一上', rule: '不限', note: '商院共同必修' },
  { name: '管理學', type: '必修', credits: 3, when: '一下、二上', rule: '需為本院開課', note: '商院共同必修' },
  { name: '初級會計學（二）', type: '必修', credits: 3, when: '一下', rule: '需為本院開課', note: '商院共同必修' },
  { name: '程式設計二', type: '必修', credits: 2, when: '一下', rule: '需為本系開課', note: '' },
  { name: '系統分析與設計', type: '必修', credits: 3, when: '二上', rule: '需為本系開課', note: '' },
  { name: '統計學（一）', type: '必修', credits: 3, when: '二上', rule: '需為本院開課', note: '商院共同必修' },
  { name: '資料結構', type: '必修', credits: 3, when: '二上', rule: '需為本系開課', note: '' },
  { name: '資訊管理', type: '必修', credits: 3, when: '二上', rule: '需為本系開課', note: '必選之商院共同選修' },
  { name: '商事法', type: '必修', credits: 2, when: '二下', rule: '不限', note: '商院共同必修' },
  { name: '資料庫管理', type: '必修', credits: 3, when: '二下', rule: '需為本系開課', note: '' },
  { name: '管理科學', type: '必修', credits: 3, when: '二下', rule: '需為本系開課', note: '' },
  { name: '企業倫理與社會責任', type: '必修', credits: 1, when: '三上～四下', rule: '需為本院開課', note: '商院共同必修' },
  { name: '資訊系統專案設計', type: '必修', credits: 9, when: '三上、三下、四上', rule: '需為本系開課', note: '' },
  { name: '企業資料通訊', type: '必修', credits: 3, when: '三上', rule: '需為本系開課', note: '' },
  { name: '作業系統', type: '群A', credits: 3, when: '三上、三下', rule: '需為本系開課', note: '兩門課選一門課' },
  { name: '網頁程式設計', type: '群A', credits: 3, when: '三上、三下', rule: '需為本系開課', note: '兩門課選一門課' },
];
const MIS_RULES = [
  '本系必修科目第一修需修本系所開，二修以上可至資科、應數或經系上認可之系修習。',
  '必(群)修科目單學期課程，修習全學年上學期科目學分數逾規定上限時，依本表所訂該科目學分數採計學分，修習該科目下學期課程亦計入本系選修學分計算。',
  '資訊系統專案設計共計分六組(班)，採志願方式進行分組。',
  '全民國防教育軍事訓練及體育選修課不採計為畢業學分。',
  '選修外系學分可承認為畢業學分。',
];

// 通識課程架構表（109 學年度起入學適用，113.06 修訂）
const GE_LANG = [['中國語文領域', '3～6'], ['外國語文領域', '6']];
const GE_CORE = [
  {
    area: '人文學', credits: '3～7', dims: [
      ['藝術與人文思維', ['藝術與當代社會', '西方文學經典與人文思維']],
      ['生命價值與哲學思維', ['生命價值與哲學思惟', '生命探索與宗教文化']],
      ['世界文明與歷史思維', ['文明發展與歷史思惟', '語言的人文與科學', '近代臺灣歷史與人物']],
    ],
  },
  {
    area: '社會科學', credits: '3～7', dims: [
      ['法政制度與民主思維', ['臺灣政治', '法學素養', '認識智慧財產權']],
      ['社經脈動與多元思維', ['生活中的經濟學', '媒體素養', '社會學動動腦', '教育探索與自我學習']],
      ['區域發展與全球思維', ['環視全球-挑戰國際視野', '中國大陸概論']],
    ],
  },
  {
    area: '自然科學', credits: '3～7', dims: [
      ['數學、邏輯與科學方法', ['數學、邏輯與人生']],
      ['物質宇宙科學', ['生活中的律動', '物理學史與人類文明']],
      ['生命科學', ['生活中的生命科學', '心理與生活', '大腦與我']],
      ['科技與人文社會', ['科技與人文社會']],
    ],
  },
];
const GE_OTHER = [['資訊', '2～3（資管等系 0～3）'], ['書院通識', '0～3']];

// 每一類的上下限，用來算王小明的例子
const GE_LIMITS = {
  中國語文: [3, 6], 外國語文: [6, 6], 人文學: [3, 7], 社會科學: [3, 7], 自然科學: [3, 7], 資訊: [2, 3], 書院通識: [0, 3],
};
const GE_TOTAL = 28;
const EXAMPLE = [
  ['中國語文', 3, ''], ['外國語文', 6, '大學英文（一）（二）'], ['人文學', 10, '含 1 門核心通識'],
  ['社會科學', 3, '含 1 門核心通識'], ['自然科學', 0, ''], ['資訊', 2, ''], ['書院通識', 0, ''],
];

// 搜尋結果（虛構的論壇文章用來練習分辨）
const SEARCH = {
  must: {
    want: '政大必修',
    test: (q) => q.includes('必修'),
    results: [
      { id: 'ok', title: '必修科目表查詢 - 國立政治大學 教務處', url: 'aca.nccu.edu.tw › 服務項目 › 課程相關資訊 › 必修科目表查詢', desc: '依學年度查詢學士班、碩士班、博士班必修科目表。' },
      { id: 'forum', title: '大一必修好難？學長姐的修課心得（虛構）', url: '某論壇 › 政大板', desc: '大家分享修課經驗，哪個老師比較甜……' },
      { id: 'guide', title: '115學年度選課說明（PDF）- 國立政治大學 教務處', url: 'aca.nccu.edu.tw › download › course', desc: '選課日程、選課系統操作說明。' },
    ],
    wrong: {
      forum: '這是網友的心得文。必修規定要看學校官方的「必修科目表」。',
      guide: '這份是選課說明，教你操作選課系統。要查必修，點「必修科目表查詢」。',
    },
  },
  ge: {
    want: '政大通識規定',
    test: (q) => q.includes('通識'),
    results: [
      { id: 'ok', title: '109學年度起通識課程架構表（PDF）- 國立政治大學 教務處', url: 'aca.nccu.edu.tw › download › must', desc: '本課程架構適用於 109 學年度起入學之新生。' },
      { id: 'forum', title: '政大通識怎麼選最輕鬆？（虛構）', url: '某論壇 › 政大板', desc: '推薦幾門分數很甜的通識……' },
      { id: 'center', title: '通識教育中心 - 國立政治大學', url: '通識教育中心網站', desc: '通識課程、講座活動、最新消息。' },
    ],
    wrong: {
      forum: '這是網友推薦課，不是規定。規定要看教務處的「通識課程架構表」。',
      center: '通識中心網站也有資料，不過這次要找的是「通識課程架構表」那份 PDF。',
    },
  },
};

const QUIZ = [
  {
    q: '你是 115 學年度入學。升上大二後，要看哪一年的必修科目表？',
    options: ['115 學年度（我入學那年）', '116 學年度（今年）', '最新一年的就好'],
    answer: 0,
    why: '要看「入學年度」的必修科目表。學校之後改了規定，通常不影響已經入學的人。',
  },
  {
    q: '資管系必修表上「商事法」的認定方式寫「不限」，代表什麼？',
    options: ['別的系開的商事法也可以算', '一定要修資管系開的那一班', '這門可以不用修'],
    answer: 0,
    why: '「不限」是不限開課單位。寫「需為本系開課」才一定要修自己系開的。',
  },
  {
    q: '資管系的「作業系統」和「網頁程式設計」類別寫「群A」，備註「兩門課選一門課」，要修幾門？',
    options: ['兩門都要修', '選一門修就好'],
    answer: 1,
    why: '「群修」是一群課裡選幾門修。群A 是兩門選一門。',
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
    why: '人文學、社會科學、自然科學三個領域裡，至少要修兩門「不同領域」的核心通識。',
  },
  {
    q: '資管系的學生一定要修「資訊」領域的通識嗎？',
    options: ['一定要修 2 學分', '可以不修，但要用其他通識補滿 28 學分'],
    answer: 1,
    why: '統計、資管、應數、資科等系的資訊領域是 0～3 學分，可以不修，總共還是要 28 學分。',
  },
  {
    q: '第一階段初選可以登記通識課嗎？',
    options: ['可以', '不行，第二階段初選才開放'],
    answer: 1,
    why: '第一階段初選不開放登記通識和體育，第二階段初選才開放全部科目。',
  },
];

// ---------- 狀態 ----------

export function newGuideState() {
  return {
    tab: 'must',
    must: { step: 'search', q: '', searched: false, openYear: null, college: null, msg: '' },
    ge: { step: 'search', q: '', searched: false, msg: '' },
    picks: {},
  };
}

// 回傳教學頁面的元素。state = newGuideState()；rerender() 會重畫整個選課畫面
export function guidePage(state, rerender) {
  const tabs = [['must', '① 查必修'], ['ge', '② 查通識'], ['quiz', '③ 小測驗']];
  const body = { must: mustTab, ge: geTab, quiz: quizTab }[state.tab](state, rerender);
  return el('section', { class: 'cs-page cg' },
    el('p', { class: 'cg-lead' }, '📘 選課前先自己查兩件事：我有哪些必修？通識要怎麼修？'),
    el('div', { class: 'cs-tabs', role: 'tablist' }, tabs.map(([id, label]) => el('button', {
      type: 'button', role: 'tab', 'data-guide-tab': id, 'aria-selected': String(state.tab === id),
      class: `cs-tab${state.tab === id ? ' on' : ''}`,
      onclick: () => { state.tab = id; rerender(); },
    }, label))),
    body,
  );
}

// ---------- 共用小元件 ----------

// 假的瀏覽器框：上面一條網址列，onBack 有給才能按「←」
function browser(url, content, onBack) {
  return el('div', { class: 'cg-browser' },
    el('div', { class: 'cg-bar' },
      el('button', { type: 'button', class: 'cg-back', 'aria-label': '上一頁', disabled: !onBack, onclick: onBack || null }, '←'),
      el('div', { class: 'cg-url' }, url),
      el('span', { class: 'cg-mock' }, '示意畫面'),
    ),
    el('div', { class: 'cg-view' }, content),
  );
}

function coach(text) {
  return el('div', { class: 'cg-coach', role: 'status' }, el('span', { class: 'cg-coach-tag' }, '👉 跟著做'), text);
}

function oops(text) {
  return text ? el('div', { class: 'cg-oops', role: 'alert' }, '⚠ ', text) : null;
}

function link(text, onclick, attrs = {}) {
  return el('button', { type: 'button', class: 'cg-link', ...attrs, onclick }, text);
}

function nextButton(state, rerender, tab, label) {
  return el('div', { class: 'cg-next' },
    el('button', { type: 'button', class: 'cs-mini cg-go', onclick: () => { state.tab = tab; rerender(); } }, label));
}

function simpleTable(headers, rows, cls = '') {
  return el('div', { class: 'cs-table-wrap' }, el('table', { class: `cs-table cg-table ${cls}` },
    el('thead', {}, el('tr', {}, headers.map((h) => el('th', {}, h)))),
    el('tbody', {}, rows.map((r) => el('tr', { class: r.cls || '' }, (r.cells || r).map((v) => el('td', {}, v))))),
  ));
}

function stepper(labels, at) {
  return el('ol', { class: 'cg-stepper' }, labels.map((l, i) => el('li', { class: i < at ? 'done' : (i === at ? 'now' : '') }, l)));
}

// 模擬搜尋引擎頁。kind = 'must' | 'ge'；st = state.must 或 state.ge
function searchPage(kind, st, rerender, onPick) {
  const cfg = SEARCH[kind];
  const input = el('input', { type: 'search', class: 'cg-q', value: st.q, placeholder: '輸入要搜尋的字', 'aria-label': '搜尋' });
  const go = () => {
    st.q = input.value.trim();
    st.searched = true;
    st.msg = cfg.test(st.q) ? '' : `搜「${st.q || '（空白）'}」找不到想要的。試試「${cfg.want}」。`;
    rerender();
  };
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  const showResults = st.searched && cfg.test(st.q);
  return el('div', { class: 'cg-search' },
    el('div', { class: 'cg-engine' }, '🔍 搜尋（模擬 Google）'),
    el('div', { class: 'cg-search-row' }, input, el('button', { type: 'button', class: 'cs-mini', 'data-role': 'search-go', onclick: go }, '搜尋')),
    !showResults ? el('div', { class: 'cg-suggest' }, '建議：', link(cfg.want, () => { input.value = cfg.want; go(); }, { 'data-role': 'suggest' })) : null,
    oops(st.msg),
    showResults ? el('ol', { class: 'cg-results' }, cfg.results.map((r) => el('li', {},
      el('div', { class: 'cg-r-url' }, r.url),
      link(r.title, () => {
        if (r.id === 'ok') { st.msg = ''; onPick(); } else { st.msg = cfg.wrong[r.id]; }
        rerender();
      }, { 'data-result': r.id, class: 'cg-link cg-r-title' }),
      el('div', { class: 'cg-r-desc' }, r.desc),
    ))) : null,
  );
}

// ---------- ① 查必修 ----------
function mustTab(state, rerender) {
  const st = state.must;
  const go = (step) => { st.step = step; st.msg = ''; rerender(); };
  let page;

  if (st.step === 'search') {
    page = el('div', {},
      coach('打開搜尋引擎，搜尋「政大必修」，點教務處的「必修科目表查詢」。'),
      browser('（搜尋引擎）', searchPage('must', st, rerender, () => { st.step = 'aca'; })),
    );
  } else if (st.step === 'aca') {
    page = el('div', {},
      coach('你是 115 學年度入學。點「115學年度」，再點「學士班」。'),
      oops(st.msg),
      browser('aca.nccu.edu.tw › 服務項目 › 課程相關資訊 › 必修科目表查詢', el('div', { class: 'cg-aca' },
        el('div', { class: 'cg-aca-head' }, '國立政治大學 教務處（示意，沒有放校徽）'),
        el('div', { class: 'cg-crumb' }, '你目前位置： / 服務項目 / 課程相關資訊 / 必修科目表查詢'),
        el('h3', { class: 'cg-aca-title' }, '必修科目表查詢'),
        el('div', { class: 'cg-acc' }, YEARS.map((y) => el('div', { class: 'cg-acc-item' },
          el('button', {
            type: 'button', class: 'cg-acc-head', 'data-year': y, 'aria-expanded': String(st.openYear === y),
            onclick: () => { st.openYear = st.openYear === y ? null : y; st.msg = ''; rerender(); },
          }, `${y}學年度`, el('span', {}, st.openYear === y ? '－' : '＋')),
          st.openYear === y ? el('div', { class: 'cg-acc-body' }, YEAR_ITEMS.map((it) => link(it === '必修科目表使用說明' ? `${y}學年度${it}` : it, () => {
            if (it !== '學士班') st.msg = '這次要找的是自己系的必修，點「學士班」。';
            else if (y !== 115) st.msg = `你是 115 學年度入學，要看 115 學年度的表，不是 ${y}。`;
            else { st.step = 'moltke'; st.msg = ''; }
            rerender();
          }, { 'data-item': it }))) : null,
        ))),
      ), () => go('search')),
    );
  } else if (st.step === 'moltke') {
    const depts = st.college ? DEPTS[st.college] : null;
    page = el('div', {},
      coach(st.college === '商學院' ? '資管系在商學院底下。點「資訊管理學系」。' : '用資管系當例子：資管系屬於商學院，點「商學院」。'),
      oops(st.msg),
      browser('必修科目表系統（學士班）', el('div', { class: 'cg-moltke' },
        el('div', { class: 'cg-year' }, '學年度 ', el('select', { 'aria-label': '學年度', disabled: true }, el('option', {}, '115學年度'))),
        el('div', { class: 'cg-colleges' }, COLLEGES.map(([zh, en]) => link(`${zh}　${en}`, () => {
          st.college = zh; st.msg = ''; rerender();
        }, { 'data-college': zh, class: `cg-link cg-dot${st.college === zh ? ' on' : ''}` }))),
        st.college ? el('div', { class: 'cg-dept-box' },
          el('div', { class: 'cg-dept-title' }, st.college),
          el('div', { class: 'cg-dept-sub' }, '大學部'),
          depts
            ? el('div', { class: 'cg-depts' }, depts.map(([zh, en]) => link(`${zh}　${en}`, () => {
              if (zh === '資訊管理學系') { st.step = 'table'; st.msg = ''; } else st.msg = '這次練習用資管系當例子，點「資訊管理學系」。';
              rerender();
            }, { 'data-dept': zh, class: 'cg-link cg-dot green' })))
            : el('p', { class: 'cs-note' }, '（這個練習沒有放這個學院的學系清單。資管系在「商學院」。）'),
        ) : null,
      ), () => go('aca')),
    );
  } else {
    const total = MIS.filter((m) => m.type === '必修').reduce((s, m) => s + m.credits, 0) + 3; // 群A 選一門 3 學分
    page = el('div', {},
      coach('查到了！粉紅色是大一上學期就要修的必修。'),
      browser('必修科目表系統 › 115學年度 › 資訊管理學系', el('div', { class: 'cg-mis' },
        el('h3', { class: 'cg-mis-title' }, '115學年度 資訊管理學系 學士班 必修科目表'),
        simpleTable(['科目名稱', '類別', '學分', '建議修課學期', '認定方式', '備註'],
          MIS.map((m) => ({ cls: m.when.startsWith('一上') ? 'cg-now' : '', cells: [m.name, m.type, m.credits, m.when, m.rule, m.note] }))),
        el('p', {}, el('b', {}, `規定必修：${total} 學分`), '　本系最低畢業總學分數：128 學分'),
        el('p', {}, '群修條件說明：群A：兩門課選一門課'),
        el('div', {}, '修課特殊規定：', el('ol', { class: 'cg-steps' }, MIS_RULES.map((r) => el('li', {}, r)))),
      ), () => go('moltke')),
      el('div', { class: 'cg-box' },
        el('b', {}, '這張表怎麼看？'),
        el('ul', {},
          el('li', {}, el('b', {}, '必修：'), '一定要修。', el('b', {}, '群A：'), '一群課裡選幾門，這裡是兩門選一門。'),
          el('li', {}, el('b', {}, '認定方式「不限」：'), '別的系開的也算，例如微積分、經濟學。'),
          el('li', {}, el('b', {}, '需為本院開課：'), '要修商學院開的那一班。', el('b', {}, '需為本系開課：'), '只能修資管系開的。'),
          el('li', {}, '大一上的必修：微積分、初級會計學（一）、計算機概論、程式設計一、經濟學。'),
        ),
      ),
      el('div', { class: 'cg-box' },
        el('b', {}, '全校每個人都要修的'),
        el('ul', {},
          el('li', {}, '通識：共 28 學分，下一步教你查。'),
          el('li', {}, '體育：大一、大二共四學期，每學期 1 學分，共 4 學分。'),
        ),
        el('p', { class: 'cs-note' }, '這一關的練習課表是簡化過的虛構課程，名稱和學分跟真的表不完全一樣。'),
      ),
      nextButton(state, rerender, 'ge', '下一步：查通識 →'),
    );
  }
  return el('div', {}, stepper(['搜尋', '教務處', '選學系', '必修表'], ['search', 'aca', 'moltke', 'table'].indexOf(st.step)), page);
}

// ---------- ② 查通識 ----------
function geTab(state, rerender) {
  const st = state.ge;
  if (st.step === 'search') {
    return el('div', {},
      stepper(['搜尋', '下載 PDF', '看重點'], 0),
      coach('搜尋「政大通識規定」，點教務處的「通識課程架構表（PDF）」。'),
      browser('（搜尋引擎）', searchPage('ge', st, rerender, () => { st.step = 'pdf'; })),
    );
  }
  return el('div', {},
    stepper(['搜尋', '下載 PDF', '看重點'], 2),
    el('div', { class: 'cg-download', role: 'status' }, '⬇ 已下載：109學年度起通識課程架構表_11306修訂版.pdf'),
    browser('109學年度起通識課程架構表_11306修訂版.pdf', pdfView(), () => { st.step = 'search'; rerender(); }),
    geKeyPoints(),
    geExample(),
    nextButton(state, rerender, 'quiz', '下一步：小測驗 →'),
  );
}

function pdfView() {
  const coreRows = [];
  for (const g of GE_CORE) {
    g.dims.forEach(([dim, courses], i) => {
      coreRows.push(el('tr', {},
        i === 0 ? el('th', { rowspan: g.dims.length, class: 'cg-area' }, g.area) : null,
        el('td', {}, dim),
        el('td', {}, courses.join('、')),
        i === 0 ? el('td', { rowspan: g.dims.length, class: 'cg-cr' }, g.credits) : null,
      ));
    });
  }
  return el('div', { class: 'cg-pdf' },
    el('div', { class: 'cg-pdf-title' }, '國立政治大學通識課程架構表'),
    el('div', { class: 'cg-pdf-sub' }, '本課程架構適用於 109 學年度起入學之新生（113 年 6 月修訂版）'),
    el('div', { class: 'cs-table-wrap' }, el('table', { class: 'cs-table cg-pdf-table' },
      el('thead', {}, el('tr', {}, el('th', {}, '類別'), el('th', {}, '向度類別'), el('th', {}, '核心課程名稱'), el('th', {}, '應修學分'))),
      el('tbody', {},
        GE_LANG.map(([a, c]) => el('tr', {}, el('th', { class: 'cg-area' }, '語文通識'), el('td', {}, a), el('td', {}, '請見本校課程查詢系統'), el('td', { class: 'cg-cr' }, c))),
        coreRows,
        GE_OTHER.map(([a, c]) => el('tr', {}, el('th', { class: 'cg-area' }, a), el('td', {}, '—'), el('td', {}, '請見本校課程查詢系統'), el('td', { class: 'cg-cr' }, c))),
        el('tr', { class: 'cg-total' }, el('td', { colspan: 3 }, '通識畢業學分總數'), el('td', { class: 'cg-cr' }, `${GE_TOTAL} 學分`)),
      ),
    )),
    el('div', { class: 'cg-pdf-notes' },
      '註：核心通識課程為 3 學分（含討論課）之課程，學生必須於人文學、社會科學、自然科學領域至少修讀二門不同領域核心通識課程。',
      el('br'),
      '註：應修通識畢業學分總數為 28 學分，超過之學分數（含超過單一領域學分上限），不得採計為畢業學分。',
      el('br'),
      el('span', { class: 'cg-red' }, '註：統計學系、資訊管理學系、地政學系土地測量與資訊組、應用數學系、資訊科學系、創新國際學院學士班本系學生之資訊領域應修學分數為零至 3 學分。'),
    ),
  );
}

function geKeyPoints() {
  return el('div', { class: 'cg-box' },
    el('b', {}, '重點整理（選課前一定要知道）'),
    el('ol', {},
      el('li', {}, el('b', {}, '通識總共 28 學分'), '。每一類有最少和最多，超過上限的學分畢業不算。'),
      el('li', {}, el('b', {}, '核心通識一門 3 學分'), '（含討論課），分成三大學群：人文學、社會科學、自然科學。每個學群底下再分「向度」，例如人文學有藝術、哲學、歷史三個向度。'),
      el('li', {}, el('b', {}, '至少修兩門「不同學群」的核心通識'), '：例如一門人文、一門社會。兩門都是人文不算數。'),
      el('li', {}, el('b', {}, '資管系可以不修「資訊」領域'), '（統計、應數、資科、地政土測組、創國學士班也是），但總數還是要 28 學分。'),
      el('li', {}, '第一階段初選不能登記通識和體育，第二階段初選才開放；初選時一般通識加書院通識最多分到 3 門（書院最多 1 門）。'),
    ),
  );
}

function geExample() {
  const rows = EXAMPLE.map(([area, taken, note]) => {
    const [min, max] = GE_LIMITS[area];
    const counted = Math.min(taken, max);
    let status = '✔';
    if (taken > max) status = `超過上限，${taken - max} 學分不算`;
    else if (taken < min) status = `還差 ${min - taken} 學分`;
    return { area, taken, note, min, max, counted, status };
  });
  const counted = rows.reduce((s, r) => s + r.counted, 0);
  const short = rows.filter((r) => r.taken < r.min);
  return el('div', {},
    el('h3', { class: 'cg-h' }, '例子：王小明（虛構，大三，不是資管系）還差什麼？'),
    simpleTable(['類別', '已修', '最多採計', '可以算', '狀態'],
      rows.map((r) => ({
        cls: r.taken > r.max ? 'cg-over' : (r.taken < r.min ? 'cg-short' : ''),
        cells: [el('span', {}, r.area, r.note ? el('small', { class: 'cg-small' }, `（${r.note}）`) : null), r.taken, r.max, r.counted, r.status],
      }))),
    el('ol', { class: 'cg-steps' },
      el('li', {}, '人文學修了 10 學分，但最多只算 7，所以多的 3 學分白修了。'),
      el('li', {}, `每一類都算到上限後，加起來是 ${counted} 學分，離 ${GE_TOTAL} 還差 ${GE_TOTAL - counted} 學分。`),
      el('li', {}, `${short.map((r) => r.area).join('、')}還沒修到最少學分，一定要補。`),
      el('li', {}, '核心通識：人文一門、社會一門，是兩個不同學群，這條已經過了 ✔'),
      el('li', {}, el('b', {}, '結論：下學期先修 3 學分以上的自然科學，剩下的學分修人文學以外的類別。')),
    ),
  );
}

// ---------- ③ 小測驗 ----------
function quizTab(state, rerender) {
  const done = Object.keys(state.picks).length;
  const right = QUIZ.filter((x, i) => state.picks[i] === x.answer).length;
  return el('div', {},
    el('p', { class: 'cs-note' }, '查完必修和通識，來試試看。點選項會馬上告訴你對不對。'),
    QUIZ.map((x, i) => {
      const picked = state.picks[i];
      const answered = picked != null;
      return el('div', { class: 'cg-qz' },
        el('div', { class: 'cg-qz-text' }, `${i + 1}. ${x.q}`),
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
