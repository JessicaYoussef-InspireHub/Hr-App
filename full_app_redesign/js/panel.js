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
  /* Visual Design Audit: report page (docs/visual-audit.html) shown over the phone area; the sidebar stays usable */
  function openAudit() {
    let ov = document.getElementById('auditOv');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'auditOv';
      ov.innerHTML = `<div class="aud-bar"><b>Visual Design Audit</b><span style="flex:1"></span><a href="docs/visual-audit.html" target="_blank" rel="noopener">Open in new tab ↗</a><button id="audClose">✕ Back to prototype</button></div><iframe title="Visual Design Audit"></iframe>`;
      document.body.appendChild(ov);
      const st = document.createElement('style');
      st.textContent = `#auditOv{position:fixed;z-index:9000;top:0;left:0;bottom:0;display:flex;flex-direction:column;background:var(--bg);border-inline-end:1px solid rgba(0,0,0,.12);box-shadow:0 10px 40px rgba(0,0,0,.25)}
        #auditOv .aud-bar{display:flex;align-items:center;gap:12px;height:52px;padding:0 16px;font-size:14px;border-bottom:1px solid rgba(128,128,128,.25);color:var(--tx)}
        #auditOv .aud-bar a{color:var(--pri);font-weight:600;font-size:13px;text-decoration:none}
        #auditOv .aud-bar button{height:34px;padding:0 12px;border-radius:10px;border:1px solid rgba(128,128,128,.35);font:inherit;font-size:13px;font-weight:600;background:transparent;color:inherit;cursor:pointer}
        #auditOv iframe{flex:1;width:100%;border:0;background:var(--bg)}`;
      document.head.appendChild(st);
      ov.querySelector('#audClose').onclick = () => { ov.style.display = 'none'; };
      const fit = () => { const pn = document.getElementById('panel'), r = pn && pn.getBoundingClientRect(); ov.style.right = (r && r.left > 360) ? (innerWidth - r.left + 12) + 'px' : '0'; };
      addEventListener('resize', fit); ov._fit = fit;
    }
    ov.querySelector('iframe').src = 'docs/visual-audit.html?theme=' + (S.theme || 'light');
    ov.style.display = 'flex'; ov._fit();
  }
  function render() {
    const groups = {};
    Object.entries(Screens).forEach(([k, s]) => { if (!s.label) return; (groups[s.group || 'Other'] = groups[s.group || 'Other'] || []).push([k, s]); });
    const order = ['Start', 'Protection', 'What’s new', 'Main', 'Features', 'Expenses', 'Account'];
    const cur = window.curRoute && curRoute();
    if (window.Catalog) Catalog.syncSel();
    document.getElementById('panel').innerHTML = `
      <h1>InspireHub HR · Redesign</h1>
      <p class="sm">Interactive prototype · sample data · no backend. Click inside the phone like a real device. <b>Esc</b> = Android back.</p>
      <h4>Appearance</h4>
      <div class="seg" style="margin-bottom:8px"><button data-th="light" class="${S.theme === 'light' ? 'on' : ''}">☀ Light</button><button data-th="dark" class="${S.theme === 'dark' ? 'on' : ''}">☾ Dark</button></div>
      <div class="seg"><button data-lg="en" class="${S.lang === 'en' ? 'on' : ''}">English</button><button data-lg="ar" class="${S.lang === 'ar' ? 'on' : ''}">العربية</button><button data-lg="sa" class="${S.lang === 'sa' ? 'on' : ''}">السعودية</button></div>
      <button class="pbtn" id="pBack">◀ Android Back</button>
      <h4>Visual Design Audit</h4>
      <button class="pbtn" id="pAudit" style="background:var(--pri);color:var(--on-pri);border-color:transparent">▦ Open Visual Design Audit</button>
      ${window.Catalog ? Catalog.panelHTML() : ''}
      <h4>Device scenarios</h4>
      ${scen.map(([k, l, opts]) => `<div class="tgl-row"><span>${l}</span><select data-sim="${k}">${opts.map(([v, n]) => `<option value="${v}" ${String(S.sim[k]) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select></div>`).join('')}
      <button class="pbtn" id="pPush">🔔 Simulate push notification</button>
      <button class="pbtn" id="pUpd">⬆ Show “update available” dialog</button>
      <h4>Jump to screen</h4>
      <div class="jump">${order.filter(g => groups[g]).map(g => `<div class="grp">${g}</div>${groups[g].map(([k, s]) => `<button data-j="${k}" class="${cur === k ? 'cur' : ''}"><span>${s.label}</span>${window.Catalog && Catalog.count(k) ? `<span class="cnt">${Catalog.items[k].filter(x => x.id !== '__main').length}</span>` : ''}<span style="opacity:.5">›</span></button>`).join('')}`).join('')}</div>
      <h4>Reset</h4>
      <button class="pbtn" id="pFirst">↺ First launch (scan QR)</button>
      <button class="pbtn" id="pWiz">✦ Replay “What’s new” wizards</button>
      <button class="pbtn" id="pData">⟲ Reset sample data</button>`;
    const pn = document.getElementById('panel');
    if (window.Catalog) Catalog.bind(pn);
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
    document.getElementById('pAudit').onclick = openAudit;
    document.getElementById('pPush').onclick = () => window.simulatePush && simulatePush();
    document.getElementById('pUpd').onclick = () => window.showUpdateDialog && showUpdateDialog();
    document.getElementById('pFirst').onclick = () => resetProto(true);
    document.getElementById('pWiz').onclick = () => { S.wizards = { profile: false, deduction: false, saudi: false, sound: false }; save(); window.goHome ? goHome({ clear: true }) : go('Home', {}, { clear: true }); };
    document.getElementById('pData').onclick = () => { S.data = {}; save(); refresh(); };
  }
  P.sync = render;
})();
