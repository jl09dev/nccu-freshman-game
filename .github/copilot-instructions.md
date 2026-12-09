# Copilot 指示

這是「政大新生大冒險」：政大校園像素 RPG 課堂專題（Phaser 3 + 原生 ES modules，部署到 GitHub Pages）。

**完整規格、規則和任務清單都在專案根目錄的 `GEMINI.md`，開始任何工作前一定要先讀它。**（檔名是 GEMINI，但內容寫給任何 AI 助手看。）

最重要的幾條：
- 不要加 npm、打包工具或 TypeScript；Phaser 從 CDN 載入（全域 `Phaser`）
- 介面文字和程式註解用繁體中文
- 對話框、選單、小遊戲畫面用 HTML/CSS；Phaser 只畫地圖和角色
- 一次只做使用者指定的一個任務，做完就停
- 存檔 key `nccu-freshman-save-v1` 和任務 id 不要改
- 模擬學校系統的畫面要標「模擬練習」，不放學校 logo、不做密碼欄位
- 不確定的學校事實標 `// TODO：待確認`，不要自己編
