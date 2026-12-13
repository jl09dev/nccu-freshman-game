import { button, el, hint, howToPlay, loadCss, showResult } from './_common.js';

// TODO：待確認日期地點
const booths = [
  ['學術', '問號修理所', '把一個好奇的問題拆成小實驗，一起找出能說服彼此的答案。'],
  ['服務', '暖頁郵局', '把故事錄成有聲明信片，送給喜歡聽故事的長輩。'],
  ['康樂', '骰子茶水間', '擲出一顆骰子，和同桌的新朋友一起編完一場冒險。'],
  ['體育', '慢半拍飛盤隊', '從兩人短傳開始，在笑聲裡練習跑位和接盤。'],
  ['藝文', '巷口拾色室', '帶著速寫本散步，把沿途找到的顏色畫成一張小誌。'],
  ['系學會', '星圖系同學會', '一起籌辦迎新，把新同學的點子排進下次系上活動。'],
];
const limit = 3;

export function run(root, done) {
  loadCss(new URL('./club_fair.css', import.meta.url));
  const joined = new Set();
  let returned = false;

  function openFair() {
    const stalls = el('div', { class: 'cf-stalls', role: 'group', 'aria-label': '社團攤位' });
    const details = el('section', { class: 'cf-details', 'aria-label': '攤位介紹' },
      el('p', {}, '想先逛哪一攤？點攤位看看他們平常在做什麼。'));
    const count = el('p', { role: 'status' });
    function updateCount() {
      count.textContent = `已加入 ${joined.size} / ${limit}：${[...joined].join('、') || '尚未選擇'}`;
    }
    updateCount();

    for (const [category, name, intro] of booths) {
      const badge = el('small', {}, category);
      const stall = button(name, () => {
        stalls.querySelector('[aria-current]')?.removeAttribute('aria-current');
        stall.setAttribute('aria-current', 'true');
        const toggle = button('', () => {
          if (joined.has(name)) joined.delete(name);
          else if (joined.size < limit) joined.add(name);
          else {
            root.querySelector('.mg-hint')?.remove();
            hint(root, '已選滿三個社團。到已加入的攤位取消一個，就能換選。');
            return;
          }
          refresh();
          updateCount();
        });
        function refresh() {
          toggle.textContent = joined.has(name) ? '取消加入' : '加入社團';
          badge.textContent = joined.has(name) ? category + ' ✓' : category;
        }
        refresh();
        const heading = el('h3', { tabindex: '-1' }, name);
        details.replaceChildren(heading, el('p', {}, intro), toggle);
        heading.focus();
      }, { ghost: true });
      stall.prepend(badge);
      stalls.append(stall);
    }

    function finish() {
      const clubs = [...joined];
      showResult(root, {
        success: true, title: '逛完社團博覽會',
        lines: [clubs.length ? '你加入了：' + clubs.join('、') : '這次先逛逛，還沒有加入社團。'],
        onBack: () => {
          if (returned) return;
          returned = true;
          done({ success: true, clubs });
        },
      });
    }
    root.replaceChildren(el('section', { class: 'cf-fair' },
      el('h2', {}, '社團博覽會', el('span', { class: 'mg-sim-tag' }, '模擬練習')),
      stalls, details, count, button('逛完了', finish)));
  }

  howToPlay(root, { title: '社團博覽會', sim: true, steps: [
    '開學了！政大約有 380 個社團，可以先多逛再決定。這裡的六個攤位都是虛構的。',
    '點攤位看介紹，最多加入三個社團。想換選時，回到原攤位取消加入即可。',
  ] }, openFair);
}
