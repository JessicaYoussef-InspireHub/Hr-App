/* ============================================================
   Expenses feature — Expenses list · Add/Edit expense · My Reports · Create/Edit report
   Mirrors app: ExpensesScreen, AddExpensesScreen, EditExpenseScreen, MyReportScreen,
   CreateReportScreen, EditReportScreen + all sheets/dialogs (filter, upload, payment type,
   analytic distribution, add-more-expenses, calendar, discard guard, delete, cannot edit).
   ============================================================ */
(function () {
  addStrings({
    en: {
      ex_cannot_edit_exp: 'This expense cannot be edited because its status is “%1$s”.',
      ex_cannot_edit_rep: 'This report cannot be edited because its status is “%1$s”.',
      ex_cannot_delete_reason: 'Approved or paid expenses can’t be deleted.',
      ex_cannot_delete_rep_reason: 'Approved reports can’t be deleted.',
      ex_done: 'Paid', ex_no_match: 'No expenses match your filters', ex_no_match_rep: 'No reports match your filter',
      ex_clear_filters: 'Clear filters', ex_count: '%1$s expenses', ex_rep_count: '%1$s reports', ex_tax_amount: 'Tax amount',
      ex_converted: '≈ %1$s in company currency', ex_locked_pay: 'Payment type is set by the report you are adding to.',
      ex_swipe_hint: 'Swipe a card sideways to delete it', ex_sar: 'SAR', ex_add_tax: 'Add tax', ex_send_report: 'Send to manager',
      ex_send_expense: 'Submit expense', ex_tax_short: 'tax', fs_details: 'Details', fs_amount: 'Amount', fs_payment: 'Payment', fs_more: 'Notes & attachments', ex_available: '%1$s available', ex_sel_empty: 'No expenses in this report yet',
      ex_cur_SAR: 'Saudi Riyal', ex_cur_USD: 'US Dollar', ex_cur_EUR: 'Euro', ex_report_total: 'Report total',
      ex_filters_on: 'Filters applied', ex_lines_total: 'Total %1$s%%', ex_receipt: 'Receipt', ex_new_report: 'New report',
    },
    ar: {
      ex_cannot_edit_exp: 'لا يمكن تعديل هذا المصروف لأن حالته «%1$s».',
      ex_cannot_edit_rep: 'لا يمكن تعديل هذا التقرير لأن حالته «%1$s».',
      ex_cannot_delete_reason: 'لا يمكن حذف المصروفات المعتمدة أو المدفوعة.',
      ex_cannot_delete_rep_reason: 'لا يمكن حذف التقارير المعتمدة.',
      ex_done: 'مدفوع', ex_no_match: 'لا توجد مصروفات مطابقة للتصفية', ex_no_match_rep: 'لا توجد تقارير مطابقة للتصفية',
      ex_clear_filters: 'مسح التصفية', ex_count: '%1$s مصروفات', ex_rep_count: '%1$s تقارير', ex_tax_amount: 'قيمة الضريبة',
      ex_converted: '≈ %1$s بعملة الشركة', ex_locked_pay: 'نوع الدفع محدد حسب التقرير الذي تضيف إليه.',
      ex_swipe_hint: 'اسحب البطاقة جانبًا لحذفها', ex_sar: 'ر.س', ex_add_tax: 'إضافة ضريبة', ex_send_report: 'إرسال إلى المدير',
      ex_send_expense: 'إرسال المصروف', ex_tax_short: 'ضريبة', fs_details: 'التفاصيل', fs_amount: 'المبلغ', fs_payment: 'الدفع', fs_more: 'الملاحظات والمرفقات', ex_available: '%1$s متاح', ex_sel_empty: 'لا توجد مصروفات في هذا التقرير بعد',
      ex_cur_SAR: 'ريال سعودي', ex_cur_USD: 'دولار أمريكي', ex_cur_EUR: 'يورو', ex_report_total: 'إجمالي التقرير',
      ex_filters_on: 'تم تطبيق التصفية', ex_lines_total: 'الإجمالي %1$s%%', ex_receipt: 'إيصال', ex_new_report: 'تقرير جديد',
    },
  });

  /* ---------------- sample data ---------------- */
  defineData('expenses', () => ({
    currencies: [
      { code: 'SAR', symbol: 'SAR', pos: 'after', rate: 1, company: true },
      { code: 'USD', symbol: '$', pos: 'before', rate: 3.75 },
      { code: 'EUR', symbol: '€', pos: 'before', rate: 4.05 },
    ],
    categories: [
      { id: 1, code: 'TRANS', en: 'Travel', ar: 'السفر', den: 'Flights, trains, taxis and ride-hailing', dar: 'رحلات الطيران والقطارات وسيارات الأجرة' },
      { id: 2, code: 'FOOD', en: 'Meals', ar: 'الوجبات', den: 'Business meals with clients or the team', dar: 'وجبات العمل مع العملاء أو الفريق' },
      { id: 3, code: 'MIL', en: 'Mileage', ar: 'المسافة المقطوعة', den: 'Personal car use, reimbursed per km', dar: 'استخدام السيارة الشخصية، يُعوَّض لكل كم' },
      { id: 4, code: 'HOTEL', en: 'Accommodation', ar: 'الإقامة', den: 'Hotel nights during business trips', dar: 'ليالي الفندق خلال رحلات العمل' },
      { id: 5, code: 'OFF', en: 'Office Supplies', ar: 'مستلزمات المكتب', den: 'Stationery, small equipment and tickets', dar: 'القرطاسية والمعدات الصغيرة والتذاكر' },
    ],
    taxes: [
      { id: 1, en: 'VAT 15%', ar: 'ضريبة القيمة المضافة 15%', amount: 15, type: 'percent' },
      { id: 2, en: 'Service fee', ar: 'رسوم خدمة', amount: 10, type: 'fixed' },
    ],
    accounts: [
      { id: 1, en: 'Project Alpha', ar: 'مشروع ألفا' },
      { id: 2, en: 'Project Riyadh Expansion', ar: 'مشروع توسعة الرياض' },
      { id: 3, en: 'Internal Ops', ar: 'العمليات الداخلية' },
    ],
    expenses: [
      { id: 1, en: 'Taxi to client meeting', ar: 'تاكسي لاجتماع العميل', cat: 1, date: '2026-11-30', amount: 85, cur: 'SAR', taxes: [], state: 'draft', pay: 'own_account', notes: '', analytic: { 1: 100 }, files: [] },
      { id: 2, en: 'Team lunch — Q4 kickoff', ar: 'غداء الفريق — انطلاقة الربع الرابع', cat: 2, date: '2026-11-28', amount: 420, cur: 'SAR', taxes: [1], state: 'draft', pay: 'own_account', notes: '8 attendees', analytic: { 3: 100 }, files: [{ name: 'receipt_lunch.jpg', kind: 'img' }] },
      { id: 3, en: 'Hotel — Jeddah workshop', ar: 'فندق — ورشة جدة', cat: 4, date: '2026-11-24', amount: 1280, cur: 'SAR', taxes: [1], state: 'reported', pay: 'company_account', notes: '2 nights', analytic: { 1: 60, 2: 40 }, files: [{ name: 'hotel_invoice.pdf', kind: 'pdf' }] },
      { id: 4, en: 'Flight RUH – JED', ar: 'رحلة الرياض – جدة', cat: 1, date: '2026-11-23', amount: 640, cur: 'SAR', taxes: [1], state: 'reported', pay: 'company_account', notes: '', analytic: { 1: 100 }, files: [{ name: 'boarding_pass.pdf', kind: 'pdf' }] },
      { id: 5, en: 'Ergonomic office chair', ar: 'كرسي مكتب مريح', cat: 5, date: '2026-11-18', amount: 150, cur: 'USD', taxes: [], state: 'draft', pay: 'company_account', notes: '', analytic: {}, files: [] },
      { id: 6, en: 'Client dinner', ar: 'عشاء مع العميل', cat: 2, date: '2026-11-10', amount: 390, cur: 'SAR', taxes: [1], state: 'approved', pay: 'own_account', notes: '', analytic: { 2: 100 }, files: [{ name: 'dinner.jpg', kind: 'img' }] },
      { id: 7, en: 'Mileage — site visit', ar: 'مسافة — زيارة موقع', cat: 3, date: '2026-11-05', amount: 120, cur: 'SAR', taxes: [], state: 'refused', pay: 'own_account', notes: '96 km', analytic: {}, files: [] },
      { id: 8, en: 'Conference ticket', ar: 'تذكرة مؤتمر', cat: 5, date: '2026-10-28', amount: 250, cur: 'EUR', taxes: [2], state: 'done', pay: 'company_account', notes: '', analytic: { 3: 100 }, files: [{ name: 'ticket.pdf', kind: 'pdf' }] },
    ],
    reports: [
      { id: 1, en: 'Jeddah workshop — November', ar: 'ورشة جدة — نوفمبر', state: 'draft', ids: [3, 4] },
      { id: 2, en: 'October client visits', ar: 'زيارات العملاء — أكتوبر', state: 'approve', ids: [6, 8] },
      { id: 3, en: 'Site visit mileage', ar: 'مسافة زيارة الموقع', state: 'cancel', ids: [7] },
    ],
  }));

  /* ---------------- helpers ---------------- */
  const X = () => D('expenses');
  const exps = () => (S.sim.empty ? [] : X().expenses);
  const reps = () => (S.sim.empty ? [] : X().reports);
  const L = (o) => (o ? (isAr() ? o.ar || o.en : o.en) : '');
  const lbl = (s) => String(s).replace(/\s*[:：]\s*$/, '');
  const byId = (arr, id) => arr.find(x => String(x.id) === String(id));
  const catOf = (id) => byId(X().categories, id);
  const curOf = (code) => X().currencies.find(c => c.code === code);
  const symOf = (c) => (c.code === 'SAR' ? t('ex_sar') : c.symbol);
  const amt = (v, code = 'SAR') => { const c = curOf(code) || curOf('SAR'); return money(v, symOf(c), c.pos); };
  const toSAR = (v, code) => v * ((curOf(code) || {}).rate || 1);
  const taxOn = (base, ids) => (ids || []).reduce((s, id) => { const tx = byId(X().taxes, id); return s + (!tx ? 0 : tx.type === 'percent' ? base * tx.amount / 100 : tx.amount); }, 0);
  const inReport = (id) => X().reports.some(r => r.ids.includes(id));
  const reportable = (e) => e.state === 'draft' && !inReport(e.id);
  const catIcon = (code) => ({ TRANS: 'plane', FOOD: 'utensils', MIL: 'nav', HOTEL: 'building', OFF: 'briefcase' }[code] || 'receipt');
  const EXP_ST = { draft: ['draft', 'neu'], reported: ['reported', 'info'], approved: ['approved', 'ok'], refused: ['refused', 'err'], done: ['ex_done', 'pri'] };
  const REP_ST = { draft: ['draft', 'neu'], submit: ['submitted', 'info'], approve: ['approved', 'ok'], cancel: ['refused', 'err'] };
  const stLbl = (map, s) => t((map[s] || [s])[0]);
  const stBadge = (map, s) => C.badge(stLbl(map, s), (map[s] || [0, 'neu'])[1]);
  const repTotal = (r) => r.ids.reduce((s, id) => { const e = byId(X().expenses, id); return e ? s + toSAR(e.amount, e.cur) + taxOn(toSAR(e.amount, e.cur), e.taxes) : s; }, 0);
  const nextId = (arr) => arr.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const defF = () => ({ useDate: false, from: null, to: null, useSt: false, st: ['all'], useAtt: false, att: null });

  injectCSS(`
  .ex-card { padding: 14px 14px 12px; border-radius: var(--r-lg); display:flex; gap:12px; align-items:flex-start; cursor:pointer; }
  .ex-card { align-items: center; padding: 12px 10px 12px 12px; gap:10px; } .ex-card > .tile { width:40px; height:40px; border-radius:12px; }
  .ex-l1 { display:flex; align-items:center; gap:6px; min-width:0; }
  .ex-l1 .ex-name { flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ex-clip { color: var(--tx-3); display:inline-flex; flex:none; }
  .ex-l2 { display:flex; align-items:center; gap:6px; margin-top:6px; min-width:0; }
  .ex-l2 .badge { height:22px; font-size:11px; padding:0 8px; }
  .ex-date { display:inline-flex; align-items:center; gap:4px; font-size:12px; white-space:nowrap; }
  .ex-date .ic { color: var(--tx-3); }
  .ex-g { display:grid; grid-template-columns: minmax(0,1fr) auto; column-gap:10px; align-items:center; }
  .ex-g .ex-l2 { grid-column: 1 / -1; margin-top:6px; } .ex-g .ex-tax { margin-inline-start:auto; font-size:11.5px; overflow:hidden; text-overflow:ellipsis; min-width:0; }
  .ex-tax { white-space:nowrap; color: var(--tx-3); }
  .rp-foot { display:flex; align-items:center; gap:8px; width:100%; margin-top:12px; padding-top:10px; border-top:1px dashed var(--line); }
  .rp-foot .ex-coll { width:auto; padding:0; }
  .rp-tot { font-size:16px; }
  .rp-items { width:100%; margin-top:8px; }
  .rp-it { display:flex; align-items:center; gap:10px; padding:9px 2px; border-top:1px solid var(--line-2); }
  .rp-it-i { width:30px; height:30px; border-radius:10px; background: var(--pri-soft); color: var(--pri); display:flex; align-items:center; justify-content:center; flex:none; }
  .rp-it-n { font-size:13.5px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .rp-it b { font-size:13px; }
  .ex-card.dim .tile { background: var(--muted-bg); color: var(--tx-3); }
  .ex-name { font-size: 15px; font-weight: 700; line-height: 20px; }
  .ex-amt { font-size: 15px; font-weight: 800; white-space: nowrap; }
  .ex-meta { font-size: 12px; color: var(--tx-2); line-height: 17px; }
  .ex-grip { width: 22px; height: 34px; border-radius: 8px; display:flex; align-items:center; justify-content:center; color: var(--tx-3); margin-inline-end:-6px; flex:none; }
  .ex-grip:hover { background: var(--muted-bg); }
  .ex-foot .btn { height:48px; }
  .ex-foot { position:absolute; left:0; right:0; bottom:100px; padding: 14px 20px 6px; display:flex; gap:10px; background: linear-gradient(to bottom, transparent, var(--bg) 16px); z-index: 20; }
  .ex-foot.nonav { bottom: 24px; padding-bottom: 10px; }
  .fsec { background: var(--surface); border: 1px solid var(--line); border-radius: var(--r-lg); padding: 4px 14px 16px; margin-top: 12px; box-shadow: var(--shadow-1); }
  .fsec:first-child { margin-top: 6px; }
  .fsec-h { display:flex; align-items:center; gap:8px; margin: 12px 2px 0; font-size: 12px; font-weight: 800; letter-spacing: .6px; text-transform: uppercase; color: var(--pri); }
  [dir="rtl"] .fsec-h { letter-spacing: 0; }
  .fsec .field-l { margin-top: 14px; }
  .fsec .field-l > .ic { display: none; }
  .ro-chip { display:flex; align-items:center; gap:10px; min-height:50px; padding: 0 14px 0 8px; border-radius: var(--r-md); background: var(--muted-bg); border: 1px dashed var(--line); color: var(--tx-2); }
  .ro-chip .val { flex:1; font-weight:600; color: var(--tx); }
  .ex-fdot { position:absolute; top:8px; inset-inline-end:8px; width:9px; height:9px; border-radius:50%; background: var(--pri); border:2px solid var(--bg); }
  .iconbtn.ex-act { background: var(--pri-soft); color: var(--pri); border-color: var(--pri-line); }
  .ex-sec { border:1px solid var(--line); border-radius: var(--r-md); padding: 14px; margin-top: 12px; }
  .ex-sec.off .ex-sec-b { opacity:.45; pointer-events:none; }
  .ex-sec-h { display:flex; align-items:center; gap:10px; font-weight:700; font-size:14.5px; width:100%; text-align:start; }
  .ex-conv { margin: 8px 4px 0; font-size: 12.5px; color: var(--tx-2); display:flex; justify-content:space-between; gap:8px; }
  .ex-pill { display:inline-flex; align-items:center; gap:6px; height:32px; padding: 0 6px 0 12px; border-radius:16px; background: var(--pri-soft); color: var(--pri); font-size: 13px; font-weight:600; border:1px solid var(--pri-line); }
  .ex-pill button { width:22px; height:22px; border-radius:50%; display:flex; align-items:center; justify-content:center; color: var(--pri); }
  .ex-pill button:hover { background: var(--surface); }
  .ex-radio { flex:1; display:flex; align-items:center; gap:10px; padding: 12px; border-radius: var(--r-md); border:1.5px solid var(--line); background: var(--surface); font-weight:600; font-size:14px; text-align:start; }
  .ex-radio.on { border-color: var(--pri); background: var(--pri-soft); color: var(--pri); }
  .ex-radio.lock { opacity:.6; cursor:not-allowed; }
  .ex-thumb-img { width:100%; height:52px; border-radius:9px; background: linear-gradient(135deg, #cfe0cb, #8fb08c); display:flex; align-items:center; justify-content:center; color:#fff; }
  :root[data-theme="dark"] .ex-thumb-img { background: linear-gradient(135deg, color-mix(in srgb, #B7F73E 12%, #161A16), color-mix(in srgb, #B7F73E 24%, #161A16)); }
  .ex-thumbs { display:flex; gap:12px; overflow-x:auto; padding: 8px 2px 4px; scrollbar-width:none; }
  .ex-thumbs::-webkit-scrollbar { display:none; }
  .ex-upload-sm { width:88px; height:88px; min-height:0; flex:none; padding:4px; text-align:center; font-size:11px; }
  .ex-mini { display:flex; align-items:center; gap:10px; padding: 10px 12px; border-radius: 14px; background: var(--muted-bg); }
  .ex-coll { display:flex; align-items:center; gap:8px; width:100%; padding: 10px 0 2px; font-size: 13px; font-weight: 700; color: var(--tx-2); }
  .ex-coll .ic { transition: transform .2s; }
  .ex-coll.open .ic.chv { transform: rotate(180deg); }
  .ex-line { display:grid; grid-template-columns: minmax(0,1fr) 84px 32px; gap:8px; align-items:center; padding: 10px 0; border-bottom: 1px dashed var(--line); }
  .ex-line:last-child { border-bottom:0; }
  .ex-line .field { width:auto; min-width:0; min-height: 46px; padding: 0 12px; font-size: 14px; }
  .ex-up-tile { display:flex; flex-direction:column; align-items:center; gap:10px; padding: 18px 8px; border-radius: var(--r-lg); border:1px solid var(--line); background: var(--surface); font-weight:600; font-size:13.5px; }
  .ex-up-tile:hover { border-color: var(--pri); }
  .ex-chk { width:24px; height:24px; border-radius:50%; border:2px solid var(--tx-3); display:flex; align-items:center; justify-content:center; flex:none; color: var(--on-pri); margin-top:10px; }
  .ex-chk.on { background: var(--pri); border-color: var(--pri); }
  .swipe-wrap:not(.swiped):not(.drag) .swipe-bg { opacity: 0; }
  .swipe-bg { transition: opacity .15s; border-radius: var(--r-lg); }
  .ex-row-f > .field { width:auto; min-width:0; }
  .ex-row-f > .field span { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ex-sumrow { display:flex; align-items:center; justify-content:space-between; margin: 4px 2px 10px; }
  `);

  /* ---------------- swipe-to-delete (drag) ---------------- */
  function bindSwipe(root) {
    const rtl = S.lang !== 'en';
    root.querySelectorAll('.swipe-fg').forEach(fg => {
      let x0 = null, dx = 0, moved = false;
      fg.addEventListener('pointerdown', (e) => { if (e.target.closest('.ex-grip,[data-a="ex_send"],[data-a="rp_send"],.ex-coll')) return; x0 = e.clientX; dx = 0; moved = false; fg.style.transition = 'none'; });
      fg.addEventListener('pointermove', (e) => {
        if (x0 == null) return; dx = e.clientX - x0;
        const dir = rtl ? dx : -dx;
        if (Math.abs(dx) > 8) moved = true;
        if (moved) fg.closest('.swipe-wrap').classList.add('drag');
        if (moved && dir > 0) fg.style.transform = `translateX(${Math.max(-110, Math.min(110, dx))}px)`;
      });
      const end = () => {
        if (x0 == null) return;
        fg.style.transition = ''; fg.style.transform = ''; fg.closest('.swipe-wrap').classList.remove('drag');
        const dir = rtl ? dx : -dx;
        const w = fg.closest('.swipe-wrap');
        if (moved) { fg.dataset.drag = '1'; setTimeout(() => delete fg.dataset.drag, 50); }
        if (moved && dir > 50) { root.querySelectorAll('.swipe-wrap.swiped').forEach(o => o !== w && o.classList.remove('swiped')); w.classList.add('swiped'); }
        else if (moved) w.classList.remove('swiped');
        x0 = null;
      };
      fg.addEventListener('pointerup', end); fg.addEventListener('pointerleave', end);
    });
  }
  const swipeGuard = (el) => { const fg = el.closest('.swipe-fg'); if (fg && fg.dataset.drag) return true; const w = el.closest('.swipe-wrap'); if (w && w.classList.contains('swiped')) { w.classList.remove('swiped'); return true; } return false; };
  A.ex_grip = (el) => { const w = el.closest('.swipe-wrap'); const on = !w.classList.contains('swiped'); curScreenEl().querySelectorAll('.swipe-wrap.swiped').forEach(o => o.classList.remove('swiped')); w.classList.toggle('swiped', on); };

  /* ---------------- filter sheet (shared by Expenses & Reports) ---------------- */
  let FS = null;
  function filterSheet(p, kind) {
    FS = { p, kind, fl: JSON.parse(JSON.stringify(p.f || defF())) };
    FS.h = UI.sheet(filterHtml(), { full: kind === 'exp' });
  }
  function filterHtml() {
    const { fl, kind } = FS;
    const sts = kind === 'exp'
      ? [['all', t('all')], ['draft', t('draft')], ['reported', t('reported')], ['approved', t('approved')], ['refused', t('refused')]]
      : [['all', t('all')], ['draft', t('draft')], ['submit', t('submitted')], ['approve', t('approved')], ['cancel', t('refused')]];
    const chips = `<div class="row wrap gap8">${sts.map(([v, l]) => `<button class="chip ${fl.st.includes(v) ? 'on' : ''}" data-a="ex_fSt" data-p="${v}">${fl.st.includes(v) ? ic('check', 14, '', 2.6) : ''}${l}</button>`).join('')}</div>`;
    const bad = fl.useDate && fl.from && fl.to && fl.from > fl.to;
    const sec = (key, icon, title, body) => `<div class="ex-sec ${fl['use' + key] ? '' : 'off'}"><button class="ex-sec-h" data-a="ex_fUse" data-p="${key}"><span class="cbx ${fl['use' + key] ? 'on' : ''}">${fl['use' + key] ? ic('check', 14, '', 3) : ''}</span><span class="tile sm">${ic(icon, 17)}</span><span class="f1">${title}</span></button><div class="ex-sec-b mt12">${body}</div></div>`;
    let body;
    if (kind === 'exp') {
      body = sec('Date', 'calendar', t('filter_by_date'), `<div class="row gap8 ex-row-f">
          <button class="field f1" data-a="ex_fDate" data-p="from" style="min-height:50px">${ic('calendar', 17)}<span class="${fl.from ? 'val' : 'ph'}" style="font-size:13.5px">${fl.from ? fmtDate(fl.from, 'short') : lbl(t('from'))}</span></button>
          <button class="field f1 ${bad ? 'err' : ''}" data-a="ex_fDate" data-p="to" style="min-height:50px">${ic('calendar', 17)}<span class="${fl.to ? 'val' : 'ph'}" style="font-size:13.5px">${fl.to ? fmtDate(fl.to, 'short') : lbl(t('to'))}</span></button></div>
          ${bad ? `<div class="help-err">${ic('alertc', 14)}${t('please_check_the_date_you_entered')}</div>` : ''}`)
        + sec('St', 'tag', t('filter_by_status'), chips)
        + sec('Att', 'clip', t('filter_by_attachment'), `<div class="row wrap gap8">${[['has', t('has_attachment'), 'clip'], ['none', t('no_attachment'), 'x']].map(([v, l, i]) => `<button class="chip ${fl.att === v ? 'on' : ''}" data-a="ex_fAtt" data-p="${v}">${ic(i, 14, '', 2.2)}${l}</button>`).join('')}</div>`);
    } else {
      body = `<div class="field-l" style="margin-top:4px">${ic('tag', 15)}${t('filter_by_status')}</div>${chips}`;
    }
    return C.sheet({
      title: kind === 'exp' ? t('expenses') : t('my_reports'), sub: t('filter_by_status').split(' ')[0] === 'Filter' ? '' : '',
      body, foot: `<button class="btn o f1" data-a="ex_fReset">${ic('refresh', 18)}${t('reset')}</button><button class="btn p f1 ${bad ? 'dis' : ''}" data-a="ex_fApply">${t('apply')}</button>`,
    });
  }
  const reFS = () => FS.h.set(filterHtml());
  A.ex_fUse = (el, k) => { FS.fl['use' + k] = !FS.fl['use' + k]; if (k === 'Date' && !FS.fl.useDate) { FS.fl.from = FS.fl.to = null; } reFS(); };
  A.ex_fSt = (el, v) => {
    const fl = FS.fl; if (FS.kind === 'rep') fl.useSt = true;
    if (v === 'all') fl.st = ['all'];
    else { fl.st = fl.st.filter(x => x !== 'all'); fl.st.includes(v) ? fl.st = fl.st.filter(x => x !== v) : fl.st.push(v); if (!fl.st.length) fl.st = ['all']; }
    reFS();
  };
  A.ex_fAtt = (el, v) => { FS.fl.att = FS.fl.att === v ? null : v; reFS(); };
  A.ex_fDate = async (el, k) => { const d = await UI.pickDate({ value: FS.fl[k] || TODAY(), title: lbl(t(k)) }); if (d) { FS.fl[k] = d; reFS(); } };
  A.ex_fApply = () => { FS.p.f = FS.fl; FS.h.close(true); refresh(); };
  A.ex_fReset = () => { FS.p.f = defF(); FS.h.close(true); refresh(); };
  const filterOn = (p) => { const f = p.f || defF(); return f.useDate && (f.from || f.to) || f.useSt && !f.st.includes('all') || f.useAtt && !!f.att; };

  /* =========================================================
     EXPENSES LIST
     ========================================================= */
  function filteredExp(p) {
    const f = p.f || defF(), q = (p.q || '').toLowerCase();
    return exps().filter(e => (!q || L(e).toLowerCase().includes(q) || e.en.toLowerCase().includes(q))
      && (!f.useDate || ((!f.from || e.date >= f.from) && (!f.to || e.date <= f.to)))
      && (!f.useSt || f.st.includes('all') || f.st.includes(e.state))
      && (!f.useAtt || !f.att || (f.att === 'has' ? e.files.length > 0 : e.files.length === 0)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  }
  function expCard(e, p) {
    const c = catOf(e.cat) || {}, dim = !reportable(e), sel = p.sel;
    const tax = taxOn(e.amount, e.taxes);
    const sendBtn = !S.sim.odoo17 && !sel ? (e.sent || e.state !== 'draft'
      ? `<span class="iconbtn" style="width:34px;height:34px;color:var(--ok)" title="${t('submitted')}">${ic('checkc', 19)}</span>`
      : `<button class="iconbtn boxed" style="width:34px;height:34px" data-a="ex_send" data-p="${e.id}" aria-label="${t('ex_send_expense')}">${ic('send', 16, 'flip')}</button>`) : '';
    return `<div class="swipe-wrap" style="margin-bottom:10px">
      <div class="swipe-bg" data-a="ex_swDel" data-p="${e.id}">${ic('trash', 18)}${t('delete')}</div>
      <div class="swipe-fg card ex-card ${dim ? 'dim' : ''}" data-a="ex_open" data-p="${e.id}">
        ${sel ? `<span class="ex-chk ${sel.includes(e.id) ? 'on' : ''}">${sel.includes(e.id) ? ic('check', 14, '', 3) : ''}</span>` : ''}
        <span class="tile">${ic(catIcon(c.code), 20)}</span>
        <div class="f1">
          <div class="ex-g"><div class="ex-l1"><div class="ex-name">${esc(L(e))}</div>${e.files.length ? `<span class="ex-clip" title="${t('attachments')}">${ic('clip', 14)}</span>` : ''}</div><div class="ex-amt num">${amt(e.amount, e.cur)}</div>
          <div class="ex-l2">${stBadge(EXP_ST, e.state)}<span class="ex-meta ex-date" title="${t('you_added_this_expense_on')} ${fmtDate(e.date, 'short')}">${ic('calendar', 13)}${fmtDate(e.date, 'short')}</span>${tax ? `<span class="ex-meta ex-tax" title="${amt(tax, e.cur)}">+${N((+tax).toFixed(2))} ${t('ex_tax_short')}</span>` : ''}</div></div>
        </div>
        ${sendBtn}
        ${!sel ? `<button class="ex-grip" data-a="ex_grip" aria-label="${t('delete')}">${ic('more', 18)}</button>` : ''}
      </div></div>`;
  }
  function expList(p) {
    if (!exps().length) return C.empty({ icon: 'receipt', badge: 'plus', ghosts: ['rcpt', 'row:camera'], title: t('no_expenses_yet'), sub: t('es_exp_msg'), btn: `<button class="btn p mt20" data-go="ExpenseForm" data-gp='{"mode":"add","source":"expenses"}'>${ic('plus', 18)}${t('new_expense')}</button>` });
    const list = filteredExp(p);
    if (!list.length) return C.empty({ icon: 'filter', badge: 'x', soft: true, ghosts: ['chip', 'rcpt'], title: t('ex_no_match'), sub: t('es_nomatch_msg'), btn: `<button class="btn s mt20" data-a="ex_clearF">${ic('refresh', 18)}${t('ex_clear_filters')}</button>` });
    return `<div class="ex-sumrow"><span class="t-sm">${t('ex_count', list.length)}</span><span class="t-xs row gap6">${ic('more', 14)}${t('ex_swipe_hint')}</span></div>` + list.map(e => expCard(e, p)).join('');
  }
  const selBar = (p, n, total) => `<header class="appbar"><button class="iconbtn" data-a="ex_selCancel" aria-label="${t('cancel')}">${ic('x', 22)}</button><div class="ttl">${t('item_selected', n)}</div>
      <button class="btn g sm" data-a="ex_selAll">${n && n === total ? t('unselect_all') : t('select_all')}</button>
      <button class="iconbtn ${n ? 't-err' : ''}" data-a="ex_selDel" ${n ? '' : 'disabled style="opacity:.35"'} aria-label="${t('delete')}">${ic('trash', 21)}</button></header>`;

  Screens.Expenses = {
    group: 'Expenses', label: 'Expenses', bnav: '',
    render(p) {
      p.f = p.f || defF();
      const list = filteredExp(p), on = filterOn(p);
      const head = p.sel ? selBar(p, p.sel.length, list.length)
        : C.appbar({ title: t('expenses'), actions: exps().length ? `<button class="iconbtn" data-a="ex_selMode" aria-label="${t('select_all')}">${ic('checkc', 22)}</button>` : '' });
      const chipsOn = on ? `<div class="row gap8 mt12 wrap"><span class="badge pri">${ic('sliders', 13)}${t('ex_filters_on')}</span><button class="t-sm b t-pri" data-a="ex_clearF">${t('ex_clear_filters')}</button></div>` : '';
      return `${head}
        <div class="pad" style="padding-top:4px"><div class="row gap10"><div class="search f1">${ic('search', 18)}<input id="exq" placeholder="${t('search_expenses_by_name')}" value="${esc(p.q || '')}"></div>
        <button class="iconbtn boxed ${on ? 'ex-act' : ''}" data-a="ex_filter" style="width:48px;height:48px;border-radius:15px" aria-label="${t('filter_by_status')}">${ic('sliders', 20)}${on ? '<span class="ex-fdot"></span>' : ''}</button></div>${chipsOn}</div>
        <div class="scroll pad" style="padding-top:12px;padding-bottom:200px"><div id="exlist">${expList(p)}</div></div>
        ${p.sel ? '' : `<div class="ex-foot"><button class="btn p f1" data-go="ExpenseForm" data-gp='{"mode":"add","source":"expenses"}'>${ic('plus', 19)}${t('new_expense')}</button>${S.sim.odoo17 ? `<button class="btn o" data-a="ex_reportsMenu">${ic('report', 19)}${t('reports')}${ic('chevU', 16)}</button>` : ''}</div>`}`;
    },
    mount(root, p) {
      const q = root.querySelector('#exq');
      if (q) q.oninput = () => { p.q = q.value; root.querySelector('#exlist').innerHTML = expList(p); bindSwipe(root); };
      bindSwipe(root);
    },
    onBack(p) { if (p.sel) { p.sel = null; refresh(); return true; } return false; },
  };

  A.ex_clearF = () => { const c = S.stack[S.stack.length - 1]; c.p.f = defF(); c.p.q = ''; refresh(); };
  A.ex_filter = () => filterSheet(S.stack[S.stack.length - 1].p, 'exp');
  A.ex_selMode = () => { S.stack[S.stack.length - 1].p.sel = []; refresh(); };
  A.ex_selCancel = () => { S.stack[S.stack.length - 1].p.sel = null; refresh(); };
  A.ex_selAll = () => { const p = S.stack[S.stack.length - 1].p; const ids = filteredExp(p).map(e => e.id); p.sel = p.sel.length === ids.length ? [] : ids; refresh(); };
  A.ex_open = (el, id) => {
    if (swipeGuard(el)) return;
    const p = S.stack[S.stack.length - 1].p; id = +id;
    if (p.sel) { p.sel.includes(id) ? p.sel = p.sel.filter(x => x !== id) : p.sel.push(id); refresh(); return; }
    const e = byId(X().expenses, id);
    if (!reportable(e)) { UI.dialog({ icon: 'lock', tone: 'warn', title: t('cannot_edit'), msg: t('ex_cannot_edit_exp', stLbl(EXP_ST, e.state)), ok: t('ok') }); return; }
    go('ExpenseForm', { mode: 'edit', id, source: 'expenses' });
  };
  const canDelExp = (e) => !['approved', 'done'].includes(e.state);
  function delExpense(id) {
    const e = byId(X().expenses, id);
    if (!canDelExp(e)) { UI.dialog({ icon: 'alertc', tone: 'err', title: t('cannot_delete'), msg: t('ex_cannot_delete_reason'), ok: t('ok'), onOk: refresh }); return false; }
    X().expenses = X().expenses.filter(x => x.id !== id);
    X().reports.forEach(r => r.ids = r.ids.filter(x => x !== id));
    return true;
  }
  A.ex_swDel = (el, id) => {
    UI.dialog({
      icon: 'trash', danger: true, title: t('delete_confirmation'), msg: t('are_you_sure_you_want_to_delete_this_expense'), ok: t('delete'), cancel: t('cancel'), loadingMs: 600,
      onOk: () => { if (delExpense(+id)) { save(); refresh(); UI.snack(t('expense_deleted_successfully')); } },
      onCancel: () => { const w = el.closest('.swipe-wrap'); w && w.classList.remove('swiped'); },
    });
  };
  A.ex_selDel = () => {
    const p = S.stack[S.stack.length - 1].p, ids = p.sel || []; if (!ids.length) return;
    UI.dialog({
      icon: 'trash', danger: true, title: t('delete_confirmation'), msg: ids.length === 1 ? t('are_you_sure_you_want_to_delete_this_expense') : t('delete_selected_items_message', ids.length), ok: t('delete'), cancel: t('cancel'), loadingMs: 800,
      onOk: () => {
        let ok = 0, bad = 0;
        ids.forEach(id => { const e = byId(X().expenses, id); if (canDelExp(e)) { X().expenses = X().expenses.filter(x => x.id !== id); X().reports.forEach(r => r.ids = r.ids.filter(x => x !== id)); ok++; } else bad++; });
        p.sel = null; save(); refresh();
        UI.snack([ok ? t('deleted_successfully', ok) : '', bad ? t('could_not_be_deleted', bad) : ''].filter(Boolean).join(' - '));
      },
    });
  };
  A.ex_send = async (el, id) => {
    el.innerHTML = '<span class="spin" style="width:16px;height:16px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:block;animation:spin .8s linear infinite"></span>';
    await wait(700);
    const e = byId(X().expenses, +id); e.sent = true; e.state = 'reported'; save(); refresh(); UI.snack(t('expense_sent_successfully'));
  };
  A.ex_reportsMenu = async () => {
    const v = await UI.select({ title: t('reports'), items: [{ value: 'create', label: t('create_report'), icon: 'plus' }, { value: 'view', label: t('view_reports'), icon: 'report' }] });
    if (v === 'create') startCreateReport();
    if (v === 'view') go('Reports');
  };

  /* create-report flow: nothing reportable → dialog · mixed payment modes → choose · else straight in */
  function startCreateReport() {
    const r = exps().filter(reportable);
    if (!r.length) { UI.dialog({ icon: 'info', tone: 'info', title: t('invalid_request'), msg: t('you_have_no_expense_to_report'), ok: t('ok') }); return; }
    const modes = [...new Set(r.map(e => e.pay))];
    if (modes.length === 1) { go('ReportForm', { mode: 'create', type: modes[0] === 'company_account' ? 'company' : 'employee' }); return; }
    const cnt = (m) => r.filter(e => e.pay === m).length;
    UI.sheet(C.sheet({
      title: t('choose_payment_type'), sub: t('you_cannot_mix_different_payment_types_within_the_same_report_please_choose_one_payment_type'),
      body: `<div class="grid2 mt8">${[['company', 'company_account', 'building', t('company')], ['employee', 'own_account', 'user', t('employee')]].map(([ty, m, i, l]) => `
        <button class="ex-up-tile" data-a="ex_payPick" data-p="${ty}"><span class="tile lg">${ic(i, 28)}</span>${l}<span class="t-xs">${t('ex_count', cnt(m))}</span></button>`).join('')}</div><div style="height:10px"></div>`,
    }));
  }
  window.startCreateReport = startCreateReport;
  A.ex_payPick = (el, ty) => { closeAllOverlays(); go('ReportForm', { mode: 'create', type: ty }); };

  /* =========================================================
     ADD / EDIT EXPENSE
     ========================================================= */
  function initForm(p) {
    const e = p.mode === 'edit' ? (byId(X().expenses, p.id) || X().expenses[0]) : null;
    const pm = p.paymentMode ? (/company/.test(p.paymentMode) ? 'company_account' : 'own_account') : 'own_account';
    p.f = e ? { name: L(e), cat: e.cat, date: e.date, amount: String(e.amount), cur: e.cur, taxes: [...e.taxes], analytic: { ...e.analytic }, pay: e.pay, notes: e.notes, files: e.files.map(x => ({ ...x })) }
      : { name: '', cat: null, date: TODAY(), amount: '', cur: null, taxes: [], analytic: {}, pay: pm, notes: '', files: [] };
    p.init = JSON.stringify(p.f); p.err = {};
  }
  const dirty = (p) => p.f && JSON.stringify(p.f) !== p.init;
  function calc(p) {
    const f = p.f, a = parseFloat(f.amount) || 0, c = f.cur ? curOf(f.cur) : null;
    const conv = c && !c.company && a > 0 ? toSAR(a, f.cur) : null;
    const base = conv != null ? conv : a;
    return { a, c, conv, tax: taxOn(base, f.taxes), taxCur: conv != null ? 'SAR' : (f.cur || 'SAR') };
  }
  function calcHtml(p) {
    const k = calc(p);
    const conv = k.conv != null ? `<div class="ex-conv"><span>${t('ex_converted', amt(k.conv))}</span><span class="num">${N('1')} ${t('ex_cur_' + k.c.code)} = ${N(k.c.rate.toFixed(2))} ${t('ex_sar')}</span></div>` : '';
    return { conv, tax: amt(k.tax, k.taxCur) };
  }
  const L2 = (icon, text, req) => `<div class="field-l">${ic(icon, 15)}${lbl(text)}${req ? '<span class="req">*</span>' : ''}</div>`;
  const errL = (m) => m ? `<div class="help-err">${ic('alertc', 14)}${m}</div>` : '';

  Screens.ExpenseForm = {
    group: 'Expenses', label: 'Add Expense', bnav: '',
    jump() { go('ExpenseForm', { mode: 'add', source: 'expenses' }, { anim: 'fade' }); },
    render(p) {
      p.mode = p.mode || 'add';
      if (!p.f) initForm(p);
      const f = p.f, e = p.err || {}, edit = p.mode === 'edit', cat = f.cat ? catOf(f.cat) : null, c = f.cur ? curOf(f.cur) : null;
      const k = calcHtml(p);
      const locked = !!p.paymentMode;
      const accNames = Object.keys(f.analytic).map(id => L(byId(X().accounts, id))).filter(Boolean);
      const thumbs = f.files.map((x, i) => `<div class="thumb">${x.kind === 'img' ? `<div class="ex-thumb-img">${ic('image', 22)}</div>` : `<span class="tile sm err">${ic('file', 18)}</span>`}<span>${esc(x.name)}</span><button class="x" data-a="ex_rmFile" data-p="${i}" aria-label="${t('delete')}">${ic('x', 13, '', 2.6)}</button></div>`).join('');
      return `${C.appbar({ title: edit ? t('edit_expense') : t('add_expenses') })}
      <div class="scroll pad" style="padding-bottom:210px">
        <section class="fsec"><div class="fsec-h">${ic('note', 15)}${t('fs_details')}</div>
        ${L2('note', t('description'), true)}
        <div class="field ${e.name ? 'err' : ''}"><input id="ex_name" value="${esc(f.name)}" placeholder="${t('add_a_description')}"></div>${errL(e.name)}

        ${L2('tag', t('category'), !edit)}
        <button class="field ${e.cat ? 'err' : ''}" data-a="ex_pickCat">${cat ? `<span class="tile sm">${ic(catIcon(cat.code), 17)}</span>` : ic('tag', 18)}<span class="${cat ? 'val' : 'ph'}">${cat ? `[${cat.code}] ${esc(L(cat))}` : t('choose_the_category')}</span>${ic('chevD', 18)}</button>
        ${cat ? `<div class="t-sm" style="font-style:italic;color:var(--pri);margin:6px 4px 0">${esc(isAr() ? cat.dar : cat.den)}</div>` : ''}${errL(e.cat)}

        ${L2('calendar', t('expense_date'))}
        <button class="field" data-a="ex_pickDate">${ic('calendar', 18)}<span class="val">${fmtDate(f.date, 'full')}</span>${ic('chevD', 18)}</button>

        </section><section class="fsec"><div class="fsec-h">${ic('coins', 15)}${t('fs_amount')}</div>
        ${L2('coins', t('total'), true)}
        <div class="row gap8 ex-row-f">
          <div class="field ${e.amount ? 'err' : ''}" style="flex:1.35">${c && c.pos === 'before' ? `<b class="t-pri">${symOf(c)}</b>` : ''}<input id="ex_amt" inputmode="decimal" placeholder="${N('0.00')}" value="${esc(f.amount)}" class="num" style="font-weight:700">${c && c.pos === 'after' ? `<b class="t-pri">${symOf(c)}</b>` : ''}</div>
          <button class="field ${e.cur ? 'err' : ''}" style="flex:1" data-a="ex_pickCur"><span class="${c ? 'val' : 'ph'}" style="font-size:14px">${c ? c.code : t('choose_the_currency')}</span>${ic('chevD', 16)}</button>
        </div>
        <div id="ex_conv">${k.conv}</div>${errL(e.amount)}${errL(e.cur)}

        ${L2('percent', t('included_taxes'))}
        <div class="row wrap gap8">${f.taxes.map(id => { const tx = byId(X().taxes, id); return tx ? `<span class="ex-pill">${esc(L(tx))}<button data-a="ex_rmTax" data-p="${id}" aria-label="${t('delete')}">${ic('x', 13, '', 2.6)}</button></span>` : ''; }).join('')}
          <button class="chip" data-a="ex_pickTax">${ic('plus', 15, '', 2.2)}${f.taxes.length ? t('ex_add_tax') : t('included_taxes_small')}</button></div>
        <div class="kv mt8" style="padding:8px 4px"><span>${t('ex_tax_amount')}</span><span id="ex_tax" class="num ${f.taxes.length ? 't-pri' : ''}">${k.tax}</span></div>

        </section><section class="fsec"><div class="fsec-h">${ic('wallet', 15)}${t('fs_payment')}</div>
        ${L2('pie', t('analytic_distribution'))}
        <button class="field" data-a="ex_analytic">${ic('layers', 18)}<span class="${accNames.length ? 'val' : 'ph'}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${accNames.length ? esc(accNames.join(' | ')) : t('analytic_distribution_small')}</span>${ic('chevR', 18, 'flip')}</button>

        ${L2('wallet', t('paid_by'))}
        <div class="row gap10">${[['own_account', 'user', t('employee')], ['company_account', 'building', t('company')]].map(([v, i, l]) => `<button class="ex-radio ${f.pay === v ? 'on' : ''} ${locked ? 'lock' : ''}" data-a="ex_pay" data-p="${v}"><span class="radio ${f.pay === v ? 'on' : ''}"></span>${ic(i, 18)}<span class="f1">${l}</span>${locked && f.pay === v ? ic('lock', 15) : ''}</button>`).join('')}</div>
        ${locked ? `<div class="t-xs row gap6" style="margin:8px 4px 0">${ic('info', 14)}${t('ex_locked_pay')}</div>` : ''}

        </section><section class="fsec"><div class="fsec-h">${ic('clip', 15)}${t('fs_more')}</div>
        ${L2('note', t('notes'))}
        <div class="field ta"><textarea id="ex_notes" placeholder="${t('add_your_notes')}">${esc(f.notes)}</textarea></div>

        ${L2('clip', t('attachments'))}
        ${f.files.length ? `<div class="ex-thumbs"><button class="upload ex-upload-sm" data-a="ex_upload">${ic('upload', 22)}${t('upload_file')}</button>${thumbs}</div>`
          : `<button class="upload" style="width:100%" data-a="ex_upload"><span class="tile">${ic('image', 22)}</span>${t('tap_to_upload_image_or_file')}<span class="t-xs">${t('pdf_jbg_png_max_5mb')}</span></button>`}
        </section>
      </div>
      <div class="ex-foot"><button class="btn o f1" data-a="ex_formDiscard">${t('discard')}</button><button class="btn p f1" data-a="ex_formSave">${edit ? t('update') : t('save')}</button></div>`;
    },
    mount(root, p) {
      const f = p.f;
      const n = root.querySelector('#ex_name'); n.oninput = () => { f.name = n.value; };
      const no = root.querySelector('#ex_notes'); no.oninput = () => { f.notes = no.value; };
      const a = root.querySelector('#ex_amt');
      a.oninput = () => {
        let v = a.value.replace(/[^\d.]/g, ''); const parts = v.split('.'); if (parts.length > 2) v = parts[0] + '.' + parts.slice(1).join('');
        if (parts[1] && parts[1].length > 2) v = parts[0] + '.' + parts[1].slice(0, 2);
        if (v !== a.value) a.value = v; f.amount = v;
        const k = calcHtml(p); root.querySelector('#ex_conv').innerHTML = k.conv; root.querySelector('#ex_tax').innerHTML = k.tax;
      };
    },
    onBack(p) {
      if (p.force || !dirty(p)) return false;
      UI.dialog({ icon: 'alert', tone: 'warn', title: t('discard_changes'), msg: t('you_have_unsaved_changes_are_you_sure_you_want_to_discard_them'), ok: t('discard'), cancel: t('cancel'), danger: true, onOk: () => { p.force = true; back(); } });
      return true;
    },
  };
  const FP = () => S.stack[S.stack.length - 1].p;
  A.ex_pickCat = async () => {
    const p = FP();
    const v = await UI.select({ title: lbl(t('category')), search: true, value: p.f.cat, emptyText: t('no_categories_available'), items: X().categories.map(c => ({ value: c.id, label: `[${c.code}] ${L(c)}`, sub: isAr() ? c.dar : c.den, icon: catIcon(c.code) })) });
    if (v == null) return;
    p.f.cat = v; p.err.cat = '';
    const c = catOf(v); if (p.mode !== 'edit' && !p.f.name.trim()) p.f.name = `[${c.code}] ${L(c)}`;
    refresh();
  };
  A.ex_pickDate = async () => { const p = FP(); const d = await UI.pickDate({ value: p.f.date, title: lbl(t('expense_date')) }); if (d) { p.f.date = d; refresh(); } };
  A.ex_pickCur = async () => {
    const p = FP();
    const v = await UI.select({ title: t('choose_the_currency'), search: true, value: p.f.cur, emptyText: t('no_currencies_available'), items: X().currencies.map(c => ({ value: c.code, label: c.code, sub: `${t('ex_cur_' + c.code)} · ${symOf(c)}` })) });
    if (v) { p.f.cur = v; p.err.cur = ''; refresh(); }
  };
  A.ex_pickTax = async () => {
    const p = FP();
    const v = await UI.select({ title: lbl(t('included_taxes')), search: true, multi: true, value: p.f.taxes, emptyText: t('no_taxes_available'), items: X().taxes.map(x => ({ value: x.id, label: L(x), sub: x.type === 'percent' ? N(x.amount) + '%' : amt(x.amount) })) });
    if (v) { p.f.taxes = v; refresh(); }
  };
  A.ex_rmTax = (el, id) => { const p = FP(); p.f.taxes = p.f.taxes.filter(x => String(x) !== String(id)); refresh(); };
  A.ex_pay = (el, v) => { const p = FP(); if (p.paymentMode) { UI.snack(t('ex_locked_pay')); return; } p.f.pay = v; refresh(); };

  /* analytic distribution sheet */
  let AN = null;
  function anHtml() {
    const tot = AN.lines.reduce((s, l) => s + (parseFloat(l.pct) || 0), 0);
    return C.sheet({
      title: lbl(t('analytic_distribution')),
      body: `<div class="row sb" style="padding:4px 2px 6px;font-size:12.5px;font-weight:700;color:var(--tx-2)"><span id="an_tot">${t('projects')} (${N(tot)}%)</span><span style="width:124px">${t('percentage')}</span></div>
        ${AN.lines.map((l, i) => { const a = l.acc ? byId(X().accounts, l.acc) : null; return `<div class="ex-line">
          <button class="field" data-a="an_acc" data-p="${i}"><span class="${a ? 'val' : 'ph'}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a ? esc(L(a)) : lbl(t('analytic_distribution_small'))}</span>${ic('chevD', 15)}</button>
          <div class="field"><input data-pi="${i}" inputmode="numeric" style="width:100%" value="${esc(l.pct)}" class="num" style="font-weight:700">${ic('percent', 14)}</div>
          <button class="iconbtn t-err" style="width:32px;height:32px" data-a="an_del" data-p="${i}" aria-label="${t('delete')}">${ic('trash', 17)}</button></div>`; }).join('')}
        <button class="btn g" data-a="an_add" style="padding:0 4px">${ic('plus', 17)}${t('add_a_line')}</button>`,
      foot: `<button class="btn p full" data-a="an_apply">${t('apply')}</button>`,
    });
  }
  function anMount(h) {
    h.el.querySelectorAll('[data-pi]').forEach(inp => inp.oninput = () => {
      inp.value = inp.value.replace(/\D/g, ''); AN.lines[+inp.dataset.pi].pct = inp.value;
      const tot = AN.lines.reduce((s, l) => s + (parseFloat(l.pct) || 0), 0); h.el.querySelector('#an_tot').textContent = `${t('projects')} (${N(tot)}%)`;
    });
  }
  A.ex_analytic = () => {
    const p = FP();
    const lines = Object.entries(p.f.analytic).map(([acc, pct]) => ({ acc: +acc, pct: String(pct) }));
    AN = { p, lines: lines.length ? lines : [{ acc: null, pct: '100' }] };
    AN.h = UI.sheet(anHtml(), { mount: anMount });
  };
  A.an_acc = async (el, i) => {
    const v = await UI.select({ title: t('projects'), search: true, value: AN.lines[i].acc, emptyText: t('no_analytic_distribution_available'), items: X().accounts.map(a => ({ value: a.id, label: L(a), icon: 'layers' })) });
    if (v != null) { AN.lines[i].acc = v; AN.h.set(anHtml()); }
  };
  A.an_del = (el, i) => { if (AN.lines.length <= 1) return; AN.lines.splice(+i, 1); AN.h.set(anHtml()); };
  A.an_add = () => { AN.lines.push({ acc: null, pct: '100' }); AN.h.set(anHtml()); };
  A.an_apply = () => {
    const m = {}; AN.lines.forEach(l => { if (l.acc != null) m[l.acc] = (m[l.acc] || 0) + (parseFloat(l.pct) || 0); });
    AN.p.f.analytic = m; AN.h.close(true); refresh();
  };

  /* upload sheet: Gallery / Camera / Files */
  A.ex_upload = () => {
    UI.sheet(C.sheet({
      title: t('choose_option'),
      body: `<div class="grid3 mt8">${[['gallery', 'image'], ['camera', 'camera'], ['files', 'file']].map(([k, i]) => `<button class="ex-up-tile" data-a="ex_addFile" data-p="${k}"><span class="tile lg">${ic(i, 26)}</span>${t(k)}</button>`).join('')}</div><div style="height:10px"></div>`,
    }));
  };
  A.ex_addFile = async (el, k) => {
    const p = FP(); closeAllOverlays();
    await UI.loading(500);
    const n = p.f.files.length + 1;
    p.f.files.push(k === 'files' ? { name: `Invoice_88${10 + n}.pdf`, kind: 'pdf' } : { name: k === 'camera' ? `IMG_0930_${n}.jpg` : `Receipt_${n}.jpg`, kind: 'img' });
    refresh();
  };
  A.ex_rmFile = (el, i) => {
    const p = FP();
    UI.dialog({ icon: 'trash', danger: true, title: t('delete_confirmation'), msg: t('are_you_sure_you_want_to_delete_this_item'), ok: t('delete'), cancel: t('cancel'), onOk: () => { p.f.files.splice(+i, 1); refresh(); } });
  };
  A.ex_formDiscard = () => back();
  A.ex_formSave = async (el) => {
    const p = FP(), f = p.f, edit = p.mode === 'edit', err = {};
    if (!f.name.trim()) err.name = t('please_enter_description');
    if (!edit && !f.cat) err.cat = t('please_select_a_category');
    if (!(parseFloat(f.amount) > 0)) err.amount = t('please_enter_amount');
    if (!edit && !f.cur) err.cur = t('please_select_a_currency');
    p.err = err;
    if (Object.keys(err).length) { refresh(); const s = curScreenEl().querySelector('.field.err'); s && s.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    el.innerHTML = '<span class="spin"></span>'; el.classList.add('dis');
    await wait(800);
    const prev = S.stack[S.stack.length - 2];
    if (edit) {
      const e = byId(X().expenses, p.id);
      Object.assign(e, { en: f.name, ar: f.name, cat: f.cat, date: f.date, amount: parseFloat(f.amount), cur: f.cur || 'SAR', taxes: f.taxes, analytic: f.analytic, pay: f.pay, notes: f.notes, files: f.files });
      save(); p.force = true;
      if (prev) back(); else go('Expenses', {}, { replace: true });
      UI.snack(t('expense_updated_successfully'));
      return;
    }
    const id = nextId(X().expenses);
    X().expenses.push({ id, en: f.name, ar: f.name, cat: f.cat, date: f.date, amount: parseFloat(f.amount), cur: f.cur, taxes: f.taxes, analytic: f.analytic, pay: f.pay, notes: f.notes, files: f.files, state: 'draft' });
    save(); p.force = true;
    if ((p.source === 'create_report' || p.source === 'edit_report') && prev && prev.name === 'ReportForm' && prev.p.f) { prev.p.f.sel.push(id); back(); }
    else if (prev && prev.name === 'Expenses') back();
    else go('Expenses', {}, { replace: true });
    UI.snack(t('expense_created_successfully'));
  };

  /* =========================================================
     MY REPORTS
     ========================================================= */
  function filteredRep(p) {
    const f = p.f || defF(), q = (p.q || '').toLowerCase();
    return reps().filter(r => (!q || L(r).toLowerCase().includes(q) || r.en.toLowerCase().includes(q)) && (!f.useSt || f.st.includes('all') || f.st.includes(r.state))).sort((a, b) => b.id - a.id);
  }
  const repEditable = (r) => r.state === 'draft' || r.state === 'cancel';
  function repCard(r, p) {
    const sel = p.sel, open = (p.open || {})[r.id] === true, ed = repEditable(r);
    const items = r.ids.map(id => byId(X().expenses, id)).filter(Boolean);
    return `<div class="swipe-wrap" style="margin-bottom:12px">
      <div class="swipe-bg" data-a="rp_swDel" data-p="${r.id}">${ic('trash', 18)}${t('delete')}</div>
      <div class="swipe-fg card ex-card ${ed ? '' : 'dim'}" style="flex-direction:column;gap:0" data-a="rp_open" data-p="${r.id}">
        <div class="row gap12" style="width:100%;align-items:flex-start">
          ${sel ? `<span class="ex-chk ${sel.includes(r.id) ? 'on' : ''}" style="margin-top:10px">${sel.includes(r.id) ? ic('check', 14, '', 3) : ''}</span>` : ''}
          <span class="tile">${ic('report', 21)}</span>
          <div class="f1"><div class="ex-name">${esc(L(r))}</div><div class="ex-l2">${stBadge(REP_ST, r.state)}<span class="ex-meta">${t('ex_count', items.length)}</span></div></div>
          ${sel ? '' : (ed ? `<button class="iconbtn boxed" style="width:38px;height:38px" data-a="rp_send" data-p="${r.id}" aria-label="${t('ex_send_report')}">${ic('send', 17, 'flip')}</button>`
            : `<span class="iconbtn" style="width:38px;height:38px;color:var(--ok)" title="${t('submitted')}">${ic('checkc', 21)}</span>`)}
          ${sel ? '' : `<button class="ex-grip" data-a="ex_grip" aria-label="${t('delete')}">${ic('more', 18)}</button>`}
        </div>
        <div class="rp-foot"><button class="ex-coll ${open ? 'open' : ''}" data-a="rp_toggle" data-p="${r.id}">${lbl(t('expenses_report'))}${ic('chevD', 16, 'chv')}</button><span class="f1"></span><span class="t-xs">${t('ex_report_total')}</span><b class="num rp-tot">${amt(repTotal(r))}</b></div>
        ${open ? `<div class="rp-items">${items.map(e => `<div class="rp-it"><span class="rp-it-i">${ic(catIcon((catOf(e.cat) || {}).code), 15)}</span><div class="f1"><div class="rp-it-n">${esc(L(e))}</div><div class="t-xs">${fmtDate(e.date, 'short')}</div></div><b class="num">${amt(e.amount, e.cur)}</b></div>`).join('') || C.emptyMini('receipt', t('ex_sel_empty'))}</div>` : ''}
      </div></div>`;
  }
  function repList(p) {
    if (!reps().length) return C.empty({ icon: 'report', badge: 'plus', ghosts: ['row:receipt', 'row:send'], title: t('no_reports_yet'), sub: t('es_rep_msg'), btn: `<button class="btn p mt20" data-a="rp_create">${ic('plus', 18)}${t('create_report')}</button>` });
    const list = filteredRep(p);
    if (!list.length) return C.empty({ icon: 'filter', badge: 'x', soft: true, ghosts: ['chip', 'row:report'], title: t('ex_no_match_rep'), sub: t('es_nomatch_msg'), btn: `<button class="btn s mt20" data-a="ex_clearF">${ic('refresh', 18)}${t('ex_clear_filters')}</button>` });
    return `<div class="ex-sumrow"><span class="t-sm">${t('ex_rep_count', list.length)}</span><span class="t-xs row gap6">${ic('more', 14)}${t('ex_swipe_hint')}</span></div>` + list.map(r => repCard(r, p)).join('');
  }
  Screens.Reports = {
    group: 'Expenses', label: 'My Reports', bnav: '',
    render(p) {
      p.f = p.f || defF(); const on = filterOn(p), list = filteredRep(p);
      const head = p.sel ? selBar(p, p.sel.length, list.length).replace('ex_selCancel', 'ex_selCancel').replace('data-a="ex_selAll"', 'data-a="rp_selAll"').replace('data-a="ex_selDel"', 'data-a="rp_selDel"')
        : C.appbar({ title: t('my_reports'), actions: reps().length ? `<button class="iconbtn" data-a="ex_selMode" aria-label="${t('select_all')}">${ic('checkc', 22)}</button>` : '' });
      return `${head}
        <div class="pad" style="padding-top:4px"><div class="row gap10"><div class="search f1">${ic('search', 18)}<input id="rpq" placeholder="${t('search_report_by_name')}" value="${esc(p.q || '')}"></div>
        <button class="iconbtn boxed ${on ? 'ex-act' : ''}" data-a="rp_filter" style="width:48px;height:48px;border-radius:15px" aria-label="${t('filter_by_status')}">${ic('sliders', 20)}${on ? '<span class="ex-fdot"></span>' : ''}</button></div></div>
        <div class="scroll pad" style="padding-top:12px;padding-bottom:200px"><div id="rplist">${repList(p)}</div></div>
        ${p.sel || !reps().length ? '' : `<div class="ex-foot"><button class="btn p f1" data-a="rp_create">${ic('plus', 19)}${t('create_another_report')}</button></div>`}`;
    },
    mount(root, p) {
      const q = root.querySelector('#rpq'); if (q) q.oninput = () => { p.q = q.value; root.querySelector('#rplist').innerHTML = repList(p); bindSwipe(root); };
      bindSwipe(root);
    },
    onBack(p) { if (p.sel) { p.sel = null; refresh(); return true; } return false; },
  };
  A.rp_filter = () => filterSheet(FP(), 'rep');
  A.rp_create = () => startCreateReport();
  A.rp_toggle = (el, id) => { const p = FP(); p.open = p.open || {}; p.open[id] = p.open[id] !== true; refresh(); };
  A.rp_selAll = () => { const p = FP(); const ids = filteredRep(p).map(r => r.id); p.sel = p.sel.length === ids.length ? [] : ids; refresh(); };
  A.rp_open = (el, id) => {
    if (swipeGuard(el)) return;
    const p = FP(); id = +id;
    if (p.sel) { p.sel.includes(id) ? p.sel = p.sel.filter(x => x !== id) : p.sel.push(id); refresh(); return; }
    const r = byId(X().reports, id);
    if (!repEditable(r)) { UI.dialog({ icon: 'lock', tone: 'warn', title: t('cannot_edit'), msg: t('ex_cannot_edit_rep', stLbl(REP_ST, r.state)), ok: t('ok') }); return; }
    go('ReportForm', { mode: 'edit', id });
  };
  A.rp_send = async (el, id) => {
    el.innerHTML = '<span class="spin" style="width:16px;height:16px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;display:block;animation:spin .8s linear infinite"></span>';
    await wait(800);
    const r = byId(X().reports, +id); r.state = 'submit'; r.ids.forEach(i => { const e = byId(X().expenses, i); if (e) e.state = 'reported'; });
    save(); refresh(); UI.snack(t('report_sent_to_your_manger_successfully'));
  };
  function delReport(r) { r.ids.forEach(i => { const e = byId(X().expenses, i); if (e && e.state === 'reported') e.state = 'draft'; }); X().reports = X().reports.filter(x => x.id !== r.id); }
  A.rp_swDel = (el, id) => {
    const r = byId(X().reports, +id);
    UI.dialog({
      icon: 'trash', danger: true, title: t('delete_confirmation'), msg: t('are_you_sure_you_want_to_delete_this_report'), ok: t('delete'), cancel: t('cancel'), loadingMs: 600,
      onOk: () => {
        if (r.state === 'approve') { UI.dialog({ icon: 'alertc', tone: 'err', title: t('cannot_delete'), msg: t('ex_cannot_delete_rep_reason'), ok: t('ok'), onOk: refresh }); return; }
        delReport(r); save(); refresh(); UI.snack(t('report_deleted_successfully'));
      },
      onCancel: () => { const w = el.closest('.swipe-wrap'); w && w.classList.remove('swiped'); },
    });
  };
  A.rp_selDel = () => {
    const p = FP(), ids = p.sel || []; if (!ids.length) return;
    UI.dialog({
      icon: 'trash', danger: true, title: t('delete_confirmation'), msg: ids.length === 1 ? t('are_you_sure_you_want_to_delete_this_report') : t('delete_selected_items_message', ids.length), ok: t('delete'), cancel: t('cancel'), loadingMs: 800,
      onOk: () => {
        let ok = 0, bad = 0;
        ids.forEach(id => { const r = byId(X().reports, id); if (!r) return; if (r.state === 'approve') bad++; else { delReport(r); ok++; } });
        p.sel = null; save(); refresh();
        UI.snack([ok ? t('deleted_successfully', ok) : '', bad ? t('could_not_be_deleted', bad) : ''].filter(Boolean).join(' - '));
      },
    });
  };

  /* =========================================================
     CREATE / EDIT REPORT
     ========================================================= */
  function initReport(p) {
    if (p.mode === 'edit') {
      const r = byId(X().reports, p.id) || X().reports[0];
      p.id = r.id;
      const first = byId(X().expenses, r.ids[0]);
      p.f = { name: L(r), pay: first ? first.pay : null, sel: [...r.ids], open: true };
    } else {
      const pay = p.type === 'company' ? 'company_account' : 'own_account';
      p.f = { name: '', pay, sel: exps().filter(e => reportable(e) && e.pay === pay).map(e => e.id), open: true };
    }
    p.init = JSON.stringify(p.f); p.err = {};
  }
  const rfAvailable = (p) => {
    const r = p.mode === 'edit' ? byId(X().reports, p.id) : null;
    return exps().filter(e => (!p.f.pay || e.pay === p.f.pay) && !p.f.sel.includes(e.id) && (reportable(e) || (r && r.ids.includes(e.id))));
  };
  Screens.ReportForm = {
    group: 'Expenses', label: 'Create Report', bnav: '',
    jump() { go('ReportForm', { mode: 'create', type: 'employee' }, { anim: 'fade' }); },
    render(p) {
      p.mode = p.mode || 'create';
      if (!p.f) initReport(p);
      const f = p.f, e = p.err || {}, edit = p.mode === 'edit';
      const items = f.sel.map(id => byId(X().expenses, id)).filter(Boolean);
      const tot = items.reduce((s, x) => s + toSAR(x.amount, x.cur) + taxOn(toSAR(x.amount, x.cur), x.taxes), 0);
      const payLbl = f.pay === 'company_account' ? t('company') : f.pay === 'own_account' ? t('employee') : '—';
      const avail = rfAvailable(p).length;
      return `${C.appbar({ title: edit ? t('edit_report') : t('create_report') })}
      <div class="scroll pad" style="padding-bottom:210px">
        <section class="fsec"><div class="fsec-h">${ic('note', 15)}${t('fs_details')}</div>
        ${L2('note', t('expense_report_summary'), true)}
        <div class="field ta ${e.name ? 'err' : ''}"><textarea id="rf_name" placeholder="${t('add_report_summary')}" style="min-height:76px">${esc(f.name)}</textarea></div>${errL(e.name)}

        ${L2('wallet', t('paid_by'))}
        <div class="ro-chip"><span class="tile sm">${ic(f.pay === 'company_account' ? 'building' : 'user', 17)}</span><span class="val">${payLbl}</span>${ic('lock', 15)}</div></section>
        <section class="fsec">

        <button class="ex-coll ${f.open ? 'open' : ''}" style="padding:0;font-size:15px;color:var(--tx)" data-a="rf_toggle">${ic('receipt', 18)}${t('your_expenses')}<span class="badge pri">${N(items.length)}</span><span class="f1"></span>${ic('chevD', 18, 'chv')}</button>
        ${f.open ? `<div class="rp-items mt8">${items.length ? items.map(x => `<div class="rp-it">
            <span class="rp-it-i">${ic(catIcon((catOf(x.cat) || {}).code), 15)}</span>
            <div class="f1"><div class="ex-l1"><div class="rp-it-n f1">${esc(L(x))}</div><b class="num" style="font-size:13.5px">${amt(x.amount, x.cur)}</b></div>
            <div class="ex-l2" style="margin-top:4px">${stBadge(EXP_ST, x.state)}<span class="ex-meta ex-date">${ic('calendar', 13)}${fmtDate(x.date, 'short')}</span>${taxOn(x.amount, x.taxes) ? `<span class="ex-meta ex-tax">+ ${amt(taxOn(x.amount, x.taxes), x.cur)} ${t('ex_tax_short')}</span>` : ''}</div></div>
            <button class="iconbtn" style="width:30px;height:30px;color:var(--err)" data-a="rf_rm" data-p="${x.id}" aria-label="${t('delete')}">${ic('x', 16, '', 2.4)}</button></div>`).join('')
            : C.emptyMini('receipt', t('ex_sel_empty'))}</div>` : ''}
        ${errL(e.sel)}
        <div class="row sb mt12" style="padding:12px 14px;border-radius:14px;background:var(--pri-soft)"><span class="t-sm b t-pri">${t('ex_report_total')}</span><b class="num t-pri" style="font-size:17px">${amt(tot)}</b></div>
        <button class="btn s full mt16" data-a="rf_addMore">${ic('plus', 18)}${t('add_more_expenses')}${avail ? `<span class="badge pri" style="background:var(--surface)">${t('ex_available', avail)}</span>` : ''}</button>
        </section>
      </div>
      <div class="ex-foot"><button class="btn o f1" data-a="ex_formDiscard">${t('discard')}</button><button class="btn p f1" data-a="rf_save">${edit ? t('update') : t('save')}</button></div>`;
    },
    mount(root, p) { const n = root.querySelector('#rf_name'); n.oninput = () => { p.f.name = n.value; }; },
    onBack(p) {
      if (p.force || !dirty(p)) return false;
      UI.dialog({ icon: 'alert', tone: 'warn', title: t('discard_changes'), msg: t('you_have_unsaved_changes_are_you_sure_you_want_to_discard_them'), ok: t('discard'), cancel: t('cancel'), danger: true, onOk: () => { p.force = true; back(); } });
      return true;
    },
  };
  A.rf_toggle = () => { const p = FP(); p.f.open = !p.f.open; refresh(); };
  A.rf_rm = (el, id) => { const p = FP(); p.f.sel = p.f.sel.filter(x => x !== +id); refresh(); };
  let RF = null;
  function rfSheetHtml() {
    const av = rfAvailable(RF.p);
    return C.sheet({
      title: t('add_more_expenses'),
      body: av.length ? `<div class="col gap8">${av.map(x => `<div class="card flat" style="padding:12px 14px;display:flex;gap:12px;align-items:center;background:var(--muted-bg);border-color:transparent">
          <span class="tile sm">${ic(catIcon((catOf(x.cat) || {}).code), 17)}</span>
          <div class="f1"><b style="font-size:14px">${esc(L(x))}</b><div class="ex-meta">${amt(x.amount, x.cur)} · ${fmtDate(x.date, 'short')}</div></div>
          <button class="btn p sm" data-a="rf_add" data-p="${x.id}">${ic('plus', 16)}${t('add')}</button></div>`).join('')}</div>`
        : C.empty({ icon: 'receipt', compact: true, ghosts: ['rcpt', 'rcpt'], title: t('no_expenses_yet'), sub: t('es_rf_msg') }),
      foot: `<button class="btn o f1" data-a="closeTop">${t('discard')}</button><button class="btn s f1" data-a="rf_new">${ic('plus', 17)}${t('new_expense')}</button>`,
    });
  }
  A.rf_addMore = () => { RF = { p: FP() }; RF.h = UI.sheet(rfSheetHtml()); };
  A.rf_add = (el, id) => { RF.p.f.sel.push(+id); RF.p.err.sel = ''; RF.h.set(rfSheetHtml()); refresh(); };
  A.rf_new = () => {
    const p = RF.p; closeAllOverlays();
    go('ExpenseForm', { mode: 'add', source: p.mode === 'edit' ? 'edit_report' : 'create_report', reportId: p.id || -1, paymentMode: p.f.pay === 'company_account' ? 'company' : 'employee' });
  };
  A.rf_save = async (el) => {
    const p = FP(), f = p.f, edit = p.mode === 'edit', err = {};
    if (!f.name.trim()) err.name = t('please_enter_expense_report_summary');
    if (!f.sel.length && edit) err.sel = t('please_add_at_least_one_expense_before_saving');
    p.err = err;
    if (Object.keys(err).length) { refresh(); return; }
    if (!f.sel.length) {
      UI.dialog({ icon: 'info', tone: 'info', title: t('invalid_request'), msg: t('please_add_at_least_one_expense_before_saving'), ok: t('add_expenses'), cancel: t('cancel'), onOk: () => A.rf_addMore() });
      return;
    }
    el.innerHTML = '<span class="spin"></span>'; el.classList.add('dis');
    await wait(edit ? 1000 : 800);
    if (edit) {
      const r = byId(X().reports, p.id);
      r.ids.filter(i => !f.sel.includes(i)).forEach(i => { const x = byId(X().expenses, i); if (x && x.state === 'reported') x.state = 'draft'; });
      f.sel.forEach(i => { const x = byId(X().expenses, i); if (x && x.state === 'draft') x.state = 'reported'; });
      r.ids = [...f.sel]; r.en = r.ar = f.name.trim();
    } else {
      X().reports.push({ id: nextId(X().reports), en: f.name.trim(), ar: f.name.trim(), state: 'draft', ids: [...f.sel] });
      f.sel.forEach(i => { const x = byId(X().expenses, i); if (x) x.state = 'reported'; });
    }
    save(); p.force = true;
    const inStack = S.stack.slice(0, -1).some(s => s.name === 'Reports');
    if (inStack) go('Reports', {}, { popTo: 'Reports', popToInclusive: true, anim: 'back' });
    else go('Reports', {}, { replace: true });
    UI.snack(edit ? t('report_updated_successfully') : t('report_created_successfully'));
  };
})();
