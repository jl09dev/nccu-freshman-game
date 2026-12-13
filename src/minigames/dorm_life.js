// 小遊戲：室友的宿舍生存問答（支線，上山入住後解鎖）
// 一張一張翻卡，判斷「可以」還是「不行」，答完看解說。
// 規定整理自第三方網站（uptogo）的政大宿舍介紹，消防演練出自住宿組公告。
// TODO：待確認 住宿組最新的宿舍規定（改這裡的 CARDS 就好）

import { el, button, howToPlay, showResult, loadCss } from './_common.js';

const CARDS = [
  {
    q: '肚子餓，在房間用快煮壺煮泡麵',
    ok: false,
    why: '寢室不能煮東西，快煮壺、電磁爐這類高功率電器也不能用。',
  },
  {
    q: '房間冷氣一按就會開',
    ok: false,
    why: '宿舍冷氣要插冷氣卡才能開，卡要自己買、自己儲值。',
  },
  {
    q: '晚上 11 點叫外送，外送員會送到宿舍門口',
    ok: false,
    why: '太晚或超過門禁時間，外送常常被放在山下警衛室，要自己下山拿。平日晚上 6～10 點比較能送到門口。',
  },
  {
    q: '高中同學來找你，讓他在房間睡一晚',
    ok: false,
    why: '宿舍禁止非住宿生留宿。親友要過夜，可以找附近的旅館。',
  },
  {
    q: '消防演練那天想睡覺，不去也沒差',
    ok: false,
    why: '新住宿生一定要參加消防演練，沒到會被記違規點數，點數太多要退宿。',
  },
  {
    q: '寒假想留在宿舍不回家',
    ok: true,
    why: '可以，但寒暑假住宿不包含在學期住宿費裡，要另外申請、另外繳費，還有截止日期。',
  },
  {
    q: '半夜在走廊跟朋友大聲聊天',
    ok: false,
    why: '宿舍有寧靜時間，晚上要放低音量。',
  },
  {
    q: '符合教育部住宿補貼資格的本國籍住宿生，可以從註冊費扣掉補貼',
    ok: true,
    why: '可以。符合「校內住宿補貼方案」資格的話，補貼會從註冊費裡扣掉。',
  },
];
const PASS = 6;

export function run(root, done) {
  loadCss(new URL('./dorm_life.css', import.meta.url));

  function start() {
    show(0, 0, []);
  }

  function show(i, score, log) {
    if (i >= CARDS.length) return finish(score, log);
    const c = CARDS[i];
    root.replaceChildren(
      el('p', { class: 'dl-progress' }, `第 ${i + 1}／${CARDS.length} 張　答對 ${score} 張`),
      el('div', { class: 'dl-card' }, el('span', { class: 'dl-tag' }, '這樣可以嗎？'), el('p', {}, c.q)),
      el('div', { class: 'dl-buttons' },
        button('⭕ 可以', () => answer(i, true, score, log)),
        button('❌ 不行', () => answer(i, false, score, log)),
      ),
    );
  }

  function answer(i, pick, score, log) {
    const c = CARDS[i];
    const right = pick === c.ok;
    root.replaceChildren(
      el('p', { class: 'dl-progress' }, `第 ${i + 1}／${CARDS.length} 張`),
      el('div', { class: `dl-card flipped ${right ? 'right' : 'wrong'}` },
        el('span', { class: 'dl-tag' }, right ? '答對了！' : '答錯了'),
        el('p', { class: 'dl-answer' }, c.ok ? '⭕ 可以' : '❌ 不行'),
        el('p', {}, c.why),
      ),
      el('div', { class: 'mg-center' },
        button(i + 1 < CARDS.length ? '下一張' : '看結果', () =>
          show(i + 1, score + (right ? 1 : 0), right ? log : [...log, `${c.q} → ${c.ok ? '可以' : '不行'}`])),
      ),
    );
  }

  function finish(score, log) {
    const pass = score >= PASS;
    showResult(root, {
      success: pass,
      title: pass ? `答對 ${score} 題，宿舍生存達人！` : `答對 ${score} 題，再試一次吧`,
      lines: pass
        ? ['室友要給你一張冷氣卡。', ...(log.length ? ['答錯的：', ...log] : [])]
        : [`答對 ${PASS} 題以上才算過關，可以再玩一次。`, '答錯的：', ...log],
      onRetry: start,
      onBack: () => done({ success: pass, score }),
    });
  }

  howToPlay(root, {
    title: '室友的宿舍生存問答',
    steps: [
      `室友會出 ${CARDS.length} 張卡，每張判斷「可以」還是「不行」。`,
      '答完會看到解說，記起來就不會踩雷。',
      `答對 ${PASS} 題以上過關，室友會送你冷氣卡。`,
    ],
  }, start);
}
