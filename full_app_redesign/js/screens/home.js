/* Home — Check In / Check Out (CheckInOutScreen) */
(function () {
  addStrings({
    en: { ho_perm_loc: 'Location permission', ho_perm_all: 'Allow all the time', ho_perm_using: 'Allow only while using the app' },
    ar: { ho_perm_loc: 'إذن الموقع', ho_perm_all: 'السماح طوال الوقت', ho_perm_using: 'السماح فقط أثناء استخدام التطبيق' },
  });
  defineData('home', () => ({
    status: 'checked_in', inTime: '2026-12-01T08:02:00', outTime: '2026-11-30T17:08:00',
    bgAsked: false, bgGranted: false, batteryAsked: false, batteryCard: false, lastOffline: 0, queued: null,
  }));
  const H = () => D('home');
  const loc = () => S.sim.location;
  const within = () => ['inside', 'branch'].includes(loc());
  const blocked = () => ['denied', 'gps_off'].includes(loc());

  function greeting() {
    const h = NOW().getHours();
    return h >= 5 && h <= 11 ? t('good_morning') : h <= 16 ? t('good_afternoon') : t('good_evening');
  }
  /* Date line of a punch, like formatAttendanceDateTime() in CheckInOutScreen.kt: the date is the
     timestamp's own (device-local) day; the device date is only the reference for Today / Yesterday /
     N days ago. A timestamp ahead of the device shows its date. No timestamp → '' (nothing invented). */
  function punchDay(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    if (isNaN(d)) return '';
    const now = NOW();
    const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    if (days === 0) return t('Today');
    if (days === 1) return t('Yesterday');
    if (days < 0) return fmtDate(d, 'long');
    if (isAr()) return days === 2 ? t('days_ago_two') : t(days <= 10 ? 'days_ago_few' : 'days_ago', days);
    return t('days_ago', days);
  }
  /* getQuantityString(R.plurals.check_out_confirmation, workedHours.toInt(), workedHours) — Arabic adds a "two" form */
  function checkOutConfirmation(hours) {
    const v = hours || 0, q = Math.trunc(v);
    return t('check_out_confirmation_' + (q === 1 ? 'one' : q === 2 && isAr() ? 'two' : 'other'), v);
  }
  function workedHours() { const h = H(); if (h.status !== 'checked_in') return 0; return (NOW() - new Date(h.inTime)) / 3600000; }
  function beep() {
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(880, ac.currentTime); o.frequency.setValueAtTime(1320, ac.currentTime + .09); g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .35); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .36); } catch (e) { /* audio unavailable */ }
  }

  function weekStrip() {
    const td = NOW().getDay(); // 0 Sun..6 Sat
    return `<div class="wk">${[0, 1, 2, 3, 4].map(d => {
      const st = td > 4 || d < td ? 'past' : d === td ? 'today' : 'next';
      return `<div class="wk-d ${st}"><i></i><span>${t(dayShortKeys[d])}</span></div>`;
    }).join('')}</div>`;
  }

  Screens.Home = {
    group: 'Main', label: 'Home · Check in/out', bnav: 'home',
    render: (p) => {
      const h = H(), d = NOW(), st = h.status, off = !!S.sim.offline;
      const isIn = st === 'checked_in';
      const dateTxt = t('today_date_format', t(dayLongKeys[d.getDay()]), d.getDate(), d.getMonth() + 1, d.getFullYear());
      const showOut = !isIn && !!h.outTime;   // checked in → the last check-out is an earlier session: hidden (data kept)
      const pillTime = isIn ?fmtTime(new Date(h.inTime)) : fmtTime(h.outTime ? new Date(h.outTime) : null);
      let warn = '';
      if (loc() === 'outside' || loc() === 'fake') warn = `<div class="hw err">${ic('pinoff', 20)}<span>${t('outside_company_range').replace(/\n/g, ' ')} ${isIn ? t('check_out') : t('check_in')}</span></div>`;
      else if (loc() === 'denied') warn = `<div class="hw err">${ic('pinoff', 20)}<span>${t('location_permission_warning').replace(/\n/g, ' ')}</span></div>`;
      else if (loc() === 'gps_off') warn = `<div class="hw err">${ic('pinoff', 20)}<span>${t('gps_off_warning').replace(/\n/g, ' ')}</span></div>`;
      const btnEnabled = (within() || blocked()) && !p.busy;
      return `<div class="home-glow"></div><div class="scroll pb-nav">
      <div class="pad">
        <div class="row sb" style="height:52px"><span class="t-sm b" style="color:var(--tx-2)">${dateTxt}</span><button class="iconbtn boxed" data-a="openDrawer" aria-label="menu">${ic('menu', 22, 'flip')}</button></div>
        <div class="h2 mt8">${greeting()}, ${esc(firstName())}</div>
        <div class="t-sub mt4">${isIn ? t('glad_to_see_you_today') : t('rest_well_tonight')}</div>
        <div class="row sb mt20"><span class="eyebrow" style="margin:0">${t('this_week')}</span>${weekStrip()}</div>
      </div>
      <div class="pad mt16">
        <div class="hstat ${isIn ? 'in' : 'out'} ${off ? 'off' : ''}">
          ${off ? `<div class="hs-off">${ic('wifioff', 28)}<div class="h3 mt12">${t('you_are_currently_offline_your_action_will_be_saved_and_sent_once_the_internet_is_available').replace(/\n/g, ' ')}</div></div>` : `
          <div class="hs-big"><span class="t-pri">${isIn ? t('you_are_in_first_line') : t('Day')}</span><br>${isIn ? t('you_are_in_second_line') : t('done')}</div>
          <div class="hs-pill"><span class="dot" style="background:var(--pri)"></span>${isIn ? t('checked_in') : t('checked_out')} — <b class="num">${pillTime}</b></div>
          <div class="t-sub mt8">${isIn ? t('have_a_great_day') : t('see_you_tomorrow')}</div>`}
        </div>
        ${warn}
        <div class="cbtn-wrap">
          <button class="cbtn ${isIn ? 'in' : ''} ${btnEnabled ? '' : 'disabled'}" data-a="${btnEnabled ? 'ho_punch' : 'ho_disabled'}">
            <span class="cbtn-ring"></span>
            <span class="cbtn-core">${p.busy ? '<span class="loader" style="width:34px;height:34px;border-width:3px"></span>' : `${ic(isIn ? 'logout' : 'check', 32, isIn ? 'flip' : '', 2.2)}<span>${isIn ? t('check_out') : t('check_in')}</span>`}</span>
          </button>
          <div class="t-xs mt12">${isIn ? t('tap_to_check_out') : t('tap_to_check_in')}</div>
        </div>
        <div class="sumcard">
          <div><span class="t-xs">${t('check_in')}</span><span class="sum-date">${punchDay(h.inTime)}</span><b class="num">${fmtTime(new Date(h.inTime))}</b></div>
          <i></i>
          <div><span class="t-xs">${t('check_out')}</span><span class="sum-date">${showOut ? punchDay(h.outTime) : ''}</span><b class="num">${showOut ? fmtTime(new Date(h.outTime)) : '-- : --'}</b></div>
          <i></i>
          <div><span class="t-xs">${t('status').replace(':', '')}</span><span class="sum-date"></span><b class="t-pri">${isIn ? t('check_in') : t('check_out')}</b></div>
        </div>
        ${h.batteryCard && S.sim.battery === 'restricted' ? `<button class="batt" data-a="ho_battery"><span class="tile err sm">${ic('alert', 19)}</span><span class="f1" style="text-align:start"><b class="t-err" style="font-size:13.5px">${t('battery_optimization_warning_title')}</b><span class="t-xs" style="display:block;margin-top:3px;line-height:16px">${t('battery_optimization_warning_message')}</span></span><b class="t-pri" style="font-size:13px">${t('battery_optimization_allow')}</b></button>` : ''}
      </div></div>`;
    },
    mount(el, p) {
      const h = H();
      if (p.entered) return; p.entered = true;
      setTimeout(() => {
        if (curRoute() !== 'Home') return;
        if (loc() === 'gps_off') return A.ho_gps();
        if (loc() === 'fake') return UI.dialog({ icon: 'pinoff', tone: 'err', title: t('invalid_request'), msg: t('a_fake_location_was_detected_please_turn_off_fake_gps_to_continue'), ok: t('ok') });
        if (!h.bgAsked && !blocked()) { h.bgAsked = true; save(); return A.ho_bgDialog(); }
        if (!h.batteryAsked && S.sim.battery === 'restricted' && !blocked()) { h.batteryAsked = true; save(); return A.ho_batteryDialog(); }
      }, 500);
    },
  };
  Screens.Home.onBack = () => { UI.snack(t('proto_exit')); return true; };

  A.ho_bgDialog = () => UI.dialog({
    icon: 'pin', title: t('background_location_permission'), ok: t('open_settings'), cancel: t('cancel'),
    html: `<div class="d-m" style="text-align:start">${esc(t('background_location_message')).replace(/\n/g, '<br>')}</div><div class="perm-shot">${ic('smartphone', 18)}<div class="f1"><b>${t('ho_perm_loc')}</b><div class="row gap8 mt8"><span class="radio on"></span>${t('ho_perm_all')}</div><div class="row gap8 mt8 t-sm"><span class="radio"></span>${t('ho_perm_using')}</div></div></div>`,
    onOk: () => { H().bgGranted = true; save(); UI.snack(t('open_settings') + ' ✓'); setTimeout(() => { if (!H().batteryAsked && S.sim.battery === 'restricted') { H().batteryAsked = true; save(); A.ho_batteryDialog(); } }, 900); },
    onCancel: () => { if (!H().batteryAsked && S.sim.battery === 'restricted') { H().batteryAsked = true; save(); setTimeout(A.ho_batteryDialog, 300); } },
  });
  A.ho_batteryDialog = () => UI.dialog({
    icon: 'battery', tone: 'warn', title: t('battery_optimization_title'), ok: t('open_settings'), cancel: t('cancel'),
    html: `<div class="d-m" style="text-align:start">${esc(t('battery_optimization_message')).replace(/\n/g, '<br>')}</div><div class="note mt12">${ic('info', 16, 't-pri')}<span>${t('battery_optimization_note')}</span></div>`,
    onOk: () => { S.sim.battery = 'ok'; H().batteryCard = false; save(); refresh(); UI.snack(t('battery_optimization_allow') + ' ✓'); },
    onCancel: () => { H().batteryCard = true; save(); refresh(); },
  });
  A.ho_battery = () => { S.sim.battery = 'ok'; H().batteryCard = false; save(); refresh(); UI.snack(t('battery_optimization_allow') + ' ✓'); };
  A.ho_gps = () => UI.dialog({ icon: 'nav', title: t('enable_location'), msg: t('please_enable_gps_so_the_app_can_accurately_detect_your_location'), ok: t('enable_now'), cancel: t('cancel'), onOk: () => { S.sim.location = 'inside'; save(); refresh(); UI.snack(t('enable_location') + ' ✓'); } });
  A.ho_disabled = () => { if (loc() === 'outside' || loc() === 'fake') UI.snack(t('outside_company_range').replace(/\n/g, ' ')); };

  A.ho_punch = async () => {
    const h = H(), p = S.stack[S.stack.length - 1].p;
    if (loc() === 'denied') return UI.dialog({ icon: 'pin', title: t('location_permission_required'), msg: t('location_permission_message'), ok: t('allow_permission'), cancel: t('cancel'), onOk: () => { S.sim.location = 'inside'; save(); refresh(); } });
    if (loc() === 'gps_off') return A.ho_gps();
    const isIn = h.status === 'checked_in';
    if (S.sim.offline) {
      if (S.sim.offline === 'timechg') return UI.dialog({ icon: 'clock', tone: 'err', title: t('check_not_allowed'), msg: t('you_have_changed_the_time_while_offline_you_cannot_perform_a_check_operation_until_you_are_back_online'), ok: t('ok') });
      if (Date.now() - h.lastOffline < 60000) return UI.snack(t('wait_one_minute'));
      const doIt = () => { h.lastOffline = Date.now(); h.queued = isIn ? 'check_out' : 'check_in'; h.status = isIn ? 'checked_out' : 'checked_in'; if (isIn) h.outTime = NOW().toISOString(); else h.inTime = NOW().toISOString(); save(); refresh(); UI.snack(t('offline_saved_message')); };
      if (isIn) return UI.dialog({ icon: 'logout', title: t('attention'), msg: t('are_you_sure_you_want_to_check_out_now_the_operation_will_be_saved_and_sent_when_the_internet_is_available'), ok: t('ok'), cancel: t('cancel'), onOk: doIt });
      return doIt();
    }
    const success = () => {
      h.status = isIn ? 'checked_out' : 'checked_in';
      if (isIn) h.outTime = NOW().toISOString(); else h.inTime = NOW().toISOString();
      save(); beep(); refresh();
      if (loc() === 'branch') setTimeout(() => UI.dialog({ icon: 'building', tone: 'warn', title: t('attention'), msg: t('you_are_currently_at_a_different_branch_from_your_registered_one_hr_will_be_informed'), ok: t('ok') }), 350);
    };
    if (isIn) {
      p.busy = true; refresh(); await wait(800); p.busy = false; refresh();
      UI.dialog({ icon: 'logout', title: t('attention'), msg: checkOutConfirmation(workedHours()), ok: t('ok'), cancel: t('cancel'), loadingMs: 900, onOk: success });
    } else {
      p.busy = true; refresh(); await wait(1000); p.busy = false; success();
    }
  };
  window.onBackOnline = () => { const h = H(); if (h.queued) { h.queued = null; save(); setTimeout(() => UI.snack(t('sync_offline_queue')), 300); } };

  injectCSS(`
  .home-glow { position: absolute; width: 520px; height: 520px; left: 50%; top: 34%; transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--pri) 18%, transparent) 0%, color-mix(in srgb, var(--pri) 6%, transparent) 40%, transparent 68%); pointer-events: none; }
  .wk { display: flex; gap: 7px; }
  .wk-d { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 10.5px; color: var(--tx-3); font-weight: 600; }
  .wk-d i { width: 28px; height: 5px; border-radius: 3px; background: color-mix(in srgb, var(--pri) 25%, transparent); }
  .wk-d.past i { background: var(--pri); }
  .wk-d.today i { background: var(--tx); } .wk-d.today { color: var(--tx); font-weight: 800; }
  .hstat { padding: 4px 4px 0; }
  .hs-big { font-size: 74px; line-height: 72px; font-weight: 800; letter-spacing: -3px; }
  [dir="rtl"] .hs-big { letter-spacing: 0; font-size: 64px; line-height: 76px; }
  .hs-pill { display: inline-flex; align-items: center; gap: 9px; margin-top: 16px; height: 40px; padding: 0 16px; border-radius: 20px; border: 1.5px solid var(--pri-line); color: var(--pri); font-size: 14.5px; font-weight: 600; background: color-mix(in srgb, var(--surface) 70%, transparent); }
  .hs-off { text-align: center; padding: 30px 10px 6px; color: var(--tx-2); }
  .hs-off .ic { margin: 0 auto; color: var(--warn); }
  .hw { display: flex; align-items: center; gap: 10px; margin-top: 18px; padding: 11px 14px; border-radius: 14px; font-size: 13px; font-weight: 600; line-height: 18px; }
  .hw.err { background: var(--err-bg); color: var(--err); } .hw.ok { background: var(--ok-bg); color: var(--ok); }
  .cbtn-wrap { display: flex; flex-direction: column; align-items: center; margin-top: 26px; color: var(--tx-3); }
  .cbtn { position: relative; width: 150px; height: 150px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
  .cbtn-ring { position: absolute; inset: 0; border-radius: 50%; border: 1.5px solid var(--pri-line); animation: pulse 2.4s ease-out infinite; }
  .cbtn-ring::after { content: ""; position: absolute; inset: 10px; border-radius: 50%; background: var(--pri-soft); }
  .cbtn-core { position: relative; width: 116px; height: 116px; border-radius: 50%; background: var(--tx); color: var(--bg); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; font-size: 13.5px; font-weight: 700; box-shadow: 0 14px 30px rgba(0,0,0,.22); transition: transform .12s; }
  .cbtn.in .cbtn-core { background: var(--pri); color: var(--on-pri); box-shadow: var(--shadow-pri); }
  .cbtn:active .cbtn-core { transform: scale(.95); }
  .cbtn.disabled .cbtn-core { background: var(--sunken); color: var(--tx-3); box-shadow: none; }
  .cbtn.disabled .cbtn-ring { animation: none; border-color: var(--line); }
  .cbtn.disabled .cbtn-ring::after { background: transparent; }
  .batt { display: flex; align-items: center; gap: 12px; width: 100%; margin-top: 22px; padding: 12px 14px; border-radius: 18px; border: 1px solid color-mix(in srgb, var(--err) 30%, transparent); background: var(--surface); }
  .sumcard { display: flex; align-items: center; margin-top: 22px; padding: 16px 8px; border-radius: 20px; background: var(--muted-bg); border: 1px solid var(--line); }
  .sumcard > div { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 5px; }
  .sumcard b { font-size: 16px; }
  .sumcard > i { width: 1px; height: 38px; background: var(--line); }
  .perm-shot { display: flex; gap: 12px; margin-top: 14px; padding: 14px; border-radius: 16px; border: 1px solid var(--line); background: var(--muted-bg); font-size: 13px; text-align: start; }
  /* design-system pass: calmer headline, compact location pill, summary strip as a stat card right under the button */
  .hs-big { font-size: 60px; line-height: 60px; letter-spacing: -2.4px; }
  [dir="rtl"] .hs-big { font-size: 54px; line-height: 66px; }
  .hw { display: inline-flex; margin-top: 16px; padding: 7px 12px 7px 10px; border-radius: 999px; font-size: 12.5px; line-height: 16px; gap: 8px; }
  .hw.err { display: flex; border-radius: var(--r-sm); padding: 10px 12px; border: 1px solid color-mix(in srgb, var(--err) 25%, transparent); }
  .hw .ic { flex: none; }
  .cbtn-wrap { margin-top: 20px; }
  .sumcard { margin-top: 20px; background: var(--surface); box-shadow: var(--shadow-1); border-radius: var(--r-lg); padding: 14px 8px; }
  .sumcard .t-xs { font-weight: 600; }
  .sumcard .sum-date { min-height: 14px; margin-top: -2px; font-size: 11px; line-height: 14px; font-weight: 500; color: var(--tx-3); opacity: .85; white-space: nowrap; }   /* date above the time; empty keeps rows aligned */
  .batt { margin-top: 12px; border-radius: var(--r-md); padding: 10px 12px; background: color-mix(in srgb, var(--err) 5%, var(--surface)); }
  `);
})();
