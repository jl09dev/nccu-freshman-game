import { guide, chapterGoals } from '../data/freshman_guide.js';
import { CHAPTERS } from '../data/quests.js';
import { state } from '../state.js';
import { el } from '../minigames/_common.js';

export function setupHandbook() {
  const book = document.getElementById('handbook');
  const search = document.getElementById('guide-search');
  const answers = document.getElementById('guide-answers');
  const route = document.getElementById('guide-route');
  function searchGuide() {
    const query = search.value.trim().toLowerCase();
    const matches = guide.filter(item => [item.topic, item.title, ...item.steps, item.office].join(' ').toLowerCase().includes(query));
    answers.replaceChildren(...matches.map(item => el('details', {},
      el('summary', {}, el('small', {}, item.topic), item.title),
      el('ol', {}, item.steps.map(step => el('li', {}, step))),
      el('a', { href: item.source, target: '_blank', rel: 'noopener noreferrer' }, item.office + ' ↗'))));
    if (!matches.length) answers.append(el('p', { role: 'status' }, '沒有找到相符問題。試試「選課」、「體檢」或「Moodle」。'));
  }
  function open() {
    const quests = state.data ? state.main() : [];
    route.replaceChildren(...Object.entries(chapterGoals).map(([number, goal]) => {
      const group = quests.filter(q => q.chapter === Number(number));
      const finished = group.filter(q => state.isDone(q.id)).length;
      const commute = state.data?.commuter && number === '2';
      return el('li', {}, el('b', {}, commute ? '第2章 通勤探路' : CHAPTERS[number].title), '　', commute ? '從下車地點走到學院，預留找教室的時間。' : goal,
        group.length ? el('small', {}, `已完成 ${finished} / ${group.length}`) : null);
    }));
    search.value = '';
    searchGuide();
    book.showModal();
    book.scrollTop = 0;
    document.getElementById('guide-close').focus();
  }
  for (const btn of document.querySelectorAll('[data-handbook]')) btn.onclick = open;
  document.getElementById('guide-close').onclick = () => book.close();
  search.oninput = searchGuide;
  // 讓手冊文字框與原生按鍵操作獨立於地圖快捷鍵。
  book.addEventListener('keydown', e => e.stopPropagation());
}
