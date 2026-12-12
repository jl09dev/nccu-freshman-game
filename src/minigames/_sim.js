import { el, button, howToPlay, hint, showResult, loadCss } from './_common.js';

// 按鈕預設前往下一步；附有提示的選項會留在原畫面。
export function simulation({ title, instructions, steps, result }) {
  return function run(root, done) {
    loadCss(new URL('./_sim.css', import.meta.url));
    let index = 0;
    let previousChoice = '';
    let returned = false;

    function render() {
      const step = steps[index];
      if (!step) {
        showResult(root, {
          success: true,
          title: '練習完成',
          lines: [result],
          onBack: () => {
            if (returned) return;
            returned = true;
            done({ success: true });
          },
        });
        return;
      }

      const heading = el('h2', { tabindex: '-1' }, step.screen,
        el('span', { class: 'mg-sim-tag' }, '模擬練習'));
      const panel = el('section', { class: 'sim-screen' },
        el('p', { class: 'sim-progress' }, `${title} · ${index + 1} / ${steps.length}`),
        heading, el('p', {}, step.task));
      if (step.fields) {
        const fields = el('dl', { class: 'sim-fields' });
        for (const [label, value] of step.fields) {
          fields.append(el('dt', {}, label), el('dd', {}, value ?? previousChoice));
        }
        panel.append(fields);
      }
      const actions = el('div', { class: 'sim-actions' });
      for (const choice of step.choices) {
        const label = typeof choice === 'string' ? choice : choice.label;
        actions.append(button(label, () => {
          if (choice.hint) {
            root.querySelector('.mg-hint')?.remove();
            hint(root, choice.hint);
            return;
          }
          previousChoice = label;
          index += 1;
          render();
        }, { ghost: true }));
      }
      panel.append(actions);
      root.replaceChildren(panel);
      heading.focus();
    }

    howToPlay(root, { title, sim: true, steps: instructions }, render);
  };
}
