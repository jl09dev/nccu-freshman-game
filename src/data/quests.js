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
//   give     （選填）完成後拿到的道具（圖示和說明在 items.js）
//   badge    （選填，支線用）完成後拿到的徽章
//   setFlag  （選填）完成後打開的旗標
//   outcomes （選填）小遊戲贏／輸結果不同時用：{ win: {...}, lose: {...} }，
//            裡面的 after、give、setFlag 會蓋掉上面的
//   needFlag （支線選填）除了 unlockAfter，還要這個旗標才會出現
//
// ⚠️ 標了 TODO 的地方是還沒跟學校官方資料確認過的內容。

import { LUNCH_SIDE_QUESTS, LUNCH_TALK } from './food_quest.js';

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
export function mainQuests(college, commuter = false) {
  const c = COLLEGES.find((cc) => cc.id === college) || COLLEGES[0];
  return [
    // ---------- 第1章 ----------
    {
      // 路線名稱查自政大交通資訊和大臺北公車網站（2026-12），路線心得來自 Dcard 政大板；來源寫在 bus_ride.js 開頭
      id: 'bus_ride',
      chapter: 1,
      title: '搭公車到政大',
      hint: '你剛在正門口的「政大站」下車。跟旁邊的公車站牌互動，回想今天怎麼搭車來的。',
      target: 'zhinan_stop',
      lines: [
        '（第一次到政大，你從台北車站出發。手機裡有一則迎新群組的訊息。）',
        '學姊：今天先認校門口，接著把報到、選課和第一週上課各練一遍。車要到了，你打算怎麼搭？',
      ],
      minigame: 'bus_ride',
      after: ['（「政大站到了」——正門就在眼前！）', '（直屬學姊說會在校門口等你，去找她吧。）'],
    },
    {
      id: 'meet_senior',
      chapter: 1,
      title: '找直屬學姊拿新生包',
      hint: '直屬學姊在校門口附近等你。',
      target: 'senior',
      lines: [
        '學姊：歡迎！我是比你早入學、陪你認識系上的直屬學姊。你的第一張課表，我們一起排。',
        '學姊：這是新生包，裡面有入學通知、選課說明跟書院介紹。',
        '學姊：先去行政大樓練習查學號。實際辦理時，在教務處的新生服務網就能查。「帶我去任務地點」隨時可以帶路。',
      ],
      minigame: 'first_week',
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
      // TODO：確認新生實際領學生證的時間和地點，這裡先在查學號時一起拿
      after: ['教務處：之後 iNCCU 的帳號就是你的學號。', '教務處：這張是遊戲裡的學生證。實際領卡、資料維護和學歷驗證，請看你入學年度的學士班報到說明。'],
      give: '學生證',
      setFlag: 'hasStudentId',
    },
    {
      id: 'open_mail',
      chapter: 1,
      title: '認識校務入口與雲端帳號',
      hint: '再跟教務處問問信箱的事。',
      target: 'admin',
      lines: [
        '學姊：系辦會寄通知，老師也可能用雲端工具上課。先認識校務入口 iNCCU，再練習開通服務。',
        '教務處：建議到 iNCCU → 個人設定 → 進階設定，把 G suite 跟 Microsoft 帳號都開通。',
      ],
      minigame: 'open_mail',
      after: ['學姊：記得查看學校信箱。課程公告、教材和作業，開學後再依各科老師指定的平台找。'],
    },

    // ---------- 第2章 ----------
    ...(commuter ? [{
      id: 'commute_scout', chapter: 2, title: '先走一次到教室的路',
      hint: `從校門找到${c.library}所在的大樓，替第一天上課探路。`,
      target: c.target,
      lines: ['同學：我也通勤！我們先照課表找大樓，看看從下車到教室還要走多久。',
        '學姊：把車程、等車和步行分開估。跨山上山下排課時，也要留換教室的時間。'],
      minigame: 'first_week',
    }] : [{
      id: 'dorm_lottery',
      chapter: 2,
      title: '宿舍抽籤',
      // TODO：確認宿舍申請／抽籤實際的承辦單位與地點
      hint: '去莊敬宿舍問住宿的事。',
      target: 'zhuangjing',
      lines: [
        '宿舍服務台：新生宿舍要先申請、再抽籤喔。',
        '宿舍服務台：今天用模擬志願比較舍別。實際申請、床位分配和入住時間分別看住宿組公告；通勤同學也能體驗這段故事。',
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
      title: '找山上生活補給點',
      hint: '安九就在自強宿舍旁邊。',
      target: 'an9',
      lines: ['店員：克潮靈一盒，謝謝光臨～', '（大部分生活用品山上都買得到，不用從家裡搬。）'],
      give: '克潮靈',
    },

    {
      // 消防演練：住宿組規定新住宿生一定要參加，沒到會記違規點數（點數超過上限要退宿）
      // 點數數字出自住宿組 106 學年（2017）公告，TODO：待確認 今年的規定
      // 逃生步驟出自政大新生入學逃生演練宣傳簡報
      id: 'fire_drill',
      chapter: 2,
      title: '參加宿舍消防演練',
      hint: '回自強宿舍，新住宿生一定要參加消防演練。',
      target: 'ziqiang',
      lines: [
        '宿舍阿姨：新住宿的同學，消防演練一定要參加喔！',
        '宿舍阿姨：沒來的話會被記違規點數，點數太多要退宿。',
        '（嗶嗶嗶——警報響了！演練開始！）',
      ],
      minigame: 'fire_drill',
      after: [
        '宿舍阿姨：這次演練的安全梯無煙、出口暢通，所以能下樓往外疏散。記住集合點的位置。',
        '宿舍阿姨：如果路線有濃煙，別穿越。到相對安全的房間關門，打 119 告知位置。',
      ],
    }]),
    // ---------- 第3章 ----------
    {
      id: 'course_select',
      chapter: 3,
      title: '從登記到分發：排第一張課表',
      hint: commuter ? '回學院大樓，打開電腦練習選課。' : '回自強宿舍房間，打開電腦選課。',
      target: commuter ? c.target : 'ziqiang',
      lines: [
        '學姊：室友的課表跟你不一樣很正常。「灌檔」是學校先排進去的課；先把自己的課表跟入學年度必修表對一次。',
        '學姊：在練習裡找「必修科目查詢」，選商學院、資訊管理學系。查班別、排志願、儲存，分發後再回個人課表確認。',
      ],
      minigame: 'course_select',
      after: ['室友：我追蹤了課卻沒選上！', '你：追蹤是備選名單。先核對登記與分發結果，再看下一階段加退選的機會。'],
    },

    // ---------- 第4章 ----------
    {
      id: 'register_pay',
      chapter: 4,
      title: '註冊繳費',
      hint: '前往行政大樓，練習核對繳費單與註冊狀態。',
      target: 'admin',
      lines: [
        '教務處：打開本學期繳費單，先核對住宿費與減免項目。如果金額還沒更新，先查公告再繳。',
        '教務處：需要學雜費減免的話，要先申請減免，再辦學貸。',
      ],
      minigame: 'register',
      after: [
        '教務處：模擬繳費完成。實際繳完保留收據，等入帳後再確認註冊狀態。',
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
      minigame: 'first_week',
      requireFlag: 'healthDone',
      lockedLines: [
        '（你想登入 iNCCU 查圖書館資料……）',
        '⚠️ 系統：您尚未完成新生體檢，iNCCU 權限已暫停。',
        '（先去體檢站完成體檢吧！）',
      ],
      lines: [
        `館員：歡迎來到${c.library}！`,
        '館員：明早的課在哪一棟？打開自己的課表看班別、教室，再比對地圖。室友剛好也在問這件事。',
      ],
    },
    {
      id: 'wifi',
      chapter: 5,
      title: '設定校園 wifi',
      hint: '去中正圖書館（總圖）問網路怎麼設定。',
      target: 'mainlib',
      lines: [
        '館員：校網叫 nccu-wifi，連上後會跳出網頁，用 iNCCU 帳號密碼登入就能用。',
        '館員：想免登入，就到 iNCCU → 右上角「個人設定」→ 進階設定 → 無線網卡位址設定，登記手機的 MAC 位址（最多五組）。',
        '館員：裝置跳不出登入頁、或超過五組的話，在同一區啟用 eduroam，一次可以用 365 天。',
        '館員：還有，總圖 B1 是 24 小時開放的，期末很好用。',
      ],
      minigame: 'wifi',
    },
    {
      id: 'orientation',
      chapter: 5,
      title: '回覆班群的第一週求救訊息',
      hint: '回校門口找直屬學姊。',
      target: 'senior',
      lines: [
        '學姊：第一堂課快到了，班群一直跳訊息。這次換你幫忙，看看同學各自卡在哪一步。',
      ],
      minigame: 'first_week',
      finale: true,
    },
  ];
}

// 支線（不擋主線，有些有解鎖條件）
export const SIDE_QUESTS = [
  ...LUNCH_SIDE_QUESTS, // 跟室友出校園吃飯（src/data/food_quest.js）
  {
    id: 'health_check',
    title: '新生體檢',
    hint: '在遊戲的體檢站練流程。現實中先看身心健康中心公告，確認健康資料卡、場次或繳交報告期限。',
    unlockAfter: 'register_pay',
    target: 'health',
    lines: ['護理師：來，量身高體重、視力，然後抽血。'],
    minigame: 'health_check',
    after: ['護理師：體檢完成！iNCCU 權限恢復正常。'],
    setFlag: 'healthDone',
  },
  {
    // 走到藍鵲附近，牠會飛下來叼走學生證（動畫在 WorldScene 的 magpieSteal），
    // 飛到 MAGPIE_STEAL.perch 停著；追過去跟牠互動才開小遊戲
    id: 'magpie',
    title: '醉夢溪旁的藍鵲',
    hint: '總圖東南邊、醉夢溪旁有隻藍鵲。牠會搶東西，被搶了就追過去拿回來！',
    unlockAfter: 'go_up',
    target: 'magpie',
    lines: [
      '嘎嘎！（藍鵲叼著你的學生證，一副「有本事來拿」的樣子。）',
      '（衝過去嚇牠！躲過牠的俯衝攻擊，牠就會鬆口。）',
    ],
    minigame: 'magpie',
    outcomes: {
      win: {
        after: ['（藍鵲撲空太多次，氣得嘴巴一鬆——）', '（學生證掉下來了！趕快撿起來。）'],
        give: '學生證',
        setFlag: 'cardBack',
      },
      lose: {
        after: ['（藍鵲叼著學生證飛走了，怎麼找都找不到……只好去補辦。）'],
        setFlag: 'lostCard',
      },
    },
  },
  {
    id: 'replace_card',
    title: '補辦學生證',
    // TODO：確認學生證補辦的實際承辦單位與地點
    hint: '去行政大樓問學生證補辦。',
    unlockAfter: 'magpie',
    needFlag: 'lostCard', // 小遊戲贏了、學生證拿回來，就不用補辦
    target: 'admin',
    lines: ['承辦人員：學生證遺失要補辦對吧？填好表單就可以了。', '（拿到新的學生證！）'],
    give: '學生證',
  },
  {
    // 宿舍規定整理自第三方網站（uptogo）的政大宿舍介紹，TODO：待確認 住宿組最新規定
    id: 'dorm_life',
    title: '室友的宿舍生存問答',
    hint: '自強宿舍外面的室友有話想跟你說。',
    unlockAfter: 'go_up',
    target: 'roommate',
    lines: [
      '小遠：我大二，去年就住這裡了。我們同一間，以後請多指教～',
      '小遠：宿舍有很多規定，新生常常踩雷。來考考你！',
    ],
    minigame: 'dorm_life',
    after: ['小遠：不錯嘛！這張冷氣卡給你，房間冷氣要插卡才能開。', '小遠：卡裡的錢用完要再儲值喔。'],
    give: '冷氣卡',
    outcomes: {
      lose: {
        after: ['小遠：沒關係，這些規定我貼在門上了，慢慢記。', '小遠：冷氣卡還是先給你，房間冷氣要插卡才能開。'],
      },
    },
  },
  {
    // 政大有約 380 個社團（中央社 2023 報導）。攤位上的社團是虛構的，不是真的社團名單。
    // 小遊戲由 Codex 製作（PR #24）。TODO：待確認 社團博覽會（社博）的日期和地點
    id: 'club_fair',
    title: '社團博覽會',
    hint: '四維堂前面在擺社團攤位，去逛逛吧！',
    unlockAfter: 'register_pay',
    target: 'club_booth',
    lines: [
      '社團學長：同學！要不要來看看社團～',
      '社團學長：政大有快 380 個社團。先逛逛看介紹，最多可以加入三個！',
    ],
    minigame: 'club_fair',
    after: ['社團學長：歡迎加入！社課時間記在行事曆上，第一次社課見～'],
    setFlag: 'joinedClub',
  },
];

// 藍鵲搶學生證：在 map 這張地圖、離藍鵲 radius 格以內（走路格數）就會發生
// perch：叼走之後飛去停的地方（要是走得到的空地，離原本的位置要比 radius 遠）
export const MAGPIE_STEAL = {
  map: 'down',
  radius: 3,
  perch: { x: 58, y: 19 },
  lines: [
    '嘎——！！',
    '（台灣藍鵲俯衝下來，一口叼走了你的學生證！）',
    '（牠飛到東邊的草地上，還在得意地叫……快追過去拿回來！）',
  ],
};

// 沒有任務時的閒聊
export const SMALL_TALK = {
  ...LUNCH_TALK,
  senior: ['學姊：有不懂的就問，不用怕被說伸手牌！'],
  huahua: ['花花：汪！', '（政大的校狗，很親人，還會自己搭電梯。）'],
  magpie: ['嘎！', '（繁殖季不要在附近逗留比較好。）'],
  bus_stop: [
    '【校車站】早上 9 點是尖峰，下雨天隊伍會超長。',
    '（校園公車一次 2 元，只給政大學生、教職員和校友搭。颱風停班時會停駛。）',
  ],
  zhinan_stop: ['【政大站】往台北車站搭羅斯福路幹線（原236）直達，末班到半夜 12 點半；去公館也可以搭 236區。', '（綠1 已經改名南環幹線。網友提醒：棕11 會繞山路，趕時間別搭。）'],
  club_booth: ['社團學長：社團博覽會只有這幾天，想加入的話動作要快！'],
  roommate: ['小遠：寢室不能煮東西，快煮壺、電磁爐都不行喔。', '小遠：消防演練一定要去，不然會被記點！'],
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
