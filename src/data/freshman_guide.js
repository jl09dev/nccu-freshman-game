// 依新生會問的問題整理；年度期限、課號和個人資格以官方公告為準。
const freshman = 'https://aca.nccu.edu.tw/zh/component/content/category/102-新生服務網';
const learning = 'https://osa.nccu.edu.tw/freshmen/新生秘笈/學習之旅';
const mis = 'https://mis2.nccu.edu.tw/Announcement/administration/學士班必修課選課須知-80247354';
const moodle = 'https://cc.nccu.edu.tw/p/426-1001-114.php?Lang=zh-tw';
const courses = 'https://aca.nccu.edu.tw/download/course/course_Q%26A.pdf';
const housing = 'https://osa.nccu.edu.tw/tw/住宿輔導組';
const health = 'https://osa.nccu.edu.tw/tw/身心健康中心/最新消息';

export const guide = [
  { topic: '報到', title: '有錄取通知了，第一個帳號去哪找？', steps: ['從新生服務網選「學士班」，查詢學號。', '回到同一專區辦資料維護與學歷驗證，把自己入學管道的文件及期限記下來。'], source: freshman, office: '教務處新生服務網' },
  { topic: '住宿', title: '填過宿舍申請，就能帶行李入住嗎？', steps: ['先看住宿組的新生公告，分清申請、分配結果、床位及入住報到。', '找到自己的舍別和床位後，記下報到地點、時間、應帶物品與消防演練安排。通勤同學可略過現實中的住宿手續。'], source: housing, office: '學務處住宿輔導組' },
  { topic: '選課', title: '資管大一的必修會全部出現在課表嗎？', steps: ['用自己的入學年度查商學院 → 資訊管理學系必修科目表。灌檔是學校先把部分課程排入個人課表。', '把必修表與個人課表逐門對照。缺了計算機概論等課，先看系上當屆選課須知，再查課號、開課系所與衝堂。'], source: mis, office: '資管系學士班必修選課說明（歷年範例）' },
  { topic: '選課', title: '追蹤了喜歡的課，怎麼知道有沒有選上？', steps: ['追蹤清單是候選課。開放登記時加入登記清單，設定志願序並儲存。', '分發後打開選課結果與個人課表。沒選上就查下一階段的加退選或遞補規定，最後再做選課確認。'], source: courses, office: '教務處選課問答' },
  { topic: '選課', title: '系必修、通識和學分有什麼差別？', steps: ['學分是完成課程後累計的修業單位。系必修是該系要求的科目，通識有另外的修習架構。', '同名課可能有不同課號或開課單位。用入學年度的必修科目表及通識架構確認能否採計，再排進課表。'], source: learning, office: '新生秘笈・學習之旅' },
  { topic: '註冊', title: '繳費單金額和預期不同，該先付嗎？', steps: ['核對身分、住宿費與減免。已申請住宿或減免時，等資料更新再確認金額。', '依當期公告繳費並留存憑證；入帳需要時間，再回系統核對註冊狀態。'], source: freshman, office: '教務處新生服務網' },
  { topic: '體檢', title: '錯過系上的體檢時段，還能怎麼辦？', steps: ['查身心健康中心當學年的學士班新生體檢須知，核對可用的補檢方式與期限。', '想繳交既有報告，先核對檢查日期、必備項目及繳交方式；無法如期完成時，提前聯絡中心。'], source: health, office: '身心健康中心公告' },
  { topic: '上課', title: '課表有課，Moodle 卻沒有，找誰？', steps: ['先回選課系統確認分發結果與班別，再問授課老師是否已開設 Moodle 課程。', '若老師已開課仍看不到，向電算中心說明學號、教師、課名與問題。作業上傳後回到該活動核對繳交狀態。'], source: moodle, office: '電算中心 Moodle 服務說明' },
  { topic: '通勤', title: '兩堂課只隔一節下課，我走得到嗎？', steps: ['從個人課表抄下兩堂課的教室與大樓，對照校區圖看看是否要上下山。', '第一天提早走一次，計入等車、樓梯與找教室的時間。需要無階梯路線時，出發前先確認電梯位置。'], source: 'https://osa.nccu.edu.tw/freshmen/新生秘笈/認識政大校園', office: '新生秘笈・認識校園' },
  { topic: '圖書館', title: '老師指定一本書，我該去商圖還是總圖？', steps: ['在圖書館館藏查詢輸入書名，記下館藏地、索書號與目前能否外借。', '帶學生證到列出的館舍；第一次借書前，依圖書館說明啟用借閱權限。'], source: 'https://osa.nccu.edu.tw/freshmen/新生秘笈/知識政大', office: '新生秘笈・圖書館資源' },
  { topic: '系辦', title: '修了同名課，怎麼確認能算資管必修？', steps: ['從資管系下載專區的「學士班 → 必修科目表」進入教務處查詢，選自己的入學年度。', '逐項核對課號、開課單位和附註。有疑問時，帶著入學年度、課號和授課系所問系辦。'], source: 'https://mis2.nccu.edu.tw/zh_tw/Download', office: '資管系學士班下載專區' },
  { topic: '網路', title: '到了教室，手機要連哪個網路？', steps: ['校內先找 nccu-wifi，依電算中心說明完成認證。', '需要跨校漫遊時，查 eduroam 的帳號格式與裝置設定。換手機時重新核對裝置資料。'], source: 'https://cc.nccu.edu.tw/p/426-1001-25.php', office: '電算中心無線網路服務' },
];

export const chapterGoals = {
  1: '查到自己的學號，分清報到和帳號開通。',
  2: '讀懂床位分配，找到住處並完成入住演練。',
  3: '從資管必修表排出課表，登記後再查分發。',
  4: '核對繳費與體檢，知道去哪確認辦理狀態。',
  5: '找到上課資源，能幫同學處理第一週的問題。',
};
