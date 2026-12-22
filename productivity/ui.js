/* ═══════════════════════════════════════════════════════════════════
   إنتاجيتي — طبقة التفاعل
   تُحمَّل أخيراً وتلفّ دوال التطبيق (render, openForm, save…) دون تغيير
   شكل البيانات ولا المزامنة. لإيقافها: احذف سطر ui.js من index.html.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const L = {
  ar: { find: 'بحث وأوامر', findPh: 'ابحث عن صفحة أو عادة أو مهمة…', pages: 'الصفحات', actions: 'أوامر', none: 'لا نتائج. جرّب كلمة أخرى.', add: 'إضافة', more: 'المزيد', home: 'الرئيسية', day: 'يومي', habits: 'العادات',
    qDay: 'مهمة لليوم', qTask: 'مهمة مشروع', qHabit: 'عادة', qExp: 'مصروف', qInc: 'دخل', qNote: 'ملاحظة', qIdea: 'فكرة', qFocus: 'مؤقت تركيز', whatAdd: 'ماذا تضيف؟', taskQ: 'ما المهمة؟',
    deleted: 'تم الحذف', undo: 'تراجع', restored: 'تمت الاستعادة', next: 'الخطوة التالية', doneBtn: 'تم', summit: 'وصلت إلى القمة', summitSub: 'أنهيت كل خطوات اليوم', startDay: 'أضف خطوات روتينك ليظهر مسارك', addSteps: 'إضافة خطوات',
    todayTasks: 'مهام اليوم', week: 'هذا الأسبوع', streak: 'أفضل سلسلة', avg: 'متوسط الأسبوع', days: 'يوم', theme: 'تبديل المظهر', focus: 'تركيز', rest: 'راحة', focusDone: 'انتهت جولة التركيز', restDone: 'انتهت الراحة، عُد للتركيز', markDone: 'أنجزت المهمة', startRest: 'راحة 5 دقائق', pause: 'إيقاف مؤقت', resume: 'متابعة', stop: 'إنهاء', focusOn: 'ابدأ التركيز على', mins: 'المدة بالدقائق', onWhat: 'على ماذا ستركز؟', start: 'ابدأ', tasks: 'المهام', notes: 'الملاحظات', projects: 'المشاريع', goals: 'الأهداف', tip: 'نصيحة أخرى', trail: 'مسار اليوم', close: 'إغلاق' },
  fr: { find: 'Rechercher', findPh: 'Une page, une habitude, une tâche…', pages: 'Pages', actions: 'Actions', none: 'Aucun résultat. Essayez un autre mot.', add: 'Ajouter', more: 'Plus', home: 'Accueil', day: 'Ma journée', habits: 'Habitudes',
    qDay: 'Tâche du jour', qTask: 'Tâche de projet', qHabit: 'Habitude', qExp: 'Dépense', qInc: 'Revenu', qNote: 'Note', qIdea: 'Idée', qFocus: 'Minuteur', whatAdd: 'Que voulez-vous ajouter ?', taskQ: 'Quelle tâche ?',
    deleted: 'Supprimé', undo: 'Annuler', restored: 'Restauré', next: 'Prochaine étape', doneBtn: 'Fait', summit: 'Sommet atteint', summitSub: 'Toutes les étapes du jour sont faites', startDay: 'Ajoutez des étapes à votre routine pour tracer le sentier', addSteps: 'Ajouter des étapes',
    todayTasks: 'Tâches du jour', week: 'Cette semaine', streak: 'meilleure série', avg: 'moyenne de la semaine', days: 'jours', theme: 'Changer de thème', focus: 'Concentration', rest: 'Pause', focusDone: 'Session terminée', restDone: 'Pause terminée, on reprend', markDone: 'Tâche faite', startRest: 'Pause de 5 min', pause: 'Pause', resume: 'Reprendre', stop: 'Arrêter', focusOn: 'Se concentrer sur', mins: 'Durée en minutes', onWhat: 'Sur quoi vous concentrer ?', start: 'Démarrer', tasks: 'Tâches', notes: 'Notes', projects: 'Projets', goals: 'Objectifs', tip: 'Autre conseil', trail: 'Sentier du jour', close: 'Fermer' },
  en: { find: 'Search', findPh: 'Find a page, habit or task…', pages: 'Pages', actions: 'Actions', none: 'No results. Try another word.', add: 'Add', more: 'More', home: 'Home', day: 'My day', habits: 'Habits',
    qDay: 'Task for today', qTask: 'Project task', qHabit: 'Habit', qExp: 'Expense', qInc: 'Income', qNote: 'Note', qIdea: 'Idea', qFocus: 'Focus timer', whatAdd: 'What do you want to add?', taskQ: 'What is the task?',
    deleted: 'Deleted', undo: 'Undo', restored: 'Restored', next: 'Next step', doneBtn: 'Done', summit: 'You reached the summit', summitSub: 'Every step of the day is done', startDay: 'Add steps to your routine to draw your trail', addSteps: 'Add steps',
    todayTasks: 'Today’s tasks', week: 'This week', streak: 'best streak', avg: 'week average', days: 'days', theme: 'Switch theme', focus: 'Focus', rest: 'Break', focusDone: 'Focus session finished', restDone: 'Break over, back to focus', markDone: 'Task done', startRest: '5 min break', pause: 'Pause', resume: 'Resume', stop: 'Stop', focusOn: 'Focus on', mins: 'Length in minutes', onWhat: 'What will you focus on?', start: 'Start', tasks: 'Tasks', notes: 'Notes', projects: 'Projects', goals: 'Goals', tip: 'Another tip', trail: 'Today’s trail', close: 'Close' }
};
const u = k => (L[lang] || L.ar)[k] || k;
const rtl = () => LANGS[lang].dir === 'rtl';
Object.assign(ICONS, {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', chev: '<path d="M6 9l6 6 6-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>', moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  play: '<path d="M8 5.5v13l10-6.5z"/>', pause: '<path d="M9 6v12M15 6v12"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>'
});
const el = (html, parent = document.body) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return parent.appendChild(d.firstChild); };

/* ───────── إشعار ───────── */
let toastEl = null, toastT = 0;
function toast(msg, btns = [], ms = 4000) {
  hideToast(); toastEl = el(`<div class="ui-toast" role="status" style="--ms:${ms}ms"><span>${esc(msg)}</span></div>`);
  btns.forEach(([label, fn]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { hideToast(); fn(); }; toastEl.appendChild(b); });
  toastT = setTimeout(hideToast, ms);
}
function hideToast() { clearTimeout(toastT); if (toastEl) toastEl.remove(); toastEl = null; undoTok = null; }

/* ───────── تراجع بعد الحذف ─────────
   نعيد فقط الأقسام التي غيّرها الحذف، ويُلغى الزر عند أي حفظ لاحق
   حتى لا يمحو التراجع عملاً أحدث منه. */
let undoTok = null, saves = 0;
const save0 = save;
save = function (...a) { saves++; if (undoTok && saves !== undoTok.n) hideToast(); return save0(...a); };
async function withUndo(fn) {
  const before = {}; for (const k of Object.keys(S)) before[k] = JSON.stringify(S[k]);
  const r = fn(), err = r && r.then ? await r : r; if (err) return err;
  const changed = Object.keys(before).filter(k => k !== 'ts' && JSON.stringify(S[k]) !== before[k]);
  if (!changed.length) return;
  toast(u('deleted'), [[u('undo'), () => { changed.forEach(k => { S[k] = JSON.parse(before[k]); }); save(); render(); toast(u('restored'), [], 2200); }]], 8000);
  undoTok = { n: saves };
}
const delDayTask0 = delDayTask;
delDayTask = function (dk, id) { withUndo(() => { delDayTask0(dk, id); }); };
let returnTo = null;
const openForm0 = openForm;
openForm = function (o) {
  returnTo = document.activeElement;
  if (o && o.danger && o.submit === t('delete')) {
    const inner = o.onSubmit;
    o = { ...o, onSubmit: v => withUndo(() => inner(v)) };
  }
  return openForm0(o);
};
const closeModal0 = closeModal;
closeModal = function () { const had = $('modalRoot').innerHTML; closeModal0(); if (had && returnTo && returnTo.isConnected) returnTo.focus({ preventScroll: true }); returnTo = null; };

/* ───────── الرسم: نحرّك ما تغيّر فقط ───────── */
const main = () => $('main'), CHK = '[aria-checked]:not(.wp):not(.tile)';
function shot() {
  const m = main(); if (!m || !m.children.length) return null;
  const a = document.activeElement;
  return { page, h: m.querySelectorAll('.bar > div').length,
    bars: [...m.querySelectorAll('.bar > div')].map(b => b.style.width),
    arcs: [...m.querySelectorAll('.donut circle:nth-child(2)')].map(c => c.getAttribute('stroke-dasharray')),
    kpi: [...m.querySelectorAll('.kpi')].map(k => k.textContent.trim()),
    chk: [...m.querySelectorAll(CHK)].map(c => c.getAttribute('aria-checked')),
    cards: new Map([...m.querySelectorAll('.kcard[data-id]')].map(c => [c.dataset.id, c.getBoundingClientRect()])),
    focus: a && a.tagName === 'BUTTON' && m.contains(a) ? [a.getAttribute('onclick'), a.getAttribute('aria-label')] : null };
}
function play(b) {
  const m = main(); if (!b || b.page !== page) return;
  if (b.focus && document.activeElement === document.body) { const x = [...m.querySelectorAll('button')].find(q => q.getAttribute('onclick') === b.focus[0] && q.getAttribute('aria-label') === b.focus[1]); if (x) x.focus({ preventScroll: true }); }
  if (RM || m.classList.contains('anim')) return;
  const o = { duration: 650, easing: 'cubic-bezier(.2,.75,.25,1)' };
  const same = (sel, old, f) => { const n = [...m.querySelectorAll(sel)]; if (n.length === old.length) n.forEach((x, i) => f(x, old[i])); };
  same('.bar > div', b.bars, (x, w) => { if (w && x.style.width !== w) x.animate([{ width: w }, { width: x.style.width }], o); });
  same('.donut circle:nth-child(2)', b.arcs, (x, d) => { const n = x.getAttribute('stroke-dasharray'); if (d && n !== d) x.animate([{ strokeDasharray: d }, { strokeDasharray: n }], o); });
  same(CHK, b.chk, (x, c) => { if (c === 'false' && x.getAttribute('aria-checked') === 'true') x.classList.add('just'); });
  same('.kpi', b.kpi, (x, old) => { const re = /^(\d+)(%|\/\d+)?$/, p = old.match(re), n = x.textContent.trim().match(re); if (!p || !n || x.children.length || p[1] === n[1]) return; count(x, +p[1], +n[1], n[2] || ''); });
  m.querySelectorAll('.kcard[data-id]').forEach(c => { const r = b.cards.get(c.dataset.id); if (!r) return; const q = c.getBoundingClientRect(), dx = r.left - q.left, dy = r.top - q.top; if (Math.abs(dx) + Math.abs(dy) > 2) c.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { ...o, duration: 420 }); });
}
function count(x, a, b, suf) { const t0 = performance.now(); const f = n => { const p = Math.min(1, (n - t0) / 500); x.textContent = Math.round(a + (b - a) * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1 && x.isConnected) requestAnimationFrame(f); }; f(t0); }

/* ───────── الشريط الجانبي وشريط الهاتف ───────── */
const shutGroups = () => { try { return JSON.parse(ls.get('ps_nav_shut')) || []; } catch (e) { return []; } };
function dressNav() {
  const sb0 = $('sidebar'), nav = sb0.querySelector('.nav'); if (!nav) return;
  const shut = shutGroups(), labels = [...nav.querySelectorAll('.nav-label')];
  labels.forEach((lb, i) => {
    const key = (NAV[i] || [])[0], b = document.createElement('button'), box = document.createElement('div'), inner = document.createElement('div');
    let n = lb.nextElementSibling; while (n && n.classList.contains('nav-item')) { const q = n.nextElementSibling; inner.appendChild(n); n = q; }
    const closed = shut.includes(key) && !inner.querySelector('.active');
    b.type = 'button'; b.className = 'nav-label'; b.innerHTML = `<span>${lb.textContent}</span>${ic('chev')}`; b.setAttribute('aria-expanded', String(!closed));
    box.className = 'nav-group' + (closed ? ' shut' : ''); box.appendChild(inner);
    b.onclick = () => { const c = box.classList.toggle('shut'); b.setAttribute('aria-expanded', String(!c)); const s = new Set(shutGroups()); c ? s.add(key) : s.delete(key); ls.set('ps_nav_shut', JSON.stringify([...s])); };
    lb.replaceWith(b, box);
  });
  const f = document.createElement('button'); f.type = 'button'; f.className = 'ui-find'; f.innerHTML = `${ic('search')}<span>${u('find')}</span><kbd>Ctrl K</kbd>`; f.onclick = palette; nav.before(f);
  const out = sb0.querySelector('.user-chip .icon-btn'), th = document.createElement('button');
  th.type = 'button'; th.className = 'icon-btn ui-theme'; th.setAttribute('aria-label', u('theme')); th.title = u('theme'); th.innerHTML = ic(theme === 'light' ? 'moon' : 'sun'); th.onclick = () => setTheme(theme === 'light' ? 'dark' : 'light'); if (out) out.before(th);
}
function dressTabs() {
  let v = document.querySelector('.side-veil'); if (!v) { v = document.createElement('div'); v.className = 'side-veil'; v.onclick = () => $('sidebar').classList.remove('open'); $('sidebar').after(v); }
  let b = document.querySelector('.tabs'); if (!b) { b = document.createElement('nav'); b.className = 'tabs'; $('app').appendChild(b); }
  const tab = (p, i, l) => `<button type="button" class="${page === p ? 'on' : ''}" ${page === p ? 'aria-current="page"' : ''} data-p="${p}">${ic(i)}${l}</button>`;
  b.innerHTML = tab('dashboard', 'dashboard', u('home')) + tab('daily', 'daily', u('day')) + `<button type="button" class="plus" aria-label="${u('add')}">${ic('plus')}</button>` + tab('habits', 'habits', u('habits')) + `<button type="button" data-more>${ic('menu')}${u('more')}</button>`;
  b.querySelectorAll('[data-p]').forEach(x => x.onclick = () => go(x.dataset.p)); b.querySelector('.plus').onclick = quickAdd; b.querySelector('[data-more]').onclick = () => $('sidebar').classList.add('open');
}
const slide = r => { const mn = +r.min || 0, mx = +r.max || 100; r.style.setProperty('--rp', (r.value - mn) / (mx - mn) * 100 + '%'); if (r.style.accentColor) r.style.setProperty('--rc', r.style.accentColor); };
document.addEventListener('input', e => { if (e.target.type === 'range') slide(e.target); }, true);

let navPage = null;
const render0 = render;
render = function () {
  if (!user || !S) return render0();
  const b = shot(), nav = $('sidebar').querySelector('.nav'), top = nav ? nav.scrollTop : 0;
  render0(); dressNav(); dressTabs();
  const n2 = $('sidebar').querySelector('.nav'); if (n2) { n2.scrollTop = top; if (!nav || navPage !== page) { navPage = page; const a = n2.querySelector('.active'); if (a) a.scrollIntoView({ block: 'nearest' }); } }
  main().querySelectorAll('input[type=range]').forEach(slide);
  if (page === 'dashboard') mountAscent();
  play(b); drawFocus();
};
const setTheme0 = setTheme;
setTheme = function (th) {
  if (RM || !document.startViewTransition || th === theme) return setTheme0(th);
  const { x, y } = lastPt, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => setTheme0(th)).ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'cubic-bezier(.3,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
};

/* ───────── مشهد الصعود ───────── */
const clock = i => (i.part === 'evening' && i.time < '04:00' ? '3' : '') + i.time;
function steps() {
  const k = today(), log = S.routineLog[k] || [];
  const r = ['morning', 'evening'].flatMap(part => S.routine[part].map(i => ({ ...i, part }))).sort((a, b) => clock(a) < clock(b) ? -1 : 1)
    .map(i => ({ id: i.id, time: i.time, key: clock(i), name: `${i.emoji || ''} ${i.task}`.trim(), on: log.includes(i.id), kind: 'r' }));
  const all = [...r, ...dayTasks(k).map(x => ({ id: x.id, time: '', key: '', name: x.title, on: !!x.done, kind: 't' }))];
  return [...all.filter(s => s.on), ...all.filter(s => !s.on)];           // ما أُنجز خلفك، وما بقي أمامك
}
function nextStep(st) {
  const n = new Date(Date.now() - 45 * 6e4), hm = `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`;
  return st.find(s => !s.on && s.kind === 'r' && s.key >= hm) || st.find(s => !s.on && s.kind === 't') || st.find(s => !s.on);
}
function doStep(s) {
  const was = s.on; selDay = null;
  if (s.kind === 'r') toggleRoutine(s.id); else toggleDayTask(today(), s.id);
  if (!was && steps().every(x => x.on)) confetti(70);
}
const SKY = {
  dawn: ['#33285e', '#b0617f', '#ffc08a', ['#8a5f8c', '#5f4579', '#3b2d5c', '#211b40']],
  day: ['#285694', '#6ba0d2', '#d9e6ea', ['#8fabc9', '#5f82aa', '#3a5a85', '#223a60']],
  dusk: ['#2a2150', '#94487c', '#f79a68', ['#8c4f80', '#5e3870', '#392754', '#201938']],
  night: ['#0f1030', '#23235a', '#4a4384', ['#3a3872', '#2b2a5c', '#1e1d46', '#131230']]
};
const phaseOf = h => h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 16.5 ? 'day' : h >= 16.5 && h < 19.5 ? 'dusk' : 'night';
let climbed = null, ascRaf = 0;
const ascHTML = () => {
  const hr = new Date().getHours(), g = hr >= 5 && hr < 12 ? 'gMorning' : hr >= 12 && hr < 17 ? 'gAfternoon' : hr >= 17 && hr < 22 ? 'gEvening' : 'gNight', yd = yData(curYear()), tp = tipOfDay(), ins = insights();
  return `<section class="asc" id="asc" aria-label="${u('trail')}"><div class="asc-sky"></div><div class="asc-top"><h1 class="asc-hi">${t(g)}</h1><div class="asc-date">${fmt(new Date(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>${yd.word ? `<div class="asc-word">« ${esc(yd.word)} »</div>` : ''}<div id="ascNext"></div></div><div class="asc-sum num" id="ascPct"></div><div class="asc-tip" id="ascTip"></div></section>
  <div class="asc-foot"><div class="asc-tipday" id="tipBox"><span class="tip-cat hidden"></span><button class="icon-btn" onclick="nextTip()" title="${u('tip')}" aria-label="${u('tip')}">${ic('ideas')}</button><p class="tip-txt">${esc(tp.text)}</p></div>${ins.length ? `<div class="asc-ins">${ins.map(([e, x, fn]) => `<button onclick="${fn}">${e} ${esc(x)}</button>`).join('')}</div>` : ''}</div>`;
};
function mountAscent() {
  const box = $('asc'); if (!box) return; cancelAnimationFrame(ascRaf);
  const W = box.clientWidth, H = box.clientHeight, small = W < 620, st = steps(), done = st.filter(s => s.on).length, p = st.length ? done / st.length : 0, nx = nextStep(st), R = rtl();
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60, ph = phaseOf(h), [c0, c1, c2, hills] = SKY[ph];
  const X = x => (R ? W - x : x), base = H - (small ? 34 : 46);          // نحسب من اليسار ثم نعكس للعربية
  /* الحافة الأمامية هي المسار نفسه */
  const A = [small ? 14 : 34, base], Z = small ? [W * .8, H * .53] : [W * .86, 96];
  const pt = q => { const e = Math.pow(q, 1.75), x = A[0] + (Z[0] - A[0]) * q, wob = Math.sin(q * 15) * 7 * Math.sin(q * Math.PI) + Math.sin(q * 31) * 3 * Math.sin(q * Math.PI); return [x, A[1] + (Z[1] - A[1]) * e + wob]; };
  const N = 90, ridge = [...Array(N + 1)].map((_, i) => pt(i / N)), P = ridge.map(([x, y]) => `${X(x).toFixed(1)},${y.toFixed(1)}`);
  let sd = 11; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const range = (y0, amp, col, d) => { const n = 9, a = [...Array(n + 1)].map((_, i) => [W * i / n, y0 - amp * (.25 + .75 * rnd()) * (i % 2 ? 1 : .35)]); return `<g class="lay" data-d="${d}"><path d="M-40,${H} L-40,${y0} ${a.map(([x, y]) => `L${x.toFixed(0)},${y.toFixed(0)}`).join(' ')} L${W + 40},${y0} L${W + 40},${H} Z" fill="${col}"/></g>`; };
  const day = h >= 6 && h < 19, q = day ? (h - 6) / 13 : ((h + 5) % 24) / 11, sx = W * (.5 + (R ? -1 : 1) * (.02 + .2 * (q - .5))), sy = (small ? H * .5 : H * .44) - Math.sin(q * Math.PI) * H * (small ? .1 : .28);
  const stars = ph === 'night' ? [...Array(small ? 40 : 90)].map(() => `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * H * .6).toFixed(0)}" r="${(rnd() * 1.1 + .4).toFixed(1)}" fill="#fff" opacity="${(rnd() * .6 + .25).toFixed(2)}"/>`).join('') : '';
  const at = i => pt(st.length ? (i + 1) / st.length : 1), zx = X(Z[0]), zy = Z[1];
  const fall = [[Z[0] + W * .03, zy + 34], [Z[0] + W * .07, zy + 62], [W + 60, zy + (small ? 90 : 150)]].map(([x, y]) => `${X(x)},${y}`).join(' L');
  box.querySelector('.asc-sky').innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="false"><defs><linearGradient id="aSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset=".48" stop-color="${c1}"/><stop offset=".8" stop-color="${c2}"/></linearGradient><linearGradient id="aFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hills[2]}"/><stop offset="1" stop-color="${hills[3]}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#aSky)"/>${stars}<g class="lay" data-d="3"><circle cx="${sx}" cy="${sy}" r="${small ? 20 : 30}" fill="${day ? '#ffe9bf' : '#e9e6ff'}"/>${day ? '' : `<circle cx="${sx + 11}" cy="${sy - 7}" r="${small ? 17 : 26}" fill="${c0}"/>`}</g>
    ${range(H * (small ? .78 : .74), H * .2, hills[0], 6)}${range(H * .86, H * .19, hills[1], 11)}
    <path d="M${X(-60)},${H + 4} L${X(-60)},${A[1] + 4} L${P.join(' L')} L${fall} L${X(W + 60)},${H + 4} Z" fill="url(#aFront)"/>
    <path d="M${P.join(' L')}" fill="none" stroke="#ffffff6b" stroke-width="2.5" stroke-dasharray="1 8" stroke-linecap="round"/>
    <path id="ascLit" d="M${P.join(' L')}" fill="none" stroke="#ffa95c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="0 2"/>
    <line x1="${zx}" y1="${zy}" x2="${zx}" y2="${zy - 40}" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path class="asc-flag" style="transform-origin:${R ? 'left' : 'right'} center" d="M${zx},${zy - 40} l${R ? 30 : -30},9 l${R ? -30 : 30},10 Z" fill="${p >= 1 ? '#6fdcab' : '#ffa95c'}"/>
    ${st.map((s, i) => { const [x, y] = at(i); return `<g class="wp ${s.on ? 'on' : ''} ${s === nx ? 'nx' : ''}" data-i="${i}" data-id="${esc(s.id)}" ${small ? 'aria-hidden="true"' : `role="checkbox" tabindex="0" aria-checked="${s.on}" aria-label="${esc((s.time + ' ' + s.name).trim())}"`}><circle cx="${X(x)}" cy="${y}" r="17" fill="transparent"/><circle class="ring" cx="${X(x)}" cy="${y}" r="6.5"/></g>`; }).join('')}
    <g id="ascMe" style="pointer-events:none"><circle r="15" fill="#ffa95c" opacity=".35"/><circle r="8.5" fill="#fff"/><circle r="4" fill="#d2600f"/></g></svg>`;
  $('ascPct').textContent = Math.round(p * 100) + '%'; $('ascPct').style.cssText = `left:${zx}px;top:${zy - (small ? 76 : 84)}px`;
  $('ascNext').innerHTML = !st.length ? `<div class="asc-next"><div style="flex:1"><b>${u('startDay')}</b></div><button class="btn btn-primary" onclick="go('daily')">${u('addSteps')}</button></div>`
    : nx ? `<div class="asc-next"><button class="asc-do" aria-label="${u('doneBtn')}: ${esc(nx.name)}" title="${u('doneBtn')}">${ic('tick')}</button><div style="min-width:0"><small class="num">${u('next')}${nx.time ? ' ' + esc(nx.time) : ''}</small><b>${esc(nx.name)}</b></div></div>`
    : `<div class="asc-next"><div><b>${u('summit')}</b><small>${u('summitSub')}</small></div></div>`;
  const btn = box.querySelector('.asc-do'); if (btn) btn.onclick = () => { doStep(nx); const b = document.querySelector('.asc-do'); if (b) b.focus({ preventScroll: true }); };
  /* المتسلّق يمشي من موضعه السابق إلى الجديد */
  const lit = $('ascLit'), me = $('ascMe'), len = lit.getTotalLength(), cum = [0]; for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(ridge[i][0] - ridge[i - 1][0], ridge[i][1] - ridge[i - 1][1]));
  const put = v => { const f = Math.max(0, Math.min(1, v)) * N, i = Math.min(N - 1, Math.floor(f)), [x, y] = pt(f / N), l = (cum[i] + (cum[i + 1] - cum[i]) * (f - i)) / (cum[N] || len); me.setAttribute('transform', `translate(${X(x)},${y})`); lit.setAttribute('stroke-dasharray', `${l} 2`); lit.style.opacity = v > .001 ? 1 : 0; };
  const from = climbed === null ? 0 : climbed; climbed = p;
  if (RM || from === p) put(p); else { const t0 = performance.now(), d = 500 + 1100 * Math.abs(p - from); put(from); const f = n => { if (!me.isConnected) return; const k = Math.min(1, (n - t0) / d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; put(from + (p - from) * e); if (k < 1) ascRaf = requestAnimationFrame(f); }; ascRaf = requestAnimationFrame(f); }
  const tip = $('ascTip');
  box.querySelectorAll('.wp').forEach(g => {
    const s = st[+g.dataset.i], [x, y] = at(+g.dataset.i);
    const on = () => { tip.innerHTML = `${s.time ? `<small class="num">${esc(s.time)}</small>` : ''}${esc(s.name)}`; const hw = tip.offsetWidth / 2 + 8; tip.style.left = Math.max(hw, Math.min(W - hw, X(x))) + 'px'; tip.style.top = y + 'px'; tip.classList.add('on'); }, off = () => tip.classList.remove('on');
    g.onpointerenter = g.onfocus = on; g.onpointerleave = g.onblur = off;
    const act = () => { const kb = g.matches(':focus-visible'); doStep(s); if (kb) { const n = document.querySelector(`.wp[data-id="${CSS.escape(s.id)}"]`); if (n) n.focus({ preventScroll: true }); } };
    g.onclick = act; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } };
  });
  if (!RM) { box.onpointermove = e => { if (e.pointerType !== 'mouse') return; const r = box.getBoundingClientRect(), f = (e.clientX - r.left) / r.width - .5; box.querySelectorAll('.lay').forEach(l => { l.style.transform = `translateX(${(-f * l.dataset.d * 2).toFixed(1)}px)`; }); }; box.onpointerleave = () => box.querySelectorAll('.lay').forEach(l => { l.style.transform = ''; }); }
}
let rz = 0, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(() => { if (user && S && page === 'dashboard') mountAscent(); }, 150); });

/* ───────── اللوحة ───────── */
function tileHTML(h, k) {
  const sc = habitScore(k, h), st = streak(h.id), wk = [...Array(7)].map((_, i) => habitDone(dkey(addDays(new Date(), i - 6)), h.id));
  return `<button type="button" class="tile ${habitDone(k, h.id) ? 'on' : ''}" style="--c:${esc(h.color)}" data-h="${esc(h.id)}" role="checkbox" aria-checked="${habitDone(k, h.id)}" onclick="toggleHabit('${h.id}','${k}')"><span class="te">${esc(h.emoji)}</span><span class="tn">${esc(h.name)}</span><span class="tw">${wk.map(y => `<i class="${y ? 'y' : ''}"></i>`).join('')}<span class="num">${sc > 0 && sc < 1 ? '½' : st ? `${st} ${u('days')}` : ''}</span></span></button>`;
}
const taskRow = (x, k) => `<div class="row"><button class="check ${x.done ? 'on' : ''}" onclick="toggleDayTask('${k}','${x.id}')" role="checkbox" aria-checked="${!!x.done}" aria-label="${esc(x.title)}">${x.done ? '✓' : ''}</button><span class="row-main row-title ${x.done ? 'done' : ''}">${esc(x.title)}</span>${x.done ? '' : `<button class="icon-btn play" onclick="ui.focusTask('${x.id}')" title="${u('focus')}" aria-label="${u('focusOn')} ${esc(x.title)}">${ic('timer')}</button>`}<button class="icon-btn danger" onclick="delDayTask('${k}','${x.id}')" aria-label="${t('delete')}">${ic('trash')}</button></div>`;
PAGES.dashboard = function () {
  const k = today(), ws = weekStart(new Date()), wd = [...Array(7)].map((_, i) => addDays(ws, i)), past = wd.map(dkey).filter(d => d <= k && d >= S.start), dt = dayTasks(k);
  const heat = [...Array(35)].map((_, i) => { const d = addDays(new Date(), i - 34), p = habitPct(dkey(d)); return `<div class="${p ? 'l' + Math.ceil(p / 25) : ''}" title="${fmt(d, { day: 'numeric', month: 'short' })}: ${p}%"></div>`; }).join('');
  const habits = card(t('todayHabits'), S.habits.length ? `<div class="tiles">${S.habits.map(h => tileHTML(h, k)).join('')}</div>` : `<div class="empty">${t('noHabits')}<div style="margin-top:12px"><button class="btn btn-primary" onclick="addHabit()">${ic('plus')}${t('addHabit')}</button></div></div>`, `<span style="display:flex;gap:12px;align-items:center"><b class="num">${habitsDoneCount(k)}/${S.habits.length}</b><button class="link" onclick="go('habits')">${t('all')}</button></span>`);
  const tasks = card(u('todayTasks'), (dt.length ? dt.map(x => taskRow(x, k)).join('') : `<div class="empty" style="padding:14px">${t('noDayTasks')}</div>`) + `<form class="addline" onsubmit="event.preventDefault();ui.addToday(this.firstElementChild.value)"><input type="text" id="dashTask" maxlength="120" placeholder="${t('dayTaskPh')}" aria-label="${t('dayTaskPh')}"><button class="btn btn-primary" aria-label="${t('add')}">${ic('plus')}</button></form>`, `<b class="num">${dt.filter(x => x.done).length}/${dt.length}</b>`);
  const week = card(u('week'), `<div class="donuts">${wd.map((d, i) => { const dk = dkey(d), fut = dk > k; return `<div style="text-align:center">${donut(fut ? 0 : habitPct(dk), dk === k ? 'var(--accent)' : 'var(--green)', 66, 13, fut ? '—' : null)}<div style="font-size:12px;margin-top:6px;${dk === k ? 'color:var(--accent);font-weight:600' : 'color:var(--muted)'}">${fmt(d, { weekday: 'short' })}</div></div>`; }).join('')}</div>`, `<div class="facts"><span><b class="num">${bestStreak()}</b>${u('streak')}</span><span><b class="num">${avgPct(past)}%</b>${u('avg')}</span></div>`);
  const mood = card(t('mood'), `<div class="mood">${MOODS.map((m, i) => `<button class="${S.mood[k] === i ? 'on' : ''}" onclick="setMood(${i})" aria-pressed="${S.mood[k] === i}">${m}</button>`).join('')}</div>`);
  const proj = card(t('projProgress'), S.projects.length ? S.projects.map(p => { const s = projStats(p.id); return `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:6px"><span>${esc(p.name)}</span><span class="num" style="font-size:13px;color:var(--muted)">${s.done}/${s.total}</span></div><div class="bar"><div style="width:${s.p}%;background:${p.color}"></div></div></div>`; }).join('') : `<div class="empty">${t('noProjects')}</div>`, `<button class="link" onclick="go('projects')">${t('all')}</button>`);
  const hm = card(t('heat'), `<div class="heat">${heat}</div><div class="legend" style="margin:12px 0 0">${t('less')} <i style="background:var(--surface3)"></i><i style="background:var(--hm1)"></i><i style="background:var(--hm2)"></i><i style="background:var(--hm3)"></i><i style="background:var(--hm4)"></i> ${t('more')}</div>`);
  return ascHTML() + `<div class="dash"><div>${habits}${week}${lmMapCard()}</div><div>${tasks}${mood}${proj}${hm}</div></div>` + lifeDash();
};
/* انتشار اللون من موضع اللمس */
const toggleHabit0 = toggleHabit;
toggleHabit = function (id, k) {
  const old = document.querySelector(`.tile[data-h="${CSS.escape(id)}"]`), was = old && old.classList.contains('on'), all = S.habits.length && habitPct(today()) === 100;
  let pos = null; if (old) { const r = old.getBoundingClientRect(); pos = [lastPt.x - r.left + 'px', lastPt.y - r.top + 'px']; }
  const out = toggleHabit0(id, k), nw = document.querySelector(`.tile[data-h="${CSS.escape(id)}"]`);
  if (nw && nw !== old && pos && !RM && nw.classList.contains('on') !== was) { nw.style.setProperty('--tx', pos[0]); nw.style.setProperty('--ty', pos[1]); nw.classList.toggle('on', was); void nw.offsetWidth; getComputedStyle(nw, '::before').clipPath; nw.classList.toggle('on', !was); }
  if (!all && k === today() && habitPct(k) === 100) confetti(50);
  return out;
};

/* ───────── البحث والأوامر ───────── */
let layer = null, layerFrom = null;
function openLayer(html) { closeLayer(); layerFrom = document.activeElement; layer = el(`<div class="ui-back">${html}</div>`); layer.onmousedown = e => { if (e.target === layer) closeLayer(); }; return layer; }
function closeLayer() { if (!layer) return; layer.remove(); layer = null; if (layerFrom && layerFrom.isConnected) layerFrom.focus({ preventScroll: true }); layerFrom = null; }
const fold = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const adds = () => [['✅', u('qDay'), () => openForm({ title: u('qDay'), submit: t('add'), fields: [{ name: 'v', label: u('taskQ'), required: true, max: 120 }], onSubmit: v => { addDayTask(today(), v.v); } })], ['📁', u('qTask'), () => addTask()], ['🔁', u('qHabit'), () => addHabit()], ['💸', u('qExp'), () => addTx('expense')], ['💰', u('qInc'), () => addTx('income')], ['📝', u('qNote'), () => { go('notes'); addNote(); }], ['💡', u('qIdea'), () => addIdea()], ['⏱️', u('qFocus'), () => focusForm()]];
function items() {
  const k = today(), out = [];
  adds().forEach(([e, l, fn]) => out.push([u('actions'), e, `${u('add')}: ${l}`, '', fn]));
  out.push([u('actions'), ic(theme === 'light' ? 'moon' : 'sun'), u('theme'), '', () => setTheme(theme === 'light' ? 'dark' : 'light')]);
  NAV.forEach(([g, ps]) => ps.forEach(p => out.push([u('pages'), ic(p), t(p), t(g), () => go(p)])));
  S.habits.forEach(h => out.push([u('habits'), esc(h.emoji), h.name, habitDone(k, h.id) ? '✓' : u('doneBtn'), () => toggleHabit(h.id, k)]));
  dayTasks(k).forEach(x => out.push([u('tasks'), x.done ? '✓' : '○', x.title, u('todayTasks'), () => toggleDayTask(k, x.id)]));
  S.tasks.forEach(x => out.push([u('tasks'), x.status === 'done' ? '✓' : '○', x.title, (S.projects.find(p => p.id === x.projectId) || {}).name || '', () => { go('projects'); editTask(x.id); }]));
  S.projects.forEach(p => out.push([u('projects'), '📁', p.name, '', () => { projFilter = p.id; go('projects'); }]));
  S.notes.forEach(n => out.push([u('notes'), '📝', n.title || t('untitled'), t(n.cat), () => { noteFilter = 'all'; noteQuery = ''; go('notes'); selNote(n.id); }, n.body]));
  (yData(curYear()).goals || []).forEach(g => out.push([u('goals'), '🎯', g.title, '', () => { yearSel = curYear(); go('year'); }]));
  return out;
}
function palette() {
  if (!user || !S || $('modalRoot').innerHTML) return;
  $('sidebar').classList.remove('open');
  const all = items(), box = openLayer(`<div class="pal" role="dialog" aria-modal="true" aria-label="${u('find')}"><div class="pal-in">${ic('search')}<input type="text" id="palQ" role="combobox" aria-expanded="true" aria-controls="palL" autocomplete="off" placeholder="${u('findPh')}" aria-label="${u('findPh')}"></div><div class="pal-list" id="palL" role="listbox"></div></div>`), q = $('palQ'), list = $('palL');
  let shown = [], sel = 0;
  const mark = () => { [...list.querySelectorAll('.pal-i')].forEach((x, i) => { x.setAttribute('aria-selected', String(i === sel)); if (i === sel) { q.setAttribute('aria-activedescendant', x.id); x.scrollIntoView({ block: 'nearest' }); } }); };
  const run = i => { const it = shown[i]; if (!it) return; layerFrom = null; closeLayer(); it[4](); };
  const draw = () => {
    const w = fold(q.value).split(/\s+/).filter(Boolean);
    shown = w.length ? all.filter(i => { const s = fold(i[2] + ' ' + i[3] + ' ' + (i[5] || '')); return w.every(x => s.includes(x)); }).sort((a, b) => (fold(b[2]).startsWith(w[0]) - fold(a[2]).startsWith(w[0]))).slice(0, 40) : all.filter(i => i[0] === u('actions') || i[0] === u('pages'));
    const groups = [...new Set(shown.map(i => i[0]))]; shown = groups.flatMap(g => shown.filter(i => i[0] === g)); sel = 0;
    let g = ''; list.innerHTML = shown.length ? shown.map((i, n) => { const h = i[0] !== g ? `<div class="pal-g">${g = i[0]}</div>` : ''; return h + `<button type="button" class="pal-i" id="pi${n}" role="option" tabindex="-1" data-n="${n}"><span>${i[1]}</span><span>${esc(i[2])}</span>${i[3] ? `<em>${esc(i[3])}</em>` : ''}</button>`; }).join('') : `<div class="empty">${u('none')}</div>`;
    list.querySelectorAll('.pal-i').forEach(b => { b.onclick = () => run(+b.dataset.n); b.onpointermove = () => { if (sel !== +b.dataset.n) { sel = +b.dataset.n; list.querySelectorAll('.pal-i').forEach((x, i) => x.setAttribute('aria-selected', String(i === sel))); } }; });
    mark(); list.scrollTop = 0;
  };
  q.oninput = draw;
  q.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length; mark(); } } else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); run(sel); } };
  draw(); q.focus();
}
function quickAdd() {
  if (!user || !S || $('modalRoot').innerHTML) return;
  const a = adds(), b = openLayer(`<div class="modal pal" style="padding:22px" role="dialog" aria-modal="true" aria-label="${u('whatAdd')}"><h3>${u('whatAdd')}</h3><div class="qa">${a.map(([e, l], i) => `<button type="button" data-i="${i}"><span>${e}</span>${l}</button>`).join('')}</div></div>`);
  b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { layerFrom = null; closeLayer(); a[+x.dataset.i][2](); }); b.querySelector('[data-i]').focus();
}
document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable, k = (e.key || '').toLowerCase();
  if ((e.ctrlKey || e.metaKey) && (k === 'k' || e.code === 'KeyK')) { e.preventDefault(); layer ? closeLayer() : palette(); return; }
  if (e.key === 'Escape') { if (layer) closeLayer(); $('sidebar').classList.remove('open'); return; }
  const dlg = layer || $('modalRoot').querySelector('.overlay');
  if (e.key === 'Tab' && dlg) { const f = [...dlg.querySelectorAll('button:not([disabled]),input,select,textarea')].filter(x => x.offsetParent && x.tabIndex >= 0), a = f[0], z = f[f.length - 1]; if (!a) return; if (!dlg.contains(document.activeElement)) { e.preventDefault(); a.focus(); } else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } return; }
  if (typing || dlg || e.ctrlKey || e.metaKey || e.altKey || !user || !S || wrapState) return;
  if (e.key === '/') { e.preventDefault(); palette(); } else if (e.code === 'KeyN') { e.preventDefault(); quickAdd(); }
});

/* ───────── مؤقت التركيز ───────── */
const FK = 'ps_focus'; let foc = null, focT = 0; try { foc = JSON.parse(ls.get(FK)); } catch (e) {}
const keepF = () => ls.set(FK, JSON.stringify(foc));
const leftF = () => foc.paused != null ? foc.paused : Math.max(0, foc.end - Date.now());
function startFocus(min, label, task, rest) { foc = { dur: min * 6e4, end: Date.now() + min * 6e4, label: label || '', task: task || null, dk: today(), rest: !!rest, paused: null }; keepF(); chime(true); drawFocus(); }
function focusForm() {
  const o = dayTasks(today()).filter(x => !x.done);
  openForm({ title: u('qFocus'), submit: u('start'), fields: [...(o.length ? [{ name: 'task', label: u('onWhat'), type: 'select', value: o[0].id, options: [...o.map(x => [x.id, x.title]), ['', t('none')]] }] : [{ name: 'label', label: u('onWhat'), max: 80 }]), { name: 'min', label: u('mins'), type: 'select', value: '25', options: ['15', '25', '45', '60'].map(x => [x, x]) }], onSubmit: v => { const x = o.find(q => q.id === v.task); startFocus(+v.min, x ? x.title : v.label, x && x.id); } });
}
let actx = null;
function chime(silent) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); if (silent) return; [523, 659, 784].forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(), s = actx.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.16, s + .02); g.gain.exponentialRampToValueAtTime(.001, s + .9); o.connect(g).connect(actx.destination); o.start(s); o.stop(s + 1); }); } catch (e) {} }
function endFocus() {
  const f = foc; foc = null; try { localStorage.removeItem(FK); } catch (e) {} drawFocus(); if (Date.now() - f.end > 36e5) return; chime();
  if (f.rest) return toast(u('restDone'), [[u('start'), () => startFocus(25, f.label, f.task)]], 15000);
  const x = f.task && dayTasks(f.dk).find(q => q.id === f.task && !q.done);
  toast(u('focusDone'), [...(x ? [[u('markDone'), () => { toggleDayTask(f.dk, f.task); confetti(24); }]] : []), [u('startRest'), () => startFocus(5, f.label, f.task, true)]], 30000);
}
function drawFocus() {
  clearInterval(focT); const old = document.querySelector('.foc'); if (old) old.remove(); if (!foc || !user || !S) return;
  const w = el(`<div class="foc" role="timer" aria-label="${u(foc.rest ? 'rest' : 'focus')}"><svg class="r" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9155" fill="none" stroke="var(--surface3)" stroke-width="4"/><circle class="v" cx="18" cy="18" r="15.9155" fill="none" stroke="${foc.rest ? 'var(--green)' : 'var(--accent)'}" stroke-width="4" stroke-linecap="round"/></svg><div><b></b><small>${esc(foc.rest ? u('rest') : foc.label || u('focus'))}</small></div><button class="icon-btn" data-a="p"></button><button class="icon-btn" data-a="s" aria-label="${u('stop')}" title="${u('stop')}">${ic('x')}</button></div>`);
  if (old) w.style.animation = 'none';
  const pb = w.querySelector('[data-a=p]'), upd = () => { const l = leftF(), s = Math.ceil(l / 1000); w.querySelector('b').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; w.querySelector('.v').setAttribute('stroke-dasharray', `${l / foc.dur * 100} 100`); if (l <= 0 && foc.paused == null) endFocus(); };
  const lab = () => { pb.innerHTML = ic(foc.paused != null ? 'play' : 'pause'); pb.setAttribute('aria-label', u(foc.paused != null ? 'resume' : 'pause')); }; lab();
  pb.onclick = () => { if (foc.paused != null) { foc.end = Date.now() + foc.paused; foc.paused = null; } else foc.paused = leftF(); keepF(); lab(); upd(); };
  w.querySelector('[data-a=s]').onclick = () => { foc = null; try { localStorage.removeItem(FK); } catch (e) {} drawFocus(); };
  focT = setInterval(upd, 500); upd();
}

/* ───────── شاشة الدخول ───────── */
const hill = () => { const a = $('auth'); if (a && !a.classList.contains('hidden') && !a.querySelector('.auth-hill')) a.insertAdjacentHTML('beforeend', '<svg class="auth-hill" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true"><path d="M0 400V210L140 120 260 190 430 60 560 180 720 90 880 210 1030 110 1200 200V400Z" fill="#8c4f80"/><path d="M0 400V300L180 220 330 290 520 180 700 300 900 200 1060 290 1200 230V400Z" fill="#5e3870"/><path d="M0 400V350L260 300 480 350 760 290 1000 350 1200 310V400Z" fill="#2a2045"/></svg>'); };
new MutationObserver(() => { hill(); if (!$('auth').classList.contains('hidden')) { document.querySelectorAll('.foc, .ui-back').forEach(x => x.remove()); layer = null; clearInterval(focT); climbed = null; } }).observe($('auth'), { childList: true, attributes: true, attributeFilter: ['class'] });

window.ui = { palette, quickAdd, focusTask: id => { const x = dayTasks(today()).find(q => q.id === id); if (x) startFocus(25, x.title, id); }, addToday: v => { if (!v.trim()) return; addDayTask(today(), v); const i = $('dashTask'); if (i) i.focus({ preventScroll: true }); } };
hill(); if (user && S) render();
})();
