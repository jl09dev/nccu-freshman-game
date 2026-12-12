import { simulation } from './_sim.js';

const aidReminder = '需要減免的同學，請先申請減免，再辦學貸。';

export const run = simulation({
  title: '新生註冊',
  instructions: ['確認示範繳費單，選一種繳費方式後完成註冊。', aidReminder],
  steps: [
    {
      screen: '註冊繳費單',
      task: aidReminder,
      fields: [['繳費人', '王小明（虛構）'], ['單號', 'DEMO-001']],
      choices: ['確認繳費單', { label: '直接註冊', hint: '先確認繳費單，再選擇繳費方式。' }],
    },
    {
      screen: '選擇繳費方式',
      task: '請選一種方式練習繳費。',
      choices: ['超商', 'ATM', '信用卡'],
    },
    {
      screen: '註冊確認',
      task: '模擬繳費已完成，確認後即可完成註冊。',
      fields: [['繳費方式', null]],
      choices: ['完成註冊'],
    },
  ],
  result: '你已確認繳費單、選擇繳費方式，並完成模擬註冊。',
});
