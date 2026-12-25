// 整合測試（不用瀏覽器）：照遊戲規則從開始畫面一路「走」到通關，四個學院各跑一次。
//
// 檢查：
//   1. 每個主線／支線任務的目標（NPC 或建築的門）都在地圖上，而且走得到
//      （會走紅磚道、過橋、爬好漢坡、搭國際大樓電梯，跟真的玩一樣）
//   2. 每個任務要開的小遊戲都有檔案，而且有匯出 run()
//   3. 照 state.js 的規則完成任務：5 個徽章、通關碼、支線解鎖、沒體檢會被擋
//   4. 舊存檔：位置站不住會回起點、存檔 key 沒變、舊存檔補學生證
//   5. 藍鵲搶學生證：飛去停的地方走得到；小遊戲贏了拿回學生證、輸了要補辦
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
const { COLLEGES, SIDE_QUESTS, mainQuests, MAGPIE_STEAL } = await import(new URL('src/data/quests.js', root));
const { ITEMS } = await import(new URL('src/data/items.js', root));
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
function play(college, i, commuter = false) {
  const loseMagpie = i % 2 === 1; // 一半的學院輸掉藍鵲小遊戲（要補辦），一半贏（拿回來）
  store.clear();
  state.newGame(college.id, commuter);
  if (commuter && state.main().some(q => q.id === 'dorm_lottery')) fail('通勤路線仍要求申請住宿');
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
    if (q.id === 'magpie') {
      // 藍鵲先搶走學生證（WorldScene 的 magpieSteal 做的事）
      if (!state.hasItem('學生證')) fail(`${college.name}：藍鵲來搶的時候身上沒有學生證`);
      state.takeItem('學生證');
      state.data.flags.cardStolen = true;
    }
    const o = q.outcomes && q.outcomes[loseMagpie ? 'lose' : 'win'];
    state.complete(o ? { ...q, ...o } : q);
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
      const next = state.nextObjective();
      if (next.setFlag !== main.requireFlag) return fail('導航沒有指向解鎖主線的體檢站');
      doQuest(next);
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
  const wantBadges = 5 + SIDE_QUESTS.filter((q) => q.badge && d.done.includes(q.id)).length; // 5 章＋支線徽章
  if (d.badges.length !== wantBadges) fail(`${college.name}：徽章 ${d.badges.length} 個（應該 ${wantBadges} 個）`);
  if (!triedLocked) fail(`${college.name}：沒有遇到「沒體檢被停權」的關卡`);
  const leftSides = SIDE_QUESTS.filter((q) => !(commuter && q.id === 'dorm_life') && !d.done.includes(q.id) && (!q.needFlag || d.flags[q.needFlag]));
  if (leftSides.length) fail(`${college.name}：支線沒解鎖或沒做完：${leftSides.map((q) => q.title).join('、')}`);
  if (!/^NCCU-\d{6}$/.test(state.clearCode())) fail(`${college.name}：通關碼格式不對`);
  if (!d.items.includes('學生證')) fail(`${college.name}：通關時背包裡沒有學生證`);
  if (loseMagpie !== d.done.includes('replace_card')) fail(`${college.name}：藍鵲${loseMagpie ? '輸了卻沒有補辦' : '贏了卻還要補辦'}`);
  for (const it of d.items) if (!ITEMS[it]) fail(`${college.name}：道具「${it}」在 items.js 沒有圖示和說明`);
  console.log(
    `  ✓ ${college.name}：${log.length} 個任務、${d.badges.length} 個徽章、大約走 ${steps} 格，藍鵲${loseMagpie ? '輸了→補辦' : '贏了→拿回'}，通關碼 ${state.clearCode()}`,
  );
}

console.log('【從頭玩到尾】');
const before = errors;
COLLEGES.forEach((college, index) => play(college, index));
console.log('【資管通勤路線】');
play(COLLEGES[0], 0, true);
if (errors === before) console.log('  ✓ 四個學院都能通關');

// ---------- 舊存檔 ----------
console.log('【藍鵲搶學生證】');
{
  const b0 = errors;
  const m = MAPS[MAGPIE_STEAL.map];
  const home = m.npcs.find((n) => n.id === 'magpie');
  const p = MAGPIE_STEAL.perch;
  // 把藍鵲搬到飛去停的地方，跟 WorldScene 一樣
  const moved = { ...m, npcs: m.npcs.map((n) => (n.id === 'magpie' ? { ...n, ...p } : n)) };
  const homeless = { ...m, npcs: m.npcs.filter((n) => n.id !== 'magpie') };
  if (!home) fail('地圖上沒有藍鵲');
  else if (Math.abs(home.x - p.x) + Math.abs(home.y - p.y) <= MAGPIE_STEAL.radius) fail('藍鵲飛去停的地方離原本的位置太近，會一直被觸發');
  if (!walkable(homeless, p.x, p.y)) fail(`藍鵲飛去停的地方 (${p.x},${p.y}) 不是空地`);
  const saved = MAPS[MAGPIE_STEAL.map];
  MAPS[MAGPIE_STEAL.map] = moved;
  if (!route({ map: 'down', ...mapStart('down') }, 'magpie')) fail('走不到藍鵲飛去停的地方');
  MAPS[MAGPIE_STEAL.map] = saved;
  if (errors === b0) console.log(`  ✓ 藍鵲飛到 (${p.x},${p.y})，是空地、走得到`);
}

console.log('【舊存檔】');
store.clear();
state.newGame('commerce');
if (!store.has('nccu-freshman-save-v1')) fail('存檔 key 不是 nccu-freshman-save-v1');
// 舊版地圖存的位置，在新地圖上變成房子裡 → WorldScene 會叫 walkable() 檢查，站不住就回起點
const admin = findTarget('admin');
// 建築圖的透明邊（例如左上角）可以走，所以檢查建築正中間那一格
if (walkable(MAPS.down, admin.x + Math.floor(admin.w / 2), admin.y + 1)) fail('建築屋頂竟然站得住，舊存檔檢查會失效');
else console.log('  ✓ 存檔 key 沒變；站在房子裡的舊位置會被判定站不住、送回起點');
// 舊存檔：以前學生證不是道具，查過學號的要補進背包；已經被叼走（lostCard）的不補
const oldSave = (done, flags) => {
  store.set('nccu-freshman-save-v1', JSON.stringify({ college: 'commerce', map: 'down', x: null, y: null, dir: 'up', questIndex: 3, done, flags, items: ['新生包'], badges: [] }));
  state.load();
  return state.data.items.includes('學生證');
};
if (!oldSave(['meet_senior', 'get_id', 'open_mail'], { hasStudentId: true })) fail('舊存檔查過學號，背包卻沒補學生證');
else if (oldSave(['meet_senior', 'get_id', 'open_mail', 'go_up', 'magpie'], { hasStudentId: true, lostCard: true })) fail('舊存檔學生證已經被叼走，不應該補');
else if (!state.activeSides().some((q) => q.id === 'replace_card')) fail('舊存檔被叼走後應該能補辦');
else console.log('  ✓ 舊存檔：查過學號的補上學生證；以前被叼走的不補、可以去補辦');
// 舊存檔：主線中間插了新任務（開場搭公車），questIndex 要重算，補做完要跳過做過的
{
  const b0 = errors;
  const oldDone = ['meet_senior', 'get_id', 'open_mail', 'dorm_lottery', 'go_up', 'buy_dehumid', 'course_select'];
  store.set('nccu-freshman-save-v1', JSON.stringify({ college: 'commerce', map: 'down', x: null, y: null, dir: 'up', questIndex: 7, done: oldDone, flags: { hasStudentId: true }, items: ['新生包', '學生證'], badges: ['報到達人', '山上居民', '選課生存者'] }));
  state.load();
  const firstNew = state.currentMain();
  if (!firstNew || firstNew.id !== 'bus_ride') fail(`舊存檔應該先補做搭公車，結果是 ${firstNew && firstNew.id}`);
  else {
    state.complete(firstNew);
    const second = state.currentMain();
    if (!second || second.id !== 'fire_drill') fail(`補做搭公車後應該跳到消防演練，結果是 ${second && second.id}`);
    else {
      state.complete(second);
      const third = state.currentMain();
      if (!third || third.id !== 'register_pay') fail(`補做消防演練後應該接註冊繳費，結果是 ${third && third.id}`);
    }
  }
  if (errors === b0) console.log('  ✓ 舊存檔：新插進來的任務會補做，做完跳回原本的進度');
}

console.log('【建築圖和介紹】');
{
  const { BUILDING_INFO } = await import(new URL('src/data/building_info.js', root));
  const { FOOTPRINTS } = await import(new URL('src/data/building_footprints.js', root));
  const b0 = errors;
  for (const [key, m] of Object.entries(MAPS)) {
    for (const b of m.buildings) {
      if (!BUILDING_INFO[b.id] || !BUILDING_INFO[b.id].text) fail(`${b.name}（${b.id}）沒有介紹`);
      const fp = FOOTPRINTS[b.id];
      if (fp && (fp.length !== b.h || fp.some((r) => r.length !== b.w))) fail(`${b.name} 的建築圖格數跟地圖不一樣，要重跑 tools/building-footprints.py`);
      if (!SOLID.has(m.grid[b.y + b.h - 1][b.x + Math.floor(b.w / 2)])) fail(`${b.name} 的門站得上去`);
    }
  }
  if (errors === b0) console.log('  ✓ 每棟建築都有介紹；建築圖的透明邊可以走，門還是擋著');
}

console.log(errors ? `\n有 ${errors} 個問題` : '\n全部通過 ✓');
process.exit(errors ? 1 : 0);
