// 政大美食地圖：任務清單裡的「美食地圖」按鈕打開（電腦也可以按 F）。
// 上面是示意地圖＋編號圖釘，下面是店家清單，可以照區域、類型篩選。
// 資料在 src/data/food.js；這個檔案只管畫面。

import { FOODS, AREAS } from '../data/food.js';
import { play } from './sound.js';

const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

let filter = { area: 'all', type: 'all' };
let picked = -1; // 目前選到第幾間（FOODS 的 index）

export function foodmapOpen() {
  const box = $('foodmap');
  return !!box && !box.hidden;
}

export function setupFoodmap() {
  const box = $('foodmap');
  if (!box) return;
  drawBackground();
  $('btn-food').onclick = () => {
    $('log').hidden = true; // 從任務清單打開，先把任務清單收起來
    toggleFoodmap(true);
  };
  $('fm-close').onclick = () => toggleFoodmap(false);
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    const busy = !$('minigame').hidden || !$('title').hidden; // 小遊戲或開始畫面時不理 F
    if ((e.key === 'f' || e.key === 'F') && !typing && !busy) toggleFoodmap();
    if (e.key === 'Escape') toggleFoodmap(false);
  });
}

export function toggleFoodmap(force) {
  const box = $('foodmap');
  const open = force !== undefined ? force : box.hidden;
  if (open === !box.hidden) return;
  box.hidden = !open;
  if (open) {
    play('talk');
    render();
  }
}

// ---------- 自動算圖釘位置 ----------
// 有寫 x, y 就用；沒寫就在那一區的框框裡排成格子
function pinPositions() {
  const pos = FOODS.map((f) => (Number.isFinite(f.x) && Number.isFinite(f.y) ? { x: f.x, y: f.y } : null));
  AREAS.forEach((a) => {
    const idx = FOODS.map((f, i) => i).filter((i) => FOODS[i].area === a.id && !pos[i]);
    if (!idx.length) return;
    const [bx, by, bw, bh] = a.box;
    const top = by + Math.min(7, bh * 0.35); // 留位置給區域名稱
    const h = by + bh - top;
    const cols = Math.max(1, Math.ceil(Math.sqrt((idx.length * bw) / Math.max(h, 1))));
    const rows = Math.ceil(idx.length / cols);
    idx.forEach((i, k) => {
      const c = k % cols;
      const r = Math.floor(k / cols);
      // 圖釘的尖端對準這個點，所以 y 放在格子下緣，圖釘才不會蓋到區域名稱
      pos[i] = { x: bx + (bw * (c + 0.5)) / cols, y: top + (h * (r + 1)) / rows - 1.5 };
    });
  });
  // 區域打錯字的店：放在地圖正中間，清單會標出來
  return pos.map((p) => p || { x: 50, y: 50 });
}

// ---------- 畫面 ----------
function render() {
  const areaOf = Object.fromEntries(AREAS.map((a) => [a.id, a]));
  const types = [...new Set(FOODS.map((f) => f.type).filter(Boolean))];
  const shown = (f) => (filter.area === 'all' || f.area === filter.area) && (filter.type === 'all' || f.type === filter.type);

  // 篩選按鈕
  const chip = (kind, val, label) =>
    `<button class="fm-chip${filter[kind] === val ? ' on' : ''}" data-kind="${kind}" data-val="${esc(val)}">${esc(label)}</button>`;
  $('fm-filters').innerHTML =
    `<div class="fm-row"><span class="fm-label">區域</span>${chip('area', 'all', '全部')}${AREAS.map((a) =>
      chip('area', a.id, a.name),
    ).join('')}</div>` +
    `<div class="fm-row"><span class="fm-label">類型</span>${chip('type', 'all', '全部')}${types
      .map((t) => chip('type', t, t))
      .join('')}</div>`;
  $('fm-filters')
    .querySelectorAll('.fm-chip')
    .forEach((b) => {
      b.onclick = () => {
        filter[b.dataset.kind] = b.dataset.val;
        picked = -1;
        render();
      };
    });

  // 地圖上的區域框框
  $('fm-areas').innerHTML = AREAS.map((a) => {
    const [x, y, w, h] = a.box;
    const dim = filter.area !== 'all' && filter.area !== a.id ? ' dim' : '';
    return `<div class="fm-area${dim}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--c:${a.color}"><span>${esc(
      a.name,
    )}</span></div>`;
  }).join('');

  // 圖釘
  const pos = pinPositions();
  $('fm-pins').innerHTML = FOODS.map((f, i) =>
    shown(f)
      ? `<button class="fm-pin${i === picked ? ' on' : ''}" data-i="${i}" style="left:${pos[i].x}%;top:${pos[i].y}%" aria-label="${esc(
          f.name,
        )}">${i + 1}</button>`
      : '',
  ).join('');
  $('fm-pins')
    .querySelectorAll('.fm-pin')
    .forEach((b) => (b.onclick = () => pick(Number(b.dataset.i), true)));

  // 店家清單
  const rows = FOODS.map((f, i) => {
    if (!shown(f)) return '';
    const a = areaOf[f.area];
    return `<li class="fm-item${i === picked ? ' on' : ''}" data-i="${i}">
      <span class="fm-num">${i + 1}</span>
      <div><b>${esc(f.name)}</b>
        <div class="fm-meta">${esc(a ? a.name : `⚠ 區域「${f.area}」不存在`)}｜${esc(f.type)}｜${esc(f.price)}</div>
        ${f.note ? `<div class="fm-note">${esc(f.note)}</div>` : ''}
      </div></li>`;
  }).join('');
  $('fm-list').innerHTML = rows || '<li class="fm-empty">這個條件沒有店家，換個篩選看看</li>';
  $('fm-list')
    .querySelectorAll('.fm-item')
    .forEach((li) => (li.onclick = () => pick(Number(li.dataset.i), false)));
  $('fm-count').textContent = `${FOODS.filter(shown).length} 間`;
}

// 點圖釘 → 清單捲到那一間；點清單 → 圖釘亮起來
function pick(i, fromPin) {
  picked = picked === i ? -1 : i;
  render();
  if (picked < 0) return;
  const sel = fromPin ? `.fm-item[data-i="${i}"]` : `.fm-pin[data-i="${i}"]`;
  const el = $('foodmap').querySelector(sel);
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

// ---------- 底圖（像素風示意圖，不照比例） ----------
// 跟遊戲地圖一樣：西邊景美溪、北邊指南路、中間山下校區、南邊醉夢溪、再往南是山上
function drawBackground() {
  const cv = $('fm-canvas');
  const W = 50;
  const H = 50; // 一格 = 2%
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  const fill = (color, x, y, w, h) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  fill('#6aa84f', 0, 0, W, H); // 草地
  for (let i = 0; i < 60; i += 1) fill('#5e9a45', (i * 37) % W, (i * 23) % H, 1, 1); // 草地雜點
  fill('#6fd0e8', 0, 0, 4, H); // 景美溪
  fill('#5c5f67', 4, 12, W - 4, 3); // 指南路
  for (let x = 5; x < W; x += 3) fill('#f4f4f4', x, 13, 1, 1); // 中間虛線
  fill('#d27058', 4, 11, W - 4, 1); // 北側人行道
  fill('#d27058', 4, 15, W - 4, 1); // 南側人行道
  fill('#e89a4a', 0, 12, 4, 3); // 道南橋
  fill('#d27058', 24, 16, 2, 9); // 正門進來
  fill('#d27058', 4, 24, W - 4, 2); // 四維道
  fill('#6fd0e8', 4, 34, W - 4, 2); // 醉夢溪
  fill('#e89a4a', 14, 34, 2, 2); // 渡賢橋
  fill('#e89a4a', 30, 34, 2, 2); // 濟賢橋
  fill('#9aa39a', 30, 36, 2, 3); // 好漢坡
  fill('#3d7a35', 4, 36, 10, 4); // 山腳樹林
  fill('#3d7a35', 36, 36, 14, 4);
}
