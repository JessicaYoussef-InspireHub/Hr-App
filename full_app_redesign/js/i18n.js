/* ============================================================
   i18n — real app strings (strings.js) + prototype-only strings.
   t(key, ...args)  → localized string (supports %1$s %1$d %.2f %s %d)
   N(x)             → number/str with Arabic-Indic digits in ar / sa
   fmtDate(date, style) / fmtTime(date) / monthName(i) / dayShort(i)
   Locales: 'en' | 'ar' (Arabic, Egypt) | 'sa' (Arabic, Saudi)
   ============================================================ */
(function () {
  /* Strings the redesign adds (new UI copy) or that are hard-coded / plurals in the app. 'sa' falls back to 'ar'. */
  const EXTRA = {
    en: {
      proto_exit: 'The app would close here (system Back on a root screen).',
      // plurals "check_out_confirmation" in the app (quantity = whole worked hours, value = %1$.2f)
      check_out_confirmation_one: 'Total worked time: %1$.2f hour\n\nAre you sure you want to check out?',
      check_out_confirmation_other: 'Total worked time: %1$.2f hours\n\nAre you sure you want to check out?',
      view_cart_action: 'View Cart', user_fallback: 'User', all_label: 'All',
      scan_title: 'Connect to your workspace', scan_sub: 'Scan the QR code provided by your HR team to link this device.',
      camera_hint: 'Camera access is needed to scan', or_enter_manually: 'OR ENTER MANUALLY', company_info_ph: 'Paste your company code',
      no_code_help: "Don't have a code? Ask your HR administrator.", step_of: 'Step %1$s of %2$s',
      welcome_back: 'Welcome back', sign_in_sub: 'Sign in with your work account to continue.', workspace_connected: 'Workspace connected',
      credentials_note: 'Use the email and password provided by your HR team.', wrong_workspace: 'Wrong workspace?',
      email_ph: 'name@company.com', password_ph: 'Enter your password', point_camera: 'Point your camera at the QR code',
      scanning: 'Scanning…', app_security: 'App security', protection_sub: 'Add a lock to keep your attendance and personal data safe on this device.',
      fp_desc: 'Unlock instantly with your fingerprint', pin_desc: 'Create a 4-digit code to unlock the app', fast: 'FAST',
      register_fingerprint: 'Register fingerprint', tap_sensor: 'Tap the sensor icon to begin', try_again: 'Try again', continue: 'Continue',
      choose_another_method: 'Choose another method', pins_match: 'PINs match', app_locked: 'App locked', change_protection: 'Change protection',
      place_finger: 'Touch the fingerprint sensor', fp_sim_ok: 'Simulate success', fp_sim_fail: 'Simulate failure', cancel_upper: 'Cancel',
      current_method: 'Current method', method_none: 'None', protected_with: 'The app asks for your %1$s every time it opens.',
      not_protected: 'Your app is not protected', your_app_is_protected: 'Your app is protected',
      working_today: "Today's attendance", this_week: 'This week', last_action: 'Last action', tap_to_check_in: 'Tap to check in', tap_to_check_out: 'Tap to check out',
      you_are_inside: 'You are inside the company range', locating: 'Locating you…', fix_location: 'Fix location',
      quick_access: 'Quick access', see_all: 'See all', open: 'Open', remaining_short: 'remaining', minutes_short: 'min',
      demo_notice: 'Prototype — sample data only', no_change: 'No changes', refreshed: 'Configurations refreshed',
      language_applied: 'Language changed', theme_dark: 'Dark mode on', theme_light: 'Dark mode off', reminders_on: 'Reminder enabled', reminders_off: 'Reminder turned off',
      unread: 'New', mark_seen_hint: 'New items are marked until you leave this screen.', version_label: 'Version',
      initials_hint: 'Profile', simulate_push: 'Simulate push', update_sim: 'Update available', company_name_demo: 'InspireHub Demo Co.',
      sync_offline_queue: 'Back online — queued action sent', allowed_distance: 'Allowed distance: %1$s m',
      hours_short: 'h', min_short: 'm', settings_hint: 'Reminders, language, security & account',
      tap_day_to_request: 'Tap a day to request time off', expected: 'Expected', worked: 'Worked',
      new_badge: 'New', step_done: 'Done', camera_sim: 'Simulated camera', scan_success: 'QR code recognised',
      days_ago: '%1$d days ago', // plurals "days_ago" in the app
    },
    ar: {
      proto_exit: 'هنا سيتم إغلاق التطبيق (زر الرجوع في الشاشة الرئيسية).',
      // plurals "check_out_confirmation" in the app: one / two / other (same text)
      check_out_confirmation_one: 'إجمالي وقت العمل: %1$.2f ساعة\n\nهل أنت متأكد من تسجيل الانصراف؟',
      check_out_confirmation_two: 'إجمالي وقت العمل: %1$.2f ساعة\n\nهل أنت متأكد من تسجيل الانصراف؟',
      check_out_confirmation_other: 'إجمالي وقت العمل: %1$.2f ساعة\n\nهل أنت متأكد من تسجيل الانصراف؟',
      view_cart_action: 'عرض السلة', user_fallback: 'مستخدم', all_label: 'الكل',
      scan_title: 'اتصل بمساحة عملك', scan_sub: 'امسح رمز QR الذي قدّمه فريق الموارد البشرية لربط هذا الجهاز.',
      camera_hint: 'يلزم الوصول إلى الكاميرا للمسح', or_enter_manually: 'أو أدخله يدويًا', company_info_ph: 'الصق رمز شركتك',
      no_code_help: 'ليس لديك رمز؟ تواصل مع مسؤول الموارد البشرية.', step_of: 'الخطوة %1$s من %2$s',
      welcome_back: 'مرحبًا بعودتك', sign_in_sub: 'سجّل الدخول بحساب العمل للمتابعة.', workspace_connected: 'تم ربط مساحة العمل',
      credentials_note: 'استخدم البريد الإلكتروني وكلمة المرور المقدّمين من فريق الموارد البشرية.', wrong_workspace: 'مساحة عمل خاطئة؟',
      email_ph: 'name@company.com', password_ph: 'أدخل كلمة المرور', point_camera: 'وجّه الكاميرا نحو رمز QR',
      scanning: 'جارٍ المسح…', app_security: 'أمان التطبيق', protection_sub: 'أضف قفلًا لحماية بيانات الحضور والبيانات الشخصية على هذا الجهاز.',
      fp_desc: 'افتح التطبيق فورًا ببصمتك', pin_desc: 'أنشئ رمزًا من 4 أرقام لفتح التطبيق', fast: 'سريع',
      register_fingerprint: 'تسجيل البصمة', tap_sensor: 'اضغط على أيقونة المستشعر للبدء', try_again: 'حاول مرة أخرى', continue: 'متابعة',
      choose_another_method: 'اختر طريقة أخرى', pins_match: 'الرمزان متطابقان', app_locked: 'التطبيق مقفل', change_protection: 'تغيير الحماية',
      place_finger: 'المس مستشعر البصمة', fp_sim_ok: 'محاكاة النجاح', fp_sim_fail: 'محاكاة الفشل', cancel_upper: 'إلغاء',
      current_method: 'الطريقة الحالية', method_none: 'بدون', protected_with: 'يطلب التطبيق %1$s في كل مرة يُفتح فيها.',
      not_protected: 'تطبيقك غير محمي', your_app_is_protected: 'تطبيقك محمي',
      working_today: 'حضور اليوم', this_week: 'هذا الأسبوع', last_action: 'آخر إجراء', tap_to_check_in: 'اضغط لتسجيل الحضور', tap_to_check_out: 'اضغط لتسجيل الانصراف',
      you_are_inside: 'أنت داخل نطاق الشركة', locating: 'جارٍ تحديد موقعك…', fix_location: 'إصلاح الموقع',
      quick_access: 'وصول سريع', see_all: 'عرض الكل', open: 'فتح', remaining_short: 'متبقٍ', minutes_short: 'د',
      demo_notice: 'نموذج أولي — بيانات تجريبية فقط', no_change: 'لا توجد تغييرات', refreshed: 'تم تحديث الإعدادات',
      language_applied: 'تم تغيير اللغة', theme_dark: 'تم تفعيل الوضع الداكن', theme_light: 'تم إيقاف الوضع الداكن', reminders_on: 'تم تفعيل التذكير', reminders_off: 'تم إيقاف التذكير',
      unread: 'جديد', mark_seen_hint: 'تظل العناصر الجديدة مميزة حتى تغادر هذه الشاشة.', version_label: 'الإصدار',
      initials_hint: 'الملف الشخصي', simulate_push: 'محاكاة إشعار', update_sim: 'يتوفر تحديث', company_name_demo: 'شركة إنسباير هب التجريبية',
      sync_offline_queue: 'عاد الاتصال — تم إرسال الإجراء المحفوظ', allowed_distance: 'المسافة المسموحة: %1$s م',
      hours_short: 'س', min_short: 'د', settings_hint: 'التذكيرات واللغة والأمان والحساب',
      tap_day_to_request: 'اضغط على يوم لطلب إجازة', expected: 'المتوقع', worked: 'المنجز',
      // plurals "days_ago" in the app: two / few (3–10) / many (11+)
      days_ago_two: 'منذ يومين', days_ago_few: 'منذ %1$d أيام', days_ago: 'منذ %1$d يومًا',
      new_badge: 'جديد', step_done: 'تم', camera_sim: 'كاميرا محاكاة', scan_success: 'تم التعرف على رمز QR',
    },
    sa: {
      check_out_confirmation_one: 'إجمالي ساعات الدوام: %1$.2f ساعة\n\nمتأكد تبغى تسجّل انصراف؟',
      check_out_confirmation_two: 'إجمالي ساعات الدوام: %1$.2f ساعة\n\nمتأكد تبغى تسجّل انصراف؟',
      check_out_confirmation_other: 'إجمالي ساعات الدوام: %1$.2f ساعة\n\nمتأكد تبغى تسجّل انصراف؟',
      welcome_back: 'هلا فيك من جديد', try_again: 'جرّب مرة ثانية', scan_title: 'اربط جوالك بشركتك',
      no_code_help: 'ما عندك رمز؟ كلّم مسؤول الموارد البشرية.',
    },
  };
  const EXT = { en: {}, ar: {}, sa: {} };
  window.addStrings = function (obj) { for (const l in obj) Object.assign(EXT[l] || (EXT[l] = {}), obj[l]); };

  const L = () => (window.S && S.lang) || 'en';
  const isAr = () => L() !== 'en';
  window.isAr = isAr;

  function lookup(key) {
    const l = L(), ST = window.STR || {};
    const chain = l === 'sa' ? ['sa', 'ar', 'en'] : l === 'ar' ? ['ar', 'en'] : ['en'];
    for (const c of chain) {
      if (EXT[c] && EXT[c][key] != null) return EXT[c][key];
      if (EXTRA[c] && EXTRA[c][key] != null) return EXTRA[c][key];
      if (ST[c] && ST[c][key] != null) return ST[c][key];
    }
    return key;
  }
  function fmt(s, args) {
    let i = 0;
    return s.replace(/%(?:(\d+)\$)?(\.\d+)?([sdf])/g, (m, pos, prec, type) => {
      const v = args[pos ? pos - 1 : i++];
      if (v == null) return '';
      if (type === 'f' && prec) return N(Number(v).toFixed(+prec.slice(1)));
      return N(v);
    });
  }
  window.t = function (key, ...args) {
    const s = lookup(key);
    return args.length ? fmt(s, args) : s;
  };
  const AD = '٠١٢٣٤٥٦٧٨٩';
  window.N = function (x) {
    const s = String(x);
    return isAr() ? s.replace(/[0-9]/g, d => AD[d]).replace(/\./g, '٫') : s;
  };
  const loc = () => (isAr() ? 'ar-EG-u-ca-gregory-nu-arab' : 'en-GB');
  window.fmtDate = function (d, style = 'long') {
    d = toD(d);
    const o = style === 'long' ? { day: 'numeric', month: 'long', year: 'numeric' }
      : style === 'short' ? { day: 'numeric', month: 'short', year: 'numeric' }
      : style === 'dm' ? { day: 'numeric', month: 'short' }
      : style === 'my' ? { month: 'long', year: 'numeric' }
      : style === 'wd' ? { weekday: 'long' }
      : style === 'wds' ? { weekday: 'short' }
      : style === 'full' ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : style === 'num' ? null : { day: 'numeric', month: 'long', year: 'numeric' };
    if (!o) return N(`${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`);
    return new Intl.DateTimeFormat(loc(), o).format(d);
  };
  window.fmtTime = function (d) {
    if (d == null) return '-- : --';
    d = toD(d);
    return new Intl.DateTimeFormat(isAr() ? 'ar-EG-u-nu-arab' : 'en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
  };
  window.fmtHM = function (hours) { // 7.53 → "7h 32m"
    const h = Math.floor(hours), m = Math.round((hours - h) * 60);
    return isAr() ? N(`${h} ${t('hours_short')} ${m} ${t('min_short')}`) : `${h}${t('hours_short')} ${m}${t('min_short')}`;
  };
  window.monthName = (i, y = 2026) => new Intl.DateTimeFormat(loc(), { month: 'long' }).format(new Date(y, i, 1));
  window.dayShortKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  window.dayLongKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  window.toD = function (d) { if (d instanceof Date) return d; if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); } return new Date(d); };
  window.iso = function (d) { d = toD(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  window.money = function (v, cur = 'SAR', pos = 'after') { const n = N(Number(v).toFixed(2)); return pos === 'before' ? `${cur} ${n}` : `${n} ${cur}`; };
})();
