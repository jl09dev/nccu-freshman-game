import { simulation } from './_sim.js';

const address = 'A4:83:E7:12:34:56';

// TODO：待確認手機與 iNCCU 的選單名稱。
export const run = simulation({
  title: '校園 Wi-Fi 設定',
  instructions: ['在手機設定中找出示範用的 Wi-Fi 位址。', '進入 iNCCU 的無線網卡位址設定，填入這組位址並儲存。'],
  steps: [
    {
      screen: '手機設定',
      task: '找出這支示範手機的無線網卡位址。',
      choices: [{ label: '行動網路', hint: '請選「Wi-Fi 位址」查看無線網卡的資料。' }, 'Wi-Fi 位址'],
    },
    {
      screen: 'Wi-Fi 位址',
      task: '記下這組虛構位址，再前往模擬的 iNCCU。',
      fields: [['示範位址', address]],
      choices: ['iNCCU'],
    },
    {
      screen: 'iNCCU',
      task: '找到管理個人裝置的設定入口。',
      choices: ['個人設定', { label: '公告', hint: '請點「個人設定」來登記裝置。' }],
    },
    {
      screen: '個人設定',
      task: '找出進階的裝置設定。',
      choices: [{ label: '顯示設定', hint: '請進入「進階設定」尋找網卡登記選項。' }, '進階設定'],
    },
    {
      screen: '進階設定',
      task: '選擇要設定的項目。',
      choices: ['無線網卡位址設定', { label: '帳號服務', hint: '登記手機要選「無線網卡位址設定」。' }],
    },
    {
      screen: '無線網卡位址設定',
      task: '按「填入」帶入剛才在手機上找到的位址。',
      fields: [['Wi-Fi 位址', '尚未填入']],
      choices: ['填入', { label: '儲存', hint: '欄位還是空的，請先填入示範位址。' }],
    },
    {
      screen: '無線網卡位址設定',
      task: '核對位址後，儲存這筆設定。',
      fields: [['Wi-Fi 位址', address]],
      choices: ['儲存'],
    },
  ],
  result: '示範手機的 Wi-Fi 位址已儲存。',
});
