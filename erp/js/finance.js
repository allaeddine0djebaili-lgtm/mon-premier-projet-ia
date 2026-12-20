// Step 2 — daily cash box: collections, money in/out, customer payouts, expenses, daily closing.
export function install(H) {
  const { sb, S, t, esc, ic, must, modal, toast, fail, render, can, isAdmin, office, fmtDate, PAGES, App, $ } = H;

  const FIN = ['manager', 'deputy', 'accountant', 'customer_service'];
  const CLOSERS = ['manager', 'deputy', 'accountant'];
  const EDITORS = ['manager', 'deputy', 'accountant'];
  const DELETERS = ['manager', 'accountant'];
  const IN_KINDS = ['collect_delivered', 'collect_shipping', 'collect_returned', 'transfer_in', 'opening'];
  const OUT_KINDS = ['merchant_payout', 'expense', 'transfer_out'];
  const COLLECT = ['collect_delivered', 'collect_shipping', 'collect_returned'];
  const KIND_COL = { collect_delivered: 'var(--green)', collect_shipping: 'var(--blue)', collect_returned: 'var(--purple)', transfer_in: 'var(--yellow)', opening: 'var(--faint)', merchant_payout: 'var(--accent)', expense: 'var(--red)', transfer_out: 'var(--yellow)' };

  /* ── helpers ── */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dzToday = () => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Algiers', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); return p; };
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const params = () => new URLSearchParams(location.hash.split('?')[1] || '');
  const num = v => Number(v || 0);
  const money = (v, sign) => {
    const n = num(v), s = Math.abs(n).toLocaleString('fr-FR', { maximumFractionDigits: 2 }).replace(/[\u202f\u00a0]/g, ' ');
    return `<span class="num">${sign && n > 0 ? '+' : n < 0 ? '−' : ''}${s}</span> <small class="cur">${t('dzd')}</small>`;
  };
  const dayLabel = d => new Date(d + 'T12:00:00').toLocaleDateString(S.lang === 'ar' ? 'ar-DZ-u-nu-latn' : S.lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const kindBadge = k => `<span class="badge"><i class="kdot" style="background:${KIND_COL[k]}"></i>${esc(t('k_' + k))}</span>`;
  const diffBadge = d => d == null ? '' : num(d) === 0 ? `<span class="badge green">${t('balanced')}</span>` : num(d) > 0 ? `<span class="badge yellow">${t('surplus')} ${money(d)}</span>` : `<span class="badge red">${t('deficit')} ${money(-d)}</span>`;

  async function loadContacts(force) {
    if (!force && S._contactsOffice === S.officeId && S._contacts) return S._contacts;
    S._contacts = must(await sb.from('contacts').select('*').eq('office_id', S.officeId).order('name'));
    S._contactsOffice = S.officeId; return S._contacts;
  }
  async function loadCats() {
    if (S._cats && S._catsOffice === S.officeId) return S._cats;
    S._cats = must(await sb.from('expense_categories').select('*').or(`office_id.is.null,office_id.eq.${S.officeId}`).eq('active', true).order('sort').order('name'));
    S._catsOffice = S.officeId; return S._cats;
  }
  const contactName = id => esc(S._contacts?.find(c => c.id === id)?.name || '—');
  const catName = id => esc(S._cats?.find(c => c.id === id)?.name || '—');
  const officeName = id => esc(S.offices.find(o => o.id === id)?.name || '—');
  const partyText = m => m.party === 'office' ? `${t('party_office')}: ${officeName(m.counterpart_office_id)}` : t('party_' + m.party);
  const detail = m => COLLECT.includes(m.kind) || m.kind === 'merchant_payout' ? contactName(m.contact_id)
    : m.kind === 'expense' ? catName(m.category_id) : m.party ? esc(partyText(m)) : '';

  async function summary(day) { return must(await sb.rpc('cash_day_summary', { p_office: S.officeId, p_day: day })); }
  async function dayMovements(day) {
    return must(await sb.from('cash_movements').select('*').eq('office_id', S.officeId).eq('day', day).order('created_at', { ascending: false }));
  }
  async function people(ids) {
    ids = [...new Set(ids.filter(Boolean))];
    if (!ids.length) return [];
    return must(await sb.from('profiles').select('id, full_name, email').in('id', ids));
  }

  /* ── form pieces ── */
  const contactPicker = (kind, label) => {
    const list = (S._contacts || []).filter(c => c.kind === kind && c.active);
    return `<div class="field"><label for="fContact">${label}</label>
      <select class="input" name="contact" id="fContact"><option value="">${t('selectOne')}</option>${list.map(c => `<option value="${c.id}">${esc(c.name)}${c.business_name ? ' — ' + esc(c.business_name) : ''}${c.phone ? ' · ' + esc(c.phone) : ''}</option>`).join('')}</select></div>
      <div class="field"><label for="fNew">${t('newName')}</label><input class="input" name="newName" id="fNew" autocomplete="off"></div>`;
  };
  async function resolveContact(fd, kind) {
    const nm = (fd.get('newName') || '').trim();
    if (nm) {
      const ex = S._contacts.find(c => c.kind === kind && c.name.trim() === nm);
      if (ex) return ex.id;
      const row = must(await sb.from('contacts').insert({ office_id: S.officeId, kind, name: nm }).select().single());
      S._contacts.push(row); return row.id;
    }
    if (!fd.get('contact')) throw new Error(t(kind === 'worker' ? 'pickWorker' : 'pickMerchant'));
    return fd.get('contact');
  }
  const amountField = (name = 'amount', label = t('amount'), val = '', req = true) =>
    `<div class="field"><label for="f_${name}">${label}</label><input class="input num" name="${name}" id="f_${name}" type="number" min="0" step="0.01" inputmode="decimal" value="${val}" ${req ? 'required' : ''}></div>`;
  const noteField = (val = '') => `<div class="field"><label for="fNote">${t('note')}</label><input class="input" name="note" id="fNote" value="${esc(val)}"></div>`;
  const dayField = day => `<div class="field"><label for="fDay">${t('day')}</label><input class="input num" name="day" id="fDay" type="date" value="${day}" max="${dzToday()}" required></div>`;
  const partyFields = dir => `<div class="grid2"><div class="field"><label for="fParty">${t(dir === 'in' ? 'fromWhere' : 'toWhere')}</label>
      <select class="input" name="party" id="fParty" onchange="document.getElementById('fOffWrap').classList.toggle('hidden', this.value!=='office')">
      ${['admin', 'office', 'other'].map(p => `<option value="${p}">${t('party_' + p)}</option>`).join('')}</select></div>
      <div class="field hidden" id="fOffWrap"><label for="fOff">${t('office')}</label><select class="input" name="office" id="fOff">
      <option value="">${t('selectOne')}</option>${S.offices.filter(o => o.id !== S.officeId).map(o => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select></div></div>
      <div class="field"><label for="fOffName">${t('officeOrSource')}</label><input class="input" name="partyName" id="fOffName" placeholder="${t('optional')}"></div>`;
  const posAmount = v => { const n = Number(v); if (!(n > 0)) throw new Error(t('enterAmount')); return n; };
  const base = (fd, kind) => ({ office_id: S.officeId, day: fd.get('day'), kind, created_by: S.user.id, note: (fd.get('note') || '').trim() || null });
  const done = () => { render(); };

  /* ── actions ── */
  Object.assign(App, {
    async collect(day) {
      await loadContacts();
      const row = (k) => `<div class="collect-row"><span class="kname">${kindBadge(k)}</span>
        <input class="input num" name="${k}_n" type="number" min="0" step="1" inputmode="numeric" placeholder="${t('parcelsCount')}" aria-label="${t('k_' + k)} · ${t('parcelsCount')}">
        <input class="input num" name="${k}_a" type="number" min="0" step="0.01" inputmode="decimal" placeholder="${t('amount')}" aria-label="${t('k_' + k)} · ${t('amount')}"></div>`;
      modal(t('collectFromWorker'), contactPicker('worker', t('worker')) + dayField(day) +
        `<div class="collect-head"><span></span><span>${t('parcelsCount')}</span><span>${t('amount')}</span></div>${COLLECT.map(row).join('')}` + noteField(),
        async fd => {
          const rows = COLLECT.map(k => ({ k, a: Number(fd.get(k + '_a') || 0), n: fd.get(k + '_n') === '' ? null : Number(fd.get(k + '_n')) })).filter(r => r.a > 0);
          if (!rows.length) throw new Error(t('enterAmount'));
          const cid = await resolveContact(fd, 'worker');
          must(await sb.from('cash_movements').insert(rows.map(r => ({ ...base(fd, r.k), amount: r.a, parcels: r.n, contact_id: cid }))));
          done();
        }, t('save'));
    },
    transfer(day, dir) {
      modal(t(dir === 'in' ? 'receiveMoney' : 'sendMoney'), partyFields(dir) + `<div class="grid2">${amountField()}${dayField(day)}</div>` + noteField(),
        async fd => {
          const party = fd.get('party');
          if (party === 'office' && !fd.get('office') && !(fd.get('partyName') || '').trim()) throw new Error(t('pickOffice'));
          const extra = (fd.get('partyName') || '').trim();
          const note = [extra, (fd.get('note') || '').trim()].filter(Boolean).join(' · ') || null;
          must(await sb.from('cash_movements').insert({ ...base(fd, dir === 'in' ? 'transfer_in' : 'transfer_out'), note, amount: posAmount(fd.get('amount')), party, counterpart_office_id: party === 'office' ? fd.get('office') || null : null }));
          done();
        });
    },
    async payout(day) {
      await loadContacts();
      modal(t('payMerchant'), contactPicker('merchant', t('merchant')) +
        `<div class="grid2">${amountField()}<div class="field"><label for="fPar">${t('parcelsCount')}</label><input class="input num" name="parcels" id="fPar" type="number" min="0" step="1" inputmode="numeric" placeholder="${t('optional')}"></div></div>` + dayField(day) + noteField(),
        async fd => {
          const amount = posAmount(fd.get('amount')); const cid = await resolveContact(fd, 'merchant');
          must(await sb.from('cash_movements').insert({ ...base(fd, 'merchant_payout'), amount, parcels: fd.get('parcels') === '' ? null : Number(fd.get('parcels')), contact_id: cid }));
          done();
        });
    },
    async expense(day) {
      const cats = await loadCats();
      const pre = params().get('cat') || '';
      modal(t('newExpense'), `<fieldset class="chips"><legend>${t('category')}</legend>${cats.map((c, i) => `<label class="chip"><input type="radio" name="cat" value="${c.id}" ${(pre ? c.id === pre : i === 0) ? 'checked' : ''} required><span>${esc(c.name)}</span></label>`).join('')}</fieldset>
        <div class="grid2">${amountField()}${dayField(day || dzToday())}</div>
        <div class="field"><label for="fNote">${t('expenseNote')}</label><textarea class="input" name="note" id="fNote" rows="3" required placeholder="${t('expenseNoteHint')}"></textarea></div>`,
        async fd => {
          if (!(fd.get('note') || '').trim()) throw new Error(t('expenseNoteHint'));
          must(await sb.from('cash_movements').insert({ ...base(fd, 'expense'), amount: posAmount(fd.get('amount')), category_id: fd.get('cat') }));
          done();
        });
    },
    opening(day) {
      modal(t('k_opening'), `<p class="muted" style="margin-top:-6px">${t('openingHelp')}</p><div class="grid2">${amountField()}${dayField(day)}</div>` + noteField(),
        async fd => { must(await sb.from('cash_movements').insert({ ...base(fd, 'opening'), amount: posAmount(fd.get('amount')), party: 'other' })); done(); });
    },
    async editMove(id) {
      const m = S._moves.find(x => x.id === id); if (!m) return;
      const cats = m.kind === 'expense' ? await loadCats() : [];
      modal(`${t('edit')} · ${t('k_' + m.kind)}`,
        (m.kind === 'expense' ? `<div class="field"><label for="fCat">${t('category')}</label><select class="input" name="cat" id="fCat">${cats.map(c => `<option value="${c.id}" ${c.id === m.category_id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>` : '') +
        `<div class="grid2">${amountField('amount', t('amount'), m.amount)}${COLLECT.includes(m.kind) || m.kind === 'merchant_payout'
          ? `<div class="field"><label for="fPar">${t('parcelsCount')}</label><input class="input num" name="parcels" id="fPar" type="number" min="0" step="1" value="${m.parcels ?? ''}"></div>` : ''}</div>` + noteField(m.note),
        async fd => {
          const upd = { amount: posAmount(fd.get('amount')), note: (fd.get('note') || '').trim() || null };
          if (fd.has('parcels')) upd.parcels = fd.get('parcels') === '' ? null : Number(fd.get('parcels'));
          if (fd.has('cat')) upd.category_id = fd.get('cat');
          must(await sb.from('cash_movements').update(upd).eq('id', id)); done();
        });
    },
    async delMove(id) {
      if (!confirm(t('confirmDelete'))) return;
      try { must(await sb.from('cash_movements').delete().eq('id', id)); toast(t('saved')); render(); } catch (e) { fail(e); }
    },
    cashDay(d) { location.hash = '#/cash?d=' + d; },
    liveDiff(el, expected) {
      const out = $('diffOut'); if (!out) return;
      out.innerHTML = el.value === '' ? '' : diffBadge(Math.round((Number(el.value) - expected) * 100) / 100);
    },
    async closeDay(day) {
      const v = $('fCounted').value; if (v === '') { toast(t('enterCounted'), true); return; }
      if (!confirm(t('closeConfirm'))) return;
      try { must(await sb.rpc('close_cash_day', { p_office: S.officeId, p_day: day, p_counted: Number(v), p_note: $('fCloseNote').value })); toast(t('closedDay')); render(); } catch (e) { fail(e); }
    },
    async reopenDay(day) {
      if (!confirm(t('reopenConfirm'))) return;
      try { must(await sb.rpc('reopen_cash_day', { p_office: S.officeId, p_day: day })); toast(t('saved')); render(); } catch (e) { fail(e); }
    },
    filterRange(page) { location.hash = `#/${page}?from=${$('rFrom').value}&to=${$('rTo').value}`; },
    editContact(id, kind) {
      const c = id ? S._contacts.find(x => x.id === id) : { kind, active: true };
      const isM = c.kind === 'merchant';
      modal(id ? `${t('edit')} · ${c.name}` : t(isM ? 'addMerchant' : 'addWorker'),
        `<div class="grid2"><div class="field"><label for="cName">${t(isM ? 'customerName' : 'name')}</label><input class="input" name="name" id="cName" value="${esc(c.name)}" required></div>
         ${isM ? `<div class="field"><label for="cBiz">${t('businessName')}</label><input class="input" name="business_name" id="cBiz" value="${esc(c.business_name)}" placeholder="${t('optional')}"></div>` : ''}
         <div class="field"><label for="cPhone">${t('phone')}</label><input class="input num" name="phone" id="cPhone" type="tel" value="${esc(c.phone)}"></div>
         ${isM ? `<div class="field"><label for="cPhone2">${t('phone2')}</label><input class="input num" name="phone2" id="cPhone2" type="tel" value="${esc(c.phone2)}" placeholder="${t('optional')}"></div>
         <div class="field"><label for="cWil">${t('wilaya')}</label><select class="input" name="wilaya" id="cWil"><option value="">${t('selectOne')}</option>${WILAYAS.map((w, i) => `<option value="${esc(w)}" ${c.wilaya === w ? 'selected' : ''}>${String(i + 1).padStart(2, '0')} · ${esc(w)}</option>`).join('')}</select></div>
         <div class="field"><label for="cAddr">${t('address')}</label><input class="input" name="address" id="cAddr" value="${esc(c.address)}"></div>` : ''}</div>
         <div class="field"><label for="cNotes">${t('note')}</label><input class="input" name="notes" id="cNotes" value="${esc(c.notes)}"></div>
         ${id ? `<div class="field"><label for="cAct">${t('status')}</label><select class="input" name="active" id="cAct"><option value="1" ${c.active ? 'selected' : ''}>${t('active')}</option><option value="0" ${c.active ? '' : 'selected'}>${t('inactive')}</option></select></div>` : ''}`,
        async fd => {
          const g = k => (fd.get(k) || '').trim() || null;
          const row = { name: g('name'), phone: g('phone'), notes: g('notes') };
          if (isM) Object.assign(row, { business_name: g('business_name'), phone2: g('phone2'), wilaya: g('wilaya'), address: g('address') });
          const norm = v => (v || '').replace(/\D/g, '');
          const dup = row.phone && S._contacts.find(x => x.id !== id && x.kind === c.kind && norm(x.phone) === norm(row.phone));
          if (dup) throw new Error(`${t('dupPhone')}: ${dup.name}`);
          if (id) { row.active = fd.get('active') === '1'; must(await sb.from('contacts').update(row).eq('id', id)); }
          else must(await sb.from('contacts').insert({ ...row, office_id: S.officeId, kind: c.kind }));
          await loadContacts(true); render();
        });
    },
    bulkContacts(kind) {
      modal(t('bulkAdd'), `<p class="muted" style="margin-top:-6px">${t('bulkHelp')}</p>
        <div class="field"><label for="bLines">${t(kind === 'merchant' ? 'merchants' : 'workers')}</label><textarea class="input" name="lines" id="bLines" rows="9" required placeholder="${t('bulkExample')}"></textarea></div>`,
        async fd => {
          await loadContacts(true);
          const norm = v => (v || '').replace(/\D/g, '');
          const seen = new Set(S._contacts.filter(c => c.kind === kind).map(c => c.name.trim() + '|' + norm(c.phone)));
          const rows = [];
          for (const line of fd.get('lines').split(/\r?\n/)) {
            const parts = line.split(/[\t,;،]+/).map(x => x.trim()).filter(Boolean);
            if (!parts.length) continue;
            const phone = parts.find(x => /^[+\d][\d\s.-]{5,}$/.test(x)) || null;
            const name = parts.filter(x => x !== phone)[0]; if (!name) continue;
            const key = name + '|' + norm(phone); if (seen.has(key)) continue; seen.add(key);
            rows.push({ office_id: S.officeId, kind, name, phone, business_name: kind === 'merchant' ? parts.filter(x => x !== phone)[1] || null : null });
          }
          if (!rows.length) throw new Error(t('bulkNone'));
          must(await sb.from('contacts').insert(rows));
          toast(`${t('added')}: ${rows.length}`);
          await loadContacts(true); render();
        }, t('add'));
    },
    filterRows(q) {
      q = q.trim().toLowerCase();
      document.querySelectorAll('[data-search]').forEach(tr => { tr.style.display = !q || tr.dataset.search.includes(q) ? '' : 'none'; });
    },
    async editCat(id) {
      const c = id ? S._allCats.find(x => x.id === id) : { active: true };
      modal(id ? `${t('edit')} · ${c.name}` : t('addCategory'),
        `<div class="field"><label for="kName">${t('name')}</label><input class="input" name="name" id="kName" value="${esc(c.name)}" required></div>
         ${id ? `<div class="field"><label for="kAct">${t('status')}</label><select class="input" name="active" id="kAct"><option value="1" ${c.active ? 'selected' : ''}>${t('active')}</option><option value="0" ${c.active ? '' : 'selected'}>${t('inactive')}</option></select></div>` : ''}`,
        async fd => {
          const name = fd.get('name').trim();
          if (id) must(await sb.from('expense_categories').update({ name, active: fd.get('active') === '1' }).eq('id', id));
          else must(await sb.from('expense_categories').insert({ name, office_id: isAdmin() ? null : S.officeId, sort: 50 }));
          S._cats = null; render();
        });
    },
  });

  /* ── pages ── */
  const rangeBar = (page, from, to) => `<form class="card range" onsubmit="event.preventDefault();App.filterRange('${page}')">
      <div class="field"><label for="rFrom">${t('from')}</label><input class="input num" type="date" id="rFrom" value="${from}"></div>
      <div class="field"><label for="rTo">${t('to')}</label><input class="input num" type="date" id="rTo" value="${to}"></div>
      <button class="btn btn-primary">${t('view')}</button></form>`;
  const monthStart = () => dzToday().slice(0, 8) + '01';
  const kpi = (lbl, val, hint, col) => `<div class="card kpi"><span class="lbl"><i style="background:${col}"></i>${esc(lbl)}</span><span class="val">${val}</span><span class="hint">${hint}</span></div>`;

  function movesTable(moves, profs, opts = {}) {
    if (!moves.length) return `<div class="empty">${t('noMovements')}</div>`;
    const who = id => esc(profs.find(p => p.id === id)?.full_name || profs.find(p => p.id === id)?.email || '—');
    const open = opts.open, canEdit = open && can(EDITORS), canDel = open && can(DELETERS);
    return `<div class="table-wrap"><table class="tbl"><thead><tr>${opts.showDay ? `<th>${t('day')}</th>` : `<th>${t('when')}</th>`}<th>${t('kind')}</th><th>${t('details')}</th><th>${t('parcelsCount')}</th><th>${t('who')}</th><th style="text-align:end">${t('amount')}</th>${canEdit || canDel ? '<th></th>' : ''}</tr></thead><tbody>
      ${moves.map(m => `<tr>
        <td class="muted num">${opts.showDay ? esc(m.day) : new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</td>
        <td>${kindBadge(m.kind)}</td>
        <td><b>${detail(m)}</b>${m.note ? `<small class="muted" style="display:block">${esc(m.note)}</small>` : ''}</td>
        <td class="num">${m.parcels ?? '—'}</td>
        <td class="muted">${who(m.created_by)}</td>
        <td style="text-align:end;font-weight:800;white-space:nowrap;color:${m.direction === 'in' ? 'var(--green)' : 'var(--red)'}">${m.direction === 'in' ? '+' : '−'}${money(m.amount)}</td>
        ${canEdit || canDel ? `<td><div class="row-actions">${canEdit ? `<button class="btn btn-sm" onclick="App.editMove('${m.id}')">${t('edit')}</button>` : ''}${canDel ? `<button class="btn btn-sm btn-danger" onclick="App.delMove('${m.id}')" aria-label="${t('remove')}">${ic('x', 15)}</button>` : ''}</div></td>` : ''}
      </tr>`).join('')}</tbody></table></div>`;
  }

  Object.assign(PAGES, {
    async cash() {
      const today = dzToday();
      let day = params().get('d') || today; if (day > today) day = today;
      const [s, moves] = await Promise.all([summary(day), dayMovements(day), loadContacts(), loadCats()]);
      S._moves = moves;
      const profs = await people(moves.map(m => m.created_by));
      const bk = s.by_kind || {}, open = s.status !== 'closed';
      const line = k => { const x = bk[k]; if (!x) return ''; return `<div class="sum-line"><span>${kindBadge(k)}${x.parcels ? ` <small class="muted num">(${x.parcels} ${t('parcelsShort')})</small>` : ''}</span><b>${money(x.amount)}</b></div>`; };
      const ins = IN_KINDS.map(line).join(''), outs = OUT_KINDS.map(line).join('');
      const firstEver = !moves.length && num(s.opening) === 0;
      const btn = (fn, lbl, icon, primary) => `<button class="btn ${primary ? 'btn-primary' : ''}" onclick="${fn}">${ic(icon, 17)}${t(lbl)}</button>`;
      const actions = open ? `<div class="cash-actions">
          ${btn(`App.collect('${day}')`, 'collectFromWorker', 'income', true)}
          ${btn(`App.transfer('${day}','in')`, 'receiveMoney', 'income')}
          ${btn(`App.payout('${day}')`, 'payMerchant', 'expense')}
          ${btn(`App.expense('${day}')`, 'addExpense', 'expense')}
          ${btn(`App.transfer('${day}','out')`, 'sendMoney', 'expense')}
          ${firstEver && can(CLOSERS) ? btn(`App.opening('${day}')`, 'k_opening', 'plus') : ''}
        </div>` : '';
      const closeCard = open
        ? (can(CLOSERS) ? `<div class="card"><h2>${t('closeDay')}</h2><p class="muted" style="margin-top:-6px">${t('closeHelp')}</p>
            <div class="grid2"><div class="field"><label for="fCounted">${t('counted')}</label><input class="input num" id="fCounted" type="number" min="0" step="0.01" inputmode="decimal" oninput="App.liveDiff(this, ${num(s.expected)})"></div>
            <div class="field"><label for="fCloseNote">${t('note')}</label><input class="input" id="fCloseNote"></div></div>
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between"><span id="diffOut"></span><button class="btn btn-primary" onclick="App.closeDay('${day}')">${ic('closing', 17)}${t('closeDay')}</button></div></div>` : '')
        : `<div class="card"><h2>${t('closedDay')} ${diffBadge(s.difference)}</h2>
            <div class="sum-line"><span>${t('expected')}</span><b>${money(s.expected)}</b></div>
            <div class="sum-line"><span>${t('counted')}</span><b>${money(s.counted)}</b></div>
            <div class="sum-line"><span>${t('closedBy')}</span><span>${esc(s.closed_by || '—')} · <span class="muted">${s.closed_at ? fmtDate(s.closed_at) : ''}</span></span></div>
            ${s.note ? `<p class="muted">${esc(s.note)}</p>` : ''}
            ${can(['manager']) ? `<button class="btn btn-sm" onclick="App.reopenDay('${day}')">${t('reopen')}</button>` : ''}</div>`;
      return `
        <div class="card daybar">
          <button class="btn btn-icon" onclick="App.cashDay('${addDays(day, -1)}')" aria-label="${t('prevDay')}">${ic(document.documentElement.dir === 'rtl' ? 'next' : 'prev')}</button>
          <div class="daybar-mid"><input class="input num" type="date" value="${day}" max="${today}" aria-label="${t('day')}" onchange="App.cashDay(this.value)">
            <b>${esc(dayLabel(day))}</b>${open ? `<span class="badge green">${t('openDay')}</span>` : `<span class="badge red">${t('closedDay')}</span>`}</div>
          <button class="btn btn-icon" onclick="App.cashDay('${addDays(day, 1)}')" aria-label="${t('nextDay')}" ${day >= today ? 'disabled' : ''}>${ic(document.documentElement.dir === 'rtl' ? 'prev' : 'next')}</button>
        </div>
        <section class="grid g4">
          ${kpi(t('opening'), money(s.opening), t('openingHint'), 'var(--faint)')}
          ${kpi(t('totalIn'), money(s.total_in), t('moneyIn'), 'var(--green)')}
          ${kpi(t('totalOut'), money(s.total_out), t('moneyOut'), 'var(--red)')}
          ${kpi(t('expected'), money(s.expected), t('expectedHint'), 'var(--accent)')}
        </section>
        ${actions}
        <section class="grid g2">
          <div class="card"><h2>${t('moneyIn')} <span>${money(s.total_in)}</span></h2>${ins || `<div class="empty">${t('noMovements')}</div>`}</div>
          <div class="card"><h2>${t('moneyOut')} <span>${money(s.total_out)}</span></h2>${outs || `<div class="empty">${t('noMovements')}</div>`}</div>
        </section>
        <div class="card"><h2>${t('movements')} <span class="badge num">${moves.length}</span></h2>${movesTable(moves, profs, { open })}</div>
        ${closeCard}`;
    },

    async income() { return rangeReport('in'); },
    async expense() { return rangeReport('out'); },

    async closing() {
      const p = params(), to = p.get('to') || dzToday(), from = p.get('from') || addDays(to, -30);
      const days = must(await sb.from('cash_days').select('*').eq('office_id', S.officeId).gte('day', from).lte('day', to).order('day', { ascending: false }));
      const profs = await people(days.map(d => d.closed_by));
      const totDiff = days.filter(d => d.status === 'closed').reduce((a, d) => a + num(d.difference), 0);
      return rangeBar('closing', from, to) + `<div class="card"><h2>${t('closings')} ${days.length ? diffBadge(totDiff) : ''}</h2>${days.length ? `<div class="table-wrap"><table class="tbl"><thead><tr>
        <th>${t('day')}</th><th>${t('opening')}</th><th>${t('totalIn')}</th><th>${t('totalOut')}</th><th>${t('expected')}</th><th>${t('counted')}</th><th>${t('difference')}</th><th>${t('closedBy')}</th></tr></thead><tbody>
        ${days.map(d => `<tr style="cursor:pointer" onclick="App.cashDay('${d.day}')"><td><a href="#/cash?d=${d.day}" class="num"><b>${esc(d.day)}</b></a>${d.status === 'open' ? ` <span class="badge yellow">${t('reopened')}</span>` : ''}</td>
          <td>${money(d.opening)}</td><td style="color:var(--green)">${money(d.total_in)}</td><td style="color:var(--red)">${money(d.total_out)}</td><td>${money(d.expected)}</td><td><b>${money(d.counted)}</b></td>
          <td>${diffBadge(d.difference)}</td><td class="muted">${esc(profs.find(x => x.id === d.closed_by)?.full_name || '—')}</td></tr>`).join('')}
        </tbody></table></div>` : `<div class="empty">${t('noClosings')}</div>`}</div>`;
    },

    async workers() { return contactsPage('worker'); },
    async customers() { return contactsPage('merchant'); },

    async expense() {
      const p = params(), from = p.get('from') || monthStart(), to = p.get('to') || dzToday(), cat = p.get('cat') || '';
      const canManage = isAdmin() || can(['manager', 'accountant']);
      let q = sb.from('cash_movements').select('*').eq('office_id', S.officeId).eq('kind', 'expense').gte('day', from).lte('day', to);
      if (cat) q = q.eq('category_id', cat);
      const [moves, allCats, closed] = await Promise.all([
        q.order('day', { ascending: false }).order('created_at', { ascending: false }).then(must),
        sb.from('expense_categories').select('*').or(`office_id.is.null,office_id.eq.${S.officeId}`).order('sort').order('name').then(must),
        sb.from('cash_days').select('day').eq('office_id', S.officeId).eq('status', 'closed').gte('day', from).lte('day', to).then(must)]);
      S._allCats = allCats; S._cats = allCats.filter(c => c.active); S._catsOffice = S.officeId; S._moves = moves;
      const profs = await people(moves.map(m => m.created_by));
      const closedSet = new Set(closed.map(d => d.day));
      const total = moves.reduce((a, m) => a + num(m.amount), 0);
      const shownCats = allCats.filter(c => c.active || moves.some(m => m.category_id === c.id));
      const COLS = ['var(--accent)', 'var(--blue)', 'var(--purple)', 'var(--green)', 'var(--yellow)', 'var(--red)'];
      const colOf = id => COLS[Math.max(0, shownCats.findIndex(c => c.id === id)) % COLS.length];
      const sumCat = id => moves.filter(m => m.category_id === id).reduce((a, m) => a + num(m.amount), 0);
      const qs = (c) => `#/expense?from=${from}&to=${to}${c ? '&cat=' + c : ''}`;
      const who = id => esc(profs.find(x => x.id === id)?.full_name || profs.find(x => x.id === id)?.email || '—');
      const canEdit = can(EDITORS), canDel = can(DELETERS);
      return `
        <form class="card range" onsubmit="event.preventDefault();location.hash='#/expense?from='+document.getElementById('rFrom').value+'&to='+document.getElementById('rTo').value+'${cat ? '&cat=' + cat : ''}'">
          <div class="field"><label for="rFrom">${t('from')}</label><input class="input num" type="date" id="rFrom" value="${from}"></div>
          <div class="field"><label for="rTo">${t('to')}</label><input class="input num" type="date" id="rTo" value="${to}"></div>
          <button class="btn">${t('view')}</button>
          <button type="button" class="btn btn-primary" onclick="App.expense()">${ic('plus', 17)}${t('newExpense')}</button>
        </form>
        <section class="grid g4">
          <a class="card kpi kpi-link ${!cat ? 'sel' : ''}" href="${qs('')}"><span class="lbl"><i style="background:var(--red)"></i>${t('allExpenses')}</span><span class="val">${money(total)}</span><span class="hint"><span class="num">${from} → ${to}</span></span></a>
          ${shownCats.map(c => `<a class="card kpi kpi-link ${cat === c.id ? 'sel' : ''}" href="${qs(c.id)}"><span class="lbl"><i style="background:${colOf(c.id)}"></i>${esc(c.name)}</span><span class="val">${cat && cat !== c.id ? '<span class="muted num">·</span>' : money(sumCat(c.id))}</span><span class="hint">${moves.filter(m => m.category_id === c.id).length} ${t('ops')}</span></a>`).join('')}
        </section>
        <div class="card"><h2>${cat ? esc(allCats.find(c => c.id === cat)?.name || '') : t('expenseDetails')} <span>${money(total)}</span></h2>
        ${moves.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>${t('day')}</th><th>${t('category')}</th><th>${t('expenseNote')}</th><th>${t('who')}</th><th style="text-align:end">${t('amount')}</th><th></th></tr></thead><tbody>
          ${moves.map(m => { const open = !closedSet.has(m.day); return `<tr>
            <td class="num muted" style="white-space:nowrap">${esc(m.day)}</td>
            <td><span class="badge"><i class="kdot" style="background:${colOf(m.category_id)}"></i>${catName(m.category_id)}</span></td>
            <td style="min-width:220px"><b style="font-weight:600;white-space:pre-line">${esc(m.note || '—')}</b></td>
            <td class="muted">${who(m.created_by)}</td>
            <td style="text-align:end;font-weight:800;white-space:nowrap;color:var(--red)">${money(m.amount)}</td>
            <td><div class="row-actions">${open ? `${canEdit ? `<button class="btn btn-sm" onclick="App.editMove('${m.id}')">${t('edit')}</button>` : ''}${canDel ? `<button class="btn btn-sm btn-danger" onclick="App.delMove('${m.id}')" aria-label="${t('remove')}">${ic('x', 15)}</button>` : ''}` : `<span class="badge" title="${t('closedDay')}">🔒</span>`}</div></td></tr>`; }).join('')}
          </tbody></table></div>` : `<div class="empty">${t('noMovements')}</div>`}</div>
        ${canManage ? `<div class="card"><h2>${t('categories')}<button class="btn btn-sm" onclick="App.editCat()">${ic('plus', 15)}${t('addCategory')}</button></h2>
          <div class="cat-list">${allCats.filter(c => c.active).map(c => `<span class="badge"><i class="kdot" style="background:${colOf(c.id)}"></i>${esc(c.name)}${(isAdmin() || c.office_id) ? ` <button class="linkbtn" style="color:var(--muted)" onclick="App.editCat('${c.id}')" aria-label="${t('edit')}">✎</button>` : ''}</span>`).join('')}</div></div>` : ''}`;
    },
  });

  const WILAYAS = ['أدرار','الشلف','الأغواط','أم البواقي','باتنة','بجاية','بسكرة','بشار','البليدة','البويرة','تمنراست','تبسة','تلمسان','تيارت','تيزي وزو','الجزائر','الجلفة','جيجل','سطيف','سعيدة','سكيكدة','سيدي بلعباس','عنابة','قالمة','قسنطينة','المدية','مستغانم','المسيلة','معسكر','ورقلة','وهران','البيض','إليزي','برج بوعريريج','بومرداس','الطارف','تندوف','تيسمسيلت','الوادي','خنشلة','سوق أهراس','تيبازة','ميلة','عين الدفلى','النعامة','عين تموشنت','غرداية','غليزان','تيميمون','برج باجي مختار','أولاد جلال','بني عباس','عين صالح','عين قزام','تقرت','جانت','المغير','المنيعة'];

  async function contactsPage(k) {
    const list = (await loadContacts(true)).filter(c => c.kind === k);
    const from = monthStart(), to = dzToday();
    const moves = must(await sb.from('cash_movements').select('contact_id, kind, amount, parcels').eq('office_id', S.officeId).gte('day', from).lte('day', to).not('contact_id', 'is', null));
    const agg = id => moves.filter(m => m.contact_id === id).reduce((a, m) => (a.amount += num(m.amount), a.parcels += num(m.parcels), a), { amount: 0, parcels: 0 });
    const canEdit = can(EDITORS), isM = k === 'merchant';
    const active = list.filter(c => c.active).length;
    return `<section class="grid g4">
        <div class="card kpi"><span class="lbl"><i style="background:var(--blue)"></i>${t(isM ? 'merchants' : 'workers')}</span><span class="val"><span class="num">${list.length}</span></span><span class="hint">${active} ${t('active')}</span></div>
        <div class="card kpi"><span class="lbl"><i style="background:var(--green)"></i>${t(isM ? 'paidMonth' : 'collectedMonth')}</span><span class="val">${money(moves.filter(m => list.some(c => c.id === m.contact_id)).reduce((a, m) => a + num(m.amount), 0))}</span><span class="hint">${t('thisMonth')}</span></div>
      </section>
      <div class="card"><h2>${t(isM ? 'merchants' : 'workers')}
        <span style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-sm" onclick="App.bulkContacts('${k}')">${t('bulkAdd')}</button><button class="btn btn-sm btn-primary" onclick="App.editContact(null,'${k}')">${ic('plus', 15)}${t(isM ? 'addMerchant' : 'addWorker')}</button></span></h2>
      <div class="field" style="max-width:420px"><label for="cSearch" class="sr-only">${t('search')}</label><input class="input" id="cSearch" type="search" placeholder="${t('searchHint')}" oninput="App.filterRows(this.value)"></div>
      ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>${t(isM ? 'customerName' : 'name')}</th><th>${t('phone')}</th>${isM ? `<th>${t('wilaya')}</th>` : ''}<th>${t('parcelsCount')} · ${t('thisMonth')}</th><th>${t(isM ? 'paidMonth' : 'collectedMonth')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>
        ${list.map(c => { const a = agg(c.id); const srch = [c.name, c.business_name, c.phone, c.phone2, c.wilaya, c.address].filter(Boolean).join(' ').toLowerCase();
          return `<tr data-search="${esc(srch)}"><td><b>${esc(c.name)}</b>${c.business_name ? `<small class="muted" style="display:block">${esc(c.business_name)}</small>` : ''}${c.notes ? `<small class="muted" style="display:block">${esc(c.notes)}</small>` : ''}</td>
          <td class="num">${esc(c.phone || '—')}${c.phone2 ? `<small class="muted" style="display:block">${esc(c.phone2)}</small>` : ''}</td>
          ${isM ? `<td>${esc(c.wilaya || '—')}${c.address ? `<small class="muted" style="display:block">${esc(c.address)}</small>` : ''}</td>` : ''}
          <td class="num">${a.parcels}</td><td><b>${money(a.amount)}</b></td><td><span class="badge ${c.active ? 'green' : 'red'}">${t(c.active ? 'active' : 'inactive')}</span></td>
          <td><div class="row-actions">${canEdit ? `<button class="btn btn-sm" onclick="App.editContact('${c.id}')">${t('edit')}</button>` : ''}</div></td></tr>`; }).join('')}
        </tbody></table></div>` : `<div class="empty">${t('noData')}</div>`}</div>`;
  }

  async function rangeReport(dir) {
    const p = params(), from = p.get('from') || monthStart(), to = p.get('to') || dzToday();
    const page = dir === 'in' ? 'income' : 'expense';
    const [moves] = await Promise.all([
      sb.from('cash_movements').select('*').eq('office_id', S.officeId).eq('direction', dir).gte('day', from).lte('day', to).order('day', { ascending: false }).order('created_at', { ascending: false }).then(must),
      loadContacts(), loadCats()]);
    const profs = await people(moves.map(m => m.created_by));
    const total = moves.reduce((a, m) => a + num(m.amount), 0);
    const kinds = dir === 'in' ? IN_KINDS : OUT_KINDS;
    const byKind = kinds.map(k => { const xs = moves.filter(m => m.kind === k); return { k, a: xs.reduce((s, m) => s + num(m.amount), 0), n: xs.reduce((s, m) => s + num(m.parcels), 0) }; }).filter(x => x.a);
    const group = (filter, keyFn, nameFn) => {
      const mp = new Map();
      moves.filter(filter).forEach(m => { const key = keyFn(m); const g = mp.get(key) || { key, a: 0, n: 0, parts: {} }; g.a += num(m.amount); g.n += num(m.parcels); g.parts[m.kind] = (g.parts[m.kind] || 0) + num(m.amount); mp.set(key, g); });
      return [...mp.values()].sort((x, y) => y.a - x.a).map(g => ({ ...g, name: nameFn(g.key) }));
    };
    let second;
    if (dir === 'in') {
      const ws = group(m => COLLECT.includes(m.kind), m => m.contact_id, contactName);
      second = `<div class="card"><h2>${t('byWorker')}</h2>${ws.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>${t('worker')}</th>${COLLECT.map(k => `<th>${t('k_' + k)}</th>`).join('')}<th>${t('parcelsCount')}</th><th style="text-align:end">${t('total')}</th></tr></thead><tbody>
        ${ws.map(w => `<tr><td><b>${w.name}</b></td>${COLLECT.map(k => `<td>${w.parts[k] ? money(w.parts[k]) : '<span class="muted">—</span>'}</td>`).join('')}<td class="num">${w.n}</td><td style="text-align:end"><b>${money(w.a)}</b></td></tr>`).join('')}
        </tbody></table></div>` : `<div class="empty">${t('noMovements')}</div>`}</div>`;
    } else {
      const cs = group(m => m.kind === 'expense', m => m.category_id, catName);
      const ms = group(m => m.kind === 'merchant_payout', m => m.contact_id, contactName);
      const list = (xs) => xs.length ? xs.map(x => `<div class="sum-line"><span>${x.name}${x.n ? ` <small class="muted num">(${x.n} ${t('parcelsShort')})</small>` : ''}</span><b>${money(x.a)}</b></div>`).join('') : `<div class="empty">${t('noMovements')}</div>`;
      second = `<section class="grid g2"><div class="card"><h2>${t('byCategory')}</h2>${list(cs)}</div><div class="card"><h2>${t('byMerchant')}</h2>${list(ms)}</div></section>`;
    }
    return rangeBar(page, from, to) + `
      <section class="grid g4">${kpi(t(dir === 'in' ? 'totalIn' : 'totalOut'), money(total), `${t('period')}: <span class="num">${from} → ${to}</span>`, dir === 'in' ? 'var(--green)' : 'var(--red)')}
        ${byKind.map(x => kpi(t('k_' + x.k), money(x.a), x.n ? `<span class="num">${x.n}</span> ${t('parcelsShort')}` : '&nbsp;', KIND_COL[x.k])).join('')}</section>
      ${second}
      <div class="card"><h2>${t('movements')} <span class="badge num">${moves.length}</span></h2>${movesTable(moves, profs, { showDay: true })}</div>`;
  }

  /* ── dashboard data used by app.js ── */
  H.financeDashboard = async () => {
    if (!can(FIN)) return null;
    const today = dzToday(), from = addDays(today, -13);
    const [s, moves] = await Promise.all([summary(today),
      sb.from('cash_movements').select('day, direction, amount').eq('office_id', S.officeId).gte('day', from).lte('day', today).then(must)]);
    const days = Array.from({ length: 14 }, (_, i) => addDays(from, i));
    const series = days.map(d => ({ d, i: moves.filter(m => m.day === d && m.direction === 'in').reduce((a, m) => a + num(m.amount), 0), o: moves.filter(m => m.day === d && m.direction === 'out').reduce((a, m) => a + num(m.amount), 0) }));
    const max = Math.max(1, ...series.flatMap(x => [x.i, x.o]));
    const chart = `<div class="card"><h2>${t('last14')}<span class="legend"><span><i style="background:var(--green)"></i>${t('moneyIn')}</span><span><i style="background:var(--red)"></i>${t('moneyOut')}</span></span></h2>
      <div class="bars" role="img" aria-label="${t('last14')}">${series.map(x => `<a class="bar" href="#/cash?d=${x.d}" title="${x.d}"><span style="height:${Math.round(x.i / max * 160)}px;background:var(--green)"></span><span style="height:${Math.round(x.o / max * 160)}px;background:var(--red)"></span></a>`).join('')}</div>
      <div class="bar-days">${series.map(x => `<span class="num">${x.d.slice(8)}</span>`).join('')}</div></div>`;
    return { s, chart, money, kindParcels: k => (s.by_kind?.[k]?.parcels || 0) };
  };
  H.FIN = FIN;
}
