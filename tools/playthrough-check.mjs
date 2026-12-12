// 整合測試（不用瀏覽器）：照遊戲規則從開始畫面一路「走」到通關，四個學院各跑一次。
//
// 檢查：
//   1. 每個主線／支線任務的目標（NPC 或建築的門）都在地圖上，而且走得到
//      （會走紅磚道、過橋、爬好漢坡、搭國際大樓電梯，跟真的玩一樣）
//   2. 每個任務要開的小遊戲都有檔案，而且有匯出 run()
//   3. 照 state.js 的規則完成任務：5 個徽章、通關碼、支線解鎖、沒體檢會被擋
//   4. 舊存檔：位置站不住會回起點、存檔 key 沒變
//
// 用法（在專案資料夾）：node tools/playthrough-check.mjs
// 只用 Node 內建功能，不用 npm install。這不是遊戲的一部分，遊戲本身不會載入它。

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// state.js 會用到 localStorage，這裡給它一個假的
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const root = new URL('../', import.meta.url);
const { buildMap, mapStart, walkable, SOLID, ELEVATORS, findTarget } = await import(new URL('src/data/maps.js', root));
const { COLLEGES, SIDE_QUESTS, mainQuests } = await import(new URL('src/data/quests.js', root));
const { state } = await import(new URL('src/state.js', root));

const MAPS = { down: buildMap('down'), up: buildMap('up') };
const VEC = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];
let errors = 0;
const fail = (msg) => {
  errors += 1;
  console.log(`  ✗ ${msg}`);
};

const blocked = (m, x, y) => !walkable(m, x, y);

// 從 (map,x,y) 走到「面向 target 的那一格」要幾步；走不到回傳 null
function route(from, target) {
  const key = (s) => `${s.map},${s.x},${s.y}`;
  const seen = new Set([key(from)]);
  let frontier = [{ ...from, steps: 0 }];
  while (frontier.length) {
    const next = [];
    for (const s of frontier) {
      const m = MAPS[s.map];
      for (const [dx, dy] of VEC) {
        const fx = s.x + dx;
        const fy = s.y + dy;
        const npc = m.npcs.find((n) => n.x === fx && n.y === fy);
        const thing = npc ? npc.id : m.doors[`${fx},${fy}`];
        if (thing === target) return { ...s };
        // 面向電梯門按 A → 換地圖
        if (thing && ELEVATORS[thing]) {
          const e = ELEVATORS[thing];
          const n = { map: e.map, x: e.x, y: e.y, steps: s.steps + 1 };
          if (!seen.has(key(n))) {
            seen.add(key(n));
            next.push(n);
          }
        }
        if (blocked(m, fx, fy)) continue;
        let n = { map: s.map, x: fx, y: fy, steps: s.steps + 1 };
        const w = m.warps.find((ww) => ww.x === fx && ww.y === fy);
        if (w) n = { map: w.to.map, x: w.to.x, y: w.to.y, steps: s.steps + 1 };
        if (!seen.has(key(n))) {
          seen.add(key(n));
          next.push(n);
        }
      }
    }
    frontier = next;
  }
  return null;
}

// ---------- 地圖本身 ----------
console.log('【地圖】');
for (const [k, m] of Object.entries(MAPS)) {
  const st = mapStart(k);
  if (!walkable(m, st.x, st.y)) fail(`${m.name} 的起點 (${st.x},${st.y}) 站不住`);
  for (const w of m.warps) {
    const to = MAPS[w.to.map];
    if (!walkable(to, w.to.x, w.to.y)) fail(`${m.name} 傳送點 (${w.x},${w.y}) 落地的位置站不住`);
  }
  for (const [id, e] of Object.entries(ELEVATORS)) {
    if (e.map === k && !walkable(m, e.x, e.y)) fail(`電梯 ${id} 出來的位置站不住`);
  }
  const roadTiles = m.grid.flat().filter((t) => t === 1).length;
  if (!roadTiles) fail(`${m.name} 沒有紅磚道`);
  for (const n of m.npcs) {
    if (SOLID.has(m.grid[n.y][n.x])) fail(`${m.name} 的 NPC ${n.name} 站在牆裡或水裡`);
  }
}
if (!errors) console.log('  ✓ 起點、傳送點、電梯出口都站得住，兩張地圖都有紅磚道');

// ---------- 小遊戲檔案 ----------
console.log('【小遊戲檔案】');
const games = new Set([...mainQuests('commerce'), ...SIDE_QUESTS].map((q) => q.minigame).filter(Boolean));
for (const id of games) {
  const file = fileURLToPath(new URL(`src/minigames/${id}.js`, root));
  if (!existsSync(file)) fail(`缺 src/minigames/${id}.js`);
  else if (!/export\s+(async\s+)?(function\s+run\s*\(|const\s+run\s*=)/.test(readFileSync(file, 'utf8'))) fail(`${id}.js 沒有匯出 run()`);
}
if (!errors) console.log(`  ✓ ${[...games].join('、')} 都有檔案和 run()`);

// ---------- 從頭玩到尾 ----------
function play(college) {
  store.clear();
  state.newGame(college.id);
  let pos = { map: 'down', ...mapStart('down') };
  let steps = 0;
  const log = [];

  const doQuest = (q) => {
    const t = findTarget(q.target);
    if (!t) return fail(`${college.name}：任務「${q.title}」的目標 ${q.target} 不在地圖上`);
    const r = route(pos, q.target);
    if (!r) return fail(`${college.name}：走不到「${q.title}」的目標 ${t.name}`);
    steps += r.steps;
    pos = { map: r.map, x: r.x, y: r.y };
    state.complete(q);
    log.push(q.title);
    return true;
  };

  // 沒體檢先去學院圖書館：應該被擋
  let triedLocked = false;
  for (let guard = 0; guard < 50; guard++) {
    const main = state.currentMain();
    if (!main) break;
    if (main.requireFlag && !state.data.flags[main.requireFlag]) {
      if (!triedLocked) {
        triedLocked = true;
        if (!main.lockedLines || !main.lockedLines.length) fail(`${college.name}：被擋的時候沒有提示對話`);
      }
      const sides = state.activeSides();
      if (!sides.length) return fail(`${college.name}：「${main.title}」需要 ${main.requireFlag}，但沒有支線可以拿到`);
      doQuest(sides[0]);
      continue;
    }
    if (!doQuest(main)) return;
  }
  // 剩下的支線也做完
  for (let guard = 0; guard < 10 && state.activeSides().length; guard++) {
    if (!doQuest(state.activeSides()[0])) return;
  }

  const d = state.data;
  if (state.currentMain()) fail(`${college.name}：主線沒有走完，卡在「${state.currentMain().title}」`);
  if (d.badges.length !== 5) fail(`${college.name}：徽章 ${d.badges.length} 個（應該 5 個）`);
  if (!triedLocked) fail(`${college.name}：沒有遇到「沒體檢被停權」的關卡`);
  const leftSides = SIDE_QUESTS.filter((q) => !d.done.includes(q.id));
  if (leftSides.length) fail(`${college.name}：支線沒解鎖或沒做完：${leftSides.map((q) => q.title).join('、')}`);
  if (!/^NCCU-\d{6}$/.test(state.clearCode())) fail(`${college.name}：通關碼格式不對`);
  console.log(
    `  ✓ ${college.name}：${log.length} 個任務、${d.badges.length} 個徽章、大約走 ${steps} 格，通關碼 ${state.clearCode()}`,
  );
}

console.log('【從頭玩到尾】');
const before = errors;
COLLEGES.forEach(play);
if (errors === before) console.log('  ✓ 四個學院都能通關');

// ---------- 舊存檔 ----------
console.log('【舊存檔】');
store.clear();
state.newGame('commerce');
if (!store.has('nccu-freshman-save-v1')) fail('存檔 key 不是 nccu-freshman-save-v1');
// 舊版地圖存的位置，在新地圖上變成房子裡 → WorldScene 會叫 walkable() 檢查，站不住就回起點
const admin = findTarget('admin');
if (walkable(MAPS.down, admin.x, admin.y)) fail('建築屋頂竟然站得住，舊存檔檢查會失效');
else console.log('  ✓ 存檔 key 沒變；站在房子裡的舊位置會被判定站不住、送回起點');

console.log(errors ? `\n有 ${errors} 個問題` : '\n全部通過 ✓');
process.exit(errors ? 1 : 0);
