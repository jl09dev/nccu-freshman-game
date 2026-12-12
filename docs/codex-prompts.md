# 給 Codex 的指令

**開始之前**：PR「小遊戲共用入口」（issue #1）要先合併進 main，Codex 才拿得到共用工具和測試頁。

下面四段**一段開一個 Codex 視窗**，整段複製貼上。四個可以同時做，改的是不同檔案，不會衝突。
做完 Codex 會開 PR，先不要合併，貼 PR 網址給 Claude 檢查。

---

## 1. 宿舍抽籤（issue #4）

```
專案是 GitHub repo jl09dev/nccu-freshman-game（政大新生大冒險，Phaser 3 + 原生 ES modules，沒有 npm）。
請先讀 GEMINI.md（第 2、5 節一定要看）和 src/minigames/_template.js、src/minigames/_common.js，然後只做 issue #4「宿舍抽籤小遊戲 dorm_lottery」，做完就停下來。
如果 main 上沒有 src/minigames/_common.js，先停下來告訴我，不要自己做共用入口。

要做的：
- 新增 src/minigames/dorm_lottery.js（需要的話再加 dorm_lottery.css，用 _common.js 的 loadCss 載入）
- 匯出 run(root, done)：先用 howToPlay 顯示怎麼玩，最後用 showResult，按「回到校園」才呼叫 done({ success: true, dorm: '…' })
- 志願選項：自九、莊一、莊九、自十、自五～八，每個寫一句優缺點（「自九：獨立書桌床，但在山上、潮濕」；其他不確定的優缺點標 // TODO：待確認）
- 玩家排順序（可以改、可以反悔），至少排 3 個才能送出
- 抽籤動畫 2～4 秒
- 結果一定是自強宿舍（自九、自十或自五～八），因為後面劇情固定住自強；第一志願是莊敬的話，顯示「莊敬額滿，分發到自強○舍」

只能新增：src/minigames/dorm_lottery.js、src/minigames/dorm_lottery.css
不能改：src/scenes/、src/ui/、src/data/、index.html、style.css、src/minigames/_common.js、minigame-test.html、assets/
規則：介面文字和註解用繁體中文；手機寬 360px 能玩，按鈕至少 44px 高；不要加 npm 或任何套件。
測試：python3 -m http.server 8000，打開 http://localhost:8000/minigame-test.html?id=dorm_lottery

做法：從 main 開新分支 codex/dorm-lottery，commit 訊息用中文，開 PR 到 main，PR 說明寫「Closes #4」。不要合併，開完 PR 就停。
```

---

## 2. 新生體檢（issue #5）

```
專案是 GitHub repo jl09dev/nccu-freshman-game（政大新生大冒險，Phaser 3 + 原生 ES modules，沒有 npm）。
請先讀 GEMINI.md（第 2、5 節一定要看）和 src/minigames/_template.js、src/minigames/_common.js，然後只做 issue #5「新生體檢小遊戲 health_check」，做完就停下來。
如果 main 上沒有 src/minigames/_common.js，先停下來告訴我，不要自己做共用入口。

要做的：
- 新增 src/minigames/health_check.js（需要的話再加 health_check.css，用 _common.js 的 loadCss 載入）
- 匯出 run(root, done)：先用 howToPlay 顯示怎麼玩，最後用 showResult，按「回到校園」才呼叫 done({ success: true })
- 用 HTML/CSS 畫簡單的體檢站平面圖，4 站：身高體重、視力、血壓、抽血
- 旁邊一張「體檢單」列出順序並打勾。順序先用 身高體重 → 視力 → 血壓 → 抽血，加 // TODO：待確認實際體檢順序
- 點錯站：護理師說「同學，還沒輪到這站喔，先去○○」（用 _common.js 的 hint），不卡死
- 每站一個小互動（例如視力站點 E 的開口方向 2～3 題、量血壓等 2 秒）
- 4 站都完成才出現結果畫面；沒完成不能回到校園

只能新增：src/minigames/health_check.js、src/minigames/health_check.css
不能改：src/scenes/、src/ui/、src/data/、index.html、style.css、src/minigames/_common.js、minigame-test.html、assets/
規則：介面文字和註解用繁體中文；手機寬 360px 能玩，按鈕至少 44px 高；不要加 npm 或任何套件。
測試：python3 -m http.server 8000，打開 http://localhost:8000/minigame-test.html?id=health_check

做法：從 main 開新分支 codex/health-check，commit 訊息用中文，開 PR 到 main，PR 說明寫「Closes #5」。不要合併，開完 PR 就停。
```

---

## 3. 躲藍鵲（issue #6）

```
專案是 GitHub repo jl09dev/nccu-freshman-game（政大新生大冒險，Phaser 3 + 原生 ES modules，沒有 npm）。
請先讀 GEMINI.md（第 2、5 節一定要看）和 src/minigames/_template.js、src/minigames/_common.js，然後只做 issue #6「躲藍鵲小遊戲 magpie」，做完就停下來。
如果 main 上沒有 src/minigames/_common.js，先停下來告訴我，不要自己做共用入口。

要做的：
- 新增 src/minigames/magpie.js（需要的話再加 magpie.css，用 _common.js 的 loadCss 載入）
- 匯出 run(root, done)：先用 howToPlay 顯示怎麼玩，最後用 showResult，按「回到校園」才呼叫 done({ success: 贏或輸 })
- 在 root 裡放 <canvas>（Canvas 2D，不要用 Phaser），寬度跟著面板縮放，imageSmoothingEnabled = false
- 圖：assets/characters/Boy.png（每格 16×16，第 1 排第 2 格是背面）、assets/animals/ParrotBlue.png（每格 16×16）；圖載入失敗就畫色塊
- 玩家在下方左右移動，藍鵲從上面俯衝，越來越快
- 電腦：← → 或 A/D；手機：下方左右兩顆大按鈕（至少 44px），按住持續移動
- 撐過 15 秒贏，被撞 3 次輸；畫面顯示剩幾秒、剩幾顆心；輸了可以再玩一次
- 不管輸贏，結果畫面都說「但學生證還是被叼走了！」
- run 要回傳清理函式：移除鍵盤監聽、停掉 requestAnimationFrame

只能新增：src/minigames/magpie.js、src/minigames/magpie.css
不能改：src/scenes/、src/ui/、src/data/、index.html、style.css、src/minigames/_common.js、minigame-test.html、assets/
規則：介面文字和註解用繁體中文；不要加 npm 或任何套件。
測試：python3 -m http.server 8000，打開 http://localhost:8000/minigame-test.html?id=magpie

做法：從 main 開新分支 codex/magpie，commit 訊息用中文，開 PR 到 main，PR 說明寫「Closes #6」。不要合併，開完 PR 就停。
```

---

## 4. 四個模擬系統畫面（issue #7）

```
專案是 GitHub repo jl09dev/nccu-freshman-game（政大新生大冒險，Phaser 3 + 原生 ES modules，沒有 npm）。
請先讀 GEMINI.md（第 2、5 節一定要看）和 src/minigames/_template.js、src/minigames/_common.js，然後只做 issue #7「四個簡化示意的系統畫面」，做完就停下來。
如果 main 上沒有 src/minigames/_common.js，先停下來告訴我，不要自己做共用入口。

要做的：
- 先寫共用引擎 src/minigames/_sim.js：給它一串步驟（畫面、要點哪個按鈕、點錯的提示），四個小遊戲只放資料
- 新增 src/minigames/student_id.js、open_mail.js、register.js、wifi.js，各自匯出 run(root, done)
  1. student_id：學號查詢系統，欄位是已填好的假資料（例如王小明、假生日），按「查詢」→ 顯示假學號 → 點「我抄下來了」。不要讓玩家輸入真實個資
  2. open_mail：iNCCU → 個人設定 → 進階設定 → 開通 G suite → 開通 Microsoft，兩個都開才算完成
  3. register：確認繳費單 → 選繳費方式（超商、ATM、信用卡）→ 完成註冊；加提示：需要減免要先申請減免、再辦學貸
  4. wifi：先在「手機設定」畫面找到 Wi-Fi 位址（假的，例如 A4:83:E7:12:34:56）→ iNCCU → 個人設定 → 進階設定 → 無線網卡位址設定 → 填入 → 儲存
- 每個畫面：howToPlay 用 sim: true（標題旁有「模擬練習」）；點錯用 hint 提示；完成用 showResult，按「回到校園」呼叫 done({ success: true })
- 一定要遵守：不放學校 logo、不做密碼欄位、不連到真的學校系統；選單名稱不確定就標 // TODO：待確認

只能新增：src/minigames/_sim.js、student_id.js、open_mail.js、register.js、wifi.js 和它們的 .css
不能改：src/scenes/、src/ui/、src/data/、index.html、style.css、src/minigames/_common.js、minigame-test.html、assets/
規則：介面文字和註解用繁體中文；手機寬 360px 能玩，按鈕至少 44px 高；不要加 npm 或任何套件。
測試：python3 -m http.server 8000，打開 http://localhost:8000/minigame-test.html?id=student_id（open_mail、register、wifi 同理）

做法：從 main 開新分支 codex/sim-screens，commit 訊息用中文，開 PR 到 main，PR 說明寫「Closes #7」。不要合併，開完 PR 就停。
```
