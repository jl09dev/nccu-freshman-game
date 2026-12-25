import { el, button, howToPlay, showResult } from './_common.js';

const chats = [
  ['系群裡，小晴問：「課表沒有計算機概論，是不是今年不用修？」',
    '對照入學年度的資管必修表與個人課表', '照學長去年的課表加課',
    '不同入學年度的規定可能不同。先看自己的年度，再確認要自行登記的科目。',
    '小晴找到了今年的必修表，接著去查開課班別。'],
  ['阿哲把通識加進追蹤清單，問你明天要在哪間教室上課。',
    '查有沒有登記、儲存，以及分發結果', '直接照追蹤清單去上課',
    '追蹤只代表感興趣。要確認班別與教室，先看自己有沒有被分發。',
    '阿哲打開個人課表，確認了自己選上的班別。'],
  ['你在個人課表看得到課程，Moodle 卻找不到老師說的作業。',
    '向老師確認開課平台與班別', '重新登記同一門課',
    '選課系統管修課資格；老師使用的平台管教材與作業。先確認老師在哪個平台開課。',
    '老師告訴你班級頁面的位置，你找到了作業，也記下繳交期限。'],
];

const firstNotice = [
  ['新生群轉傳了一張去年的報到日程。你想知道自己何時要交資料。',
    '看本學年度、自己入學管道的教務處公告', '把截圖上的日期直接抄進行事曆',
    '群組很適合交換經驗，但每年日程和不同管道的文件可能不同。',
    '你記下自己的資料維護與學歷驗證期限，接下來可以查學號了。'],
];
const classroom = [
  ['明早第一堂課。室友說「同名課都一樣，跟我走就好」。你要先確認什麼？',
    '核對個人課表上的班別、節次和教室', '只看課名一樣就去同一間教室',
    '同名課可以分成不同班，時間、教師和教室都可能不同。',
    '你記下自己班別的教室，打開校園地圖找出大樓，再估算從上一堂課過來的時間。'],
];
const commutePlan = [
  ['八點的課，公車預計七點五十五分到政大站。室友問這樣來得及嗎？',
    '先查大樓位置，把等車和步行也算進去', '在政大站下車就算抵達教室',
    '公車到站只到校園邊緣，還有找路、走到教室或換乘校內交通的時間。',
    '你替第一天多留了一段步行時間，並記下回程站牌的方向。'],
];
export function run(root, done, { quest } = {}) {
  const scenarios = {
    meet_senior: ['群組轉傳的報到通知', firstNotice],
    college_library: ['明早的教室在哪裡？', classroom],
    commute_scout: ['估算第一堂課的通勤時間', commutePlan],
  };
  const [title, messages] = scenarios[quest?.id] || ['開學第一週的班群', chats];
  let index = 0;
  let returned = false;
  function render() {
    const [prompt, correct, other, feedback, reply] = messages[index];
    const response = el('p', { role: 'status' });
    const actions = el('div', { class: 'mg-row' });
    const question = el('h3', { tabindex: '-1' }, prompt);
    function answer(choice) {
      if (choice !== correct) { response.textContent = feedback; return; }
      response.textContent = reply;
      const next = button(index === messages.length - 1 ? '收下這則筆記' : '讀下一則訊息', () => {
        index += 1;
        if (index < messages.length) render();
        else showResult(root, { success: true, title: messages.length === 1 ? '新生筆記已整理' : '你能帶下一位新生了', lines: messages.length === 1 ? [reply] : ['系規看入學年度、修課看分發結果、作業看授課平台。', '通關後仍可打開新生手冊查步驟與官方來源。'], onBack: () => {
          if (returned) return;
          returned = true;
          done({ success: true });
        } });
      });
      actions.replaceChildren(next);
      next.focus();
    }
    for (const choice of index % 2 ? [correct, other] : [other, correct]) actions.append(button(choice, () => answer(choice), { ghost: true }));
    root.replaceChildren(el('p', {}, `班群訊息 ${index + 1} / ${messages.length}`), question, actions, response);
    question.focus();
  }
  howToPlay(root, { title, sim: true, steps: ['讀班群訊息，選出你會先做的事。', '選錯可看說明再回答。'] }, render);
}
