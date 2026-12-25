// 小遊戲共用小工具。每個小遊戲都可以 import 這裡的東西，讓畫面風格一致。
// 用法範例見 src/minigames/_template.js。

// 建一個 HTML 元素：el('button', { class: 'pixel-btn', onclick: fn }, '按我')
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

// 一般按鈕（至少 44px 高，手機好按）。ghost = 白底的次要按鈕
export function button(label, onclick, { ghost = false } = {}) {
  return el('button', { class: `pixel-btn mg-btn${ghost ? ' ghost' : ''}`, type: 'button', onclick }, label);
}

// 載入這個小遊戲自己的 CSS，只會載一次。
// 用法：loadCss(new URL('./dorm_lottery.css', import.meta.url))
export function loadCss(url) {
  const href = String(url);
  if (document.querySelector(`link[data-mg-css="${href}"]`)) return;
  document.head.append(el('link', { rel: 'stylesheet', href, 'data-mg-css': href }));
}

// 開場的「怎麼玩」畫面。按「開始」後清空 root，呼叫 onStart()
//   howToPlay(root, { title: '宿舍抽籤', sim: false, steps: ['…', '…'] }, () => { 開始遊戲 })
// sim: true 會在標題旁邊加「模擬練習」標籤（模擬學校系統的畫面一定要加）
export function howToPlay(root, { title, sim = false, steps = [], startLabel = '開始' }, onStart) {
  root.innerHTML = '';
  root.append(
    el('h2', { class: 'mg-center' }, title, sim ? el('span', { class: 'mg-sim-tag' }, '模擬練習') : null),
    el('div', { class: 'mg-howto' }, el('b', {}, '怎麼玩'), el('ol', {}, steps.map((s) => el('li', {}, s)))),
    el('div', { class: 'mg-center' }, button(startLabel, () => {
      root.innerHTML = '';
      onStart();
    })),
  );
}

// 結果畫面。success 決定顯示 🎉 或 😵；lines 是要列出來的說明（例如每門課為什麼沒選上）
// 有 onRetry 就多一顆「再玩一次」；按「回到校園」才會呼叫 onBack()（通常直接傳 done 進來）
export function showResult(root, { success, title, lines = [], onRetry, retryLabel = '再玩一次', onBack }) {
  root.innerHTML = '';
  root.append(
    el('div', { class: 'mg-result' },
      el('div', { class: 'big' }, success ? '🎉' : '😵'),
      el('h2', {}, title || (success ? '成功！' : '失敗了')),
      lines.length ? el('ul', {}, lines.map((l) => el('li', {}, l))) : null,
      el('div', { class: 'mg-row', style: { justifyContent: 'center' } },
        onRetry ? button(retryLabel, onRetry, { ghost: true }) : null,
        button('回到校園', onBack),
      ),
    ),
  );
}

// 短暫的提示（點錯按鈕時用）。在 root 上方跳出一行字，幾秒後消失
export function hint(root, text, ms = 2200) {
  const tip = el('div', {
    class: 'mg-hint',
    role: 'status',
    style: {
      position: 'sticky', top: '0', zIndex: '2', background: '#3b2a20', color: '#fffbea',
      padding: '6px 10px', borderRadius: '6px', margin: '0 0 8px', fontSize: '14px',
    },
  }, text);
  root.prepend(tip);
  setTimeout(() => tip.remove(), ms);
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
