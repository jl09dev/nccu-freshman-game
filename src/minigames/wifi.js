// 設定校園網路（模擬練習）
// 照真的 iNCCU 畫面排版做：iNCCU 首頁 → 右上角「個人設定」→ 進階設定 →
// 無線網卡位址設定（登記 MAC，nccu-wifi 免登入）→ eduroam 服務（設密碼，一次 365 天）。
// 畫面上的姓名、學號、MAC 位址全是假的；不放學校 logo、不做真的密碼欄位。
import { el, button, howToPlay, hint, showResult, loadCss } from './_common.js';

// ---- 假資料 ----
const NAME = '王小政 (WANG XIAO ZHENG)';
const SID = '123456789'; // 示範學號
const PHONE_MAC = 'a4:83:e7:12:34:56'; // 示範手機的 Wi-Fi 位址
const MAX_MACS = 5; // iNCCU 最多可登記五組

const MAC_RE = /^([0-9a-f]{2}[:-]){5}[0-9a-f]{2}$/i;
const normMac = (s) => s.trim().toLowerCase().replace(/-/g, ':');

// 一年後的日期，格式跟真的畫面一樣：2027-10-6
function oneYearLater() {
  const d = new Date();
  d.setDate(d.getDate() + 365);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// 長得像網頁連結的按鈕（手機也好按）
function link(label, onclick, cls = '') {
  return el('button', { type: 'button', class: `wf-link ${cls}`, onclick }, label);
}

export function run(root, done) {
  loadCss(new URL('./wifi.css', import.meta.url));

  const s = {
    screen: 'intro',
    copied: false, // 有沒有記下手機的位址
    macs: [], // 已登記的網卡 { mac, note }
    eduroamQuiz: false, // 答對「密碼要不同」
    eduroamOn: false,
    expiry: '',
  };
  let returned = false;

  const STEPS = ['intro', 'phone', 'home', 'settings-mac', 'add', 'settings-edu', 'eduroam', 'check'];

  function go(screen) {
    s.screen = screen;
    render();
  }

  function oops(text) {
    root.querySelector('.mg-hint')?.remove();
    hint(root, text, 2600);
  }

  // 每個畫面上方的「目標」列
  function goal(text) {
    const n = STEPS.indexOf(s.screen) + 1;
    return el('div', { class: 'wf-goal', role: 'status' },
      el('span', { class: 'mg-sim-tag' }, '模擬練習'),
      el('span', { class: 'wf-step' }, `${n} / ${STEPS.length}`),
      el('b', {}, '目標：'), text);
  }

  // 假瀏覽器外框
  function browser(address, ...children) {
    return el('div', { class: 'wf-browser' },
      el('div', { class: 'wf-addr' }, el('span', { class: 'wf-lock' }, '🔒'), address, el('span', { class: 'wf-fake' }, '（模擬網址）')),
      el('div', { class: 'wf-page' }, ...children));
  }

  // ---------- 0. 兩種校園網路 ----------
  function intro() {
    return el('div', { class: 'wf-card' },
      goal('先認識政大的兩種無線網路'),
      el('div', { class: 'wf-net' },
        el('h3', {}, '📶 nccu-wifi'),
        el('p', {}, '連上後會跳出網頁，輸入 iNCCU 的帳號密碼就能上網。'),
        el('p', {}, '不想每次都登入？到 iNCCU 登記手機的 MAC 位址（無線網卡位址），之後就會自動連線。最多可登記五組。')),
      el('div', { class: 'wf-net' },
        el('h3', {}, '🌐 eduroam'),
        el('p', {}, '有些裝置怎麼樣都跳不出登入頁、不想查 MAC、或裝置超過五組時，用 eduroam 很方便。'),
        el('p', {}, '在 iNCCU 啟用一次可以用 365 天，到期後變更密碼就能再用 365 天。')),
      el('p', {}, '先來登記手機。第一步：找出手機的 Wi-Fi 位址。'),
      el('div', { class: 'mg-center' }, button('打開手機設定', () => go('phone'))));
  }

  // ---------- 1. 手機設定：找 Wi-Fi 位址 ----------
  // TODO：各家手機選單名稱不同，這裡是通用示意；有些手機預設用「私人／隨機位址」，要看連 nccu-wifi 時用的那組。
  function phone() {
    const row = (label, value, onclick) => el('button', { type: 'button', class: 'wf-row', onclick },
      el('span', {}, label), el('span', { class: 'wf-row-v' }, value));
    return el('div', {},
      goal('在手機的 nccu-wifi 設定裡，點「Wi-Fi 位址」把它記下來'),
      el('div', { class: 'wf-phone' },
        el('div', { class: 'wf-phone-top' }, '‹ Wi-Fi', el('b', {}, 'nccu-wifi')),
        row('自動加入', '開啟', () => oops('這是自動連線開關。要找的是「Wi-Fi 位址」。')),
        row('IP 位址', '10.0.12.34', () => oops('IP 位址每次連線可能會變。登記要用「Wi-Fi 位址」（MAC）。')),
        row('Wi-Fi 位址', PHONE_MAC.toUpperCase(), () => {
          s.copied = true;
          go('home');
        }),
        row('路由器', '10.0.0.1', () => oops('這是學校路由器的位址，不是你的手機。')),
        el('p', { class: 'wf-small' }, '這組位址是示範用的假資料。')));
  }

  // ---------- 2. iNCCU 首頁：找右上角「個人設定」 ----------
  function home() {
    const top = (label, fn) => link(label, fn || (() => oops('要登記裝置，請點右上角的「個人設定」。')), 'wf-toplink');
    return el('div', {},
      goal('在 iNCCU 首頁，點右上角的「個人設定」'),
      el('div', { class: 'wf-note' }, '📋 已記下：', el('code', {}, PHONE_MAC.toUpperCase())),
      browser('inccu.nccu.edu.tw',
        el('div', { class: 'wf-inccu-bar' },
          el('b', {}, `${NAME} 您好！`),
          top('登入資訊'), top('返回政大首頁'), top('說明'),
          top('個人設定', () => go('settings-mac')),
          top('登出', () => oops('先別登出，要去「個人設定」喔。'))),
        el('div', { class: 'wf-inccu-banner' },
          el('span', { class: 'wf-inccu-logo' }, 'iNCCU 愛政大'),
          el('span', { class: 'wf-inccu-school' }, '（模擬畫面）')),
        el('div', { class: 'wf-tabs' },
          el('span', { class: 'on' }, '小政的頁面1'), el('span', {}, '小政的頁面2'), el('span', { class: 'plain' }, '新增頁面')),
        el('div', { class: 'wf-inccu-body' },
          el('div', { class: 'wf-alert' }, el('b', {}, '【資安公告】'), '（模擬）請勿把帳號密碼告訴別人。'),
          el('div', { class: 'wf-box' },
            el('div', { class: 'wf-box-h' }, '校園新聞'),
            el('ul', {},
              ['（模擬）新生入學週活動開跑', '（模擬）總圖期末延長開放時間', '（模擬）社團博覽會在四維堂前登場'].map((t) =>
                el('li', {}, link(t, () => oops('新聞等等再看，先去右上角「個人設定」。')))))))));
  }

  // ---------- 3 / 5. 個人設定（四個區塊） ----------
  function settings() {
    const forMac = s.screen === 'settings-mac';
    const panel = (title, ...body) => el('section', { class: 'wf-panel' },
      el('h4', {}, title), el('div', { class: 'wf-panel-b' }, ...body));
    const notHere = () => oops(forMac
      ? '要登記手機，請到「進階設定」的「無線網卡位址設定」按「新增」。'
      : '接下來要啟用 eduroam，請到「進階設定」的「eduroam服務」按「進入」。');

    const macList = s.macs.map((m, i) => el('div', { class: 'wf-mac' },
      `第${i + 1}組 ${m.mac} `,
      '[', link('修改', () => oops('位址沒錯，不用修改。')), '|', link('刪除', () => oops('刪掉的話 nccu-wifi 又要登入了，先留著。')), ']',
      el('div', { class: 'wf-mac-note' }, `說明: ${m.note}`)));

    return el('div', {},
      goal(forMac
        ? '在「進階設定」找到「無線網卡位址設定」，按「新增」'
        : '登記好了！再到「進階設定」的「eduroam服務」按「進入」'),
      browser('inccu.nccu.edu.tw/個人設定',
        el('div', { class: 'wf-set-head' },
          el('span', { class: 'wf-set-tag' }, '設定'), el('span', { class: 'wf-small' }, '個人設定'),
          link('回愛政大首頁', () => oops(forMac ? '要登記的地方就在這一頁的「進階設定」。' : 'eduroam 也在這一頁的「進階設定」。'), 'wf-right')),
        el('div', { class: 'wf-set-name' }, `${NAME}的個人設定`),
        el('div', { class: 'wf-grid' },
          panel('個人基本資料', el('p', {}, '學生個人基本資料 [', link('編輯', notHere), ' ]')),
          panel('偏好設定',
            el('p', {}, '語言：中文 [', link('變更', notHere), ' ]'),
            el('p', {}, '自動登出時間：1 hour [', link('變更', notHere), ' ]')),
          panel('安全性', el('p', {}, '修改密碼 [', link('修改', () => oops('這次不用改 iNCCU 密碼。')), ']')),
          panel('進階設定',
            el('p', {}, `Google Workspace：${SID}@g.nccu.edu.tw [ 已啟用 ]`),
            el('p', {}, `Microsoft 365：${SID}@mail3.nccu.edu.tw [ `, link('啟用', notHere), ' ]'),
            el('p', { class: forMac ? 'wf-target' : '' }, '無線網卡位址設定：[',
              link('新增', () => {
                if (!forMac) return oops('這次登記一組就夠了，最多可以登記五組。');
                go('add');
              }, forMac ? 'wf-glow' : ''),
              ' |', link('說明', () => oops(`登記裝置的 MAC 位址後，連 nccu-wifi 就不用再網頁登入。最多 ${MAX_MACS} 組。`)), ' ]'),
            ...macList,
            el('p', { class: forMac ? '' : 'wf-target' }, 'eduroam服務：[',
              link('進入', () => {
                if (forMac) return oops('先登記手機（無線網卡位址設定 → 新增），再來啟用 eduroam。');
                go('eduroam');
              }, forMac ? '' : 'wf-glow'), ' ]')))));
  }

  // ---------- 4. 新增無線網卡位址 ----------
  // TODO：沒有「新增」之後那頁的截圖，欄位（位址、說明）是照列表畫面推測的。
  function add() {
    const macInput = el('input', { type: 'text', id: 'wf-mac', autocomplete: 'off', spellcheck: 'false', placeholder: 'xx:xx:xx:xx:xx:xx', maxlength: '17' });
    const noteInput = el('input', { type: 'text', id: 'wf-note', autocomplete: 'off', placeholder: '例如：我的手機', maxlength: '20' });
    const save = () => {
      const v = normMac(macInput.value);
      if (!v) return oops('位址還是空的。可以按「貼上記下的位址」。');
      if (!MAC_RE.test(v)) return oops('格式不對：要像 a4:83:e7:12:34:56，6 組、每組 2 個字。');
      if (v !== PHONE_MAC) return oops('跟手機上的 Wi-Fi 位址不一樣，再核對一次。');
      s.macs.push({ mac: v, note: noteInput.value.trim() || '' });
      go('settings-edu');
    };
    return el('div', {},
      goal('填入手機的 Wi-Fi 位址，再按「儲存」'),
      browser('inccu.nccu.edu.tw/無線網卡位址設定',
        el('div', { class: 'wf-form' },
          el('h4', {}, '新增無線網卡位址'),
          el('label', { for: 'wf-mac' }, '無線網卡位址'),
          macInput,
          el('div', { class: 'wf-row-btns' },
            button('貼上記下的位址', () => {
              macInput.value = PHONE_MAC;
              noteInput.focus();
            }, { ghost: true })),
          el('label', { for: 'wf-note' }, '說明（可不填）'),
          noteInput,
          el('p', { class: 'wf-small' }, `目前已登記 ${s.macs.length} / ${MAX_MACS} 組。`),
          el('div', { class: 'wf-row-btns' },
            button('儲存', save),
            button('取消', () => go('settings-mac'), { ghost: true })))));
  }

  // ---------- 6. eduroam（校務資訊系統） ----------
  function eduroam() {
    // 不做真的密碼欄位：用灰框表示，答對問題後才「填入示範密碼」
    const fakePw = () => el('div', { class: 'wf-pw' }, s.eduroamQuiz ? '●●●●●●●●（示範）' : '');
    const quiz = !s.eduroamQuiz
      ? el('div', { class: 'wf-quiz' },
        el('b', {}, '設密碼前想一想：eduroam 的密碼可以跟 iNCCU 一樣嗎？'),
        el('div', { class: 'wf-row-btns' },
          button('可以，比較好記', () => oops('不行喔！畫面上寫了：密碼需和 iNCCU 密碼「不同」。'), { ghost: true }),
          button('不行，要設不同的', () => {
            s.eduroamQuiz = true;
            render();
          }, { ghost: true })))
      : null;

    return el('div', {},
      goal(!s.eduroamQuiz
        ? '先回答下面的問題，再設定 eduroam 密碼'
        : !s.eduroamOn ? '密碼填好了，按「變更密碼」送出' : 'eduroam 啟用了！看一下有效期限'),
      browser('webapp.nccu.edu.tw/SSO2',
        el('div', { class: 'wf-sso-bar' }, `${NAME} 您好! 身分 ${SID} | English | 返回愛政大首頁 | 說明 | 登出`),
        el('div', { class: 'wf-sso-banner' }, el('small', {}, '國立政治大學'), el('b', {}, '校務資訊系統'), el('span', { class: 'wf-fake' }, '（模擬畫面）')),
        el('div', { class: 'wf-sso-tabs' },
          el('span', {}, '學生資訊系統'), el('span', {}, '教師資訊系統'), el('span', { class: 'on' }, '行政資訊系統'), el('span', {}, '行政管理系統')),
        el('div', { class: 'wf-crumb' }, '校務資訊系統 → 行政資訊系統 → 教學服務 → eduroam 國際無線網路漫遊服務'),
        el('div', { class: 'wf-edu' },
          el('div', { class: 'wf-edu-l' }, '你的eduroam帳號：'), el('div', {}, `${SID}@eduroam.nccu.edu.tw`),
          el('div', { class: 'wf-edu-l' }, '設定密碼：'), el('div', {}, fakePw(), el('span', { class: 'wf-warn' }, '密碼需和iNCCU密碼「不同」')),
          el('div', { class: 'wf-edu-l' }, '確認密碼：'), el('div', {}, fakePw()),
          el('div', { class: 'wf-edu-l' }, '密碼有效期限：'),
          el('div', { class: 'wf-expiry' }, s.eduroamOn ? `${s.expiry}，到期後只需「變更密碼」方可繼續使用本服務。` : '（尚未啟用）')),
        quiz,
        el('div', { class: 'mg-center' },
          s.eduroamOn
            ? button('知道了，下一步', () => go('check'))
            : el('button', {
              type: 'button',
              class: 'wf-sso-btn',
              onclick: () => {
                if (!s.eduroamQuiz) return oops('先回答上面的問題，再填密碼。');
                s.eduroamOn = true;
                s.expiry = oneYearLater();
                render();
              },
            }, '變更密碼')),
        s.eduroamOn ? el('p', { class: 'wf-ok' }, '✅ 已啟用！一次可以用 365 天。之後在手機選 eduroam，用上面的帳號和這組密碼登入。') : null));
  }

  // ---------- 7. 小測驗 ----------
  function check() {
    const right = () => {
      if (returned) return;
      showResult(root, {
        success: true,
        title: '校園網路設定完成',
        lines: [
          'nccu-wifi：連上後用 iNCCU 帳號密碼網頁登入；在 iNCCU 登記手機 MAC 位址之後就免登入（最多五組）。',
          '登記路徑：iNCCU → 右上角「個人設定」→ 進階設定 → 無線網卡位址設定 →「新增」。',
          'eduroam：同一區的「eduroam服務」→「進入」，設一組跟 iNCCU 不同的密碼。',
          'eduroam 一次可以用 365 天，到期後「變更密碼」就能再用 365 天。',
        ],
        onBack: () => {
          if (returned) return;
          returned = true;
          done({ success: true });
        },
      });
    };
    return el('div', { class: 'wf-card' },
      goal('最後一題'),
      el('p', {}, el('b', {}, `一年後（${s.expiry || '365 天後'}），eduroam 到期了，連不上。該怎麼辦？`)),
      el('div', { class: 'wf-row-btns col' },
        button('重新申請一個新帳號', () => oops('不用重新申請，帳號還是同一個。'), { ghost: true }),
        button('回到 eduroam 頁面「變更密碼」', right, { ghost: true }),
        button('改用 iNCCU 密碼登入 eduroam', () => oops('eduroam 密碼要跟 iNCCU 不同喔。'), { ghost: true })));
  }

  const SCREENS = { intro, phone, home, 'settings-mac': settings, add, 'settings-edu': settings, eduroam, check };

  function render() {
    root.replaceChildren(el('div', { class: 'wf' }, SCREENS[s.screen]()));
    root.scrollTop = 0;
    root.closest('#minigame')?.scrollTo?.(0, 0);
    if (s.screen === 'add') root.querySelector('#wf-mac')?.focus();
  }

  howToPlay(root, {
    title: '設定校園網路',
    sim: true,
    steps: [
      '認識 nccu-wifi 和 eduroam 兩種校園網路。',
      '在手機找到 Wi-Fi 位址，到 iNCCU 登記，nccu-wifi 就免登入。',
      '在 iNCCU 啟用 eduroam，記住密碼規則和有效期限。',
      '畫面照真的 iNCCU 排版，但名字、學號、位址都是假的。',
    ],
  }, render);
}
