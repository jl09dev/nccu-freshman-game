// 任務資料：改劇情、改對話，大部分只要改這個檔案。
//
// 每個任務：
//   id       唯一代號
//   chapter  第幾章（1~5）
//   title    任務名稱（顯示在左上角）
//   hint     要去哪裡、做什麼
//   target   要互動的對象：NPC id 或建築 id（見 maps.js）
//   lines    互動時的對話
//   minigame （選填）對話完要開的小遊戲 id（見 MinigameScene.js）
//   after    （選填）小遊戲／對話結束後再講的話
//   give     （選填）完成後拿到的道具
//   setFlag  （選填）完成後打開的旗標
//
// ⚠️ 標了 TODO 的地方是還沒跟學校官方資料確認過的內容。

export const COLLEGES = [
  { id: 'commerce', name: '商學院', library: '商學院圖書館（商圖）', target: 'commerce' },
  { id: 'comm', name: '傳播學院', library: '傳播學院圖書館（傳圖）', target: 'comm' },
  { id: 'social', name: '社會科學院', library: '綜合院館圖書館（綜圖）', target: 'general' },
  // TODO：確認文學院主要使用哪個圖書館，暫時放中正圖書館
  { id: 'liberal', name: '文學院', library: '中正圖書館（總圖）', target: 'mainlib' },
];

export const CHAPTERS = {
  1: { title: '第1章 線上報到', badge: '報到達人' },
  2: { title: '第2章 入住宿舍', badge: '山上居民' },
  3: { title: '第3章 選課大作戰', badge: '選課生存者' },
  4: { title: '第4章 註冊與體檢', badge: '正式政大人' },
  5: { title: '第5章 新生週探索', badge: '校園導航員' },
};

// 主線（照順序）
export function mainQuests(college) {
  const c = COLLEGES.find((cc) => cc.id === college) || COLLEGES[0];
  return [
    // ---------- 第1章 ----------
    {
      id: 'meet_senior',
      chapter: 1,
      title: '找直屬學姊拿新生包',
      hint: '直屬學姊在校門口附近等你。',
      target: 'senior',
      lines: [
        '學姊：嗨嗨！你就是我的直屬學弟妹吧～',
        '學姊：這是新生包，裡面有入學通知、選課說明跟書院介紹。',
        '學姊：第一件事，先去行政大樓的教務處，把學號查好！',
      ],
      give: '新生包',
    },
    {
      id: 'get_id',
      chapter: 1,
      title: '查詢學號',
      hint: '去行政大樓（教務處在 4 樓）。',
      target: 'admin',
      lines: [
        '教務處：同學你好，學號可以在「學號查詢系統」查喔。',
        '教務處：查到之後記下來，之後登入系統都要用。',
      ],
      minigame: 'student_id',
      after: ['教務處：之後 iNCCU 的帳號就是你的學號。'],
      setFlag: 'hasStudentId',
    },
    {
      id: 'open_mail',
      chapter: 1,
      title: '開通學校信箱',
      hint: '再跟教務處問問信箱的事。',
      target: 'admin',
      lines: [
        '教務處：學校的 mail2000 信箱很容易擋掉外面寄來的信。',
        '教務處：建議到 iNCCU → 個人設定 → 進階設定，把 G suite 跟 Microsoft 帳號都開通。',
      ],
      minigame: 'open_mail',
      after: ['教務處：很多老師用 Google Meet 或 Teams 上課，兩個都要開喔！'],
    },

    // ---------- 第2章 ----------
    {
      id: 'dorm_lottery',
      chapter: 2,
      title: '宿舍抽籤',
      // TODO：確認宿舍申請／抽籤實際的承辦單位與地點
      hint: '去莊敬宿舍問住宿的事。',
      target: 'zhuangjing',
      lines: [
        '宿舍服務台：新生宿舍要先申請、再抽籤喔。',
        '宿舍服務台：抽中之後可以排宿舍志願，來試試手氣吧！',
      ],
      minigame: 'dorm_lottery',
      after: ['宿舍服務台：恭喜！你被分到山上的自強宿舍，記得帶克潮靈。'],
    },
    {
      id: 'go_up',
      chapter: 2,
      title: '上山入住自強宿舍',
      hint: '往南過濟賢橋走好漢坡，或過渡賢橋搭國際大樓的電梯上山。',
      target: 'ziqiang',
      lines: [
        '宿舍阿姨：歡迎入住！這是你的鑰匙。',
        '宿舍阿姨：房間比較潮濕，建議去安九買克潮靈。',
      ],
      give: '宿舍鑰匙',
    },
    {
      id: 'buy_dehumid',
      chapter: 2,
      title: '去安九買克潮靈',
      hint: '安九就在自強宿舍旁邊。',
      target: 'an9',
      lines: ['店員：克潮靈一盒，謝謝光臨～', '（大部分生活用品山上都買得到，不用從家裡搬。）'],
      give: '克潮靈',
    },

    // ---------- 第3章 ----------
    {
      id: 'course_select',
      chapter: 3,
      title: '一階選課',
      hint: '回自強宿舍房間，打開電腦選課。',
      target: 'ziqiang',
      lines: [
        '（你打開電腦，登入選課系統……）',
        '（記住：課要從追蹤清單加到登記清單，排好志願序，最後一定要按「儲存並執行」！）',
      ],
      minigame: 'course_select',
      after: ['（選課結果出來了！）'],
    },

    // ---------- 第4章 ----------
    {
      id: 'register_pay',
      chapter: 4,
      title: '註冊繳費',
      hint: '下山回行政大樓辦理註冊繳費。',
      target: 'admin',
      lines: [
        '教務處：要在規定時間內完成繳費註冊喔，延誤太久學籍會被註銷！',
        '教務處：需要學雜費減免的話，要先申請減免，再辦學貸。',
      ],
      minigame: 'register',
      after: [
        '教務處：註冊完成！',
        '教務處：對了，新生體檢也要記得做，沒做的話 iNCCU 會被停權喔。',
      ],
    },

    // ---------- 第5章 ----------
    {
      id: 'college_library',
      chapter: 5,
      title: `去${c.library}報到`,
      hint: `去你們學院的圖書館：${c.library}。`,
      target: c.target,
      requireFlag: 'healthDone',
      lockedLines: [
        '（你想登入 iNCCU 查圖書館資料……）',
        '⚠️ 系統：您尚未完成新生體檢，iNCCU 權限已暫停。',
        '（先去體檢站完成體檢吧！）',
      ],
      lines: [
        `館員：歡迎來到${c.library}！`,
        '館員：其實所有學生都可以進所有圖書館喔，不用怕走錯。',
      ],
    },
    {
      id: 'wifi',
      chapter: 5,
      title: '設定校園 wifi',
      hint: '去中正圖書館（總圖）問網路怎麼設定。',
      target: 'mainlib',
      lines: [
        '館員：校網叫 nccu-wifi。',
        '館員：到 iNCCU → 個人設定 → 進階設定 → 無線網卡位址設定，登記手機的 MAC 位址，以後就會自動連線。',
        '館員：還有，總圖 B1 是 24 小時開放的，期末很好用。',
      ],
      minigame: 'wifi',
    },
    {
      id: 'orientation',
      chapter: 5,
      title: '向學姊回報',
      hint: '回校門口找直屬學姊。',
      target: 'senior',
      lines: [
        '學姊：哇，你全部都搞定了！',
        '學姊：恭喜你正式成為政大人，開學見！',
      ],
      finale: true,
    },
  ];
}

// 支線（不擋主線，有些有解鎖條件）
export const SIDE_QUESTS = [
  {
    id: 'health_check',
    title: '新生體檢',
    hint: '去體檢站完成新生體檢（不做的話 iNCCU 會被停權）。',
    unlockAfter: 'register_pay',
    target: 'health',
    lines: ['護理師：來，量身高體重、視力，然後抽血。'],
    minigame: 'health_check',
    after: ['護理師：體檢完成！iNCCU 權限恢復正常。'],
    setFlag: 'healthDone',
  },
  {
    id: 'magpie',
    title: '學生證被藍鵲叼走了！',
    hint: '藍鵲在醉夢溪附近，小心不要被巴頭。',
    unlockAfter: 'go_up',
    target: 'magpie',
    lines: ['嘎——！！', '（台灣藍鵲俯衝下來，叼走了你的學生證！）'],
    minigame: 'magpie',
    after: ['（學生證掉進草叢找不到了……只好去補辦。）'],
    setFlag: 'lostCard',
  },
  {
    id: 'replace_card',
    title: '補辦學生證',
    // TODO：確認學生證補辦的實際承辦單位與地點
    hint: '去行政大樓問學生證補辦。',
    unlockAfter: 'magpie',
    target: 'admin',
    lines: ['承辦人員：學生證遺失要補辦對吧？填好表單就可以了。', '（拿到新的學生證！）'],
    give: '學生證',
  },
];

// 沒有任務時的閒聊
export const SMALL_TALK = {
  senior: ['學姊：有不懂的就問，不用怕被說伸手牌！'],
  huahua: ['花花：汪！', '（政大的校狗，很親人，還會自己搭電梯。）'],
  magpie: ['嘎！', '（繁殖季不要在附近逗留比較好。）'],
  bus_stop: ['【校車站】早上 9 點是尖峰，下雨天隊伍會超長。'],
  admin: ['（行政大樓。教務處在 4 樓。）'],
  mainlib: ['（中正圖書館，B1 24 小時開放。）'],
  daxian: ['（達賢圖書館，新又漂亮。）'],
  commerce: ['（商學院，商圖在 4 樓。）'],
  comm: ['（傳播學院，傳圖在 3 樓。）'],
  general: ['（綜合院館，綜圖在 1 樓。）'],
  health: ['（體檢站。）'],
  zhuangjing: ['（莊敬宿舍，離山下教室很近。）'],
  ziqiang: ['（自強宿舍。）'],
  an9: ['（安九便利商店，山上的生活補給站。）'],
};
