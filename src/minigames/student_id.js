import { simulation } from './_sim.js';

export const run = simulation({
  title: '學號查詢',
  instructions: ['使用畫面上已填好的虛構資料查詢學號。', '找到示範學號後，按「我抄下來了」。'],
  steps: [
    {
      screen: '學號查詢系統',
      task: '請用這位虛構新生的資料查詢學號。',
      fields: [['姓名', '王小明'], ['出生日期', '2008 年 4 月 12 日']],
      choices: [{ label: '查詢說明', hint: '資料已經填好，按「查詢」就能看到示範學號。' }, '查詢'],
    },
    {
      screen: '查詢結果',
      task: '找到學號了！記下這組示範號碼。',
      fields: [['示範學號', 'DEMO00001']],
      choices: ['我抄下來了'],
    },
  ],
  result: '你已查到並記下示範學號 DEMO00001。',
});
