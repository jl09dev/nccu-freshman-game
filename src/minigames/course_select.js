// 選課志願序小遊戲（issue #3）
//
// 畫面和名詞照政大「107 學年度選課說明」手冊（reference/107選課說明.pdf）：
//   上方五個功能鍵：選課登記、科目餘額查詢、課表查詢、必修科目查詢、選課日程表
//   選課登記底下的頁籤：選課清單、遞補&登記清單、追蹤清單、落退選清單、課表
//   「儲存並執行目前設定」、「加入我的登記清單」、選課排序（01～99 或空白）、檢核訊息「-->OK」
// 這是模擬練習：沒有學校 logo、沒有密碼欄位、課程和老師都是虛構的。
//
// 流程：課表查詢 → 加入追蹤 → 追蹤清單勾「加入我的登記清單」→ 儲存
//       → 遞補&登記清單排選課排序 → 儲存 → 結束登記 → 分發 → 看選課清單／落退選清單／課表

import { el, button, howToPlay, showResult, loadCss } from './_common.js';
import { newGuideState, guidePage } from './course_guide.js';

const DAYS = ['一', '二', '三', '四', '五'];
const DAY_EN = { 一: 'mon', 二: 'tue', 三: 'wed', 四: 'thu', 五: 'fri' };
const KIND_LABEL = { 必: '必修', 通: '通識', 選: '選修' };

// 虛構課程。need = 分發時大概要幾點才選得上（模擬 NPC 同學一起搶，越熱門越高）
// 時間寫法照手冊：「二234」= 星期二第 2、3、4 節。
// TODO：待確認 各節次的實際上課時間（手冊沒寫，這裡只顯示代碼）
const COURSES = [
  { code: '900101001', name: '程式設計（一）', kind: '必', credits: 3, teacher: '林小晴', day: '二', periods: '234', limit: 60, count: 150, need: 70 },
  { code: '900102001', name: '微積分（一）', cls: '甲班', kind: '必', credits: 3, teacher: '陳大同', day: '四', periods: '234', limit: 60, count: 75, need: 40 },
  { code: '900102002', name: '微積分（一）', cls: '乙班', kind: '必', credits: 3, teacher: '吳美玲', day: '二', periods: '234', limit: 60, count: 30, need: 0 },
  { code: '900103001', name: '會計學（一）', kind: '必', credits: 3, teacher: '張志明', day: '一', periods: '234', limit: 70, count: 160, need: 85 },
  { code: '000301001', name: '電影與人生', kind: '通', credits: 2, teacher: '黃欣怡', day: '三', periods: '78', limit: 80, count: 400, need: 100 },
  { code: '000302001', name: '校園植物觀察', kind: '通', credits: 2, teacher: '李青山', day: '一', periods: '56', limit: 50, count: 20, need: 0 },
  { code: '000303001', name: '桌遊與賽局', kind: '通', credits: 3, teacher: '周子豪', day: '二', periods: '34', limit: 60, count: 140, need: 70 },
  { code: '000304001', name: '臺灣歷史散步', kind: '通', credits: 3, teacher: '許文華', day: '五', periods: '34', limit: 60, count: 90, need: 40 },
  { code: '900201001', name: '日文（一）', kind: '選', credits: 2, teacher: '山本花子', day: '一', periods: '34', limit: 40, count: 60, need: 40 },
  { code: '900202001', name: '專業倫理', cls: '專班', kind: '選', credits: 2, teacher: '王建國', day: '四', periods: '78', limit: 30, count: 0, need: 0, closed: true },
];
const byCode = new Map(COURSES.map((c) => [c.code, c]));

// 依「排在第幾個志願」分到的點數：第一志願最多，往後遞減。大一新生沒有身分加成。
// （點數規則來自學長姊經驗文，手冊只說分發會參考身分別和選課點數）
const POINTS = [100, 85, 70, 55, 40, 30, 20, 15, 10];
// 沒排選課排序：手冊說「分發前將由系統排列在最後」；學長姊說幾乎不會幫你出點數
// TODO：待確認 沒排序的課實際分到多少點
const UNRANKED_POINTS = 5;

// 以開放必修及通識的登記情境練習；實際開放科目依當期選課日程。
const GOAL = { required: 2, general: 1, credits: 9 };
const GOAL_TEXT = `選上 ${GOAL.required} 門不同的必修 + 至少 ${GOAL.general} 門通識，總共至少 ${GOAL.credits} 學分`;

const fullName = (c) => (c.cls ? `${c.name}${c.cls}` : c.name);
const timeText = (c) => `${c.day}${c.periods} / ${DAY_EN[c.day]}${c.periods} / 示範教室${c.code.slice(-3)}`;
const pad2 = (n) => String(n).padStart(2, '0');
const overlaps = (a, b) => a.day === b.day && [...a.periods].some((p) => b.periods.includes(p));

export function run(root, done) {
  loadCss(new URL('./course_select.css', import.meta.url));
  loadCss(new URL('./course_guide.css', import.meta.url));
  let s; // 遊戲狀態，start() 時重設
  let returned = false;

  function newState() {
    return {
      phase: 'register', // register = 登記中；result = 分發完成
      top: 'reg', // 上方功能鍵：reg 選課登記 / search 課表查詢 / must 必修科目查詢（教學）
      guide: newGuideState(), // 必修科目查詢裡的教學頁（course_guide.js）
      tab: 'track', // 選課登記的頁籤
      hints: true,
      tracked: [], // 追蹤清單（加入就生效，跟真的系統一樣）
      saved: new Map(), // 已儲存的登記清單：code -> 選課排序（'' = 沒排）
      draftRank: new Map(), // 還沒儲存的排序修改
      draftAdd: new Set(), // 追蹤清單勾了「加入我的登記清單」但還沒儲存
      draftTrackDel: new Set(), // 追蹤清單勾了「刪除」
      draftRegDel: new Set(), // 登記清單勾了「刪除」
      search: { q: '', day: '', kind: '' },
      everUnsavedRank: false, // 結束登記時有沒有改了沒存的排序
      result: null,
    };
  }

  const isDirty = () => s.draftRank.size || s.draftAdd.size || s.draftTrackDel.size || s.draftRegDel.size;
  const rankOf = (code) => (s.draftRank.has(code) ? s.draftRank.get(code) : s.saved.get(code));

  function clearDraft() {
    s.draftRank.clear();
    s.draftAdd.clear();
    s.draftTrackDel.clear();
    s.draftRegDel.clear();
  }

  // ---------- 網頁訊息（仿 IE 的 alert 視窗） ----------
  function dialog(lines, { title = '網頁訊息', buttons = [['確定', null]] } = {}) {
    const box = el('div', { class: 'cs-dialog-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      el('div', { class: 'cs-dialog' },
        el('div', { class: 'cs-dialog-title' }, title),
        el('div', { class: 'cs-dialog-body' }, lines.map((l) => el('div', {}, l))),
        el('div', { class: 'cs-dialog-btns' }, buttons.map(([label, fn], i) => button(label, () => {
          box.remove();
          if (fn) fn();
        }, { ghost: i > 0 }))),
      ));
    root.append(box);
    box.querySelector('button').focus();
  }

  // ---------- 提示（第一次玩的引導） ----------
  // 回傳 [提示文字, 要發亮的元素（CSS 選擇器）]
  function nextHint() {
    const onTab = (id) => s.top === 'reg' && s.tab === id;
    const goTab = (id, label) => (s.top !== 'reg' ? '[data-top="reg"]' : (onTab(id) ? null : `[data-tab="${id}"]`)) || label;
    if (s.phase === 'result') return ['分發完成！看看「選課清單」和「落退選清單」，再按「看結算」。', '.cs-end button'];
    if (s.top === 'must' && !s.tracked.length) {
      return ['先跟著下面的步驟查必修、查通識。查完按上面的「課表查詢」去找課。', s.guide.tab === 'quiz' ? '[data-top="search"]' : null];
    }
    if (!s.tracked.length) {
      return s.top === 'search'
        ? ['在下面的課程表找想上的課，按「加入追蹤」。', '.cs-add']
        : ['先按上面的「課表查詢」找課。', '[data-top="search"]'];
    }
    if (s.top === 'search') return ['加好了就按上面的「選課登記」，再到「追蹤清單」。', '[data-top="reg"]'];
    if (s.draftAdd.size) return ['勾好了嗎？一定要按「儲存並執行目前設定」才會進登記清單！', '.cs-save-btn'];
    if (!s.saved.size) {
      return ['到「追蹤清單」，勾「加入我的登記清單」。追蹤清單只是購物車，不等於選課。', goTab('track', '[data-role="add"]')];
    }
    if (isDirty()) return ['你有改了還沒儲存的地方，按「儲存並執行目前設定」。', '.cs-save-btn'];
    if ([...s.saved.values()].some((r) => r === '')) {
      return ['到「遞補&登記清單」幫每門課排「選課排序」，熱門的課排前面。', goTab('reg', '[data-role="rank"]')];
    }
    return ['都存好了？確認目標達得到，就按最下面的「結束登記，等待分發」。', '.cs-end button'];
  }

  // 更新提示文字，讓下一步要按的地方發亮；勾選、改排序時不重畫整頁
  function updateHint() {
    const [text, target] = nextHint();
    const box = root.querySelector('.cs-hint');
    if (box) {
      box.hidden = !s.hints;
      box.querySelector('.cs-hint-text').textContent = text;
    }
    root.querySelectorAll('.cs-glow').forEach((n) => n.classList.remove('cs-glow'));
    if (s.hints && target) root.querySelectorAll(`.cs ${target}`).forEach((n) => n.classList.add('cs-glow'));
    root.querySelectorAll('.cs-dirty').forEach((d) => { d.hidden = !(s.hints && isDirty()); });
  }

  // ---------- 主畫面 ----------
  function render() {
    // 重畫時保留捲動位置（不然手機上每點一下都會跳回最上面）
    const scroller = root.closest('#minigame') || document.scrollingElement;
    const keep = scroller ? scroller.scrollTop : 0;
    root.innerHTML = '';
    const wrap = el('div', { class: 'cs' });
    wrap.append(
      el('div', { class: 'cs-head' },
        el('h2', {}, '選課系統（初選登記）', el('span', { class: 'mg-sim-tag' }, '模擬練習')),
        el('button', { class: 'cs-hint-toggle', type: 'button', onclick: () => { s.hints = !s.hints; render(); } },
          s.hints ? '提示：開' : '提示：關'),
      ),
      el('div', { class: 'cs-profile' },
        el('div', {}, el('b', {}, '學號：'), 'DEMO0001　', el('b', {}, '姓名：'), '王小明（虛構）'),
        el('div', {}, el('b', {}, '系級：'), '資訊管理學系 一年級（示範）　', el('b', {}, '選課點數：'), '依選課排序分配，大一沒有身分加成'),
      ),
      el('div', { class: 'cs-goal' }, '🎯 目標：', GOAL_TEXT),
      el('div', { class: 'cs-hint', hidden: !s.hints, role: 'status' },
        el('span', { class: 'cs-hint-label' }, '👉 下一步'), el('span', { class: 'cs-hint-text' })),
      topButtons(),
    );
    if (s.top === 'search') wrap.append(searchPage());
    else if (s.top === 'must') wrap.append(guidePage(s.guide, render));
    else wrap.append(regPage());
    root.append(wrap);
    updateHint();
    if (scroller) scroller.scrollTop = keep;
  }

  function topButtons() {
    const items = [
      ['reg', '選課登記'], ['quota', '科目餘額查詢'], ['search', '課表查詢'], ['must', '必修科目查詢'], ['dates', '選課日程表'],
    ];
    return el('div', { class: 'cs-top' }, items.map(([id, label]) => el('button', {
      type: 'button',
      'data-top': id,
      class: `cs-top-btn${s.top === id ? ' on' : ''}`,
      onclick: () => {
        if (id === 'reg' || id === 'search' || id === 'must') { s.top = id; render(); return; }
        dialog([`「${label}」這次練習用不到。`, '要找課請按「課表查詢」，要登記請按「選課登記」。']);
      },
    }, label)));
  }

  // ---------- 課表查詢（找課、加入追蹤） ----------
  function searchPage() {
    const q = s.search;
    const list = COURSES.filter((c) => (!q.q || `${fullName(c)}${c.teacher}${c.code}`.includes(q.q.trim()))
      && (!q.day || c.day === q.day) && (!q.kind || c.kind === q.kind));
    const kw = el('input', { type: 'search', value: q.q, placeholder: '課名、老師或科目代號', 'aria-label': '關鍵字' });
    const day = el('select', { 'aria-label': '星期' }, el('option', { value: '' }, '全部星期'), DAYS.map((d) => el('option', { value: d, selected: q.day === d }, `星期${d}`)));
    const kind = el('select', { 'aria-label': '類別' }, el('option', { value: '' }, '全部類別'), Object.entries(KIND_LABEL).map(([k, v]) => el('option', { value: k, selected: q.kind === k }, v)));
    const doSearch = () => { s.search = { q: kw.value, day: day.value, kind: kind.value }; render(); };
    kw.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });

    return el('section', { class: 'cs-page' },
      el('p', { class: 'cs-note' }, '• 全校課程查詢：按「加入追蹤」把有興趣的課放進追蹤清單。'),
      el('div', { class: 'cs-filter' }, kw, day, kind, button('查詢', doSearch)),
      table(['追蹤', '科目代號', '科目名稱', '學分', '授課教師', '上課時間 / 地點', '限修 / 已登記'],
        list.map((c) => [
          s.tracked.includes(c.code)
            ? el('span', { class: 'cs-ok' }, '已追蹤')
            : el('button', { type: 'button', class: 'cs-mini cs-add', onclick: () => track(c.code) }, '加入追蹤'),
          c.code, courseName(c), `${c.credits.toFixed(1)} ${c.kind}`, c.teacher, timeText(c),
          `${c.limit} / ${c.count}${c.count > c.limit * 1.5 ? ' 🔥' : ''}`,
        ]), list.length ? null : '查不到課程，換個關鍵字試試。'),
      el('p', { class: 'cs-note' }, '小知識：已登記人數比限修人數多很多（🔥）的課很熱門，要排前面的志願。'),
    );
  }

  function track(code) {
    if (!byCode.has(code)) {
      dialog([`${code}-->查無此科目代號 No such course.`]);
      return;
    }
    if (!s.tracked.includes(code)) s.tracked.push(code);
    dialog(['科目已加入追蹤清單'], { buttons: [['確定', render]] });
  }

  function courseName(c) {
    return el('span', {}, fullName(c), ' ', el('span', { class: `cs-kind k-${c.kind}` }, KIND_LABEL[c.kind]));
  }

  // ---------- 選課登記（五個頁籤） ----------
  function regPage() {
    const tabs = [['chosen', '選課清單'], ['reg', '遞補&登記清單'], ['track', '追蹤清單'], ['out', '落退選清單'], ['table', '課表']];
    const body = {
      chosen: chosenTab, reg: regTab, track: trackTab, out: outTab, table: tableTab,
    }[s.tab]();
    const page = el('section', { class: 'cs-page' },
      el('div', { class: 'cs-tabs', role: 'tablist' }, tabs.map(([id, label]) => el('button', {
        type: 'button', role: 'tab', 'data-tab': id, 'aria-selected': String(s.tab === id), class: `cs-tab${s.tab === id ? ' on' : ''}`,
        onclick: () => { s.tab = id; render(); },
      }, label))),
      body,
    );
    if (s.phase === 'register') {
      page.append(el('div', { class: 'cs-end' }, button('結束登記，等待分發', endRegistration, { ghost: true })));
    } else {
      page.append(el('div', { class: 'cs-end' }, button('看結算', finish)));
    }
    return page;
  }

  function saveButton() {
    if (s.phase !== 'register') return el('p', { class: 'cs-note' }, '• 登記時間已結束，不能再修改。');
    return el('div', { class: 'cs-save' },
      el('button', { type: 'button', class: 'cs-save-btn', onclick: save }, '儲存並執行目前設定'),
      el('span', { class: 'cs-dirty', hidden: !(s.hints && isDirty()) }, '← 有修改還沒儲存'),
    );
  }

  function checkbox(checked, onchange, label, disabled = false, role = null) {
    const box = el('input', { type: 'checkbox', checked, disabled, 'aria-label': label });
    box.addEventListener('change', () => { onchange(box.checked); updateHint(); });
    return el('label', { class: 'cs-check', 'data-role': role }, box);
  }

  function trackTab() {
    const quick = el('input', { type: 'text', inputmode: 'numeric', maxlength: '9', placeholder: '9 碼科目代號', 'aria-label': '快捷加選 科目代號（九碼）' });
    const rows = s.tracked.map((code, i) => {
      const c = byCode.get(code);
      const inReg = s.saved.has(code);
      return [
        i + 1, c.code, courseName(c), `${c.credits.toFixed(1)} ${c.kind}`, c.teacher, timeText(c),
        c.closed ? el('span', { class: 'cs-bad' }, '不開放加選') : (c.count >= c.limit ? '已額滿' : '正常'),
        inReg
          ? el('span', { class: 'cs-ok' }, '已在登記清單')
          : checkbox(s.draftAdd.has(code), (v) => (v ? s.draftAdd.add(code) : s.draftAdd.delete(code)), `${fullName(c)} 加入我的登記清單`, s.phase !== 'register', 'add'),
        checkbox(s.draftTrackDel.has(code), (v) => (v ? s.draftTrackDel.add(code) : s.draftTrackDel.delete(code)), `${fullName(c)} 刪除`, s.phase !== 'register'),
      ];
    });
    return el('div', {},
      el('p', { class: 'cs-note red' }, '• 我的追蹤清單：學生選課之參考科目。加入追蹤清單的科目數無上限限制。'),
      s.phase === 'register' ? el('div', { class: 'cs-quick' },
        el('label', {}, '快捷加選 ──> 科目代號（九碼）：', quick),
        el('button', { type: 'button', class: 'cs-mini', onclick: () => { const v = quick.value.trim(); if (v) track(v); } }, '加入我的追蹤清單'),
      ) : null,
      saveButton(),
      table(['序號', '科目代號', '科目名稱', '學分', '授課教師', '上課時間 / 地點', '課程狀態', '加入我的登記清單', '刪除'], rows,
        '追蹤清單是空的。到「課表查詢」按「加入追蹤」。'),
    );
  }

  function regTab() {
    const codes = [...s.saved.keys()];
    const rows = codes.map((code, i) => {
      const c = byCode.get(code);
      const sel = el('select', { 'aria-label': `${fullName(c)} 選課排序`, 'data-role': 'rank', disabled: s.phase !== 'register' },
        el('option', { value: '' }, '空白'),
        Array.from({ length: 99 }, (_, n) => el('option', { value: String(n + 1), selected: String(rankOf(code)) === String(n + 1) }, pad2(n + 1))));
      sel.addEventListener('change', () => {
        const v = sel.value;
        if (v === String(s.saved.get(code))) s.draftRank.delete(code);
        else s.draftRank.set(code, v);
        updateHint();
      });
      return [
        i + 1, c.code, courseName(c), `${c.credits.toFixed(1)} ${c.kind}`, c.teacher, timeText(c), '登記中', sel,
        checkbox(s.draftRegDel.has(code), (v) => (v ? s.draftRegDel.add(code) : s.draftRegDel.delete(code)), `${fullName(c)} 刪除`, s.phase !== 'register'),
      ];
    });
    return el('div', {},
      el('p', { class: 'cs-note red' }, '• 在這個清單裡的科目才會被分發。'),
      el('p', { class: 'cs-note' }, '• 選課排序：01～99，不可重複；系統只看先後順序（1、2、3 跟 10、22、66 一樣）。沒排的課分發前會被放到最後。'),
      saveButton(),
      table(['序號', '科目代號', '科目名稱', '學分', '授課教師', '上課時間 / 地點', '狀態', '選課排序', '刪除'], rows,
        '登記清單是空的。到「追蹤清單」勾「加入我的登記清單」，再按「儲存並執行目前設定」。'),
    );
  }

  function chosenTab() {
    if (s.phase !== 'result') return el('p', { class: 'cs-note' }, '• 我的選課清單：已選上的課程。分發之後這裡才會有課。');
    const rows = s.result.chosen.map((r, i) => {
      const c = r.course;
      return [i + 1, c.code, courseName(c), `${c.credits.toFixed(1)} ${c.kind}`, c.teacher, timeText(c), '正常 OK', `初選分發（第 ${r.pos} 志願，${r.points} 點）`];
    });
    return el('div', {},
      el('p', { class: 'cs-note red' }, '• 我的選課清單：已選上的課程。'),
      table(['序號', '科目代號', '科目名稱', '學分', '授課教師', '上課時間 / 地點', '課程狀態', '選課管道'], rows, '一門都沒選上 😢'),
      el('p', { class: 'cs-note' }, `總學分：${s.result.credits}`),
    );
  }

  function outTab() {
    if (s.phase !== 'result') return el('p', { class: 'cs-note' }, '• 落退選清單：沒選上的課和原因。分發之後才會有資料。');
    const rows = s.result.failed.map((r, i) => [i + 1, r.course.code, courseName(r.course), '落選', r.reason]);
    return el('div', {},
      el('p', { class: 'cs-note red' }, '• 落退選清單：登記了但沒分發上的科目和原因。'),
      table(['序號', '科目代號', '科目名稱', '處理', '原因'], rows, '沒有落選的課 🎉'),
    );
  }

  function tableTab() {
    if (s.phase !== 'result') return el('p', { class: 'cs-note' }, '• 課表：分發之後，會把選上的課排成課表。');
    const cell = (d, p) => s.result.chosen.find((r) => r.course.day === d && r.course.periods.includes(String(p)));
    return el('div', { class: 'cs-table-wrap' }, el('table', { class: 'cs-table cs-timetable' },
      el('thead', {}, el('tr', {}, el('th', {}, '節'), DAYS.map((d) => el('th', {}, d)))),
      el('tbody', {}, [1, 2, 3, 4, 5, 6, 7, 8].map((p) => el('tr', {}, el('th', {}, p), DAYS.map((d) => {
        const r = cell(d, p);
        return el('td', { class: r ? 'busy' : '' }, r ? fullName(r.course) : '');
      })))),
    ));
  }

  function table(headers, rows, emptyText) {
    if (!rows.length) return el('p', { class: 'cs-empty' }, emptyText);
    return el('div', { class: 'cs-table-wrap' }, el('table', { class: 'cs-table cs-course-list' },
      el('thead', {}, el('tr', {}, headers.map((h) => el('th', {}, h)))),
      el('tbody', {}, rows.map((r) => el('tr', {}, r.map((v, index) => el('td', { 'data-label': headers[index] }, v))))),
    ));
  }

  // ---------- 儲存並執行目前設定 ----------
  function save() {
    const next = new Map(s.saved);
    for (const [code, r] of s.draftRank) if (next.has(code)) next.set(code, r);
    for (const code of s.draftRegDel) next.delete(code);
    const msgs = [];
    for (const code of s.draftAdd) {
      const c = byCode.get(code);
      if (c.closed) msgs.push(`${code}-->不開放加選，Not available for selection.`);
      else if (!next.has(code)) next.set(code, '');
    }

    // 選課排序不可重複：重複就整次修改都不存
    const seen = new Map();
    for (const [code, r] of next) {
      if (r === '') continue;
      if (seen.has(r)) {
        const a = fullName(byCode.get(seen.get(r)));
        const b = fullName(byCode.get(code));
        clearDraft();
        dialog([
          `選課排序重複：「${a}」和「${b}」都是 ${pad2(r)}。`,
          '存檔失敗，這次的修改全部還原。',
        ], { buttons: [['確定', render]] });
        return;
      }
      seen.set(r, code);
    }

    s.tracked = s.tracked.filter((code) => !s.draftTrackDel.has(code));
    s.saved = next;
    clearDraft();
    for (const code of s.saved.keys()) msgs.push(`${code}-->OK`);
    if (!msgs.length) msgs.push('已儲存。登記清單目前沒有科目。');
    dialog(msgs, { buttons: [['確定', render]] });
  }

  // ---------- 結束登記 → 分發 ----------
  function endRegistration() {
    dialog([
      '確定要結束登記嗎？',
      '分發只看「已經儲存」的設定。',
    ], { title: '結束登記', buttons: [['確定，開始分發', distribute], ['再檢查一下', null]] });
  }

  function distribute() {
    s.everUnsavedRank = s.draftRank.size > 0;
    const unsavedAdds = [...s.draftAdd];
    clearDraft();

    // 有排序的照排序（只看先後），沒排的放最後、依科目代號由小到大
    const entries = [...s.saved.entries()];
    const ranked = entries.filter(([, r]) => r !== '').sort((a, b) => Number(a[1]) - Number(b[1]));
    const unranked = entries.filter(([, r]) => r === '').sort((a, b) => a[0].localeCompare(b[0]));
    const order = [...ranked, ...unranked];

    const chosen = [];
    const failed = [];
    order.forEach(([code, r], i) => {
      const c = byCode.get(code);
      const pos = i + 1;
      const points = r === '' ? UNRANKED_POINTS : (POINTS[i] ?? POINTS[POINTS.length - 1]);
      if (points < c.need) {
        failed.push({
          course: c,
          reason: r === ''
            ? `沒排選課排序，被放到最後，只有 ${points} 點（這門課大約要 ${c.need} 點）`
            : `志願太後面：排第 ${pos} 志願只有 ${points} 點，這門課太熱門，大約要 ${c.need} 點`,
        });
        return;
      }
      const same = chosen.find((x) => x.course.name === c.name);
      if (same) {
        failed.push({ course: c, reason: `同名科目只會分發一門：你已經選上「${fullName(same.course)}」` });
        return;
      }
      const clash = chosen.find((x) => overlaps(x.course, c));
      if (clash) {
        failed.push({ course: c, reason: `衝堂：跟第 ${clash.pos} 志願「${fullName(clash.course)}」時間重疊，後面的志願被擠掉` });
        return;
      }
      chosen.push({ course: c, pos, points });
    });

    // 沒進登記清單的課
    const notReg = s.tracked.filter((code) => !s.saved.has(code)).map((code) => {
      const c = byCode.get(code);
      let reason = '只放在追蹤清單，沒有加進登記清單（追蹤清單不等於選課）';
      if (c.closed) reason = '這門課不開放加選，要選的話要洽開課學系';
      else if (unsavedAdds.includes(code)) reason = '勾了「加入我的登記清單」，但沒按「儲存並執行目前設定」';
      return { course: c, reason };
    });

    const credits = chosen.reduce((sum, r) => sum + r.course.credits, 0);
    const reqNames = new Set(chosen.filter((r) => r.course.kind === '必').map((r) => r.course.name));
    const gen = chosen.filter((r) => r.course.kind === '通').length;
    const success = reqNames.size >= GOAL.required && gen >= GOAL.general && credits >= GOAL.credits;

    s.result = { chosen, failed, notReg, credits, reqCount: reqNames.size, gen, success };
    s.phase = 'result';
    s.top = 'reg';
    s.tab = 'chosen';
    render();
    dialog(['分發完成！', `你選上 ${chosen.length} 門課，共 ${credits} 學分。`, '到「選課清單」和「落退選清單」看結果。'], { title: '分發結果' });
  }

  function finish() {
    const r = s.result;
    const lines = [
      ...r.chosen.map((x) => `✔ ${fullName(x.course)}（${x.course.credits} 學分）：選上，第 ${x.pos} 志願`),
      ...r.failed.map((x) => `✘ ${fullName(x.course)}：${x.reason}`),
      ...r.notReg.map((x) => `✘ ${fullName(x.course)}：${x.reason}`),
    ];
    if (s.everUnsavedRank) lines.push('⚠ 你改過選課排序但沒儲存，分發用的是舊的排序。');
    if (!s.saved.size && !s.tracked.length) lines.push('✘ 你一門課都沒有追蹤或登記。');
    lines.push(`目標：必修 ${r.reqCount}/${GOAL.required} 門、通識 ${r.gen}/${GOAL.general} 門、學分 ${r.credits}/${GOAL.credits}`);
    showResult(root, {
      success: r.success,
      title: r.success ? '選課成功！' : '這次沒達成目標',
      lines,
      onRetry: r.success ? start : () => {
        s.phase = 'register';
        s.result = null;
        s.everUnsavedRank = false;
        s.top = s.saved.size ? 'reg' : 'search';
        s.tab = 'reg';
        render();
      },
      retryLabel: r.success ? '再排一次' : '保留清單，調整志願',
      onBack: () => {
        if (returned) return;
        returned = true;
        done({ success: r.success, credits: r.credits, deferred: !r.success });
      },
    });
  }

  function start() {
    s = newState();
    s.top = 'must'; // 先看必修科目查詢的教學，再去課表查詢找課
    render();
  }

  howToPlay(root, {
    title: '排第一張課表',
    sim: true,
    steps: [
      `目標：${GOAL_TEXT}。`,
      '第一步先查必修科目表。進系統後，「下一步」會告訴你現在該按哪裡。',
      '這次用虛構班別練習必修和通識；實際開放科目與登記時間看當學期公告。',
    ],
  }, start);
}
