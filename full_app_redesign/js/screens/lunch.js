/* ============================================================
   LUNCH — search, supplier filter, favourites, categories,
   product details, cart (My order), order history.
   Mirrors lunch/presentation/LunchScreen.kt + components.
   ============================================================ */
(function () {
  /* extra food icons (local to this feature) */
  Object.assign(window.ICON_PATHS, {
    lu_sandwich: '<path d="M3 11c0-3.3 4-6 9-6s9 2.7 9 6z"/><path d="M3 15h18M4 11l1.5 4M20 11l-1.5 4M5 19h14a1 1 0 0 0 1-1v-1H4v1a1 1 0 0 0 1 1z"/>',
    lu_bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5M16 7c0-1.5 1-2 1-3.5M9 21h6"/>',
    lu_salad: '<path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M7 12c0-3 2-5 5-5M12 12c0-4 2.5-7 6-7 0 3-2 5.5-5 6.5M9 21h6"/>',
    lu_cup: '<path d="M6 8h12l-1.5 12a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1z"/><path d="M5 8h14M12 8l2-5h3"/>',
    lu_cake: '<path d="M4 21h16M5 21v-7a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v7"/><path d="M5 17c1.5 0 1.5-1 3.5-1s2 1 3.5 1 1.5-1 3.5-1 2 1 3.5 1M12 13V9M12 6.5c-.8-.8-.8-1.7 0-3 .8 1.3.8 2.2 0 3z"/>',
    lu_truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  });

  addStrings({
    en: {
      lu_cat_sandwiches: 'Sandwiches', lu_cat_grills: 'Rice & Grills', lu_cat_salads: 'Salads', lu_cat_drinks: 'Drinks', lu_cat_desserts: 'Desserts',
      lu_no_menu: 'No meals available today', lu_no_menu_sub: 'The menu for today has not been published yet. Check back later.',
      lu_try_other: 'Try a different name, category or supplier.', lu_items: '%1$s items', lu_meals_today: "Today's menu",
      lu_order_placed_at: 'Ordered at %1$s', lu_clear_search: 'Clear', lu_supplier: 'Supplier', lu_x: '%1$s × %2$s',
      lu_filters_on: '%1$s suppliers', lu_note_ph: 'e.g. no onions, extra sauce…',
    },
    ar: {
      lu_cat_sandwiches: 'ساندويتشات', lu_cat_grills: 'أرز ومشويات', lu_cat_salads: 'سلطات', lu_cat_drinks: 'مشروبات', lu_cat_desserts: 'حلويات',
      lu_no_menu: 'لا توجد وجبات متاحة اليوم', lu_no_menu_sub: 'لم يتم نشر قائمة اليوم بعد. تحقق لاحقًا.',
      lu_try_other: 'جرّب اسمًا أو فئة أو موردًا مختلفًا.', lu_items: '%1$s عناصر', lu_meals_today: 'قائمة اليوم',
      lu_order_placed_at: 'تم الطلب الساعة %1$s', lu_clear_search: 'مسح', lu_supplier: 'المورد', lu_x: '%1$s × %2$s',
      lu_filters_on: '%1$s موردين', lu_note_ph: 'مثال: بدون بصل، صوص إضافي…', Yesterday: 'أمس',
    },
    sa: { lu_no_menu: 'ما فيه وجبات متاحة اليوم', lu_try_other: 'جرّب اسم أو فئة أو مورّد ثاني.', Yesterday: 'أمس' },
  });

  const CATS = {
    sandwiches: { key: 'lu_cat_sandwiches', icon: 'lu_sandwich', g: ['#E8A25A', '#C4672E'] },
    grills: { key: 'lu_cat_grills', icon: 'lu_bowl', g: ['#D9754F', '#A3402A'] },
    salads: { key: 'lu_cat_salads', icon: 'lu_salad', g: ['#7FB069', '#4B644A'] },
    drinks: { key: 'lu_cat_drinks', icon: 'lu_cup', g: ['#6FA8C7', '#3A6E8F'] },
    desserts: { key: 'lu_cat_desserts', icon: 'lu_cake', g: ['#C98BB9', '#8C4F7D'] },
  };
  const SUP = [
    { id: 1, en: 'Al Romansiah', ar: 'الرومانسية', phone: '+966 11 456 7820', addr: { en: 'King Fahd Rd, Al Olaya, Riyadh', ar: 'طريق الملك فهد، العليا، الرياض' } },
    { id: 2, en: 'Green Bowl Kitchen', ar: 'مطبخ جرين بول', phone: '+966 11 233 9014', addr: { en: 'Tahlia St, Al Sulimaniyah, Riyadh', ar: 'شارع التحلية، السليمانية، الرياض' } },
    { id: 3, en: 'Shawarma House', ar: 'بيت الشاورما', phone: '+966 50 771 2245', addr: { en: 'Prince Turki St, Al Malqa, Riyadh', ar: 'شارع الأمير تركي، الملقا، الرياض' } },
    { id: 4, en: 'Brew & Bake', ar: 'برو آند بيك', phone: '+966 55 102 6638', addr: { en: 'Anas Bin Malik Rd, Al Yasmin, Riyadh', ar: 'طريق أنس بن مالك، الياسمين، الرياض' } },
  ];
  const PROD = [
    { id: 1, cat: 'sandwiches', sup: 3, price: 18, isNew: true, en: 'Chicken Shawarma', ar: 'شاورما دجاج', d: { en: 'Marinated chicken, garlic toum, pickles and fries wrapped in fresh saj bread.', ar: 'دجاج متبّل مع ثومية ومخلل وبطاطس ملفوف بخبز الصاج الطازج.' } },
    { id: 2, cat: 'sandwiches', sup: 3, price: 22, en: 'Beef Shawarma Plate', ar: 'صحن شاورما لحم', d: { en: 'Sliced beef shawarma with tahini, salad, hummus and Arabic bread.', ar: 'شاورما لحم مع طحينة وسلطة وحمص وخبز عربي.' } },
    { id: 3, cat: 'sandwiches', sup: 4, price: 24, en: 'Halloumi Croissant', ar: 'كرواسون حلوم', d: { en: 'Butter croissant with grilled halloumi, tomato, rocca and zaatar.', ar: 'كرواسون بالزبدة مع حلوم مشوي وطماطم وجرجير وزعتر.' } },
    { id: 4, cat: 'grills', sup: 1, price: 35, isNew: true, en: 'Chicken Kabsa', ar: 'كبسة دجاج', d: { en: 'Spiced basmati rice with half roasted chicken, daqoos sauce and salad.', ar: 'أرز بسمتي بالبهارات مع نصف دجاجة مشوية وصلصة دقوس وسلطة.' } },
    { id: 5, cat: 'grills', sup: 1, price: 42, en: 'Lamb Mandi', ar: 'مندي لحم', d: { en: 'Slow-cooked lamb over smoky mandi rice with roasted nuts.', ar: 'لحم مطهو ببطء على أرز مندي مدخّن مع مكسرات محمصة.' } },
    { id: 6, cat: 'grills', sup: 1, price: 38, en: 'Mixed Grill', ar: 'مشاوي مشكّلة', d: { en: 'Shish tawook, kofta and lamb tikka with grilled vegetables and rice.', ar: 'شيش طاووق وكفتة وتكة لحم مع خضار مشوية وأرز.' } },
    { id: 7, cat: 'salads', sup: 2, price: 26, en: 'Fattoush', ar: 'فتوش', d: { en: 'Crisp vegetables, toasted bread, sumac and pomegranate molasses.', ar: 'خضار مقرمشة مع خبز محمص وسماق ودبس رمان.' } },
    { id: 8, cat: 'salads', sup: 2, price: 32, isNew: true, en: 'Quinoa Power Bowl', ar: 'وعاء الكينوا', d: { en: 'Quinoa, avocado, chickpeas, roasted sweet potato and lemon-tahini dressing.', ar: 'كينوا وأفوكادو وحمص وبطاطا حلوة محمصة مع صوص الطحينة والليمون.' } },
    { id: 9, cat: 'salads', sup: 2, price: 29, en: 'Grilled Chicken Caesar', ar: 'سيزر بالدجاج المشوي', d: { en: 'Romaine, grilled chicken, parmesan and house caesar dressing.', ar: 'خس روماني ودجاج مشوي وبارميزان وصوص سيزر.' } },
    { id: 10, cat: 'drinks', sup: 4, price: 14, en: 'Spanish Latte', ar: 'سبانش لاتيه', d: { en: 'Double espresso with condensed milk, served iced or hot.', ar: 'إسبريسو مزدوج مع حليب مكثف، بارد أو ساخن.' } },
    { id: 11, cat: 'drinks', sup: 2, price: 16, en: 'Fresh Orange Juice', ar: 'عصير برتقال طازج', d: { en: 'Freshly squeezed oranges, no added sugar.', ar: 'برتقال معصور طازج بدون سكر مضاف.' } },
    { id: 12, cat: 'desserts', sup: 4, price: 19, isNew: true, en: 'Pistachio Kunafa', ar: 'كنافة بالفستق', d: { en: 'Crispy kunafa with cream cheese, pistachio and rose syrup.', ar: 'كنافة مقرمشة بالجبن الكريمي والفستق وشيرة الورد.' } },
  ];

  defineData('lunch', () => ({
    cart: [{ pid: 4, qty: 1 }],
    favs: [1, 7, 10],
    supSel: [],
    history: [
      { id: 'o3', ts: '2026-12-01T11:12', items: [{ pid: 1, qty: 2, price: 18 }, { pid: 11, qty: 1, price: 16 }] },
      { id: 'o2', ts: '2026-11-30T12:05', items: [{ pid: 5, qty: 1, price: 42 }, { pid: 10, qty: 1, price: 14 }] },
      { id: 'o1', ts: '2026-11-26T12:40', items: [{ pid: 8, qty: 1, price: 32 }] },
    ],
  }));

  const L = () => D('lunch');
  const nm = (o) => (isAr() ? o.ar : o.en);
  const prod = (id) => PROD.find(p => p.id === id);
  const sup = (id) => SUP.find(s => s.id === id);
  const products = () => (S.sim.empty ? [] : PROD);
  const cur = () => (isAr() ? 'ر.س' : 'SAR');
  const price = (v) => money(v, cur());
  const cartCount = () => L().cart.reduce((a, c) => a + c.qty, 0);
  const cartTotal = () => L().cart.reduce((a, c) => a + c.qty * prod(c.pid).price, 0);
  const isFav = (id) => L().favs.includes(id);
  const inCart = (id) => L().cart.some(c => c.pid === id);
  function addCart(pid, qty) { const c = L().cart.find(x => x.pid === pid); if (c) c.qty += qty; else L().cart.push({ pid, qty }); save(); }

  function img(p, size = 76, r = 18) {
    const c = CATS[p.cat];
    return `<div class="lu-img" style="width:${size}px;height:${size}px;border-radius:${r}px;background:linear-gradient(145deg,${c.g[0]},${c.g[1]})">${ic(c.icon, Math.round(size * 0.46), '', 1.6)}</div>`;
  }
  const star = (id, a = 'lu_fav') => `<button class="lu-star ${isFav(id) ? 'on' : ''}" data-a="${a}" data-p="${id}" aria-label="${t('my_favorite')}">${ic('star', 20, '', 1.9)}</button>`;

  injectCSS(`
    .lu-img { display:flex; align-items:center; justify-content:center; color:#fff; flex:none; position:relative; overflow:hidden; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08); }
    .lu-img::after { content:""; position:absolute; width:70%; height:70%; border-radius:50%; background:rgba(255,255,255,.12); right:-22%; top:-22%; }
    .lu-star { width:36px; height:36px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:var(--tx-3); flex:none; }
    .lu-star:hover { background:var(--muted-bg); }
    .lu-star.on { color:#E0A100; }
    .lu-star.on svg { fill:#F2B705; }
    .lu-card { display:flex; gap:14px; align-items:center; padding:12px; width:100%; text-align:start; }
    .lu-card .nm { font-size:15.5px; font-weight:700; line-height:20px; }
    .lu-card .pr { font-size:15px; font-weight:800; color:var(--pri); margin-top:6px; }
    .lu-tool { position:relative; }
    .lu-tool.on { background:var(--pri-soft); border-color:var(--pri-line); color:var(--pri); }
    .lu-tool .cnt { position:absolute; top:-5px; inset-inline-end:-5px; min-width:18px; height:18px; border-radius:9px; background:var(--pri); color:var(--on-pri); font-size:10.5px; font-weight:800; display:flex; align-items:center; justify-content:center; padding:0 5px; border:2px solid var(--bg); }
    .lu-pills { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
    .lu-pill { height:48px; border-radius:15px; border:1px solid var(--line); background:var(--surface); display:flex; align-items:center; gap:10px; padding:0 12px; font-size:13.5px; font-weight:700; }
    .lu-pill .tile { width:30px; height:30px; border-radius:10px; }
    .lu-row { display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid var(--line-2); }
    .lu-row:last-child { border-bottom:0; }
    .lu-hist { border:1px solid var(--line); border-radius:18px; padding:14px; background:var(--muted-bg); }
    .lu-total { display:flex; justify-content:space-between; align-items:center; padding:14px 16px; border-radius:16px; background:var(--pri-soft); color:var(--pri); font-weight:800; font-size:17px; }
    .lu-hero { position:relative; border-radius:24px; height:150px; display:flex; align-items:center; justify-content:center; overflow:hidden; }
    .lu-qty { display:inline-flex; align-items:center; gap:6px; background:var(--field); border-radius:16px; padding:4px; }
    .lu-qty button { width:44px; height:44px; border-radius:13px; display:flex; align-items:center; justify-content:center; color:var(--pri); background:var(--surface); box-shadow:var(--shadow-1); }
    .lu-qty button[disabled] { color:var(--tx-3); box-shadow:none; background:transparent; }
    .lu-qty span { min-width:32px; text-align:center; font-weight:800; font-size:18px; }
    .lu-sup-meta { display:flex; align-items:center; gap:6px; font-size:12.5px; color:var(--tx-2); margin-top:4px; }
    /* design-system pass: tighter cards, single-line quick links, edge fade on category chips */
    .lu-card { gap:12px; padding:10px; border-radius:var(--r-lg); }
    .lu-card .nm { font-size:15px; } .lu-card .pr { margin-top:4px; }
    .lu-pill { height:46px; font-size:13px; }
    .lu-pl { text-align:start; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0; }
    .lu-chips { -webkit-mask-image: linear-gradient(90deg, #000 86%, transparent); mask-image: linear-gradient(90deg, #000 86%, transparent); }
    [dir="rtl"] .lu-chips { -webkit-mask-image: linear-gradient(270deg, #000 86%, transparent); mask-image: linear-gradient(270deg, #000 86%, transparent); }
  `);

  /* ---------------- screen ---------------- */
  function filtered(p) {
    const q = (p.q || '').trim().toLowerCase(), sel = L().supSel;
    return products().filter(x => (!q || (x.en + ' ' + x.ar).toLowerCase().includes(q))
      && (!sel.length || sel.includes(x.sup))
      && (!p.cat || x.cat === p.cat));
  }

  Screens.Lunch = {
    group: 'Features', label: 'Lunch', bnav: '',
    render(p) {
      const cc = cartCount();
      const cartBtn = `<button class="iconbtn lu-tool" data-a="lu_cart" aria-label="${t('my_order')}">${ic('cart', 22)}${cc ? `<span class="cnt">${N(cc)}</span>` : ''}</button>`;
      const supOn = L().supSel.length > 0;
      // categories present in current search/supplier result (ignoring selected cat)
      const base = filtered(Object.assign({}, p, { cat: null }));
      const cats = Object.keys(CATS).filter(k => base.some(x => x.cat === k));
      const list = filtered(p);
      let content;
      if (!products().length) {
        content = C.empty({ icon: 'utensils', badge: 'clock', ghosts: ['plate', 'plate'], title: t('lu_no_menu'), sub: t('lu_no_menu_sub') });
      } else if (!list.length) {
        content = C.empty({ icon: 'search', badge: 'x', soft: true, ghosts: ['chip', 'plate'], title: t('no_results_found'), sub: t('lu_try_other') });
      } else {
        content = `<div class="col gap10">${list.map(x => `
          <div class="card click lu-card" data-a="lu_open" data-p="${x.id}">
            ${img(x, 64, 16)}
            <div class="f1">
              <div class="row gap6" style="align-items:flex-start"><div class="nm f1">${esc(nm(x))}</div></div>
              <div class="t-sm mt4">${esc(nm(sup(x.sup)))}</div>
              <div class="row gap8"><div class="pr num">${price(x.price)}</div>${x.isNew ? `<span style="margin-top:6px">${C.badge(t('is_new'), 'pri')}</span>` : ''}</div>
            </div>
            <div class="col" style="align-self:flex-start">${star(x.id)}</div>
          </div>`).join('')}</div>`;
      }
      return `${C.appbar({ title: t('lunch'), actions: cartBtn })}
      <div class="scroll pb-nav"><div class="pad">
        <div class="row gap10 mt4">
          <label class="search f1">${ic('search', 19, p.q ? 't-pri' : '')}<input id="luq" type="search" enterkeyhint="search" placeholder="${t('search_your_meal')}" value="${esc(p.q || '')}">${p.q ? `<button data-a="lu_clearq" aria-label="${t('lu_clear_search')}">${ic('x', 16)}</button>` : ''}</label>
          <button class="iconbtn boxed lu-tool ${supOn ? 'on' : ''}" style="width:48px;height:48px;border-radius:15px" data-a="lu_suppliers" aria-label="${t('filter_by_suppliers')}">${ic('lu_truck', 21)}${supOn ? `<span class="cnt">${N(L().supSel.length)}</span>` : ''}</button>
        </div>
        <div class="lu-pills mt12">
          <button class="lu-pill" data-a="lu_favs"><span class="tile" style="background:var(--warn-bg);color:var(--warn)">${ic('star', 17)}</span><span class="f1 lu-pl">${t('my_favorite')}</span><span class="t-xs">${N(L().favs.length)}</span></button>
          <button class="lu-pill" data-a="lu_history"><span class="tile">${ic('history', 17)}</span><span class="f1 lu-pl">${t('my_order_history')}</span></button>
        </div>
        ${products().length ? `<div class="chips lu-chips mt16">
          <button class="chip soft ${!p.cat ? 'on' : ''}" data-a="lu_cat" data-p="">${t('all')}</button>
          ${cats.map(k => `<button class="chip soft ${p.cat === k ? 'on' : ''}" data-a="lu_cat" data-p="${k}">${ic(CATS[k].icon, 16)}${t(CATS[k].key)}</button>`).join('')}
        </div>` : ''}
        ${products().length && list.length ? `<div class="sec-h" style="margin-top:18px"><div class="h3">${t('lu_meals_today')}</div><span class="t-xs">${t('lu_items', list.length)}</span></div>` : ''}
        ${content}${cartCount() ? `<div style="height:84px"></div>` : ``}
      </div></div>
      ${cc ? `<button class="fab" data-a="lu_cart">${ic('bag', 20)}<span>${t('my_order')}</span><span style="opacity:.85">· ${price(cartTotal())}</span></button>` : ''}`;
    },
    mount(root, p) {
      const q = root.querySelector('#luq');
      if (q) {
        let tm;
        q.addEventListener('input', () => {
          clearTimeout(tm);
          tm = setTimeout(() => { p.q = q.value; p.cat = null; const pos = q.selectionStart; refresh(); const n = curScreenEl().querySelector('#luq'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {} } }, 100);
        });
      }
    },
  };

  const P = () => (S.stack[S.stack.length - 1] || {}).p || {};
  A.lu_cat = (el, v) => { P().cat = v || null; refresh(); };
  A.lu_clearq = () => { P().q = ''; refresh(); };
  A.lu_fav = (el, id) => {
    id = +id; const f = L().favs;
    const i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.push(id);
    save(); refresh();
    if (el.closest('.ovl')) { el.classList.toggle('on', isFav(id)); }
  };

  /* ---------- product sheet ---------- */
  A.lu_open = (el, id) => {
    const x = prod(+id); let qty = 1, note = '';
    const body = () => `
      <div class="lu-hero" style="background:linear-gradient(145deg,${CATS[x.cat].g[0]},${CATS[x.cat].g[1]})">${ic(CATS[x.cat].icon, 72, '', 1.3).replace('class="ic', 'style="color:#fff" class="ic')}</div>
      <div class="row gap8 mt16" style="align-items:flex-start">
        <div class="f1"><div class="h2">${esc(nm(x))}</div></div>
        ${x.isNew ? C.badge(t('is_new'), 'pri') : ''}${star(x.id, 'lu_favSheet')}
      </div>
      ${x.d ? `<p class="t-sub mt8" style="display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${esc(nm(x.d))}</p>` : ''}
      <div class="card muted mt16" style="padding:12px 14px">
        <div class="kv"><span>${t('lu_supplier')}</span><span>${esc(nm(sup(x.sup)))}</span></div>
        <div class="kv"><span>${t('total_price').replace(':', '')}</span><span class="t-pri num">${price(x.price)}</span></div>
      </div>
      <div class="field-l">${ic('note', 16)}${t('note_to_restaurant')}</div>
      <div class="field ta"><textarea id="lunote" rows="2" placeholder="${t('lu_note_ph')}" style="min-height:64px">${esc(note)}</textarea></div>`;
    const foot = () => `<div class="lu-qty"><button id="luminus" ${qty <= 1 ? 'disabled' : ''} aria-label="-">${ic('minus', 20, '', 2.2)}</button><span id="luqv" class="num">${N(qty)}</span><button id="luplus" aria-label="+">${ic('plus', 20, '', 2.2)}</button></div>
      <button class="btn p f1" id="luadd">${ic('cart', 19)}<span id="luaddt">${t('add')} ${price(qty * x.price)}</span></button>`;
    const h = UI.sheet(C.sheet({ title: t('lunch'), body: body(), foot: foot() }), {
      mount(hh) {
        const upd = () => { hh.q('#luqv').textContent = N(qty); hh.q('#luaddt').textContent = `${t('add')} ${price(qty * x.price)}`; hh.q('#luminus').disabled = qty <= 1; };
        hh.q('#luminus').onclick = () => { if (qty > 1) { qty--; upd(); } };
        hh.q('#luplus').onclick = () => { qty++; upd(); };
        hh.q('#lunote').oninput = (e) => { note = e.target.value; };
        hh.q('#luadd').onclick = () => {
          addCart(x.id, qty); hh.close(true); refresh();
          UI.snack(`${N(qty)} ${esc(nm(x))} ${t('added_to_cart')}`, { action: t('view_cart_action'), onAction: () => A.lu_cart() });
        };
      },
    });
    A.lu_favSheet = (b, pid) => { A.lu_fav(b, pid); };
  };

  /* ---------- suppliers ---------- */
  A.lu_suppliers = () => {
    const sel = new Set(L().supSel);
    const list = S.sim.empty ? [] : SUP;
    const body = () => !list.length ? C.empty({ icon: 'lu_truck', compact: true, ghosts: ['row:store', 'row:store'], title: t('no_suppliers_yet'), sub: t('es_sup_msg') }) :
      `<div class="group">${list.map(s => `
        <button class="li" data-sup="${s.id}" style="align-items:flex-start">
          <span class="tile sm">${ic('store', 18)}</span>
          <span class="f1" style="text-align:start"><span class="b" style="font-size:15px">${esc(nm(s))}</span>
            <span class="lu-sup-meta">${ic('phone', 14)}<span dir="ltr">${s.phone}</span></span>
            <span class="lu-sup-meta">${ic('pin', 14)}${esc(nm(s.addr))}</span></span>
          <span class="cbx ${sel.has(s.id) ? 'on' : ''}" style="margin-top:8px">${sel.has(s.id) ? ic('check', 14, '', 3) : ''}</span>
        </button>`).join('')}</div>`;
    const allOn = () => list.length && sel.size === list.length;
    const right = () => list.length ? `<button class="row gap8 t-sm b" id="lusall" style="margin-inline-end:8px;color:var(--tx)"><span class="cbx ${allOn() ? 'on' : ''}">${allOn() ? ic('check', 14, '', 3) : ''}</span>${t('select_all')}</button>` : '';
    const html = () => C.sheet({ title: t('filter_by_suppliers'), right: right(), body: body(), foot: `<button class="btn o f1" id="ludisc">${t('discard')}</button><button class="btn p f1" id="luapply">${t('apply')}</button>` });
    const h = UI.sheet(html(), {
      mount(hh) {
        hh.el.querySelectorAll('[data-sup]').forEach(b => b.onclick = () => { const id = +b.dataset.sup; sel.has(id) ? sel.delete(id) : sel.add(id); hh.set(html()); });
        const sa = hh.q('#lusall'); if (sa) sa.onclick = () => { if (allOn()) sel.clear(); else list.forEach(s => sel.add(s.id)); hh.set(html()); };
        hh.q('#luapply').onclick = () => { L().supSel = [...sel]; save(); hh.close(true); P().cat = null; refresh(); };
        hh.q('#ludisc').onclick = () => { L().supSel = []; save(); hh.close(true); refresh(); };
      },
    });
  };

  /* ---------- favourites ---------- */
  A.lu_favs = () => {
    const html = () => {
      const favs = L().favs.map(prod).filter(Boolean);
      const body = !favs.length ? C.empty({ icon: 'star', badge: 'heart', compact: true, ghosts: ['row:star', 'plate'], title: t('no_favorites_yet'), sub: t('es_fav_msg') }) :
        `<div>${favs.map(x => `
          <div class="lu-row">
            ${img(x, 60, 16)}
            <div class="f1"><div class="b" style="font-size:14.5px">${esc(nm(x))}</div><div class="t-xs mt4">${esc(nm(sup(x.sup)))}</div><div class="b t-pri mt4 num" style="font-size:13.5px">${price(x.price)}</div></div>
            ${inCart(x.id) ? `<button class="btn sm s dis" disabled style="padding:0 12px">${ic('check', 16, '', 2.4)}${t('added')}</button>` : `<button class="btn sm p" data-fadd="${x.id}" style="padding:0 12px">${ic('plus', 16, '', 2.4)}${t('add_to_cart')}</button>`}
            <button class="lu-star on" data-funfav="${x.id}" aria-label="${t('my_favorite')}">${ic('star', 20, '', 1.9)}</button>
          </div>`).join('')}</div>`;
      const right = favs.length ? `<button class="btn g" id="luclear" style="height:36px;padding:0 10px;color:var(--err)">${t('clear_favorites')}</button>` : '';
      return C.sheet({ title: t('my_favorite'), right, body });
    };
    UI.sheet(html(), {
      mount(hh) {
        hh.el.querySelectorAll('[data-fadd]').forEach(b => b.onclick = () => { addCart(+b.dataset.fadd, 1); hh.set(html()); refresh(); });
        hh.el.querySelectorAll('[data-funfav]').forEach(b => b.onclick = () => { L().favs = L().favs.filter(i => i !== +b.dataset.funfav); save(); hh.set(html()); refresh(); });
        const c = hh.q('#luclear');
        if (c) c.onclick = () => UI.dialog({
          icon: 'star', tone: 'warn', title: t('clear_favorites'), msg: t('are_you_sure_you_want_to_clear_all_favorites'), ok: t('clear'), cancel: t('cancel'), danger: true,
          onOk: () => { L().favs = []; save(); hh.set(html()); refresh(); },
        });
      },
    });
  };

  /* ---------- cart / my order ---------- */
  A.lu_cart = () => {
    const html = (busy) => {
      const cart = L().cart;
      if (!cart.length) return C.sheet({ title: t('my_order'), body: C.empty({ icon: 'bag', badge: 'plus', compact: true, ghosts: ['plate', 'row:utensils'], title: t('no_new_orders_today'), sub: t('es_cart_msg') }) });
      const body = `<div>${cart.map(c => { const x = prod(c.pid); return `
        <div class="lu-row">
          ${img(x, 52, 14)}
          <div class="f1"><div class="b" style="font-size:14.5px">${esc(nm(x))}</div><div class="t-xs mt4 num">${price(x.price)}</div></div>
          <div class="qty"><button data-cq="${x.id}" data-d="-1" ${c.qty <= 1 ? 'disabled style="color:var(--tx-3)"' : ''} aria-label="-">${ic('minus', 16, '', 2.4)}</button><span class="num">${N(c.qty)}</span><button data-cq="${x.id}" data-d="1" aria-label="+">${ic('plus', 16, '', 2.4)}</button></div>
          <button class="iconbtn" style="width:36px;height:36px;color:var(--err)" data-cdel="${x.id}" aria-label="${t('delete')}">${ic('trash', 18)}</button>
        </div>`; }).join('')}</div>
        <div class="lu-total mt16"><span>${t('total_price')}</span><span class="num">${price(cartTotal())}</span></div>`;
      return C.sheet({ title: t('my_order'), sub: t('lu_items', cartCount()), body, foot: `<button class="btn p full" id="luorder" ${busy ? 'disabled' : ''}>${busy ? '<span class="spin"></span>' : ic('send', 18, 'flip')}${t('order_now')}</button>` });
    };
    UI.sheet(html(), {
      mount(hh) {
        hh.el.querySelectorAll('[data-cq]').forEach(b => b.onclick = () => { const c = L().cart.find(i => i.pid === +b.dataset.cq); c.qty = Math.max(1, c.qty + +b.dataset.d); save(); hh.set(html()); refresh(); });
        hh.el.querySelectorAll('[data-cdel]').forEach(b => b.onclick = () => { L().cart = L().cart.filter(i => i.pid !== +b.dataset.cdel); save(); hh.set(html()); refresh(); });
        const o = hh.q('#luorder');
        if (o) o.onclick = async () => {
          o.innerHTML = `<span class="spin"></span>${t('order_now')}`; o.disabled = true; hh.locked = true;
          await wait(1100);
          const items = L().cart.map(c => ({ pid: c.pid, qty: c.qty, price: prod(c.pid).price }));
          L().history.unshift({ id: 'o' + Date.now(), ts: TODAY() + 'T' + String(NOW().getHours()).padStart(2, '0') + ':' + String(NOW().getMinutes()).padStart(2, '0'), items });
          L().cart = []; save(); hh.locked = false; hh.close(true); refresh();
          UI.snack(t('your_order_has_been_placed_successfully'));
        };
      },
    });
  };

  /* ---------- history ---------- */
  A.lu_history = () => {
    const hist = L().history;
    let body;
    if (!hist.length) body = C.empty({ icon: 'history', badge: 'bag', ghosts: ['row:bag', 'row:utensils'], title: t('no_previous_orders_yet'), sub: t('es_hist_msg') });
    else {
      const td = TODAY(), yd = iso(new Date(NOW().getTime() - 864e5));
      const groups = {};
      hist.forEach(o => { const d = o.ts.slice(0, 10); (groups[d] = groups[d] || []).push(o); });
      body = Object.keys(groups).sort().reverse().map(d => `
        <div class="eyebrow" style="margin-top:14px">${d === td ? t('Today') : d === yd ? t('Yesterday') : fmtDate(d, 'short')}</div>
        <div class="col gap10">${groups[d].map(o => { const tot = o.items.reduce((a, i) => a + i.qty * i.price, 0); const [hh, mm] = o.ts.slice(11).split(':'); return `
          <div class="lu-hist">
            <div class="row sb"><span class="t-xs">${t('lu_order_placed_at', fmtTime(new Date(2026, 0, 1, +hh, +mm)))}</span></div>
            <div class="col gap6 mt8">${o.items.map(i => `<div class="row gap8" style="font-size:14px"><span class="badge neu num">${N(i.qty)} ×</span><span class="f1">${esc(nm(prod(i.pid)))}</span><span class="t-xs num">${price(i.price * i.qty)}</span></div>`).join('')}</div>
            <div class="divider" style="margin:12px 0"></div>
            <div class="row sb"><div><div class="t-xs">${t('total_price')}</div><div class="b t-pri num" style="font-size:17px">${price(tot)}</div></div>
              <button class="btn sm s" data-reorder="${o.id}">${ic('refresh', 16)}${t('re_order')}</button></div>
          </div>`; }).join('')}</div>`).join('');
    }
    UI.sheet(C.sheet({ title: t('my_order_history'), body }), {
      full: true,
      mount(hh) {
        hh.el.querySelectorAll('[data-reorder]').forEach(b => b.onclick = () => {
          const o = L().history.find(x => x.id === b.dataset.reorder);
          o.items.forEach(i => addCart(i.pid, i.qty));
          hh.close(true); refresh();
          UI.snack(t('order_reordered_successfully'), { action: t('view_cart_action'), onAction: () => A.lu_cart() });
        });
      },
    });
  };
})();
