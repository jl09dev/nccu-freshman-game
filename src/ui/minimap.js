// 小地圖：右上角顯示整張地圖、你在哪裡、建築名稱和任務目標。
// 點小地圖可以放大看；右上角「地圖」按鈕可以收起來。電腦也可以按 M 放大／縮小。
// 用 HTML canvas 畫（跟其他文字介面一樣不放在 Phaser 裡）。

import { T, ELEVATORS, findTarget, mapName } from '../data/maps.js';
import { state } from '../state.js';

const $ = (id) => document.getElementById(id);
const PREF_KEY = 'nccu-freshman-minimap'; // 只記小地圖開關，跟存檔分開
const PX = 12; // canvas 上一格畫幾個像素（再用 CSS 縮放）

const TILE_COLOR = {
  [T.GRASS]: '#6aa84f',
  [T.ROAD]: '#d27058',
  [T.ASPHALT]: '#5c5f67',
  [T.ASPHALT_LINE]: '#5c5f67',
  [T.WATER]: '#6fd0e8',
  [T.BRIDGE]: '#e89a4a',
  [T.TREE]: '#3d7a35',
  [T.STAIRS]: '#9aa39a',
  [T.FLOWER]: '#6aa84f',
};
const LOOK_COLOR = { red: '#d9534f', orange: '#e8834a', beige: '#cdb27a' };

let map = null;
let player = { x: 0, y: 0 };
let blinkOn = true;

export function setupMinimap() {
  const box = $('minimap');
  const btn = $('btn-map');
  const show = (on) => {
    box.hidden = !on;
    btn.classList.toggle('ghost', !on);
    localStorage.setItem(PREF_KEY, on ? 'on' : 'off');
    if (on) draw();
  };
  const toggleBig = () => {
    if (box.hidden) show(true);
    box.classList.toggle('big');
    draw();
  };
  show(localStorage.getItem(PREF_KEY) !== 'off');
  btn.onclick = () => {
    box.classList.remove('big');
    show(box.hidden);
  };
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    toggleBig();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target?.matches?.('input, select, textarea') || !$('minigame').hidden || !$('log').hidden || !$('bag').hidden || !$('dialog').hidden) return;
    if (e.key === 'm' || e.key === 'M') toggleBig();
    if (e.key === 'Escape') box.classList.remove('big'), draw();
  });
  window.addEventListener('resize', () => draw());
  // 目標框框一閃一閃
  setInterval(() => {
    blinkOn = !blinkOn;
    if (map && !box.hidden) draw();
  }, 500);
}

export function setMap(m) {
  map = m;
  draw();
}

export function setPlayer(x, y) {
  player = { x, y };
  draw();
}

// 主線目標（金色）和支線目標（青色）
function targets() {
  const out = [];
  const main = state.data && state.nextObjective();
  if (main) out.push({ ...findTarget(main.target), main: true });
  if (state.data) {
    state.activeSides().forEach((q) => {
      if (q.id === main?.id) return;
      const t = findTarget(q.target);
      if (t) out.push({ ...t, main: false });
    });
  }
  return out.filter((t) => t.map);
}

export function draw() {
  const box = $('minimap');
  if (!map || !box || box.hidden) return;
  const big = box.classList.contains('big');
  const cv = $('mm-canvas');
  const W = map.w * PX;
  const H = map.h * PX;
  if (cv.width !== W || cv.height !== H) {
    cv.width = W;
    cv.height = H;
  }
  const ctx = cv.getContext('2d');
  // 畫面上 1 個 CSS 像素 = canvas 上幾個像素，用來讓字在大小地圖都看得清楚
  const shown = cv.getBoundingClientRect().width || W;
  const k = W / shown;

  // 1. 地形
  map.grid.forEach((row, y) =>
    row.forEach((t, x) => {
      ctx.fillStyle = TILE_COLOR[t] || '#6aa84f';
      ctx.fillRect(x * PX, y * PX, PX, PX);
    }),
  );

  // 2. 建築：屋頂顏色跟遊戲裡一樣，門畫深色
  map.buildings.forEach((b) => {
    ctx.fillStyle = LOOK_COLOR[b.look] || LOOK_COLOR.red;
    ctx.fillRect(b.x * PX, b.y * PX, b.w * PX, b.h * PX);
    ctx.strokeStyle = '#3b2a20';
    ctx.lineWidth = 1.5 * k;
    ctx.strokeRect(b.x * PX, b.y * PX, b.w * PX, b.h * PX);
    ctx.fillStyle = '#3b2a20';
    ctx.fillRect((b.x + Math.floor(b.w / 2)) * PX + PX * 0.2, (b.y + b.h - 1) * PX + PX * 0.3, PX * 0.6, PX * 0.7);
  });

  // 3. 任務目標
  const list = targets();
  const here = list.filter((t) => t.map === map.key);
  here.forEach((t) => {
    if (!blinkOn && t.main) return;
    ctx.strokeStyle = t.main ? '#ffd23f' : '#5ee0c8';
    ctx.lineWidth = 3 * k;
    const pad = 2 * k;
    ctx.strokeRect(t.x * PX - pad, t.y * PX - pad, t.w * PX + pad * 2, t.h * PX + pad * 2);
  });

  // 主線目標在另一張地圖：把好漢坡和國際大樓電梯框起來，告訴你往哪走
  const mainT = list.find((t) => t.main);
  if (mainT && mainT.map !== map.key && blinkOn) {
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 3 * k;
    const ways = [...(map.stairs || []), ...map.buildings.filter((b) => ELEVATORS[b.id])];
    ways.forEach((w) => ctx.strokeRect(w.x * PX, w.y * PX, w.w * PX, w.h * PX));
  }

  // 4. 建築名稱
  const fontPx = (big ? 14 : 10) * k;
  ctx.font = `bold ${fontPx}px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  map.buildings.forEach((b) => {
    if (!big && shown < 160) return;
    const text = big && shown >= 480 ? b.name : b.short || b.name;
    const cx = (b.x + b.w / 2) * PX;
    const cy = (b.y + (b.h - 1) / 2) * PX;
    ctx.lineWidth = 3 * k;
    ctx.strokeStyle = '#000000aa';
    ctx.strokeText(text, cx, cy);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, cx, cy);
  });

  // 好漢坡（山上山下的通道）
  ctx.font = `bold ${fontPx * 0.85}px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
  (map.stairs || []).forEach((st) => {
    if (!big && shown < 160) return;
    const half = ctx.measureText('好漢坡').width / 2 + 2 * k;
    const cx = Math.min(Math.max((st.x + st.w / 2) * PX, half), W - half); // 不要超出邊界
    // 下面有空間就寫在下面，不然寫在上面
    const cy = (st.y + st.h < map.h - 1 ? st.y + st.h + 0.6 : st.y - 0.6) * PX;
    ctx.lineWidth = 3 * k;
    ctx.strokeStyle = '#000000aa';
    ctx.strokeText('好漢坡', cx, cy);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('好漢坡', cx, cy);
  });

  // 地名（溪、路、橋），放大時才寫，免得小地圖太擠
  if (big) {
    ctx.font = `${fontPx * 0.8}px "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif`;
    (map.labels || []).forEach((l) => {
      const cx = (l.x + 0.5) * PX;
      const cy = (l.y + 0.5) * PX;
      ctx.lineWidth = 3 * k;
      ctx.strokeStyle = '#000000aa';
      ctx.strokeText(l.text, cx, cy);
      ctx.fillStyle = '#d8f3ff';
      ctx.fillText(l.text, cx, cy);
    });
  }

  // 5. NPC（小黃點，放大時寫名字）
  map.npcs.forEach((n) => {
    const cx = (n.x + 0.5) * PX;
    const cy = (n.y + 0.5) * PX;
    ctx.fillStyle = '#f4d35e';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(PX * 0.35, 2.5 * k), 0, Math.PI * 2);
    ctx.fill();
    if (big) {
      ctx.lineWidth = 3 * k;
      ctx.strokeStyle = '#000000aa';
      ctx.strokeText(n.name, cx, cy - PX);
      ctx.fillStyle = '#fff3b0';
      ctx.fillText(n.name, cx, cy - PX);
    }
  });

  // 6. 你（藍點白框，放大一點才看得到）
  const r = Math.max(PX * 0.6, (big ? 7 : 5) * k);
  ctx.fillStyle = '#2f5d9e';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2 * k;
  ctx.beginPath();
  ctx.arc((player.x + 0.5) * PX, (player.y + 0.5) * PX, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 7. 下面的說明文字
  const main = mainT;
  let note = '';
  if (main && main.map === map.key) note = `目標：${main.name}（金色框）`;
  else if (main) note = `目標在${mapName(main.map)}：${main.map === 'up' ? '過濟賢橋走好漢坡，或搭國際大樓電梯' : '走上面的好漢坡下山，或搭國際大樓電梯'}`;
  $('mm-note').textContent = `${map.name}｜${note}${big ? '　（點一下縮小）' : ''}`;
}
