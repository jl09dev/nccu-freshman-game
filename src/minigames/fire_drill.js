// 小遊戲：宿舍消防演練（第2章）
// 1. 警報響了先做什麼（選擇題）
// 2. 在宿舍走廊逃生：濃煙會慢慢擴散，進煙裡要先「趴低」，不能搭電梯，走到安全梯
// 3. 到了安全梯：往上還是往下
// 4. 最後一題：逃不出去的時候怎麼辦
// 逃生步驟整理自政大新生入學逃生演練宣傳簡報。

import { el, button, howToPlay, showResult, loadCss, hint } from './_common.js';

// # 牆、. 地板、D 房門、F 火源房間、E 電梯、S 安全梯、P 起點（你的房間）
const LEVEL = [
  '###########',
  '#P.#.F#..##',
  '#.D#.D#.D##',
  '#.........S',
  '#####E#####',
];
const SMOKE_START = [[5, 2], [5, 3]];
const SMOKE_EVERY = 2; // 每走幾步，煙往外擴散一格
const HEARTS = 3;

const QUESTIONS = {
  alarm: {
    q: '嗶嗶嗶——火警警報響了！你在房間裡，第一件事要做什麼？',
    options: [
      { text: '用濕毛巾摀住口鼻，馬上離開房間', ok: true },
      { text: '先把筆電、錢包收進背包再走', why: '東西再買就有，逃生時間很寶貴，不要回頭拿東西。' },
      { text: '開門大喊，確認是不是真的失火', why: '保持冷靜、馬上照逃生路線離開，不要浪費時間確認。' },
    ],
  },
  stairs: {
    q: '你到了安全梯！要往哪裡跑？',
    options: [
      { text: '往下，跑到一樓地面', ok: true },
      { text: '往上，跑到頂樓等救援', why: '濃煙往上竄的速度比人跑得還快，要往地面逃生。' },
    ],
  },
  trapped: {
    q: '最後一題：如果走廊整片都是火，根本出不去，怎麼辦？',
    options: [
      { text: '把房門關緊、用東西塞住門縫，等人來救', ok: true },
      { text: '用衣服摀著頭，直接衝過火場', why: '出不去的時候，先把門關緊、塞住門縫擋煙，等待救援。' },
      { text: '躲進衣櫃裡', why: '不要躲起來，要把門關緊、塞住門縫擋煙，等人來救。' },
    ],
  },
};

export function run(root, done) {
  loadCss(new URL('./fire_drill.css', import.meta.url));
  let removeKeys = () => {};
  let disposed = false;
  let mistakes = 0;

  function ask(key, next) {
    const item = QUESTIONS[key];
    root.replaceChildren(
      el('h2', { class: 'mg-center' }, '🔥 消防演練'),
      el('p', { class: 'fd-question' }, item.q),
      el('div', { class: 'fd-answers' },
        item.options.map((o) =>
          button(o.text, () => {
            if (o.ok) return next();
            mistakes += 1;
            hint(root, `❌ ${o.why}`, 3500);
          }, { ghost: true }),
        ),
      ),
    );
  }

  function start() {
    mistakes = 0;
    ask('alarm', escape);
  }

  // 走廊逃生
  function escape() {
    const grid = LEVEL.map((row) => row.split(''));
    let px = 0;
    let py = 0;
    grid.forEach((row, y) => row.forEach((c, x) => {
      if (c === 'P') {
        px = x;
        py = y;
        row[x] = '.';
      }
    }));
    const smoke = new Set(SMOKE_START.map(([x, y]) => `${x},${y}`));
    let crouch = false;
    let hearts = HEARTS;
    let moves = 0;
    let over = false;

    root.replaceChildren();
    const status = el('p', { class: 'fd-status', role: 'status' });
    const board = el('div', { class: 'fd-board', style: { gridTemplateColumns: `repeat(${grid[0].length}, 1fr)` } });
    const crouchBtn = button('🧎 趴低（Z）', () => toggleCrouch());
    const pad = el('div', { class: 'fd-pad' },
      el('span'), button('▲', () => move(0, -1)), el('span'),
      button('◀', () => move(-1, 0)), crouchBtn, button('▶', () => move(1, 0)),
      el('span'), button('▼', () => move(0, 1)), el('span'),
    );
    root.append(
      el('h2', { class: 'mg-center' }, '🔥 逃到安全梯！'),
      status,
      board,
      el('p', { class: 'fd-help' }, '方向鍵／WASD 移動，Z 趴低。灰色的是濃煙：進煙裡要趴低，不然會嗆到。'),
      pad,
    );

    const walkable = (x, y) => grid[y] && grid[y][x] && !'#F'.includes(grid[y][x]);

    function spread() {
      const add = [];
      for (const k of smoke) {
        const [x, y] = k.split(',').map(Number);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          const c = grid[ny] && grid[ny][nx];
          if (c && '.D'.includes(c)) add.push(`${nx},${ny}`);
        }
      }
      add.forEach((k) => smoke.add(k));
    }

    function draw() {
      board.replaceChildren();
      grid.forEach((row, y) => row.forEach((c, x) => {
        const isSmoke = smoke.has(`${x},${y}`);
        const cls = { '#': 'wall', '.': 'floor', D: 'door', F: 'fire', E: 'elev', S: 'exit' }[c];
        const icon = { F: '🔥', E: '🛗', S: '🚪' }[c] || '';
        const cell = el('div', { class: `fd-cell ${cls}${isSmoke ? ' smoke' : ''}` }, icon);
        if (x === px && y === py) cell.append(el('span', { class: 'fd-me' }, crouch ? '🧎' : '🧍'));
        board.append(cell);
      }));
      status.textContent = `${'♥'.repeat(hearts)}${'♡'.repeat(HEARTS - hearts)}　${crouch ? '趴低中' : '站著'}　走了 ${moves} 步`;
      crouchBtn.classList.toggle('on', crouch);
    }

    function toggleCrouch() {
      if (over) return;
      crouch = !crouch;
      draw();
    }

    function move(dx, dy) {
      if (over) return;
      const nx = px + dx;
      const ny = py + dy;
      const c = grid[ny] && grid[ny][nx];
      if (c === 'E') {
        hearts -= 1;
        hint(root, '❌ 火災時不要搭電梯！可能會斷電，被困在裡面。', 3200);
        draw();
        if (hearts <= 0) lose('搭電梯被困住了。');
        return;
      }
      if (c === 'F') {
        hint(root, '🔥 那間房間在燒，不要靠近！', 2200);
        return;
      }
      if (!walkable(nx, ny)) return;
      px = nx;
      py = ny;
      moves += 1;
      if (moves % SMOKE_EVERY === 0) spread();
      if (c === 'S') {
        over = true;
        removeKeys();
        draw();
        setTimeout(() => !disposed && ask('stairs', () => ask('trapped', () => win(hearts))), 400);
        return;
      }
      if (smoke.has(`${px},${py}`) && !crouch) {
        hearts -= 1;
        hint(root, '😷 咳咳！站著吸到濃煙了。進煙裡要先趴低。', 2600);
        if (hearts <= 0) {
          draw();
          return lose('吸了太多濃煙。');
        }
      }
      draw();
    }

    const KEYS = {
      ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
      ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
    };
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (KEYS[e.code]) {
        e.preventDefault();
        move(...KEYS[e.code]);
      } else if (e.code === 'KeyZ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        e.preventDefault();
        toggleCrouch();
      }
    };
    window.addEventListener('keydown', onKey);
    removeKeys = () => window.removeEventListener('keydown', onKey);

    function lose(reason) {
      over = true;
      removeKeys();
      showResult(root, {
        success: false,
        title: '演練失敗',
        lines: [reason, '記住：進濃煙要趴低、用濕毛巾摀口鼻，不要搭電梯，走安全梯往下。'],
        onRetry: start,
        onBack: () => done({ success: false }),
      });
    }

    draw();
  }

  function win(hearts) {
    showResult(root, {
      success: true,
      title: '演練完成！',
      lines: [
        `剩下 ${hearts} 顆愛心，答錯 ${mistakes} 題。`,
        '火災逃生：保持冷靜、濕毛巾摀口鼻、低姿勢沿著牆走。',
        '不要搭電梯，走安全梯，往地面逃。',
        '出不去就關緊房門、塞住門縫，等待救援。',
        '新住宿生一定要參加消防演練，沒到會被記違規點數。',
      ],
      onRetry: start,
      onBack: () => done({ success: true }),
    });
  }

  howToPlay(root, {
    title: '宿舍消防演練',
    steps: [
      '警報響了！先回答怎麼應變。',
      '在宿舍走廊走到右邊的安全梯 🚪。灰色的濃煙會越來越多，進煙裡要先按「趴低」。',
      '電梯 🛗 不能搭！只有 3 顆愛心。',
      '到了安全梯，再回答兩題就完成演練。',
    ],
  }, start);

  return () => {
    disposed = true;
    removeKeys();
  };
}
