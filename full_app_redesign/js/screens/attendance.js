/* ============================================================
   Attendance History — List (3 view modes) · Timeline · Calendar
   Filter sheet (status + time period) · Day details sheet
   ============================================================ */
(function () {
  addStrings({
    en: {
      att_day: 'Day', att_all: 'All', att_t_Attendance: 'Attendance', att_t_Permissions: 'Permissions', att_t_Early: 'Early Leave', att_t_Overtime: 'Overtime',
      att_days_count: '%1$s days', att_worked_total: '%1$s worked', att_view_list: 'List view', att_view_grid: 'Grid view', att_view_card: 'Card view',
      att_filter_active: 'Filter applied', att_no_sessions: 'No entries recorded for this day', att_absent_note: 'No attendance was recorded on this day.',
      att_of_expected: '%1$s of expected', att_entries: 'entries', att_tap_day: 'Tap a day to see its details', att_filter: 'Filter', att_avg_day: 'Avg / day', att_worked_lbl: 'Worked', att_daily_log: 'Daily log', att_in_out: 'In · Out',
    },
    ar: {
      att_day: 'يوم', att_all: 'الكل', att_t_Attendance: 'الحضور', att_t_Permissions: 'الأذونات', att_t_Early: 'انصراف مبكر', att_t_Overtime: 'عمل إضافي',
      att_days_count: '%1$s أيام', att_worked_total: '%1$s عمل', att_view_list: 'عرض القائمة', att_view_grid: 'عرض الشبكة', att_view_card: 'عرض البطاقات',
      att_filter_active: 'تم تطبيق الفلتر', att_no_sessions: 'لا توجد سجلات لهذا اليوم', att_absent_note: 'لم يتم تسجيل حضور في هذا اليوم.',
      att_of_expected: '%1$s من المتوقع', att_entries: 'سجلات', att_tap_day: 'اضغط على يوم لعرض تفاصيله', att_filter: 'تصفية', att_avg_day: 'المتوسط اليومي', att_worked_lbl: 'ساعات العمل', att_daily_log: 'السجل اليومي', att_in_out: 'دخول · خروج',
    },
  });

  /* ---------------- sample data ---------------- */
  const TYPES = {
    1: { name: 'Attendance', color: '#4CAF50', icon: 'checkc' },
    2: { name: 'Permissions', color: '#FF9800', icon: 'timer' },
    3: { name: 'Early', color: '#1E88E5', icon: 'sunset' },
    4: { name: 'Overtime', color: '#8E5CD9', icon: 'hourglass' },
  };
  const tName = (id) => t('att_t_' + TYPES[id].name);

  defineData('attendance', () => {
    const days = [];
    const start = new Date(2026, 5, 1), end = toD(TODAY());
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const wd = d.getDay(); if (wd === 5 || wd === 6) continue;
      const k = iso(d), r = rnd();
      if (k === TODAY()) { days.push({ date: k, entries: [{ type: 1, from: '09:02', to: null }] }); continue; }
      if (r < 0.04) { days.push({ date: k, entries: [] }); continue; } // absent
      const inM = 525 + Math.floor(rnd() * 40), outM = 990 + Math.floor(rnd() * 60);
      const e = [];
      const r2 = rnd();
      if (r2 < 0.18) { // permission in the middle
        const p0 = 720 + Math.floor(rnd() * 60), p1 = p0 + (rnd() < 0.5 ? 60 : 90);
        e.push({ type: 1, from: hm(inM), to: hm(p0) }, { type: 2, from: hm(p0), to: hm(p1) }, { type: 1, from: hm(p1), to: hm(outM) });
      } else if (r2 < 0.30) { // early leave
        const lv = 900 + Math.floor(rnd() * 30);
        e.push({ type: 1, from: hm(inM), to: hm(lv) }, { type: 3, from: hm(lv), to: hm(lv + 60) });
      } else if (r2 < 0.40) { // overtime
        e.push({ type: 1, from: hm(inM), to: hm(outM) }, { type: 4, from: hm(outM), to: hm(outM + 75 + Math.floor(rnd() * 45)) });
      } else e.push({ type: 1, from: hm(inM), to: hm(outM) });
      days.push({ date: k, entries: e });
    }
    return { days };
  });

  /* ---------------- helpers ---------------- */
  const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const nowMin = () => { const n = NOW(); return n.getHours() * 60 + n.getMinutes(); };
  const endMin = (e, date) => (e.to ? toMin(e.to) : (date === TODAY() ? nowMin() : toMin(e.from)));
  const durH = (e, date) => Math.max(0, endMin(e, date) - toMin(e.from)) / 60;
  const tm = (s) => { if (!s) return '--:--'; const [h, m] = s.split(':').map(Number); return fmtTime(new Date(2026, 0, 1, h, m)); };
  const dayHours = (d) => d.entries.reduce((a, e) => a + durH(e, d.date), 0);
  const attHours = (d) => d.entries.filter(e => e.type === 1).reduce((a, e) => a + durH(e, d.date), 0);
  const typesOf = (d) => [...new Set(d.entries.map(e => e.type))];
  const isOpen = (d) => d.entries.some(e => !e.to);
  const tint = (c, p = 14) => `color-mix(in srgb, ${c} ${p}%, transparent)`;
  const addDays = (d, n) => { const x = toD(d); x.setDate(x.getDate() + n); return x; };

  /* ---------------- screen state ---------------- */
  const DEF_REF = TODAY(); // like the app: open on the current month (use ‹ for previous months)
  const st = { tab: 'list', view: 'list', period: 'month', ref: DEF_REF, custom: [null, null], status: null, applied: false, loading: false, sel: null };

  function range(period = st.period, ref = st.ref, custom = st.custom) {
    const r = toD(ref), y = r.getFullYear(), m = r.getMonth();
    switch (period) {
      case 'day': return [iso(r), iso(r)];
      case 'week': { const off = (r.getDay() + 6) % 7; const a = addDays(r, -off); return [iso(a), iso(addDays(a, 6))]; }
      case 'quarter': { const q = Math.floor(m / 3) * 3; return [iso(new Date(y, q, 1)), iso(new Date(y, q + 3, 0))]; }
      case 'year': return [iso(new Date(y, 0, 1)), iso(new Date(y, 11, 31))];
      case 'custom': return [custom[0] || iso(new Date(y, m, 1)), custom[1] || TODAY()];
      default: return [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))];
    }
  }
  function periodText(period = st.period, ref = st.ref, custom = st.custom) {
    const [a, b] = range(period, ref, custom), r = toD(ref);
    switch (period) {
      case 'day': return fmtDate(a, 'long');
      case 'week': return `${fmtDate(a, 'dm')} – ${fmtDate(b, 'short')}`;
      case 'quarter': { const q = Math.floor(r.getMonth() / 3) * 3; return `${monthName(q, r.getFullYear())} – ${monthName(q + 2, r.getFullYear())} ${N(r.getFullYear())}`; }
      case 'year': return N(r.getFullYear());
      case 'custom': return `${fmtDate(a, 'short')} – ${fmtDate(b, 'short')}`;
      default: return `${monthName(r.getMonth(), r.getFullYear())} ${N(r.getFullYear())}`;
    }
  }
  const periodKey = { day: 'by_day', week: 'by_week', month: 'by_month', quarter: 'by_quarter', year: 'by_year', custom: 'custom' };
  const selectKey = { day: 'select_day', week: 'select_week', month: 'select_month', quarter: 'select_quarter', year: 'select_year' };
  function shiftRef(period, ref, dir) {
    const r = toD(ref);
    if (period === 'day') return iso(addDays(r, dir));
    if (period === 'week') return iso(addDays(r, 7 * dir));
    if (period === 'month') return iso(new Date(r.getFullYear(), r.getMonth() + dir, 1));
    if (period === 'quarter') return iso(new Date(r.getFullYear(), r.getMonth() + 3 * dir, 1));
    if (period === 'year') return iso(new Date(r.getFullYear() + dir, 0, 1));
    return ref;
  }
  function daysIn() {
    if (S.sim.empty) return [];
    const [a, b] = range();
    return D('attendance').days.filter(d => d.date >= a && d.date <= b && (st.status == null || d.entries.some(e => e.type === st.status)))
      .sort((x, y) => (x.date < y.date ? 1 : -1));
  }
  function expectedHours() {
    const [a, b] = range(); let n = 0;
    for (let d = toD(a); iso(d) <= b && iso(d) <= TODAY(); d.setDate(d.getDate() + 1)) { const w = d.getDay(); if (w !== 5 && w !== 6) n++; }
    return n * 8;
  }

  /* ---------------- pieces ---------------- */
  const badge = (id) => `<span class="badge" style="background:${tint(TYPES[id].color)};color:${TYPES[id].color}">${tName(id)}</span>`;
  const typeIcon = (id, s = 40) => `<span class="att-ti" style="width:${s}px;height:${s}px;background:${tint(TYPES[id].color, 16)};color:${TYPES[id].color}">${ic(TYPES[id].icon, Math.round(s * 0.5))}</span>`;
  function progress(d) {
    const segs = typesOf(d).map(id => {
      const h = d.entries.filter(e => e.type === id).reduce((a, e) => a + durH(e, d.date), 0);
      return `<i style="width:${Math.min(100, h / 8 * 100)}%;background:${TYPES[id].color}"></i>`;
    }).join('');
    const pct = Math.round(Math.min(1, attHours(d) / 8) * 100);
    return `<div class="row gap10 mt12"><div class="att-prog f1">${segs}</div><span class="b num" style="font-size:12px;color:${TYPES[1].color}">${N(pct)}%</span></div>`;
  }
  const dateHead = (d, big) => `<div class="row gap8"><span class="att-dt ${big ? 'big' : ''}"><b>${N(toD(d.date).getDate())}</b><small>${fmtDate(d.date, 'wds')}</small></span><div class="f1" style="min-width:0"><div class="b" style="font-size:${big ? 16 : 14.5}px">${fmtDate(d.date, 'wd')}</div><div class="t-xs">${fmtDate(d.date, 'long')}</div></div></div>`;
  const worked = (h, open) => `<span class="row gap4 t-sm num" style="white-space:nowrap">${ic('clock', 15)}${fmtHM(h)}${open ? `<span class="dot att-live" style="margin-inline-start:4px"></span>` : ''}</span>`;
  const absentBadge = () => `<span class="badge err">${ic('user', 13, '', 2.2)}${t('absent')}</span>`;
  const openBadge = () => `<span class="badge warn">${ic('timer', 13, '', 2.2)}${t('in_progress')}</span>`;
  /* first check-in / last check-out of the day (same data the Timeline tab shows) */
  function inOut(d) {
    const ins = d.entries.filter(e => e.type === 1).sort((a, b) => toMin(a.from) - toMin(b.from));
    if (!ins.length) return '';
    const first = ins[0], last = ins[ins.length - 1];
    return `<span class="att-io2 num">${ic('login', 14)}${tm(first.from)}<i></i>${ic('logout', 14)}${last.to ? tm(last.to) : `<em>${t('till_now')}</em>`}</span>`;
  }

  function listCard(d) {
    const ab = !d.entries.length;
    return `<button class="card click att-card" data-a="att_day" data-p="${d.date}">
      <div class="row sb gap8">${dateHead(d)}${ab ? '' : worked(dayHours(d), isOpen(d))}</div>
      <div class="row wrap gap6 mt12" style="align-items:center">${ab ? absentBadge() : typesOf(d).map(badge).join('') + (isOpen(d) ? openBadge() : '')}${ab ? '' : `<span class="f1"></span>${inOut(d)}`}</div>
      ${ab ? '' : progress(d)}</button>`;
  }
  /* period summary — design-system stat card (real data only: days, worked hours, average, expected) */
  function statCard(days) {
    const wk = days.reduce((a, d) => a + dayHours(d), 0), on = days.filter(d => d.entries.length).length;
    const exp = expectedHours(), pct = exp ? Math.min(100, Math.round(wk / exp * 100)) : 0;
    const tile = (icn, v, l) => `<div class="ds-st"><span class="ds-st-i">${ic(icn, 16)}</span><b class="num">${v}</b><small>${l}</small></div>`;
    return `<div class="ds-statcard">
      <div class="ds-stats">${tile('calendar', N(days.length), days.length === 1 ? t('att_day') : t('days'))}${tile('clock', fmtHM(wk), t('att_worked_lbl'))}${tile('timer', fmtHM(on ? wk / on : 0), t('att_avg_day'))}</div>
      <div class="row sb mt12 t-xs"><span>${t('att_of_expected', N(pct) + '%')}</span><span class="num">${fmtHM(wk)} / ${fmtHM(exp)}</span></div>
      <div class="bar mt6"><i style="width:${pct}%"></i></div>
    </div>`;
  }
  function gridCard(d) {
    const ab = !d.entries.length;
    return `<button class="card click att-card att-grid" data-a="att_day" data-p="${d.date}">
      <div class="t-xs b">${fmtDate(d.date, 'wds')}</div><div class="b" style="font-size:22px">${N(toD(d.date).getDate())}</div><div class="t-xs">${fmtDate(d.date, 'my')}</div>
      <div class="row gap6 mt12" style="justify-content:center;min-height:36px">${ab ? `<span class="att-ti" style="width:36px;height:36px;background:var(--err-bg);color:var(--err)">${ic('user', 18)}</span>` : typesOf(d).map(id => typeIcon(id, 36)).join('')}</div>
      <div class="col gap4 mt8" style="align-items:center">${ab ? absentBadge() : typesOf(d).map(badge).join('')}</div>
      ${ab ? '' : `<div class="mt8" style="display:flex;justify-content:center">${worked(dayHours(d), isOpen(d))}</div>${progress(d)}`}</button>`;
  }
  function largeCard(d) {
    const ab = !d.entries.length;
    const ins = d.entries.filter(e => e.type === 1);
    const first = ins[0], last = ins[ins.length - 1];
    return `<button class="card click att-card" data-a="att_day" data-p="${d.date}" style="padding:18px">
      <div class="row sb">${dateHead(d, true)}${ab ? absentBadge() : isOpen(d) ? openBadge() : ''}</div>
      ${ab ? `<div class="t-sub mt12">${t('att_absent_note')}</div>` : `
      <div class="row gap8 mt16">${typesOf(d).map(id => typeIcon(id, 44)).join('')}</div>
      <div class="att-io mt16">
        <div><span class="t-xs">${t('check_in')}</span><b class="num">${tm(first && first.from)}</b></div>
        <div><span class="t-xs">${t('check_out')}</span><b class="num">${last && last.to ? tm(last.to) : t('till_now')}</b></div>
        <div><span class="t-xs">${t('work_hours')}</span><b class="num">${fmtHM(dayHours(d))}</b></div>
      </div>
      <div class="row wrap gap6 mt12">${typesOf(d).map(badge).join('')}</div>${progress(d)}`}</button>`;
  }

  const AX0 = 7 * 60, AX1 = 21 * 60, AXS = AX1 - AX0;
  function timelineRow(d) {
    const ab = !d.entries.length;
    const cols = typesOf(d).map(id => TYPES[id].color);
    const stripe = ab ? 'var(--err)' : `linear-gradient(180deg, ${cols.map((c, i) => `${c} ${i / cols.length * 100}% ${(i + 1) / cols.length * 100}%`).join(',')})`;
    const sorted = [...d.entries].sort((a, b) => toMin(a.from) - toMin(b.from));
    return `<button class="card click att-tl" data-a="att_day" data-p="${d.date}" style="--stripe:${stripe}">
      <div class="row sb gap8"><div><div class="b" style="font-size:14.5px">${fmtDate(d.date, 'wd')}</div><div class="t-xs">${fmtDate(d.date, 'long')}</div></div>${ab ? absentBadge() : `<span class="t-sm row gap4"><b>${t('hours_worked')}</b> ${fmtHM(dayHours(d))}</span>`}</div>
      <div class="att-track mt12" style="height:${Math.max(1, sorted.length) * 30 + 14}px">${[0, 3, 6, 9, 12].map(i => `<i class="att-grid-l" style="inset-inline-start:${i / 14 * 100}%"></i>`).join('')}
        ${sorted.map((e, i) => { const s = Math.max(0, (toMin(e.from) - AX0) / AXS * 100), w = Math.max(2, (endMin(e, d.date) - toMin(e.from)) / AXS * 100); return `<div class="att-bar ${w < 24 ? "short" : ""}" style="top:${7 + i * 30}px;inset-inline-start:${s}%;width:${Math.min(w, 100 - s)}%;background:${TYPES[e.type].color}"><span>${tm(e.from)} – ${e.to ? tm(e.to) : t('till_now')}</span></div>`; }).join('')}
      </div>
      <div class="att-axis">${[7, 10, 13, 16, 19, 21].map(h => `<span style="inset-inline-start:${(h - 7) / 14 * 100}%">${fmtTime(new Date(2026, 0, 1, h, 0)).replace(':00', '')}</span>`).join('')}</div>
    </button>`;
  }

  function calendarTab(days) {
    const r = toD(st.ref), y = r.getFullYear(), m = r.getMonth();
    const map = {}; D('attendance').days.forEach(d => { map[d.date] = d; });
    const first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate();
    const visible = new Set(days.map(d => d.date));
    let cells = '';
    for (let i = 0; i < first.getDay(); i++) cells += '<div></div>';
    for (let dd = 1; dd <= n; dd++) {
      const k = iso(new Date(y, m, dd)), d = map[k], wd = new Date(y, m, dd).getDay();
      const closed = d && visible.has(k) && !S.sim.empty ? d.entries.filter(e => e.to || k === TODAY()) : [];
      const tot = closed.reduce((a, e) => a + Math.max(1, endMin(e, k) - toMin(e.from)), 0);
      let acc = 0;
      const grad = closed.length ? `conic-gradient(${closed.sort((a, b) => toMin(a.from) - toMin(b.from)).map(e => { const a0 = acc / tot * 360; acc += Math.max(1, endMin(e, k) - toMin(e.from)); return `${TYPES[e.type].color} ${a0}deg ${acc / tot * 360 - 3}deg, transparent ${acc / tot * 360 - 3}deg ${acc / tot * 360}deg`; }).join(',')})` : '';
      const absent = d && visible.has(k) && !d.entries.length && !S.sim.empty;
      const sel = st.sel === k;
      const click = closed.length || absent;
      cells += `<button class="att-cd ${wd === 5 || wd === 6 ? 'off' : ''} ${k === TODAY() ? 'today' : ''} ${sel ? 'sel' : ''} ${click ? '' : 'nod'}" ${click ? `data-a="att_calDay" data-p="${k}"` : 'disabled'}>
        ${grad ? `<span class="att-rg ${sel ? 'pie' : ''}" style="background:${grad}"></span>` : ''}${absent ? '<span class="att-rg abs"></span>' : ''}<span class="n">${N(dd)}</span></button>`;
    }
    return `<div class="card">
      <div class="cal-h"><button class="iconbtn" data-a="att_calNav" data-p="-1" ${st.period === 'custom' ? 'disabled' : ''}>${ic('chevL', 20, 'flip')}</button><div class="cal-t">${monthName(m, y)} ${N(y)}</div><button class="iconbtn" data-a="att_calNav" data-p="1" ${st.period === 'custom' ? 'disabled' : ''}>${ic('chevR', 20, 'flip')}</button></div>
      <div class="cal-w">${dayShortKeys.map(k => `<span>${t(k)}</span>`).join('')}</div>
      <div class="cal-g">${cells}</div>
      <div class="t-xs t-c mt12">${t('att_tap_day')}</div>
    </div>${summaryCard(days)}`;
  }

  function summaryCard(days) {
    const counts = {};
    days.forEach(d => d.entries.forEach(e => { counts[e.type] = (counts[e.type] || 0) + 1; }));
    const segs = Object.keys(counts).map(id => ({ v: counts[id], color: TYPES[id].color, id })).sort((a, b) => b.v - a.v);
    const exp = expectedHours(), wk = days.reduce((a, d) => a + dayHours(d), 0);
    return `<div class="card mt16">
      <div class="h3" style="font-size:16px">${t('attendance_summary')}</div>
      <div class="row gap16 mt16">
        ${C.donut(segs.length ? segs : [{ v: 1, color: 'var(--line)' }], 118, 14, `<div class="b" style="font-size:24px">${N(days.length)}</div><div class="t-xs">${t('days')}</div>`)}
        <div class="f1 col gap8">
          <div class="row sb t-sm"><span class="row gap6"><span class="dot" style="background:var(--tx)"></span>${t('total_days')}</span><b style="color:var(--tx)">${N(days.length)} ${days.length === 1 ? t('att_day') : t('days')}</b></div>
          ${segs.map(s => `<div class="row sb t-sm"><span class="row gap6"><span class="dot" style="background:${s.color};width:10px;height:10px"></span>${tName(s.id)}</span><b style="color:var(--tx)">${N(s.v)}</b></div>`).join('')}
        </div>
      </div>
      <div class="divider"></div>
      <div class="row sb"><div><div class="t-xs">${t('expected_hours')}</div><div class="b num" style="font-size:16px">${N(exp.toFixed(2))} ${t('hours_short')}</div></div>
        <div style="text-align:end"><div class="t-xs">${t('worked_hours')}</div><div class="b num t-pri" style="font-size:16px">${N(wk.toFixed(2))} ${t('hours_short')}</div></div></div>
      <div class="bar mt8"><i style="width:${exp ? Math.min(100, wk / exp * 100) : 0}%"></i></div>
      <div class="t-xs mt4">${t('att_of_expected', N(exp ? Math.round(wk / exp * 100) : 0) + '%')}</div>
    </div>`;
  }

  function skeleton() {
    return `<div class="col gap12">${[0, 1, 2, 3].map(() => `<div class="card"><div class="row gap10"><div class="skel" style="width:44px;height:44px;border-radius:13px"></div><div class="f1 col gap6"><div class="skel" style="height:12px;width:50%"></div><div class="skel" style="height:10px;width:30%"></div></div></div><div class="skel mt12" style="height:8px"></div></div>`).join('')}</div>`;
  }

  /* ---------------- screen ---------------- */
  Screens.Attendance = {
    group: 'Main', label: 'Attendance History', bnav: 'attend',
    render() {
      const days = st.loading ? [] : daysIn();
      const tabs = [{ value: 'list', label: t('list'), icon: 'list' }, { value: 'timeline', label: t('timeline'), icon: 'timeline' }, { value: 'calendar', label: t('calendar'), icon: 'calendar' }];
      const cust = st.period === 'custom';
      const filterOn = st.applied && (st.status != null || st.period !== 'month' || st.ref.slice(0, 7) !== DEF_REF.slice(0, 7));
      let body;
      if (st.loading) body = skeleton();
      else if (!days.length) body = C.empty({ icon: 'calendar', badge: 'clock', ghosts: ['cal', 'row:clock'], title: t('no_attendance_found'), chip: periodText(), sub: t('es_att_msg'), btn: filterOn ? `<button class="btn s sm mt16" data-a="att_reset">${ic('refresh', 16)}${t('reset')}</button>` : '' });
      else if (st.tab === 'timeline') body = `<div class="col gap12">${days.map(timelineRow).join('')}</div>`;
      else if (st.tab === 'calendar') body = calendarTab(days);
      else {
        const views = [['list', 'list', 'att_view_list'], ['grid', 'grid', 'att_view_grid'], ['card', 'rows', 'att_view_card']];
        const head = `${statCard(days)}<div class="row sb" style="margin:18px 2px 10px"><span class="ds-sec">${t('att_daily_log')}</span>
          <div class="att-views">${views.map(([v, icn, lbl]) => `<button class="${st.view === v ? 'on' : ''}" data-a="att_view" data-p="${v}" aria-label="${t(lbl)}">${ic(icn, 18)}</button>`).join('')}</div></div>`;
        const cards = st.view === 'grid' ? `<div class="grid2">${days.map(gridCard).join('')}</div>` : `<div class="col gap12">${days.map(st.view === 'card' ? largeCard : listCard).join('')}</div>`;
        body = head + cards;
      }
      return `${C.appbar({ title: t('attendanceHistory') })}
        <div class="pad" style="flex:none">
          <div class="row gap10">${'<div class="f1">' + C.tabs(tabs, st.tab, 'att_tab') + '</div>'}
            <button class="iconbtn boxed ${filterOn ? 'att-fon' : ''}" data-a="att_openFilter" aria-label="filter">${ic('sliders', 20)}${filterOn ? '<span class="att-fdot"></span>' : ''}</button></div>
          <div class="att-period mt12">
            <button class="iconbtn ${cust ? 'dis' : ''}" data-a="att_shift" data-p="-1" ${cust ? 'disabled' : ''}>${ic('chevL', 20, 'flip')}</button>
            <button class="f1 t-c" data-a="att_openFilter"><div class="t-xs b" style="text-transform:uppercase;letter-spacing:.8px">${t(periodKey[st.period])}${st.status != null ? ` · ${tName(st.status)}` : ''}</div><div class="b num" style="font-size:15.5px;margin-top:2px">${periodText()}</div></button>
            <button class="iconbtn ${cust ? 'dis' : ''}" data-a="att_shift" data-p="1" ${cust ? 'disabled' : ''}>${ic('chevR', 20, 'flip')}</button>
          </div>
        </div>
        <div class="scroll pad pb-nav" style="padding-top:14px">${body}</div>`;
    },
  };

  /* ---------------- actions ---------------- */
  async function reload() { st.loading = true; refresh(); await wait(450); st.loading = false; refresh(); }
  A.att_tab = (el, v) => { st.tab = v; refresh(); };
  A.att_view = (el, v) => { st.view = v; refresh(); };
  A.att_shift = (el, d) => { if (st.period === 'custom') return; st.ref = shiftRef(st.period, st.ref, +d); st.applied = true; reload(); };
  A.att_calNav = (el, d) => { st.ref = iso(new Date(toD(st.ref).getFullYear(), toD(st.ref).getMonth() + (+d), 1)); if (st.period !== 'month') st.period = 'month'; st.applied = true; reload(); };
  A.att_reset = () => { Object.assign(st, { period: 'month', ref: DEF_REF, custom: [null, null], status: null, applied: false }); reload(); };
  A.att_calDay = (el, k) => { st.sel = k; refresh(); openDetails(k); };
  A.att_day = (el, k) => openDetails(k);

  /* day details sheet */
  function openDetails(k) {
    const d = D('attendance').days.find(x => x.date === k); if (!d) return;
    const att = d.entries.filter(e => e.type === 1);
    const ci = att.length ? att.reduce((a, e) => (toMin(e.from) < toMin(a.from) ? e : a)).from : null;
    const coE = att.filter(e => e.to); const co = att.some(e => !e.to) ? null : (coE.length ? coE.reduce((a, e) => (toMin(e.to) > toMin(a.to) ? e : a)).to : null);
    const attMin = att.reduce((a, e) => a + durH(e, k) * 60, 0), totMin = d.entries.filter(e => e.to).reduce((a, e) => a + durH(e, k) * 60, 0) || attMin;
    const pct = totMin ? Math.round(attMin / totMin * 100) : 0;
    const col = (lbl, icn, val, c) => `<div class="att-ts"><span class="t-xs">${lbl}</span><span class="att-ti" style="width:38px;height:38px;background:${tint(c, 15)};color:${c}">${ic(icn, 19)}</span><b class="num">${val}</b></div>`;
    const sorted = [...d.entries].sort((a, b) => toMin(a.from) - toMin(b.from));
    const body = `
      <div class="card flat"><div class="row gap8">${ic('clock', 18, 't-pri')}<span class="b">${t('time_summary')}</span></div>
        <div class="att-tsrow mt12">${col(t('check_in'), 'login', tm(ci), '#2E7D32')}${col(t('check_out'), 'logout', co ? tm(co) : (ci ? t('in_progress') : '--:--'), '#E53935')}${col(t('work_hours'), 'briefcase', fmtHM(attMin / 60), '#8E5CD9')}</div></div>
      <div class="card flat mt12"><div class="row gap8">${ic('list', 18, 't-pri')}<span class="b">${t('work_entry_details')}</span></div>
        ${sorted.length ? `<div class="col mt8">${sorted.map(e => `<div class="row gap10 att-er">${typeIcon(e.type, 32)}<span class="f1 b" style="color:${TYPES[e.type].color}">${tName(e.type)}</span><span class="t-sm num">${tm(e.from)} <span style="opacity:.5">–</span> ${e.to ? tm(e.to) : `<b class="t-pri">${t('in_progress')}</b>`}</span></div>`).join('')}</div>` : `<div class="t-sub mt12">${t('att_no_sessions')}</div>`}</div>
      <div class="card flat mt12"><div class="row gap8">${ic('layers', 18, 't-pri')}<span class="b">${t('attendance_sessions')}</span></div>
        <div class="grid2 mt12">
          <div class="att-sess"><b class="num">${N(d.entries.length)}</b><span>${t('total_sessions')}</span></div>
          <div class="att-sess" style="background:${tint(TYPES[1].color, 12)};border-color:${tint(TYPES[1].color, 45)}"><span class="b" style="color:${TYPES[1].color}">${tName(1)}</span>${C.ring(pct / 100, 84, 9, TYPES[1].color, 'var(--sunken)', `<b class="num" style="font-size:19px">${isAr() ? '٪' + N(pct) : pct + '%'}</b>`)}</div>
        </div></div>`;
    UI.sheet(C.sheet({ title: t('daily_attendance_summary'), sub: fmtDate(k, 'full'), body }), { full: false, onClose: () => { if (st.sel) { st.sel = null; refresh(); } } });
  }

  /* filter sheet */
  let fs = null, fh = null;
  function fBody() {
    const types = [{ id: null, name: t('att_all'), color: 'var(--pri)', icon: 'users' }, ...Object.entries(TYPES).map(([id, x]) => ({ id: +id, name: tName(id), color: x.color, icon: x.icon }))];
    const periods = ['day', 'week', 'month', 'quarter', 'year', 'custom'];
    const lbl = { day: 'att_day', week: 'week', month: 'month', quarter: 'quarter', year: 'year', custom: 'custom' };
    const bad = fs.period === 'custom' && fs.custom[0] && fs.custom[1] && fs.custom[0] > fs.custom[1];
    return `
      <div class="field-l" style="margin-top:4px">${t('attendance_status')}</div>
      <div class="chips" style="padding:2px">${types.map(x => `<button class="att-sc ${fs.status === x.id ? 'on' : ''}" data-a="att_fStatus" data-p="${x.id == null ? 'all' : x.id}">${fs.status === x.id ? `<span class="att-ck">${ic('check', 12, '', 3)}</span>` : ''}<span class="att-ti" style="width:34px;height:34px;background:${tint(x.color, 15)};color:${x.color}">${ic(x.icon, 18)}</span><span>${x.name}</span></button>`).join('')}</div>
      <div class="field-l mt20">${t('time_period')}</div>
      <div class="row wrap gap8">${periods.map(p => `<button class="chip soft ${fs.period === p ? 'on' : ''}" data-a="att_fPeriod" data-p="${p}">${fs.period === p ? ic('check', 14, '', 2.6) : ''}${t(lbl[p])}</button>`).join('')}</div>
      ${fs.period !== 'custom' ? `
        <div class="card flat mt16" style="padding:14px"><div class="t-xs b">${t(selectKey[fs.period])}</div>
          <div class="row sb mt8"><button class="iconbtn boxed" data-a="att_fShift" data-p="-1">${ic('chevL', 18, 'flip')}</button><span class="row gap8 b num">${ic('calendar', 18, 't-pri')}${periodText(fs.period, fs.ref, fs.custom)}</span><button class="iconbtn boxed" data-a="att_fShift" data-p="1">${ic('chevR', 18, 'flip')}</button></div></div>`
      : `<div class="grid2 mt16">
          <button class="field ${bad ? 'err' : ''}" data-a="att_fDate" data-p="0">${ic('calendar', 18)}<span class="col" style="align-items:flex-start"><span class="t-xs">${t('from')}</span><span class="val">${fs.custom[0] ? fmtDate(fs.custom[0], 'short') : '—'}</span></span></button>
          <button class="field ${bad ? 'err' : ''}" data-a="att_fDate" data-p="1">${ic('calendar', 18)}<span class="col" style="align-items:flex-start"><span class="t-xs">${t('to')}</span><span class="val">${fs.custom[1] ? fmtDate(fs.custom[1], 'short') : '—'}</span></span></button>
        </div>${bad ? `<div class="help-err">${ic('alertc', 15)}${t('please_check_the_date_you_entered')}</div>` : ''}`}`;
  }
  const fFoot = () => { const bad = fs.period === 'custom' && (!fs.custom[0] || !fs.custom[1] || fs.custom[0] > fs.custom[1]); return `<button class="btn o f1" data-a="att_fReset">${t('reset')}</button><button class="btn p f1 ${bad ? 'dis' : ''}" data-a="att_fApply" ${bad ? 'disabled' : ''}>${t('apply')}</button>`; };
  const fRe = () => fh && fh.set(C.sheet({ title: t('att_filter'), body: fBody(), foot: fFoot() }));
  A.att_openFilter = () => {
    fs = { status: st.status, period: st.period, ref: st.ref, custom: [...st.custom] };
    fh = UI.sheet(C.sheet({ title: t('att_filter'), body: fBody(), foot: fFoot() }));
  };
  A.att_fStatus = (el, v) => { fs.status = v === 'all' ? null : +v; fRe(); };
  A.att_fPeriod = (el, p) => {
    fs.period = p;
    if (p !== 'custom') fs.ref = TODAY();
    else if (!fs.custom[0]) { const [a, b] = range('month', TODAY()); fs.custom = [a, TODAY() < b ? TODAY() : b]; }
    fRe();
  };
  A.att_fShift = (el, d) => { fs.ref = shiftRef(fs.period, fs.ref, +d); fRe(); };
  A.att_fDate = async (el, i) => { const v = await UI.pickDate({ value: fs.custom[+i] || TODAY(), title: +i ? t('to') : t('from') }); if (v) { fs.custom[+i] = v; fRe(); } };
  A.att_fApply = () => { Object.assign(st, { status: fs.status, period: fs.period, ref: fs.ref, custom: [...fs.custom], applied: true }); fh.close(true); fh = null; reload(); };
  A.att_fReset = () => { fh.close(true); fh = null; A.att_reset(); };

  injectCSS(`
    .att-period { display: flex; align-items: center; gap: 6px; background: var(--muted-bg); border: 1px solid var(--line); border-radius: 18px; padding: 6px; }
    .att-period .iconbtn { width: 38px; height: 38px; border-radius: 12px; background: var(--surface); border: 1px solid var(--line); }
    .att-period .iconbtn[disabled] { opacity: .35; cursor: not-allowed; }
    .att-period .t-xs { color: var(--pri); }
    .att-fon { background: var(--pri-soft) !important; color: var(--pri) !important; border-color: var(--pri-line) !important; }
    .att-fdot { position: absolute; top: 7px; inset-inline-end: 7px; width: 9px; height: 9px; border-radius: 50%; background: var(--pri); border: 2px solid var(--surface); }
    .att-views { display: flex; background: var(--field); border-radius: 12px; padding: 3px; gap: 2px; }
    .att-views button { width: 34px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; color: var(--tx-3); }
    .att-views button.on { background: var(--surface); color: var(--pri); box-shadow: var(--shadow-1); }
    .att-card { text-align: start; width: 100%; display: block; }
    .att-grid { text-align: center; padding: 14px 12px; }
    .att-dt { width: 44px; height: 46px; border-radius: 14px; background: var(--pri-soft); color: var(--pri); display: flex; flex-direction: column; align-items: center; justify-content: center; flex: none; line-height: 1.05; }
    .att-dt b { font-size: 17px; } .att-dt small { font-size: 10px; font-weight: 600; }
    .att-dt.big { width: 50px; height: 52px; } .att-dt.big b { font-size: 19px; }
    .att-ti { border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex: none; }
    .att-prog { height: 8px; border-radius: 4px; background: var(--sunken); display: flex; overflow: hidden; gap: 2px; }
    .att-prog i { display: block; height: 100%; border-radius: 4px; }
    .att-io { display: grid; grid-template-columns: repeat(3, 1fr); background: var(--muted-bg); border-radius: 14px; padding: 10px 4px; }
    .att-io > div { display: flex; flex-direction: column; align-items: center; gap: 3px; border-inline-end: 1px solid var(--line); }
    .att-io > div:last-child { border: 0; } .att-io b { font-size: 13.5px; }
    .att-tl { text-align: start; width: 100%; display: block; position: relative; overflow: hidden; padding-inline-start: 20px; }
    .att-tl::before { content: ""; position: absolute; inset-inline-start: 0; top: 0; bottom: 0; width: 5px; background: var(--stripe); }
    .att-track { position: relative; background: var(--muted-bg); border-radius: 10px; }
    .att-grid-l { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--line); }
    .att-bar { position: absolute; height: 24px; border-radius: 7px; display: flex; align-items: center; overflow: hidden; min-width: 8px; }
    .att-bar span { color: #fff; font-size: 10.5px; font-weight: 700; padding: 0 7px; white-space: nowrap; text-shadow: 0 1px 1px rgba(0,0,0,.2); }
    .att-bar.short { overflow: visible; } .att-bar.short span { position: absolute; inset-inline-start: 100%; color: var(--tx-2); text-shadow: none; }
    .att-axis { position: relative; height: 18px; margin-top: 6px; font-size: 10px; color: var(--tx-3); }
    .att-axis span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
    [dir="rtl"] .att-axis span { transform: translateX(50%); }
    .att-axis span:first-child { transform: none; } .att-axis span:last-child { transform: translateX(-100%); }
    [dir="rtl"] .att-axis span:last-child { transform: translateX(100%); }
    .att-cd { height: 46px; border-radius: 13px; display: flex; align-items: center; justify-content: center; position: relative; font-size: 13.5px; font-weight: 700; color: var(--tx); }
    .att-cd.off { background: var(--weekend); color: var(--tx-3); }
    .att-cd.nod { cursor: default; color: var(--tx-3); font-weight: 500; }
    .att-cd .n { position: relative; z-index: 1; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
    .att-cd .att-rg { position: absolute; width: 36px; height: 36px; border-radius: 50%; -webkit-mask: radial-gradient(circle, transparent 13px, #000 14px); mask: radial-gradient(circle, transparent 13px, #000 14px); }
    .att-cd .att-rg.abs { border: 2px dashed var(--err); background: none; -webkit-mask: none; mask: none; width: 32px; height: 32px; }
    .att-cd .att-rg.pie { -webkit-mask: none; mask: none; }
    .att-cd.sel .n { color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.35); }
    .att-cd.today .n { box-shadow: inset 0 0 0 2px var(--pri); }
    .att-tsrow { display: grid; grid-template-columns: repeat(3, 1fr); }
    .att-ts { display: flex; flex-direction: column; align-items: center; gap: 7px; border-inline-end: 1px solid var(--line); padding: 4px 2px; text-align: center; }
    .att-ts:last-child { border: 0; } .att-ts b { font-size: 13.5px; }
    .att-er { padding: 10px 0; border-bottom: 1px solid var(--line-2); } .att-er:last-child { border: 0; }
    .att-sess { border-radius: 18px; border: 1.5px solid var(--line); background: var(--muted-bg); padding: 14px 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; text-align: center; min-height: 140px; }
    .att-sess > b { font-size: 44px; line-height: 1; } .att-sess > span { font-size: 13px; color: var(--tx-2); font-weight: 600; }
    .att-sc { position: relative; width: 92px; flex: none; border: 1px solid var(--line); border-radius: 16px; padding: 12px 6px 10px; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; background: var(--surface); }
    .att-sc.on { border: 1.5px solid var(--pri); background: var(--pri-soft); }
    .att-ck { position: absolute; top: 6px; inset-inline-end: 6px; width: 18px; height: 18px; border-radius: 50%; background: var(--pri); color: var(--on-pri); display: flex; align-items: center; justify-content: center; }
  `);
})();
