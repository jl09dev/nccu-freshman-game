// 小遊戲入口。現在每個都是「佔位版」，之後一個一個換成真正的小遊戲。
// 做好一個小遊戲時：在 MINIGAMES 裡把 placeholder 改成 run 函式，結束時呼叫 done(result)。

const MINIGAMES = {
  student_id: { title: '查詢學號', plan: '簡化示意版的學號查詢畫面：輸入資料 → 顯示學號 → 抄下來。' },
  open_mail: { title: '開通信箱', plan: '簡化示意版 iNCCU：個人設定 → 進階設定 → 開通 G suite / Microsoft。' },
  dorm_lottery: { title: '宿舍抽籤', plan: '排宿舍志願（自九、莊一、莊九、自十……），再抽籤看結果。' },
  course_select: {
    title: '一階選課',
    plan: '照真實選課系統做：查課 → 追蹤清單 → 登記清單 → 排志願序 → 儲存並執行 → 跟 NPC 同學搶課。（等你的截圖）',
  },
  register: { title: '註冊繳費', plan: '簡化示意版：確認繳費單 → 選繳費方式 → 完成註冊。' },
  health_check: { title: '新生體檢', plan: '在體檢站之間走動，照順序完成身高體重、視力、抽血。' },
  wifi: { title: '設定校園 wifi', plan: '簡化示意版：找到手機的 Wi-Fi 位址 → 填進 iNCCU 無線網卡設定。' },
  magpie: { title: '躲藍鵲', plan: '藍鵲從天上俯衝，左右閃避，撐過 15 秒（失敗就被叼走學生證）。' },
};

export class MinigameScene extends Phaser.Scene {
  constructor() {
    super('Minigame');
  }

  create({ id }) {
    const game = MINIGAMES[id] || { title: id, plan: '' };
    const box = document.getElementById('minigame');
    document.getElementById('mg-title').textContent = `🎮 ${game.title}`;
    document.getElementById('mg-plan').textContent = game.plan;
    box.hidden = false;

    const btn = document.getElementById('mg-done');
    btn.onclick = () => {
      box.hidden = true;
      this.done({ id, success: true });
    };
  }

  done(result) {
    this.scene.stop();
    this.scene.resume('World', result);
  }
}
