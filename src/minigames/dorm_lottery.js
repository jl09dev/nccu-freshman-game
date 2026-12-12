import { el, button, howToPlay, showResult, loadCss } from './_common.js';

const DORMS = [
  { id: '自九', name: '自強九舍', note: '獨立書桌床，但在山上、潮濕' },
  // TODO：待確認莊一、莊九、自十、自五～八的實際優缺點，再更新說明。
  { id: '莊一', name: '莊敬一舍', note: '優點與缺點待確認' },
  { id: '莊九', name: '莊敬九舍', note: '優點與缺點待確認' },
  { id: '自十', name: '自強十舍', note: '優點與缺點待確認' },
  { id: '自五～八', name: '自強五～八舍', note: '優點與缺點待確認' },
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
      const up = button('上移', () => move(index, -1));
      const down = button('下移', () => move(index, 1));
      up.setAttribute('aria-label', `上移${dorm.id}`);
      down.setAttribute('aria-label', `下移${dorm.id}`);
      up.disabled = index === 0;
      down.disabled = index === choices.length - 1;
      const remove = button('移除', () => {
        choices.splice(index, 1);
        render(`加入${dorm.id}`);
      }, { ghost: true });
      remove.setAttribute('aria-label', `移除${dorm.id}`);
      ranked.append(el('li', {}, el('b', {}, `第 ${index + 1} 志願：${dorm.id}`),
        el('div', { class: 'dorm-actions' }, up, down, remove)));
    });
    const submit = button('送出志願並抽籤', draw);
    submit.disabled = choices.length < 3;
    root.append(
      el('h2', {}, '宿舍志願排序', el('span', { class: 'mg-sim-tag' }, '模擬練習')),
      el('p', {}, '這是劇情抽籤練習，非真實分發規則；最後會入住自強宿舍。'),
      el('h3', {}, '可選宿舍'), available,
      el('h3', {}, '我的志願'),
      el('p', { role: 'status' }, `已排 ${choices.length} 個志願，至少需 3 個。送出前都能調整或移除。`),
      choices.length ? ranked : el('p', {}, '請依喜好加入宿舍，先加入的排在前面。'),
      el('div', { class: 'dorm-actions' }, button('清空重排', () => { choices = []; render(); }, { ghost: true }), submit),
    );
    if (focusLabel) {
      [...root.querySelectorAll('button')].find((node) =>
        (node.getAttribute('aria-label') || node.textContent) === focusLabel)?.focus();
    }
  }

  function move(index, offset) {
    const dorm = choices[index];
    [choices[index], choices[index + offset]] = [choices[index + offset], choices[index]];
    render(`移除${dorm.id}`);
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
      '用上移、下移改順序，也能移除或清空重排；送出前都能反悔。',
      '送出後看 3 秒抽籤動畫。本劇情固定入住自強；莊敬第一志願額滿時會改分發。',
      '結果可再玩一次；按「回到校園」才完成任務。',
    ],
  }, render);
  return cleanup;
}
