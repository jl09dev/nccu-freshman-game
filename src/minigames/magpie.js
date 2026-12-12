import { el, button, howToPlay, showResult, loadCss } from './_common.js';

export function run(root, done) {
  loadCss(new URL('./magpie.css', import.meta.url));
  const width = 320, height = 240, size = 24;
  let disposed = false, returned = false, stopRound = () => {};
  const boy = new Image(), bird = new Image();
  boy.src = new URL('../../assets/characters/Boy.png', import.meta.url);
  bird.src = new URL('../../assets/animals/BlueMagpie.png', import.meta.url); // 第 3 格：往下俯衝

  function cleanup() {
    disposed = true;
    stopRound();
  }

  function start() {
    if (disposed) return;
    stopRound();
    root.replaceChildren();
    const status = el('p', { class: 'magpie-status', role: 'timer', 'aria-label': '遊戲狀態' });
    const canvas = el('canvas', { width, height, class: 'magpie-canvas', 'aria-label': '躲藍鵲遊戲區，玩家在下方左右閃避' });
    const ctx = canvas.getContext('2d');
    const controls = el('div', { class: 'magpie-controls' });
    const stage = el('div', { class: 'magpie-game' },
      el('h2', { class: 'mg-center' }, '躲藍鵲大作戰'), status, canvas,
      el('p', { class: 'magpie-help' }, '← → 或 A／D 移動，也可以按住下方按鈕。'), controls);
    root.append(stage);
    if (!ctx) {
      showResult(root, { success: false, title: '無法開啟遊戲畫面',
        lines: ['請換個支援畫布的瀏覽器再試一次。'],
        onRetry: start, onBack: () => back(false) });
      return;
    }
    ctx.imageSmoothingEnabled = false;
    let active = true, frame = 0, previous = null, elapsed = 0, spawn = 0.45;
    let x = (width - size) / 2, hearts = 3, invincible = 0;
    const y = height - size - 12, birds = [], keys = new Set(), pointers = new Map();
    const listeners = [];
    function listen(target, name, handler) {
      target.addEventListener(name, handler);
      listeners.push(() => target.removeEventListener(name, handler));
    }
    function release() { keys.clear(); pointers.clear(); }
    stopRound = () => {
      active = false;
      cancelAnimationFrame(frame);
      listeners.splice(0).forEach(remove => remove());
      release();
    };
    const directions = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 };
    listen(window, 'keydown', event => {
      if (!(event.code in directions) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select, [contenteditable]')) return;
      event.preventDefault();
      keys.add(event.code);
    });
    listen(window, 'keyup', event => {
      if (!(event.code in directions)) return;
      event.preventDefault();
      keys.delete(event.code);
    });
    listen(window, 'blur', release);
    listen(document, 'visibilitychange', () => { release(); previous = null; });
    for (const [label, direction] of [['◀ 向左', -1], ['向右 ▶', 1]]) {
      const control = button(label, () => {});
      controls.append(control);
      listen(control, 'pointerdown', event => {
        event.preventDefault();
        control.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, direction);
      });
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        listen(control, name, event => pointers.delete(event.pointerId));
      }
      listen(control, 'contextmenu', event => event.preventDefault());
    }

    function finish(success) {
      stopRound();
      showResult(root, { success, title: success ? '成功撐過 15 秒！' : '被藍鵲撞到三次了！',
        lines: [success ? '藍鵲撲空太多次，氣得把學生證丟下來了！' : '藍鵲叼著學生證飛走了……可以再試一次，或放棄去補辦。'],
        onRetry: success ? undefined : start,
        onBack: () => back(success) });
    }
    function sprite(image, sx, px, py, color) {
      if (image.complete && image.naturalWidth >= sx + 16 && image.naturalHeight >= 16) {
        ctx.drawImage(image, sx, 0, 16, 16, Math.round(px), Math.round(py), size, size);
      } else {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(px), Math.round(py), size, size);
      }
    }
    function draw() {
      ctx.fillStyle = '#d9eed5'; ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#b97b60'; ctx.fillRect(0, height - 44, width, 44);
      ctx.fillStyle = '#cce2c4';
      for (let i = 0; i < width; i += 32) ctx.fillRect(i, 0, 16, height - 44);
      for (const enemy of birds) sprite(bird, 32, enemy.x, enemy.y, '#3477cb');
      if (invincible <= 0 || Math.floor(invincible * 12) % 2 === 0) sprite(boy, 16, x, y, '#e7a24b');
      status.textContent = `剩餘 ${Math.ceil(Math.max(0, 15 - elapsed))} 秒　愛心 ${'♥'.repeat(hearts)}${'♡'.repeat(3 - hearts)}`;
    }
    function tick(now) {
      if (!active || disposed) return;
      // 切回分頁時不補算背景時間，避免突然撞上或直接過關。
      const dt = previous === null ? 0 : Math.min((now - previous) / 1000, 0.05);
      previous = now;
      elapsed += dt;
      invincible = Math.max(0, invincible - dt);
      const held = [...keys].map(key => directions[key]).concat([...pointers.values()]);
      const direction = Number(held.includes(1)) - Number(held.includes(-1));
      x = Math.max(0, Math.min(width - size, x + direction * 200 * dt));
      spawn -= dt;
      if (spawn <= 0) {
        birds.push({ x: Math.random() * (width - size), y: -size, speed: 95 + elapsed * 9 });
        spawn = Math.max(0.28, 0.85 - elapsed * 0.037);
      }
      for (let i = birds.length - 1; i >= 0; i--) {
        const enemy = birds[i];
        enemy.y += enemy.speed * dt;
        // 碰撞框略小於圖像，讓像素角色的邊緣留一點閃避空間。
        if (invincible <= 0 && x + 4 < enemy.x + size - 4 && x + size - 4 > enemy.x + 4 &&
          y + 4 < enemy.y + size - 4 && y + size - 4 > enemy.y + 4) {
          hearts--; invincible = 0.9; birds.splice(i, 1);
          if (hearts === 0) { finish(false); return; }
        } else if (enemy.y > height) birds.splice(i, 1);
      }
      if (elapsed >= 15) { finish(true); return; }
      draw();
      frame = requestAnimationFrame(tick);
    }
    draw();
    frame = requestAnimationFrame(tick);
  }
  function back(success) {
    if (disposed || returned) return;
    returned = true;
    cleanup();
    done({ success });
  }
  howToPlay(root, { title: '躲藍鵲大作戰', steps: [
    '在畫面下方左右移動，躲開從上方俯衝的藍鵲，牠們會越來越快！',
    '電腦按 ← → 或 A／D；手機按住下方的左右大按鈕持續移動。',
    '撐過 15 秒，藍鵲就會放棄、把學生證丟下來；被撞 3 次就輸。受傷後會短暫閃爍無敵，輸了可以再玩一次。',
  ] }, start);
  return cleanup;
}
