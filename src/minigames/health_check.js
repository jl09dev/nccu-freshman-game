import { el, button, howToPlay, showResult, hint, loadCss } from './_common.js';

// 新生體檢（模擬練習）：四站都做成「實際操作」的小互動。
// 畫面上的身高、體重、視力、血壓數字全是遊戲隨機產生的示意值，
// 不會請玩家輸入或記錄任何真實健康資料。
// TODO：待確認實際體檢順序
const STATIONS = ['身高體重', '視力', '血壓', '抽血'];

// 視力表：由上到下字越來越小（數值是一般 E 字視力表的常見刻度，僅示意）
const EYE_ROWS = [
  { value: '0.1', size: 52 },
  { value: '0.3', size: 38 },
  { value: '0.5', size: 29 },
  { value: '0.8', size: 22 },
  { value: '1.0', size: 17 },
  { value: '1.2', size: 13 },
];
// E 字開口方向 → 旋轉角度（E 本來開口朝右）
const DIRS = { 右: 0, 下: 90, 左: 180, 上: -90 };
const ARROWS = { 上: '↑', 下: '↓', 左: '←', 右: '→' };
const KEY_DIRS = { ArrowUp: '上', ArrowDown: '下', ArrowLeft: '左', ArrowRight: '右' };

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
const reducedMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export function run(root, done) {
  loadCss(new URL('./health_check.css', import.meta.url));
  root.classList.add('health-check');
  let completed = 0;
  let active = false;
  let stopped = false;
  let returned = false;
  let interaction;
  let keyHandler = null;
  const timers = new Set();
  const results = [];

  // 所有計時器集中管理，離開小遊戲或換站時一次清掉
  function every(fn, ms) {
    const id = setInterval(() => { if (stopped) { clearInterval(id); return; } fn(id); }, ms);
    timers.add(id);
    return id;
  }
  function stopTimer(id) { clearInterval(id); timers.delete(id); }
  function clearTimers() { for (const id of timers) clearInterval(id); timers.clear(); }
  function setKeys(handler) {
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = handler;
    if (handler) document.addEventListener('keydown', handler);
  }
  const alive = () => !stopped && active;

  function cleanup() {
    stopped = true;
    clearTimers();
    setKeys(null);
    root.classList.remove('health-check');
  }

  function render() {
    if (stopped) return;
    active = false;
    setKeys(null);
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
      el('p', {}, '依體檢單順序點選各站，再照護理師的指示操作。此為流程遊戲，實際順序待確認。'),
      el('div', { class: 'health-layout' }, map, sheet), interaction,
    );
  }

  function finishStation() {
    if (stopped || !active) return;
    active = false;
    clearTimers();
    setKeys(null);
    completed += 1;
    if (completed < STATIONS.length) {
      render();
      return;
    }
    showResult(root, {
      success: true,
      title: '體檢單集章完成！',
      lines: [
        ...STATIONS.map((name) => `✓ ${name}站已完成`),
        ...results,
        '以上數字都是遊戲隨機產生的示意值，不是你的健康資料。',
      ],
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
    [heightStation, eyeStation, bpStation, bloodStation][index]();
    interaction.scrollIntoView?.({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  // 每一步的版面：示意圖＋護理師說的話＋一排按鈕
  function stage(title, scene, say, ...actions) {
    interaction.replaceChildren(
      el('h3', {}, title),
      scene,
      el('p', { class: 'hc-nurse', role: 'status' }, el('b', {}, '護理師：'), say),
      el('div', { class: 'hc-actions' }, actions.flat()),
    );
  }

  // 數字慢慢跑到目標值（量身高體重用）
  function countTo(node, from, to, ms, digits, onEnd) {
    const steps = reducedMotion() ? 1 : Math.max(1, Math.round(ms / 50));
    let i = 0;
    every((id) => {
      i += 1;
      node.textContent = (from + (to - from) * Math.min(1, i / steps)).toFixed(digits);
      if (i >= steps) { stopTimer(id); onEnd?.(); }
    }, 50);
  }

  // ───── 第 1 站：身高體重機 ─────
  function heightStation() {
    const height = randInt(1550, 1800) / 10;
    const weight = randInt(450, 750) / 10;
    // 柱子刻度 0～200 cm，頭板依身高停在對應位置
    const headTop = (cm) => `${((200 - cm) / 200) * 100}%`;
    const bar = el('div', { class: 'hc-headbar', style: { top: '0%' } });
    const person = el('div', { class: 'hc-person', 'aria-hidden': 'true' },
      el('i', { class: 'hc-head' }), el('i', { class: 'hc-body' }), el('i', { class: 'hc-legs' }));
    const hText = el('b', {}, '---.-');
    const wText = el('b', {}, '--.-');
    const machine = el('div', { class: 'hc-scene hc-height', role: 'img', 'aria-label': '身高體重量測機示意圖' },
      el('div', { class: 'hc-ruler' },
        el('div', { class: 'hc-ticks' }, [200, 150, 100, 50, 0].map((cm) => el('span', {}, cm))),
        el('div', { class: 'hc-pole' }, bar, person),
      ),
      el('div', { class: 'hc-platform' }),
      el('div', { class: 'hc-shoes', 'aria-hidden': 'true' }),
      el('div', { class: 'hc-display' }, el('div', {}, '身高 ', hText, ' cm'), el('div', {}, '體重 ', wText, ' kg')),
    );
    person.style.height = `${(height / 200) * 100}%`;

    stage('身高體重站', machine, '請脫鞋，準備站上量測台。', button('站上去', stepOn));

    function stepOn() {
      if (!alive()) return;
      interaction.querySelector('.hc-actions').replaceChildren();
      const instruction = interaction.querySelector('.hc-nurse');
      instruction.textContent = '護理師：請站上台子，站直看前方。';
      machine.classList.add('on');
      // 先走上台子，再降頭板，最後才讀取秤上的數字。
      every((walkTimer) => {
        stopTimer(walkTimer);
        instruction.textContent = '護理師：頭板下降中，請保持不動。';
        bar.style.top = headTop(height);
        every((barTimer) => {
          stopTimer(barTimer);
          instruction.textContent = '護理師：量測中，請稍候。';
          readScale();
        }, reducedMotion() ? 1 : 1500);
      }, reducedMotion() ? 1 : 800);
    }
    function readScale() {
      countTo(wText, 0, weight, 1500, 1);
      countTo(hText, 200, height, 1500, 1, () => {
        if (!alive()) return;
        results.push(`身高體重：示意數值 ${height.toFixed(1)} cm、${weight.toFixed(1)} kg`);
        interaction.querySelector('.hc-nurse').textContent =
          `護理師：量好了！螢幕顯示 ${height.toFixed(1)} 公分、${weight.toFixed(1)} 公斤（遊戲隨機數字）。`;
        interaction.querySelector('.hc-actions').append(button('下來穿鞋，蓋章', finishStation));
      });
    }
  }

  // ───── 第 2 站：E 字視力表 ─────
  function eyeStation() {
    const eyes = [{ name: '右眼', cover: '左眼' }, { name: '左眼', cover: '右眼' }];
    const eyeResults = [];
    const decoys = EYE_ROWS.map(() => Array.from({ length: 4 }, () => pick(Object.keys(DIRS))));
    let eyeIndex = 0;
    let row = 0;
    let target = 0;

    const chart = el('div', { class: 'hc-chart', 'aria-hidden': 'true' });
    const face = el('div', { class: 'hc-face', 'aria-hidden': 'true' },
      el('i', { class: 'hc-eye-l' }), el('i', { class: 'hc-eye-r' }), el('i', { class: 'hc-paddle' }));
    const scene = el('div', { class: 'hc-scene hc-eyes' }, chart, face);

    function drawChart(showPointer) {
      chart.replaceChildren(...EYE_ROWS.map((r, ri) => el('div', { class: `hc-row${showPointer && ri === row ? ' now' : ''}` },
        el('small', {}, r.value),
        el('div', { class: 'hc-es' }, decoys[ri].map((d, di) => el('span', {
          class: showPointer && ri === row && di === target ? 'target' : null,
          style: { fontSize: `${r.size}px`, transform: `rotate(${DIRS[d]}deg)` },
        }, 'E'))))));
    }

    function newTarget() {
      decoys[row] = Array.from({ length: 4 }, () => pick(Object.keys(DIRS)));
      target = randInt(0, 3);
    }

    function startEye() {
      const eye = eyes[eyeIndex];
      face.className = 'hc-face';
      drawChart(false);
      stage(`視力站：${eye.name}`, scene, `先測${eye.name}。請拿遮眼板遮住${eye.cover}，不要用力壓眼睛。`,
        button(`遮住${eye.cover}`, () => {
          if (!alive()) return;
          face.classList.add(eye.cover === '左眼' ? 'cover-l' : 'cover-r');
          row = 0; newTarget(); ask();
        }),
        button(`遮住${eye.name}`, () => hint(interaction, `護理師：現在要測${eye.name}，所以要遮另一隻眼睛喔。`), { ghost: true }));
    }

    function ask() {
      const eye = eyes[eyeIndex];
      drawChart(true);
      stage(`視力站：${eye.name}（${EYE_ROWS[row].value} 那排）`, scene,
        '我指的這個 E（黃色框），開口朝哪邊？電腦也可以按方向鍵。',
        el('div', { class: 'hc-dirpad' }, Object.keys(ARROWS).map((d) => {
          const b = button(`${ARROWS[d]} ${d}`, () => answer(d));
          b.classList.add(`dir-${d}`);
          return b;
        })),
        button('看不清楚', () => answer(null), { ghost: true }));
      setKeys((event) => {
        const d = KEY_DIRS[event.key];
        if (!d || event.repeat || !alive()) return;
        event.preventDefault();
        answer(d);
      });
    }

    function answer(dir) {
      if (!alive()) return;
      if (dir === decoys[row][target]) {
        if (row + 1 < EYE_ROWS.length) { row += 1; newTarget(); ask(); return; }
        endEye(EYE_ROWS[row].value);
        return;
      }
      // 答錯或看不清楚：記最後一行答對的值（第一行就看不到記「0.1 以下」）
      endEye(row === 0 ? '0.1 以下' : EYE_ROWS[row - 1].value);
    }

    function endEye(value) {
      setKeys(null);
      const eye = eyes[eyeIndex];
      eyeResults.push(`${eye.name} ${value}`);
      eyeIndex += 1;
      drawChart(false);
      if (eyeIndex < eyes.length) {
        stage('視力站', scene, `${eye.name}看得到 ${value} 那一行（示意值）。換另一隻眼睛！`,
          button('換眼睛', () => { if (alive()) startEye(); }));
        return;
      }
      face.className = 'hc-face';
      results.push(`視力：示意結果 ${eyeResults.join('、')}`);
      stage('視力站', scene, `測完了：${eyeResults.join('、')}（遊戲結果，不是真的檢查）。`,
        button('放下遮眼板，蓋章', finishStation));
    }

    startEye();
  }

  // ───── 第 3 站：電子血壓計 ─────
  function bpStation() {
    const sys = randInt(105, 128);
    const dia = randInt(65, 82);
    const pulse = randInt(64, 88);
    const fill = el('div', { class: 'hc-gauge-fill' });
    const reading = el('b', {}, '0');
    const resultText = el('div', { class: 'hc-bp-result' }, '--- / --');
    const scene = el('div', { class: 'hc-scene hc-bp', role: 'img', 'aria-label': '電子血壓計示意圖' },
      el('div', { class: 'hc-machine' },
        el('div', { class: 'hc-gauge' }, fill),
        el('div', { class: 'hc-display' }, el('div', {}, '壓力 ', reading), resultText)),
      el('div', { class: 'hc-arm', 'aria-hidden': 'true' }, el('i', { class: 'hc-hand' }), el('i', { class: 'hc-cuff' })));
    let measuring = false;

    stage('血壓站', scene, '請坐好、背靠椅背，把右手臂伸進壓脈帶，手心朝上。',
      button('坐好，伸進壓脈帶', armIn),
      button('站著量就好', () => hint(interaction, '護理師：要坐好休息一下，量起來才準喔。'), { ghost: true }));

    function armIn() {
      if (!alive()) return;
      scene.classList.add('arm-in');
      stage('血壓站', scene, '量的時候不要說話、手不要動，壓脈帶會變緊一下。', button('按下開始', start));
    }
    function start() {
      if (!alive() || measuring) return;
      measuring = true;
      scene.classList.add('pumping');
      stage('血壓站', scene, '量測中，壓脈帶加壓……請保持不動。',
        button('偷偷動一下手', () => {
          if (!alive()) return;
          clearTimers();
          measuring = false;
          scene.classList.remove('pumping');
          fill.style.height = '0%';
          reading.textContent = '0';
          armIn();
          hint(interaction, '護理師：手一動就量不準了，我們重新量一次喔。');
        }, { ghost: true }));
      const peak = sys + 35;
      let p = 0;
      let rising = true;
      every((id) => {
        if (reducedMotion()) { p = 0; rising = false; }
        else if (rising) { p += 8; if (p >= peak) rising = false; }
        else p = Math.max(0, p - 3);
        fill.style.height = `${Math.min(100, (p / 200) * 100)}%`;
        reading.textContent = String(Math.round(p));
        if (rising || p > 0) return;
        stopTimer(id);
        measuring = false;
        scene.classList.remove('pumping');
        resultText.textContent = `${sys} / ${dia}　脈搏 ${pulse}`;
        results.push(`血壓：示意數值 ${sys}/${dia} mmHg`);
        stage('血壓站', scene, `量好了，螢幕顯示 ${sys}/${dia}（遊戲隨機數字）。可以把手拿出來了。`,
          button('拿出手臂，蓋章', finishStation));
      }, 40);
    }
  }

  // ───── 第 4 站：抽血 ─────
  function bloodStation() {
    const tubeFill = el('div', { class: 'hc-tube-fill' });
    const scene = el('div', { class: 'hc-scene hc-blood', role: 'img', 'aria-label': '抽血示意圖' },
      el('div', { class: 'hc-arm' },
        el('i', { class: 'hc-hand' }), el('i', { class: 'hc-band' }), el('i', { class: 'hc-swab' }), el('i', { class: 'hc-cotton' })),
      el('div', { class: 'hc-tube' }, el('small', {}, '新生'), el('div', { class: 'hc-tube-glass' }, tubeFill)));
    const ACTIONS = ['捲袖子、伸直手臂', '握拳', '深呼吸，準備好了', '放鬆拳頭'];
    const steps = [
      { say: '先核對資料：試管標籤上寫的是你嗎？（遊戲裡只寫「新生」）', act: '對，是我' },
      { say: '請捲起袖子，手臂伸直放在小枕頭上。', act: '捲袖子、伸直手臂', choose: true,
        after: () => scene.classList.add('sleeve') },
      { say: '我先綁止血帶，會有點緊。好了，請握拳。', act: '握拳', choose: true,
        before: () => scene.classList.add('band'), after: () => scene.classList.add('fist') },
      { say: '用酒精棉消毒一下，涼涼的。針進去會刺一下下，怕的話可以把頭轉開。', act: '深呼吸，準備好了', choose: true,
        before: () => scene.classList.add('swab'), draw: true },
      { say: '抽好了，請放鬆拳頭。', act: '放鬆拳頭', choose: true,
        after: () => scene.classList.remove('fist', 'band', 'drawing') },
      { say: '我把針拔掉囉。用棉花壓住 3 秒，不要揉。', hold: true,
        before: () => scene.classList.add('cotton') },
    ];
    let stepIndex = 0;

    function show() {
      const step = steps[stepIndex];
      step.before?.();
      if (step.hold) { holdCotton(step); return; }
      if (!step.choose) { stage('抽血站', scene, step.say, button(step.act, next)); return; }
      stage('抽血站', scene, step.say, shuffle(ACTIONS).map((label) => button(label, () => {
        if (!alive()) return;
        if (label !== step.act) {
          hint(interaction, '護理師：還不是這個喔，再聽一次我說的。');
          return;
        }
        if (step.draw) { drawBlood(); return; }
        step.after?.();
        next();
      })));
    }

    function next() {
      if (!alive()) return;
      stepIndex += 1;
      show();
    }

    function drawBlood() {
      stage('抽血站', scene, '抽血中……很快就好，手不要動。');
      scene.classList.add('drawing');
      let level = 0;
      every((id) => {
        level += reducedMotion() ? 100 : 5;
        tubeFill.style.height = `${Math.min(level, 100)}%`;
        if (level >= 100) { stopTimer(id); next(); }
      }, 80);
    }

    function holdCotton(step) {
      const bar = el('div', { class: 'hc-hold-bar', 'aria-hidden': 'true' }, el('i'));
      const holdBtn = button('長按：用棉花壓住 3 秒', null);
      holdBtn.classList.add('hc-hold');
      stage('抽血站', scene, step.say, holdBtn, bar);
      let held = 0;
      let tick = null;
      const begin = (event) => {
        event.preventDefault();
        if (!alive() || tick) return;
        tick = every((id) => {
          held += 100;
          bar.firstChild.style.width = `${Math.min(100, (held / 3000) * 100)}%`;
          if (held < 3000) return;
          stopTimer(id);
          tick = null;
          results.push('抽血：完成（流程示意）');
          stage('抽血站', scene, '很好，血止住了。貼上 OK 繃，今天這隻手不要提重物喔！',
            button('領取抽血站完成章', finishStation));
        }, 100);
      };
      const release = () => {
        if (!tick) return;
        stopTimer(tick);
        tick = null;
        if (alive()) {
          held = 0;
          bar.firstChild.style.width = '0%';
          hint(interaction, '護理師：要壓滿 3 秒喔，再壓一次。');
        }
      };
      holdBtn.addEventListener('pointerdown', begin);
      holdBtn.addEventListener('pointerup', release);
      holdBtn.addEventListener('pointerleave', release);
      holdBtn.addEventListener('pointercancel', release);
      holdBtn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) begin(e); });
      holdBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
      holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    show();
  }

  howToPlay(root, {
    title: '新生體檢', sim: true,
    steps: [
      '依序完成身高體重、視力、血壓、抽血四站，體檢單會逐站打勾。',
      '身高體重：脫鞋站上量測台、站直，看頭板降下來量身高。',
      '視力：每隻眼睛從最大的 E 開始，答對就看下一行，答錯或看不清楚就停，記下最後答對那一行的示意值。',
      '血壓：坐好把手臂伸進壓脈帶，量的時候不要動。抽血：照護理師說的做，最後用棉花壓住 3 秒。',
      '畫面上的數字都是遊戲隨機產生，不需要輸入任何真實資料。四站完成才能按「回到校園」。',
    ],
  }, render);
  return cleanup;
}
