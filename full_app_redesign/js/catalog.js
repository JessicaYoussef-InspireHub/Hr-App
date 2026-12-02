/* ============================================================
   UI catalog — every dialog, sheet, picker, snackbar and state of each screen,
   opened in its real screen context from the control panel.
   ------------------------------------------------------------
   Catalog.add('ScreenName', [{
     id, kind: 'dialog'|'sheet'|'picker'|'menu'|'snack'|'state'|'loading'|'empty'|'inline'|'system',
     name,                 // label in the panel
     src: 'app'|'redesign',// app = exists in the Kotlin code · redesign = visual state added by this prototype
     kt: 'file.kt:line',   // where it lives in the Android source (src:'app')
     trigger,              // what shows it in the app
     outcomes: ['Button → effect', ...],
     sim: {...},           // device scenario to simulate (merged over the scenario you had before opening the catalog)
     p: {...} | () => {},  // route params for the screen
     prep(),               // optional: adjust sample data before navigating
     open(),               // optional: open the dialog/sheet once the screen is shown
     route,                // optional: render a different route than the screen it is listed under
   }])
   Items are listed under the screen you have open; search finds items on every screen.
   ============================================================ */
(function () {
  const K = window.Catalog = { items: {}, sel: null, base: null, live: null, q: '' };
  const KIND = { dialog: 'Dialog', sheet: 'Bottom sheet', picker: 'Picker', menu: 'Menu', snack: 'Snackbar', state: 'Screen state', loading: 'Loading', empty: 'Empty state', inline: 'Inline message', system: 'System prompt' };
  const ORDER = ['state', 'loading', 'empty', 'inline', 'dialog', 'system', 'sheet', 'picker', 'menu', 'snack'];
  const clone = (o) => JSON.parse(JSON.stringify(o));

  K.add = (screen, list) => { (K.items[screen] = K.items[screen] || []).push(...list); };
  K.count = (screen) => (K.items[screen] || []).length;
  const find = (screen, id) => (K.items[screen] || []).find(x => x.id === id);

  /* keep auto-opening first-visit dialogs out of the way unless the item asks for them */
  function quiet() {
    const h = D('home'); if (h) { h.bgAsked = true; h.batteryAsked = true; }
    const n = D('notifications'); if (n) n.permAsked = true;
  }

  K.run = function (screen, id) {
    const it = find(screen, id); if (!it) return;
    if (!K.base) K.base = clone(S.sim);
    const sn = document.getElementById('snack'); if (sn) sn.classList.remove('show');
    closeAllOverlays();
    S.sim = Object.assign(clone(K.base), it.sim || {});
    S.session.company = true; S.session.token = true;
    quiet();
    try { it.prep && it.prep(); } catch (e) { console.error(e); }
    save();
    K.sel = { screen, id }; K.live = null;
    const p = typeof it.p === 'function' ? it.p() : clone(it.p || {});
    go(it.route || screen, p, { replace: S.stack.length > 0, anim: 'fade' });
    setTimeout(() => {
      try { it.open && it.open(); } catch (e) { console.error(e); }
      setTimeout(capture, it.wait || 650);
    }, 380);
  };

  /* main screen = the screen with no overlay, default params and the scenario you had before */
  K.home = function () {
    const s = K.sel ? K.sel.screen : curRoute();
    const sn = document.getElementById('snack'); if (sn) sn.classList.remove('show');
    closeAllOverlays();
    if (K.base) { S.sim = K.base; K.base = null; }
    quiet(); save();
    K.sel = null; K.live = null;
    go(s, (find(s, '__main') || {}).p || {}, { replace: S.stack.length > 0, anim: 'fade' });
  };

  /* read what is actually on screen so the details always match the rendered component */
  function capture() {
    const ovl = [...document.querySelectorAll('#ovls .ovl')].pop();
    const txt = (el) => el ? (el.innerText || el.textContent).replace(/\s+/g, ' ').trim() : '';
    let live = null;
    if (ovl && ovl.querySelector('.dlg')) {
      const d = ovl.querySelector('.dlg');
      live = { title: txt(d.querySelector('.d-t')), msg: txt(d.querySelector('.d-m')), buttons: [...d.querySelectorAll('.d-f .btn')].map(txt).filter(Boolean) };
    } else if (ovl && ovl.querySelector('.sheet')) {
      const s = ovl.querySelector('.sheet');
      live = { title: txt(s.querySelector('.sh-h .ttl, .h3, .ttl')), buttons: [...s.querySelectorAll('.sh-f .btn')].map(txt).filter(Boolean) };
    } else {
      const sn = document.getElementById('snack');
      if (sn && sn.classList.contains('show')) live = { msg: txt(sn), buttons: [...sn.querySelectorAll('button')].map(txt).filter(Boolean) };
    }
    K.live = live;
    if (window.Panel) Panel.sync();
  }

  const esc2 = (s) => esc(s);
  const tag = (src) => src === 'app' ? '<span class="ct app">App</span>' : '<span class="ct rd">Redesign</span>';
  const row = (screen, it, showScreen) => {
    const on = K.sel && K.sel.screen === screen && K.sel.id === it.id;
    const lbl = showScreen ? `<small>${esc2((Screens[screen] && Screens[screen].label) || screen)}</small>` : '';
    return `<button class="ci ${on ? 'on' : ''}" data-cat="${esc2(screen)}|${esc2(it.id)}"><span class="cn">${esc2(it.name)}${lbl}</span>${tag(it.src)}</button>`;
  };

  function details() {
    const it = K.sel && find(K.sel.screen, K.sel.id); if (!it) return '';
    const L = K.live;
    const shown = L && (L.title || L.msg || (L.buttons && L.buttons.length)) ? `<div class="cd-box">
        ${L.title ? `<div><b>Title</b> ${esc2(L.title)}</div>` : ''}
        ${L.msg ? `<div><b>Message</b> ${esc2(L.msg)}</div>` : ''}
        ${L.buttons && L.buttons.length ? `<div><b>Buttons</b> ${L.buttons.map(b => `<span class="cbtn-l">${esc2(b)}</span>`).join(' ')}</div>` : ''}
      </div>` : '';
    return `<div class="cd">
      <div class="cd-h"><span>${KIND[it.kind] || it.kind}</span>${tag(it.src)}</div>
      <div class="cd-t">${esc2(it.name)}</div>
      ${it.trigger ? `<div class="cd-s"><b>Shown when</b>${esc2(it.trigger)}</div>` : ''}
      ${shown ? `<div class="cd-s"><b>On screen now</b>${shown}</div>` : ''}
      ${it.outcomes && it.outcomes.length ? `<div class="cd-s"><b>What each action does</b><ul>${it.outcomes.map(o => `<li>${esc2(o)}</li>`).join('')}</ul></div>` : ''}
      ${it.kt ? `<div class="cd-s"><b>Android source</b><code>${esc2(it.kt)}</code></div>` : ''}
      ${it.note ? `<div class="cd-s cd-n">${esc2(it.note)}</div>` : ''}
      <div class="cd-a"><button class="pbtn" data-cat-again>↻ Show again</button><button class="pbtn" data-cat-home>↩ Main screen</button></div>
    </div>`;
  }

  function results() {
    const q = K.q.trim().toLowerCase();
    if (q) {
      const hits = [];
      Object.entries(K.items).forEach(([s, list]) => list.forEach(it => { if (it.id !== '__main' && (it.name + ' ' + (it.trigger || '') + ' ' + ((Screens[s] && Screens[s].label) || s)).toLowerCase().includes(q)) hits.push(row(s, it, true)); }));
      return hits.length ? hits.join('') : '<div class="c-empty">No component matches.</div>';
    }
    const cur = curRoute();
    const list = (K.items[cur] || []).filter(x => x.id !== '__main');
    if (!list.length) return '<div class="c-empty">No dialogs or extra states on this screen.</div>';
    return ORDER.filter(k => list.some(x => x.kind === k)).map(k => `<div class="cg">${KIND[k]}</div>${list.filter(x => x.kind === k).map(it => row(cur, it)).join('')}`).join('');
  }

  K.panelHTML = function () {
    const cur = curRoute();
    const label = (Screens[cur] && Screens[cur].label) || cur || '';
    const n = (K.items[cur] || []).filter(x => x.id !== '__main').length;
    return `<h4>Components · ${esc2(label)}${n ? ` (${n})` : ''}</h4>
      <div class="c-legend"><span class="ct app">App</span> exists in the Android code <span class="ct rd">Redesign</span> added by this prototype</div>
      <input class="c-q" id="catQ" placeholder="Search all screens' components" value="${esc2(K.q)}">
      <div class="clist" id="catList">${results()}</div>
      ${details()}`;
  };

  K.bind = function (pn) {
    const bindRows = () => pn.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { const [s, id] = b.dataset.cat.split('|'); K.run(s, id); });
    bindRows();
    const on = pn.querySelector('.ci.on'); if (on) { const l = pn.querySelector('#catList'); l.scrollTop = on.offsetTop - l.offsetTop - 60; }
    const q = pn.querySelector('#catQ');
    if (q) q.oninput = () => { K.q = q.value; pn.querySelector('#catList').innerHTML = results(); bindRows(); };
    const again = pn.querySelector('[data-cat-again]'); if (again) again.onclick = () => K.run(K.sel.screen, K.sel.id);
    const home = pn.querySelector('[data-cat-home]'); if (home) home.onclick = () => K.home();
  };

  /* leaving the selected item's screen by normal navigation drops the selection */
  K.syncSel = function () { if (K.sel && curRoute() !== (find(K.sel.screen, K.sel.id) || {}).route && curRoute() !== K.sel.screen) { K.sel = null; K.live = null; } };

  injectCSS(`
  .panel { width: 340px; }
  .c-legend { font-size: 11.5px; opacity: .75; line-height: 20px; margin-bottom: 8px; }
  .ct { display: inline-block; font-size: 10px; font-weight: 800; padding: 1px 6px; border-radius: 6px; vertical-align: 1px; flex: none; }
  .ct.app { background: #E3EEE1; color: #2F4A2E; } .ct.rd { background: #F1E7FB; color: #6A3FB0; }
  :root[data-theme="dark"] .ct.app { background: #24361F; color: #B7DDB1; } :root[data-theme="dark"] .ct.rd { background: #2E2340; color: #D3BDF7; }
  .c-q { width: 100%; height: 34px; border-radius: 10px; border: 1px solid rgba(0,0,0,.15); background: transparent; padding: 0 10px; font-size: 12.5px; color: inherit; }
  :root[data-theme="dark"] .c-q { border-color: rgba(255,255,255,.15); }
  .clist { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; max-height: 300px; overflow: auto; }
  .cg { font-size: 11px; font-weight: 700; opacity: .5; margin: 8px 4px 2px; }
  .ci { display: flex; align-items: center; justify-content: space-between; gap: 8px; text-align: start; font-size: 12.5px; padding: 6px 10px; border-radius: 8px; }
  .ci:hover { background: rgba(75,100,74,.12); }
  .ci.on { background: #4B644A; color: #fff; }
  .ci .cn { display: flex; flex-direction: column; min-width: 0; }
  .ci small { font-size: 10.5px; opacity: .6; }
  .c-empty { font-size: 12px; opacity: .6; padding: 8px 4px; }
  .cd { margin-top: 10px; padding: 12px; border-radius: 14px; border: 1px solid rgba(75,100,74,.35); background: rgba(75,100,74,.06); font-size: 12px; line-height: 17px; }
  .cd-h { display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: 700; opacity: .7; }
  .cd-t { font-size: 14px; font-weight: 800; margin: 4px 0 6px; }
  .cd-s { margin-top: 8px; }
  .cd-s > b { display: block; font-size: 11px; opacity: .6; margin-bottom: 2px; }
  .cd-s ul { padding-inline-start: 16px; display: grid; gap: 3px; }
  .cd-s code { font: 11px ui-monospace, Consolas, monospace; overflow-wrap: anywhere; }
  .cd-box { display: grid; gap: 4px; padding: 8px; border-radius: 10px; background: rgba(255,255,255,.6); }
  :root[data-theme="dark"] .cd-box { background: rgba(0,0,0,.25); }
  .cd-box b { font-size: 11px; opacity: .6; margin-inline-end: 4px; }
  .cbtn-l { display: inline-block; padding: 0 6px; border-radius: 6px; border: 1px solid rgba(0,0,0,.18); font-size: 11px; margin: 1px 0; }
  :root[data-theme="dark"] .cbtn-l { border-color: rgba(255,255,255,.25); }
  .cd-n { opacity: .75; font-style: italic; }
  .cd-a { display: flex; gap: 6px; } .cd-a .pbtn { flex: 1; }
  .jump .cnt { font-size: 10.5px; opacity: .55; margin-inline-start: auto; margin-inline-end: 6px; }
  @media (max-width: 900px) { .panel { width: 100%; } }
  `);
})();
