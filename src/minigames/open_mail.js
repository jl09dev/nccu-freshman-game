import { simulation } from './_sim.js';

// TODO：待確認校方介面的選單及服務名稱。
export const run = simulation({
  title: '開通校園帳號',
  instructions: ['從 iNCCU 的個人設定找到進階設定。', '依序開通 G suite 和 Microsoft 兩項服務。'],
  steps: [
    {
      screen: 'iNCCU',
      task: '找到管理個人帳號的選單。',
      choices: ['個人設定', { label: '公告', hint: '公告用來看消息。請進入「個人設定」。' }],
    },
    {
      screen: '個人設定',
      task: '找到管理帳號服務的設定。',
      choices: [{ label: '顯示設定', hint: '顯示設定用來調整畫面。請選「進階設定」。' }, '進階設定'],
    },
    {
      screen: '進階設定',
      task: '先開通 G suite。',
      fields: [['G suite', '尚未開通'], ['Microsoft', '尚未開通']],
      choices: ['開通 G suite', { label: '開通 Microsoft', hint: '這次練習先開通 G suite，再開通 Microsoft。' }],
    },
    {
      screen: '進階設定',
      task: '還有一項服務需要開通。',
      fields: [['G suite', '已開通'], ['Microsoft', '尚未開通']],
      choices: [{ label: '查看 G suite', hint: 'G suite 已開通，接著按「開通 Microsoft」。' }, '開通 Microsoft'],
    },
  ],
  result: 'G suite 和 Microsoft 都已在練習中開通。',
});
