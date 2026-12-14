/* ============================================================
   InspireHub HR — redesign prototype · core runtime
   ------------------------------------------------------------
   SCREEN API (feature files register screens):
     Screens.Name = {
       render(p) -> html string        // p = route params object (mutable, survives refresh)
       mount(root, p)                  // optional: attach listeners after render
       bnav: 'home'|'timeoff'|'profile'|'notif'|'attend'|null   // bottom nav + active tab
       sbarLight: bool                 // white status-bar icons (dark hero header)
       onBack(p) -> true if handled    // optional custom system-back
       group, label                    // listing in the prototype panel ("Jump to")
     }
   NAVIGATION:  go(name, params?, {replace, clear, anim:'fwd'|'back'|'fade'})   back()   refresh()
   ACTIONS:     <button data-a="actionName" data-p="value">  →  A.actionName(el, value, ev)
                <button data-go="Screen" data-gp='{"k":1}'>   <button data-back>
   STATE:       S (persisted to localStorage)  ·  S.data.<feature> (feature data)  ·  save()
                defineData('expenses', () => defaults)   // lazily seeds S.data.expenses
   UI:          UI.sheet(html,{full,onClose,cls}) -> {el, close(), set(html)}
                UI.dialog({icon,tone,title,msg,html,ok,cancel,danger,onOk,onCancel,keepOpen}) -> handle
                UI.select({title,items:[{value,label,sub,icon,dot}],value,multi,search}) -> Promise
                UI.pickDate({value, range:[from,to]|null, title}) -> Promise(date | [from,to])
                UI.pickTime({value:'09:00', step:30}) -> Promise('HH:MM')
                UI.snack(msg,{action,onAction,ms})   UI.loading(ms) -> Promise   UI.toast(msg)
   COMPONENTS:  C.appbar({title, back, menu, actions, onBack})  C.empty({icon,title,sub,btn})
                C.sw(on, action, param)  C.badge(text, tone)  C.calendar(opts)  C.tabs(items, cur, action)
   ============================================================ */
window.addEventListener('error', (e) => { document.body && document.body.setAttribute('data-err', (e.message || 'error') + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
(function () {
  const KEY = 'ihr-proto-v1';
  const DEMO_NOW = new Date(2026, 11, 1, 9, 41);
  window.NOW = () => new Date(DEMO_NOW);
  window.TODAY = () => iso(DEMO_NOW);

  /* ---------------- state ---------------- */
  const defaults = () => ({
    theme: 'light', lang: 'en',
    session: { company: false, token: false, protection: null /* 'pin'|'fp'|'skip'|null */, pin: '', email: 'ahmed.hassan@inspirehub.net', skipNever: false },
    sim: { fpHardware: 'enrolled' /* enrolled|none_enrolled|no_sensor|unavailable */, location: 'inside' /* inside|outside|denied|gps_off|fake|branch */, offline: false, battery: 'restricted', odoo17: true, update: false, timeChanged: false, empty: false },
    wizards: { profile: false, deduction: false, saudi: false, sound: false },
    stack: [], data: {},
  });
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
  window.S = Object.assign(defaults(), saved || {});
  S.sim = Object.assign(defaults().sim, S.sim || {});
  window.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } };
  const seeds = {};
  window.defineData = function (name, fn) { seeds[name] = fn; };
  window.D = function (name) { if (!S.data[name] && seeds[name]) { S.data[name] = seeds[name](); } return S.data[name]; };
  window.resetProto = function (keepPrefs) {
    const th = S.theme, lg = S.lang;
    try { localStorage.removeItem(KEY); } catch (e) {}
    window.S = defaults(); if (keepPrefs) { S.theme = th; S.lang = lg; }
    applyPrefs(); go('Splash', {}, { clear: true, anim: 'fade' });
  };

  window.Screens = {};
  window.A = {};
  window.C = {};
  window.UI = {};
  const esc = window.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.attr = (o) => esc(JSON.stringify(o));

  /* ---------------- prefs ---------------- */
  function applyPrefs() {
    const root = document.documentElement;
    root.setAttribute('data-theme', S.theme);
    root.setAttribute('lang', S.lang === 'en' ? 'en' : 'ar');
    const ph = document.getElementById('phone');
    if (ph) ph.setAttribute('dir', S.lang === 'en' ? 'ltr' : 'rtl');
    if (window.Panel) Panel.sync();
  }
  window.applyPrefs = applyPrefs;
  window.setTheme = function (th) { S.theme = th; save(); applyPrefs(); refresh(); };
  window.setLang = function (l) { S.lang = l; save(); applyPrefs(); closeAllOverlays(); refresh(); };

  /* ---------------- router ---------------- */
  let curEl = null;
  function cur() { return S.stack[S.stack.length - 1]; }
  window.curRoute = () => cur() && cur().name;
  window.go = function (name, params = {}, o = {}) {
    if (!Screens[name]) { console.warn('No screen', name); UI.snack('Missing screen: ' + name); return; }
    closeAllOverlays();
    if (o.clear) S.stack = [];
    else if (o.replace) S.stack.pop();
    else if (o.singleTop && cur() && cur().name === name) return;
    else if (o.popTo) { const i = S.stack.map(s => s.name).lastIndexOf(o.popTo); if (i >= 0) S.stack = S.stack.slice(0, o.popToInclusive ? i : i + 1); }
    S.stack.push({ name, p: params });
    save();
    show(o.anim || (o.clear || o.replace ? 'fade' : 'fwd'));
  };
  window.back = function () {
    if (closeTopOverlay()) return;
    const c = cur();
    const sc = c && Screens[c.name];
    if (sc && sc.onBack && sc.onBack(c.p)) return;
    if (S.stack.length <= 1) { UI.snack(t('proto_exit')); return; }
    S.stack.pop(); save(); show('back');
  };
  window.refresh = function () { show(null); };
  function show(anim) {
    const c = cur(); if (!c) return;
    const sc = Screens[c.name];
    const host = document.getElementById('screens');
    const old = curEl;
    let keepScroll = null;
    if (!anim && old) { const s = old.querySelector('.scroll'); if (s) keepScroll = s.scrollTop; }
    const el = document.createElement('div');
    el.className = 'scr' + (anim ? ' enter-' + anim : '');
    let html = '';
    try { html = sc.render(c.p); } catch (e) { console.error(e); html = `<div class="pad mt24"><div class="card"><b>Render error in ${esc(c.name)}</b><pre style="white-space:pre-wrap;font-size:11px">${esc(e.stack || e)}</pre></div></div>`; }
    el.innerHTML = html + (sc.bnav !== undefined && sc.bnav !== null ? C.bnav(sc.bnav) : '');
    host.appendChild(el);
    if (old) { if (anim) { old.classList.add('leave'); setTimeout(() => old.remove(), 220); } else old.remove(); }
    curEl = el;
    document.getElementById('sbar').classList.toggle('light', !!(typeof sc.sbarLight === 'function' ? sc.sbarLight(c.p) : sc.sbarLight));
    try { sc.mount && sc.mount(el, c.p); } catch (e) { console.error(e); }
    if (keepScroll != null) { const s = el.querySelector('.scroll'); if (s) s.scrollTop = keepScroll; }
    if (window.Panel) Panel.sync();
  }
  window.curScreenEl = () => curEl;

  /* ---------------- events ---------------- */
  function onClick(ev) {
    const t0 = ev.target.closest('[data-a],[data-go],[data-back]');
    if (!t0 || !document.getElementById('phone').contains(t0)) return;
    if (t0.hasAttribute('disabled') || t0.classList.contains('dis')) return;
    if (t0.hasAttribute('data-back')) { ev.preventDefault(); back(); return; }
    if (t0.hasAttribute('data-go')) {
      ev.preventDefault();
      let gp = {}; try { gp = t0.dataset.gp ? JSON.parse(t0.dataset.gp) : {}; } catch (e) {}
      const opt = t0.dataset.gopt ? JSON.parse(t0.dataset.gopt) : {};
      go(t0.dataset.go, gp, opt); return;
    }
    const fn = A[t0.dataset.a];
    if (!fn) { console.warn('No action', t0.dataset.a); UI.snack('Missing action: ' + t0.dataset.a); return; }
    let p = t0.dataset.p;
    if (p && /^[\[{]/.test(p)) { try { p = JSON.parse(p); } catch (e) {} }
    fn(t0, p, ev);
  }

  /* ---------------- overlays ---------------- */
  const stackO = [];
  function host() { return document.getElementById('ovls'); }
  function makeOvl(inner, onClose, cls = '') {
    const o = document.createElement('div');
    o.className = 'ovl ' + cls;
    o.style.zIndex = 60 + stackO.length;
    o.innerHTML = `<div class="scrim"></div>${inner}`;
    host().appendChild(o);
    requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add('open')));
    const h = { el: o, closed: false, onClose };
    h.close = (silent) => {
      if (h.closed) return; h.closed = true;
      const i = stackO.indexOf(h); if (i >= 0) stackO.splice(i, 1);
      o.classList.remove('open'); setTimeout(() => o.remove(), 320);
      if (!silent && h.onClose) h.onClose();
    };
    o.querySelector('.scrim').addEventListener('click', () => { if (!h.locked) h.close(); });
    stackO.push(h);
    return h;
  }
  function closeTopOverlay() { const h = stackO[stackO.length - 1]; if (h) { if (!h.locked) h.close(); return true; } return false; }
  function closeAllOverlays() { while (stackO.length) stackO[stackO.length - 1].close(true); }
  window.closeAllOverlays = closeAllOverlays;

  UI.sheet = function (html, o = {}) {
    const h = makeOvl(`<div class="sheet ${o.full ? 'full' : ''} ${o.cls || ''}"><div class="grab"></div><div class="sh-in" style="display:flex;flex-direction:column;min-height:0;flex:1">${html}</div></div>`, o.onClose);
    h.set = (x) => { const s = h.el.querySelector('.sh-b'); const st = s ? s.scrollTop : 0; h.el.querySelector('.sh-in').innerHTML = x; const s2 = h.el.querySelector('.sh-b'); if (s2) s2.scrollTop = st; o.mount && o.mount(h); };
    h.q = (sel) => h.el.querySelector(sel);
    o.mount && o.mount(h);
    return h;
  };
  /* sheet chrome helper: C.sheet({title, sub, body, foot, close:true}) */
  C.sheet = function ({ title = '', sub = '', body = '', foot = '', right = '' }) {
    return `<div class="sh-h"><div class="f1"><div class="ttl">${title}</div>${sub ? `<div class="t-sm mt4">${sub}</div>` : ''}</div>${right}<button class="iconbtn boxed" data-a="closeTop" aria-label="close">${ic('x', 18)}</button></div>
      <div class="sh-b">${body}</div>${foot ? `<div class="sh-f">${foot}</div>` : ''}`;
  };
  A.closeTop = () => closeTopOverlay();

  UI.dialog = function (o) {
    const tone = o.tone || (o.danger ? 'err' : '');
    const icon = o.icon ? `<div class="tile lg ${tone} d-ic" style="border-radius:50%">${ic(o.icon, 28)}</div>` : '';
    // Confirm first, Dismiss second: the flex row follows the phone's dir, so this renders
    // Confirm | Dismiss in LTR and mirrors to Dismiss | Confirm in RTL (no hard-coded left/right).
    const btns = `${o.ok ? `<button class="btn ${o.danger ? 'd' : 'p'}" data-dlg="ok">${o.ok}</button>` : ''}${o.cancel ? `<button class="btn o" data-dlg="cancel">${o.cancel}</button>` : ''}`;
    const h = makeOvl(`<div class="dlg" role="dialog">${icon}<div class="d-t">${o.title || ''}</div>${o.msg ? `<div class="d-m">${o.msg}</div>` : ''}${o.html || ''}<div class="d-f">${btns}</div></div>`, o.onCancel);
    h.el.querySelectorAll('[data-dlg]').forEach(b => b.addEventListener('click', async () => {
      if (b.dataset.dlg === 'ok') {
        if (o.loadingMs) { b.innerHTML = '<span class="spin"></span>'; h.locked = true; await wait(o.loadingMs); h.locked = false; }
        if (!o.keepOpen) h.close(true);
        o.onOk && o.onOk(h);
      } else { h.close(true); o.onCancel && o.onCancel(); }
    }));
    return h;
  };
  window.wait = (ms) => new Promise(r => setTimeout(r, ms));

  UI.select = function (o) {
    return new Promise((resolve) => {
      let q = '', sel = o.multi ? new Set(o.value || []) : o.value;
      const list = () => {
        const items = o.items.filter(i => !q || (i.label + ' ' + (i.sub || '')).toLowerCase().includes(q.toLowerCase()));
        if (!items.length) return C.empty({ icon: 'search', badge: 'x', soft: true, compact: true, ghosts: ['chip', 'chip'], title: o.emptyText || t('no_results_found'), sub: t('es_sel_msg') });
        return `<div class="col gap6">${items.map(i => {
          const on = o.multi ? sel.has(i.value) : sel === i.value;
          return `<button class="li click" style="border:1px solid var(--line);border-radius:14px;min-height:56px" data-v="${esc(i.value)}">${i.flag ? C.flag(i.flag) : ''}${i.dot ? `<span class="dot" style="background:${i.dot};width:12px;height:12px"></span>` : ''}${i.icon ? `<span class="tile sm">${ic(i.icon, 18)}</span>` : ''}<span class="lbl">${esc(i.label)}${i.sub ? `<small>${esc(i.sub)}</small>` : ''}</span>${o.multi ? `<span class="cbx ${on ? 'on' : ''}">${on ? ic('check', 14, '', 3) : ''}</span>` : (on ? `<span class="t-pri">${ic('check', 20, '', 2.4)}</span>` : '')}</button>`;
        }).join('')}</div>`;
      };
      const body = () => `${o.search ? `<div class="search" style="margin-bottom:12px">${ic('search', 18)}<input id="selq" placeholder="${t('search_here')}" value="${esc(q)}"></div>` : ''}<div id="sell">${list()}</div>`;
      let done = false;
      const h = UI.sheet(C.sheet({ title: o.title || '', body: body(), foot: o.multi ? `<button class="btn p full" id="selok">${t('apply')}</button>` : '' }), {
        onClose: () => { if (!done) resolve(undefined); },
      });
      const bind = () => {
        h.el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
          const v = o.items.find(i => String(i.value) === b.dataset.v).value;
          if (o.multi) { sel.has(v) ? sel.delete(v) : sel.add(v); h.el.querySelector('#sell').innerHTML = list(); bind(); }
          else { done = true; h.close(true); resolve(v); }
        });
      };
      bind();
      const qi = h.el.querySelector('#selq'); if (qi) qi.oninput = () => { q = qi.value; h.el.querySelector('#sell').innerHTML = list(); bind(); };
      const ok = h.el.querySelector('#selok'); if (ok) ok.onclick = () => { done = true; h.close(true); resolve([...sel]); };
    });
  };

  /* calendar month grid */
  C.calendar = function (o) {
    // o: {y, m, sel: iso|null, range:[a,b]|null, mark(iso)->html, cell(iso)->{cls,style}, navA:'action', pickA:'action', weekends:[5,6], holidays:Set, compact}
    const first = new Date(o.y, o.m, 1), days = new Date(o.y, o.m + 1, 0).getDate(), lead = first.getDay();
    const td = TODAY();
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<div></div>';
    for (let d = 1; d <= days; d++) {
      const k = iso(new Date(o.y, o.m, d)), wd = new Date(o.y, o.m, d).getDay();
      const inR = o.range && o.range[0] && o.range[1] && k >= o.range[0] && k <= o.range[1];
      const isEdge = o.range && (k === o.range[0] || k === o.range[1]);
      const off = (o.weekends || []).includes(wd) || (o.holidays && o.holidays.has(k));
      const extra = o.cell ? o.cell(k) || {} : {};
      const cls = ['cal-d', k === td ? 'today' : '', o.sel === k || isEdge ? 'sel' : '', inR ? 'inr' : '', off ? 'off' : '', extra.cls || ''].join(' ');
      cells += `<button class="${cls}" style="${extra.style || ''}" data-a="${o.pickA}" data-p="${k}"><span class="n">${N(d)}</span>${o.mark ? `<span class="mk">${o.mark(k) || ''}</span>` : ''}</button>`;
    }
    return `<div class="cal ${o.compact ? 'compact' : ''}">
      <div class="cal-h"><button class="iconbtn" data-a="${o.navA}" data-p="-1">${ic('chevL', 20, 'flip')}</button><div class="cal-t">${monthName(o.m, o.y)} ${N(o.y)}</div><button class="iconbtn" data-a="${o.navA}" data-p="1">${ic('chevR', 20, 'flip')}</button></div>
      <div class="cal-w">${dayShortKeys.map(k => `<span>${t(k)}</span>`).join('')}</div>
      <div class="cal-g">${cells}</div></div>`;
  };

  UI.pickDate = function (o = {}) {
    return new Promise((resolve) => {
      const base = toD(o.value || (o.range && o.range[0]) || TODAY());
      let y = base.getFullYear(), m = base.getMonth();
      let sel = o.value ? iso(o.value) : null;
      let rng = o.range ? [o.range[0] || null, o.range[1] || null] : null;
      let tapN = 0, done = false;
      const body = () => C.calendar({ y, m, sel: rng ? null : sel, range: rng, navA: 'pdNav', pickA: 'pdPick' }) +
        (rng ? `<div class="row gap8 mt12"><div class="field f1" style="min-height:46px">${ic('calendar', 18)}<span class="val">${rng[0] ? fmtDate(rng[0], 'short') : '—'}</span></div><div class="field f1" style="min-height:46px">${ic('calendar', 18)}<span class="val">${rng[1] ? fmtDate(rng[1], 'short') : '—'}</span></div></div>` : '');
      const h = UI.sheet(C.sheet({ title: o.title || t('date'), body: `<div id="pdb">${body()}</div>`, foot: `<button class="btn o f1" data-a="closeTop">${t('discard')}</button><button class="btn p f1" id="pdok">${t('apply')}</button>` }), { onClose: () => { if (!done) resolve(undefined); } });
      const re = () => { h.el.querySelector('#pdb').innerHTML = body(); };
      A.pdNav = (el, d) => { m += +d; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } re(); };
      A.pdPick = (el, k) => {
        if (rng) { if (tapN % 2 === 0) { rng = [k, null]; } else { rng = k < rng[0] ? [k, rng[0]] : [rng[0], k]; } tapN++; }
        else sel = k;
        re();
      };
      h.el.querySelector('#pdok').onclick = () => {
        done = true; h.close(true);
        if (rng) resolve([rng[0], rng[1] || rng[0]]); else resolve(sel);
      };
    });
  };

  UI.pickTime = function (o = {}) {
    const step = o.step || 30, items = [];
    for (let mm = 0; mm < 24 * 60; mm += step) {
      const hh = Math.floor(mm / 60), mi = mm % 60, v = `${String(hh).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
      items.push({ value: v, label: fmtTime(new Date(2026, 0, 1, hh, mi)) });
    }
    return UI.select({ title: o.title || t('time_period'), items, value: o.value });
  };

  let snackT = null;
  UI.snack = function (msg, o = {}) {
    const el = document.getElementById('snack');
    const sc = cur() && Screens[cur().name];
    el.classList.toggle('nonav', !(sc && sc.bnav != null));
    el.innerHTML = `<span class="f1">${msg}</span>${o.action ? `<button class="act" id="snackact">${o.action}</button>` : ''}`;
    el.classList.add('show');
    if (o.action) el.querySelector('#snackact').onclick = () => { el.classList.remove('show'); o.onAction && o.onAction(); };
    clearTimeout(snackT); snackT = setTimeout(() => el.classList.remove('show'), o.ms || 3200);
  };
  UI.toast = UI.snack;
  UI.loading = async function (ms = 900, label) {
    const d = document.createElement('div'); d.className = 'loading-full';
    d.innerHTML = `<div class="col gap12" style="align-items:center"><div class="loader"></div>${label ? `<div class="t-sm">${label}</div>` : ''}</div>`;
    host().appendChild(d); await wait(ms); d.remove();
  };

  /* ---------------- shared components ---------------- */
  C.appbar = function (o = {}) {
    const backBtn = o.back === false ? '' : `<button class="iconbtn" ${o.onBack ? `data-a="${o.onBack}"` : 'data-back'} aria-label="${t('back')}">${ic('back', 22, 'flip')}</button>`;
    const menu = o.menu === false ? '' : `<button class="iconbtn" data-a="openDrawer" aria-label="menu">${ic('menu', 22, 'flip')}</button>`;
    return `<header class="appbar ${o.center ? 'center' : ''}">${backBtn}<div class="ttl">${o.title || ''}</div>${o.actions || ''}${menu}</header>`;
  };
  /* Empty state — illustrated card in the same design language as "No Notifications Yet".
     o: { icon, title, sub, btn, badge, ghosts:['row:icon'|'cal'|'rcpt'|'bar'|'chip'|'plate'|'sig'], soft, compact, chip, chipIcon, note, noteIcon }
     Visual only: buttons passed in `btn` keep their own data-a / data-go. */
  const ES_G = {
    row: (c, x) => `<span class="es-g es-row ${c}"><i>${x ? ic(x, 12, '', 2.2) : ''}</i><span><b></b><b></b></span></span>`,
    cal: (c) => `<span class="es-g es-cal ${c}"><s></s><span>${Array.from({ length: 12 }, (_, i) => `<u${i === 6 ? ' class="on"' : ''}></u>`).join('')}</span></span>`,
    rcpt: (c) => `<span class="es-g es-rcpt ${c}"><b></b><b></b><b></b><b class="t"></b></span>`,
    bar: (c) => `<span class="es-g es-bar ${c}"><b></b><span><i></i></span></span>`,
    chip: (c) => `<span class="es-g es-chip ${c}"><i></i><b></b></span>`,
    plate: (c) => `<span class="es-g es-plate ${c}"><i></i></span>`,
    sig: (c) => `<span class="es-g es-sig ${c}"><i></i><i></i><i></i><i></i></span>`,
  };
  C.empty = function (o) {
    const k = o.compact, gh = (o.ghosts || ['row', 'row']).map((g, i) => { const [n, x] = g.split(':'); return (ES_G[n] || ES_G.row)('g' + (i + 1), x); }).join('');
    return `<div class="es${k ? ' es-c' : ''}${o.soft ? ' es-soft' : ''}">
      <div class="es-card">
        <div class="es-art" aria-hidden="true"><span class="es-ring r1"></span><span class="es-ring r2"></span>${gh}
          <span class="es-ico">${ic(o.icon || 'sparkles', k ? 30 : 40, '', 1.7)}${o.badge ? `<em>${ic(o.badge, k ? 10 : 12, '', 3)}</em>` : ''}</span>
          <span class="es-spark s1"></span><span class="es-spark s2"></span><span class="es-spark s3"></span></div>
        <div class="es-t">${o.title || ''}</div>
        ${o.chip ? `<div class="es-pill">${ic(o.chipIcon || 'calendar', 14)}<span>${o.chip}</span></div>` : ''}
        ${o.sub ? `<p class="es-m">${o.sub}</p>` : ''}
        ${o.btn ? `<div class="es-act">${o.btn}</div>` : ''}
      </div>
      ${o.note ? `<div class="es-note">${ic(o.noteIcon || 'info', 17)}<span>${o.note}</span></div>` : ''}
    </div>`;
  };
  /* small inline empty row (inside forms / expanded cards) */
  C.emptyMini = (icon, text) => `<div class="es-mini"><span class="es-mini-i">${ic(icon, 16, '', 2)}</span><span>${text}</span></div>`;
  addStrings({
    en: {
      es_att_msg: 'No check-ins or check-outs were recorded in this period.',
      es_ded_msg: 'There are no salary deductions on your record right now.',
      es_exp_msg: 'Snap a receipt or upload a file to add your first expense.',
      es_rep_msg: 'Group your expenses into a report to send them for approval.',
      es_nomatch_msg: 'Try another filter, or clear them to see everything.',
      es_rf_msg: 'Use “New expense” below to add one to this report.',
      es_sup_msg: 'Restaurants will show up here once they are added for your company.',
      es_fav_msg: 'Tap the star on any meal to keep it here for quick ordering.',
      es_cart_msg: 'Add meals from today’s menu to start your order.',
      es_hist_msg: 'Your past lunch orders will appear here.',
      es_sel_msg: 'Try a different search term.',
      es_loc_msg: 'The work locations HR assigns to you will appear here.',
    },
    ar: {
      es_att_msg: 'لم يتم تسجيل أي حضور أو انصراف في هذه الفترة.',
      es_ded_msg: 'لا توجد أي خصومات على راتبك حاليًا.',
      es_exp_msg: 'التقط صورة للإيصال أو ارفع ملفًا لإضافة أول مصروف.',
      es_rep_msg: 'اجمع مصروفاتك في تقرير لإرسالها للموافقة.',
      es_nomatch_msg: 'جرّب تصفية أخرى أو امسح التصفية لعرض كل شيء.',
      es_rf_msg: 'استخدم «مصروف جديد» بالأسفل لإضافة مصروف إلى هذا التقرير.',
      es_sup_msg: 'ستظهر المطاعم هنا بعد إضافتها لشركتك.',
      es_fav_msg: 'اضغط على النجمة في أي وجبة لحفظها هنا وطلبها بسرعة.',
      es_cart_msg: 'أضف وجبات من قائمة اليوم لبدء طلبك.',
      es_hist_msg: 'ستظهر طلبات الغداء السابقة هنا.',
      es_sel_msg: 'جرّب كلمة بحث مختلفة.',
      es_loc_msg: 'ستظهر هنا مواقع العمل التي تخصصها لك الموارد البشرية.',
    },
  });
  /* language flags — the app's own drawables (egypt / saudi / america) copied into assets/ */
  C.flag = (l) => `<img class="flag-img" src="assets/${{ ar: 'egypt', sa: 'saudi', en: 'america' }[l]}.png" alt="">`;
  C.sw = (on, a, p) => `<button class="sw ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-a="${a}" ${p != null ? `data-p="${esc(p)}"` : ''}></button>`;
  C.badge = (txt, tone = 'neu', icon) => `<span class="badge ${tone}">${icon ? ic(icon, 13, '', 2.2) : ''}${txt}</span>`;
  C.tabs = (items, curV, a) => `<div class="seg-in">${items.map(i => `<button class="${i.value === curV ? 'on' : ''}" data-a="${a}" data-p="${esc(i.value)}">${i.icon ? `<span style="display:inline-flex;vertical-align:-4px;margin-inline-end:6px">${ic(i.icon, 17)}</span>` : ''}${i.label}</button>`).join('')}</div>`;
  C.ring = function (pct, size = 120, stroke = 12, color = 'var(--pri)', track = 'var(--sunken)', inner = '') {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
    return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"/></svg><div style="position:relative;text-align:center">${inner}</div></div>`;
  };
  C.donut = function (segs, size = 120, stroke = 14, inner = '') { // segs [{v,color}]
    const tot = segs.reduce((a, s) => a + s.v, 0) || 1, r = (size - stroke) / 2, c = 2 * Math.PI * r;
    let acc = 0, arcs = '';
    segs.forEach(s => { const len = c * s.v / tot; arcs += `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${s.color}" stroke-width="${stroke}" stroke-dasharray="${Math.max(0, len - 2)} ${c}" stroke-dashoffset="${-acc}"/>`; acc += len; });
    return `<div class="ring" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--sunken)" stroke-width="${stroke}"/>${arcs}</svg><div style="position:relative;text-align:center">${inner}</div></div>`;
  };

  /* bottom navigation — mirrors app: Home · Time Off · Profile (centre) · Notifications · Attendance */
  C.bnav = function (active) {
    const it = (k, icon, label, route) => `<button class="${active === k ? 'on' : ''}" data-go="${route}" data-gopt='{"singleTop":true}'><span class="pill">${ic(icon, 22)}</span>${label}</button>`;
    const unread = window.unreadCount ? unreadCount() : 0;
    const bnImg = window.profileImageSrc ? profileImageSrc() : null;   // photo shared by the Profile screen
    const bnIni = profileInitials(window.PROFILE && PROFILE.name);      // no photo → initials, like BottomAppBar.kt
    return `<nav class="bnav">
      ${it('home', 'home', t('home'), 'Home')}
      ${it('timeoff', 'luggage', t('time_off'), 'TimeOff')}
      <button class="bn-center ${active === 'profile' ? 'on' : ''}" data-go="Profile" data-gopt='{"singleTop":true}' aria-label="${t('profile')}">${bnImg ? `<img class="bn-img" src="${bnImg}" alt="">` : (bnIni ? `<span class="bn-ini">${esc(bnIni)}</span>` : ic('user', 24))}</button>
      ${it('notif', 'bell', t('notification'), 'Notifications').replace('</span>', unread ? `</span>` : '</span>')}
      ${it('attend', 'clock', t('attend'), 'Attendance')}
    </nav>`;
  };

  /* drawer — opens from the END side, like the app (menu icon sits at the end of the bar) */
  A.openDrawer = function () {
    const r = curRoute();
    const items = [
      ['home', 'home', 'Home'], ['time_off', 'palm', 'TimeOff'], ['attendanceHistory', 'clock', 'Attendance'], ['deduction', 'hourglass', 'Deduction'],
      ['expenses', 'wallet', 'Expenses'], ['lunch', 'utensils', 'Lunch'], ['notification', 'bell', 'Notifications'], ['settings', 'settings', 'Settings'],
    ];
    const P = window.PROFILE || {};
    const h = makeOvl(`<aside class="drawer">
      <div class="dr-head">
        <div class="row sb"><div class="row gap10"><div class="dr-logo">${ic('sparkles', 22)}</div><div><div class="b" style="font-size:17px">${t('app_name')}</div><div class="t-xs" style="color:rgba(255,255,255,.75)">${t('welcome')} ${esc(firstName())}</div></div></div>
        <button class="iconbtn glass" data-a="closeTop">${ic('x', 18)}</button></div>
        <button class="dr-prof" data-a="drawerGo" data-p="Profile"><div class="avatar" style="width:48px;height:48px;font-size:17px;background:#fff;color:#3B5039">${window.profileImageSrc && profileImageSrc() ? `<img src="${profileImageSrc()}" alt="" style="width:100%;height:100%;object-fit:cover">` : userInitials()}</div><div class="f1" style="text-align:start"><div class="b">${esc(firstName())}</div><div class="t-xs" style="color:rgba(255,255,255,.75)">${esc(S.session.email || '..')}</div></div>${ic('chevR', 18, 'flip')}</button>
      </div>
      <div class="dr-list scroll">${items.map(([k, icn, rt]) => `<button class="dr-it ${r === rt ? 'on' : ''}" data-a="drawerGo" data-p="${rt}"><span class="tile sm">${ic(icn, 19)}</span><span class="f1">${t(k)}</span>${rt === 'Notifications' && unreadCount() ? `<span class="badge pri">${N(unreadCount())}</span>` : ''}</button>`).join('')}</div>
      <div class="dr-foot"><span class="row gap6 t-xs">${ic('info', 15)}${t('version')} ${N('3.8.0 (48)')}</span><button class="row gap6 t-err b" style="font-size:13.5px" data-a="askLogout">${ic('logout', 17, 'flip')}${t('logout')}</button></div>
    </aside>`, null, 'drawer-ovl');
  };
  A.drawerGo = (el, r) => { closeAllOverlays(); if (curRoute() !== r) go(r, {}, { singleTop: true }); };
  A.askLogout = function () {
    UI.dialog({
      icon: 'logout', tone: 'err', title: t('logout'), msg: t('are_you_sure_you_want_to_log_out'), ok: t('ok'), cancel: t('cancel'), danger: true, loadingMs: 700,
      onOk: () => { S.session.token = false; S.session.skipNever = false; save(); go('SignIn', {}, { clear: true }); },
    });
  };

  window.firstName = () => ((window.PROFILE && PROFILE.name) || t('user_fallback')).split(' ')[0];
  /* Same rules as employeeInitials() in BottomAppBar.kt: first letter of the first two name parts
     (extra spaces ignored), one letter for a single part, null when there is no name. Arabic
     letters are kept apart with a zero-width non-joiner so they read as two initials. */
  window.profileInitials = (fullName) => {
    const letters = String(fullName || '').trim().split(/\s+/)
      .map(part => (part.match(/\p{L}/u) || [])[0]).filter(Boolean).slice(0, 2);
    return letters.length ? letters.map(l => l.toUpperCase()).join('‌') : null;
  };
  window.userInitials = () => ((window.PROFILE && PROFILE.name) || 'U').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  window.unreadCount = () => { const n = D('notifications'); return n ? n.items.filter(x => x.ts > n.lastOpen).length : 0; };

  /* ---------------- boot ---------------- */
  window.injectCSS = function (css) { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); };
  /* Test/screenshot hooks: index.html?route=Expenses&lang=ar&theme=dark&p={"id":1}&run=A.openFilter()&fresh=1 */
  window.boot = function () {
    document.getElementById('phone').addEventListener('click', onClick);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') back(); });
    const q = new URLSearchParams(location.search);
    if (q.get('fresh')) { S.data = {}; S.stack = []; }
    if (q.get('lang')) S.lang = q.get('lang');
    if (q.get('theme')) S.theme = q.get('theme');
    if (q.get('route')) { S.session.company = true; S.session.token = true; S.session.protection = S.session.protection || 'skip'; S.wizards = { profile: true, deduction: true, saudi: true, sound: true }; }
    applyPrefs();
    if (q.get('route')) {
      let p = {}; try { p = JSON.parse(q.get('p') || '{}'); } catch (e) {}
      S.stack = []; go(q.get('route'), p, { anim: 'fade' });
      if (q.get('run')) setTimeout(() => { try { (0, eval)(q.get('run')); } catch (e) { console.error(e); document.body.setAttribute('data-err', String(e)); } }, 120);
      return;
    }
    if (!S.stack.length || !Screens[S.stack[S.stack.length - 1].name]) go('Splash', {}, { clear: true, anim: 'fade' });
    else show('fade');
    setInterval(() => { const el = document.getElementById('clock'); if (el) el.textContent = '9:41'; }, 60000);
  };
})();
