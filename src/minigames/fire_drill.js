import { button, el, hint, howToPlay, loadCss, showResult } from './_common.js';

const locations = ['宿舍走廊', '安全梯', '集合點'];
const steps = [
  {
    place: 0, prompt: '火警鈴響了！演練人員確認走廊無煙、可以通行。你怎麼移動？',
    options: ['壓低身體，沿疏散方向前進', '站在走廊拍攝演練'], correct: 0,
    feedback: '停下拍攝會擋住走道。請壓低身體，跟著疏散隊伍前進。',
  },
  {
    place: 0, prompt: '室友想回房間拿濕毛巾摀口鼻。你會怎麼提醒他？',
    options: ['等大家拿到濕毛巾再走', '別折返，沿安全路線撤離'], correct: 1,
    feedback: '濕毛巾擋不住一氧化碳。折返會耽誤逃生，請立即沿安全路線撤離。',
  },
  {
    place: 0, prompt: '走廊盡頭有電梯和安全梯。你選哪個？',
    options: ['按電梯下樓', '依指標前往安全梯'], correct: 1,
    feedback: '火災時電梯可能斷電或停在起火樓層，請依指標前往安全梯。',
  },
  {
    place: 1, prompt: '安全梯內無煙，往一樓出口的路線暢通。接著往哪裡走？',
    options: ['沿安全梯往下，到戶外', '往頂樓跑'], correct: 0,
    feedback: '目前下樓路線暢通，應往下、往外疏散。若遇濃煙，切勿穿越。',
  },
  {
    place: 2, prompt: '你已到戶外，演練人員正在集合點清點人數。接下來呢？',
    options: ['直接離開去買早餐', '到集合點報到'], correct: 1,
    feedback: '先向演練人員報到，讓他們確認你已安全撤離。',
  },
];

function routeMap(place) {
  return el('ol', { class: 'fd-route', 'aria-label': '演練路線示意' },
    locations.map((name, i) => el('li', { 'aria-current': i === place ? 'step' : null },
      el('span', { class: 'fd-icon', 'aria-hidden': 'true' }), name)));
}

export function run(root, done) {
  loadCss(new URL('./fire_drill.css', import.meta.url));
  let index = 0;
  let returned = false;

  function render() {
    const step = steps[index];
    if (!step) {
      showResult(root, {
        success: true, title: '報到完成，全員清點中',
        // TODO：記點數字待確認今年規定
        lines: ['若所有逃生路線都有濃煙，應退到相對安全的房間，關門並撥 119 告知位置。',
          '新住宿生依規定須參加消防演練，無故缺席可能被記點。'],
        onBack: () => {
          if (returned) return;
          returned = true;
          done({ success: true });
        },
      });
      return;
    }

    const question = el('h3', { tabindex: '-1' }, step.prompt);
    const options = step.options.map((label, i) => button(label, () => {
      if (i !== step.correct) {
        root.querySelector('.mg-hint')?.remove();
        hint(root, step.feedback, 5000);
        return;
      }
      index += 1;
      render();
    }, { ghost: true }));
    root.replaceChildren(el('section', { class: 'fd-scene' },
      el('h2', {}, '消防逃生演練', el('span', { class: 'mg-sim-tag' }, '模擬練習')),
      routeMap(step.place),
      el('p', {}, `第 ${index + 1} / ${steps.length} 步 · ${locations[step.place]}`),
      question, el('div', { class: 'fd-options' }, options)));
    question.focus();
  }

  howToPlay(root, { title: '消防逃生演練', sim: true, steps: [
    '你剛入住自強宿舍。火警鈴響後，跟著演練人員從走廊疏散到集合點。',
    '每一步選出安全的做法。選錯會得到提示，可以再選一次。',
  ] }, render);
}
