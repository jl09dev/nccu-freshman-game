# 交接文件：政大新生大冒險

> 給 AI 開發助手（Gemini）看的。**每次開工前先讀完這份文件**，再讀 `CLAUDE.md`（內容重疊，以這份為準）。
> 一次只做下面「任務清單」裡的**一個**任務，做完就停，等使用者測試。

---

## 1. 專案是什麼

- 課堂專題：政大校園像素 RPG（寶可夢 GBA 那種俯視角、一格一格走）
- 玩家扮演大一新生，找 NPC 接任務，學會入學必備技能
- 一人開發，**期限 2026-12-25**
- 要能在手機和電腦的瀏覽器玩，最後部署到 GitHub Pages

## 2. 絕對要遵守的規則

1. **不要加 build 工具**：沒有 npm、webpack、vite、TypeScript。Phaser 3.80.1 從 CDN 載入（全域變數 `Phaser`），程式用原生 ES modules。
2. **文字介面用 HTML/CSS**（對話框、選單、小遊戲畫面），Phaser 只畫地圖和角色。中文字用 HTML 才清楚。
3. 介面文字和程式註解都用**繁體中文**。
4. **不要改壞現有功能**：存檔格式（localStorage key `nccu-freshman-save-v1`）要相容，任務 id 不要改。
5. 模擬學校系統的畫面（選課、iNCCU、繳費）：
   - 標題寫「模擬練習」
   - **不放學校 logo、不做密碼欄位、不連到真的學校系統**
6. 不確定的學校事實（地點、承辦單位、規定），不要自己編，在程式裡標 `// TODO：待確認`。
7. 改完一個任務就 `git commit`，訊息用中文寫清楚做了什麼。

## 3. 怎麼在本機跑

```bash
python3 -m http.server 8000
# 打開 http://localhost:8000
```
不能直接雙擊 index.html（ES modules 會被瀏覽器擋）。

測試小技巧：瀏覽器 DevTools → Application → Local Storage → 刪掉 `nccu-freshman-save-v1`，就能重新開始。

## 4. 檔案在做什麼

| 檔案 | 用途 |
|---|---|
| `index.html` | 所有 HTML 介面的骨架（開始畫面、HUD、對話框、任務清單、小遊戲面板、手機按鈕） |
| `style.css` | 樣式 |
| `src/main.js` | 啟動：先顯示開始畫面，選完學院才開 Phaser |
| `src/state.js` | 存檔、任務進度、徽章、通關碼 |
| `src/data/maps.js` | 地圖：用程式蓋道路、河、建築、NPC、傳送點 |
| `src/data/quests.js` | 主線／支線任務、對話、學院設定 ← **改劇情改這裡** |
| `src/data/assets.js` | 像素素材清單（Ninja Adventure，CC0） |
| `src/scenes/BootScene.js` | 照素材清單切出 texture，載入失敗時退回程式畫的版本 |
| `src/scenes/WorldScene.js` | 走路、碰撞、互動、執行任務 |
| `src/scenes/MinigameScene.js` | **小遊戲入口**，動態載入 `src/minigames/<id>.js` |
| `src/ui/ui.js` | DOM 介面：對話框、HUD、任務清單、toast、手機按鈕 |
| `src/ui/minimap.js` | 右上角小地圖：你在哪、建築簡稱、任務目標金色框，點一下放大 |
| `src/ui/sound.js` | 音效（Web Audio 現場合成，沒有音檔），開關在任務清單裡 |
| `tools/playthrough-check.mjs` | 整合測試：不用瀏覽器，照規則從頭走到通關（`node tools/playthrough-check.mjs`） |

### 任務怎麼跑（一定要懂）
1. 玩家面向 NPC 或建築的門，按 A → `WorldScene.interact()`
2. 如果目前的主線（或支線）`target` 等於這個 NPC／建築 id → `runQuest()`
3. 先播 `lines` 對話 → 如果有 `minigame` 就 `scene.launch('Minigame', { id, quest })`，並暫停世界
4. 小遊戲呼叫 `done(result)` → 回到世界 → 播 `after` 對話 → `state.complete(quest)` → 下一個任務

## 5. 小遊戲的寫法（統一介面）

每個小遊戲做成一個獨立檔案 `src/minigames/<id>.js`，匯出一個函式：

```js
// src/minigames/dorm_lottery.js
import { el, button, howToPlay, showResult, loadCss } from './_common.js';

export function run(root, done, ctx) {
  // root：一個空的 <div>，小遊戲的 HTML 全部畫在裡面
  // done({ success: true/false, ... })：玩家按「回到校園」時呼叫一次
  // 有計時器、鍵盤監聽的話，回傳一個清理函式
}
```

- `MinigameScene.js` 已經會用動態 `import('../minigames/<id>.js')` 自動載入；找不到檔案就顯示佔位畫面。**新增小遊戲不用改它。**
- 共用小工具在 `src/minigames/_common.js`（怎麼玩畫面、結果畫面、按鈕、點錯提示、載入 CSS），範本在 `src/minigames/_template.js`。
- 小遊戲自己的樣式放 `src/minigames/<id>.css`，用 `loadCss(new URL('./<id>.css', import.meta.url))` 載入。
- **單獨測一個小遊戲**：開 `python3 -m http.server 8000`，打開 `http://localhost:8000/minigame-test.html?id=<id>`。

### 好幾個人（Claude、Codex）同時做的時候
- 每個小遊戲只新增自己的檔案：`src/minigames/<id>.js`、`<id>.css`
- **不要改**：`src/scenes/`、`src/ui/`、`src/data/`、`index.html`、`style.css`、`src/minigames/_common.js`、`minigame-test.html`、`assets/`
- 每個任務一個分支、一個 PR，PR 說明寫 `Closes #<issue 編號>`，**不要自己合併到 main**
- 任務分工看 GitHub issues：標籤 `codex` 給 Codex、`claude` 給 Claude、`你來做` 給使用者

小遊戲共同要求：
- 手機（寬 360px）和電腦都能操作，按鈕至少 44px 高
- 一開始有一段「怎麼玩」說明
- 失敗可以重來，不會卡死
- 結束時顯示結果，再按「回到校園」才呼叫 `done`

## 6. 任務清單

每個任務都有對應的 GitHub issue（括號裡的編號）。小遊戲 C～F 可以同時做，互不衝突。

### ✅ 已完成
- 地圖（山下、山上）、走路、電梯／好漢坡切換、對話、主線 5 章、支線 3 個、存檔、徽章、通關碼、手機按鈕
- 任務 G：換成 Ninja Adventure 像素素材、小地圖、三種房子和門口名牌
- 小遊戲共用入口（#1）：動態載入、`_common.js`、測試頁
- 任務 B～F：選課、宿舍抽籤、體檢、躲藍鵲、四個模擬畫面（#3～#7）
- 地圖照政大官方山下校區地圖重排、紅磚道（#8）
- 任務 H 收尾（#9，Claude 的部分）：整合測試、手機橫式版面、音效、README

### 任務 A：部署到 GitHub Pages（#2，你來做）
- 確認 repo 是 public，在 Settings → Pages 選 `main` branch、`/ (root)`
- 更新 README 的遊戲網址
- 在手機上實際打開測試

### 任務 B：選課志願序小遊戲 `course_select` ⭐ 最重要（#3，Claude）
**目標：讓新生真的學會政大選課系統怎麼用。** 版面和流程要盡量照真實系統。

**參考資料**：使用者會把真實選課系統的截圖放在 `reference/course-system/`（已遮掉個資）。**先看完截圖再動手**，畫面的欄位、按鈕名稱、清單名稱都照截圖。截圖還沒放進來的話，就先停下來問使用者。

**要模擬的真實規則**（來自 Dcard 學長姊的選課教學）：
1. **課程查詢**：可以搜尋課程（課名、老師、時間），按「加入追蹤」
2. **追蹤清單**：只是購物車，**放在這裡不等於選了課**。每門課要勾選「加入登記清單」
3. **登記清單**：每門課可以選志願序（01～99 或空白）
   - 系統看的是**相對順序**，不是絕對數字：1、2、3 跟 10、22、66 效果一樣
   - **志願序重複 → 存檔失敗**，這次的修改全部還原
   - 空白 = 沒排序 = 系統幾乎不幫你出點數
4. **一定要按「儲存並執行目前設定」**，沒按就等於沒選
5. **點數競爭**：每個人有一筆點數，第一志願投最多，往後遞減
   - 身分加成：大四、本系、雙主修／輔修會多點數；**大一新生沒有加成**
6. **衝堂**：兩門課時間重疊、兩門都抽中 → 後面志願的那門被擠掉
7. 冷門課排後面也選得上，熱門課要排前面

**遊戲設計**：
- 準備 8～12 門假課程（假課名、假老師），時間用政大節次代碼（例如「一78」= 星期一第 7、8 節；節次對照看截圖）
- 每門課設定「熱門度」，系統模擬 NPC 同學一起搶
- 任務目標：例如「選到 2 門必修 + 1 門通識，總共 ≥ 9 學分」
- 結算畫面：列出每門課選上／沒選上，**以及原因**（志願太後面、衝堂被擠掉、根本沒加進登記清單、忘記儲存……）
- 第一次玩建議有引導箭頭或提示

### 任務 C：宿舍抽籤 `dorm_lottery`（#4，Codex）
- 先排宿舍志願：自九、莊一、莊九、自十、自五～八（優缺點寫在選項上，例如「自九：獨立書桌床，但在山上、潮濕」）
- 抽籤動畫 → 結果
- 劇情固定讓玩家住自強宿舍（`quests.js` 的後續對話是這樣寫的），抽籤結果只影響一句對話也可以

### 任務 D：新生體檢 `health_check`（#5，Codex）
- 體檢站裡有 3～4 個檢查站（身高體重、視力、血壓、抽血）
- 照指定順序點擊／走到每一站，順序錯會被護理師叫回去
- 完成會設定 `healthDone` 旗標（`quests.js` 已經寫好，不用改）

### 任務 E：躲藍鵲 `magpie`（支線）（#6，Codex）
- 橫向閃避小遊戲：玩家在畫面下方左右移動，藍鵲從上面俯衝
- 撐過 15 秒算贏，但劇情上學生證還是會被叼走（`after` 對話已寫好）
- 手機用左右按鈕，電腦用方向鍵

### 任務 F：其他佔位小遊戲改成「簡化示意畫面」（#7，Codex）
`student_id`、`open_mail`、`register`、`wifi`：
- 做成模擬的系統畫面，照步驟點按鈕（例如：個人設定 → 進階設定 → 開通帳號）
- 點錯按鈕會跳提示
- 標題寫「模擬練習」

### 任務 G：換成像素素材（✅ 已完成）
- 用 CC0 授權的 16×16 俯視角素材，例如 Kenney「Tiny Town」或 Pixel-boy「Ninja Adventure」
- **不要用寶可夢官方素材**（有版權）
- 素材放 `assets/`，在 README 寫上來源和授權
- 在 `BootScene.js` 改成 `this.load.image()`／`spritesheet()`，**texture key 要維持一樣**（`tile-0`～`tile-9`、`player-up/down/left/right`、`npc-down`、`dog-down`、`magpie-down`、`sign-down`），這樣其他檔案不用改

### 任務 H：收尾（#9，Claude）
- 手機實測：對話框不要擋住方向鍵、橫向畫面也能玩
- 加音效（可選）
- README 補上截圖和遊戲說明

## 7. 每個任務做完要確認
- [ ] 從開始畫面選一個學院，一路玩到那個任務，功能正常
- [ ] 重新整理頁面，進度還在
- [ ] 手機寬度（DevTools 選 iPhone）可以操作
- [ ] Console 沒有紅色錯誤
- [ ] `node tools/playthrough-check.mjs` 全部通過（有改地圖或任務時一定要跑）
- [ ] 已 `git commit`
