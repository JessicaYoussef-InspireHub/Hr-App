/* Profile · Notifications · Deduction · Settings */
(function () {
  addStrings({
    en: {
      mo_profile_name: 'Ahmed Hassan', mo_job: 'Senior HR Specialist', mo_dept: 'Human Resources', mo_company: 'InspireHub Solutions',
      mo_loc1: 'Riyadh HQ', mo_loc1a: 'King Fahd Rd, Al Olaya, Riyadh 12214', mo_loc2: 'Jeddah Branch', mo_loc2a: 'Prince Sultan St, Al Zahraa, Jeddah 23424',
      mo_n_appr: 'Leave Request Approved', mo_n_appr_b: 'Your Annual Leave request for 14–16 Dec has been approved by Sara Al-Qahtani.',
      mo_n_ref: 'Leave Request Refused', mo_n_ref_b: 'Your Permission request for 26 Nov (9:00–10:00) was refused. Please contact your manager.',
      mo_n_rem: 'Check-Out Reminder', mo_n_exp: 'Expense Report Approved', mo_n_exp_b: 'Your report “Riyadh client visit – Nov” was approved.',
      mo_n_push: 'Leave Request Approved', mo_n_push_b: 'Your Sick Leave request for 3 Dec has been approved.',
      mo_d_l0: 'You are within your allowed limit', mo_d_l1: 'You used 38 of 60 allowed minutes this month.', mo_d_l2: 'You still have 22 free minutes before any deduction applies.', mo_d_l3: 'Late arrivals and early leaves are counted against your monthly allowance.',
      mo_p_l0: 'November closed with a small excess', mo_p_l1: 'You used 72 of 60 allowed minutes — 12 minutes over the limit.', mo_p_l2: 'An excess of 12 minutes was deducted from your salary.', mo_p_l3: 'Arriving on time helps keep your record clean.',
      mo_current: 'Current', mo_location_count: '%1$s locations', mo_refreshing: 'Refreshing configurations…',
    },
    ar: {
      mo_profile_name: 'أحمد حسن', mo_job: 'أخصائي موارد بشرية أول', mo_dept: 'الموارد البشرية', mo_company: 'إنسباير هب للحلول',
      mo_loc1: 'المقر الرئيسي – الرياض', mo_loc1a: 'طريق الملك فهد، العليا، الرياض 12214', mo_loc2: 'فرع جدة', mo_loc2a: 'شارع الأمير سلطان، الزهراء، جدة 23424',
      mo_n_appr: 'تمت الموافقة على طلب الإجازة', mo_n_appr_b: 'تمت الموافقة على طلب إجازتك السنوية من 14 إلى 16 ديسمبر من قِبل سارة القحطاني.',
      mo_n_ref: 'تم رفض طلب الإجازة', mo_n_ref_b: 'تم رفض طلب الإذن ليوم 26 نوفمبر (9:00–10:00). يرجى التواصل مع مديرك.',
      mo_n_rem: 'تذكير بتسجيل الانصراف', mo_n_exp: 'تمت الموافقة على تقرير المصروفات', mo_n_exp_b: 'تمت الموافقة على تقريرك «زيارة عميل الرياض – نوفمبر».',
      mo_n_push: 'تمت الموافقة على طلب الإجازة', mo_n_push_b: 'تمت الموافقة على طلب إجازتك المرضية ليوم 3 ديسمبر.',
      mo_d_l0: 'أنت ضمن الحد المسموح', mo_d_l1: 'استخدمت 38 من 60 دقيقة مسموحة هذا الشهر.', mo_d_l2: 'لا يزال لديك 22 دقيقة مجانية قبل تطبيق أي خصم.', mo_d_l3: 'يُحتسب التأخير والانصراف المبكر من رصيدك الشهري.',
      mo_p_l0: 'انتهى نوفمبر بتجاوز بسيط', mo_p_l1: 'استخدمت 72 من 60 دقيقة مسموحة — بتجاوز 12 دقيقة.', mo_p_l2: 'تم خصم 12 دقيقة زائدة من راتبك.', mo_p_l3: 'الالتزام بالمواعيد يحافظ على سجلك نظيفًا.',
      mo_current: 'الحالية', mo_location_count: '%1$s مواقع', mo_refreshing: 'جارٍ تحديث الإعدادات…',
    },
  });

  Object.defineProperty(window, 'PROFILE', {
    get: () => ({
      name: t('mo_profile_name'), email: S.session.email || 'ahmed.hassan@inspirehub.net', jobTitle: t('mo_job'), department: t('mo_dept'), company: t('mo_company'), birthday: '1992-04-14',
      locations: [{ name: t('mo_loc1'), address: t('mo_loc1a'), allowed: 150 }, { name: t('mo_loc2'), address: t('mo_loc2a'), allowed: 200 }],
    }),
  });

  /* ---------------- Profile ---------------- */
  Screens.Profile = {
    group: 'Account', label: 'My Profile', bnav: 'profile',
    render: () => {
      const P = PROFILE;
      const row = (icon, lbl, val) => `<div class="li"><span class="tile sm">${ic(icon, 18)}</span><span class="lbl"><small style="margin:0 0 2px">${lbl}</small>${val}</span></div>`;
      return `${C.appbar({ title: t('my_profile') })}<div class="scroll pad pb-nav">
        <div class="hero t-c" style="padding:26px 20px 22px">
          <div class="avatar" style="width:84px;height:84px;font-size:28px;margin:0 auto;background:#fff;color:#3B5039;box-shadow:0 0 0 5px rgba(255,255,255,.22),0 0 0 11px rgba(255,255,255,.08),0 10px 24px rgba(0,0,0,.18)">${userInitials()}</div>
          <div class="h2 mt12" style="color:#fff">${esc(P.name)}</div><div class="t-sub mt4">${esc(P.jobTitle)}</div>
          <div class="row gap8 mt16" style="justify-content:center"><span class="pchip">${ic('building', 14)}${esc(P.department)}</span><span class="pchip">${ic('pin', 14)}${t('mo_location_count', P.locations.length)}</span></div>
        </div>
        <div class="eyebrow">${t('personal_information')}</div>
        <div class="group">${row('mail', t('email_address'), esc(P.email))}${row('sparkles', t('birthday'), fmtDate(P.birthday))}</div>
        <div class="eyebrow">${t('work_information')}</div>
        <div class="group">${row('building', t('department'), esc(P.department))}${row('briefcase', t('company'), esc(P.company))}</div>
        <div class="eyebrow">${t('work_locations')}</div>
        ${S.sim.empty ? C.empty({ icon: 'building', badge: 'pin', compact: true, ghosts: ['row:pin', 'row:pin'], title: t('no_work_locations'), sub: t('es_loc_msg') }) : `<div class="group">${P.locations.map(l => `<div class="li"><span class="tile sm">${ic('pin', 18)}</span><span class="lbl">${esc(l.name)}<small>${esc(l.address)}</small></span><span class="badge neu num">${N(l.allowed)} m</span></div>`).join('')}</div>`}
      </div>`;
    },
  };

  /* ---------------- Notifications ---------------- */
  const T0 = new Date(2026, 11, 1, 9, 41).getTime(), HR = 3600000;
  defineData('notifications', () => ({
    lastOpen: T0 - 3 * HR, permAsked: false,
    items: [
      { id: 1, k: 'appr', ts: T0 - 0.6 * HR },
      { id: 2, k: 'exp', ts: T0 - 2.2 * HR },
      { id: 3, k: 'rem', ts: T0 - 15.5 * HR },
      { id: 4, k: 'ref', ts: T0 - 26 * HR },
      { id: 5, k: 'appr2', ts: T0 - 5 * 24 * HR },
    ],
  }));
  function nText(n) {
    return {
      appr: [t('mo_n_appr'), t('mo_n_appr_b'), true], appr2: [t('mo_n_appr'), t('mo_n_push_b'), true], push: [t('mo_n_push'), t('mo_n_push_b'), true],
      exp: [t('mo_n_exp'), t('mo_n_exp_b'), true], rem: [t('mo_n_rem'), t('you_left_work_location_without_check_out'), false], ref: [t('mo_n_ref'), t('mo_n_ref_b'), false],
    }[n.k];
  }
  function dayLabel(ts) { const d = new Date(ts), td = new Date(T0); const a = iso(d), b = iso(td), y = iso(new Date(T0 - 24 * HR)); return a === b ? t('Today') : a === y ? t('Yesterday') : fmtDate(d, 'short'); }
  /* "No notifications yet" — illustrated empty state (visual only; same meaning and actions as before) */
  addStrings({
    en: { mo_ne_msg: 'You’re all caught up. When HR sends you an update, it will show up here.', mo_ne_note: 'You’ll also get a phone notification when one arrives.' },
    ar: { mo_ne_msg: 'لا جديد حاليًا. عندما ترسل لك الموارد البشرية أي تحديث سيظهر هنا.', mo_ne_note: 'ستصلك أيضًا إشعارات على هاتفك عند وصول أي تحديث.' },
  });
  const ghost = (cls) => `<span class="ne-ghost ${cls}"><i></i><span><b></b><b></b></span></span>`;
  function notifEmpty() {
    return `<div class="ne">
      <div class="ne-card">
        <div class="ne-art" aria-hidden="true">
          <span class="ne-ring r1"></span><span class="ne-ring r2"></span>
          ${ghost('g1')}${ghost('g2')}
          <span class="ne-bell">${ic('bell', 42, '', 1.7)}<em>${ic('check', 12, '', 3.2)}</em></span>
          <span class="ne-spark s1"></span><span class="ne-spark s2"></span><span class="ne-spark s3"></span>
        </div>
        <div class="ne-t">${t('no_notifications_yet')}</div>
        <p class="ne-m">${t('mo_ne_msg')}</p>
      </div>
      <div class="ne-note">${ic('bellring', 17)}<span>${t('mo_ne_note')}</span></div>
    </div>`;
  }
  Screens.Notifications = {
    group: 'Main', label: 'Notifications', bnav: 'notif',
    render: (p) => {
      const n = D('notifications'), items = S.sim.empty ? [] : [...n.items].sort((a, b) => b.ts - a.ts);
      const lastOpen = p.lastOpen != null ? p.lastOpen : (p.lastOpen = n.lastOpen);
      let body = '';
      if (p.loading) body = `<div class="col gap12">${[1, 2, 3].map(() => '<div class="skel" style="height:86px;border-radius:18px"></div>').join('')}</div>`;
      else if (!items.length) body = notifEmpty();
      else {
        let cur = '';
        items.forEach(it => {
          const lab = dayLabel(it.ts);
          if (lab !== cur) { body += `<div class="eyebrow">${lab}</div>`; cur = lab; }
          const [ti, bo, ok] = nText(it), isNew = it.ts > lastOpen;
          const hm = new Date(it.ts); const hhmm = N(`${String(hm.getHours()).padStart(2, '0')}:${String(hm.getMinutes()).padStart(2, '0')}`);
          body += `<div class="ncard ${isNew ? 'new' : ''}"><span class="tile ${ok ? 'ok' : 'err'}">${ic(ok ? 'checkc' : 'xc', 22)}</span><div class="f1"><div class="row sb gap8"><b style="font-size:14.5px">${ti}</b><span class="t-xs num">${hhmm}</span></div><div class="t-sm mt4" style="line-height:18px">${bo}</div></div>${isNew ? `<span class="ndot" title="${t('unread')}"></span>` : ''}</div>`;
        });
        body += `<div class="t-xs t-c mt16">${t('mark_seen_hint')}</div>`;
      }
      return `${C.appbar({ title: t('notification'), onBack: 'mo_notifBack' })}<div class="scroll pad pb-nav">${body}</div>`;
    },
    mount(el, p) {
      const n = D('notifications');
      if (p.init) return; p.init = true;
      if (!n.items.length) return;
      p.loading = true; setTimeout(() => { p.loading = false; if (curRoute() === 'Notifications') refresh(); }, 700);
      refresh();
      if (!n.permAsked) setTimeout(() => { n.permAsked = true; save(); UI.dialog({ icon: 'bellring', title: t('enable_notifications'), msg: t('please_enable_notification_permission_to_receive_notifications'), ok: t('enable_now'), cancel: t('cancel'), onOk: () => UI.snack(t('enable_notifications') + ' ✓') }); }, 900);
    },
    onBack() { A.mo_notifBack(); return true; },
  };
  A.mo_notifBack = () => { const n = D('notifications'); n.lastOpen = Math.max(...n.items.map(i => i.ts), n.lastOpen); save(); go('Home', {}, { clear: true, anim: 'back' }); };
  window.simulatePush = function () {
    const n = D('notifications'); const id = Date.now();
    n.items.push({ id, k: 'push', ts: T0 + (n.items.length + 1) * 60000 }); save();
    UI.snack(`${ic('bell', 16)} ${t('mo_n_push')}`, { action: t('open'), onAction: () => go('Notifications') });
    if (curRoute() === 'Notifications') refresh();
  };

  /* ---------------- Deduction ---------------- */
  function hiNums(s, color) { return esc(s).replace(/(\d+)/g, `<b style="color:${color};font-size:17px">$1</b>`).replace(/[0-9]/g, d => N(d)); }
  Screens.Deduction = {
    group: 'Main', label: 'Deduction', bnav: '',
    render: (p) => {
      let body;
      if (p.loading !== false) body = `<div class="col gap12">${[180, 140, 160].map(h => `<div class="skel" style="height:${h}px;border-radius:22px"></div>`).join('')}</div>`;
      else if (S.sim.empty) body = C.empty({ icon: 'wallet', badge: 'check', ghosts: ['bar', 'row:coins'], title: t('no_deduction_found'), sub: t('es_ded_msg') });
      else {
        /* design-system pass: semantic tokens (adapt to dark mode), one merged note, neutral stat tiles with coloured numbers, number-led previous month */
        const c = 'var(--ok)', c2 = 'var(--warn)', used = 38, allowed = 60, pUsed = 72, pAllowed = 60;
        const tile = (icon, lbl, val, tone) => `<div class="ds-st ${tone}"><span class="ds-st-i">${ic(icon, 16)}</span><b class="num">${N(val)}</b><small>${lbl}</small></div>`;
        body = `
        <div class="ds-ill" style="padding:18px">
          <div class="row gap16">
            ${C.ring(used / allowed, 124, 12, c, 'var(--sunken)', `<div class="num"><b style="font-size:30px;color:${c}">${N(used)}</b><b style="font-size:18px"> / ${N(allowed)}</b></div><div class="t-xs">${t('minutes')}</div>`)}
            <div class="f1"><div class="row gap6 b" style="color:${c};font-size:15px;line-height:20px;align-items:flex-start">${ic('checkc', 18, '', 2.2)}<span>${t('mo_d_l0')}</span></div><div class="t-sm mt8" style="line-height:20px">${hiNums(t('mo_d_l1'), c)}</div></div>
          </div>
          <div class="ds-note mt16">${ic('info', 18)}<span><b>${t('mo_d_l2').replace(/[0-9]/g, d => N(d))}</b><br>${t('mo_d_l3')}</span></div>
        </div>
        <div class="sec-h"><span class="ds-sec">${t('this_month_summary')}</span><span class="t-xs">${fmtDate('2026-12-01', 'my')}</span></div>
        <div class="ds-stats ded-stats">${tile('clock', t('allowed'), 60, '')}${tile('timer', t('used'), 38, 'warn')}${tile('refresh', t('remaining'), 22, 'ok')}${tile('alert', t('excess'), 0, '')}</div>
        <div class="card mt20" style="padding:18px">
          <div class="row gap12"><span class="tile" style="background:var(--warn-bg);color:${c2}">${ic('calendar', 20)}</span><div class="f1"><div class="h3" style="font-size:16px">${t('previous_month_overview')}</div><div class="t-xs">${t('performance_summary')} · ${fmtDate('2026-11-01', 'my')}</div></div></div>
          <div class="ded-prev mt16"><div class="num"><b style="color:${c2}">${N(pUsed)}</b><span> / ${N(pAllowed)} ${t('minutes')}</span></div><span class="badge warn num">+${N(pUsed - pAllowed)}</span></div>
          <div class="bar mt8 ded-bar"><i style="width:100%;background:${c2}"></i><em style="inset-inline-start:${Math.round(pAllowed / pUsed * 100)}%"></em></div>
          <div class="b mt16">${t('mo_p_l0')}</div><div class="t-sm mt4" style="line-height:20px">${hiNums(t('mo_p_l1'), c2)}</div>
          <div class="ds-note mt12" style="--pri-line:color-mix(in srgb, var(--warn) 30%, transparent);background:color-mix(in srgb, var(--warn) 6%, var(--surface))">${ic('alertc', 18, 't-warn')}<span>${t('mo_p_l2').replace(/[0-9]/g, d => N(d))}<br>${t('mo_p_l3')}</span></div>
        </div>`;
      }
      return `${C.appbar({ title: t('deduction') })}<div class="scroll pad pb-nav">${body}</div>`;
    },
    mount(el, p) { if (p.loading === undefined) { p.loading = true; setTimeout(() => { p.loading = false; if (curRoute() === 'Deduction') refresh(); }, 650); } },
  };

  /* ---------------- Settings ---------------- */
  defineData('settings', () => ({ inRem: false, outRem: false, hideNotif: true, langOpen: false }));
  const methodLabel = () => ({ pin: t('use_pin_code'), fp: t('use_fingerprint') }[S.session.protection] || t('method_none'));
  Screens.Settings = {
    group: 'Account', label: 'Settings', bnav: '',
    render: () => {
      const st = D('settings'), anyRem = st.inRem || st.outRem;
      const flag = { ar: C.flag('ar'), sa: C.flag('sa'), en: C.flag('en') }, lname = { ar: t('language_option_arabic'), sa: t('language_option_saudi'), en: t('language_option_english') };
      const langs = ['ar', 'sa', 'en'].map(l => `<button class="li lang-opt" data-a="mo_setLang" data-p="${l}">${flag[l]}<span class="lbl">${lname[l]}</span>${S.lang === l ? `<span class="t-pri">${ic('checkc', 20, '', 2)}</span>` : `<span class="radio"></span>`}</button>`).join('');
      const prot = S.session.protection;
      return `${C.appbar({ title: t('settings_screen'), onBack: 'mo_settingsBack' })}<div class="scroll pad pb-nav">
        <div class="eyebrow">${t('general_settings')}</div>
        <div class="group">
          <button class="li" data-a="mo_changeCompany"><span class="tile sm">${ic('building', 18)}</span><span class="lbl">${t('change_company')}<small>${t('mo_company')}</small></span>${ic('chevR', 18, 'chev')}</button>
          <button class="li" data-a="mo_langToggle"><span class="tile sm">${ic('globe', 18)}</span><span class="lbl">${t('language')}<small>${flag[S.lang]} ${lname[S.lang]}</small></span>${ic(st.langOpen ? 'chevU' : 'chevD', 20, 'chev')}</button>
          ${st.langOpen ? `<div class="lang-list">${langs}</div>` : ''}
          <div class="li"><span class="tile sm">${ic('moon', 18)}</span><span class="lbl">${t('dark_mode')}</span>${C.sw(S.theme === 'dark', 'mo_dark')}</div>
        </div>
        <div class="eyebrow">${t('security')}</div>
        <div class="group">
          <button class="li" data-a="mo_changeProt"><span class="tile sm">${ic('lock', 18)}</span><span class="lbl">${t('change_protection_method')}<small class="row gap6" style="margin-top:6px">${t('current_method')} <span class="badge ${prot === 'pin' || prot === 'fp' ? 'pri' : 'neu'}">${ic(prot === 'fp' ? 'fp' : prot === 'pin' ? 'pinlock' : 'shieldoff', 12, '', 2)}${methodLabel()}</span></small></span>${ic('chevR', 18, 'chev')}</button>
        </div>
        <div class="eyebrow">${t('reminders')}</div>
        <div class="group">
          <div class="li click" data-a="mo_rem" data-p="in"><span class="tile sm">${ic('login', 18, 'flip')}</span><span class="lbl">${t('check_in_reminder')}<small>${t('you_are_inside_work_location_without_check_in')}</small></span>${C.sw(st.inRem, 'mo_rem', 'in')}</div>
          <div class="li click" data-a="mo_rem" data-p="out"><span class="tile sm">${ic('logout', 18, 'flip')}</span><span class="lbl">${t('check_out_reminder')}<small>${t('you_left_work_location_without_check_out')}</small></span>${C.sw(st.outRem, 'mo_rem', 'out')}</div>
          ${anyRem && S.sim.battery === 'restricted' ? `<button class="li" data-a="mo_battAllow" style="background:var(--err-bg)"><span class="tile sm err">${ic('alert', 18)}</span><span class="lbl t-err">${t('battery_optimization_warning_title')}<small>${t('battery_optimization_warning_message')}</small></span><b class="t-pri" style="font-size:13px">${t('battery_optimization_allow')}</b></button>` : ''}
          ${anyRem ? `<div class="li click" data-a="mo_hideNotif"><span class="tile sm">${ic('belloff', 18)}</span><span class="lbl">${t('hide_auto_notification')}<small>${t('attendance_reminders_active')}</small></span>${C.sw(st.hideNotif, 'mo_hideNotif')}</div>` : ''}
        </div>
        <div class="eyebrow">${t('account_settings')}</div>
        <div class="group">
          <button class="li" data-a="mo_refresh"><span class="tile sm">${ic('refresh', 18)}</span><span class="lbl">${t('refresh_configurations')}</span>${ic('chevR', 18, 'chev')}</button>
          <button class="li" data-a="askLogout"><span class="tile sm err">${ic('logout', 18, 'flip')}</span><span class="lbl t-err">${t('logout')}</span></button>
        </div>
        <div class="t-xs t-c mt20">${t('version')} ${N('3.8.0 (48)')}</div>
      </div>`;
    },
    onBack() { A.mo_settingsBack(); return true; },
  };
  /* Settings back returns to Home, like the app */
  A.mo_settingsBack = () => go('Home', {}, { clear: true, anim: 'back' });

  A.mo_langToggle = () => { const st = D('settings'); st.langOpen = !st.langOpen; save(); refresh(); };
  A.mo_setLang = (el, l) => { D('settings').langOpen = false; setLang(l); UI.snack(t('language_applied')); };
  A.mo_dark = () => { setTheme(S.theme === 'dark' ? 'light' : 'dark'); UI.snack(S.theme === 'dark' ? t('theme_dark') : t('theme_light')); };
  A.mo_changeCompany = () => UI.dialog({ icon: 'building', title: t('change_company'), msg: t('are_you_sure_you_want_to_change_your_company'), ok: t('ok'), cancel: t('cancel'), onOk: () => { S.session.company = false; S.session.token = false; save(); go('ScanQr', {}, { clear: true }); } });
  A.mo_changeProt = () => UI.dialog({
    icon: 'shield', title: t('change_protection_method'), msg: t('are_you_sure_you_want_to_change_protection_method'), ok: t('ok'), cancel: t('cancel'),
    onOk: () => { const m = S.session.protection; if (m === 'fp') go('Fingerprint', { mode: 'change' }); else if (m === 'pin') go('PinEnter', { change: true }); else go('Protection', { back: 1 }); },
  });
  A.mo_refresh = async () => { await UI.loading(1200, t('mo_refreshing')); UI.snack(t('refreshed')); };
  A.mo_hideNotif = (el, p, ev) => { ev && ev.stopPropagation(); const st = D('settings'); st.hideNotif = !st.hideNotif; save(); refresh(); };
  A.mo_battAllow = () => { S.sim.battery = 'ok'; save(); refresh(); UI.snack(t('battery_optimization_allow') + ' ✓'); };
  A.mo_rem = (el, which, ev) => {
    ev && ev.stopPropagation();
    const st = D('settings'), key = which === 'in' ? 'inRem' : 'outRem';
    if (st[key]) { st[key] = false; save(); refresh(); UI.snack(t('reminders_off')); return; }
    const enable = () => { st[key] = true; save(); refresh(); UI.snack(t('reminders_on')); };
    const battery = () => {
      if (S.sim.battery !== 'restricted') return enable();
      UI.dialog({ icon: 'battery', tone: 'warn', title: t('battery_optimization_title'), ok: t('open_settings'), cancel: t('cancel'),
        html: `<div class="d-m" style="text-align:start">${esc(t('battery_optimization_message')).replace(/\n/g, '<br>')}</div><div class="note mt12">${ic('info', 16, 't-pri')}<span>${t('battery_optimization_note')}</span></div>`,
        onOk: () => { S.sim.battery = 'ok'; enable(); }, onCancel: enable });
    };
    const bg = () => {
      if (D('home').bgGranted) return battery();
      UI.dialog({ icon: 'pin', title: t('background_location_permission'), ok: t('open_settings'), cancel: t('cancel'),
        html: `<div class="d-m" style="text-align:start">${esc(t('background_location_message')).replace(/\n/g, '<br>')}</div><div class="perm-shot">${ic('smartphone', 18)}<div class="f1"><b>${t('ho_perm_loc')}</b><div class="row gap8 mt8"><span class="radio on"></span>${t('ho_perm_all')}</div><div class="row gap8 mt8 t-sm"><span class="radio"></span>${t('ho_perm_using')}</div></div></div>`,
        onOk: () => { D('home').bgGranted = true; save(); setTimeout(battery, 350); } });
    };
    UI.dialog({
      icon: which === 'in' ? 'login' : 'logout', title: which === 'in' ? t('check_in_reminder') : t('check_out_reminder'), ok: t('ok'), cancel: t('cancel'),
      html: `<div class="d-m" style="text-align:start">${esc(t('attendance_reminder_intro')).replace(/\n/g, '<br>')}<br><br><b class="t-pri">${which === 'in' ? t('check_in_reminder_title') : t('check_out_reminder_title')}</b> ${which === 'in' ? t('check_in_reminder_description') : t('check_out_reminder_description')}</div><div class="note mt12">${ic('shieldchk', 16, 't-pri')}<span>${t('attendance_reminder_no_api')}</span></div>`,
      onOk: () => setTimeout(bg, 300),
    });
  };

  injectCSS(`
  .ne { min-height: 100%; display: flex; flex-direction: column; justify-content: center; gap: 14px; padding: 8px 0 12px; }
  .ne-card { position: relative; overflow: hidden; border-radius: 28px; padding: 30px 22px 28px; text-align: center; border: 1px solid var(--line); background: radial-gradient(120% 70% at 50% 0%, color-mix(in srgb, var(--pri) 13%, var(--surface)) 0%, var(--surface) 62%); box-shadow: var(--shadow-1); }
  .ne-card::before, .ne-card::after { content: ""; position: absolute; border-radius: 50%; pointer-events: none; }
  .ne-card::before { width: 180px; height: 180px; inset-inline-start: -70px; bottom: -80px; background: color-mix(in srgb, var(--pri) 7%, transparent); }
  .ne-card::after { width: 120px; height: 120px; inset-inline-end: -40px; top: -40px; border: 1px solid var(--pri-line); }
  .ne-art { position: relative; width: 230px; height: 200px; margin: 0 auto 10px; }
  .ne-ring { position: absolute; left: 50%; top: 50%; border-radius: 50%; transform: translate(-50%, -50%); border: 1.5px solid var(--pri-line); }
  .ne-ring.r1 { width: 176px; height: 176px; background: color-mix(in srgb, var(--pri) 5%, transparent); }
  .ne-ring.r2 { width: 128px; height: 128px; border-style: dashed; }
  .ne-ghost { position: absolute; display: flex; align-items: center; gap: 8px; width: 118px; padding: 9px 10px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); box-shadow: var(--shadow-1); }
  .ne-ghost i { width: 22px; height: 22px; border-radius: 8px; background: var(--pri-soft); flex: none; }
  .ne-ghost > span { flex: 1; display: grid; gap: 5px; }
  .ne-ghost b { display: block; height: 6px; border-radius: 3px; background: var(--sunken); }
  .ne-ghost b:last-child { width: 60%; }
  .ne-ghost.g1 { inset-inline-start: -6px; top: 18px; transform: rotate(-7deg); opacity: .9; }
  .ne-ghost.g2 { inset-inline-end: -6px; bottom: 16px; transform: rotate(6deg); opacity: .75; }
  .ne-bell { position: absolute; left: 50%; top: 50%; width: 88px; height: 88px; margin: -44px 0 0 -44px; border-radius: 28px; background: var(--pri); color: var(--on-pri); display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-pri); transform: rotate(-8deg); }
  .ne-bell em { position: absolute; right: -6px; top: -6px; width: 26px; height: 26px; border-radius: 50%; background: var(--surface); color: var(--pri); border: 2px solid var(--pri); display: flex; align-items: center; justify-content: center; transform: rotate(8deg); }
  .ne-spark { position: absolute; border-radius: 50%; background: var(--pri); opacity: .35; }
  .ne-spark.s1 { width: 8px; height: 8px; left: 30px; bottom: 34px; } .ne-spark.s2 { width: 6px; height: 6px; right: 34px; top: 30px; } .ne-spark.s3 { width: 5px; height: 5px; right: 58px; bottom: 8px; opacity: .25; }
  @media (prefers-reduced-motion: no-preference) { .ne-bell { animation: neSway 3.2s ease-in-out infinite; } }
  @keyframes neSway { 0%, 100% { transform: rotate(-8deg); } 50% { transform: rotate(-2deg); } }
  .ne-t { position: relative; font-size: 22px; line-height: 28px; font-weight: 800; letter-spacing: -.3px; }
  .ne-m { position: relative; margin: 8px auto 0; max-width: 270px; font-size: 14.5px; line-height: 21px; color: var(--tx-2); }
  .ne-note { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: 16px; background: var(--muted-bg); border: 1px solid var(--line-2); font-size: 13px; line-height: 18px; color: var(--tx-2); }
  .ne-note .ic { color: var(--pri); }
  .pchip { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px; border-radius: 15px; background: rgba(255,255,255,.15); border: 1px solid rgba(255,255,255,.22); font-size: 12px; font-weight: 600; color: #fff; }
  .ncard { display: flex; gap: 12px; padding: 14px; border-radius: 18px; background: var(--surface); border: 1px solid var(--line); margin-bottom: 10px; position: relative; align-items: flex-start; }
  .ncard.new { background: var(--pri-soft); border-color: var(--pri-line); }
  .ndot { position: absolute; top: 14px; inset-inline-end: -4px; width: 10px; height: 10px; border-radius: 50%; background: var(--pri); box-shadow: 0 0 0 3px var(--bg); }
  /* design-system pass: unread = surface card with tertiary accent (keeps ok/err tile contrast), dot sits inside the card */
  .ncard.new { background: color-mix(in srgb, var(--pri) 5%, var(--surface)); border-color: var(--pri-line); box-shadow: inset 3px 0 0 var(--pri); }
  [dir="rtl"] .ncard.new { box-shadow: inset -3px 0 0 var(--pri); }
  .ncard.new .row.sb { padding-inline-end: 14px; }
  .ndot { top: 19px; inset-inline-end: 12px; width: 8px; height: 8px; box-shadow: none; }
  .dtile { border-radius: 16px; padding: 12px 6px; display: flex; flex-direction: column; align-items: center; gap: 4px; background: color-mix(in srgb, var(--c) 12%, transparent); color: var(--c); }
  .dtile small { font-size: 11px; color: var(--tx-2); font-weight: 600; }
  .dtile b { font-size: 21px; }
  .dnote { display: flex; gap: 10px; padding: 11px 12px; border-radius: 13px; background: color-mix(in srgb, var(--c) 9%, transparent); font-size: 12.5px; line-height: 18px; color: var(--tx-2); }
  .dnote .ic { color: var(--c); margin-top: 1px; }
  .dbox { padding: 14px; border-radius: 14px; background: color-mix(in srgb, var(--c) 8%, transparent); font-size: 14px; }
  .lang-list { background: var(--muted-bg); padding: 4px 8px; border-bottom: 1px solid var(--line-2); }
  .lang-opt { border-radius: 12px; border-bottom: 0 !important; min-height: 50px; padding: 8px 12px 8px 20px; }
  .flag { font-size: 22px; }
  `);
})();
