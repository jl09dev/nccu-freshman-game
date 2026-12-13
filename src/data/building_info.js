// 建築介紹：玩家走到建築門口附近，畫面下方會跳出這段介紹（WorldScene.checkBuildingInfo）。
// 沒有任務的建築，對著門按 A 也會唸這段。
// 資料來源寫在 source；標 TODO 的是只找到非官方來源或舊資料，交作業前最好再確認。
// 查資料的日期：2026-12-13

export const BUILDING_INFO = {
  // ---------- 山下 ----------
  admin: {
    text: '教務處在 4 樓、總務處在 5 樓，選課、註冊的事都來這裡辦。2018 年大樓做過結構補強工程。',
    source: 'https://aca.nccu.edu.tw/zh/%E8%81%AF%E7%B5%A1%E6%88%91%E5%80%91-1',
  },
  siwei: {
    text: '1959 年啟用的禮堂，四周有社團辦公室，現在還會當期中期末考場。舞台上方刻著「親愛精誠」。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/四維堂',
  },
  mainlib: {
    text: '1977 年啟用，以前是政大的總圖。四個角像鑽石一樣凸出來，中間有天井；門前階梯被戲稱「墮落階」。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/中正圖書館',
  },
  daxian: {
    text: '2020 年開始營運，是校友為感念司徒達賢老師捐建的圖書館。旁邊的湖濱悅讀小屋有 300 多個自修座位。',
    source: 'https://dhl.lib.nccu.edu.tw/p/404-1001-559.php?Lang=zh-tw',
  },
  commerce: {
    text: '商學院的大樓，4 到 12 樓是老師研究室和系辦，1 樓有玉山廳。它和行政大樓中間的走道叫「桂花巷」。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/商學院館',
  },
  general: {
    // TODO：待確認 法學院可能已搬到新院館，所以這裡沒寫法學院
    text: '社科院和國際事務學院都在這棟 16 層大樓，還有圖書分館。本來要蓋在山上，因為地層滑動才改到山下。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/綜合院館',
  },
  journalism: {
    text: '新聞、廣告、廣電三系的系辦和系學會都在這裡。1962 年啟用，是政大在台復校後第一座系館。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/新聞館',
  },
  daren: {
    text: '資訊科學系的系館，系辦在 2 樓。1977 年淹大水時，水曾經淹到 2 樓辦公桌抽屜那麼高！',
    source: 'https://archive.lib.nccu.edu.tw/p/405-1003-3682,c232.php?Lang=zh-tw',
  },
  dayong: {
    text: '1969 年建成，現在是傳播學院的教室，3 樓有新聞中心和影音工作室。旁邊種著一整排楓香樹。',
    source: 'https://comm.nccu.edu.tw/PageDoc?fid=11331',
  },
  information: {
    text: '電算中心在這裡，地下 1 樓有演講廳和智慧教室，4 樓有電腦教室。這裡原本是已經拆掉的天放樓。',
    source: 'https://cc.nccu.edu.tw/p/426-1001-20.php?Lang=zh-tw',
  },
  research: {
    // TODO：待確認 現在裡面有哪些系所
    text: '1995 年落成，主要是老師研究室和一般教室、視聽教室。',
    source: 'https://archive.lib.nccu.edu.tw/p/405-1003-3686,c232.php?Lang=zh-tw',
  },
  yixian: {
    text: '1981 年完工、7 層樓，名字取自孫中山（逸仙）。國際事務辦公室和 IMBA 在 6 樓。',
    source: 'https://archive.lib.nccu.edu.tw/p/405-1003-3685,c232.php?Lang=zh-tw',
  },
  guofu: {
    text: '1957 年建成、綠瓦灰牆的兩層樓，心理系在這裡。名字紀念陳果夫，是校內的歷史建築。',
    source: 'https://psy.nccu.edu.tw/PageDoc/Detail?fid=2888&id=774',
  },
  zhixi: {
    text: '1956 年蓋的，早期是圖書館。名字紀念羅家倫（字志希），也是校內的歷史建築。',
    source: 'https://www.nccu.edu.tw/p/406-1000-21703,r17.php?Lang=zh-tw',
  },
  social_data: {
    text: '社會科學資料中心，收藏社會科學的研究資料。最早設在天放樓，後來搬到東校區的新館。',
    source: 'https://archive.lib.nccu.edu.tw/p/405-1003-3683,c232.php?Lang=zh-tw',
  },
  gym: {
    text: '新生訓練和畢業典禮都在這裡辦，禮堂有 5500 個座位，還有籃球場、桌球室和重量訓練室。',
    source: 'https://archive.lib.nccu.edu.tw/p/405-1003-3683,c232.php?Lang=zh-tw',
  },
  health: {
    text: '身心健康中心有衛生保健、心理諮商和資源教室。新生體檢要在開學一個月內做完喔！',
    source: 'https://osa.nccu.edu.tw/gb/31-physical-and-mental-health-center/文章-身心健康中心',
  },
  zhuangjing_n: {
    text: '莊敬四到八舍在 2021 年交給捷運局拆除，原地要蓋捷運環狀線的政大站。遊戲裡畫的是拆除前的樣子。',
    source: 'https://www.alumni.nccu.edu.tw/uploads/MyNCCU/VOL-10.pdf',
  },
  zhuangjing: {
    // TODO：待確認 每年哪幾舍給男生、女生住會變，這裡沒寫
    text: '莊敬宿舍住學士班同學，就在山下，上課走路很近。舍區的鍋爐傍晚開始燒熱水。',
    source: 'https://umicc.nccu.edu.tw/upload/74/doc/20965/112學年度學士班宿舍申請須知.pdf',
  },
  intl_down: {
    text: '國際大樓原本叫語視中心大樓，現在是華語文相關單位在用。後門有電梯，可以直達山上宿舍區。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/國際大樓',
  },

  // ---------- 山上 ----------
  ziqiang: {
    // TODO：待確認 每年新生區分在哪幾舍
    text: '自強宿舍有大一新生專區。九舍的英文名字叫 Hillside Learning Lodge。',
    source: 'https://umicc.nccu.edu.tw/upload/74/doc/20965/112學年度學士班宿舍申請須知.pdf',
  },
  zi10: {
    text: '自強十舍由 A 到 D 四棟組成，以前是碩博士的套房宿舍，現在低樓層也分給學士班同學住。',
    source: 'https://umicc.nccu.edu.tw/upload/74/doc/20965/112學年度學士班宿舍申請須知.pdf',
  },
  an9: {
    // TODO：待確認 只找到非官方文章；安九在自強九舍還是十舍，各說法不同
    text: '山上宿舍區的安九有食堂和福利社，自助餐、炸雞、滷味都有，福利社開到很晚。',
    source: 'https://uptogo.com.tw/?p=1145253',
  },
  intl_up: {
    text: '國際大樓的電梯，從這裡可以直接下到山下，不用爬好漢坡。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/國際大樓',
  },
  comm: {
    text: '傳播學院的大樓，有傳院劇場和傳院圖書館，地下室有政大之聲廣播電臺和電視攝影棚。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/傳播學院大樓',
  },
  arts: {
    text: '全校藝文表演和社團活動的大本營，大禮堂大約坐得下 1500 人，也有社團辦公室。',
    source: 'https://nccuwiki.lib.nccu.edu.tw/index.php/藝文中心',
  },
  jitao: {
    // TODO：待確認 樓名由來只找到非官方文章
    text: '歷史系和日文系的系辦都在季陶樓，樓名紀念戴季陶。',
    source: 'https://japanese.nccu.edu.tw/PageDoc?fid=2288',
  },
  daofan: {
    // TODO：待確認 樓名由來只找到非官方文章
    text: '外語學院的家：阿拉伯、土耳其、韓文、斯拉夫、歐文系都在這。樓名紀念張道藩。',
    source: 'https://foreign.nccu.edu.tw/en/?p=5507',
  },
};
