// 小遊戲入口。
//
// 每個小遊戲是一個獨立檔案 src/minigames/<id>.js，匯出 run(root, done)：
//   root：一個空的 <div>，小遊戲的 HTML 全部畫在裡面
//   done(result)：玩完、玩家按「回到校園」時呼叫一次
// 這裡會用動態 import 去找對應的檔案；找不到（還沒做）就顯示下面的佔位畫面。
// 新增小遊戲「不用改這個檔案」，只要新增 src/minigames/<id>.js。

const MINIGAMES = {
  student_id: { title: '查詢學號', plan: '簡化示意版的學號查詢畫面：輸入資料 → 顯示學號 → 抄下來。' },
  open_mail: { title: '開通信箱', plan: '簡化示意版 iNCCU：個人設定 → 進階設定 → 開通 G suite / Microsoft。' },
  dorm_lottery: { title: '宿舍抽籤', plan: '排宿舍志願（自九、莊一、莊九、自十……），再抽籤看結果。' },
  course_select: {
    title: '一階選課',
    plan: '照真實選課系統做：查課 → 追蹤清單 → 登記清單 → 排志願序 → 儲存並執行 → 跟 NPC 同學搶課。',
  },
  register: { title: '註冊繳費', plan: '簡化示意版：確認繳費單 → 選繳費方式 → 完成註冊。' },
  health_check: { title: '新生體檢', plan: '在體檢站之間走動，照順序完成身高體重、視力、抽血。' },
  wifi: { title: '設定校園 wifi', plan: '照真的 iNCCU 畫面：手機 Wi-Fi 位址 → 個人設定 → 無線網卡位址設定（nccu-wifi 免登入）→ 啟用 eduroam。' },
  magpie: { title: '躲藍鵲', plan: '藍鵲從天上俯衝，左右閃避，撐過 15 秒就能拿回學生證（失敗要去補辦）。' },
};

// 用 fetch 下載小遊戲原始碼，把相對路徑換成完整網址後，從 blob 網址載入。
// 只在一般 import 被擋掉時才用。
async function importViaFetch(file) {
  const url = new URL(file, import.meta.url).href;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const abs = (p) => new URL(p, url).href;
  const src = (await res.text())
    .replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])(\.{1,2}\/[^'"]+)\2/g, (m, pre, q, p) => `${pre}${q}${abs(p)}${q}`)
    .replace(/\bimport\.meta\.url\b/g, JSON.stringify(url));
  const blobUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
  try {
    return await import(blobUrl);
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

export class MinigameScene extends Phaser.Scene {
  constructor() {
    super('Minigame');
  }

  create({ id, quest }) {
    this.finished = false;
    this.cleanup = null;
    const box = document.getElementById('minigame');
    const placeholder = document.getElementById('mg-placeholder');
    const root = document.getElementById('mg-root');
    root.innerHTML = '';
    box.hidden = false;

    const leave = document.getElementById('mg-leave');
    leave.hidden = true;
    leave.onclick = () => this.done({ id, deferred: true });
    const file = `../minigames/${id}.js`;
    // 1. 一般載入
    // 2. 失敗就加時間戳記再載一次（避開瀏覽器留著的舊快取）
    // 3. 還是失敗就自己下載原始碼再載入（某些擴充功能會擋掉程式檔）
    import(file)
      .catch(() => import(`${file}?t=${Date.now()}`))
      .catch((err) => importViaFetch(file).catch(() => Promise.reject(err)))
      .then((mod) => {
        if (typeof mod.run !== 'function') throw new Error(`小遊戲 ${id} 沒有匯出 run()`);
        placeholder.hidden = true;
        root.hidden = false;
        box.classList.add('running');
        // run 可以回傳一個清理函式（例如移除鍵盤監聽、停掉計時器）
        const cleanup = mod.run(root, (result) => this.done({ id, success: true, ...result }), { quest });
        if (typeof cleanup === 'function') this.cleanup = cleanup;
        leave.hidden = false;
      })
      .catch(async (err) => {
        console.error(err);
        // 檔案不存在 = 還沒做，顯示佔位畫面；檔案在但載入或執行出錯，就把錯誤寫出來，方便回報
        let exists = false;
        try {
          exists = (await fetch(new URL(file, import.meta.url), { method: 'HEAD', cache: 'no-store' })).ok;
        } catch {
          exists = false;
        }
        this.showPlaceholder(id, exists ? String(err && err.message ? err.message : err) : null);
      });
  }

  showPlaceholder(id, error = null) {
    const game = MINIGAMES[id] || { title: id, plan: '' };
    const placeholder = document.getElementById('mg-placeholder');
    document.getElementById('mg-root').hidden = true;
    document.getElementById('minigame').classList.remove('running');
    placeholder.hidden = false;
    document.getElementById('mg-title').textContent = `🎮 ${game.title}`;
    document.getElementById('mg-plan').textContent = error
      ? `這個小遊戲已經做好了，但這次沒有載入成功。請按 Ctrl＋Shift＋R 重新整理再試一次；還是不行，請把這段錯誤截圖回報。（錯誤：${error}）`
      : game.plan;
    // 「小遊戲製作中」那行只在真的還沒做時顯示
    const wip = document.getElementById('mg-wip');
    if (wip) wip.hidden = Boolean(error);
    document.getElementById('mg-done').onclick = () => this.done({ id, deferred: true });
  }

  done(result) {
    if (this.finished) return; // 只算第一次
    this.finished = true;
    if (this.cleanup) {
      try {
        this.cleanup();
      } catch (err) {
        console.error(err);
      }
    }
    const box = document.getElementById('minigame');
    box.hidden = true;
    box.classList.remove('running');
    document.getElementById('mg-root').innerHTML = '';
    document.getElementById('mg-leave').hidden = true;
    this.scene.stop();
    this.scene.resume('World', result);
  }
}
