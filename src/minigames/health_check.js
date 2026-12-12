import { el, button, howToPlay, showResult, hint, loadCss } from './_common.js';

// TODO：待確認實際體檢順序
const STATIONS = ['身高體重', '視力', '血壓', '抽血'];
const EYE_QUESTIONS = [
  { direction: '右', rotation: 0 },
  { direction: '上', rotation: -90 },
  { direction: '左', rotation: 180 },
];

export function run(root, done) {
  loadCss(new URL('./health_check.css', import.meta.url));
  root.classList.add('health-check');
  let completed = 0;
  let active = false;
  let stopped = false;
  let returned = false;
  let timer;
  let interaction;

  function cleanup() {
    stopped = true;
    clearTimeout(timer);
    root.classList.remove('health-check');
  }

  function render() {
    if (stopped) return;
    active = false;
    const map = el('section', { class: 'health-map', 'aria-label': '體檢站平面圖' });
    STATIONS.forEach((name, index) => {
      const station = button(`${index + 1} ${name}${index < completed ? ' ✓ 已完成' : ''}`, () => enter(index));
      station.classList.add('health-station');
      if (index === completed) station.setAttribute('aria-current', 'step');
      map.append(station);
    });
    const sheet = el('aside', { class: 'health-sheet', 'aria-label': '體檢單' },
      el('h3', {}, '體檢單'),
      el('ol', {}, STATIONS.map((name, index) => el('li', {},
        `${index < completed ? '✓ 已完成' : index === completed ? '→ 下一站' : '□ 未完成'}：${name}`))),
      el('p', { role: 'status' }, `已完成 ${completed} / 4 站`));
    interaction = el('section', { class: 'health-interaction', 'aria-label': '目前檢查', 'aria-live': 'polite' },
      el('p', {}, `護理師：請先去${STATIONS[completed]}站。`));
    root.replaceChildren(
      el('h2', {}, '新生體檢', el('span', { class: 'mg-sim-tag' }, '模擬練習')),
      el('p', {}, '依體檢單順序點選各站。此為流程遊戲，實際順序待確認。'),
      el('div', { class: 'health-layout' }, map, sheet), interaction,
    );
  }

  function finishStation() {
    if (stopped || !active) return;
    active = false;
    completed += 1;
    if (completed < STATIONS.length) {
      render();
      return;
    }
    showResult(root, {
      success: true,
      title: '體檢單集章完成！',
      lines: STATIONS.map((name) => `✓ ${name}站已完成`),
      onBack: () => {
        if (stopped || returned || completed !== STATIONS.length) return;
        returned = true;
        cleanup();
        done({ success: true });
      },
    });
  }

  function enter(index) {
    if (stopped) return;
    if (index !== completed) {
      root.querySelectorAll('.mg-hint').forEach((node) => node.remove());
      hint(root, `護理師：同學，還沒輪到這站喔，先去${STATIONS[completed]}`);
      return;
    }
    if (active) return;
    active = true;
    interaction.replaceChildren(el('h3', {}, `${STATIONS[index]}站`));
    if (index === 0) {
      interaction.append(el('p', {}, '這是操作示意，不需輸入真實身高或體重。'),
        button('站上量測台', () => {
          if (stopped || !active) return;
          interaction.replaceChildren(el('p', {}, '身高體重量測完成，請確認體檢單。'),
            button('確認身高體重', finishStation));
        }));
    } else if (index === 1) {
      eyeQuestion(0);
    } else if (index === 2) {
      const measure = button('開始量血壓', () => {
        if (stopped || !active || measure.disabled) return;
        measure.disabled = true;
        const status = el('p', { role: 'status' }, '量測中，請稍候 2 秒……');
        interaction.append(status);
        timer = setTimeout(() => {
          if (stopped) return;
          interaction.replaceChildren(el('p', {}, '量測示意完成，未蒐集或判讀真實血壓。'),
            button('確認血壓站完成', finishStation));
        }, 2000);
      });
      interaction.append(el('p', {}, '按下按鈕，等待量測示意完成。'), measure);
    } else {
      interaction.append(el('p', {}, '護理師：這是抽血站的流程示意。準備好後按下按鈕。'),
        button('準備好了', () => {
          if (stopped || !active) return;
          interaction.replaceChildren(el('p', {}, '抽血流程示意完成，請領取最後一個章。'),
            button('領取抽血站完成章', finishStation));
        }));
    }
  }

  function eyeQuestion(questionIndex) {
    const question = EYE_QUESTIONS[questionIndex];
    interaction.replaceChildren(
      el('h3', {}, `視力站：第 ${questionIndex + 1} / 3 題`),
      el('p', {}, '請選出 E 字開口的方向。答錯可以再試，不會扣分。'),
      el('div', { class: 'health-eye', 'aria-label': `E 字開口朝${question.direction}` },
        el('span', { style: { transform: `rotate(${question.rotation}deg)` }, 'aria-hidden': 'true' }, 'E')),
      el('div', { class: 'health-directions' }, ['上', '下', '左', '右'].map((direction) =>
        button(direction, () => {
          if (stopped || !active) return;
          if (direction !== question.direction) {
            hint(interaction, '護理師：再看看 E 字的開口，選錯也沒關係，再試一次。');
            return;
          }
          if (questionIndex + 1 < EYE_QUESTIONS.length) eyeQuestion(questionIndex + 1);
          else finishStation();
        }))),
    );
  }

  howToPlay(root, {
    title: '新生體檢', sim: true,
    steps: [
      '依序完成身高體重、視力、血壓、抽血四站，體檢單會逐站打勾。',
      '點選平面圖上的站點，再完成下方的小互動；血壓站需要等待 2 秒。',
      '走錯站會有護理師提醒；視力答錯可以重試，不扣分。',
      '四站全部完成後，才能按「回到校園」。此為流程示意，不是實際健康檢查。',
    ],
  }, render);
  return cleanup;
}
