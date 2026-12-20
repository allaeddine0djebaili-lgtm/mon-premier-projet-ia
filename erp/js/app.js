import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=0.2.1';
import { DICT } from './i18n.js?v=0.2.1';
import { install as installFinance } from './finance.js?v=0.2.1';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
const $ = id => document.getElementById(id);
const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ───────── state ───────── */
const S = {
  user: null, profile: null, members: [], offices: [], officeId: null, page: 'dashboard',
  lang: ls.get('erp_lang') || 'ar', themePref: ls.get('erp_theme') || 'system', authView: 'login', recovery: false,
};
const t = k => (DICT[S.lang] || DICT.ar)[k] ?? DICT.ar[k] ?? k;
const ROLES = ['manager', 'deputy', 'accountant', 'customer_service', 'worker'];

/* ───────── theme & language ───────── */
const mq = window.matchMedia('(prefers-color-scheme: dark)');
const resolvedTheme = () => S.themePref === 'system' ? (mq.matches ? 'dark' : 'light') : S.themePref;
function applyChrome() {
  const h = document.documentElement;
  h.lang = S.lang; h.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  h.dataset.theme = resolvedTheme();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme() === 'dark' ? '#0b0f17' : '#123072');
}
mq.addEventListener?.('change', () => { if (S.themePref === 'system') { applyChrome(); } });
async function setLang(l) {
  S.lang = l; ls.set('erp_lang', l); applyChrome();
  if (S.profile) { S.profile.lang = l; await sb.from('profiles').update({ lang: l }).eq('id', S.user.id); }
  rerender();
}
async function setTheme(th) {
  S.themePref = th; ls.set('erp_theme', th); applyChrome();
  if (S.profile) { S.profile.theme = th; await sb.from('profiles').update({ theme: th }).eq('id', S.user.id); }
  rerender();
}
const toggleTheme = () => setTheme(resolvedTheme() === 'dark' ? 'light' : 'dark');
function rerender() { if (S.profile && S.profile.status === 'active' && S.offices.length) render(); else if (!S.user) renderAuth(); else renderStatus(); }

/* ───────── icons ───────── */
const IC = {
  logo: 'M5 6l6 6-6 6 M12 6l6 6-6 6',
  dashboard: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  cash: 'M3 7h18v10H3z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  income: 'M12 4v14 M6 12l6 6 6-6', expense: 'M12 20V6 M6 12l6-6 6 6', closing: 'M5 12l5 5 9-10',
  employees: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M21 20v-1a4 4 0 0 0-3-3.9',
  attendance: 'M12 7v5l3 2 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  clients: 'M3 8h18v12H3z M9 8V5h6v3', customers: 'M3 8h18v12H3z M9 8V5h6v3',
  workers: 'M3 7h11v9H3z M14 10h4l3 3v3h-7 M7 19.5a1.5 1.5 0 1 0 0-.01 M17 19.5a1.5 1.5 0 1 0 0-.01',
  debts: 'M12 8v5 M12 16.5v.5 M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  parcels: 'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10', finreports: 'M5 20V10 M12 20V4 M19 20v-7',
  users: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', offices: 'M4 21V5l8-3 8 3v16 M9 21v-5h6v5 M8 9h.01 M12 9h.01 M16 9h.01 M8 13h.01 M12 13h.01 M16 13h.01',
  audit: 'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2 M9 3h6v4H9z M9 12h6 M9 16h4',
  settings: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M4.9 19.1L7 17 M17 7l2.1-2.1',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v2 M12 20v2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M2 12h2 M20 12h2 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3 M10 17l-5-5 5-5 M5 12h11', menu: 'M4 6h16 M4 12h16 M4 18h16',
  x: 'M6 6l12 12 M18 6L6 18', plus: 'M12 5v14 M5 12h14', next: 'M9 6l6 6-6 6', prev: 'M15 6l-6 6 6 6',
};
const ic = (k, s = 19) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k] || ''}"/></svg>`;

/* ───────── helpers ───────── */
function toast(msg, err) {
  const el = document.createElement('div'); el.className = 'toast' + (err ? ' error' : ''); el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
}
const fail = e => { console.error(e); toast(t('failed') + (e?.message ? ' · ' + e.message : ''), true); };
const fmtDate = d => new Date(d).toLocaleString(S.lang === 'ar' ? 'ar-DZ-u-nu-latn' : S.lang === 'fr' ? 'fr-DZ' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const today = () => new Date().toLocaleDateString(S.lang === 'ar' ? 'ar-DZ-u-nu-latn' : S.lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const office = () => S.offices.find(o => o.id === S.officeId);
const isAdmin = () => !!S.profile?.is_super_admin;
const myRole = () => isAdmin() ? 'admin' : (S.members.find(m => m.office_id === S.officeId)?.role || null);
const can = roles => isAdmin() || (roles ? roles.includes(myRole()) : true);
const roleBadge = r => `<span class="badge ${r === 'manager' || r === 'admin' ? 'accent' : ''}">${esc(t('role_' + r))}</span>`;
const statusBadge = s => `<span class="badge ${{ active: 'green', pending: 'yellow', rejected: 'red', disabled: 'red' }[s] || ''}">${esc(t('st_' + s))}</span>`;
const initial = p => esc(((p?.full_name || p?.email || '?').trim()[0] || '?'));

function modal(title, body, onSave, saveLabel) {
  closeModal();
  const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.id = 'modal';
  bg.innerHTML = `<form class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle"><h3 id="mTitle">${esc(title)}</h3>${body}
    <div class="err" id="mErr"></div><div class="modal-actions"><button type="button" class="btn" id="mCancel">${t('cancel')}</button>
    <button type="submit" class="btn btn-primary" id="mSave">${esc(saveLabel || t('save'))}</button></div></form>`;
  document.body.appendChild(bg);
  bg.addEventListener('click', e => { if (e.target === bg) closeModal(); });
  $('mCancel').onclick = closeModal;
  bg.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const btn = $('mSave'); btn.disabled = true; $('mErr').textContent = '';
    try { await onSave(new FormData(e.target)); closeModal(); toast(t('saved')); }
    catch (err) { $('mErr').textContent = err?.message || t('failed'); btn.disabled = false; }
  };
  bg.querySelector('input,select')?.focus();
}
function closeModal() { $('modal')?.remove(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
const must = ({ error, data }) => { if (error) throw error; return data; };

/* ───────── auth screens ───────── */
const langSeg = () => `<div class="seg" role="group" aria-label="${t('language')}">${['ar', 'fr', 'en'].map(l => `<button type="button" class="${S.lang === l ? 'on' : ''}" onclick="App.setLang('${l}')">${l.toUpperCase()}</button>`).join('')}</div>`;
const themeBtn = () => { const d = resolvedTheme() === 'dark'; return `<button type="button" class="btn" onclick="App.toggleTheme()" aria-label="${t(d ? 'light' : 'dark')}">${ic(d ? 'sun' : 'moon', 18)}<span>${t(d ? 'light' : 'dark')}</span></button>`; };
const brand = () => `<div class="brand"><div class="brand-mark">${ic('logo', 24)}</div><div style="display:flex;flex-direction:column;line-height:1.3"><span class="brand-name">WORLD EXPRESS</span><span class="brand-sub">${t('appSub')}</span></div></div>`;
function authShell(inner) {
  applyChrome(); $('app').classList.add('hidden'); const el = $('auth'); el.classList.remove('hidden');
  el.innerHTML = `<div class="auth-card"><div class="auth-top">${brand()}</div><div style="display:flex;gap:8px;justify-content:flex-end;margin:-10px 0 20px;flex-wrap:wrap">${langSeg()}${themeBtn()}</div>${inner}</div>`;
}
function renderAuth() {
  const v = S.recovery ? 'recovery' : S.authView;
  if (v === 'recovery') {
    authShell(`<h1>${t('newPassword')}</h1><form id="af"><div class="field"><label for="aPw">${t('newPassword')}</label><input class="input" id="aPw" type="password" minlength="6" autocomplete="new-password" required></div><div class="err" id="aErr"></div><button class="btn btn-primary btn-block" id="aBtn">${t('setPassword')}</button></form>`);
    $('af').onsubmit = async e => { e.preventDefault(); try { must(await sb.auth.updateUser({ password: $('aPw').value })); S.recovery = false; toast(t('passwordSaved')); boot(); } catch (err) { $('aErr').textContent = err.message; } };
    return;
  }
  const isUp = v === 'signup', isForgot = v === 'forgot';
  authShell(`<h1>${t(isUp ? 'signup' : isForgot ? 'forgot' : 'login')}</h1><p class="auth-sub">${t(isUp ? 'signupSub' : isForgot ? 'forgotSub' : 'loginSub')}</p>
    <form id="af">
      ${isUp ? `<div class="field"><label for="aName">${t('fullName')}</label><input class="input" id="aName" autocomplete="name" required></div>` : ''}
      <div class="field"><label for="aEmail">${t('email')}</label><input class="input" id="aEmail" type="email" autocomplete="email" dir="ltr" required></div>
      ${isForgot ? '' : `<div class="field"><label for="aPw">${t('password')}</label><input class="input" id="aPw" type="password" minlength="6" autocomplete="${isUp ? 'new-password' : 'current-password'}" required></div>`}
      <div class="err" id="aErr" role="alert"></div>
      <button class="btn btn-primary btn-block" id="aBtn">${t(isUp ? 'signup' : isForgot ? 'sendLink' : 'login')}</button>
    </form>
    <div class="auth-links">${isForgot ? `<button class="linkbtn" onclick="App.authView('login')">${t('back')}</button>` :
      `<button class="linkbtn" onclick="App.authView('${isUp ? 'login' : 'signup'}')">${t(isUp ? 'haveAccount' : 'noAccount')}</button>${isUp ? '' : `<button class="linkbtn" onclick="App.authView('forgot')">${t('forgot')}</button>`}`}</div>`);
  $('af').onsubmit = async e => {
    e.preventDefault(); const btn = $('aBtn'); btn.disabled = true; $('aErr').textContent = '';
    const email = $('aEmail').value.trim(), redirect = location.origin + location.pathname;
    try {
      if (isForgot) { must(await sb.auth.resetPasswordForEmail(email, { redirectTo: redirect })); toast(t('linkSent')); S.authView = 'login'; renderAuth(); }
      else if (isUp) {
        const d = must(await sb.auth.signUp({ email, password: $('aPw').value, options: { data: { full_name: $('aName').value.trim() }, emailRedirectTo: redirect } }));
        if (!d.session) { $('aErr').style.color = 'var(--green)'; $('aErr').textContent = t('checkEmail'); btn.disabled = false; }
      } else must(await sb.auth.signInWithPassword({ email, password: $('aPw').value }));
    } catch (err) { $('aErr').textContent = err.message; btn.disabled = false; }
  };
}
function renderStatus() {
  const st = S.profile?.status, noOffice = st === 'active' && !S.offices.length;
  const k = noOffice ? 'noOffice' : st === 'rejected' ? 'rejected' : st === 'disabled' ? 'disabled' : 'pending';
  authShell(`<div class="auth-icon" aria-hidden="true">${k === 'pending' || k === 'noOffice' ? '⏳' : '⛔'}</div>
    <h1 style="text-align:center">${t(k + 'Title')}</h1><p class="auth-sub" style="text-align:center">${t(k + 'Sub')}</p>
    <p class="auth-sub num" style="text-align:center">${esc(S.user?.email)}</p>
    <div style="display:flex;gap:10px"><button class="btn btn-block" onclick="App.boot()">${t('refresh')}</button><button class="btn btn-block" onclick="App.logout()">${t('logout')}</button></div>`);
}

/* ───────── boot ───────── */
async function loadContext() {
  S.profile = must(await sb.from('profiles').select('*').eq('id', S.user.id).maybeSingle());
  if (!S.profile) return;
  if (S.profile.lang && S.profile.lang !== S.lang) { S.lang = S.profile.lang; ls.set('erp_lang', S.lang); }
  if (S.profile.theme && S.profile.theme !== S.themePref) { S.themePref = S.profile.theme; ls.set('erp_theme', S.themePref); }
  if (S.profile.status !== 'active') return;
  S.members = must(await sb.from('office_members').select('office_id, role, active').eq('user_id', S.user.id).eq('active', true));
  S.offices = must(await sb.from('offices').select('*').order('created_at'));
  if (!isAdmin()) S.offices = S.offices.filter(o => o.active && S.members.some(m => m.office_id === o.id));
  const saved = ls.get('erp_office');
  S.officeId = S.offices.some(o => o.id === saved) ? saved : S.offices[0]?.id || null;
}
let booting = false;
async function boot() {
  if (booting) return; booting = true;
  try {
    const { data: { session } } = await sb.auth.getSession();
    S.user = session?.user || null;
    if (!S.user) { S.profile = null; renderAuth(); return; }
    if (S.recovery) { renderAuth(); return; }
    $('auth').innerHTML = '<div class="spinner" role="status"></div>';
    await loadContext();
    applyChrome();
    if (!S.profile || S.profile.status !== 'active' || !S.offices.length) { renderStatus(); return; }
    S.page = (location.hash.slice(2) || 'dashboard').split('?')[0];
    render();
  } catch (e) { fail(e); renderAuth(); }
  finally { booting = false; }
}
sb.auth.onAuthStateChange((ev, session) => {
  if (ev === 'PASSWORD_RECOVERY') { S.recovery = true; S.user = session?.user; renderAuth(); return; }
  if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') setTimeout(boot, 0);
});
async function logout() { await sb.auth.signOut(); S.user = S.profile = null; S.members = []; S.offices = []; renderAuth(); }

/* ───────── navigation ───────── */
const MGR = ['manager', 'deputy'];
const FINR = ['manager', 'deputy', 'accountant', 'customer_service'];
const NAV = [
  ['nMain', [['dashboard']]],
  ['nFin', [['cash', FINR], ['income', FINR], ['expense', FINR], ['closing', FINR]]],
  ['nTeam', [['workers', FINR], ['employees', 0, 1], ['attendance', 0, 1]]],
  ['nClients', [['customers', FINR], ['debts', 0, 1]]],
  ['nReports', [['parcels', 0, 1], ['finreports', 0, 1]]],
  ['nSystem', [['users', MGR], ['offices', ['__admin']], ['audit', ['manager']], ['settings']]],
];
const allowed = roles => !roles || (roles[0] === '__admin' ? isAdmin() : can(roles));
function go(p) { location.hash = '#/' + p; }
window.addEventListener('hashchange', () => { if (S.profile?.status === 'active' && S.offices.length) { S.page = location.hash.slice(2).split('?')[0] || 'dashboard'; $('sidebar')?.classList.remove('open'); render(); window.scrollTo(0, 0); } });
function setOffice(id) { S.officeId = id; ls.set('erp_office', id); render(); }

function sidebar() {
  const officeSel = S.offices.length > 1
    ? `<select id="officeSel" aria-label="${t('currentOffice')}" onchange="App.setOffice(this.value)">${S.offices.map(o => `<option value="${o.id}" ${o.id === S.officeId ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>`
    : `<b style="color:var(--side-head);font-size:14px">${esc(office()?.name)}</b>`;
  const nav = NAV.map(([g, items]) => {
    const vis = items.filter(([, roles]) => allowed(roles));
    if (!vis.length) return '';
    return `<div class="nav-label">${t(g)}</div>` + vis.map(([p, , soon]) => soon
      ? `<span class="nav-item soon" aria-disabled="true">${ic(p)}${t(p)}<span class="soon-tag">${t('soon')}</span></span>`
      : `<a href="#/${p}" class="nav-item ${S.page === p ? 'active' : ''}" ${S.page === p ? 'aria-current="page"' : ''}>${ic(p)}${t(p)}</a>`).join('');
  }).join('');
  return `${brand()}<div class="office-switch"><span>${t('currentOffice')}</span>${officeSel}</div>
    <nav class="nav" aria-label="menu">${nav}</nav>
    <div class="user-chip"><div class="avatar">${initial(S.profile)}</div><div class="who"><b>${esc(S.profile.full_name || S.profile.email)}</b><small>${esc(t('role_' + myRole()))}</small></div>
    <button onclick="App.logout()" aria-label="${t('logout')}" title="${t('logout')}">${ic('logout', 18)}</button></div>`;
}
function topbar(title, sub, actions = '') {
  return `<header class="topbar"><div style="display:flex;align-items:center;gap:12px;min-width:0">
      <button class="btn btn-icon menu-toggle" onclick="document.getElementById('sidebar').classList.toggle('open')" aria-label="menu">${ic('menu')}</button>
      <div><h1>${esc(title)}</h1><div class="sub">${esc(sub)}</div></div></div>
    <div class="top-actions">${actions}${langSeg()}${themeBtn()}</div></header>`;
}

/* ───────── render ───────── */
async function render() {
  applyChrome();
  $('auth').classList.add('hidden'); $('app').classList.remove('hidden');
  const flat = NAV.flatMap(([, i]) => i);
  let def = flat.find(([p]) => p === S.page);
  if (!def || def[2]) { S.page = 'dashboard'; def = flat[0]; }
  $('sidebar').innerHTML = sidebar();
  const main = $('main');
  if (!allowed(def[1])) { main.innerHTML = topbar(t(S.page), office()?.name) + `<div class="card empty">${t('notAllowed')}</div>`; return; }
  main.innerHTML = topbar(t(S.page), `${office()?.name || ''} · ${today()}`) + '<div class="spinner" role="status"></div>';
  const page = S.page;
  try {
    const html = await PAGES[page]();
    if (page === S.page) main.innerHTML = topbar(t(page), `${office()?.name || ''} · ${today()}`) + html;
  } catch (e) { fail(e); main.innerHTML = topbar(t(page), office()?.name) + `<div class="card empty">${esc(e.message)}</div>`; }
}

/* ───────── data ───────── */
async function officeTeam(officeId) {
  const rows = must(await sb.from('office_members').select('office_id, user_id, role, active').eq('office_id', officeId));
  if (!rows.length) return [];
  const profs = must(await sb.from('profiles').select('id, full_name, email, phone, status').in('id', rows.map(r => r.user_id)));
  return rows.map(r => ({ ...r, p: profs.find(p => p.id === r.user_id) || { email: '—' } }));
}

/* ───────── pages ───────── */
const PAGES = {
  async dashboard() {
    const showTeam = can(MGR);
    const [team, pending] = await Promise.all([
      showTeam ? officeTeam(S.officeId) : Promise.resolve([]),
      isAdmin() ? sb.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'pending').then(r => r.count || 0) : Promise.resolve(0),
    ]);
    const kpi = (lbl, val, hint, col) => `<div class="card kpi"><span class="lbl"><i style="background:${col}"></i>${esc(lbl)}</span><span class="val">${val}</span><span class="hint">${hint}</span></div>`;
    const dash = '<span class="num muted">—</span>';
    const fin = await H.financeDashboard().catch(() => null);
    const stepIdx = 2;
    const steps = [1, 2, 3, 4, 5, 6].map(n => `<li class="${n < stepIdx + 1 ? (n === stepIdx ? 'now' : 'done') : ''}"><span class="dot">${n}</span><div><b>${t('s' + n)}</b><small>${t('s' + n + 'd')}</small></div></li>`).join('');
    return `
      <div class="card" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
        <div class="avatar" style="width:48px;height:48px;flex-basis:48px;font-size:18px">${initial(S.profile)}</div>
        <div style="flex:1;min-width:200px"><div style="font-size:18px;font-weight:800">${t('hello')} ${esc(S.profile.full_name || S.profile.email)}</div>
        <div class="muted">${t('myRole')}: ${roleBadge(myRole())}</div></div>
      </div>
      <section class="grid g4" aria-label="KPI">
        ${fin ? `${kpi(t('todayIncome'), fin.money(fin.s.total_in), `<a href="#/cash">${t('cash')}</a>`, 'var(--green)')}
        ${kpi(t('todayExpense'), fin.money(fin.s.total_out), `<a href="#/cash">${t('cash')}</a>`, 'var(--red)')}
        ${kpi(t('expected'), fin.money(fin.s.expected), fin.s.status === 'closed' ? `<span class="badge red">${t('closedDay')}</span>` : `<span class="badge green">${t('openDay')}</span>`, 'var(--yellow)')}
        ${kpi(t('delivered'), `<span class="num">${fin.kindParcels('collect_delivered')}</span>`, t('fromWorkersToday'), 'var(--blue)')}` :
        `${kpi(t('myRole'), roleBadge(myRole()), esc(office()?.name || ''), 'var(--accent)')}${showTeam ? kpi(t('teamCount'), `<span class="num">${team.filter(m => m.active).length}</span>`, esc(office()?.name || ''), 'var(--blue)') : ''}`}
      </section>
      ${fin ? fin.chart : ''}
      <section class="grid g2">
        <div class="card"><h2>${t('roadmap')}</h2><ol class="steps">${steps}</ol></div>
        ${showTeam ? `<div class="card"><h2>${t('team')}${isAdmin() && pending ? `<a class="badge yellow" href="#/users">${t('pendingCount')}: <span class="num">${pending}</span></a>` : ''}</h2>
          ${team.length ? team.map(m => `<div class="person" style="padding:8px 0"><div class="avatar soft">${initial(m.p)}</div><div style="flex:1;min-width:0"><b>${esc(m.p.full_name || m.p.email)}</b><small>${esc(m.p.email)}</small></div>${roleBadge(m.role)}</div>`).join('') : `<div class="empty">${t('noData')}</div>`}</div>` : ''}
      </section>`;
  },

  async users() {
    if (isAdmin()) {
      const [profiles, members] = await Promise.all([
        sb.from('profiles').select('*').order('created_at', { ascending: false }).then(must),
        sb.from('office_members').select('*').then(must),
      ]);
      S._profiles = profiles; S._members = members;
      const pend = profiles.filter(p => p.status === 'pending');
      const offName = id => esc(S.offices.find(o => o.id === id)?.name || '?');
      const mBadges = p => members.filter(m => m.user_id === p.id).map(m =>
        `<span class="badge" style="margin:2px">${offName(m.office_id)} · ${esc(t('role_' + m.role))}${m.active ? '' : ' ⏸'}
          <button class="linkbtn" style="color:var(--muted)" aria-label="${t('remove')}" onclick="App.removeMember('${m.office_id}','${m.user_id}')">×</button></span>`).join('') || `<span class="muted">${p.is_super_admin ? t('superAdmin') : t('unassigned')}</span>`;
      const person = p => `<div class="person"><div class="avatar soft">${initial(p)}</div><div style="min-width:0"><b>${esc(p.full_name || '—')}${p.is_super_admin ? ' ' + roleBadge('admin') : ''}</b><small class="num">${esc(p.email)}</small></div></div>`;
      return `
        <div class="card"><h2>${t('pendingReq')} <span class="badge yellow num">${pend.length}</span></h2>
          ${pend.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>${t('name')}</th><th>${t('when')}</th><th></th></tr></thead><tbody>
            ${pend.map(p => `<tr><td>${person(p)}</td><td class="muted">${fmtDate(p.created_at)}</td><td><div class="row-actions">
              <button class="btn btn-sm btn-primary" onclick="App.approve('${p.id}')">${t('approve')}</button>
              <button class="btn btn-sm btn-danger" onclick="App.setStatus('${p.id}','rejected')">${t('reject')}</button></div></td></tr>`).join('')}
          </tbody></table></div>` : `<div class="empty">${t('noPending')}</div>`}</div>
        <div class="card"><h2>${t('allUsers')}</h2><div class="table-wrap"><table class="tbl"><thead><tr><th>${t('name')}</th><th>${t('status')}</th><th>${t('memberships')}</th><th></th></tr></thead><tbody>
          ${profiles.filter(p => p.status !== 'pending').map(p => `<tr><td>${person(p)}</td><td>${statusBadge(p.status)}</td><td>${mBadges(p)}</td><td><div class="row-actions">
            ${p.status === 'active' ? `<button class="btn btn-sm" onclick="App.assign('${p.id}')">${ic('plus', 15)}${t('assign')}</button>` : ''}
            ${p.id === S.user.id ? '' : p.status === 'active' ? `<button class="btn btn-sm btn-danger" onclick="App.setStatus('${p.id}','disabled')">${t('disable')}</button>` : `<button class="btn btn-sm" onclick="App.setStatus('${p.id}','active')">${t('enable')}</button>`}
          </div></td></tr>`).join('')}
        </tbody></table></div></div>`;
    }
    // manager / deputy: team of the current office
    const team = await officeTeam(S.officeId); S._team = team;
    const canEdit = can(['manager']);
    return `<div class="card"><h2>${t('team')} · ${esc(office()?.name)}</h2>${team.length ? `<div class="table-wrap"><table class="tbl">
      <thead><tr><th>${t('name')}</th><th>${t('role')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
      ${team.map(m => `<tr><td><div class="person"><div class="avatar soft">${initial(m.p)}</div><div><b>${esc(m.p.full_name || '—')}</b><small class="num">${esc(m.p.email)}</small></div></div></td>
        <td>${roleBadge(m.role)}</td><td>${m.active ? statusBadge('active') : statusBadge('disabled')}</td>
        <td><div class="row-actions">${canEdit && m.role !== 'manager' && m.user_id !== S.user.id ? `<button class="btn btn-sm" onclick="App.editMember('${m.user_id}')">${t('edit')}</button>` : ''}</div></td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty">${t('noData')}</div>`}</div>`;
  },

  async offices() {
    const list = must(await sb.from('offices').select('*').order('created_at'));
    S._offices = list;
    return `<div class="card"><h2>${t('offices')}<button class="btn btn-sm btn-primary" onclick="App.editOffice()">${ic('plus', 15)}${t('addOffice')}</button></h2>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>${t('code')}</th><th>${t('name')}</th><th>${t('city')}</th><th>${t('phone')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
      ${list.map(o => `<tr><td class="num"><b>${esc(o.code)}</b></td><td><b>${esc(o.name)}</b></td><td>${esc(o.city || '—')}</td><td class="num">${esc(o.phone || '—')}</td>
        <td><span class="badge ${o.active ? 'green' : 'red'}">${t(o.active ? 'active' : 'inactive')}</span></td>
        <td><div class="row-actions"><button class="btn btn-sm" onclick="App.editOffice('${o.id}')">${t('edit')}</button></div></td></tr>`).join('')}
      </tbody></table></div></div>`;
  },

  async audit() {
    const rows = must(await sb.from('audit_log').select('*').eq('office_id', S.officeId).order('at', { ascending: false }).limit(100));
    const ids = [...new Set(rows.map(r => r.user_id).filter(Boolean))];
    const profs = ids.length ? must(await sb.from('profiles').select('id, full_name, email').in('id', ids)) : [];
    const who = id => { const p = profs.find(x => x.id === id); return p ? esc(p.full_name || p.email) : '<span class="muted">—</span>'; };
    return `<div class="card"><h2>${t('audit')}</h2>${rows.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>${t('when')}</th><th>${t('who')}</th><th>${t('what')}</th><th>${t('table')}</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td class="muted">${fmtDate(r.at)}</td><td>${who(r.user_id)}</td><td><span class="badge ${r.action === 'delete' ? 'red' : r.action === 'insert' ? 'green' : ''}">${t('act_' + r.action)}</span></td><td class="num">${esc(r.table_name)}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty">${t('noData')}</div>`}</div>`;
  },

  async settings() {
    const p = S.profile;
    setTimeout(() => {
      $('pf').onsubmit = async e => { e.preventDefault(); try {
        const upd = { full_name: $('pName').value.trim(), phone: $('pPhone').value.trim() };
        must(await sb.from('profiles').update(upd).eq('id', S.user.id)); Object.assign(S.profile, upd); toast(t('saved')); render(); } catch (err) { fail(err); } };
      $('pwf').onsubmit = async e => { e.preventDefault(); try { must(await sb.auth.updateUser({ password: $('pPw').value })); $('pPw').value = ''; toast(t('passwordSaved')); } catch (err) { fail(err); } };
    });
    const opt = (v, cur, lbl) => `<button type="button" class="${v === cur ? 'on' : ''}" onclick="App.${lbl}('${v}')">`;
    return `<section class="grid g2">
      <form class="card" id="pf"><h2>${t('profile')}</h2>
        <div class="field"><label for="pEmail">${t('email')}</label><input class="input num" id="pEmail" value="${esc(p.email)}" disabled></div>
        <div class="field"><label for="pName">${t('fullName')}</label><input class="input" id="pName" value="${esc(p.full_name)}" required></div>
        <div class="field"><label for="pPhone">${t('phone')}</label><input class="input num" id="pPhone" type="tel" value="${esc(p.phone)}"></div>
        <button class="btn btn-primary">${t('save')}</button></form>
      <div style="display:flex;flex-direction:column;gap:14px">
        <div class="card"><h2>${t('preferences')}</h2>
          <div class="field"><label>${t('language')}</label><div class="seg" role="group">${['ar', 'fr', 'en'].map(l => opt(l, S.lang, 'setLang') + l.toUpperCase() + '</button>').join('')}</div></div>
          <div class="field" style="margin:0"><label>${t('theme')}</label><div class="seg" role="group" style="font-family:inherit">${['system', 'dark', 'light'].map(v => opt(v, S.themePref, 'setTheme') + t('th_' + v) + '</button>').join('')}</div></div></div>
        <form class="card" id="pwf"><h2>${t('changePassword')}</h2>
          <div class="field"><label for="pPw">${t('newPassword')}</label><input class="input" id="pPw" type="password" minlength="6" autocomplete="new-password" placeholder="${t('minPw')}" required></div>
          <button class="btn">${t('save')}</button></form>
      </div></section>`;
  },
};

/* ───────── actions ───────── */
const roleOptions = (sel, noManager) => ROLES.filter(r => !(noManager && r === 'manager')).map(r => `<option value="${r}" ${r === sel ? 'selected' : ''}>${esc(t('role_' + r))}</option>`).join('');
const officeOptions = sel => S.offices.filter(o => o.active).map(o => `<option value="${o.id}" ${o.id === sel ? 'selected' : ''}>${esc(o.name)}</option>`).join('');

function assign(userId, afterApprove) {
  const p = S._profiles?.find(x => x.id === userId);
  modal(`${t('assign')} · ${p?.full_name || p?.email || ''}`,
    `<div class="field"><label for="fOff">${t('office')}</label><select class="input" name="office" id="fOff">${officeOptions(S.officeId)}</select></div>
     <div class="field"><label for="fRole">${t('role')}</label><select class="input" name="role" id="fRole">${roleOptions('worker')}</select></div>`,
    async fd => {
      if (afterApprove) must(await sb.from('profiles').update({ status: 'active' }).eq('id', userId));
      must(await sb.from('office_members').upsert({ office_id: fd.get('office'), user_id: userId, role: fd.get('role'), active: true }));
      render();
    }, afterApprove ? t('approve') : t('save'));
}
const App = window.App = {
  boot, logout, setLang, setTheme, toggleTheme, setOffice, go,
  authView(v) { S.authView = v; renderAuth(); },
  approve: id => assign(id, true),
  assign: id => assign(id, false),
  async setStatus(id, status) { try { must(await sb.from('profiles').update({ status }).eq('id', id)); toast(t('saved')); render(); } catch (e) { fail(e); } },
  async removeMember(officeId, userId) {
    if (!confirm(t('confirmRemove'))) return;
    try { must(await sb.from('office_members').delete().eq('office_id', officeId).eq('user_id', userId)); toast(t('saved')); render(); } catch (e) { fail(e); }
  },
  editMember(userId) {
    const m = S._team.find(x => x.user_id === userId);
    modal(`${t('edit')} · ${m.p.full_name || m.p.email}`,
      `<div class="field"><label for="fRole">${t('role')}</label><select class="input" name="role" id="fRole">${roleOptions(m.role, true)}</select></div>
       <div class="field"><label for="fAct">${t('status')}</label><select class="input" name="active" id="fAct"><option value="1" ${m.active ? 'selected' : ''}>${t('active')}</option><option value="0" ${m.active ? '' : 'selected'}>${t('inactive')}</option></select></div>`,
      async fd => { must(await sb.from('office_members').update({ role: fd.get('role'), active: fd.get('active') === '1' }).eq('office_id', S.officeId).eq('user_id', userId)); render(); });
  },
  editOffice(id) {
    const o = id ? S._offices.find(x => x.id === id) : { active: true };
    modal(id ? `${t('edit')} · ${o.name}` : t('addOffice'),
      `<div class="grid2"><div class="field"><label for="oCode">${t('code')}</label><input class="input num" name="code" id="oCode" value="${esc(o.code)}" maxlength="10" required></div>
       <div class="field"><label for="oName">${t('name')}</label><input class="input" name="name" id="oName" value="${esc(o.name)}" required></div>
       <div class="field"><label for="oCity">${t('city')}</label><input class="input" name="city" id="oCity" value="${esc(o.city)}"></div>
       <div class="field"><label for="oPhone">${t('phone')}</label><input class="input num" name="phone" id="oPhone" type="tel" value="${esc(o.phone)}"></div></div>
       <div class="field"><label for="oAddr">${t('address')}</label><input class="input" name="address" id="oAddr" value="${esc(o.address)}"></div>
       <div class="field"><label for="oAct">${t('status')}</label><select class="input" name="active" id="oAct"><option value="1" ${o.active ? 'selected' : ''}>${t('active')}</option><option value="0" ${o.active ? '' : 'selected'}>${t('inactive')}</option></select></div>`,
      async fd => {
        const row = { code: fd.get('code').trim().toUpperCase(), name: fd.get('name').trim(), city: fd.get('city').trim() || null, phone: fd.get('phone').trim() || null, address: fd.get('address').trim() || null, active: fd.get('active') === '1' };
        if (id) must(await sb.from('offices').update(row).eq('id', id)); else must(await sb.from('offices').insert(row));
        S.offices = must(await sb.from('offices').select('*').order('created_at'));
        render();
      });
  },
};

const H = { sb, S, t, esc, ic, must, modal, toast, fail, render, can, isAdmin, office, fmtDate, PAGES, App, $ };
installFinance(H);
applyChrome();
boot();
