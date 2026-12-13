import { el, button, howToPlay, showResult, loadCss } from './_common.js';

// 一句話摘要取自下方 REVIEWS 的學長姐心得（網友分享，僅供參考）。
const DORMS = [
  { id: '自九', name: '自強九舍', note: '上床下桌、離安九近；在山上，潮濕、隔音差' },
  { id: '莊一', name: '莊敬一舍', note: '離山下教室近、設備較新；宿費較貴、櫃子小' },
  { id: '莊九', name: '莊敬九舍', note: '電梯好等、櫃子多；上下舖互相影響、部分房間採光暗' },
  { id: '自十', name: '自強十舍', note: '有電梯和獨立廁所；在山上，警鈴常誤響、蟲多' },
  // TODO：還沒有自五～八的學長姐心得
  { id: '自五～八', name: '自強五～八舍', note: '還沒有學長姐心得' },
];

const REVIEWS = [
  ['自九', '上床下桌有自己的空間，抽屜多，離安九近，也有自習室。',
    '山上用餐不便，早八得早起，錯過末班校車要走上山。上鋪樓梯陡，開衣櫃聲音大；房間潮濕要放除濕劑，隔音差、蟲多，衛浴也較舊。'],
  ['莊一（階梯式）', '有自己的空間，床較大，階梯式上鋪比較安全，木頭家具聲音小。離山下教室近，有販賣機和自習室，大窗戶採光好，洗衣機與衛浴較新。',
    '宿費較貴，衣櫃較小，其他櫃子也小又淺。熱水不太穩，浴室容易積水，交誼廳晚上常客滿。'],
  ['莊九', '電梯幾乎不用等，每層都有交誼廳，舍內有販賣機。寢室外有傘架和鞋櫃，房內櫃子多又深。',
    '上下舖翻身會互相影響，衣櫃開關聲大，桌子較小。有些樓層窗小、採光偏暗，靠幼兒園那側較吵，電梯偶爾有異味。'],
  ['自十', '有電梯和獨立廁所，床在下舖。靠近通往國際大樓的樓梯，去後山全聯也方便。',
    '上下山花時間，山上用餐選擇少，錯過末班車得爬山。警鈴常誤響，廁所抽風扇會傳來菸味；面山坡的房間飛蟲多，交誼廳常有人亂丟廚餘，隔音也較差。'],
];

export function run(root, done) {
  loadCss(new URL('./dorm_lottery.css', import.meta.url));
  root.classList.add('dorm-lottery');
  let choices = [];
  let timer;
  let stopped = false;
  let drawing = false;
  let returned = false;

  function cleanup() {
    stopped = true;
    clearTimeout(timer);
    root.classList.remove('dorm-lottery');
  }

  function showReviews() {
    const picker = el('div', { class: 'dorm-review-picker', role: 'group', 'aria-label': '選擇宿舍心得' });
    const card = el('article', { class: 'dorm-card', 'aria-live': 'polite' });
    function select(index) {
      const [name, pros, cons] = REVIEWS[index];
      card.replaceChildren(el('h3', {}, name), el('h4', {}, '優點'), el('p', {}, pros),
        el('h4', {}, '缺點'), el('p', {}, cons));
      Array.from(picker.children).forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    }
    REVIEWS.forEach(([name], index) => picker.append(button(name, () => select(index), { ghost: true })));
    select(0);
    root.replaceChildren(el('h2', {}, '學長姐怎麼說'), picker, card,
      button('去填志願', () => { render(); root.querySelector('.dorm-options button').focus(); }),
      el('p', { class: 'mg-center' }, '網友分享，僅供參考'));
  }

  function render(focusLabel) {
    if (stopped) return;
    root.replaceChildren();
    const available = el('div', { class: 'dorm-options' });
    for (const dorm of DORMS) {
      const add = button(`加入${dorm.id}`, () => {
        choices.push(dorm);
        render(`移除${dorm.id}`);
      });
      add.disabled = choices.includes(dorm);
      if (add.disabled) add.textContent = '已加入';
      available.append(el('div', { class: 'dorm-card' },
        el('p', {}, el('b', {}, `${dorm.id}：`), dorm.note), add));
    }
    const ranked = el('ol', { class: 'dorm-ranking' });
    choices.forEach((dorm, index) => {
      // 志願序下拉選單：選 1、2、3…… 就把這個宿舍移到那個順位，其他往後排
      const order = el('select', {
        class: 'dorm-order',
        'aria-label': `${dorm.id}的志願序`,
        onchange: (event) => moveTo(index, Number(event.target.value) - 1),
      }, choices.map((_, rank) => el('option', { value: rank + 1, selected: rank === index }, `${rank + 1}`)));
      const remove = button('移除', () => {
        choices.splice(index, 1);
        render(`加入${dorm.id}`);
      }, { ghost: true });
      remove.setAttribute('aria-label', `移除${dorm.id}`);
      ranked.append(el('li', {},
        el('label', { class: 'dorm-order-label' }, '志願序', order),
        el('b', {}, dorm.id),
        el('span', { class: 'dorm-name' }, dorm.name),
        remove));
    });
    const submit = button('送出志願並抽籤', draw);
    submit.disabled = choices.length < 3;
    root.append(
      el('h2', {}, '宿舍志願排序', el('span', { class: 'mg-sim-tag' }, '模擬練習')),
      el('p', {}, '這是劇情抽籤練習，非真實分發規則；最後會入住自強宿舍。'),
      el('h3', {}, '可選宿舍'), available,
      el('h3', {}, '我的志願'),
      el('p', { role: 'status' }, `已排 ${choices.length} 個志願，至少需 3 個。送出前都能調整或移除。`),
      choices.length ? ranked : el('p', {}, '請依喜好加入宿舍，先加入的排在前面，之後可用下拉選單調整志願序。'),
      el('div', { class: 'dorm-actions' }, button('清空重排', () => { choices = []; render(); }, { ghost: true }), submit),
    );
    if (focusLabel) {
      [...root.querySelectorAll('button')].find((node) =>
        (node.getAttribute('aria-label') || node.textContent) === focusLabel)?.focus();
    }
  }

  function moveTo(from, to) {
    if (to < 0 || to >= choices.length || to === from) return;
    const [dorm] = choices.splice(from, 1);
    choices.splice(to, 0, dorm);
    render();
    root.querySelector(`select[aria-label="${dorm.id}的志願序"]`)?.focus();
  }

  function draw() {
    if (stopped || drawing || choices.length < 3) return;
    drawing = true;
    root.replaceChildren(
      el('h2', { class: 'mg-center' }, '宿舍抽籤中'),
      el('div', { class: 'dorm-drawing', 'aria-hidden': 'true' }, '籤'),
      el('p', { class: 'mg-center', role: 'status' }, '籤筒搖動中，約 3 秒後公布結果……'),
    );
    timer = setTimeout(() => {
      if (stopped) return;
      // 劇情固定入住自強，採用玩家排序最前面的自強志願。
      // 五個選項僅兩個是莊敬，因此排滿三個必定包含自強。
      const dorm = choices.find((item) => item.id.startsWith('自'));
      showResult(root, {
        success: true,
        title: `分發結果：${dorm.name}`,
        lines: [
          choices[0].id.startsWith('莊')
            ? `莊敬額滿，分發到${dorm.name}。`
            : `依你的自強志願順序，分發到${dorm.name}。`,
          `你的志願：${choices.map((item) => item.id).join(' → ')}`,
          '此為劇情模擬，實際申請條件與抽籤規則請以學校公告為準。',
        ],
        onRetry: () => { drawing = false; render(); },
        onBack: () => {
          if (stopped || returned) return;
          returned = true;
          cleanup();
          done({ success: true, dorm: dorm.id });
        },
      });
    }, 3000);
  }

  howToPlay(root, {
    title: '宿舍抽籤', sim: true,
    steps: [
      '閱讀宿舍說明，依喜好加入至少 3 個志願。',
      '在「我的志願」用志願序下拉選單選 1、2、3……改順序，也能移除或清空重排；送出前都能反悔。',
      '送出後看 3 秒抽籤動畫。本劇情固定入住自強；莊敬第一志願額滿時會改分發。',
      '結果可再玩一次；按「回到校園」才完成任務。',
    ],
  }, showReviews);
  return cleanup;
}
