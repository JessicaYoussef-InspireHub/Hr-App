/* ============================================================
   TIME OFF — balances, calendar, legends, request form, day details
   Mirrors time_off/* in the app (no requests list / tabs exist there).
   ============================================================ */
(function () {
  addStrings({
    en: {
      to_day: 'day', to_err_hours: 'Please check the time you entered. It must be within working hours.',
      to_err_doc: 'Please attach a supporting document before submitting.',
      to_err_balance: 'Not enough remaining balance for this leave type.',
      to_req_sent: 'Time off request sent for approval', to_deleted: 'Request deleted',
      to_no_bal: 'No leave balances yet', to_no_bal_sub: 'Balances appear here once HR allocates leave to you. You can still tap any day to request time off.',
      to_hint: 'Tap any day to request time off', to_status: 'Request status', to_types: 'Leave types', to_legend: 'Calendar legend', to_swipe: 'Swipe for more', to_pending: 'Pending',
      to_holiday: 'Public holiday', to_weekend: 'Weekend', to_file_added: 'File attached',
      to_casual_server: 'You already used 2 casual days this month. Requests over 2 consecutive casual days need manager approval.',
      to_offline_sub: 'Connect to the internet to load your balances and requests.', to_hours_val: '%1$s hours',
      to_approved: 'Approved', to_to_approve: 'To approve', to_to_submit: 'To submit', to_balances: 'Your balances',
      to_choose_time: 'Choose time',
    },
    ar: {
      to_day: 'يوم', to_err_hours: 'راجع الوقت اللي كتبته.. الوقت لازم يكون في حدود ساعات العمل',
      to_err_doc: 'يرجى إرفاق مستند داعم قبل إرسال الطلب.',
      to_err_balance: 'الرصيد المتبقي غير كافٍ لهذا النوع من الإجازات.',
      to_req_sent: 'تم إرسال طلب الإجازة للموافقة', to_deleted: 'تم حذف الطلب',
      to_no_bal: 'لا توجد أرصدة إجازات بعد', to_no_bal_sub: 'ستظهر الأرصدة هنا بعد أن تخصص لك الموارد البشرية إجازات. يمكنك الضغط على أي يوم لطلب إجازة.',
      to_hint: 'اضغط على أي يوم لطلب إجازة', to_status: 'حالة الطلب', to_types: 'أنواع الإجازات', to_legend: 'دليل التقويم', to_swipe: 'اسحب للمزيد', to_pending: 'قيد الانتظار',
      to_holiday: 'عطلة رسمية', to_weekend: 'عطلة نهاية الأسبوع', to_file_added: 'تم إرفاق الملف',
      to_casual_server: 'لقد استخدمت يومين عارضين هذا الشهر. الطلبات التي تزيد عن يومين متتاليين تحتاج إلى موافقة المدير.',
      to_offline_sub: 'اتصل بالإنترنت لتحميل أرصدتك وطلباتك.', to_hours_val: '%1$s ساعات',
      to_approved: 'مقبول', to_to_approve: 'بانتظار الموافقة', to_to_submit: 'مسودة', to_balances: 'أرصدتك',
      to_choose_time: 'اختر الوقت',
    },
  });

  defineData('timeoff', () => ({
    types: [
      { id: 1, name: { en: 'Annual Leave', ar: 'إجازة سنوية' }, unit: 'day', alloc: true, rem: 14, orig: 21, color: '#4CAF50', doc: false, slot: false },
      { id: 2, name: { en: 'Sick Leave', ar: 'إجازة مرضية' }, unit: 'day', alloc: true, rem: 6, orig: 10, color: '#E53935', doc: true, slot: false },
      { id: 3, name: { en: 'Casual Leave', ar: 'إجازة عارضة' }, unit: 'day', alloc: true, rem: 4.5, orig: 7, color: '#FF9800', doc: false, slot: false, casual: true },
      { id: 4, name: { en: 'Half-day Leave', ar: 'إجازة نصف يوم' }, unit: 'half_day', alloc: true, rem: 3.5, orig: 5, color: '#8E24AA', doc: false, slot: false },
      { id: 5, name: { en: 'Permission', ar: 'إذن' }, unit: 'hours_only', alloc: true, rem: 6, orig: 8, color: '#1E88E5', doc: false, slot: true },
      { id: 6, name: { en: 'Unpaid Leave', ar: 'إجازة بدون أجر' }, unit: 'day', alloc: false, rem: null, orig: null, color: '#78909C', doc: false, slot: false },
    ],
    daily: [
      { id: 101, type: 1, start: '2026-11-16', end: '2026-11-18', state: 'validate', days: 3 },
      { id: 102, type: 2, start: '2026-11-24', end: '2026-11-24', state: 'refuse', days: 1 },
      { id: 103, type: 4, start: '2026-12-03', end: '2026-12-03', state: 'validate', days: 0.5 },
      { id: 104, type: 3, start: '2026-12-08', end: '2026-12-08', state: 'draft', days: 1 },
      { id: 105, type: 1, start: '2026-12-14', end: '2026-12-16', state: 'confirm', days: 3 },
      { id: 106, type: 1, start: '2026-12-27', end: '2026-12-29', state: 'refuse', days: 3 },
    ],
    hourly: [
      { id: 201, type: 5, day: '2026-12-03', state: 'confirm', hours: 1.5, from: 13, to: 14.5 },
      { id: 202, type: 5, day: '2026-12-03', state: 'validate', hours: 0.5, from: 9, to: 9.5 },
      { id: 203, type: 5, day: '2026-11-26', state: 'validate', hours: 1, from: 15, to: 16 },
    ],
    holidays: [{ name: { en: 'Company Holiday', ar: 'عطلة الشركة' }, date: '2026-12-31' }, { name: { en: 'Public Holiday', ar: 'عطلة رسمية' }, date: '2026-11-11' }],
    seq: 300,
  }));

  const WEEKEND = [5, 6];
  const tn = (ty) => ty ? (S.lang === 'en' ? ty.name.en : ty.name.ar) : '';
  const TD = () => D('timeoff');
  const typeById = (id) => TD().types.find(x => x.id === id);
  const P = () => S.stack[S.stack.length - 1].p;
  const daily = () => S.sim.empty ? [] : TD().daily;
  const hourly = () => S.sim.empty ? [] : TD().hourly;
  const holidays = () => new Set(TD().holidays.map(h => h.date));
  const stIcon = (st) => st === 'validate' ? 'checkc' : (st === 'confirm' || st === 'draft') ? 'clock' : 'minuscircle';
  const stLabel = (st) => ({ validate: t('to_approved'), confirm: t('to_to_approve'), draft: t('to_to_submit'), refuse: t('refused') }[st] || st);
  const stTone = (st) => ({ validate: 'ok', confirm: 'warn', draft: 'neu', refuse: 'err' }[st] || 'neu');
  const numTxt = (v) => N(Number.isInteger(v) ? v : Number(v).toFixed(1));
  const daysTxt = (n) => `${numTxt(n)} ${n === 1 ? t('to_day') : t('days')}`;
  const hTime = (dec) => fmtTime(new Date(2026, 0, 1, Math.floor(dec), Math.round((dec % 1) * 60)));
  const hm2dec = (s) => { const [h, m] = s.split(':').map(Number); return h + m / 60; };

  function recordsOn(k) {
    const d = daily().filter(r => r.state !== 'cancel' && k >= r.start && k <= r.end);
    const h = hourly().filter(r => r.state !== 'cancel' && r.day === k);
    return { d, h, all: [...d, ...h] };
  }
  function workDays(a, b) {
    const hs = holidays(); let n = 0;
    for (let d = toD(a); iso(d) <= b; d.setDate(d.getDate() + 1)) if (!WEEKEND.includes(d.getDay()) && !hs.has(iso(d))) n++;
    return n;
  }

  injectCSS(`
    .to-bal { display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; padding: 2px 20px 4px; margin: 0 -20px; }
    .to-bal::-webkit-scrollbar { display: none; }
    .to-bc { flex: none; width: 148px; border-radius: 20px; padding: 14px; border: 1px solid; position: relative; overflow: hidden; }
    .to-bc .nm { font-size: 13px; font-weight: 600; color: var(--tx); }
    .to-bc .v { font-size: 32px; font-weight: 800; letter-spacing: -1px; margin-top: 10px; line-height: 1; }
    .to-bc .u { font-size: 10.5px; font-weight: 700; letter-spacing: .8px; margin-top: 6px; }
    [dir="rtl"] .to-bc .u { letter-spacing: 0; }
    .to-bc .bar { height: 5px; margin-top: 12px; background: rgba(127,127,127,.15); }
    .to-bc .ic-c { position: absolute; top: 12px; inset-inline-end: 12px; width: 28px; height: 28px; border-radius: 9px; display: flex; align-items: center; justify-content: center; }
    .to-cal .cal-d .mk .ic { width: 11px; height: 11px; }
    .to-cal .cal-d .mk b { font-size: 8.5px; font-weight: 800; color: var(--tx-2); }
    .to-cal .cal-d.hol { background: var(--warn-bg); color: var(--warn); }
    .to-lg { display: flex; flex-wrap: wrap; gap: 8px 16px; font-size: 12.5px; color: var(--tx-2); }
    .to-lg span { display: inline-flex; align-items: center; gap: 6px; }
    .to-rec { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 18px; border: 1px solid var(--line); background: var(--surface); }
    .to-rec .si { width: 42px; height: 42px; border-radius: 13px; display: flex; align-items: center; justify-content: center; flex: none; }
    .to-add { border: 2px dashed var(--line); border-radius: 18px; padding: 16px; display: flex; align-items: center; gap: 14px; width: 100%; text-align: start; background: var(--muted-bg); }
    .to-add .pc { width: 44px; height: 44px; border-radius: 50%; border: 2px solid var(--pri); color: var(--pri); display: flex; align-items: center; justify-content: center; flex: none; }
    .to-fh { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 700; color: var(--tx); margin: 20px 2px 8px; }
    .to-fh .ic { color: var(--pri); }
    .to-dc { flex: 1; min-height: 62px; border-radius: 16px; background: var(--field); border: 1.5px solid transparent; padding: 10px 14px; text-align: start; display: flex; flex-direction: column; justify-content: center; gap: 2px; }
    .to-dc:hover { border-color: var(--pri-line); }
    .to-dc small { font-size: 11.5px; color: var(--tx-3); font-weight: 600; }
    .to-dc b { font-size: 15px; font-weight: 700; }
    .to-ro { border-radius: 16px; background: var(--pri-soft); color: var(--pri); padding: 14px 16px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
    .to-info { border-radius: 16px; padding: 14px 16px; font-size: 13.5px; line-height: 20px; }
    .to-info.ok { background: var(--ok-bg); color: var(--ok); }
    .to-info.warn { background: var(--warn-bg); color: var(--warn); }
    /* design-system pass: toned balance cards (neutral surface, colour on the number), edge fade, dot marks, collapsible legend */
    .to-bc { background: var(--surface); border-color: var(--line); box-shadow: var(--shadow-1); }
    .to-bc::after { content: ""; position: absolute; inset-inline-start: 0; top: 14px; bottom: 14px; width: 3px; border-radius: 0 3px 3px 0; background: var(--tc); }
    [dir="rtl"] .to-bc::after { border-radius: 3px 0 0 3px; }
    .to-bc .ic-c { background: color-mix(in srgb, var(--tc) 14%, transparent); color: var(--tc); }
    .to-bc .v { color: var(--tc); }
    .to-bc .u { color: var(--tx-3); }
    .to-bc .of { font-size: 11px; color: var(--tx-3); margin-top: 6px; text-align: start; font-weight: 600; }
    .to-bal { -webkit-mask-image: linear-gradient(90deg, #000 82%, transparent); mask-image: linear-gradient(90deg, #000 82%, transparent); }
    [dir="rtl"] .to-bal { -webkit-mask-image: linear-gradient(270deg, #000 82%, transparent); mask-image: linear-gradient(270deg, #000 82%, transparent); }
    .to-cal .cal-d .mk { gap: 3px; align-items: center; }
    .to-mk { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--tc); flex: none; }
    .to-mk.pd { background: transparent; box-shadow: inset 0 0 0 1.8px var(--tc); }
    .to-mk.rf { width: 9px; height: 3px; border-radius: 2px; }
    .to-lg .to-mk { width: 10px; height: 10px; } .to-lg .to-mk.rf { width: 12px; height: 4px; }
    .to-legend summary { list-style: none; display: flex; align-items: center; gap: 10px; cursor: pointer; }
    .to-legend summary::-webkit-details-marker { display: none; }
    .to-legend .to-lg-chev { color: var(--tx-3); transition: transform .2s; }
    .to-legend[open] .to-lg-chev { transform: rotate(180deg); }
    .to-sel { width: 100%; text-align: start; }
    .to-sel .val small { display: block; font-size: 12px; color: var(--pri); font-weight: 600; margin-top: 2px; }
  `);

  /* ---------------- main screen ---------------- */
  function render(p) {
    if (p.y == null) { p.y = 2026; p.m = 11; }
    const head = C.appbar({ title: t('time_off_screen') });
    if (S.sim.offline) {
      return head + `<div class="scroll pad pb-nav">${C.empty({ icon: 'wifioff', badge: 'x', soft: true, ghosts: ['sig', 'bar'], title: t('you_are_offline'), sub: t('to_offline_sub'), btn: `<button class="btn p mt20" style="min-width:200px" data-a="to_retry">${ic('refresh', 18)}${t('retry')}</button>` })}</div>`;
    }
    const types = TD().types;
    const bals = S.sim.empty ? [] : types.filter(x => x.alloc);
    const balHtml = bals.length ? `<div class="to-bal">${bals.map(b => {
      const pct = b.orig ? b.rem / b.orig : 0;
      return `<button class="to-bc" data-a="to_newType" data-p="${b.id}" style="--tc:${b.color}">
        <span class="ic-c" style="background:color-mix(in srgb, ${b.color} 18%, transparent);color:${b.color}">${ic(b.unit === 'hours_only' ? 'clock' : 'palm', 16)}</span>
        <div class="nm" style="text-align:start;padding-inline-end:30px">${esc(tn(b))}</div>
        <div class="v" style="color:${b.color};text-align:start">${numTxt(b.rem)}</div>
        <div class="u" style="text-align:start">${b.unit === 'day' || b.unit === 'half_day' ? t('days_available') : t('hours_available')}</div>
        <div class="bar"><i style="width:${Math.round(pct * 100)}%;background:${b.color}"></i></div><div class="of num">${numTxt(b.rem)} / ${numTxt(b.orig)}</div></button>`;
    }).join('')}</div>`
      : C.empty({ icon: 'palm', badge: 'plus', compact: true, ghosts: ['bar', 'bar'], title: t('to_no_bal'), sub: t('to_no_bal_sub') });
    const hs = holidays();
    const cal = C.calendar({
      y: p.y, m: p.m, navA: 'to_nav', pickA: 'to_pick', weekends: WEEKEND, holidays: hs,
      cell: (k) => hs.has(k) ? { cls: 'hol' } : null,
      mark: (k) => {
        const r = recordsOn(k).all; if (!r.length) return '';
        /* status as dot shape, leave type as colour: filled = approved · ring = awaiting · bar = refused */
        const ics = r.slice(0, 3).map(x => `<i class="to-mk ${x.state === 'validate' ? 'ok' : x.state === 'refuse' ? 'rf' : 'pd'}" style="--tc:${typeById(x.type).color}"></i>`).join('');
        return ics + (r.length > 3 ? `<b>+${N(r.length - 3)}</b>` : '');
      },
    });
    const lg = `<div class="to-lg"><span><i class="to-mk ok" style="--tc:var(--tx-2)"></i>${t('valid')}</span><span><i class="to-mk pd" style="--tc:var(--tx-2)"></i>${t('confirmed')}</span><span><i class="to-mk rf" style="--tc:var(--tx-2)"></i>${t('refused')}</span></div>`;
    const lt = `<div class="to-lg">${types.map(x => `<span><i class="dot" style="background:${x.color};width:11px;height:11px"></i>${esc(tn(x))}</span>`).join('')}<span><i class="dot" style="background:var(--warn-bg);border:1.5px solid var(--warn);width:11px;height:11px"></i>${t('to_holiday')}</span><span><i class="dot" style="background:var(--weekend);border:1.5px solid var(--line);width:11px;height:11px"></i>${t('to_weekend')}</span></div>`;
    return head + `<div class="scroll pad pb-nav">
      <div class="sec-h" style="margin-top:6px"><div class="h3">${t('to_balances')}</div>${bals.length > 2 ? `<span class="t-xs row gap4">${t('to_swipe')}${ic('chevR', 14, 'chev-flip')}</span>` : ''}</div>
      ${balHtml}
      <div class="card to-cal mt16">${cal}
        <div class="row gap8 mt12 t-sm" style="justify-content:center">${ic('info', 15, 't-pri')}${t('to_hint')}</div></div>
      <details class="card flat mt12 to-legend" ${P().lg ? 'open' : ''}><summary data-a="to_lg"><span class="tile sm">${ic('info', 16)}</span><span class="f1 b">${t('to_legend')}</span>${ic('chevD', 18, 'to-lg-chev')}</summary>
        <div class="ds-sec mt12" style="margin-bottom:10px">${t('to_status')}</div>${lg}
        <div class="divider"></div><div class="ds-sec" style="margin-bottom:10px">${t('to_types')}</div>${lt}</details>
    </div>`;
  }

  A.to_retry = async () => { await UI.loading(800); refresh(); };
  A.to_lg = () => { const p = P(); p.lg = !p.lg; save(); };
  A.to_nav = (el, d) => { const p = P(); p.m += +d; if (p.m < 0) { p.m = 11; p.y--; } if (p.m > 11) { p.m = 0; p.y++; } save(); refresh(); };
  A.to_pick = (el, k) => { if (recordsOn(k).all.length) daySheet(k); else openRequest(k); };
  A.to_newType = (el, id) => openRequest(TODAY() < '2026-12-02' ? '2026-12-02' : TODAY(), +id);

  /* ---------------- day details sheet ---------------- */
  let DH = null, DK = null;
  function dayBody(k) {
    const { d, h, all } = recordsOn(k);
    let title = fmtDate(k, 'long');
    if (d.length) { const r = d[0]; title = r.start === r.end ? fmtDate(r.start, 'long') : (r.start.slice(0, 7) === r.end.slice(0, 7) ? `${N(toD(r.start).getDate())} – ${fmtDate(r.end, 'short')}` : `${fmtDate(r.start, 'short')} – ${fmtDate(r.end, 'short')}`); }
    const card = (r, sub) => {
      const ty = typeById(r.type), del = r.state === 'draft' || r.state === 'confirm';
      return `<div class="to-rec"><div class="si" style="background:color-mix(in srgb, ${ty.color} 14%, transparent);color:${ty.color}">${ic(stIcon(r.state), 22)}</div>
        <div class="f1"><div class="b" style="font-size:15px">${esc(tn(ty))}</div><div class="t-sm mt4">${sub}</div><div class="mt8">${C.badge(stLabel(r.state), stTone(r.state), stIcon(r.state))}</div></div>
        ${del ? `<button class="iconbtn" style="color:var(--err)" data-a="to_del" data-p="${r.id}" aria-label="${t('delete')}">${ic('trash', 20)}</button>` : ''}</div>`;
    };
    const right = `<span class="badge neu" style="margin-inline-end:6px">${N(all.length)} ${all.length === 1 ? t('request') : t('requests')}</span>`;
    return C.sheet({
      title, right,
      body: `<div class="col gap10">${d.map(r => card(r, `${fmtDate(r.start, 'dm')}${r.end !== r.start ? ' – ' + fmtDate(r.end, 'dm') : ''} · ${daysTxt(r.days)}`)).join('')}
        ${h.map(r => card(r, `${hTime(r.from)} – ${hTime(r.to)} · ${t('to_hours_val', numTxt(r.hours))}`)).join('')}
        <button class="to-add mt4" data-a="to_another"><span class="pc">${ic('plus', 22, '', 2.2)}</span><span class="f1"><span class="b t-pri" style="display:block;font-size:15.5px">${t('request_time_off')}</span><span class="t-sm">${t('create_another_leave_request')}</span></span>${ic('chevR', 18, 'chev-flip')}</button></div>`,
    });
  }
  function daySheet(k) { DK = k; DH = UI.sheet(dayBody(k)); }
  A.to_another = () => { const k = DK; DH && DH.close(true); openRequest(k); };
  A.to_del = (el, id) => {
    UI.dialog({
      icon: 'trash', tone: 'err', title: t('delete_confirmation'), msg: t('are_you_sure_you_want_to_delete_this_request'), ok: t('yes_delete'), cancel: t('cancel'), danger: true, loadingMs: 600,
      onOk: () => {
        const td = TD(); id = +id;
        td.daily = td.daily.filter(r => r.id !== id); td.hourly = td.hourly.filter(r => r.id !== id); save();
        refresh();
        if (recordsOn(DK).all.length) DH.set(dayBody(DK)); else DH.close(true);
        UI.snack(t('to_deleted'));
      },
    });
  };

  /* ---------------- request form sheet ---------------- */
  let F = null, RH = null;
  const ty = () => F && typeById(F.typeId);
  function availTypes() { return TD().types.filter(x => x.rem == null || x.rem > 0); }
  function openRequest(k, typeId) {
    const def = typeId || (availTypes().find(x => /annual/i.test(x.name.en)) || {}).id || null;
    F = { typeId: def, half: false, from: k, to: k, period: 'am', perm: null, dur: 0.5, hFrom: '09:00', hTo: '09:00', desc: '', files: [], err: {}, saving: false };
    RH = UI.sheet(formHtml(), { full: true, mount: bindForm });
  }
  function bindForm(h) { const ta = h.el.querySelector('#to_desc'); if (ta) ta.oninput = () => { F.desc = ta.value; }; }
  const upd = () => RH && RH.set(formHtml());
  function hoursCalc() { return Math.max(0, hm2dec(F.hTo) - hm2dec(F.hFrom)); }
  function workErr() {
    const x = ty(); if (!x || x.unit !== 'hours_only') return false;
    if (x.slot && F.perm !== 'mid_day') return false;
    const a = hm2dec(F.hFrom), b = hm2dec(F.hTo);
    return a < 8 || b > 17 || b <= a;
  }
  function durDays() { return workDays(F.from, F.to); }

  function formHtml() {
    const x = ty();
    const fh = (icon, label) => `<div class="to-fh">${ic(icon, 18)}${label}</div>`;
    let b = fh('calcheck', t('time_off_type'));
    b += `<button class="field to-sel" data-a="to_type">${x ? `<span class="dot" style="background:${x.color};width:12px;height:12px"></span>` : ic('palm', 20)}<span class="val">${x ? esc(tn(x)) : `<span class="ph">${t('select_leave_type')}</span>`}${x && x.rem != null ? `<small>${numTxt(x.rem)} ${t('remaining_out_of')} ${numTxt(x.orig)}</small>` : ''}</span>${ic('chevD', 18)}</button>`;
    if (F.err.type) b += `<div class="help-err">${ic('alertc', 15)}${t('please_choose_the_time_off_type')}</div>`;
    if (x) {
      if (x.unit === 'half_day' || x.unit === 'hour') {
        b += `<div class="card flat row sb mt16" style="padding:12px 16px"><span class="row gap10"><span class="tile sm">${ic('sunset', 18)}</span><span class="b">${t('half_day')}</span></span>${C.sw(F.half, 'to_half')}</div>`;
      }
      b += fh('calendar', t('date'));
      const fromC = `<button class="to-dc" data-a="to_dates"><small>${t('from')}</small><b>${fmtDate(F.from, 'num')}</b></button>`;
      let second = '';
      if (F.half) second = `<button class="to-dc" data-a="to_period"><small>${t('period')}</small><b>${F.period === 'am' ? t('morning') : t('night')}</b></button>`;
      else if (x.unit !== 'hours_only') second = `<button class="to-dc" data-a="to_dates"><small>${t('to')}</small><b>${fmtDate(F.to, 'num')}</b></button>`;
      b += `<div class="row gap10">${fromC}${second}</div>`;
      if (x.slot) {
        b += fh('clock', t('permission_period'));
        const pl = { morning: t('morning_permission'), mid_day: t('mid_day_permission'), evening: t('evening_permission') };
        b += `<button class="field to-sel ${F.err.perm ? 'err' : ''}" data-a="to_perm">${ic('clock', 20)}<span class="val">${F.perm ? pl[F.perm] : `<span class="ph">${t('select_permission_period')}</span>`}</span>${ic('chevD', 18)}</button>`;
        if (F.err.perm) b += `<div class="help-err">${ic('alertc', 15)}${t('please_select_permission_period')}</div>`;
        if (F.perm === 'morning' || F.perm === 'evening') {
          b += fh('timer', t('duration'));
          b += `<div class="chips">${[[0.5, 'duration_30_minutes'], [1, 'duration_1_hour'], [1.5, 'duration_1_hour_30_minutes'], [2, 'duration_2_hours']].map(([v, k]) => `<button class="chip soft ${F.dur === v ? 'on' : ''}" data-a="to_dur" data-p="${v}">${t(k)}</button>`).join('')}</div>`;
        }
      }
      const showTimes = x.unit === 'hours_only' && (!x.slot || F.perm === 'mid_day');
      if (showTimes) {
        b += `<div class="row gap10 mt16"><button class="to-dc" data-a="to_time" data-p="hFrom"><small>${t('from')}</small><b>${fmtTime(new Date(2026, 0, 1, ...F.hFrom.split(':').map(Number)))}</b></button><button class="to-dc" data-a="to_time" data-p="hTo"><small>${t('to')}</small><b>${fmtTime(new Date(2026, 0, 1, ...F.hTo.split(':').map(Number)))}</b></button></div>`;
        if (workErr()) b += `<div class="help-err">${ic('alertc', 15)}${t('to_err_hours')}</div>`;
      }
      if (!F.half) {
        let dv;
        if (x.unit === 'hours_only') dv = t('to_hours_val', numTxt(x.slot && (F.perm === 'morning' || F.perm === 'evening') ? F.dur : hoursCalc()));
        else if (x.unit === 'hour') dv = t('to_hours_val', numTxt(0));
        else dv = daysTxt(durDays());
        b += fh('hourglass', t('duration')) + `<div class="to-ro">${ic('timer', 18)}${dv}</div>`;
      }
      b += fh('note', t('description')) + `<div class="field ta"><textarea id="to_desc" rows="3" placeholder="${t('add_a_description')}">${esc(F.desc)}</textarea></div>`;
      if (x.doc) {
        b += fh('clip', t('attachments'));
        const up = `<button class="upload" data-a="to_upload" style="${F.files.length ? 'width:96px;min-height:96px;flex:none' : 'width:100%'}">${ic('upload', 24, 't-pri')}<span>${t('upload_file')}</span>${F.files.length ? '' : `<span class="t-xs" style="font-weight:500">${t('pdf_jbg_png_max_5mb')}</span>`}</button>`;
        b += `<div class="row gap10" style="overflow-x:auto;padding:6px 2px">${up}${F.files.map((f, i) => `<div class="thumb">${ic(/pdf$/.test(f) ? 'file' : 'image', 26, 't-pri')}<span>${esc(f)}</span><button class="x" data-a="to_rmfile" data-p="${i}">${ic('x', 12, '', 3)}</button></div>`).join('')}</div>`;
        if (F.err.doc) b += `<div class="help-err">${ic('alertc', 15)}${t('to_err_doc')}</div>`;
      }
      if (x.casual && !F.half) {
        const n = durDays();
        b += fh('palm', t('casual_leave'));
        if (n > 2) b += `<div class="to-info warn"><div class="b" style="font-size:15px;margin-bottom:4px">${t('casual_leave_warnings')}</div>${t('to_casual_server')}</div>`;
        else b += `<div class="to-info ok"><div class="b" style="font-size:15px;margin-bottom:4px">${t('this_is_a_casual_leave')}</div>${t('this_leave_qualifies_as_a_casual_emergency_leave_according_to_egyptian_labor_law_you_have')} <b>${N((x.rem).toFixed(2))} ${t('days')}</b> ${t('remaining_for_this_year')}</div>`;
      }
    }
    return C.sheet({
      title: t('time_off_request'), sub: fmtDate(F.from, 'full'),
      body: b + '<div style="height:12px"></div>',
      foot: `<button class="btn o f1" data-a="closeTop">${t('discard')}</button><button class="btn p f1" data-a="to_save">${F.saving ? '<span class="spin"></span>' : t('save')}</button>`,
    });
  }

  A.to_type = async () => {
    const v = await UI.select({ title: t('select_leave_type'), value: F.typeId, items: availTypes().map(x => ({ value: x.id, label: tn(x), dot: x.color, sub: x.rem != null ? `${numTxt(x.rem)} ${t('remaining_out_of')} ${numTxt(x.orig)}` : '' })) });
    if (v == null) return;
    F.typeId = v; F.half = false; F.perm = null; F.err = {}; F.files = [];
    if (typeById(v).unit === 'hours_only') F.to = F.from;
    upd();
  };
  A.to_half = () => { F.half = !F.half; F.to = F.from; upd(); };
  A.to_dates = async () => {
    const x = ty();
    if (F.half || x.unit === 'hours_only') { const d = await UI.pickDate({ value: F.from, title: t('date') }); if (d) { F.from = F.to = d; upd(); } return; }
    const r = await UI.pickDate({ range: [F.from, F.to], title: t('date') });
    if (r) { F.from = r[0]; F.to = r[1]; upd(); }
  };
  A.to_period = async () => { const v = await UI.select({ title: t('period'), value: F.period, items: [{ value: 'am', label: t('morning'), icon: 'sun' }, { value: 'pm', label: t('night'), icon: 'moon' }] }); if (v) { F.period = v; upd(); } };
  A.to_perm = async () => {
    const v = await UI.select({ title: t('permission_period'), value: F.perm, items: [{ value: 'morning', label: t('morning_permission'), icon: 'sun' }, { value: 'mid_day', label: t('mid_day_permission'), icon: 'clock' }, { value: 'evening', label: t('evening_permission'), icon: 'sunset' }] });
    if (v) { F.perm = v; F.err.perm = false; upd(); }
  };
  A.to_dur = (el, v) => { F.dur = +v; upd(); };
  A.to_time = async (el, key) => { const v = await UI.pickTime({ value: F[key], title: t('to_choose_time') }); if (v) { F[key] = v; upd(); } };
  const SAMPLE_FILES = ['medical_report.pdf', 'scan_0142.jpg', 'prescription.png'];
  A.to_upload = () => { F.files.push(SAMPLE_FILES[F.files.length % SAMPLE_FILES.length]); F.err.doc = false; upd(); UI.snack(t('to_file_added')); };
  A.to_rmfile = (el, i) => {
    UI.dialog({ icon: 'trash', tone: 'err', title: t('delete_confirmation'), msg: t('are_you_sure_you_want_to_delete_this_item'), ok: t('delete'), cancel: t('cancel'), danger: true, onOk: () => { F.files.splice(+i, 1); upd(); } });
  };
  A.to_save = async () => {
    const x = ty();
    if (x && x.slot && !F.perm) { F.err.perm = true; upd(); return; }
    if (workErr()) return;
    if (!x) { F.err.type = true; upd(); return; }
    const full = x.unit !== 'hours_only' && !F.half;
    if (full && x.doc && !F.files.length) {
      F.err.doc = true; upd();
      UI.dialog({ icon: 'clip', tone: 'warn', title: t('invalid_request'), msg: t('to_err_doc'), ok: t('ok') });
      return;
    }
    const need = x.unit === 'hours_only' ? (x.slot && F.perm !== 'mid_day' ? F.dur : hoursCalc()) : F.half ? 0.5 : durDays();
    F.saving = true; upd();
    await wait(900);
    F.saving = false;
    if (x.rem != null && need > x.rem) { upd(); UI.dialog({ icon: 'alertc', tone: 'err', title: t('invalid_request'), msg: t('to_err_balance'), ok: t('ok') }); return; }
    const td = TD(); const id = ++td.seq;
    if (x.unit === 'hours_only') {
      const from = x.slot && F.perm === 'morning' ? 8 : x.slot && F.perm === 'evening' ? 17 - F.dur : hm2dec(F.hFrom);
      td.hourly.push({ id, type: x.id, day: F.from, state: 'confirm', hours: need, from, to: from + need });
    } else {
      td.daily.push({ id, type: x.id, start: F.from, end: F.half ? F.from : F.to, state: 'confirm', days: F.half ? 0.5 : need });
    }
    save(); RH.close(true); refresh();
    UI.snack(t('to_req_sent'));
  };

  Screens.TimeOff = { group: 'Main', label: 'Time Off', bnav: 'timeoff', render };
})();
