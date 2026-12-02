/* Start-up, onboarding, protection & "What's new" wizards */
(function () {
  /* ---------- start-up routing (mirrors NavGraph nextDestination) ---------- */
  window.startDestination = function () {
    const s = S.session;
    if (!s.company) return ['ScanQr', {}];
    if (!s.token) return ['SignIn', {}];
    if (s.protection === 'fp') return ['Fingerprint', { mode: 'unlock' }];
    if (s.protection === 'pin') return ['PinEnter', {}];
    if (s.protection === 'skip') return ['__home', {}];
    return ['Protection', { back: 0 }];
  };
  /* Home gate: shows unseen wizards first (Profile → Deduction → Saudi → Sound), like CheckInOutScreen route */
  window.goHome = function (o = {}) {
    const w = S.wizards;
    const next = !w.profile ? 'WizardProfile' : !w.deduction ? 'WizardDeduction' : !w.saudi ? 'WizardSaudi' : !w.sound ? 'WizardSound' : 'Home';
    go(next, {}, Object.assign({ clear: true, anim: 'fade' }, o));
  };
  window.showUpdateDialog = function () {
    UI.dialog({ icon: 'download', title: t('update_available'), msg: t('a_new_version_is_available_You_can_update_now_or_continue_using_the_app'), ok: t('update'), cancel: t('later'), onOk: () => UI.snack('Google Play › InspireHub HR') });
  };

  /* ---------- shared pieces ---------- */
  C.logo = (size = 84) => `<div class="logo-mark" style="width:${size}px;height:${size}px;border-radius:${size * .3}px"><svg width="${size * .55}" height="${size * .55}" viewBox="0 0 48 48" fill="none"><path d="M10 10v28M10 24h14M24 10v28" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M32 38V22a6 6 0 0 1 6-6" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="39" cy="10" r="3.5" fill="currentColor"/></svg></div>`;
  /* Onboarding progress: 1 Scan QR Code → 2 Sign In → 3 Protection */
  addStrings({
    en: { fs_scan: 'Scan QR', fs_signin: 'Sign In', fs_protect: 'Protection' },
    ar: { fs_scan: 'مسح QR', fs_signin: 'الدخول', fs_protect: 'الحماية' },
  });
  C.flowSteps = (n) => {
    const labels = [t('fs_scan'), t('fs_signin'), t('fs_protect')];
    return `<div class="fsteps" role="img" aria-label="${t('step_of', n, 3)}">${labels.map((l, i) => {
      const st = i + 1 < n ? 'done' : i + 1 === n ? 'on' : '';
      return `${i ? `<i class="fs-line ${i < n ? 'done' : ''}"></i>` : ''}<div class="fs ${st}"><span class="fs-dot">${st === 'done' ? ic('check', 13, '', 3) : N(i + 1)}</span><span class="fs-l">${l}</span></div>`;
    }).join('')}</div>`;
  };
  C.stepChip = (n, of) => `<div class="chip" style="height:30px"><span class="steps">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>${t('step_of', n, of)}</div>`;
  C.keypad = (a) => {
    const k = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'bk'];
    return `<div class="kp">${k.map(x => x === '' ? '<span></span>' : `<button class="kp-k ${x === 'bk' ? 'bk' : ''}" data-a="${a}" data-p="${x}">${x === 'bk' ? ic('bksp', 24, 'flip') : N(x)}</button>`).join('')}</div>`;
  };
  C.pinDots = (n, st = '') => `<div class="pdots ${st}">${[0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;

  /* ---------- Splash ---------- */
  Screens.Splash = {
    group: 'Start', label: 'Splash',
    render: () => `<div class="splash"><div class="sp-glow" aria-hidden="true"></div><div class="sp-emb"><i class="r1"></i><i class="r2"></i><i class="r3"></i>${C.logo(96)}</div><div class="h2 mt20">${t('app_name')}</div><div class="t-sub mt4">InspireHub</div><div class="splash-bar"><i></i></div></div>`,
    mount() {
      setTimeout(() => {
        if (curRoute() !== 'Splash') return;
        const [r, p] = startDestination();
        if (r === '__home') goHome(); else go(r, p, { clear: true, anim: 'fade' });
        if (S.sim.update) showUpdateDialog();
      }, 1700);
    },
  };

  /* ---------- Scan QR ---------- */
  addStrings({ en: { qr_s1: 'Get the QR code from HR', qr_s2: 'Scan it with your camera', qr_s3: 'Sign in to your account', qr_c1: 'Get the code from HR', qr_c2: 'Paste or type it here' }, ar: { qr_s1: 'احصل على رمز QR من الموارد البشرية', qr_s2: 'امسحه بالكاميرا', qr_s3: 'سجّل الدخول إلى حسابك', qr_c1: 'احصل على الرمز من الموارد البشرية', qr_c2: 'الصقه أو اكتبه هنا' } });
  Screens.ScanQr = {
    group: 'Start', label: 'Scan QR Code',
    render: (p) => {
      const mode = p.mode || 'scan';
      /* Material 3 primary TabRow: icon + label, sliding indicator under the selected tab */
      const tab = (m, icon, label) => `<button class="m3-tab ${mode === m ? 'on' : ''}" id="tab-${m}" role="tab" aria-selected="${mode === m}" aria-controls="lkpane" data-a="au_linkMode" data-p="${m}">${ic(icon, 20)}<span>${label}</span></button>`;
      const from = p.tabFrom || mode; // indicator starts at the previous tab, then slides (see mount)
      const tabs = `<div class="m3-tabs" role="tablist">${tab('scan', 'scan', t('lk_scan'))}${tab('code', 'key', t('lk_code'))}<i class="m3-ind ${from === 'code' ? 'right' : ''}"></i></div>`;
      /* visual redesign: same card language as Fingerprint / PIN / Protection. Same tabs, buttons and actions. */
      const scanPane = `<div class="qr-card lk-pane">
          <span class="fx-spark s1"></span><span class="fx-spark s2"></span><span class="fx-spark s3"></span>
          <div class="qr-stage" aria-hidden="true"><i class="r1"></i><i class="r2"></i>
            <div class="vf qr-vf"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i><span class="qr-core">${ic('qr', 64, '', 1.5)}</span><div class="vf-line"></div></div></div>
          <div class="qr-pill">${ic('camera', 15)}${t('point_camera')}</div>
          <div class="t-xs row gap6 mt8" style="justify-content:center;position:relative"><span class="dot" style="background:var(--pri)"></span>${t('camera_hint')}</div>
          <button class="btn p full mt16" style="position:relative" data-a="au_scan">${ic('scan', 20)}${t('lk_open_camera')}</button>
        </div>`;
      const codePane = `<div class="qr-card qr-code lk-pane">
          <span class="fx-spark s1"></span><span class="fx-spark s2"></span>
          <div class="row gap12" style="position:relative;text-align:start"><div class="pn-emb qr-emb" aria-hidden="true"><i class="r1"></i><i class="r2"></i><span class="core">${ic('key', 22, '', 2)}</span></div><div class="f1"><div class="b" style="font-size:16px;line-height:21px">${t('enter_your_company_information')}</div><div class="t-xs mt4" style="line-height:16px">${t('lk_code_hint')}</div></div></div>
          <div class="field-l">${t('lk_code_label')}</div>
          <div class="field">${ic('building', 20)}<input id="cinfo" autocomplete="off" spellcheck="false" placeholder="${t('company_info_ph')}" value="${esc(p.code || '')}"><button class="t-pri" data-a="au_paste" aria-label="paste">${ic('paste', 20)}</button></div>
          <div class="t-xs mt8" style="margin-inline-start:4px">${t('lk_code_example')}</div>
          <button class="btn p full mt16 ${(p.code || '').trim() ? '' : 'dis'}" id="cnext" data-a="au_company">${t('continue')}${ic('fwd', 18, 'flip')}</button>
        </div>`;
      return `<div class="glowbg"></div><div class="scroll pad pb" style="display:flex;flex-direction:column">
      <div class="row gap12" style="height:60px">${C.flowSteps(1)}<button class="iconbtn boxed" data-a="au_lang">${ic('globe', 20)}</button></div>
      <div class="mt8 t-c"><div class="pr-title" style="margin-top:0">${t('scan_title')}</div><div class="t-sub mt6">${t('scan_sub')}</div></div>
      <div class="mt12">${tabs}</div>
      <div class="mt16" id="lkpane" role="tabpanel" aria-labelledby="tab-${mode}">${mode === 'scan' ? scanPane : codePane}</div>
      <div class="fx-steps"><div class="fx-steps-h">${t('fx_how')}</div><div class="fx-row">${(mode === 'scan' ? [['users', 'qr_s1'], ['scan', 'qr_s2'], ['login', 'qr_s3']] : [['users', 'qr_c1'], ['paste', 'qr_c2'], ['login', 'qr_s3']]).map(([i, k], n) => `<div class="fx-st ${n === 0 ? 'cur' : ''}"><span class="n">${ic(i, 15, i === 'login' ? 'flip' : '', 2)}</span><span class="l">${t(k)}</span></div>`).join('')}</div></div>
      <div style="flex:1;min-height:12px"></div><div class="fx-note" style="margin-top:0">${ic('help', 18)}<span>${t('no_code_help')}</span></div>
      <div style="height:12px;flex:none"></div>
    </div>`;
    },
    mount(el, p) {
      const ind = el.querySelector('.m3-ind');
      if (p.tabFrom) { p.tabFrom = null; requestAnimationFrame(() => requestAnimationFrame(() => ind.classList.toggle('right', (p.mode || 'scan') === 'code'))); }
      const i = el.querySelector('#cinfo'); if (!i) return;
      i.oninput = () => { p.code = i.value; el.querySelector('#cnext').classList.toggle('dis', !i.value.trim()); };
      i.onkeydown = (e) => { if (e.key === 'Enter') A.au_company(); };
      if (p.focus) { p.focus = false; i.focus(); }
    },
    onBack() { UI.snack(t('proto_exit')); return true; },
  };
  A.au_lang = () => UI.select({ title: t('language'), value: S.lang, items: [{ value: 'ar', label: t('language_option_arabic'), icon: null, flag: 'ar' }, { value: 'sa', label: t('language_option_saudi'), icon: null, flag: 'sa' }, { value: 'en', label: t('language_option_english'), icon: null, flag: 'en' }] }).then(v => v && setLang(v));
  /* Paste: really reads the system clipboard (browser asks for permission the first time) */
  A.au_paste = async (el) => {
    const p = S.stack[S.stack.length - 1].p;
    if (!navigator.clipboard || !navigator.clipboard.readText) { UI.snack(t('lk_clip_unavailable')); return; }
    let txt;
    try { txt = await Promise.race([navigator.clipboard.readText(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000))]); }
    catch (e) { UI.snack(t('lk_clip_denied')); return; }
    txt = (txt || '').replace(/\s+/g, ' ').trim();
    if (!txt) { UI.snack(t('lk_clip_empty')); return; }
    p.mode = 'code'; p.code = txt; p.focus = true; refresh();
    UI.snack(t('lk_clip_pasted'));
  };
  /* switch between "Scan QR Code" and "Enter Code" tabs in place (no navigation) */
  A.au_linkMode = (el, m) => {
    const p = S.stack[S.stack.length - 1].p; if ((p.mode || 'scan') === m) return;
    p.tabFrom = p.mode || 'scan'; p.mode = m; p.focus = m === 'code'; refresh();
    const pane = curScreenEl().querySelector('.lk-pane'); if (pane) pane.classList.add('lk-in');
  };
  addStrings({
    en: {
      scan_title: 'Link your company', scan_sub: 'Scan the QR code from your HR team, or enter your company code, to link this device.',
      lk_scan: 'Scan QR Code', lk_scan_h: 'Use your camera', lk_code: 'Enter Code', lk_code_h: 'Type or paste it',
      lk_open_camera: 'Open camera', lk_code_hint: 'Your HR team shares this code with the QR code.', lk_code_label: 'Company code',
      lk_code_example: 'Example: IHR-7F3K-92QX-RIYADH',
      lk_clip_empty: 'Your clipboard is empty. Copy the company code first, then tap paste.',
      lk_clip_denied: 'Clipboard access was blocked. Allow it in the browser, or type the code.',
      lk_clip_unavailable: 'Pasting isn’t available here. Please type the code.', lk_clip_pasted: 'Code pasted from clipboard',
    },
    ar: {
      scan_title: 'اربط جهازك بشركتك', scan_sub: 'امسح رمز QR من فريق الموارد البشرية، أو أدخل رمز شركتك، لربط هذا الجهاز.',
      lk_scan: 'مسح رمز QR', lk_scan_h: 'باستخدام الكاميرا', lk_code: 'إدخال الرمز', lk_code_h: 'اكتبه أو الصقه',
      lk_open_camera: 'فتح الكاميرا', lk_code_hint: 'يشارك فريق الموارد البشرية هذا الرمز مع رمز QR.', lk_code_label: 'رمز الشركة',
      lk_code_example: 'مثال: IHR-7F3K-92QX-RIYADH',
      lk_clip_empty: 'الحافظة فارغة. انسخ رمز الشركة أولًا ثم اضغط لصق.',
      lk_clip_denied: 'تم حظر الوصول إلى الحافظة. اسمح به في المتصفح أو اكتب الرمز.',
      lk_clip_unavailable: 'اللصق غير متاح هنا. يرجى كتابة الرمز.', lk_clip_pasted: 'تم لصق الرمز من الحافظة',
    },
    sa: { scan_title: 'اربط جوالك بشركتك', scan_sub: 'امسح رمز QR من الموارد البشرية، أو اكتب رمز شركتك، عشان تربط جوالك.', lk_code_h: 'اكتبه أو الصقه' },
  });
  A.au_company = async () => {
    const p = S.stack[S.stack.length - 1].p, v = (p.code || '').trim();
    if (!v) { UI.dialog({ icon: 'alertc', tone: 'err', title: t('invalid_request'), msg: t('please_enter_your_company_information'), ok: t('ok') }); return; }
    if (/^bad|invalid|^x/i.test(v)) { UI.dialog({ icon: 'alertc', tone: 'err', title: t('invalid_request'), msg: 'Error: Invalid company code\n\nType: IllegalArgumentException\n\nCause: Bad padding', ok: t('ok') }); return; }
    await UI.loading(700); S.session.company = true; save(); go('SignIn');
  };
  A.au_scan = function () {
    const h = UI.sheet(`<div class="cam"><div class="cam-top"><button class="iconbtn glass" data-a="closeTop">${ic('x', 20)}</button><span class="chip" style="background:rgba(0,0,0,.4);color:#fff;border-color:transparent">${t('camera_sim')}</span><span style="width:42px"></span></div>
      <div class="cam-vf"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i><div class="vf-line"></div>${ic('qr', 120, '', 1.2)}</div>
      <div class="cam-hint" id="camhint">${t('scan_a_qr_code')} · ${t('point_camera')}</div>
      <div class="pad" style="padding-bottom:30px"><button class="btn w full" id="camok">${ic('check', 20)}${t('scan_success')}</button></div></div>`, { full: true, cls: 'cam-sheet' });
    const finish = async () => { if (h.closed) return; h.el.querySelector('#camhint').textContent = t('scan_success'); await wait(500); h.close(true); S.session.company = true; save(); UI.snack(t('scan_success')); go('SignIn'); };
    h.el.querySelector('#camok').onclick = finish;
    setTimeout(finish, 2600);
  };

  /* ---------- Sign in ---------- */
  Screens.SignIn = {
    group: 'Start', label: 'Sign In',
    render: (p) => {
      p.email = p.email == null ? '' : p.email; p.pw = p.pw || '';
      const valid = p.email.trim() && p.pw.trim();
      return `<div class="glowbg"></div><div class="scroll pad pb" style="display:flex;flex-direction:column">
      <div class="row gap12" style="height:60px"><button class="iconbtn boxed" data-a="au_toScan">${ic('back', 20, 'flip')}</button>${C.flowSteps(2)}</div>
      <div class="mt8 t-c"><div class="pr-title" style="margin-top:0">${t('welcome_back')}</div><div class="t-sub mt6">${t('sign_in_sub')}</div></div>
      <div class="qr-card qr-code si-card mt16">
        <span class="fx-spark s1"></span><span class="fx-spark s2"></span>
        <div class="row gap12" style="position:relative;text-align:start"><div class="pn-emb qr-emb" aria-hidden="true"><i class="r1"></i><i class="r2"></i><span class="core">${ic('user', 22, '', 2)}</span></div>
          <div class="f1"><span class="badge pri" style="height:26px;border-radius:13px;padding:0 10px">${ic('checkc', 14, '', 2.2)}${t('workspace_connected')}</span></div></div>
        <div class="field-l">${t('email')}</div>
        <div class="field ${p.err === 'cred' ? 'err' : ''}">${ic('mail', 20)}<input id="em" type="email" placeholder="${t('email_ph')}" value="${esc(p.email)}"></div>
        <div class="field-l">${t('password')}</div>
        <div class="field ${p.err === 'cred' ? 'err' : ''}">${ic('lock', 20)}<input id="pw" type="${p.show ? 'text' : 'password'}" placeholder="${t('password_ph')}" value="${esc(p.pw)}"><button data-a="au_eye" class="t-sm">${ic(p.show ? 'eyeoff' : 'eye', 20)}</button></div>
        ${p.err ? `<div class="help-err">${ic('alertc', 15)}${p.err === 'cred' ? t('email_or_password_is_incorrect') : t('device_limit_reached')}</div>` : ''}
      </div>
      <div class="fx-note">${ic('info', 18)}<span>${t('credentials_note')}</span></div>
      <div style="flex:1;min-height:24px"></div>
      <button class="btn p full ${valid ? '' : 'dis'}" id="sib" data-a="au_signin">${t('sign_in')}${ic('fwd', 18, 'flip')}</button>
      <div class="t-sm t-c mt16">${t('wrong_workspace')} <button class="t-pri b" data-a="au_toScan">${t('scan_qr_code_again')}</button></div>
      <div class="t-xs t-c mt12">Demo · any email/password works · use password “wrong”, email “limit@…” or “nocompany@…” for errors</div>
    </div>`;
    },
    mount(el, p) {
      const e = el.querySelector('#em'), w = el.querySelector('#pw'), b = el.querySelector('#sib');
      const up = () => { p.email = e.value; p.pw = w.value; b.classList.toggle('dis', !(p.email.trim() && p.pw.trim())); };
      e.oninput = up; w.oninput = up;
      w.onkeydown = (ev) => { if (ev.key === 'Enter') A.au_signin(); };
    },
    onBack() { if (!S.session.token) { go('ScanQr', {}, { clear: true, anim: 'back' }); return true; } UI.snack(t('proto_exit')); return true; },
  };
  A.au_toScan = () => { S.session.company = false; save(); go('ScanQr', {}, { clear: true, anim: 'back' }); };
  A.au_eye = () => { const p = S.stack[S.stack.length - 1].p; p.show = !p.show; refresh(); };
  A.au_signin = async () => {
    const p = S.stack[S.stack.length - 1].p;
    if (!(p.email || '').trim() || !(p.pw || '').trim()) return;
    await UI.loading(1100);
    if (/nocompany/i.test(p.email)) { UI.dialog({ icon: 'alert', tone: 'warn', title: t('attention'), msg: t('company_id_or_api_key_is_incorrect'), ok: t('scan_qr_code_again'), onOk: A.au_toScan }); return; }
    if (/^limit/i.test(p.email)) { p.err = 'limit'; refresh(); return; }
    if (p.pw.trim() === 'wrong') { p.err = 'cred'; refresh(); return; }
    S.session.token = true; S.session.email = p.email.trim(); save();
    UI.snack(t('login_successful'));
    if (S.session.skipNever) { S.session.protection = 'skip'; save(); goHome(); }
    else go('Protection', { back: 0 }, { clear: true });
  };

  /* ---------- Protection ----------
     Redesign v2: green hero whose emblem mirrors the selected method, selectable cards,
     and one primary "Continue" action that runs the same au_pickFp / au_pickPin / au_skip as before. */
  addStrings({
    en: { pr_or: 'or', pr_none_desc: 'Open the app without a lock', pr_warn: 'Anyone holding this phone could open your HR account.',
      pr_go_fp: 'Continue with fingerprint', pr_go_pin: 'Continue with PIN code', pr_go_none: 'Continue without protection',
      pr_st_fp: 'Fingerprint selected', pr_st_pin: 'PIN code selected', pr_st_none: 'Not protected' },
    ar: { pr_or: 'أو', pr_none_desc: 'افتح التطبيق بدون قفل', pr_warn: 'أي شخص يحمل هذا الهاتف يمكنه فتح حسابك.',
      pr_go_fp: 'المتابعة باستخدام البصمة', pr_go_pin: 'المتابعة باستخدام الرقم السري', pr_go_none: 'المتابعة بدون حماية',
      pr_st_fp: 'تم اختيار البصمة', pr_st_pin: 'تم اختيار الرقم السري', pr_st_none: 'غير محمي' },
  });
  const prSel = (p) => { const fpOk = S.sim.fpHardware !== 'no_sensor'; return (!p.sel || (p.sel === 'fp' && !fpOk)) ? (fpOk ? 'fp' : 'pin') : p.sel; };
  Screens.Protection = {
    group: 'Protection', label: 'Choose protection',
    render: (p) => {
      const fpOk = S.sim.fpHardware !== 'no_sensor';
      const sel = prSel(p);
      const opt = (k, icon, name, desc, tag = '') => `<button class="pr-opt${k === 'none' ? ' skip' : ''}" role="radio" aria-checked="${sel === k}" data-a="au_prSel" data-p="${k}">
        <span class="pr-ti">${icon}</span><span class="f1"><span class="pr-name">${name}${tag}</span><span class="pr-desc">${desc}</span></span><span class="pr-radio">${ic('check', 13, '', 3.2)}</span></button>`;
      /* redesign v3: same card language as the Fingerprint / PIN screens (header row, title, illustrated card) */
      const none = sel === 'none';
      return `<div class="pr-wrap3"><div class="scroll pad pb">
        ${p.back == 1 ? `<div class="row sb" style="height:52px"><button class="iconbtn boxed" data-back>${ic('back', 20, 'flip')}</button><span class="chip" style="height:30px">${ic('shield', 14, 't-pri', 2.2)}${t('app_security')}</span></div>` : `<div class="row" style="height:60px;justify-content:center">${C.flowSteps(3)}</div>`}
        <div class="t-c mt12"><div class="pr-title" style="margin-top:0">${t('choose_your_protection_method').replace(/\s*\n\s*/g, ' ')}</div><div class="t-sub mt6">${t('protection_sub')}</div></div>
        <div class="pr3-card${none ? ' none' : ''}">
          <span class="fx-spark s1"></span><span class="fx-spark s2"></span><span class="fx-spark s3"></span>
          <div class="pr3-emb" aria-hidden="true"><i class="r1"></i><i class="r2"></i><b class="fx-arc"></b><span class="fx-tick t1"></span><span class="fx-tick t2"></span><span class="fx-tick t3"></span><span class="fx-tick t4"></span>
            <span class="core">${ic(sel === 'fp' ? 'fp' : sel === 'pin' ? 'pinlock' : 'unlock', 38, '', 1.8)}<em>${ic(none ? 'alert' : 'check', 11, '', 3.2)}</em></span></div>
          <div class="pr3-state${none ? ' none' : ''}"><i></i>${t('pr_st_' + sel)}</div>
        </div>
        <div>
          <div class="col gap12 mt16" role="radiogroup">
            ${fpOk ? opt('fp', ic('fp', 26, '', 1.7), t('use_fingerprint'), t('fp_desc'), `<span class="pr-tag">${t('fast')}</span>`) : ''}
            ${opt('pin', ic('pinlock', 26), t('use_pin_code'), t('pin_desc'))}
          </div>
          <div class="pr-or">${t('pr_or')}</div>
          ${opt('none', ic('unlock', 24), t('no_protection'), t('pr_none_desc'))}
          ${sel === 'none' ? `<div class="pr-warn">${ic('alert', 18)}<div class="f1">${t('pr_warn')}
            <button class="row gap10 mt12 pr-dsa" data-a="au_dontShow"><span class="cbx ${p.dont ? 'on' : ''}">${p.dont ? ic('check', 14, '', 3) : ''}</span>${t('do_not_show_this_again')}</button></div></div>` : ''}
        </div>
      </div>
      <div class="pr-foot"><button class="btn ${sel === 'none' ? 'o' : 'p'} full pr-cta" data-a="au_prGo">${t('pr_go_' + sel)}${ic('fwd', 18, 'flip', 2.2)}</button></div></div>`;
    },
    onBack(p) { if (p.back == 1) return false; UI.snack(t('proto_exit')); return true; },
  };
  /* ob = reached during first-time onboarding (step 3 of 3), not from Settings › Change protection */
  const isOb = () => { const p = S.stack[S.stack.length - 1].p; return p.back != 1; };
  A.au_pickFp = () => { go('Fingerprint', { mode: 'register', ob: isOb() }); };
  A.au_pickPin = () => { go('PinCreate', { ob: isOb() }); };
  A.au_dontShow = () => { const p = S.stack[S.stack.length - 1].p; p.dont = !p.dont; refresh(); };
  A.au_skip = () => { const p = S.stack[S.stack.length - 1].p; if (p.dont) S.session.skipNever = true; S.session.protection = 'skip'; save(); goHome(); };
  A.au_prSel = (el, k) => { const p = S.stack[S.stack.length - 1].p; p.sel = k; refresh(); if (k === 'none') setTimeout(() => { const w = document.querySelectorAll('.pr-warn'); if (w.length) { const el = w[w.length - 1], sc = el.closest('.scroll'); sc.scrollTop = sc.scrollHeight; } }, 60); };
  A.au_prGo = () => { const s = prSel(S.stack[S.stack.length - 1].p); (s === 'fp' ? A.au_pickFp : s === 'pin' ? A.au_pickPin : A.au_skip)(); };

  /* ---------- Fingerprint ---------- */
  addStrings({
    en: { fp_use_button: 'Use the button below to begin',
      fx_how: 'How it works', fx_s1: 'Tap the button below', fx_s2: 'Touch the sensor when asked',
      fx_s3_register: 'Unlock the app with a touch', fx_s3_change: 'Pick your new method', fx_s3_unlock: 'Continue to the app',
      fx_n1: 'Open Settings', fx_n2: 'Add a fingerprint', fx_n3: 'Come back here',
      fx_priv: 'Your fingerprint stays on this device. The app only receives a confirmation from Android.',
      fx_alt: 'Use “Choose another method” below to pick one.', fx_other: 'Other ways to protect the app' },
    ar: { fp_use_button: 'استخدم الزر بالأسفل للبدء',
      fx_how: 'كيف يعمل', fx_s1: 'اضغط الزر بالأسفل', fx_s2: 'المس المستشعر عند الطلب',
      fx_s3_register: 'افتح التطبيق بلمسة', fx_s3_change: 'اختر طريقتك الجديدة', fx_s3_unlock: 'تابع إلى التطبيق',
      fx_n1: 'افتح الإعدادات', fx_n2: 'أضف بصمة', fx_n3: 'عد إلى هنا',
      fx_priv: 'تبقى بصمتك على هذا الجهاز، ويتلقى التطبيق تأكيدًا فقط من نظام أندرويد.',
      fx_alt: 'استخدم «اختر طريقة أخرى» بالأسفل لاختيار إحداها.', fx_other: 'طرق أخرى لحماية التطبيق' },
  });
  Screens.Fingerprint = {
    group: 'Protection', label: 'Fingerprint',
    render: (p) => {
      const hw = S.sim.fpHardware;
      const title = p.mode === 'change' ? t('confirm_fingerprint_to_change_protection') : p.mode === 'unlock' ? t('fingerprint_authentication') : t('fingerprint_authentication');
      const sub = p.mode === 'register' ? t('click_to_register_the_fingerprint') : p.mode === 'unlock' ? t('please_confirm_your_identity_with_fingerprint_or_pin_code') : '';
      let ringCls = '', core = ic('fp', 62, '', 1.5), badge = '', status = `<span class="status nt">${ic('info', 15)}${t('fp_use_button')}</span>`, btn = `<button class="btn p full" data-a="au_fpPrompt">${ic('fp', 20, '', 2)}${p.mode === 'register' ? t('register_fingerprint') : t('fingerprint_authentication')}</button>`;
      if (hw === 'none_enrolled') { ringCls = 'na'; badge = `<span class="fp-badge" style="background:var(--warn)">!</span>`; status = `<p class="t-sub t-c">${t('click_here_to_go_to_settings')}</p>`; btn = `<button class="btn p full" data-a="au_fpSettings">${ic('settings', 19)}${t('open_settings')}</button>`; }
      else if (hw === 'no_sensor' || hw === 'unavailable') { ringCls = 'na'; core += '<span class="fp-strike"></span>'; status = `<p class="t-sub t-c">${hw === 'no_sensor' ? t('your_device_does_not_have_a_fingerprint_sensor') : t('fingerprint_is_currently_unavailable_try_again_later')}</p>`; btn = `<button class="btn o full" data-a="au_fpOther">${t('choose_another_method')}</button>`; }
      else if (p.st === 'ok') { ringCls = 'ok'; badge = `<span class="fp-badge" style="background:var(--ok)">${ic('check', 15, '', 3)}</span>`; status = `<span class="status ok">${ic('check', 15, '', 3)}${t('auth_success')}</span>`; btn = ''; }
      else if (p.st === 'fail') { ringCls = 'er'; badge = `<span class="fp-badge" style="background:var(--err)">${ic('x', 13, '', 3)}</span>`; status = `<span class="status er">${ic('alertc', 15)}${t('auth_failed')}</span>`; btn = `<button class="btn p full" data-a="au_fpPrompt">${ic('fp', 20, '', 2)}${t('try_again')}</button>`; }
      const showBack = p.mode !== 'unlock';
      /* the ring is a status visual only; the button below is the single action */
      const ringLbl = hw === 'none_enrolled' ? t('click_here_to_go_to_settings') : (hw === 'no_sensor' || hw === 'unavailable') ? (hw === 'no_sensor' ? t('your_device_does_not_have_a_fingerprint_sensor') : t('fingerprint_is_currently_unavailable_try_again_later')) : p.st === 'ok' ? t('auth_success') : p.st === 'fail' ? t('auth_failed') : t('fingerprint_authentication');
      /* visual redesign: scanner card + "how it works" strip + note. Same states, same single action button. */
      const na = hw === 'no_sensor' || hw === 'unavailable', ne = hw === 'none_enrolled';
      if (ne) status = `<span class="status wn">${ic('alert', 15)}${t('click_here_to_go_to_settings')}</span>`;
      else if (na) status = `<span class="status nt fx-wrap">${ic('info', 15)}${hw === 'no_sensor' ? t('your_device_does_not_have_a_fingerprint_sensor') : t('fingerprint_is_currently_unavailable_try_again_later')}</span>`;
      const stepSt = p.st === 'ok' ? ['done', 'done', 'done'] : p.st === 'fail' ? ['done', 'err', ''] : ['cur', '', ''];
      const stepLbl = ne ? [t('fx_n1'), t('fx_n2'), t('fx_n3')] : [t('fx_s1'), t('fx_s2'), t('fx_s3_' + (p.mode === 'change' ? 'change' : p.mode === 'unlock' ? 'unlock' : 'register'))];
      const stepIc = ne ? ['settings', 'fp', 'back'] : ['fp', 'smartphone', p.mode === 'change' ? 'swap' : 'unlock'];
      const steps = na ? '' : `<div class="fx-steps"><div class="fx-steps-h">${t('fx_how')}</div><div class="fx-row">${stepLbl.map((l, i) => {
        const s = ne ? (i === 0 ? 'cur' : '') : stepSt[i];
        return `<div class="fx-st ${s}"><span class="n">${s === 'done' ? ic('check', 14, '', 3) : s === 'err' ? ic('x', 13, '', 3) : ic(stepIc[i], 15, i === 2 && ne ? 'flip' : '', 2)}</span><span class="l">${l}</span></div>`;
      }).join('')}</div></div>`;
      const alt = (i, ti, d) => `<div class="fx-alt-r"><span class="fx-alt-i">${ic(i, 18)}</span><span class="f1"><b>${ti}</b><small>${d}</small></span></div>`;
      const note = na ? `<div class="fx-steps"><div class="fx-steps-h">${t('fx_other')}</div>${alt('pinlock', t('use_pin_code'), t('pin_desc'))}${alt('unlock', t('no_protection'), t('pr_none_desc'))}</div><div class="fx-note">${ic('info', 18)}<span>${t('fx_alt')}</span></div>` :`<div class="fx-note">${ic('shieldchk', 18)}<span>${t('fx_priv')}</span></div>`;
      return `<div class="scroll pad pb" style="display:flex;flex-direction:column">
        ${p.ob ? `<div class="row gap12" style="height:60px"><button class="iconbtn boxed" data-back>${ic('back', 20, 'flip')}</button>${C.flowSteps(3)}</div>` : `<div class="row sb" style="height:52px">${showBack ? `<button class="iconbtn boxed" data-back>${ic('back', 20, 'flip')}</button>` : '<span></span>'}<span class="chip" style="height:30px">${ic(p.mode === 'unlock' ? 'lock' : 'shield', 14, 't-pri', 2.2)}${p.mode === 'unlock' ? t('app_locked') : p.mode === 'change' ? t('change_protection') : t('app_security')}</span></div>`}
        <div class="t-c mt16"><div class="h2">${title}</div>${sub ? `<div class="t-sub mt6">${sub}</div>` : ''}</div>
        <div class="fx-card ${ringCls}">
          <span class="fx-spark s1"></span><span class="fx-spark s2"></span><span class="fx-spark s3"></span>
          <div class="fp-rings fx ${ringCls}" role="img" aria-label="${esc(ringLbl)}"><i class="r1"></i><i class="r2"></i><i class="r3"></i><b class="fx-arc"></b><span class="fx-tick t1"></span><span class="fx-tick t2"></span><span class="fx-tick t3"></span><span class="fx-tick t4"></span><span class="core">${core}${badge}</span></div>
          <div class="fx-status">${status}</div>
        </div>
        ${steps}${note}
        <div style="flex:1;min-height:16px"></div>${btn}
      </div>`;
    },
    onBack(p) { if (p.mode === 'unlock') { UI.snack(t('proto_exit')); return true; } return false; },
  };
  A.noop = () => {};
  A.au_fpSettings = () => { UI.snack(t('open_settings') + ' › Security › Fingerprint'); setTimeout(() => { S.sim.fpHardware = 'enrolled'; save(); refresh(); Panel.sync(); }, 1200); };
  A.au_fpOther = () => { if (S.stack.length > 1) back(); else go('Protection', { back: 0 }, { clear: true }); };
  A.au_fpPrompt = () => {
    const h = UI.sheet(`<div class="bio"><div class="t-c"><div class="h3">${t('fingerprint_authentication')}</div><div class="t-sm mt8">${t('please_confirm_your_identity_with_fingerprint_or_pin_code')}</div></div>
      <div class="bio-ic">${ic('fp', 54, '', 1.5)}</div><div class="t-sm t-c">${t('place_finger')}</div>
      <div class="row gap8 mt20"><button class="btn o f1 sm" id="bf">${t('fp_sim_fail')}</button><button class="btn p f1 sm" id="bo">${t('fp_sim_ok')}</button></div>
      <button class="btn g full mt8" data-a="closeTop">${t('cancel')}</button></div>`);
    const p = S.stack[S.stack.length - 1].p;
    h.el.querySelector('#bo').onclick = async () => {
      h.close(true); p.st = 'ok'; refresh(); await wait(900);
      if (p.mode === 'change') { go('Protection', { back: 1 }, { replace: true }); }
      else { S.session.protection = 'fp'; save(); goHome(); }
    };
    h.el.querySelector('#bf').onclick = () => { h.close(true); p.st = 'fail'; refresh(); };
  };

  /* ---------- PIN (create / confirm / enter) ---------- */
  addStrings({ en: { pn_choose: 'Choose PIN', pn_confirm: 'Confirm PIN', pn_tip1: 'Avoid easy combinations like 1234 or your birth year.', pn_tip2: 'You will use this PIN to unlock the app.' }, ar: { pn_choose: 'اختر الرمز', pn_confirm: 'أكّد الرمز', pn_tip1: 'تجنّب الأرقام السهلة مثل 1234 أو سنة ميلادك.', pn_tip2: 'ستستخدم هذا الرمز لفتح التطبيق.' } });
  function pinScreen(o) {
    return (p) => {
      p.v = p.v || '';
      const head = o.head(p);
      /* visual redesign: header card (emblem + 4 PIN boxes + status) and a polished keypad. Same keys, same actions. */
      const tone = p.err ? 'er' : p.ok ? 'ok' : '';
      const slots = `<div class="pn-slots ${tone}" role="img" aria-label="${N(p.v.length)} / ${N(4)}">${[0, 1, 2, 3].map(i => `<span class="${i < p.v.length ? 'on' : ''}${!tone && i === p.v.length ? ' cur' : ''}"><i></i></span>`).join('')}</div>`;
      const msg = p.err ? `<span class="status er">${ic('alertc', 15)}${p.err}</span>` : p.ok ? `<span class="status ok">${ic('check', 15, '', 3)}${t('pins_match')}</span>` : '';
      const strip = head.step ? `<div class="pn-strip">${[t('pn_choose'), t('pn_confirm')].map((l, i) => `<span class="${i + 1 < head.step ? 'done' : i + 1 === head.step ? 'cur' : ''}"><b>${i + 1 < head.step ? ic('check', 11, '', 3.2) : N(i + 1)}</b>${l}</span>`).join('<i></i>')}</div>` : '';
      return `<div class="pinwrap pn">
        <div class="row ${p.ob ? 'gap12' : 'sb'} pad" style="height:${p.ob ? 60 : 52}px">${head.back ? `<button class="iconbtn boxed" data-back>${ic('back', 20, 'flip')}</button>` : '<span></span>'}${head.chip}</div>
        <div class="pad"><div class="pn-card ${tone}">
          <div class="pn-top">
            <div class="pn-emb" aria-hidden="true"><i class="r1"></i><i class="r2"></i><span class="core">${ic(head.icon || 'pinlock', 26, '', 1.9)}${tone ? `<em>${ic(tone === 'ok' ? 'check' : 'x', 11, '', 3.2)}</em>` : ''}</span></div>
            <div class="pn-tx"><div class="pn-t">${head.title}</div><div class="pn-s">${head.sub}</div></div>
          </div>
          ${strip}${slots}
          <div class="pin-msg pn-msg">${msg}</div>
        </div></div>
        ${C.keypad(o.key)}${head.note ? `<div class="pad"><div class="fx-note pn-note">${ic(head.noteIcon || 'info', 18)}<span>${head.note}</span></div></div>` : ''}
        <div class="pad" style="margin-top:auto;padding-bottom:24px">
          <button class="btn p full ${p.v.length === 4 ? '' : 'dis'}" data-a="${o.submit}">${head.btn}</button>
          ${head.extra || ''}
        </div></div>`;
    };
  }
  function keyHandler(maxCb) {
    return (el, k) => {
      const p = S.stack[S.stack.length - 1].p; p.v = p.v || '';
      if (p.err) { p.err = ''; if (p.v.length === 4) p.v = ''; }
      if (k === 'bk') p.v = p.v.slice(0, -1); else if (p.v.length < 4) p.v += k;
      p.ok = false;
      if (maxCb && p.v.length === 4) maxCb(p);
      refresh();
    };
  }
  function physicalKeys(a) {
    return (el) => { el.tabIndex = 0; el.focus(); el.onkeydown = (e) => { if (/^[0-9]$/.test(e.key)) A[a](null, e.key); if (e.key === 'Backspace') A[a](null, 'bk'); if (e.key === 'Enter') { const b = el.querySelector('.btn.p:not(.dis)'); b && b.click(); } }; };
  }
  Screens.PinCreate = {
    group: 'Protection', label: 'Choose a PIN',
    render: pinScreen({ key: 'au_kCreate', submit: 'au_pinNext', head: (p) => ({ back: true, chip: p.ob ? C.flowSteps(3) : C.stepChip(1, 2), step: 1, note: t('pn_tip1'), noteIcon: 'shieldchk', title: t('choose_a_pin'), sub: t('use_4_digits_to_secure_your_account'), btn: t('next') }) }),
    mount: physicalKeys('au_kCreate'),
  };
  A.au_kCreate = keyHandler();
  A.au_pinNext = () => { const p = S.stack[S.stack.length - 1].p; if (p.v.length === 4) go('PinConfirm', { pin: p.v, ob: !!p.ob }); };
  Screens.PinConfirm = {
    group: 'Protection', label: 'Confirm PIN',
    render: pinScreen({ key: 'au_kConfirm', submit: 'au_pinConfirm', head: (p) => ({ back: true, chip: p.ob ? C.flowSteps(3) : C.stepChip(2, 2), step: 2, note: t('pn_tip2'), noteIcon: 'lock', title: t('confirm_your_pin'), sub: t('re_enter_your_4_digit_pin'), btn: t('confirm') }) }),
    mount: physicalKeys('au_kConfirm'),
    jump: () => go('PinConfirm', { pin: '1234' }),
  };
  A.au_kConfirm = keyHandler((p) => { p.ok = p.v === p.pin; });
  A.au_pinConfirm = async () => {
    const p = S.stack[S.stack.length - 1].p;
    if (p.v !== p.pin) { p.err = t('re_enter_your_4_digit_pin'); refresh(); return; }
    p.ok = true; refresh(); await wait(500);
    S.session.pin = p.pin; S.session.protection = 'pin'; save(); goHome();
  };
  Screens.PinEnter = {
    group: 'Protection', label: 'Enter PIN (unlock)',
    render: pinScreen({
      key: 'au_kEnter', submit: 'au_pinSubmit',
      head: (p) => ({
        back: !!p.change, icon: p.change ? 'key' : 'lock',
        chip: `<span class="chip" style="height:30px">${ic(p.change ? 'shield' : 'lock', 14, 't-pri', 2.2)}${p.change ? t('change_protection') : t('app_locked')}</span>`,
        title: p.change ? t('confirm_your_pin_to_change_protection') : t('enter_your_pin'),
        sub: p.change ? t('to_continue_confirm_your_identity') : t('enter_your_4digit_pin_to_continue'),
        btn: t('submit'), extra: `<button class="btn g full mt8" data-a="au_forgot">${t('forget_your_password')}</button><div class="t-xs t-c mt4">Demo PIN: ${N(S.session.pin || '1234')}</div>`,
      }),
    }),
    mount: physicalKeys('au_kEnter'),
    onBack(p) { if (p.change) return false; UI.snack(t('proto_exit')); return true; },
  };
  A.au_kEnter = keyHandler();
  A.au_pinSubmit = async () => {
    const p = S.stack[S.stack.length - 1].p;
    if (p.v !== (S.session.pin || '1234')) { p.err = t('incorrect_pin'); refresh(); return; }
    await UI.loading(500);
    if (p.change) go('Protection', { back: 1 }, { replace: true }); else goHome();
  };
  A.au_forgot = () => go('PinCreate', {}, { replace: true });

  /* ---------- What's new wizards ---------- */
  function wizard(o) {
    return {
      group: 'What’s new', label: o.label,
      /* design-system pass: illustrated hero card with emblem (same language as Protection / PIN / Scan QR), compact title, pinned actions */
      render: () => `<div class="wz-wrap"><div class="scroll pad" style="padding-bottom:16px">
        <div class="wz-hero">
          <span class="fx-spark s1"></span><span class="fx-spark s2"></span><span class="fx-spark s3"></span>
          <span class="badge pri wz-new">${ic('sparkles', 14)}${t('new_feature')}</span>
          <div class="pr3-emb wz-emb" aria-hidden="true"><i class="r1"></i><i class="r2"></i><span class="core">${ic(o.icon, 34, '', 1.8)}<em>${ic('sparkles', 11, '', 2.6)}</em></span></div>
        </div>
        <div class="wz-t t-c mt16">${o.title()}</div>
        <div class="t-sub t-c mt8">${o.sub()}</div>
        <div class="group wz-list mt16">${o.items ? o.items().map(([icn, ti, de]) => `<div class="li"><span class="tile">${ic(icn, 20)}</span><span class="lbl">${ti}<small>${de}</small></span></div>`).join('') : o.card()}</div>
        ${o.note ? o.note() : `<div class="t-c t-pri b mt16" style="font-size:14px">${o.summary()}</div>`}
      </div>
      <div class="wz-foot">
        <button class="btn p full" data-a="au_wz" data-p="${o.key}|explore">${o.btn()}</button>
        <div class="wz-skip"><i></i><button class="t-sm b" data-a="au_wz" data-p="${o.key}|skip">${t('skip')}</button><i></i></div>
      </div></div>`,
      onBack() { A.au_wz(null, o.key + '|skip'); return true; },
    };
  }
  A.au_wz = (el, v) => {
    const [k, act] = v.split('|');
    S.wizards[k] = true; save();
    if (act === 'skip' || k === 'sound') { goHome(); return; }
    go('Home', {}, { clear: true, anim: 'fade' });
    go({ profile: 'Profile', deduction: 'Deduction', saudi: 'Settings' }[k]);
  };
  Screens.WizardProfile = wizard({
    key: 'profile', label: 'Wizard · Profile', icon: 'user',
    title: () => `${t('your_profile')}<br><span class="t-pri">${t('all_in_one_place')}</span>`,
    sub: () => t('everything_you_need_to_know_about_your_employee_profile_organized_in_one_simple_place'),
    items: () => [['user', t('personal_information'), t('view_your_email_address_and_personal_details')], ['briefcase', t('work_information'), t('find_your_job_title_department_and_company_information')], ['pin', t('work_locations'), t('explore_your_assigned_work_locations_and_their_allowed_distances')]],
    summary: () => t('your_work_information_always_within_reach'), btn: () => t('explore_profile'),
  });
  Screens.WizardDeduction = wizard({
    key: 'deduction', label: 'Wizard · Deduction', icon: 'hourglass',
    title: () => `${t('introducing')} <span class="t-pri">${t('deduction')}!</span>`,
    sub: () => t('a_new_way_to_keep_track_of_your_attendance_deductions'),
    items: () => [['timer', t('attendance_minimum_gap'), t('know_your_allowed_free_minutes_and_track_how_much_you_have_used')], ['chart', t('monthly_deduction_summary'), t('view_your_total_deductions_and_remaining_free_minutes')], ['calendar', t('previous_month_overview'), t('check_your_previous_month_deduction_details')]],
    summary: () => t('stay_informed_stay_on_track'), btn: () => t('explore_deduction'),
  });
  Screens.WizardSaudi = wizard({
    key: 'saudi', label: 'Wizard · Saudi Arabic', icon: 'globe',
    title: () => `${t('introducing')}<br><span class="t-pri">${t('saudi_arabic')}</span>`,
    sub: () => t('we_have_added_a_new_language_to_make_your_experience_more_familiar_and_comfortable_you_can_now_use_the_app_in_saudi_arabic'),
    /* the two helper lines are merged into one note under the mock */
    note: () => `<div class="fx-note">${ic('settings', 18)}<span><b>${t('find_your_new_language_in_settings_screen')}</b><br>${t('go_to_settings_language_and_select')}</span></div>`,
    card: () => `<div class="li"><span class="tile sm">${ic('globe', 18)}</span><span class="lbl">${t('language')}</span>${ic('chevU', 18, 't-sm')}</div>
      <div class="li">${C.flag('ar')}<span class="lbl">${t('language_option_arabic')}</span></div>
      <div class="li">${C.flag('sa')}<span class="lbl">${t('language_option_saudi')}</span>${C.badge(t('is_new'), 'pri')}</div>
      <div class="li">${C.flag('en')}<span class="lbl">${t('language_option_english')}</span></div>`,
    summary: () => t('go_to_settings_language_and_select'), btn: () => t('explore_settings'),
  });
  Screens.WizardSound = wizard({
    key: 'sound', label: 'Wizard · Sound feedback', icon: 'volume',
    title: () => `${t('introducing')}<br><span class="t-pri">${t('attendance_sound_feedback')}</span>`,
    sub: () => t('a_simple_sound_will_let_you_know_when_your_attendance_action_is_successfully_completed'),
    items: () => [['checkc', t('successful_check_in_out'), t('hear_a_confirmation_sound_after_successfully_checking_in_or_checking_out')], ['volume', t('instant_confirmation'), t('know_that_your_attendance_has_been_recorded_without_having_to_check_the_screen')], ['alertc', t('only_when_successful'), t('no_sound_will_play_if_the_request_fails_or_the_server_rejects_the_operation')]],
    summary: () => t('your_attendance_confirmed_with_a_sound'), btn: () => t('explore_it'),
  });
})();
