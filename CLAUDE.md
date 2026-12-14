# 政大新生大冒險（NCCU freshman game）

課堂專題：政大校園像素 RPG，讓大一新生透過解任務學會入學必備技能。
作者：資管系學生，一人開發，主要由 Claude 協助寫程式。期限：2026-12-25。

## 技術
- Phaser 3.80（從 CDN 載入，全域 `Phaser`），原生 ES modules，**沒有 build step、沒有 npm**
- 文字介面（對話框、HUD、任務清單、小遊戲面板）都用 HTML/CSS，Phaser 只畫地圖和角色
- 存檔：localStorage（`src/state.js`）
- 部署目標：GitHub Pages（手機、電腦網頁都能玩）

## 檔案
- `src/data/maps.js`：地圖（用程式蓋：道路、建築、NPC、傳送點）
- `assets/buildings/<建築 id>.png`：整棟政大建築的像素圖（Codex 畫，圖大小＝maps.js 的 w×h 格），清單在 `assets.js` 的 `BUILDING_SPRITES`；`buildings-preview.html` 可以一次看全部
- `src/data/building_info.js`：每棟建築的介紹（走到門口附近會跳出來，附資料來源）← 改介紹改這裡
- `src/data/building_footprints.js`：建築圖哪幾格擋路（透明邊可以走），自動產生：換了建築圖要跑 `python tools/building-footprints.py`
- `src/data/quests.js`：主線／支線任務、對話、學院設定 ← 改劇情主要改這裡
- `src/data/assets.js`：像素素材清單（Ninja Adventure，CC0），哪個 texture key 用素材圖的哪一格
- `src/data/items.js`：道具的圖示和說明（背包用）；任務用 `give: '道具名'` 給
- `tools/draw-pixel-art.py`：自己畫的像素圖（台灣藍鵲、道具圖示），用字元畫，改完執行輸出 PNG
- `src/scenes/BootScene.js`：照 `assets.js` 把素材切成 texture；圖載入失敗時退回程式畫的暫時版本
- `src/scenes/WorldScene.js`：一格一格走、互動、任務執行
- `src/scenes/MinigameScene.js`：小遊戲入口，動態載入 `src/minigames/<id>.js`
- `src/ui/ui.js`：DOM 介面、手機按鈕
- `src/ui/minimap.js`：右上角小地圖（你在哪、建築簡稱、任務目標金色框）
- `src/ui/foodmap.js`／`foodmap.css`：政大美食地圖（任務清單裡的按鈕或按 F 打開）
- `src/data/food.js`：美食地圖的店家和區域 ← 加店家改這裡
- `src/data/food_quest.js`＋`src/minigames/eat_out.js`：支線「跟室友出校園吃飯」（小遠出條件、挑一間店、到美食街會合）
- `src/ui/sound.js`：音效，Web Audio 現場合成（開關存在 `nccu-freshman-sound`，跟存檔分開）
- `tools/playthrough-check.mjs`：整合測試，`node tools/playthrough-check.mjs`，改地圖或任務後要跑

## 已確定的設計
- 玩家：大一新生；開頭選學院（只影響第5章去哪個學院圖書館）
- 主線固定順序 5 章，支線自由（體檢；藍鵲在地圖上飛來叼走學生證→追過去玩小遊戲，贏了拿回、輸了補辦）
- 懲罰：沒做體檢 → iNCCU 停權 → 第5章鎖住
- 必做小遊戲：選課志願序（要接近真實系統，使用者會提供截圖）、宿舍抽籤、新生體檢
- 獎勵：每章徽章；通關碼拿去課堂換實體小禮物
- 系統操作類任務做「簡化示意」畫面，標明是模擬練習，不放學校 logo、不做密碼欄位

## 慣例
- 程式註解、介面文字用繁體中文
- 標 `TODO` 的內容是還沒跟學校官方資料確認的事實（地點、承辦單位）
- 本機測試：`python3 -m http.server` 後開 http://localhost:8000（直接雙擊 index.html 不能跑 ES modules）

- 根目錄的 `.nojekyll` 不能刪：GitHub Pages 用 Jekyll 會丟掉底線開頭的檔案（例如 src/minigames/_common.js），小遊戲在線上就載不起來。
