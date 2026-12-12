// 小遊戲範本：複製這個檔案改名成 src/minigames/<id>.js 就能開始寫。
// （檔名開頭是底線，所以遊戲不會載入它；測試頁可以打開 minigame-test.html?id=_template 看效果）
//
// 規則（詳見 GEMINI.md 第 5 節）：
// - 匯出 run(root, done, ctx)：所有 HTML 都畫在 root 裡，玩完按「回到校園」才呼叫 done({ success })
// - 自己的樣式放 src/minigames/<id>.css，用 loadCss 載入；不要改 style.css、index.html、MinigameScene.js
// - 有鍵盤監聽、計時器的話，run 要回傳一個清理函式，把它們關掉
// - 手機寬 360px 也要能玩，按鈕至少 44px 高

import { el, button, howToPlay, showResult } from './_common.js';

export function run(root, done) {
  function start() {
    let clicks = 0;
    const counter = el('p', { class: 'mg-center' }, '點了 0 下');
    root.append(
      el('h2', { class: 'mg-center' }, '範本小遊戲'),
      counter,
      el('div', { class: 'mg-row', style: { justifyContent: 'center' } },
        button('點我', () => {
          clicks += 1;
          counter.textContent = `點了 ${clicks} 下`;
          if (clicks >= 3) finish(true);
        }),
        button('放棄', () => finish(false), { ghost: true }),
      ),
    );
  }

  function finish(success) {
    showResult(root, {
      success,
      title: success ? '過關！' : '沒關係，再試一次',
      lines: success ? ['你點了 3 下。'] : ['你按了放棄。'],
      onRetry: () => { root.innerHTML = ''; start(); },
      onBack: () => done({ success }),
    });
  }

  howToPlay(root, { title: '範本小遊戲', steps: ['按「點我」三次就過關。', '按「放棄」看失敗畫面。'] }, start);

  // 沒有計時器或鍵盤監聽，就不用回傳清理函式
}
