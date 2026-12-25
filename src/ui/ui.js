// 所有文字介面都用 HTML 做（中文字比較清楚，手機也好點）。
// Phaser 只負責畫地圖和角色。

import { COLLEGES, CHAPTERS } from '../data/quests.js';
import { ITEMS, ITEM_SHEET } from '../data/items.js';
import { state } from '../state.js';
import { play, soundOn, setSound } from './sound.js';

const $ = (id) => document.getElementById(id);

// ---------- 開始畫面 ----------
export function showTitle(onStart) {
  const box = $('title');
  const list = $('college-list');
  list.innerHTML = '';
  function start(college) {
    if (state.hasSave() && !window.confirm('開始新旅程會取代這台裝置的進度，確定重新開始？')) return;
    state.newGame(college, $('living-route').value === 'commute');
    box.hidden = true;
    onStart();
  }
  $('mis-start').onclick = () => start('commerce');
  COLLEGES.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'pixel-btn';
    b.textContent = c.name;
    b.onclick = () => start(c.id);
    list.appendChild(b);
  });

  const cont = $('continue-btn');
  cont.hidden = !state.hasSave();
  cont.onclick = () => {
    state.load();
    box.hidden = true;
    onStart();
  };
  box.hidden = false;
}

// ---------- 對話框 ----------
let dialogQueue = [];
let dialogDone = null;
let typing = null;

export function dialogOpen() {
  return !$('dialog').hidden;
}

export function say(lines, onDone) {
  dialogQueue = [...lines];
  dialogDone = onDone || null;
  buildingInfo(null); // 對話框跟建築介紹在同一個位置
  $('dialog').hidden = false;
  nextLine();
}

function nextLine() {
  const el = $('dialog-text');
  if (typing) {
    // 還在打字就直接顯示整句
    clearInterval(typing.timer);
    el.textContent = typing.full;
    typing = null;
    return;
  }
  if (dialogQueue.length === 0) {
    $('dialog').hidden = true;
    const cb = dialogDone;
    dialogDone = null;
    if (cb) cb();
    return;
  }
  const full = dialogQueue.shift();
  play('talk');
  let i = 0;
  el.textContent = '';
  typing = {
    full,
    timer: setInterval(() => {
      i += 1;
      el.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearInterval(typing.timer);
        typing = null;
      }
    }, 25),
  };
}

export function advanceDialog() {
  if (dialogOpen()) nextLine();
}

// ---------- 左上角任務提示 ----------
export function updateHud() {
  const q = state.nextObjective();
  $('hud-chapter').textContent = q ? (state.data.commuter && q.chapter === 2 ? '第2章 通勤探路' : CHAPTERS[q.chapter || state.currentMain().chapter].title) : '全部完成！';
  $('hud-quest').textContent = q ? `▶ ${q.title}` : '▶ 恭喜成為政大人';
  $('hud-hint').textContent = q ? q.hint : `通關碼：${state.clearCode()}`;
  $('hud-side').textContent = '';
  $('guide-go').hidden = !q;
}

// ---------- 任務清單 ----------
export function toggleLog(force) {
  const box = $('log');
  const open = force !== undefined ? force : box.hidden;
  if (!open) {
    box.hidden = true;
    return;
  }
  const quests = state.main();
  const rows = quests
    .map((q) => {
      const done = state.isDone(q.id);
      const cur = state.currentMain() && state.currentMain().id === q.id;
      return `<li class="${done ? 'done' : cur ? 'current' : 'locked'}">${done ? '✔' : cur ? '▶' : '・'} ${
        CHAPTERS[q.chapter].title.split(' ')[0]
      }｜${q.title}</li>`;
    })
    .join('');
  const sides = state
    .activeSides()
    .map((s) => `<li class="current">★ ${s.title}：${s.hint}</li>`)
    .join('');
  const badges = state.data.badges.length
    ? state.data.badges.map((b) => `<span class="badge">🏅 ${b}</span>`).join('')
    : '還沒有徽章';
  const items = state.data.items.length ? state.data.items.join('、') : '空空的';

  $('log-body').innerHTML = `
    <h2>我的任務</h2><p>${state.nextObjective()?.hint || '五章都已完成，可以繼續逛校園或翻閱手冊。'}</p><h3>入學路線</h3><ul>${rows}</ul>
    ${sides ? `<h3>支線</h3><ul>${sides}</ul>` : ''}
    <h3>徽章</h3><div>${badges}</div>
    <h3>背包</h3><div>${items}</div>`;
  box.hidden = false;
}

// ---------- 背包 ----------
const BAG_SLOTS = 8;

// 道具圖示（HTML，用 CSS 把 Items.png 的某一格放大成 size×size）
export function itemIcon(name, size = 48) {
  const info = ITEMS[name];
  const span = document.createElement('span');
  span.className = 'item-icon';
  span.style.width = span.style.height = `${size}px`;
  if (info) {
    span.style.backgroundImage = `url(${ITEM_SHEET.file})`;
    span.style.backgroundSize = `${ITEM_SHEET.count * size}px ${size}px`;
    span.style.backgroundPosition = `-${info.icon * size}px 0`;
  } else {
    span.textContent = '？'; // items.js 還沒加這個道具
    span.classList.add('unknown');
  }
  return span;
}

export function toggleBag(force) {
  const box = $('bag');
  const open = force !== undefined ? force : box.hidden;
  if (!open) {
    box.hidden = true;
    return;
  }
  const items = state.data.items;
  const grid = $('bag-grid');
  const desc = $('bag-desc');
  grid.innerHTML = '';
  const show = (name, slot) => {
    grid.querySelectorAll('.bag-slot').forEach((s) => s.classList.toggle('selected', s === slot));
    desc.innerHTML = '';
    const b = document.createElement('b');
    b.textContent = name;
    desc.append(b, document.createElement('br'), (ITEMS[name] && ITEMS[name].desc) || '');
  };
  for (let i = 0; i < Math.max(BAG_SLOTS, items.length); i++) {
    const name = items[i];
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'bag-slot';
    if (name) {
      slot.setAttribute('aria-label', name);
      slot.append(itemIcon(name));
      slot.onclick = () => show(name, slot);
    } else {
      slot.disabled = true;
      slot.setAttribute('aria-label', '空格');
    }
    grid.appendChild(slot);
  }
  if (items.length) show(items[0], grid.firstChild);
  else desc.textContent = '背包空空的，去解任務拿道具吧！';
  box.hidden = false;
}

// ---------- 徽章提示 ----------
// item：拿到道具時傳道具名稱，會在文字前面加圖示
// 建築介紹卡：傳 null 收起來
export function buildingInfo(name, text) {
  const box = $('bld-info');
  if (!box) return;
  if (!name) {
    box.hidden = true;
    return;
  }
  $('bld-info-name').textContent = name;
  $('bld-info-text').textContent = text;
  box.hidden = false;
}

export function toast(text, item) {
  const t = $('toast');
  t.textContent = text;
  if (item && ITEMS[item]) t.prepend(itemIcon(item, 32));
  t.hidden = false;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => (t.hidden = true), 2600);
}

// ---------- 手機按鈕 ----------
// input.dir：目前按著的方向；input.pressA：A 鍵被按了一下
export const input = { dir: null, pressA: false };

export function setupTouch() {
  document.querySelectorAll('[data-dir]').forEach((btn) => {
    const dir = btn.dataset.dir;
    const down = (e) => {
      e.preventDefault();
      input.dir = dir;
    };
    const up = (e) => {
      e.preventDefault();
      if (input.dir === dir) input.dir = null;
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  });
  $('btn-a').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    input.pressA = true;
  });
  $('btn-log').onclick = () => toggleLog();
  $('log-close').onclick = () => toggleLog(false);
  $('btn-bag').onclick = () => toggleBag();
  $('bag-close').onclick = () => toggleBag(false);
  // 電腦：按 B 開關背包（小遊戲裡打字時不算）
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'b' && e.key !== 'B') return;
    if (e.target instanceof HTMLElement && e.target.matches('input, textarea, select, [contenteditable]')) return;
    if (!$('minigame').hidden || $('top-btns').hidden) return;
    toggleBag();
  });
  // 音效開關（在任務清單裡）
  const soundBtn = $('sound-btn');
  const showSound = () => (soundBtn.textContent = soundOn() ? '🔊 音效：開' : '🔇 音效：關');
  soundBtn.onclick = () => {
    setSound(!soundOn());
    showSound();
  };
  showSound();
  // 按兩次才清除（有些環境不能用 confirm 視窗）
  const reset = $('btn-reset');
  reset.onclick = () => {
    if (reset.dataset.armed) {
      state.reset();
      location.reload();
      return;
    }
    reset.dataset.armed = '1';
    reset.textContent = '再按一次確認清除';
    setTimeout(() => {
      delete reset.dataset.armed;
      reset.textContent = '重新開始';
    }, 3000);
  };
  $('dialog').addEventListener('pointerdown', (e) => {
    e.preventDefault();
    advanceDialog();
  });
}
