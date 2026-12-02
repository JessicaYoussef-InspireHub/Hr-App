/* End-to-end journey test. Run: sh tools/e2e.sh   → prints PASS or the failing step */
(async function () {
  const log = [];
  const W = (ms) => new Promise(r => setTimeout(r, ms));
  const route = () => curRoute();
  const cur = () => S.stack[S.stack.length - 1].p;
  const clickSel = (sel) => { const e = document.querySelector('#phone ' + sel); if (!e) throw new Error('missing element ' + sel + ' on ' + route()); e.click(); };
  const okDlg = () => clickSel('[data-dlg="ok"]');
  const expect = (r, step) => {
    const err = document.body.getAttribute('data-err');
    if (err) throw new Error(step + ': JS error ' + err);
    if (document.querySelector('#screens').innerText.includes('Render error')) throw new Error(step + ': render error on ' + route());
    if (r && route() !== r) throw new Error(step + ': expected ' + r + ' got ' + route());
    log.push(step + ' ✓');
  };
  try {
    resetProto(false); await W(2300); expect('ScanQr', 'splash→scan');
    if (document.querySelector('#phone .vf') == null) throw new Error('scan pane not shown by default');
    clickSel('.m3-tab[data-p="code"]'); await W(200); if (document.querySelector('#phone .vf')) throw new Error('scan pane still visible in code mode');
    { const i = document.querySelector('#phone #cinfo'); i.value = 'IHR-7F3K-92QX-RIYADH'; i.dispatchEvent(new Event('input')); } await W(100); clickSel('#cnext'); await W(1100); expect('SignIn', 'company code→sign in');
    cur().email = 'ahmed@inspirehub.net'; cur().pw = 'wrong'; A.au_signin(); await W(1500); expect('SignIn', 'wrong password stays');
    if (!document.querySelector('#phone .help-err')) throw new Error('no inline credential error');
    cur().pw = 'secret'; cur().err = null; A.au_signin(); await W(1500); expect('Protection', 'sign in→protection');
    A.au_pickPin(); await W(300); expect('PinCreate', 'pick PIN');
    for (const k of '1234') A.au_kCreate(null, k); A.au_pinNext(); await W(300); expect('PinConfirm', 'pin next');
    for (const k of '1239') A.au_kConfirm(null, k); A.au_pinConfirm(); await W(200); expect('PinConfirm', 'pin mismatch');
    for (const k of '1234') A.au_kConfirm(null, k); A.au_pinConfirm(); await W(900); expect('WizardProfile', 'pin confirmed→wizard');
    for (const w of ['profile', 'deduction', 'saudi', 'sound']) { A.au_wz(null, w + '|skip'); await W(300); }
    expect('Home', 'wizards→home');
    D('home').bgAsked = true; D('home').batteryAsked = true;
    A.ho_punch(); await W(1200); okDlg(); await W(1400); expect('Home', 'check out');
    if (D('home').status !== 'checked_out') throw new Error('status not checked_out');
    A.ho_punch(); await W(1500); if (D('home').status !== 'checked_in') throw new Error('status not checked_in'); expect('Home', 'check in');
    for (const r of ['TimeOff', 'Attendance', 'Deduction', 'Expenses', 'Lunch', 'Notifications', 'Settings']) {
      A.openDrawer(); await W(350); clickSel(`.dr-it[data-p="${r}"]`); await W(1200); closeAllOverlays(); await W(100); expect(r, 'drawer→' + r);
    }
    A.mo_changeProt(); await W(300); okDlg(); await W(400); expect('PinEnter', 'change protection→PIN');
    for (const k of '1234') A.au_kEnter(null, k); await A.au_pinSubmit(); await W(400); expect('Protection', 'PIN ok→protection');
    back(); await W(400); expect('Settings', 'back to settings');
    A.mo_langToggle(); await W(100); A.mo_setLang(null, 'ar'); await W(300); expect('Settings', 'language ar');
    if (document.getElementById('phone').getAttribute('dir') !== 'rtl') throw new Error('not RTL');
    A.mo_dark(); await W(200); if (document.documentElement.getAttribute('data-theme') !== 'dark') throw new Error('not dark');
    setLang('en'); setTheme('light');
    go('Profile'); await W(400); expect('Profile', 'profile');
    go('ExpenseForm', { mode: 'add' }); await W(500); expect('ExpenseForm', 'add expense form');
    go('Reports'); await W(600); expect('Reports', 'reports');
    go('ReportForm', { mode: 'create', type: 'employee' }); await W(600); expect('ReportForm', 'report form');
    A.askLogout(); await W(300); okDlg(); await W(1200); expect('SignIn', 'logout');
    document.body.setAttribute('data-e2e', 'PASS ' + log.length + ' steps');
  } catch (e) {
    document.body.setAttribute('data-e2e', 'FAIL ' + e.message + ' | after: ' + log.slice(-3).join(', '));
  }
})();
