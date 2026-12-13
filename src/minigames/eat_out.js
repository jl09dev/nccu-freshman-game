// 支線「跟室友出校園吃飯」的小遊戲：照室友的條件，從美食地圖的店家裡挑一間。
// 店家資料在 src/data/food.js，室友的條件在 src/data/food_quest.js。
// 選錯不會失敗，室友會說哪裡不對，再選一次就好。

import { el, button, howToPlay, showResult, loadCss, hint } from './_common.js';
import { FOODS, AREAS, PRICE_NOTE } from '../data/food.js';
import { LUNCH_REQUESTS } from '../data/food_quest.js';

export function run(root, done) {
  loadCss(new URL('./eat_out.css', import.meta.url));
  root.classList.add('eat-out');
  const areaName = Object.fromEntries(AREAS.map((a) => [a.id, a.name]));
  const types = [...new Set(FOODS.map((f) => f.type))];
  // 只挑至少有一間店符合的條件
  const usable = LUNCH_REQUESTS.filter((r) => FOODS.some(r.test));
  const req = usable[Math.floor(Math.random() * usable.length)];
  let filter = 'all';
  let tries = 0;

  function render() {
    root.replaceChildren(
      el('h2', { class: 'mg-center' }, '🍜 跟室友去吃飯'),
      el('div', { class: 'eo-bubble' }, el('b', {}, '小遠：'), req.say),
      el(
        'div',
        { class: 'mg-row eo-chips' },
        [['all', '全部'], ...types.map((t) => [t, t])].map(([val, label]) =>
          el('button', { type: 'button', class: `eo-chip${filter === val ? ' on' : ''}`, onclick: () => { filter = val; render(); } }, label),
        ),
      ),
      el('p', { class: 'small muted' }, PRICE_NOTE),
      el(
        'ul',
        { class: 'eo-list' },
        FOODS.filter((f) => filter === 'all' || f.type === filter).map((f) =>
          el(
            'li',
            {},
            el(
              'button',
              { type: 'button', class: 'eo-shop', onclick: () => pick(f) },
              el('b', {}, f.name),
              el('span', { class: 'eo-meta' }, `${areaName[f.area] || ''}｜${f.type}｜價位 ${f.price}${f.stars ? `｜${'★'.repeat(f.stars)}` : ''}`),
            ),
          ),
        ),
      ),
      el('div', { class: 'mg-row', style: { justifyContent: 'center' } }, button('給我一點提示', () => hint(root, `提示：找${req.hint}`, 3000), { ghost: true })),
    );
  }

  function pick(f) {
    tries += 1;
    if (!req.test(f)) {
      hint(root, `小遠：「${f.name}」是${f.type}、價位${f.price}，不太對耶……再看看？`, 2800);
      return;
    }
    showResult(root, {
      success: true,
      title: `決定去「${f.name}」！`,
      lines: [
        `${areaName[f.area] || ''}｜${f.type}｜價位 ${f.price}`,
        f.note,
        tries === 1 ? '一次就選對，小遠超滿意！' : `選了 ${tries} 次才選到，小遠笑你很會挑。`,
        '之後不知道吃什麼，可以打開「美食地圖」（任務清單裡，電腦按 F）。',
      ],
      onBack: () => done({ success: true, shop: f.name }),
    });
  }

  howToPlay(
    root,
    {
      title: '跟室友去吃飯',
      steps: ['室友小遠會說他想吃什麼。', '從學長姐推薦的店家裡，挑一間符合條件的。', '挑錯了小遠會告訴你哪裡不對，再挑一次就好。'],
    },
    render,
  );

  return () => root.classList.remove('eat-out');
}
