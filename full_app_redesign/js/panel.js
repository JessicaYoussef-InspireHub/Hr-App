/* Prototype control panel (outside the phone). Not part of the app design. */
(function () {
  const P = window.Panel = {};
  const scen = [
    ['fpHardware', 'Fingerprint', [['enrolled', 'Enrolled'], ['none_enrolled', 'None enrolled'], ['no_sensor', 'No sensor'], ['unavailable', 'Unavailable']]],
    ['location', 'Location', [['inside', 'Inside company'], ['outside', 'Outside range'], ['branch', 'Other branch'], ['denied', 'Permission denied'], ['gps_off', 'GPS off'], ['fake', 'Fake GPS']]],
    ['offline', 'Network', [[false, 'Online'], [true, 'Offline'], ['timechg', 'Offline + clock changed']]],
    ['battery', 'Battery optimisation', [['restricted', 'Restricted'], ['ok', 'Unrestricted']]],
    ['odoo17', 'Odoo version', [[true, 'v17+ (Reports)'], [false, 'Older (send icon)']]],
    ['empty', 'Data', [[false, 'Sample data'], [true, 'Empty states']]],
  ];
  function render() {
    const groups = {};
    Object.entries(Screens).forEach(([k, s]) => { if (!s.label) return; (groups[s.group || 'Other'] = groups[s.group || 'Other'] || []).push([k, s]); });
    const order = ['Start', 'Protection', 'What’s new', 'Main', 'Features', 'Expenses', 'Account'];
    const cur = window.curRoute && curRoute();
    document.getElementById('panel').innerHTML = `
      <h1>InspireHub HR · Redesign</h1>
      <p class="sm">Interactive prototype · sample data · no backend. Click inside the phone like a real device. <b>Esc</b> = Android back.</p>
      <h4>Appearance</h4>
      <div class="seg" style="margin-bottom:8px"><button data-th="light" class="${S.theme === 'light' ? 'on' : ''}">☀ Light</button><button data-th="dark" class="${S.theme === 'dark' ? 'on' : ''}">☾ Dark</button></div>
      <div class="seg"><button data-lg="en" class="${S.lang === 'en' ? 'on' : ''}">English</button><button data-lg="ar" class="${S.lang === 'ar' ? 'on' : ''}">العربية</button><button data-lg="sa" class="${S.lang === 'sa' ? 'on' : ''}">السعودية</button></div>
      <button class="pbtn" id="pBack">◀ Android Back</button>
      <h4>Device scenarios</h4>
      ${scen.map(([k, l, opts]) => `<div class="tgl-row"><span>${l}</span><select data-sim="${k}">${opts.map(([v, n]) => `<option value="${v}" ${String(S.sim[k]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`).join('')}
      <button class="pbtn" id="pPush">🔔 Simulate push notification</button>
      <button class="pbtn" id="pUpd">⬆ Show “update available” dialog</button>
      <h4>Jump to screen</h4>
      <div class="jump">${order.filter(g => groups[g]).map(g => `<div class="grp">${g}</div>${groups[g].map(([k, s]) => `<button data-j="${k}" class="${cur === k ? 'cur' : ''}"><span>${s.label}</span><span style="opacity:.5">›</span></button>`).join('')}`).join('')}</div>
      <h4>Reset</h4>
      <button class="pbtn" id="pFirst">↺ First launch (scan QR)</button>
      <button class="pbtn" id="pWiz">✦ Replay “What’s new” wizards</button>
      <button class="pbtn" id="pData">⟲ Reset sample data</button>`;
    const pn = document.getElementById('panel');
    pn.querySelectorAll('[data-th]').forEach(b => b.onclick = () => setTheme(b.dataset.th));
    pn.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => setLang(b.dataset.lg));
    pn.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { const s = Screens[b.dataset.j]; if (s.jump) s.jump(); else go(b.dataset.j, {}, { anim: 'fade' }); });
    pn.querySelectorAll('[data-sim]').forEach(s => s.onchange = () => {
      let v = s.value; if (v === 'true') v = true; if (v === 'false') v = false;
      const wasOff = S.sim.offline;
      S.sim[s.dataset.sim] = v; save();
      if (s.dataset.sim === 'offline' && wasOff && !v && window.onBackOnline) onBackOnline();
      refresh();
    });
    document.getElementById('pBack').onclick = () => back();
    document.getElementById('pPush').onclick = () => window.simulatePush && simulatePush();
    document.getElementById('pUpd').onclick = () => window.showUpdateDialog && showUpdateDialog();
    document.getElementById('pFirst').onclick = () => resetProto(true);
    document.getElementById('pWiz').onclick = () => { S.wizards = { profile: false, deduction: false, saudi: false, sound: false }; save(); window.goHome ? goHome({ clear: true }) : go('Home', {}, { clear: true }); };
    document.getElementById('pData').onclick = () => { S.data = {}; save(); refresh(); };
  }
  P.sync = render;
})();
