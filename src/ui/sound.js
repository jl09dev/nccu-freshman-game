// 音效：用 Web Audio 現場合成的「嗶嗶」聲，不用音檔，也就不用管授權。
// 開關存在 localStorage 的 nccu-freshman-sound（跟遊戲存檔分開，不影響舊存檔）。
//
// 用法：import { play } from './sound.js'; play('quest');
// 有哪些聲音看下面的 SOUNDS。

const PREF = 'nccu-freshman-sound';

// 每個聲音是一串音符：[頻率 Hz, 長度 秒, 波形, 音量]
const SOUNDS = {
  talk: [[880, 0.035, 'square', 0.03]], // 對話換下一句
  quest: [
    [523, 0.09],
    [659, 0.09],
    [784, 0.16],
  ], // 完成任務
  badge: [
    [523, 0.09],
    [659, 0.09],
    [784, 0.09],
    [1047, 0.28],
  ], // 拿到徽章
  item: [
    [988, 0.07],
    [1319, 0.14],
  ], // 拿到道具
  warp: [
    [330, 0.07, 'triangle'],
    [494, 0.07, 'triangle'],
    [659, 0.11, 'triangle'],
  ], // 換地圖（好漢坡、電梯）
  locked: [
    [220, 0.12, 'sawtooth', 0.04],
    [196, 0.18, 'sawtooth', 0.04],
  ], // 被擋（例如沒體檢被停權）
  magpie: [
    [1480, 0.05, 'sawtooth', 0.035],
    [990, 0.07, 'sawtooth', 0.035],
    [1320, 0.11, 'sawtooth', 0.035],
  ], // 藍鵲叫（嘎——）
};

let ctx = null;
let on = readPref();

function readPref() {
  try {
    return localStorage.getItem(PREF) !== '0';
  } catch {
    return true;
  }
}

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function soundOn() {
  return on;
}

export function setSound(value) {
  on = value;
  try {
    localStorage.setItem(PREF, value ? '1' : '0');
  } catch {
    // 存不了就算了
  }
  if (value) play('item');
}

// 手機瀏覽器規定：使用者點過畫面或按過鍵之後才能出聲，所以第一次操作時先把聲音叫醒
export function unlockOnFirstInput() {
  const wake = () => {
    if (on) audio();
    window.removeEventListener('pointerdown', wake);
    window.removeEventListener('keydown', wake);
  };
  window.addEventListener('pointerdown', wake);
  window.addEventListener('keydown', wake);
}

export function play(name) {
  if (!on || !SOUNDS[name]) return;
  const a = audio();
  if (!a) return;
  let t = a.currentTime + 0.01;
  for (const [freq, len, type = 'square', vol = 0.05] of SOUNDS[name]) {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain);
    gain.connect(a.destination);
    osc.start(t);
    osc.stop(t + len + 0.02);
    t += len;
  }
}
