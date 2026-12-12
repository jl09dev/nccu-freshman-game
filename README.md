# 政大新生大冒險 🎒

政大校園像素 RPG。扮演大一新生，在校園裡找人解任務，學會查學號、開信箱、抽宿舍、選課、註冊、體檢這些新生必備技能。

## 怎麼玩
- 電腦：方向鍵或 WASD 移動，空白鍵／Enter 互動
- 手機：畫面下方的方向鍵和 A 鍵
- 小地圖：右上角，金色框是任務目標；點一下放大，按「地圖」收起來（電腦也可以按 M）

## 本機執行
ES modules 不能直接雙擊打開，要開一個小伺服器：

```bash
python3 -m http.server 8000
```

然後打開 http://localhost:8000

只想測一個小遊戲：打開 http://localhost:8000/minigame-test.html?id=dorm_lottery（換成其他小遊戲 id）

或是用 VS Code 的 Live Server 外掛，在 `index.html` 上按右鍵 → Open with Live Server。

## 章節
1. 線上報到：查學號、開通信箱
2. 入住宿舍：宿舍抽籤、上山入住、去安九買克潮靈
3. 選課大作戰：一階選課
4. 註冊與體檢：註冊繳費（體檢是支線，但沒做會被停權！）
5. 新生週探索：學院圖書館、校園 wifi

支線：新生體檢、學生證被台灣藍鵲叼走 → 補辦學生證

## 進度
- [x] 地圖（山下、山上）、走路、對話、任務、存檔、手機按鈕
- [x] 換成像素素材包（Ninja Adventure）
- [ ] 小遊戲：選課志願序
- [ ] 小遊戲：宿舍抽籤
- [ ] 小遊戲：新生體檢
- [ ] 小遊戲：躲藍鵲（支線）
- [ ] 部署到 GitHub Pages

## 素材來源
- 地圖、房子、角色、動物圖：[Ninja Adventure Asset Pack](https://pixel-boy.itch.io/ninja-adventure-asset-pack)，作者 Pixel-boy & AAA，**CC0 1.0** 授權（可自由使用、修改，不用標註，這裡還是註明感謝）。授權全文在 `assets/LICENSE-NinjaAdventure.txt`。
- 紅磚道、柏油路（`assets/tiles/CampusExtra.png`）：本專案自己畫的，CC0。
- 只放了遊戲有用到的圖片（`assets/` 底下），每張圖用哪幾格寫在 `src/data/assets.js`。
