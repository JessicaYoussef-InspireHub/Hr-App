/* ==========================================================================
   Inspect Mode: a Figma-like inspector for this prototype.

   • Toggle with the "Inspect" button (bottom-left) or the I key.
   • While on: click any element inside the phone to select it, hover to preview,
     Alt+click to use the prototype normally, Esc to deselect / leave,
     ↑ parent, ↓ first child, ← → siblings.
   • Shows three clearly separated kinds of values:
       CSS      the actual computed HTML/CSS value in the mockup (measured live)
       COMPOSE  a recommended, responsive Jetpack Compose equivalent (never an Android fact)
       ANDROID  a value verified by reading the existing Kotlin source (read-only)
   • Purely additive: it reads computed styles and draws its own overlay outside
     the phone. With Inspect Mode off, every listener returns immediately.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Verified Android source data (read-only inspection of the app code).
        Only facts read from these files are listed here.
     ------------------------------------------------------------------------ */
  const SRC_THEME = 'ui/theme/Theme.kt + Color.kt, via appColors() in AppColors.kt';
  // colorScheme slot → [hex, constant used in Theme.kt]
  const ANDROID_SCHEME = {
    light: {
      tertiary: ['#4B644A', 'Light_Main_color'], onBackground: ['#000000', 'Color.Black'], onSecondary: ['#FFFFFF', 'Color.White'],
      onSecondaryContainer: ['#000000', 'Color.Black'], onTertiaryContainer: ['#FFFFFF', 'Color.White'],
      surfaceVariant: ['#F5F5F5', 'lightWeekendAndPublicColor'], inverseOnSurface: ['#CCCCCC', 'Color.LightGray'], surface: ['#CCCCCC', 'Color.LightGray'],
      surfaceTint: ['#9E9E9E', 'Medium_grey'], surfaceDim: ['#E0E0E0', 'lightBottomSheetGray'], error: ['#FF0000', 'Color.Red'], onSurface: ['#888888', 'Color.Gray'],
      surfaceContainerHigh: ['#F2F2F2', 'Light_Lunch_card'], inversePrimary: ['#DFF4D9', 'Light_green'], scrim: ['#2E7D32', 'Dark_green'],
      onErrorContainer: ['#F0AD4E', 'Dark_yellow'], errorContainer: ['#FFF3CD', 'Light_yellow'], surfaceContainer: ['#4CAF50', 'PresentColor'],
      surfaceContainerHighest: ['#E53935', 'AbsentColor'], surfaceContainerLow: ['#FF9800', 'LateColor'], outline: ['#2196F3', 'AlertPermission'],
      onSurfaceVariant: ['#E0E0E0', 'lightBottomSheetGray'], surfaceBright: ['#F5F5F5', 'lightWeekendAndPublicColor'], inverseSurface: ['#CCCCCC', 'Color.LightGray'],
      surfaceContainerLowest: ['#CCCCCC', 'Color.LightGray'], onError: ['#C084FC', 'workHoursColor'],
    },
    dark: {
      tertiary: ['#B7F73E', 'Dark_Main_color'], onBackground: ['#FFFFFF', 'Color.White'], onSecondary: ['#000000', 'Color.Black'],
      onSecondaryContainer: ['#000000', 'Color.Black'], onTertiaryContainer: ['#FFFFFF', 'Color.White'],
      surfaceVariant: ['#1C1C1C', 'darkWeekendAndPublicColor'], inverseOnSurface: ['#CCCCCC', 'Color.LightGray'], surface: ['#5E5D5D', 'Dark_grey'],
      surfaceTint: ['#5E5D5D', 'Dark_grey'], surfaceDim: ['#5E5D5D', 'Dark_grey'], error: ['#FF0000', 'Color.Red'], onSurface: ['#888888', 'Color.Gray'],
      surfaceContainerHigh: ['#2D2C2C', 'Dark_Lunch_card'], inversePrimary: ['#DFF4D9', 'Light_green'], scrim: ['#2E7D32', 'Dark_green'],
      onErrorContainer: ['#F0AD4E', 'Dark_yellow'], errorContainer: ['#FFF3CD', 'Light_yellow'], surfaceContainer: ['#4CAF50', 'PresentColor'],
      surfaceContainerHighest: ['#E53935', 'AbsentColor'], surfaceContainerLow: ['#FF9800', 'LateColor'], outline: ['#2196F3', 'AlertPermission'],
      onSurfaceVariant: ['#FFFFFF', 'Color.White'], surfaceContainerLowest: ['#FFFFFF', 'Color.White'], surfaceBright: ['#2D2C2C', 'Dark_Lunch_card'],
      inverseSurface: ['#1C1C1C', 'darkWeekendAndPublicColor'], onError: ['#C084FC', 'workHoursColor'],
    },
  };
  // appColors() property name for a colorScheme slot (AppColors.kt)
  const APP_COLOR_NAME = { tertiary: 'tertiaryColor', onBackground: 'onBackgroundColor', onSecondary: 'onSecondaryColor', surface: 'surfaceColor' };
  const appColorName = (slot) => APP_COLOR_NAME[slot] || slot;

  const ANDROID_TYPE = 'Type.kt defines only bodyLarge = FontFamily.Default, Normal, 16.sp, lineHeight 24.sp, letterSpacing 0.5.sp; the project has no res/font folder, so the app currently renders with the system font (Roboto), not Inter.';

  // Mockup element → existing Compose component, with values read from the Kotlin files.
  // Most specific selectors first. The mockup is a redesign, so its CSS may differ from these.
  const ANDROID_COMPONENTS = [
    { sel: '.bnav .bn-center', file: 'bottom_app_bar/BottomAppBar.kt', fn: 'BottomBar → centre Profile button', props: [
      ['Size', '58.dp, CircleShape'], ['Offset', 'offset(y = (-30).dp)'], ['Background', 'selected → appColors().tertiaryColor, else onBackgroundColor'],
      ['Border', '4.dp, appColors().onSecondaryColor, CircleShape'], ['Content', 'EmployeeImage(padding 7.dp, clip CircleShape), fallback Icons.Default.Person 29.dp tinted onSecondaryColor'], ['Click', 'navigate("ProfileScreen") { launchSingleTop = true }'] ] },
    { sel: '.bnav', file: 'bottom_app_bar/BottomAppBar.kt', fn: 'BottomBar', props: [
      ['Container', 'Box fillMaxWidth().height(78.dp).background(appColors().onSecondaryColor)'], ['Items row', 'Row fillMaxWidth().height(68.dp).padding(horizontal = 5.dp), CenterVertically, 5 × weight(1f)'],
      ['Top divider', '1.dp, appColors().inverseOnSurface, offset(y = 5.dp)'], ['Item colors', 'selected = tertiaryColor, unselected = onBackgroundColor'],
      ['Icons', 'Home, BeachAccess, Person (centre), Notifications, AccessTime (Icons.Default)'] ] },
    { sel: '.dr-prof .avatar', file: 'drawer/ProfileDrawer.kt', fn: 'ProfileDrawer → avatar', props: [
      ['Size', '55.dp, clip(CircleShape)'], ['Background', 'appColors().onSecondaryColor'], ['Border', '3.dp, appColors().tertiaryColor, CircleShape'],
      ['Content', 'EmployeeImage(padding 3.dp, clip CircleShape), fallback GeneralIcon(Icons.Default.Person, tint tertiaryColor, fillMaxSize)'] ] },
    { sel: '.dr-prof', file: 'drawer/ProfileDrawer.kt', fn: 'ProfileDrawer', props: [
      ['Container', 'Row fillMaxWidth().background(onSecondaryColor).padding(start = 28.dp, end = 8.dp).padding(vertical = 24.dp)'],
      ['Arrangement', 'Arrangement.SpaceBetween, CenterVertically'], ['Avatar → text', 'Spacer(width = 20.dp)'],
      ['Name', 'first name, 17.sp, FontWeight.Bold, appColors().tertiaryColor'], ['Email', '12.sp, appColors().onBackgroundColor'],
      ['Below', 'MyDivider(thickness = 1, horizontalPadding = 15, onBackgroundColor alpha 0.6f)'] ] },
    { sel: '.dlg .d-ic svg', file: 'MyDialog.kt', fn: 'MyDialog → icon', props: [['Icon', 'icon parameter (default Icons.Default.Close), size(35.dp), tint appColors().tertiaryColor, contentDescription = title']] },
    { sel: '.dlg .d-ic', file: 'MyDialog.kt', fn: 'MyDialog → icon badge (above the title)', props: [
      ['Size / shape', 'Box size(55.dp), clip(CircleShape)'], ['Background', 'appColors().tertiaryColor.copy(alpha = 0.12f)'], ['Content', 'Icon 35.dp, tint tertiaryColor, contentAlignment = Center'], ['Click', 'clickable(enabled = !isLoading) { onDismiss() }'] ] },
    { sel: '.dlg .d-t', file: 'MyDialog.kt', fn: 'MyDialog → title', props: [['Text', '25.sp, FontWeight.Bold, appColors().tertiaryColor'], ['Layout', 'below the icon badge, in a Column with Arrangement.Center, CenterHorizontally']] },
    { sel: '.dlg .d-m', file: 'MyDialog.kt', fn: 'MyDialog → subtitle', props: [['Text', '17.sp, FontWeight.Normal, appColors().onBackgroundColor']] },
    { sel: '.dlg .d-f .btn.p', file: 'Buttons.kt', fn: 'SmallButtons → confirm Button', props: [
      ['Colors', 'containerColor = tertiaryColor, contentColor = onSecondaryColor'], ['Shape', 'RoundedCornerShape(10.dp)'], ['Text', '15.sp, FontWeight.SemiBold'] ] },
    { sel: '.dlg .d-f .btn', file: 'Buttons.kt', fn: 'SmallButtons → dismiss Button', props: [
      ['Colors', 'containerColor = inverseOnSurface, contentColor = onSecondaryContainer'], ['Shape', 'RoundedCornerShape(12.dp)'], ['Text', '15.sp, FontWeight.SemiBold'], ['Gap', 'Spacer(width = 8.dp) after confirm'] ] },
    { sel: '.dlg', file: 'MyDialog.kt', fn: 'MyDialog (Material3 AlertDialog)', props: [
      ['Container', 'containerColor = appColors().surfaceVariant'], ['Header', '55.dp circular icon badge (tertiary 12% alpha, icon 35.dp) above the 25.sp Bold tertiaryColor title, centred'], ['Subtitle', '17.sp Normal onBackgroundColor'], ['Buttons', 'SmallButtons (Buttons.kt)'] ] },
    { sel: '.pf-hero .pf-chip', file: 'profile/components/HeaderCard.kt', fn: 'HeaderChip', props: [
      ['Shape', 'clip(RoundedCornerShape(50))'], ['Background', 'contentColor.copy(alpha = 0.14f)'], ['Padding', 'padding(horizontal = 12.dp, vertical = 6.dp)'],
      ['Spacing', 'Arrangement.spacedBy(6.dp), CenterVertically'], ['Icon', '14.dp (AccountTree / Badge), tint contentColor'], ['Text', '12.sp, SemiBold, maxLines 1, Ellipsis'] ] },
    { sel: '.pf-hero .pf-chips', file: 'profile/components/HeaderCard.kt', fn: 'HeaderCard → chips Row', props: [['Arrangement', 'spacedBy(8.dp, Alignment.CenterHorizontally)'], ['Above', 'Spacer(height = 16.dp)'], ['Department chip', 'Modifier.weight(1f, fill = false)']] },
    { sel: '.pf-hero .pf-av', file: 'profile/components/HeaderCard.kt', fn: 'ProfileAvatar', props: [
      ['Size', '100.dp, CircleShape'], ['Ring', 'contentColor.copy(alpha = 0.22f), padding(5.dp)'], ['Inner', 'clip(CircleShape).background(contentColor)'],
      ['Image', 'EmployeeImage → AsyncImage, ContentScale.Crop'], ['Fallback', 'initials, 30.sp, Bold, tertiaryColor'] ] },
    { sel: '.pf-hero .pf-name', file: 'profile/components/HeaderCard.kt', fn: 'HeaderCard → name', props: [['Text', '20.sp, FontWeight.Bold, contentColor (onSecondaryColor), TextAlign.Center'], ['Above', 'Spacer(height = 14.dp)']] },
    { sel: '.pf-hero .pf-job', file: 'profile/components/HeaderCard.kt', fn: 'HeaderCard → job title', props: [['Text', '14.sp, contentColor.copy(alpha = 0.85f), TextAlign.Center'], ['Above', 'Spacer(height = 4.dp)']] },
    { sel: '.pf-hero', file: 'profile/components/HeaderCard.kt', fn: 'HeaderCard', props: [
      ['Card', 'fillMaxWidth(), RoundedCornerShape(16.dp)'], ['Background', 'Brush.linearGradient(lerp(tertiary, White, 0.12f), tertiary, lerp(tertiary, Black, 0.18f))'],
      ['Padding', 'padding(vertical = 24.dp, horizontal = 16.dp)'], ['Alignment', 'Alignment.CenterHorizontally'], ['Content color', 'appColors().onSecondaryColor'] ] },
    { sel: '.pf-card > h3', file: 'profile/components/SectionCardItem.kt', fn: 'ProfileSectionCard → title', props: [['Text', '16.sp, FontWeight.Bold, appColors().onBackgroundColor']] },
    { sel: '.pf-card .pf-sub', file: 'profile/components/SectionCardItem.kt', fn: 'ProfileSubheading', props: [['Text', '12.sp, FontWeight.SemiBold, appColors().tertiaryColor']] },
    { sel: '.pf-card .pf-row .tile', file: 'profile/components/SectionCardItem.kt', fn: 'SectionCardItem → icon box', props: [['Size', '40.dp, clip(RoundedCornerShape(12.dp))'], ['Background', 'tertiaryColor.copy(alpha = 0.12f)'], ['Icon', '20.dp, tint tertiaryColor']] },
    { sel: '.pf-card .pf-kv small', file: 'profile/components/SectionCardItem.kt', fn: 'SectionCardItem → label', props: [['Text', '12.sp, onBackgroundColor.copy(alpha = 0.7f)']] },
    { sel: '.pf-card .pf-kv b', file: 'profile/components/SectionCardItem.kt', fn: 'SectionCardItem → value', props: [['Text', '14.sp, FontWeight.SemiBold, onBackgroundColor']] },
    { sel: '.pf-card .pf-kv', file: 'profile/components/SectionCardItem.kt', fn: 'SectionCardItem → text column', props: [['Layout', 'Column(Modifier.weight(1f), verticalArrangement = spacedBy(2.dp))']] },
    { sel: '.pf-card .pf-row', file: 'profile/components/SectionCardItem.kt', fn: 'SectionCardItem (via ProfileFieldList)', props: [
      ['Layout', 'Row(fillMaxWidth(), CenterVertically)'], ['Icon → text', 'Spacer(width = 12.dp)'], ['Between rows', 'MyDivider(color = onBackgroundColor alpha 0.08f, thickness = 1)'] ] },
    { sel: '.pf-card .pf-none', file: 'profile/components/SectionCardItem.kt', fn: 'ProfileEmptyText', props: [['Text', '13.sp, onBackgroundColor.copy(alpha = 0.7f)']] },
    { sel: '.pf-loc .pf-dist', file: 'profile/components/WorkLocationCard.kt', fn: 'WorkLocationItem → allowed-distance pill', props: [
      ['Shape', 'clip(RoundedCornerShape(50))'], ['Background', 'tertiaryColor.copy(alpha = 0.10f)'], ['Padding', 'padding(top = 4.dp) outside, then padding(horizontal = 10.dp, vertical = 4.dp)'],
      ['Content', 'Icons.Default.MyLocation 12.dp + text 11.sp SemiBold tertiaryColor, spacedBy(5.dp)'] ] },
    { sel: '.pf-loc .pf-loc-i', file: 'profile/components/WorkLocationCard.kt', fn: 'WorkLocationItem → icon box', props: [
      ['Size', '40.dp, clip(RoundedCornerShape(12.dp)), tertiaryColor alpha 0.12f'], ['Icon', 'Icons.Default.LocationOn 20.dp, tint tertiaryColor'],
      ['Number badge', '16.dp CircleShape tertiaryColor, Alignment.TopEnd, text 9.sp Bold onSecondaryColor'] ] },
    { sel: '.pf-loc .pf-loc-n', file: 'profile/components/WorkLocationCard.kt', fn: 'WorkLocationItem → name', props: [['Text', '14.sp, FontWeight.SemiBold, onBackgroundColor']] },
    { sel: '.pf-loc .pf-loc-a', file: 'profile/components/WorkLocationCard.kt', fn: 'WorkLocationItem → address', props: [['Text', '12.sp, lineHeight 17.sp, onBackgroundColor.copy(alpha = 0.7f)']] },
    { sel: '.pf-loc', file: 'profile/components/WorkLocationCard.kt', fn: 'WorkLocationItem', props: [
      ['Layout', 'Row fillMaxWidth(), Alignment.Top, spacedBy(12.dp)'], ['Shape', 'clip(RoundedCornerShape(12.dp))'], ['Background', 'appColors().onSecondaryColor'],
      ['Border', '1.dp, onBackgroundColor.copy(alpha = 0.08f), RoundedCornerShape(12.dp)'], ['Padding', 'padding(12.dp)'], ['Text column', 'weight(1f), spacedBy(4.dp)'] ] },
    { sel: '.pf-locs', file: 'profile/components/WorkLocationCard.kt', fn: 'WorkLocationCard → list', props: [['Layout', 'Column(verticalArrangement = spacedBy(10.dp))']] },
    { sel: '.pf-card', file: 'profile/components/SectionCardItem.kt', fn: 'ProfileSectionCard', props: [
      ['Card', 'fillMaxWidth(), RoundedCornerShape(16.dp)'], ['Background', 'containerColor = appColors().inverseSurface'],
      ['Padding / spacing', 'Column(padding(16.dp), verticalArrangement = spacedBy(14.dp))'], ['Title', '16.sp, Bold, onBackgroundColor'] ] },
  ];

  /* ------------------------------------------------------------------------
     2. Small helpers
     ------------------------------------------------------------------------ */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const round = (v, d = 1) => { const m = Math.pow(10, d); return Math.round(v * m) / m; };
  const pxs = (v) => `${round(v, 2)}px`;
  const fnum = (v) => (Number.isInteger(v) ? String(v) : String(round(v, 1)));
  const dpv = (v) => `${fnum(v)}.dp`;
  const spv = (v) => (v < 0 ? `(${fnum(v)}).sp` : `${fnum(v)}.sp`);
  const phone = () => document.getElementById('phone');
  const themeMode = () => (document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  // Spacing grid: < 16 → 2dp steps, ≥ 16 → 4dp steps (keeps values reusable instead of 1:1 px copies)
  function snap(v) {
    if (!isFinite(v) || v <= 0.25) return 0;
    if (v < 1.5) return 1;
    if (v < 16) return Math.round(v / 2) * 2 || 2;
    return Math.round(v / 4) * 4;
  }
  const half = (v) => Math.round(v * 2) / 2;

  /* ---- colors ---- */
  function parseColor(str) {
    if (!str) return null;
    str = str.trim();
    if (str === 'transparent' || str === 'none' || str === 'currentcolor') return null;
    let m = str.match(/^rgba?\(([^)]*)\)$/i);
    if (m) {
      const p = m[1].replace('/', ' ').split(/[\s,]+/).filter(Boolean);
      const a = p[3] == null ? 1 : (p[3].endsWith('%') ? parseFloat(p[3]) / 100 : parseFloat(p[3]));
      return { r: parseFloat(p[0]), g: parseFloat(p[1]), b: parseFloat(p[2]), a };
    }
    m = str.match(/^color\(srgb\s+([^)]*)\)$/i);
    if (m) {
      const [rgb, al] = m[1].split('/');
      const p = rgb.trim().split(/\s+/).map(parseFloat);
      const a = al == null ? 1 : (al.trim().endsWith('%') ? parseFloat(al) / 100 : parseFloat(al));
      return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a };
    }
    return null;
  }
  const h2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
  const hex = (c) => `#${h2(c.r)}${h2(c.g)}${h2(c.b)}`;
  const hexA = (c) => (c.a < 1 ? `${hex(c)} · ${Math.round(c.a * 100)}%` : hex(c));
  const composeColor = (c) => `Color(0x${h2(c.a * 255)}${h2(c.r)}${h2(c.g)}${h2(c.b)})`;
  const COLOR_RE = /(rgba?\([^)]*\)|color\(srgb[^)]*\))/gi;
  const visible = (c) => c && c.a > 0.001;

  // Live mockup design tokens (from css/app.css :root / dark theme), resolved to colours.
  const TOKENS = ['--pri', '--pri-strong', '--pri-soft', '--pri-line', '--on-pri', '--bg', '--surface', '--field', '--muted-bg', '--sunken', '--line', '--line-2',
    '--tx', '--tx-2', '--tx-3', '--tx-inv', '--ok', '--ok-bg', '--warn', '--warn-bg', '--err', '--err-bg', '--info', '--info-bg', '--violet', '--violet-bg', '--weekend'];
  let tokenCache = { mode: null, list: [] };
  function mockTokens() {
    const mode = themeMode();
    if (tokenCache.mode === mode) return tokenCache.list;
    const probe = document.createElement('i');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;width:0;height:0';
    document.body.appendChild(probe);
    const list = [];
    for (const name of TOKENS) {
      probe.style.color = '';
      probe.style.color = `var(${name})`;
      const c = parseColor(getComputedStyle(probe).color);
      if (c) list.push({ name, c });
    }
    probe.remove();
    tokenCache = { mode, list };
    return list;
  }
  const sameRGBA = (a, b) => Math.abs(a.r - b.r) < 1 && Math.abs(a.g - b.g) < 1 && Math.abs(a.b - b.b) < 1 && Math.abs(a.a - b.a) < 0.01;
  function mockTokenFor(c) {
    const t = mockTokens().find((x) => sameRGBA(x.c, c));
    return t ? `var(${t.name})` : '';
  }
  // Android theme slots whose HEX equals this colour (RGB only; alpha shown separately).
  function androidMatches(c) {
    const h = hex(c), mode = themeMode(), other = mode === 'dark' ? 'light' : 'dark';
    const pick = (m) => Object.entries(ANDROID_SCHEME[m]).filter(([, v]) => v[0] === h).map(([slot, v]) => ({ slot, constName: v[1], mode: m }));
    return { here: pick(mode), there: pick(other) };
  }
  function androidMatchText(c) {
    if (!visible(c)) return '';
    const { here, there } = androidMatches(c);
    if (!here.length && !there.length) return '';
    const fmt = (l) => {
      const shown = l.slice(0, 3).map((x) => `${x.slot} (${x.constName}) → appColors().${appColorName(x.slot)}`).join('; ');
      return l.length > 3 ? `${shown}; +${l.length - 3} more slots with the same value` : shown;
    };
    let s = '';
    if (here.length) s += `HEX equals ${themeMode()} theme: ${fmt(here)}`;
    if (there.length) s += `${s ? '\n' : ''}HEX equals ${themeMode() === 'dark' ? 'light' : 'dark'} theme only: ${fmt(there)}`;
    if (c.a < 1) s += `\n(alpha ${round(c.a, 2)} → .copy(alpha = ${round(c.a, 2)}f))`;
    return s;
  }

  /* ---- icons (reverse lookup of js/icons.js) ---- */
  let iconIndex = null;
  function iconName(svg) {
    if (!window.ICON_PATHS) return '';
    if (!iconIndex) {
      iconIndex = new Map();
      const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      for (const [name, p] of Object.entries(window.ICON_PATHS)) { tmp.innerHTML = p; iconIndex.set(tmp.innerHTML, name); }
    }
    return iconIndex.get(svg.innerHTML) || '';
  }
  // Suggested Material icon (recommendation only; most need material-icons-extended)
  const MATERIAL = {
    home: 'Home', calendar: 'CalendarMonth', calcheck: 'EventAvailable', clock: 'AccessTime', timer: 'Timer', user: 'Person', users: 'Group', settings: 'Settings',
    bell: 'Notifications', bellring: 'NotificationsActive', belloff: 'NotificationsOff', menu: 'Menu', back: 'ArrowBack', fwd: 'ArrowForward', plus: 'Add', minus: 'Remove',
    x: 'Close', check: 'Check', checkc: 'CheckCircle', xc: 'Cancel', alert: 'Warning', alertc: 'ErrorOutline', info: 'Info', help: 'HelpOutline', search: 'Search',
    filter: 'FilterList', sliders: 'Tune', pin: 'Place', pinoff: 'LocationOff', nav: 'MyLocation', wifioff: 'WifiOff', wifi: 'Wifi', battery: 'BatteryStd',
    login: 'Login', logout: 'Logout', fp: 'Fingerprint', lock: 'Lock', unlock: 'LockOpen', shield: 'Shield', shieldchk: 'VerifiedUser', key: 'Key', qr: 'QrCode',
    scan: 'QrCodeScanner', camera: 'PhotoCamera', image: 'Image', file: 'Description', clip: 'AttachFile', trash: 'Delete', edit: 'Edit', receipt: 'Receipt',
    report: 'Assessment', wallet: 'AccountBalanceWallet', utensils: 'Restaurant', heart: 'FavoriteBorder', cart: 'ShoppingCart', bag: 'ShoppingBag', history: 'History',
    sun: 'LightMode', moon: 'DarkMode', globe: 'Public', building: 'Business', briefcase: 'WorkOutline', mail: 'MailOutline', phone: 'Phone', idcard: 'Badge',
    plane: 'Flight', palm: 'BeachAccess', luggage: 'Luggage', list: 'List', grid: 'GridView', timeline: 'Timeline', refresh: 'Refresh', eye: 'Visibility', eyeoff: 'VisibilityOff',
    volume: 'VolumeUp', volumeoff: 'VolumeOff', alarm: 'Alarm', send: 'Send', upload: 'Upload', download: 'Download', star: 'StarBorder', chart: 'BarChart',
    pie: 'PieChart', percent: 'Percent', tag: 'LocalOffer', hash: 'Tag', smartphone: 'Smartphone', sparkles: 'AutoAwesome', more: 'MoreVert', paste: 'ContentPaste',
    copy: 'ContentCopy', hourglass: 'HourglassEmpty', bksp: 'Backspace', store: 'Store', minuscircle: 'RemoveCircleOutline', pluscircle: 'AddCircleOutline',
    swap: 'SwapHoriz', dollar: 'AttachMoney', layers: 'Layers', play: 'PlayArrow', drop: 'WaterDrop',
  };

  /* ---- element naming & typing ---- */
  const FRIENDLY = {
    'pf-hero': 'Profile header card', 'pf-av': 'Profile avatar', 'pf-name': 'Employee name', 'pf-job': 'Job title', 'pf-chips': 'Header chips row', 'pf-chip': 'Header chip',
    'pf-card': 'Profile section card', 'pf-sub': 'Section subheading', 'pf-row': 'Info row', 'pf-kv': 'Label / value column', 'pf-hr': 'Divider', 'pf-none': 'Empty-state text',
    'pf-locs': 'Work locations list', 'pf-loc': 'Work location item', 'pf-loc-i': 'Location icon tile', 'pf-loc-n': 'Location name', 'pf-loc-a': 'Location address', 'pf-dist': 'Allowed-distance pill',
    bnav: 'Bottom bar', 'bn-center': 'Bottom bar · Profile button', pill: 'Bottom bar item indicator', drawer: 'Navigation drawer', 'dr-prof': 'Drawer · profile row', 'dr-it': 'Drawer item', 'dr-list': 'Drawer items list',
    dlg: 'Dialog', 'd-t': 'Dialog title', 'd-m': 'Dialog message', 'd-f': 'Dialog buttons row', 'd-ic': 'Dialog icon', sheet: 'Bottom sheet', scrim: 'Scrim',
    appbar: 'App bar', tile: 'Icon tile', avatar: 'Avatar', btn: 'Button', badge: 'Badge', chip: 'Chip', card: 'Card', sw: 'Switch', snack: 'Snackbar', hero: 'Hero card',
    sbar: 'Status bar (device frame)', gbar: 'Gesture bar (device frame)', punch: 'Camera cut-out (device frame)', screens: 'Screen host', screen: 'Screen', scr: 'Screen', scroll: 'Scrolling content',
  };
  const UTIL = /^(f1|t-c|t-xs|t-sm|b|num|on|open|flip|pad|pb-nav|col|row|gap\d+|mt\d+|mb\d+|ml\d+|mr\d+|p|s|o|g|d|w|sm|lg|full|ic)$/;
  function shortText(el, n = 28) {
    const t = (el.innerText != null ? el.innerText : el.textContent || '').replace(/\s+/g, ' ').trim();
    return t.length > n ? `${t.slice(0, n - 1)}…` : t;
  }
  function friendlyClass(el) {
    const cls = el.classList ? [...el.classList] : [];
    for (const c of cls) if (FRIENDLY[c]) return FRIENDLY[c];
    return '';
  }
  const TAG_NAME = { h1: 'Heading', h2: 'Heading', h3: 'Heading', h4: 'Heading', p: 'Paragraph', small: 'Small text', b: 'Bold text', strong: 'Bold text', em: 'Emphasis', span: 'Span', img: 'Image', svg: 'Icon', hr: 'Divider', button: 'Button', input: 'Input', textarea: 'Text area', select: 'Dropdown', label: 'Label', section: 'Section', aside: 'Panel', nav: 'Navigation', header: 'Header', ul: 'List', li: 'List item', a: 'Link' };
  function nameOf(el) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'svg') { const n = iconName(el); return n ? `Icon · ${n}` : 'Vector (SVG)'; }
    let base = friendlyClass(el);
    if (!base) {
      const cls = el.classList ? [...el.classList].filter((c) => !UTIL.test(c)) : [];
      base = cls.length ? cls[0] : (TAG_NAME[tag] || tag);
    }
    const label = el.getAttribute('aria-label');
    const txt = label || (isTextLeaf(el) || el.children.length <= 2 ? shortText(el, 26) : '');
    return txt && !base.includes(txt) ? `${base} · "${txt}"` : base;
  }
  function crumbName(el) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'svg') return iconName(el) || 'svg';
    return friendlyClass(el) || ([...(el.classList || [])].find((c) => !UTIL.test(c))) || tag;
  }

  const INLINE = new Set(['B', 'STRONG', 'I', 'EM', 'SMALL', 'SPAN', 'BR', 'SUB', 'SUP', 'U', 'MARK', 'CODE', 'KBD']);
  function isTextLeaf(el) {
    if (el instanceof SVGElement) return false;
    let hasText = false;
    for (const n of el.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim()) hasText = true;
      else if (n.nodeType === 1) {
        if (!INLINE.has(n.tagName) || n.querySelector('svg,img,input,button') || getComputedStyle(n).display.includes('flex') || getComputedStyle(n).display === 'block') return false;
        if (n.textContent.trim()) hasText = true;
      }
    }
    return hasText;
  }
  const isInteractive = (el) => el.matches('button, a[href], input, select, textarea, [data-a], [data-go], [role="button"], [onclick]');

  function typeOf(el, cs, bg, hasBorder, radius) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'svg') return { t: 'Icon', c: 'Icon' };
    if (el instanceof SVGElement) return { t: 'Vector part', c: 'Canvas / ImageVector path' };
    if (tag === 'img') return { t: 'Image', c: 'Image / AsyncImage' };
    if (tag === 'input' || tag === 'textarea') return { t: 'Text field', c: 'OutlinedTextField / BasicTextField' };
    if (tag === 'select') return { t: 'Dropdown', c: 'ExposedDropdownMenuBox' };
    if (tag === 'hr' || (el.children.length === 0 && !el.textContent.trim() && el.getBoundingClientRect().height <= 2.5)) return { t: 'Divider', c: 'HorizontalDivider' };
    if (el.classList.contains('sw')) return { t: 'Switch', c: 'Switch' };
    const kids = [...el.children].filter((k) => getComputedStyle(k).display !== 'none');
    const text = isTextLeaf(el);
    if (isInteractive(el)) {
      if (text || (kids.length <= 2 && kids.every((k) => k.tagName.toLowerCase() === 'svg' || isTextLeaf(k)))) return { t: 'Button', c: kids.some((k) => k.tagName.toLowerCase() === 'svg') && !text && !kids.some(isTextLeaf) ? 'IconButton' : 'Button' };
      return { t: 'Clickable container', c: `${layoutComposable(cs, kids)} + Modifier.clickable` };
    }
    if (text) return { t: 'Text', c: 'Text' };
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) return { t: 'Scroll container', c: 'Column(Modifier.verticalScroll(rememberScrollState())) or LazyColumn' };
    const decorated = visible(bg) || hasBorder || cs.boxShadow !== 'none' || /gradient/.test(cs.backgroundImage);
    const r = el.getBoundingClientRect(), s = scaleOf(), w = r.width / s, h = r.height / s;
    const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || kids.some(isTextLeaf);
    if (decorated && radius >= Math.min(w, h) / 2 - 0.5 && ownText && h <= 44) return { t: 'Chip / pill', c: 'Surface(shape = RoundedCornerShape(50)) { Row }' };
    if (decorated && radius > 0 && kids.length && w > 120 && h > 48) return { t: 'Card', c: 'Card / Surface' };
    if (decorated && kids.length) return { t: 'Shape container', c: `${layoutComposable(cs, kids)} with background` };
    if (!kids.length && decorated) return { t: 'Shape', c: 'Box' };
    return { t: 'Container', c: layoutComposable(cs, kids) };
  }
  function layoutComposable(cs, kids) {
    const d = cs.display;
    if (d.includes('grid')) return 'LazyVerticalGrid / FlowRow';
    if (d.includes('flex') && kids.length <= 1 && cs.justifyContent === 'center' && cs.alignItems === 'center') return 'Box';
    if (d.includes('flex')) {
      if (cs.flexWrap === 'wrap') return 'FlowRow';
      return cs.flexDirection.startsWith('column') ? 'Column' : 'Row';
    }
    const abs = kids.some((k) => /absolute|fixed/.test(getComputedStyle(k).position));
    if (abs) return 'Box';
    return kids.length > 1 ? 'Column' : 'Box';
  }

  /* ---- measurement ---- */
  function scaleOf() { const p = phone(); return p && p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth : 1; }
  function sizeOf(el) {
    if (el instanceof HTMLElement) return { w: el.offsetWidth, h: el.offsetHeight };
    const r = el.getBoundingClientRect(), s = scaleOf();
    return { w: r.width / s, h: r.height / s };
  }
  // Is width/height authored in CSS (fixed) or content/parent driven? Probed synchronously
  // and restored in the same task, so nothing is ever painted differently.
  function authored(el, prop) {
    if (!(el instanceof HTMLElement)) return true;
    const measure = () => (prop === 'width' ? el.offsetWidth : el.offsetHeight);
    const orig = measure();
    // Children that exactly fill this box are probably percentage-sized (e.g. an <img> at 100%):
    // they make "auto" resolve back to the same value, so neutralise them for the second probe.
    const inner = prop === 'width' ? el.clientWidth : el.clientHeight;
    const fillers = [...el.children].filter((k) => k instanceof HTMLElement && Math.abs((prop === 'width' ? k.offsetWidth : k.offsetHeight) - inner) < 0.5 && inner > 0);
    const saved = [[el, el.getAttribute('style')], ...fillers.map((k) => [k, k.getAttribute('style')])];
    const restore = () => { for (const [n, s] of saved) { if (s == null) n.removeAttribute('style'); else n.setAttribute('style', s); } void el.offsetWidth; };
    let changed = false;
    try {
      el.style.setProperty('transition', 'none', 'important');
      el.style.setProperty(prop, 'auto', 'important');
      changed = Math.abs(measure() - orig) > 0.5;
      // Only boxes that would otherwise size to their content can be fooled by filling children.
      const cs = getComputedStyle(el), pcs = el.parentElement ? getComputedStyle(el.parentElement) : null;
      const pRow = pcs && /flex/.test(pcs.display) && !pcs.flexDirection.startsWith('column');
      const pCol = pcs && /flex/.test(pcs.display) && pcs.flexDirection.startsWith('column');
      const shrinkW = /^inline/.test(cs.display) || /absolute|fixed/.test(cs.position) || cs.float !== 'none' || (pRow && !(parseFloat(cs.flexGrow) > 0)) || (pCol && !/stretch|normal/.test(cs.alignSelf === 'auto' ? pcs.alignItems : cs.alignSelf));
      const shrinkH = !(pRow && /stretch|normal/.test(cs.alignSelf === 'auto' ? pcs.alignItems : cs.alignSelf)) && !(pCol && parseFloat(cs.flexGrow) > 0);
      if (!changed && fillers.length && (prop === 'width' ? shrinkW : shrinkH)) {
        // keep the box's own value as authored by CSS; vary only the filling children
        if (saved[0][1] == null) el.removeAttribute('style'); else el.setAttribute('style', saved[0][1]);
        el.style.setProperty('transition', 'none', 'important');
        fillers.forEach((k) => { k.style.setProperty('transition', 'none', 'important'); k.style.setProperty(prop, 'auto', 'important'); k.style.setProperty(`max-${prop}`, 'none', 'important'); });
        const auto2 = measure();
        fillers.forEach((k) => { k.style.setProperty(prop, '0px', 'important'); });
        const empty = measure();
        // authored ⇔ the box keeps its size whatever its filling children do
        changed = Math.abs(auto2 - orig) < 0.5 && Math.abs(empty - orig) < 0.5;
        return changed;
      }
    } finally { restore(); }
    return changed;
  }
  function box(cs, p) {
    const v = (s) => parseFloat(cs[`${p}${s}`]) || 0;
    return p === 'border' ? { t: parseFloat(cs.borderTopWidth) || 0, r: parseFloat(cs.borderRightWidth) || 0, b: parseFloat(cs.borderBottomWidth) || 0, l: parseFloat(cs.borderLeftWidth) || 0 }
      : { t: v('Top'), r: v('Right'), b: v('Bottom'), l: v('Left') };
  }
  const isRtl = (cs) => cs.direction === 'rtl';
  const logical = (bx, rtl) => ({ top: bx.t, bottom: bx.b, start: rtl ? bx.r : bx.l, end: rtl ? bx.l : bx.r });
  const boxCss = (bx, rtl) => { const l = logical(bx, rtl); return `top ${fnum(l.top)} · bottom ${fnum(l.bottom)} · start ${fnum(l.start)} · end ${fnum(l.end)}  (px)`; };
  const isZero = (bx) => !bx.t && !bx.r && !bx.b && !bx.l;
  function composePadding(bx, rtl, fn = 'padding') {
    const l = logical(bx, rtl); const s = { top: snap(l.top), bottom: snap(l.bottom), start: snap(l.start), end: snap(l.end) };
    if (!s.top && !s.bottom && !s.start && !s.end) return '';
    if (s.top === s.bottom && s.start === s.end && s.top === s.start) return `${fn}(${dpv(s.top)})`;
    if (s.top === s.bottom && s.start === s.end) {
      const parts = []; if (s.start) parts.push(`horizontal = ${dpv(s.start)}`); if (s.top) parts.push(`vertical = ${dpv(s.top)}`);
      return `${fn}(${parts.join(', ')})`;
    }
    const parts = []; for (const k of ['start', 'top', 'end', 'bottom']) if (s[k]) parts.push(`${k} = ${dpv(s[k])}`);
    return `${fn}(${parts.join(', ')})`;
  }
  // Note shown next to a recommendation when grid rounding changed a value.
  function gridNote(bx, rtl) {
    const l = logical(bx, rtl);
    const changed = ['top', 'bottom', 'start', 'end'].some((k) => l[k] > 0 && Math.abs(snap(l[k]) - l[k]) > 0.01);
    return changed ? '  // rounded to the 2/4-dp grid; use the exact CSS values instead if the visual must match 1:1' : '';
  }
  // Negative margins pull an element outside its slot → Modifier.offset in Compose.
  function negOffset(mar, rtl) {
    const l = logical(mar, rtl);
    const x = l.start < 0 ? l.start : 0, y = l.top < 0 ? l.top : 0;
    if (!x && !y) return '';
    return `offset(${x ? `x = (${fnum(round(x))}).dp` : ''}${x && y ? ', ' : ''}${y ? `y = (${fnum(round(y))}).dp` : ''})`;
  }
  const posBox = (bx) => ({ t: Math.max(0, bx.t), r: Math.max(0, bx.r), b: Math.max(0, bx.b), l: Math.max(0, bx.l) });
  function radii(cs) {
    const g = (k) => parseFloat(cs[k]) || 0;
    return { tl: g('borderTopLeftRadius'), tr: g('borderTopRightRadius'), br: g('borderBottomRightRadius'), bl: g('borderBottomLeftRadius') };
  }
  function shapeOf(rd, sz, rtl) {
    const all = [rd.tl, rd.tr, rd.br, rd.bl], max = Math.max(...all);
    if (!max) return { css: '0', cmp: '' };
    const minSide = Math.min(sz.w, sz.h);
    const same = all.every((v) => Math.abs(v - rd.tl) < 0.5);
    const css = same ? pxs(rd.tl) : `${fnum(rd.tl)} ${fnum(rd.tr)} ${fnum(rd.br)} ${fnum(rd.bl)} px (TL TR BR BL)`;
    if (same && rd.tl >= minSide / 2 - 0.5) return { css, cmp: Math.abs(sz.w - sz.h) < 1 ? 'CircleShape' : 'RoundedCornerShape(50)  // pill: stays fully rounded at any height' };
    if (same) return { css, cmp: `RoundedCornerShape(${dpv(snap(rd.tl))})${Math.abs(snap(rd.tl) - rd.tl) > 0.01 ? `  // CSS ${fnum(round(rd.tl))}px, rounded to the 2/4-dp grid` : ''}` };
    const ts = rtl ? rd.tr : rd.tl, te = rtl ? rd.tl : rd.tr, bs = rtl ? rd.br : rd.bl, be = rtl ? rd.bl : rd.br;
    return { css, cmp: `RoundedCornerShape(topStart = ${dpv(snap(ts))}, topEnd = ${dpv(snap(te))}, bottomEnd = ${dpv(snap(be))}, bottomStart = ${dpv(snap(bs))})` };
  }
  function splitTop(s) { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = ''; } else cur += ch; } if (cur.trim()) out.push(cur.trim()); return out; }
  function shadows(cs) {
    if (!cs.boxShadow || cs.boxShadow === 'none') return [];
    return splitTop(cs.boxShadow).map((s) => {
      const cm = s.match(COLOR_RE); const c = cm ? parseColor(cm[0]) : null;
      const nums = s.replace(COLOR_RE, '').replace('inset', '').trim().split(/\s+/).map(parseFloat).filter((n) => !isNaN(n));
      return { c, x: nums[0] || 0, y: nums[1] || 0, blur: nums[2] || 0, spread: nums[3] || 0, inset: /inset/.test(s) };
    });
  }
  function gradientOf(cs) {
    const bi = cs.backgroundImage;
    if (!bi || bi === 'none' || !/gradient/.test(bi)) return null;
    const kind = /radial/.test(bi) ? 'radial' : 'linear';
    const angle = (bi.match(/(-?\d+(\.\d+)?)deg/) || [])[1];
    const stops = [];
    const re = /(rgba?\([^)]*\)|color\(srgb[^)]*\))\s*(\d+(\.\d+)?%)?/gi; let m;
    while ((m = re.exec(bi))) { const c = parseColor(m[1]); if (c) stops.push({ c, at: m[2] ? parseFloat(m[2]) / 100 : null }); }
    return stops.length ? { kind, angle: angle != null ? parseFloat(angle) : null, stops, raw: bi } : null;
  }
  function effOpacity(el) { let o = 1, n = el; const p = phone(); while (n && n !== p && n.nodeType === 1) { o *= parseFloat(getComputedStyle(n).opacity) || 1; n = n.parentElement; } return o; }
  function visibleBgBehind(el) {
    let n = el.parentElement; const p = phone();
    while (n && n !== p.parentElement) { const cs = getComputedStyle(n); const c = parseColor(cs.backgroundColor); if (visible(c)) return { el: n, c }; const g = gradientOf(cs); if (g) return { el: n, c: g.stops[0].c, grad: true }; n = n.parentElement; }
    return null;
  }
  function childGap(el, cs) {
    if (el instanceof SVGElement) return null;
    const kids = [...el.children].filter((k) => { const s = getComputedStyle(k); return s.display !== 'none' && !/absolute|fixed/.test(s.position); });
    const d = cs.display;
    if (/flex|grid/.test(d)) {
      // in flex/grid, loose text runs are items too (e.g. icon + text in a pill)
      const items = kids.length + [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).length;
      const row = /flex/.test(d) && !cs.flexDirection.startsWith('column');
      const g = parseFloat(row ? cs.columnGap : cs.rowGap);
      if (items >= 2 && g > 0) return { v: g, src: `CSS gap ${pxs(g)}`, axis: row ? 'h' : 'v', count: items };
    }
    if (kids.length < 2) return null;
    const vertical = !(/flex/.test(d) && !cs.flexDirection.startsWith('column'));
    const rs = kids.map((k) => k.getBoundingClientRect()); const s = scaleOf(); const gaps = [];
    for (let i = 1; i < rs.length; i++) gaps.push(vertical ? (rs[i].top - rs[i - 1].bottom) / s : Math.abs(isRtl(cs) ? rs[i - 1].left - rs[i].right : rs[i].left - rs[i - 1].right) / s);
    const pos = gaps.filter((g) => g > 0.25);
    if (!pos.length) return { v: 0, src: 'no gap between children', axis: vertical ? 'v' : 'h', count: kids.length };
    const min = Math.min(...pos), max = Math.max(...pos);
    const even = Math.abs(max - min) < 0.6;
    return { v: even ? min : 0, uneven: even ? null : gaps.map((g) => Math.max(0, g)), src: even ? `measured ${pxs(min)} (margins)` : `measured ${gaps.map((g) => fnum(round(Math.max(0, g)))).join(' / ')} px (uneven)`, axis: vertical ? 'v' : 'h', count: kids.length };
  }
  const FW = { 100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Normal', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' };
  const fontWeight = (w) => `FontWeight.${FW[Math.round((parseInt(w, 10) || 400) / 100) * 100] || 'Normal'}`;

  const H_ARR = { 'flex-start': 'Start', start: 'Start', normal: 'Start', left: 'Start', center: 'Center', 'flex-end': 'End', end: 'End', right: 'End', 'space-between': 'SpaceBetween', 'space-around': 'SpaceAround', 'space-evenly': 'SpaceEvenly' };
  const V_ARR = { 'flex-start': 'Top', start: 'Top', normal: 'Top', center: 'Center', 'flex-end': 'Bottom', end: 'Bottom', 'space-between': 'SpaceBetween', 'space-around': 'SpaceAround', 'space-evenly': 'SpaceEvenly' };
  const V_AL = { 'flex-start': 'Top', start: 'Top', center: 'CenterVertically', 'flex-end': 'Bottom', end: 'Bottom', stretch: 'Top  // stretch → children use fillMaxHeight()', normal: 'Top  // stretch → children use fillMaxHeight()', baseline: 'CenterVertically  // or alignByBaseline()' };
  const H_AL = { 'flex-start': 'Start', start: 'Start', center: 'CenterHorizontally', 'flex-end': 'End', end: 'End', stretch: 'Start  // stretch → children use fillMaxWidth()', normal: 'Start  // stretch → children use fillMaxWidth()' };

  /* ------------------------------------------------------------------------
     3. Analysis: CSS facts → recommendations
     ------------------------------------------------------------------------ */
  function analyse(el) {
    const cs = getComputedStyle(el);
    const rtl = isRtl(cs);
    const sz = sizeOf(el);
    const par = el.parentElement;
    const pcs = par ? getComputedStyle(par) : null;
    const pad = box(cs, 'padding'), mar = box(cs, 'margin'), bor = box(cs, 'border');
    const bg = parseColor(cs.backgroundColor);
    const grad = gradientOf(cs);
    const fg = parseColor(cs.color);
    const rd = radii(cs);
    const shape = shapeOf(rd, sz, rtl);
    // computed border widths are already 0 for sides whose style is none/hidden
    const hasBorder = (bor.t + bor.r + bor.b + bor.l) > 0;
    const type = typeOf(el, cs, bg, hasBorder, Math.max(rd.tl, rd.tr, rd.br, rd.bl));
    const isSvg = el.tagName.toLowerCase() === 'svg';
    const text = isTextLeaf(el);
    const interactive = isInteractive(el) || !!el.closest('button, [data-a], [data-go]');
    const pContentW = par ? (par.clientWidth - (parseFloat(pcs.paddingLeft) || 0) - (parseFloat(pcs.paddingRight) || 0)) : sz.w;
    const parentRow = pcs && /flex/.test(pcs.display) && !pcs.flexDirection.startsWith('column');
    const parentCol = pcs && ((/flex/.test(pcs.display) && pcs.flexDirection.startsWith('column')) || /block/.test(pcs.display));
    const grow = parseFloat(cs.flexGrow) || 0;
    const wFixed = authored(el, 'width'), hFixed = authored(el, 'height');
    const fullW = sz.w >= pContentW - 1 && !(parentRow && par.children.length > 1);
    const gap = childGap(el, cs);
    const kids = [...el.children].filter((k) => getComputedStyle(k).display !== 'none');
    const sh = shadows(cs);
    const op = parseFloat(cs.opacity);
    const eop = effOpacity(el);

    /* ---- responsive classification ---- */
    let kind, kindWhy;
    const small = sz.w <= 64 && sz.h <= 64;
    const rowCrowded = /flex/.test(cs.display) && !cs.flexDirection.startsWith('column') && kids.length >= 3 && kids.reduce((a, k) => a + sizeOf(k).w, 0) > sz.w * 0.85;
    if (isSvg || type.t === 'Icon' || type.t === 'Divider' || type.t === 'Switch' || (small && (wFixed || hFixed) && !text)) {
      kind = 'Fixed'; kindWhy = 'Small, self-contained element (icon / control / indicator). Keep the same dp size on every phone; dp already compensates for screen density.';
    } else if (cs.flexWrap === 'wrap' || /grid/.test(cs.display) || rowCrowded || (wFixed && sz.w > 240 && !fullW)) {
      kind = 'Adaptive'; kindWhy = cs.flexWrap === 'wrap' ? 'Children wrap onto new lines in the mockup; in Compose use FlowRow so they reflow on narrow screens instead of overflowing.'
        : rowCrowded ? 'Its children already fill most of the row at 382px. On narrow phones (320–360dp) or with large font scale they can overflow; switch arrangement by available width.'
          : 'Has a large fixed width; cap it with widthIn(max = …) and let it shrink on small screens.';
    } else {
      kind = 'Flexible'; kindWhy = fullW ? 'Fills its parent’s width; width should follow the screen, height should wrap its content.' : text ? 'Text sizes to its content; let it wrap or ellipsize rather than fixing its box.' : 'Sized by its content and parent; avoid hard-coding its box.';
    }

    /* ---- width / height recommendations ---- */
    let wRec, hRec;
    const ownText = text || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || kids.some(isTextLeaf);
    const pContentH = par ? (par.clientHeight - (parseFloat(pcs.paddingTop) || 0) - (parseFloat(pcs.paddingBottom) || 0)) : sz.h;
    const fullH = sz.h >= pContentH - 1 && pContentH > 0;
    if (isSvg || type.t === 'Icon') { wRec = `size(${dpv(Math.round(sz.w))})`; hRec = '(same as width)'; }
    else if (fullW && fullH && !text && kids.length <= 1) { wRec = 'fillMaxSize()  // fills its parent box'; hRec = '(fillMaxSize)'; }
    else if (kind === 'Fixed' && Math.abs(sz.w - sz.h) < 1) { wRec = `size(${dpv(Math.round(sz.w))})  // fixed component size: kept exact`; hRec = '(same as width)'; }
    else {
      if (parentRow && grow > 0) wRec = 'weight(1f)  // takes the remaining row width';
      else if (fullW) wRec = 'fillMaxWidth()';
      else if (wFixed && sz.w > 240) wRec = `fillMaxWidth().widthIn(max = ${dpv(snap(sz.w))})`;
      else if (wFixed) wRec = `width(${dpv(Math.round(sz.w))})`;
      else wRec = text ? 'wrap content (no width modifier)' : 'wrapContentWidth() (default)';
      if (type.t === 'Divider') hRec = `thickness = ${dpv(half(Math.max(bor.t, bor.b, sz.h)))}`;
      else if (hFixed && ownText && isInteractive(el)) hRec = `heightIn(min = ${dpv(Math.max(48, Math.round(sz.h)))})  // touch target ≥ 48.dp; grows with font scale`;
      else if (hFixed && ownText) hRec = `heightIn(min = ${dpv(Math.round(sz.h))})  // not height(): text must not clip at large font scale`;
      else if (hFixed) hRec = `height(${dpv(Math.round(sz.h))})`;
      else hRec = 'wrapContentHeight() (default; grows with content & font scale)';
    }

    /* ---- arrangement / alignment ---- */
    let arrangement = '', alignment = '';
    const lay = layoutComposable(cs, kids);
    if (/flex/.test(cs.display)) {
      const row = !cs.flexDirection.startsWith('column');
      const jc = cs.justifyContent, ai = cs.alignItems;
      const g = gap && gap.v > 0 ? snap(gap.v) : 0;
      if (row) {
        const base = H_ARR[jc] || 'Start';
        arrangement = g && /^(Start|Center|End)$/.test(base) ? `horizontalArrangement = Arrangement.spacedBy(${dpv(g)}${base !== 'Start' ? `, Alignment.${base === 'Center' ? 'CenterHorizontally' : 'End'}` : ''})` : `horizontalArrangement = Arrangement.${base}`;
        alignment = `verticalAlignment = Alignment.${V_AL[ai] || 'Top'}`;
      } else {
        const base = V_ARR[jc] || 'Top';
        arrangement = g && /^(Top|Center|Bottom)$/.test(base) ? `verticalArrangement = Arrangement.spacedBy(${dpv(g)}${base !== 'Top' ? `, Alignment.${base === 'Center' ? 'CenterVertically' : 'Bottom'}` : ''})` : `verticalArrangement = Arrangement.${base}`;
        alignment = `horizontalAlignment = Alignment.${H_AL[ai] || 'Start'}`;
      }
    } else if (gap && gap.v > 0 && kids.length > 1) {
      arrangement = `verticalArrangement = Arrangement.spacedBy(${dpv(snap(gap.v))})  // from child margins`;
    } else if (gap && gap.uneven) {
      arrangement = `// uneven gaps → Spacer(Modifier.height(…)) between children: ${gap.uneven.map((g) => dpv(snap(g))).join(', ')}`;
    }
    if (!alignment && /center/.test(cs.textAlign) && kids.length) alignment = 'horizontalAlignment = Alignment.CenterHorizontally';
    let selfAlign = '';
    if (pcs && /flex/.test(pcs.display)) {
      const as = cs.alignSelf !== 'auto' ? cs.alignSelf : pcs.alignItems;
      selfAlign = `${pcs.flexDirection.startsWith('column') ? 'column' : 'row'} parent · align ${as}${cs.alignSelf !== 'auto' ? ' (self)' : ''}`;
    } else if (mar.l > 0 && Math.abs(mar.l - mar.r) < 1 && sz.w < pContentW - 1) selfAlign = 'centred with auto margins';
    let selfAlignRec = '';
    if (/center/.test(cs.alignSelf)) selfAlignRec = `Modifier.align(Alignment.${parentRow ? 'CenterVertically' : 'CenterHorizontally'})`;
    else if (selfAlign === 'centred with auto margins') selfAlignRec = 'Modifier.align(Alignment.CenterHorizontally) in a Column (or Box contentAlignment = Center)';

    return { el, cs, rtl, sz, par, pcs, pad, mar, bor, bg, grad, fg, rd, shape, hasBorder, type, isSvg, text, ownText, interactive, pContentW, parentRow, parentCol, grow,
      wFixed, hFixed, fullW, gap, kids, sh, op, eop, kind, kindWhy, wRec, hRec, arrangement, alignment, selfAlign, selfAlignRec, lay };
  }

  /* ------------------------------------------------------------------------
     4. Build the spec (one data model → panel HTML and Copy-All text)
     ------------------------------------------------------------------------ */
  function colorRow(label, c, extra) {
    if (!visible(c)) return null;
    const tok = mockTokenFor(c);
    const and = androidMatchText(c);
    return { label, css: `${hexA(c)}${tok ? `   ${tok}` : ''}`, swatch: c, cmp: composeColor(c) + (c.a < 1 ? `  // = Color(0xFF${hex(c).slice(1)}).copy(alpha = ${round(c.a, 2)}f)` : ''), and, note: extra };
  }

  function buildSpec(a) {
    const { el, cs, sz, rtl } = a;
    const sec = [];
    const tag = el.tagName.toLowerCase();

    /* Overview */
    const ov = [
      { label: 'Name', css: nameOf(el) },
      { label: 'Type', css: a.type.t, cmp: a.type.c },
      { label: 'Element', css: `<${tag}${el.id ? `#${el.id}` : ''}${el.classList && el.classList.length ? '.' + [...el.classList].join('.') : ''}>` },
      { label: 'Sizing', cmp: `${a.kind}: ${a.kindWhy}` },
    ];
    if (a.text) ov.push({ label: 'Text', css: shortText(el, 140) });
    const screen = window.S && S.stack && S.stack.length ? S.stack[S.stack.length - 1].name : '';
    if (screen) ov.push({ label: 'Screen', css: `${screen} · ${themeMode()} · ${rtl ? 'RTL' : 'LTR'}` });
    sec.push({ id: 'ov', title: 'Overview', rows: ov });

    /* Layout */
    const lay = [
      { label: 'Width', css: `${pxs(sz.w)}${a.wFixed ? ' (fixed in CSS)' : a.fullW ? ' (fills parent)' : ' (from content/parent)'}`, cmp: a.wRec },
      { label: 'Height', css: `${pxs(sz.h)}${a.hFixed ? ' (fixed in CSS)' : ' (from content)'}`, cmp: a.hRec },
    ];
    if (!isZero(a.pad)) lay.push({ label: 'Padding', css: boxCss(a.pad, rtl), cmp: composePadding(a.pad, rtl) + gridNote(a.pad, rtl) });
    else lay.push({ label: 'Padding', css: '0' });
    if (!isZero(a.mar)) {
      const pos = composePadding(posBox(a.mar), rtl), neg = negOffset(a.mar, rtl);
      const parts = [];
      if (pos) parts.push(`${pos}  // Compose has no margin: put this padding FIRST in the chain (before size/background), or use a Spacer / the parent's spacedBy`);
      if (neg) parts.push(`${neg}  // negative margin: shifts the element without changing its layout slot`);
      lay.push({ label: 'Margin', css: boxCss(a.mar, rtl), cmp: parts.join('\n') });
    } else lay.push({ label: 'Margin', css: '0' });
    if (/flex|grid/.test(cs.display)) lay.push({ label: 'Layout', css: `${cs.display}${/flex/.test(cs.display) ? ` · ${cs.flexDirection}${cs.flexWrap !== 'nowrap' ? ' · ' + cs.flexWrap : ''}` : ''}`, cmp: a.lay });
    if (a.gap) lay.push({ label: 'Child spacing', css: `${a.gap.src} · ${a.gap.count} children`, cmp: a.gap.v > 0 ? `Arrangement.spacedBy(${dpv(snap(a.gap.v))})${Math.abs(snap(a.gap.v) - a.gap.v) > 0.01 ? `  // CSS ${fnum(round(a.gap.v))}px, rounded to the 2/4-dp grid` : ''}` : a.gap.uneven ? `Spacer(Modifier.${a.gap.axis === 'v' ? 'height' : 'width'}(…)) between children: ${a.gap.uneven.map((g) => dpv(snap(g))).join(', ')}` : '' });
    if (/flex/.test(cs.display)) lay.push({ label: 'Alignment', css: `justify-content: ${cs.justifyContent} · align-items: ${cs.alignItems}`, cmp: [a.arrangement, a.alignment].filter(Boolean).join('\n') });
    else if (a.arrangement || a.alignment) lay.push({ label: 'Alignment', css: `display: ${cs.display} · text-align: ${cs.textAlign}`, cmp: [a.arrangement, a.alignment].filter(Boolean).join('\n') });
    if (a.selfAlign) lay.push({ label: 'In parent', css: a.selfAlign + (a.grow ? ` · flex-grow ${a.grow}` : ''), cmp: a.selfAlignRec || (a.grow && a.parentRow ? 'Modifier.weight(1f)' : '') });
    if (cs.position !== 'static') lay.push({ label: 'Position', css: `${cs.position}${cs.position !== 'relative' ? ` · top ${cs.top} · ${rtl ? 'right' : 'left'} ${rtl ? cs.right : cs.left}` : ''}${cs.zIndex !== 'auto' ? ` · z-index ${cs.zIndex}` : ''}`, cmp: /absolute|fixed/.test(cs.position) ? 'Place inside a Box and use Modifier.align(...) + offset(...); avoid absolute x/y' : '' });
    if (cs.overflow !== 'visible' && !a.isSvg) lay.push({ label: 'Overflow', css: cs.overflow, cmp: /hidden|clip/.test(cs.overflow) ? 'Modifier.clip(shape)' : 'verticalScroll(rememberScrollState()) / LazyColumn' });
    sec.push({ id: 'lay', title: 'Layout', rows: lay });

    /* Typography */
    const hasType = a.text || /^(input|textarea)$/.test(tag) || (tag === 'button' && !!el.textContent.trim());
    if (hasType) {
      const fs = parseFloat(cs.fontSize), lh = cs.lineHeight === 'normal' ? null : parseFloat(cs.lineHeight), ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
      const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      const ty = [
        { label: 'Font family', css: cs.fontFamily, cmp: /Inter/i.test(fam) ? 'Inter is not in the app yet. Add res/font/inter_*.ttf and FontFamily(Font(R.font.inter_regular, FontWeight.Normal), …), or keep FontFamily.Default' : /Plex/i.test(fam) ? 'IBM Plex Sans Arabic is not in the app yet. Add it as a font resource for Arabic, or keep FontFamily.Default' : 'FontFamily.Default', and: ANDROID_TYPE },
        { label: 'Font size', css: pxs(fs), cmp: `fontSize = ${spv(half(fs))}` },
        { label: 'Font weight', css: cs.fontWeight, cmp: `fontWeight = ${fontWeight(cs.fontWeight)}` },
        { label: 'Line height', css: lh ? `${pxs(lh)} (${round(lh / fs, 2)}×)` : 'normal', cmp: lh ? `lineHeight = ${spv(half(lh))}` : '(default)' },
        { label: 'Letter spacing', css: ls ? pxs(ls) : 'normal (0)', cmp: ls ? `letterSpacing = ${spv(round(ls, 2))}` : '' },
        { label: 'Text align', css: cs.textAlign, cmp: `textAlign = TextAlign.${/center/.test(cs.textAlign) ? 'Center' : /end|right/.test(cs.textAlign) ? (rtl && /right/.test(cs.textAlign) ? 'Start' : 'End') : 'Start'}` },
      ];
      if (cs.textTransform !== 'none') ty.push({ label: 'Transform', css: cs.textTransform, cmp: cs.textTransform === 'uppercase' ? 'text.uppercase()' : '' });
      const oneLine = cs.whiteSpace === 'nowrap' || cs.textOverflow === 'ellipsis';
      if (oneLine) ty.push({ label: 'Overflow', css: `white-space: ${cs.whiteSpace} · text-overflow: ${cs.textOverflow}`, cmp: 'maxLines = 1, overflow = TextOverflow.Ellipsis' });
      sec.push({ id: 'typ', title: 'Typography', rows: ty });
    }

    /* Colors */
    const col = [];
    if (a.grad) {
      col.push({ label: 'Background', css: `${a.grad.kind}-gradient${a.grad.angle != null ? ` ${a.grad.angle}deg` : ''}\n` + a.grad.stops.map((s) => `${hexA(s.c)}${s.at != null ? ` @ ${Math.round(s.at * 100)}%` : ''}`).join('\n'),
        cmp: `Brush.${a.grad.kind === 'radial' ? 'radialGradient' : 'linearGradient'}(\n  colorStops = arrayOf(\n${a.grad.stops.map((s, i) => `    ${fnum(round(s.at != null ? s.at : i / Math.max(1, a.grad.stops.length - 1), 2))}f to ${composeColor(s.c)}`).join(',\n')}\n  )${a.grad.kind === 'linear' ? `\n)  // ${a.grad.angle != null ? `${a.grad.angle}deg` : 'top→bottom'}: default start/end = top-start → bottom-end diagonal` : '\n)'}`,
        and: a.grad.stops.map((s) => androidMatchText(s.c)).filter(Boolean).join('\n') });
    }
    const bgRow = colorRow('Background', a.bg);
    if (bgRow) col.push(bgRow);
    else if (!a.grad) {
      const behind = visibleBgBehind(el);
      col.push({ label: 'Background', css: `transparent${behind ? `  (shows ${hexA(behind.c)}${behind.grad ? ' gradient' : ''} from ${crumbName(behind.el)})` : ''}`, cmp: 'no background modifier' });
    }
    if (hasType || a.isSvg || a.type.t === 'Button') { const r = colorRow(a.isSvg ? 'Icon color' : 'Text color', a.fg); if (r) col.push(r); }
    if (a.isSvg) {
      const stroke = parseColor(cs.stroke), fill = parseColor(cs.fill);
      if (stroke) col.push(colorRow('Stroke', stroke));
      if (fill) col.push(colorRow('Fill', fill));
    } else if (!hasType) {
      const svg = el.querySelector(':scope > svg, :scope > .ic');
      if (svg) { const r = colorRow('Icon color', parseColor(getComputedStyle(svg).color)); if (r) col.push(r); }
      const firstText = [...el.querySelectorAll('*')].find((n) => isTextLeaf(n));
      if (firstText && a.type.t !== 'Text') { const r = colorRow('Content text', parseColor(getComputedStyle(firstText).color), `first text inside: ${crumbName(firstText)}`); if (r) col.push(r); }
    }
    if (a.hasBorder) { const r = colorRow('Border color', parseColor(cs.borderTopWidth !== '0px' ? cs.borderTopColor : cs.borderBottomColor)); if (r) col.push(r); }
    sec.push({ id: 'col', title: 'Colors', rows: col.filter(Boolean) });

    /* Borders & effects */
    const fx = [];
    const sides = ['t', 'r', 'b', 'l'].filter((k) => a.bor[k] > 0);
    if (a.hasBorder) {
      const allSame = sides.length === 4 && sides.every((k) => Math.abs(a.bor[k] - a.bor.t) < 0.1);
      const w = Math.max(a.bor.t, a.bor.r, a.bor.b, a.bor.l);
      const bc = parseColor(a.bor.t ? cs.borderTopColor : a.bor.b ? cs.borderBottomColor : a.bor.l ? cs.borderLeftColor : cs.borderRightColor);
      fx.push({ label: 'Border', css: allSame ? `${pxs(a.bor.t)} ${cs.borderTopStyle} ${bc ? hexA(bc) : ''}` : `${sides.map((k) => ({ t: 'top', r: 'right', b: 'bottom', l: 'left' })[k] + ' ' + pxs(a.bor[k])).join(' · ')} ${bc ? hexA(bc) : ''}`,
        cmp: allSame ? `border(${dpv(half(w))}, ${bc ? composeColor(bc) : 'color'}${a.shape.cmp ? `, ${a.shape.cmp.split('  //')[0]}` : ''})` : `HorizontalDivider(thickness = ${dpv(half(w))}, color = ${bc ? composeColor(bc) : 'color'})  // one-sided border → divider ${sides.includes('t') ? 'above' : 'below'} the content` });
    } else fx.push({ label: 'Border', css: 'none' });
    fx.push({ label: 'Corner radius', css: a.shape.css, cmp: a.shape.cmp ? `${a.shape.cmp}` : '' });
    fx.push({ label: 'Opacity', css: `${round(a.op, 2)}${Math.abs(a.eop - a.op) > 0.005 ? `  (effective ${round(a.eop, 2)} with parents)` : ''}`, cmp: a.op < 1 ? `Modifier.alpha(${round(a.op, 2)}f)  // or color.copy(alpha = …)` : '' });
    if (a.sh.length) {
      a.sh.forEach((s, i) => {
        const elev = Math.min(24, Math.max(1, Math.round(s.blur / 2.5)));
        fx.push({ label: i ? `Shadow ${i + 1}` : 'Shadow', css: `${s.inset ? 'inset ' : ''}x ${fnum(s.x)} · y ${fnum(s.y)} · blur ${fnum(s.blur)} · spread ${fnum(s.spread)} · ${s.c ? hexA(s.c) : ''}`,
          cmp: s.inset ? 'inset shadows have no direct Compose equivalent (draw with drawBehind)' : `shadow(elevation = ${dpv(elev)}${a.shape.cmp ? `, shape = ${a.shape.cmp.split('  //')[0]}` : ''}${s.c ? `, spotColor = ${composeColor(s.c)}, ambientColor = ${composeColor(s.c)}` : ''})  // approximation: CSS blur ≠ elevation` });
      });
    } else fx.push({ label: 'Shadow', css: 'none' });
    if (cs.transform && cs.transform !== 'none') fx.push({ label: 'Transform', css: cs.transform, cmp: 'graphicsLayer { … } / Modifier.rotate / scale' });
    if (cs.backdropFilter && cs.backdropFilter !== 'none') fx.push({ label: 'Backdrop', css: cs.backdropFilter, cmp: 'not supported in Compose before API 31 (Modifier.blur blurs the element itself)' });
    sec.push({ id: 'fx', title: 'Borders & Effects', rows: fx });

    /* Icon / image */
    const svgEl = a.isSvg ? el : (el.querySelector(':scope > svg') || null);
    if (svgEl) {
      const nm = iconName(svgEl), ssz = sizeOf(svgEl);
      const ir = [
        { label: 'Icon name', css: nm ? `${nm}  (js/icons.js)` : 'custom SVG', cmp: nm && MATERIAL[nm] ? `Icons.Outlined.${MATERIAL[nm]}  // suggested match; needs material-icons-extended` : 'Export the SVG as a Vector Asset (File › New › Vector Asset) → painterResource(R.drawable.…)' },
        { label: 'Icon size', css: `${pxs(ssz.w)} × ${pxs(ssz.h)} · stroke ${svgEl.getAttribute('stroke-width') || getComputedStyle(svgEl).strokeWidth}`, cmp: `Modifier.size(${dpv(Math.round(ssz.w))})` },
      ];
      sec.push({ id: 'ico', title: 'Icon', rows: ir, svg: svgEl });
    }
    if (tag === 'img') {
      sec.push({ id: 'img', title: 'Image', rows: [
        { label: 'Source', css: `${el.naturalWidth} × ${el.naturalHeight} natural · ${(el.currentSrc || el.src).slice(0, 40)}${(el.currentSrc || el.src).length > 40 ? '…' : ''}` },
        { label: 'Fit', css: `object-fit: ${cs.objectFit}`, cmp: `contentScale = ContentScale.${{ cover: 'Crop', contain: 'Fit', fill: 'FillBounds', none: 'None', 'scale-down': 'Inside' }[cs.objectFit] || 'Fit'}` },
      ] });
    }

    /* Responsive (recommendations) */
    sec.push({ id: 'rsp', title: 'Responsive (Android phones & tablets)', responsive: responsive(a) });

    /* Compose snippet */
    sec.push({ id: 'cmp', title: 'Android Compose (recommended)', code: composeSnippet(a) });

    /* Verified Android source */
    const comp = ANDROID_COMPONENTS.find((c) => { try { return el.matches(c.sel); } catch (e) { return false; } });
    sec.push({ id: 'and', title: 'Android source (verified, read-only)', verified: comp || null });

    return sec;
  }

  function responsive(a) {
    const W = { small: 320, regular: 360, large: 411, tablet: 600 };
    const base = 382; // phone width in the mockup (css px ≈ dp)
    const notes = [];
    const fixedInset = base - a.sz.w; // horizontal space around the element at 382
    const rows = Object.entries(W).map(([k, w]) => {
      let est;
      if (a.kind === 'Fixed' || (a.wFixed && !a.fullW && a.sz.w <= 240)) est = `${fnum(round(a.sz.w))}dp (fixed)`;
      else if (a.fullW || /fillMaxWidth|weight/.test(a.wRec)) {
        let v = w - fixedInset;
        if (/widthIn/.test(a.wRec)) v = Math.min(v, snap(a.sz.w));
        est = `${fnum(round(Math.max(0, v)))}dp`;
        if (k === 'tablet' && a.par && a.par.matches && a.par.matches('.scroll')) est += ' → cap with widthIn(max = 600.dp)';
      } else est = 'content width';
      return { k, w, est };
    });
    notes.push(`<b>${a.kind}</b>: ${a.kindWhy}`);
    if (a.kind === 'Fixed') notes.push('Use dp for the size so it has the same physical size on mdpi … xxxhdpi screens. Supply icons as vectors, not bitmaps.');
    if (a.kind === 'Flexible') notes.push('Avoid fixed widths. Let it follow the parent (fillMaxWidth / weight) and let its height wrap content.');
    if (a.kind === 'Adaptive') notes.push('Use <code>BoxWithConstraints { if (maxWidth &lt; 360.dp) Column { … } else Row { … } }</code>, or <code>FlowRow</code> for chip/tag rows, so it reflows instead of overflowing.');
    if (a.text || a.kids.some(isTextLeaf)) notes.push('Font scaling: sp follows the user’s font size (up to 2× on Android 14). Do not fix the height of anything that contains text; use heightIn(min = …) and maxLines / TextOverflow.Ellipsis for single-line labels.');
    if (a.interactive && (a.sz.h < 48 || a.sz.w < 48) && a.kind !== 'Flexible') notes.push(`Touch target: ${fnum(round(a.sz.w))}×${fnum(round(a.sz.h))} is below 48dp; keep the visual size but use Modifier.minimumInteractiveComponentSize() (Material components do this automatically).`);
    if (a.fullW && a.par && a.par.matches && a.par.matches('.scroll, .screen')) notes.push('Tablets / landscape (≥ 600dp): centre the content column and cap it with Modifier.widthIn(max = 600.dp) so cards do not stretch edge to edge.');
    if (a.ownText && a.el.scrollWidth > a.el.clientWidth + 1 && (a.cs.textOverflow === 'ellipsis' || a.cs.whiteSpace === 'nowrap')) notes.push('<span class="insp-warn">Content is wider than this element in the mockup; it is being clipped or ellipsized.</span>');
    if (a.kind !== 'Fixed') notes.push('Landscape: avoid fillMaxHeight / fixed tall heights; keep the screen in a vertically scrolling container so nothing is cut off.');
    return { rows, notes };
  }

  /* ---- Compose code generation ---- */
  function modifierChain(a, opts = {}) {
    const m = [];
    // margin first (Compose has no margin), negative margins as offset
    if (!isZero(a.mar)) {
      const no = negOffset(a.mar, a.rtl); if (no) m.push(no);
      const p = composePadding(posBox(a.mar), a.rtl); if (p) m.push(`${p}  /* margin */`);
    }
    const wr = a.wRec.split('  //')[0];
    if (/^weight|^fillMax|^width|^size/.test(wr)) m.push(wr);
    const hr = a.hRec.split('  //')[0];
    if (/^height|^heightIn/.test(hr)) m.push(hr);
    const shp = a.shape.cmp ? a.shape.cmp.split('  //')[0] : '';
    if (a.sh.length && !a.sh[0].inset) { const s = a.sh[0]; m.push(`shadow(${dpv(Math.min(24, Math.max(1, Math.round(s.blur / 2.5))))}${shp ? `, ${shp}` : ''})`); }
    if (shp && (/hidden|clip/.test(a.cs.overflow) || a.el.tagName.toLowerCase() === 'img')) m.push(`clip(${shp})`);
    if (a.grad) m.push(`background(brush${shp ? `, ${shp}` : ''})  // brush = see Colors`);
    else if (visible(a.bg)) m.push(`background(${composeColor(a.bg)}${shp && !/hidden|clip/.test(a.cs.overflow) ? `, ${shp}` : ''})`);
    if (a.hasBorder) {
      const allSides = a.bor.t && a.bor.r && a.bor.b && a.bor.l;
      if (allSides) { const bc = parseColor(a.cs.borderTopColor); m.push(`border(${dpv(half(a.bor.t))}, ${bc ? composeColor(bc) : 'color'}${shp ? `, ${shp}` : ''})`); }
    }
    if (opts.click) m.push('clickable { /* onClick */ }');
    const p = composePadding(a.pad, a.rtl); if (p && !opts.noPadding) m.push(p);
    if (a.op < 1) m.push(`alpha(${round(a.op, 2)}f)`);
    return m;
  }
  const fmtMod = (m, ind = '    ') => (m.length ? `Modifier\n${m.map((x) => `${ind}    .${x}`).join('\n')}` : 'Modifier');

  function composeSnippet(a) {
    const { el, cs } = a;
    const tag = el.tagName.toLowerCase();
    const lines = [];
    const fg = a.fg ? composeColor(a.fg) : 'Color.Unspecified';
    const fs = parseFloat(cs.fontSize), lh = cs.lineHeight === 'normal' ? null : parseFloat(cs.lineHeight), ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
    const textArgs = (indent) => {
      const t = [`fontSize = ${spv(half(fs))}`, `fontWeight = ${fontWeight(cs.fontWeight)}`];
      if (lh) t.push(`lineHeight = ${spv(half(lh))}`);
      if (ls) t.push(`letterSpacing = ${spv(round(ls, 2))}`);
      t.push(`color = ${fg}`);
      if (/center/.test(cs.textAlign)) t.push('textAlign = TextAlign.Center');
      if (cs.whiteSpace === 'nowrap' || cs.textOverflow === 'ellipsis') t.push('maxLines = 1', 'overflow = TextOverflow.Ellipsis');
      return t.map((x) => `${indent}${x}`).join(',\n');
    };
    const txt = JSON.stringify(shortText(el, 60));
    if (a.grad) {
      lines.push(`val brush = Brush.linearGradient(\n    colorStops = arrayOf(\n${a.grad.stops.map((s, i) => `        ${fnum(round(s.at != null ? s.at : i / Math.max(1, a.grad.stops.length - 1), 2))}f to ${composeColor(s.c)}`).join(',\n')}\n    )\n)`);
    }
    if (a.isSvg) {
      const nm = iconName(el);
      lines.push(`Icon(\n    imageVector = ${nm && MATERIAL[nm] ? `Icons.Outlined.${MATERIAL[nm]}` : 'ImageVector.vectorResource(R.drawable.ic_custom)'},  // mockup icon: ${nm || 'custom'}\n    contentDescription = null,\n    tint = ${fg},\n    modifier = Modifier.size(${dpv(Math.round(a.sz.w))})\n)`);
    } else if (tag === 'img') {
      lines.push(`AsyncImage(\n    model = imageRequest,\n    contentDescription = null,\n    contentScale = ContentScale.${{ cover: 'Crop', contain: 'Fit', fill: 'FillBounds' }[cs.objectFit] || 'Fit'},\n    modifier = ${fmtMod(modifierChain(a))}\n)`);
    } else if (a.type.t === 'Divider') {
      const c = parseColor(a.bor.t ? cs.borderTopColor : cs.backgroundColor) || a.bg;
      lines.push(`HorizontalDivider(\n    thickness = ${dpv(half(Math.max(a.bor.t, a.bor.b, a.sz.h) || 1))},\n    color = ${c ? composeColor(c) : 'DividerDefaults.color'}${!isZero(a.mar) ? `,\n    modifier = Modifier.${composePadding(a.mar, a.rtl)}` : ''}\n)`);
    } else if (a.type.t === 'Text') {
      const mods = modifierChain(a);
      lines.push(`Text(\n    text = ${txt},\n${textArgs('    ')}${mods.length ? `,\n    modifier = ${fmtMod(mods)}` : ''}\n)`);
    } else if (a.type.t === 'Button') {
      const shp = a.shape.cmp ? a.shape.cmp.split('  //')[0] : 'ButtonDefaults.shape';
      const mods = modifierChain(a, { noPadding: true }).filter((x) => !/^background|^border|^clip|^shadow/.test(x));
      const pl = logical(a.pad, a.rtl);
      const hasLabel = !!el.textContent.trim();
      lines.push(`Button(\n    onClick = { /* … */ },\n    shape = ${shp},\n    colors = ButtonDefaults.buttonColors(\n        containerColor = ${visible(a.bg) ? composeColor(a.bg) : 'Color.Transparent'},\n        contentColor = ${fg}\n    ),${a.hasBorder ? `\n    border = BorderStroke(${dpv(half(a.bor.t || a.bor.b))}, ${composeColor(parseColor(cs.borderTopColor) || a.fg)}),` : ''}\n    contentPadding = PaddingValues(horizontal = ${dpv(snap(pl.start))}, vertical = ${dpv(snap(pl.top))}),\n    modifier = ${fmtMod(mods)}\n) {\n${el.querySelector('svg') ? `    Icon(…, modifier = Modifier.size(${dpv(Math.round(sizeOf(el.querySelector('svg')).w))}))\n${hasLabel ? `    Spacer(Modifier.width(${dpv(snap(parseFloat(cs.columnGap) || 8))}))\n` : ''}` : ''}${hasLabel ? `    Text(${txt}, fontSize = ${spv(half(fs))}, fontWeight = ${fontWeight(cs.fontWeight)})\n` : ''}}`);
    } else if (a.type.t === 'Card') {
      const shp = a.shape.cmp ? a.shape.cmp.split('  //')[0] : 'CardDefaults.shape';
      const outer = modifierChain(a, { noPadding: true }).filter((x) => !/^background|^border|^clip|^shadow/.test(x));
      const inner = composePadding(a.pad, a.rtl);
      const lc = /Row/.test(a.lay) ? 'Row' : 'Column';
      const bc = a.hasBorder ? parseColor(cs.borderTopColor) : null;
      const sh = a.sh[0];
      lines.push(`Card(\n    modifier = ${fmtMod(outer)},\n    shape = ${shp},\n    colors = CardDefaults.cardColors(containerColor = ${a.grad ? 'Color.Transparent' : visible(a.bg) ? composeColor(a.bg) : 'Color.Transparent'}),${bc ? `\n    border = BorderStroke(${dpv(half(a.bor.t))}, ${composeColor(bc)}),` : ''}\n    elevation = CardDefaults.cardElevation(defaultElevation = ${sh && !sh.inset ? dpv(Math.min(24, Math.max(1, Math.round(sh.blur / 2.5)))) : '0.dp'})\n) {\n    ${lc}(\n        modifier = Modifier${a.grad ? '\n            .background(brush)' : ''}${/fillMaxWidth/.test(a.wRec) || a.grad ? '\n            .fillMaxWidth()' : ''}${inner ? `\n            .${inner}` : ''}${a.arrangement && !a.arrangement.startsWith('//') ? `,\n        ${a.arrangement.split('  //')[0]}` : ''}${a.alignment ? `,\n        ${a.alignment.split('  //')[0]}` : ''}\n    ) {\n        // ${a.kids.length} child element(s): ${a.kids.slice(0, 4).map(crumbName).join(', ')}${a.kids.length > 4 ? ', …' : ''}${a.arrangement && a.arrangement.startsWith('//') ? `\n        ${a.arrangement}` : ''}\n    }\n}`);
    } else {
      const comp = /FlowRow/.test(a.lay) ? 'FlowRow' : /Row/.test(a.lay) ? 'Row' : /Column/.test(a.lay) ? 'Column' : 'Box';
      const mods = modifierChain(a, { click: isInteractive(el) });
      const args = [`modifier = ${fmtMod(mods)}`];
      let bodyNote = '';
      if (comp !== 'Box') {
        if (a.arrangement && a.arrangement.startsWith('//')) bodyNote = `\n    ${a.arrangement}`;
        else if (a.arrangement) args.push(a.arrangement.split('  //')[0]);
        if (a.alignment) args.push(a.alignment.split('  //')[0]);
      } else if (/center/.test(cs.textAlign) || (/flex/.test(cs.display) && cs.alignItems === 'center' && cs.justifyContent === 'center')) args.push('contentAlignment = Alignment.Center');
      lines.push(`${comp}(\n    ${args.join(',\n    ')}\n) {\n    // ${a.kids.length} child element(s)${a.kids.length ? ': ' + a.kids.slice(0, 4).map(crumbName).join(', ') + (a.kids.length > 4 ? ', …' : '') : ''}${bodyNote}\n}`);
    }
    lines.push('// Modifier order matters: size → outer padding (margin) → shadow → clip → background → border → clickable → inner padding.');
    lines.push('// Values are recommendations derived from the mockup, rounded to a 2/4-dp grid. They are not read from the Android app.');
    return lines.join('\n\n');
  }

  /* ------------------------------------------------------------------------
     5. UI: toggle, overlay, panel
     ------------------------------------------------------------------------ */
  const st = { on: false, sel: null, hover: null, path: null, dock: 'right', closed: { rsp: false }, spec: null, raf: 0 };
  const ui = {};
  const ICON = {
    target: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
    close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    dock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></svg>',
    up: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
    down: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg>',
    left: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
    right: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
    copy: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
  };

  function mount() {
    ui.toggle = document.createElement('button');
    ui.toggle.id = 'insp-toggle'; ui.toggle.type = 'button';
    ui.toggle.title = 'Inspect Mode: click elements in the phone to see their specs (shortcut: I)';
    ui.toggle.innerHTML = `${ICON.target}<span>Inspect</span><kbd>I</kbd>`;
    ui.toggle.addEventListener('click', () => setOn(!st.on));
    document.body.appendChild(ui.toggle);

    ui.layer = document.createElement('div'); ui.layer.id = 'insp-layer';
    ui.layer.innerHTML = '<div class="insp-mar"></div><div class="insp-mar"></div><div class="insp-mar"></div><div class="insp-mar"></div><div class="insp-pad"></div><div class="insp-pad"></div><div class="insp-pad"></div><div class="insp-pad"></div><div class="insp-hover"></div><div class="insp-sel"></div><div class="insp-tag hov"></div><div class="insp-tag"></div>';
    document.body.appendChild(ui.layer);
    const d = ui.layer.children;
    ui.mar = [d[0], d[1], d[2], d[3]]; ui.pad = [d[4], d[5], d[6], d[7]]; ui.hov = d[8]; ui.sel = d[9]; ui.hovTag = d[10]; ui.selTag = d[11];

    ui.panel = document.createElement('aside'); ui.panel.id = 'insp-panel'; ui.panel.setAttribute('aria-label', 'Inspect panel');
    document.body.appendChild(ui.panel);
    ui.toast = document.createElement('div'); ui.toast.id = 'insp-toast'; document.body.appendChild(ui.toast);

    ui.panel.addEventListener('click', onPanelClick);

    // Capture-phase guards: only act while Inspect Mode is on.
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchend'].forEach((t) =>
      window.addEventListener(t, onPointer, { capture: true, passive: false }));
    window.addEventListener('mousemove', onMove, { capture: true, passive: true });
    const redraw = () => { if (st.on) { drawSel(); drawHover(); } };
    window.addEventListener('scroll', redraw, { capture: true, passive: true });
    window.addEventListener('resize', redraw, { passive: true });
    window.addEventListener('keydown', onKey, { capture: true });
    new MutationObserver(() => { if (st.on && st.sel) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'lang', 'dir'] });
  }

  function setOn(v) {
    st.on = v;
    document.documentElement.classList.toggle('insp-on', v);
    document.documentElement.classList.toggle('insp-panel-open', v);
    ui.toggle.classList.toggle('on', v);
    ui.panel.classList.toggle('show', v);
    if (!v) { st.sel = null; st.hover = null; st.path = null; hideAll(); cancelAnimationFrame(st.raf); return; }
    render();
    loop();
  }

  const inPhone = (n) => { const p = phone(); return !!(p && n && n.nodeType === 1 && p.contains(n) && n !== p); };
  const inTool = (n) => !!(n && n.closest && n.closest('#insp-panel, #insp-toggle, #insp-toast'));

  function onPointer(e) {
    if (!st.on || inTool(e.target)) return;
    if (!inPhone(e.target) && e.target !== phone()) return;   // control panel etc. keep working
    if (e.altKey) return;                                       // Alt+click = use the prototype
    if (!/^touch/.test(e.type)) e.preventDefault();
    e.stopPropagation(); e.stopImmediatePropagation();
    if (e.type === 'click') select(e.target === phone() ? null : e.target);
  }
  function onMove(e) {
    if (!st.on) return;
    const t = e.target;
    st.hover = inPhone(t) && !e.altKey ? t : null;
    drawHover();
  }
  function onKey(e) {
    const typing = e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable);
    if (!st.on) {
      if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'i' || e.key === 'I')) { e.preventDefault(); setOn(true); }
      return;
    }
    if (typing) return;
    let handled = true;
    if (e.key === 'Escape') { if (st.sel) select(null); else setOn(false); }
    else if ((e.key === 'i' || e.key === 'I') && !e.ctrlKey && !e.metaKey && !e.altKey) setOn(false);
    else if (st.sel && e.key === 'ArrowUp') nav('up');
    else if (st.sel && e.key === 'ArrowDown') nav('down');
    else if (st.sel && e.key === 'ArrowLeft') nav('prev');
    else if (st.sel && e.key === 'ArrowRight') nav('next');
    else handled = false;
    if (handled) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); }
  }
  function nav(dir) {
    const el = st.sel; if (!el) return;
    let n = null;
    if (dir === 'up') n = el.parentElement && el.parentElement !== phone() ? el.parentElement : null;
    else if (dir === 'down') n = el.firstElementChild;
    else if (dir === 'prev') n = el.previousElementSibling;
    else if (dir === 'next') n = el.nextElementSibling;
    if (n && inPhone(n)) select(n);
  }

  function pathOf(el) { const p = []; let n = el; const root = phone(); while (n && n !== root) { const par = n.parentElement; if (!par) return null; p.unshift([[...par.children].indexOf(n), n.tagName, n.className && n.className.baseVal == null ? n.className : '']); n = par; } return p; }
  function fromPath(path) { let n = phone(); for (const [i, tag] of path) { n = n && n.children[i]; if (!n || n.tagName !== tag) return null; } return n; }

  function select(el) {
    st.sel = el && el.nodeType === 1 ? el : null;
    st.path = st.sel ? pathOf(st.sel) : null;
    render();
    drawSel(); // draw now; the frame loop keeps it aligned afterwards
  }

  // Keep the overlay glued to elements while scrolling / animating; re-attach after re-renders.
  function loop() {
    cancelAnimationFrame(st.raf);
    const tick = () => {
      if (!st.on) return;
      if (st.sel && !st.sel.isConnected) {
        const again = st.path && fromPath(st.path);
        if (again) { st.sel = again; render(); } else { st.sel = null; render(); }
      }
      drawSel(); drawHover();
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  }
  const place = (d, x, y, w, h) => { if (w <= 0.5 || h <= 0.5) { d.style.display = 'none'; return; } d.style.display = 'block'; d.style.left = `${x}px`; d.style.top = `${y}px`; d.style.width = `${w}px`; d.style.height = `${h}px`; };
  function hideAll() { [...ui.layer.children].forEach((d) => { d.style.display = 'none'; }); }
  function drawHover() {
    const h = st.hover && st.hover !== st.sel ? st.hover : null;
    if (!h || !h.isConnected) { ui.hov.style.display = 'none'; ui.hovTag.style.display = 'none'; return; }
    const r = h.getBoundingClientRect();
    place(ui.hov, r.left, r.top, r.width, r.height);
    const s = sizeOf(h);
    ui.hovTag.textContent = `${crumbName(h)}  ${fnum(round(s.w))} × ${fnum(round(s.h))}`;
    ui.hovTag.style.display = 'block'; ui.hovTag.style.left = `${r.left}px`; ui.hovTag.style.top = `${Math.max(2, r.top - 23)}px`; ui.hovTag.style.width = 'auto'; ui.hovTag.style.height = '20px';
  }
  function drawSel() {
    const el = st.sel;
    if (!el || !el.isConnected) { [ui.sel, ui.selTag, ...ui.pad, ...ui.mar].forEach((d) => { d.style.display = 'none'; }); return; }
    const r = el.getBoundingClientRect(), s = scaleOf(), cs = getComputedStyle(el);
    place(ui.sel, r.left - 1, r.top - 1, r.width + 2, r.height + 2);
    const pd = el instanceof HTMLElement ? box(cs, 'padding') : { t: 0, r: 0, b: 0, l: 0 };
    const bd = el instanceof HTMLElement ? box(cs, 'border') : { t: 0, r: 0, b: 0, l: 0 };
    const mg = el instanceof HTMLElement ? box(cs, 'margin') : { t: 0, r: 0, b: 0, l: 0 };
    const ix = r.left + bd.l * s, iy = r.top + bd.t * s, iw = r.width - (bd.l + bd.r) * s, ih = r.height - (bd.t + bd.b) * s;
    place(ui.pad[0], ix, iy, iw, pd.t * s);
    place(ui.pad[1], ix, iy + ih - pd.b * s, iw, pd.b * s);
    place(ui.pad[2], ix, iy + pd.t * s, pd.l * s, ih - (pd.t + pd.b) * s);
    place(ui.pad[3], ix + iw - pd.r * s, iy + pd.t * s, pd.r * s, ih - (pd.t + pd.b) * s);
    place(ui.mar[0], r.left - Math.max(0, mg.l) * s, r.top - Math.max(0, mg.t) * s, r.width + (Math.max(0, mg.l) + Math.max(0, mg.r)) * s, Math.max(0, mg.t) * s);
    place(ui.mar[1], r.left - Math.max(0, mg.l) * s, r.bottom, r.width + (Math.max(0, mg.l) + Math.max(0, mg.r)) * s, Math.max(0, mg.b) * s);
    place(ui.mar[2], r.left - Math.max(0, mg.l) * s, r.top, Math.max(0, mg.l) * s, r.height);
    place(ui.mar[3], r.right, r.top, Math.max(0, mg.r) * s, r.height);
    const sz = sizeOf(el);
    ui.selTag.textContent = `${fnum(round(sz.w))} × ${fnum(round(sz.h))}`;
    ui.selTag.style.display = 'block'; ui.selTag.style.width = 'auto'; ui.selTag.style.height = '20px';
    const below = r.bottom + 4 + 20 < window.innerHeight;
    ui.selTag.style.left = `${r.left + r.width / 2 - 30}px`; ui.selTag.style.top = `${below ? r.bottom + 4 : r.top - 24}px`;
  }

  /* ---- panel rendering ---- */
  function valueBtn(text, cls = '') { return `<button class="insp-copy ${cls}" data-copy="${esc(text)}" title="Click to copy">${esc(text)}</button>`; }
  function rowHtml(r) {
    const vals = [];
    if (r.css != null && r.css !== '') vals.push(`<div class="insp-val"><span class="insp-tg css">CSS</span>${r.swatch ? `<span class="insp-sw" style="margin-top:4px"><i style="background:rgba(${Math.round(r.swatch.r)},${Math.round(r.swatch.g)},${Math.round(r.swatch.b)},${r.swatch.a})"></i></span>` : ''}${valueBtn(r.css)}</div>`);
    if (r.cmp) vals.push(`<div class="insp-val"><span class="insp-tg cmp">Compose</span>${valueBtn(r.cmp)}</div>`);
    if (r.and) vals.push(`<div class="insp-val"><span class="insp-tg and">Android</span>${valueBtn(r.and)}</div>`);
    if (r.note) vals.push(`<div class="insp-note">${esc(r.note)}</div>`);
    return `<div class="insp-row"><div class="k">${esc(r.label)}</div><div class="v">${vals.join('')}</div></div>`;
  }
  function secHtml(s) {
    const open = st.closed[s.id] ? '' : ' open';
    let inner = '';
    if (s.rows) inner = s.rows.map(rowHtml).join('') || '<div class="insp-note" style="padding:4px 0">Nothing to show.</div>';
    if (s.id === 'ico' && s.svg) inner += `<div class="insp-row wide"><div class="v"><div class="insp-val"><span class="insp-tg css">SVG</span><button class="insp-copy" data-copy="${esc(s.svg.outerHTML)}" title="Copy SVG markup">Copy SVG markup (for Vector Asset import)</button></div></div></div>`;
    if (s.responsive) {
      inner = `<ul class="insp-list">${s.responsive.notes.map((n) => `<li>${n}</li>`).join('')}</ul>
        <table class="insp-dev"><thead><tr><th>Screen width</th><th>Estimated width (recommendation)</th></tr></thead><tbody>
        ${s.responsive.rows.map((r) => `<tr><td>${{ small: 'Small phone', regular: 'Regular phone', large: 'Large phone', tablet: 'Tablet / landscape' }[r.k]} · ${r.w}dp</td><td class="mono">${esc(r.est)}</td></tr>`).join('')}
        </tbody></table>
        <div class="insp-note" style="padding:6px 0 0">The mockup phone is 382px wide; 1 CSS px ≈ 1 dp. Estimates keep the element's surrounding insets constant.</div>`;
    }
    if (s.code != null) inner = `<div class="insp-code"><pre>${esc(s.code)}</pre><button class="insp-btn" data-copy-code="1">${ICON.copy}Copy</button></div>`;
    if (s.id === 'and') {
      inner = s.verified
        ? `<div class="insp-row"><div class="k">Component</div><div class="v"><div class="insp-val"><span class="insp-tg and">Android</span>${valueBtn(`${s.verified.fn}\n${s.verified.file}`)}</div></div></div>` +
          s.verified.props.map(([k, v]) => rowHtml({ label: k, and: v })).join('') +
          '<div class="insp-note" style="padding:6px 0 0">Read from the current Kotlin source. The mockup is a redesign, so the CSS values above may intentionally differ.</div>'
        : '<div class="insp-note" style="padding:2px 0 4px">No verified Android counterpart is mapped for this element. Colour matches (if any) are shown in Colors; everything in the Compose rows is a recommendation.</div>';
    }
    const cnt = s.rows ? `<span class="cnt">${s.rows.length}</span>` : '';
    return `<details class="insp-sec" data-sec="${s.id}"${open}><summary>${esc(s.title)}${cnt}</summary><div class="in">${inner}</div></details>`;
  }

  function render() {
    if (!ui.panel) return;
    ui.panel.classList.toggle('left', st.dock === 'left');
    const screen = window.S && S.stack && S.stack.length ? S.stack[S.stack.length - 1].name : '';
    const head = `<div class="insp-head"><span class="ttl">Inspect</span><span class="ctx">${esc(screen)} · ${themeMode()}</span>
      <button class="hb" data-act="dock" title="Move panel to the other side">${ICON.dock}</button>
      <button class="hb" data-act="off" title="Turn off Inspect Mode (I / Esc)">${ICON.close}</button></div>
      <div class="insp-legend"><span><span class="insp-tg css">CSS</span>actual mockup value</span><span><span class="insp-tg cmp">Compose</span>recommendation</span><span><span class="insp-tg and">Android</span>verified in Kotlin source</span></div>`;
    if (!st.sel || !st.sel.isConnected) {
      st.spec = null;
      ui.panel.innerHTML = `${head}<div class="insp-body"><div class="insp-empty"><b>Select an element</b>
        <p>Click anything in the phone to inspect it. Hover to preview.</p>
        <p><kbd>Alt</kbd> + click uses the prototype normally (open the drawer, sheets, dialogs…), then inspect what opened.</p>
        <p><kbd>↑</kbd> parent · <kbd>↓</kbd> child · <kbd>←</kbd><kbd>→</kbd> siblings · <kbd>Esc</kbd> deselect / exit</p></div></div>
        <div class="insp-foot">Inspect Mode only reads the design; it changes nothing in the mockup.</div>`;
      return;
    }
    const el = st.sel;
    let spec;
    try { spec = buildSpec(analyse(el)); } catch (err) { console.error(err); ui.panel.innerHTML = `${head}<div class="insp-body"><div class="insp-empty"><b>Could not inspect this element</b><p>${esc(err.message)}</p></div></div>`; return; }
    st.spec = { el, spec };

    // breadcrumb
    const chain = []; let n = el; while (n && n !== phone()) { chain.unshift(n); n = n.parentElement; }
    const crumbs = chain.slice(-6);
    const crumbHtml = `<div class="insp-crumbs">${chain.length > 6 ? '<span class="sep">… ›</span>' : ''}${crumbs.map((c, i) => `${i ? '<span class="sep">›</span>' : ''}<button class="${c === el ? 'cur' : ''}" data-crumb="${chain.indexOf(c)}">${esc(crumbName(c))}</button>`).join('')}</div>`;
    ui._chain = chain;
    const a = spec[0].rows;
    const kind = ((a.find((r) => r.label === 'Sizing') || {}).cmp || '').split(':')[0];
    const type = (a.find((r) => r.label === 'Type') || {});
    const kids = [...el.children].slice(0, 14);
    ui._kids = kids;
    const title = `<div class="insp-title"><div class="nm">${esc(nameOf(el))}</div>
      <div class="meta"><span class="insp-pill blue">${esc(type.css)}</span><span class="insp-pill">${esc(type.cmp)}</span><span class="insp-pill ${kind === 'Fixed' ? 'fix' : kind === 'Adaptive' ? 'adapt' : 'flex'}">${esc(kind)}</span></div>
      <div class="insp-actions"><button class="insp-btn pri" data-act="copyall">${ICON.copy}Copy All</button><button class="insp-btn" data-act="copycode">${ICON.copy}Copy Compose</button>
        <span class="insp-nav"><button data-act="up" title="Parent (↑)" ${el.parentElement && el.parentElement !== phone() ? '' : 'disabled'}>${ICON.up}</button><button data-act="down" title="First child (↓)" ${el.firstElementChild ? '' : 'disabled'}>${ICON.down}</button><button data-act="prev" title="Previous sibling (←)" ${el.previousElementSibling ? '' : 'disabled'}>${ICON.left}</button><button data-act="next" title="Next sibling (→)" ${el.nextElementSibling ? '' : 'disabled'}>${ICON.right}</button></span></div>
      ${kids.length ? `<div style="margin-top:10px"><div class="insp-note" style="padding:0 0 4px">Children (${el.children.length})</div><div class="insp-kids">${kids.map((k, i) => `<button data-kid="${i}" title="${esc(nameOf(k))}">${esc(crumbName(k))}</button>`).join('')}${el.children.length > 14 ? '<span class="insp-note" style="padding:0">…</span>' : ''}</div></div>` : ''}</div>`;
    const keepScroll = ui.panel.querySelector('.insp-body');
    const prevTop = keepScroll && ui._lastEl === el ? keepScroll.scrollTop : 0;
    ui.panel.innerHTML = `${head}<div class="insp-body">${crumbHtml}${title}${spec.map(secHtml).join('')}</div>
      <div class="insp-foot">Click any value to copy it · <kbd>Alt</kbd>+click to interact · Values marked Compose are recommendations, not Android facts.</div>`;
    const body = ui.panel.querySelector('.insp-body'); if (body) body.scrollTop = prevTop;
    ui._lastEl = el;
  }

  function specText() {
    if (!st.spec) return '';
    const { el, spec } = st.spec;
    const out = [];
    const screen = window.S && S.stack && S.stack.length ? S.stack[S.stack.length - 1].name : '';
    out.push(`INSPECT · ${nameOf(el)}`);
    out.push(`Screen: ${screen} · theme: ${themeMode()} · ${getComputedStyle(el).direction.toUpperCase()}`);
    out.push('Legend: CSS = actual mockup value · Compose = recommendation · Android = verified in Kotlin source');
    for (const s of spec) {
      out.push('', `## ${s.title}`);
      if (s.rows) for (const r of s.rows) {
        out.push(`${r.label}:`);
        if (r.css != null && r.css !== '') out.push(`  CSS      ${String(r.css).replace(/\n/g, '\n           ')}`);
        if (r.cmp) out.push(`  Compose  ${String(r.cmp).replace(/\n/g, '\n           ')}`);
        if (r.and) out.push(`  Android  ${String(r.and).replace(/\n/g, '\n           ')}`);
        if (r.note) out.push(`  note     ${r.note}`);
      }
      if (s.responsive) {
        s.responsive.notes.forEach((n) => out.push(`- ${n.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>')}`));
        s.responsive.rows.forEach((r) => out.push(`  ${r.k} (${r.w}dp): ${r.est}`));
      }
      if (s.code != null) out.push(s.code);
      if (s.id === 'and') {
        if (s.verified) { out.push(`${s.verified.fn} (${s.verified.file})`); s.verified.props.forEach(([k, v]) => out.push(`  ${k}: ${v}`)); }
        else out.push('No verified Android counterpart mapped for this element.');
      }
    }
    return out.join('\n');
  }

  function copy(text, okEl) {
    const done = (ok) => {
      toast(ok ? 'Copied to clipboard' : 'Copy failed: select the text and press Ctrl+C');
      if (ok && okEl) { okEl.classList.add('ok'); setTimeout(() => okEl.classList.remove('ok'), 700); }
    };
    window.__inspectLastCopy = text;
    // Synchronous copy inside the click works everywhere, including pages opened from file://.
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    if (ok) return done(true);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      let settled = false;
      navigator.clipboard.writeText(text).then(() => { settled = true; done(true); }, () => { settled = true; done(false); });
      setTimeout(() => { if (!settled) done(false); }, 1500);
    } else done(false);
  }
  function toast(msg) { ui.toast.textContent = msg; ui.toast.classList.add('show'); clearTimeout(ui._tt); ui._tt = setTimeout(() => ui.toast.classList.remove('show'), 1300); }

  function onPanelClick(e) {
    const t = e.target.closest('button, summary');
    if (!t) return;
    if (t.tagName === 'SUMMARY') { const d = t.parentElement; setTimeout(() => { st.closed[d.dataset.sec] = !d.open; }, 0); return; }
    if (t.dataset.copy != null) return copy(t.dataset.copy, t);
    if (t.dataset.copyCode) { const pre = t.parentElement.querySelector('pre'); return copy(pre.textContent, t); }
    if (t.dataset.crumb != null) return select(ui._chain[+t.dataset.crumb]);
    if (t.dataset.kid != null) return select(ui._kids[+t.dataset.kid]);
    const act = t.dataset.act;
    if (act === 'off') setOn(false);
    else if (act === 'dock') { st.dock = st.dock === 'right' ? 'left' : 'right'; render(); }
    else if (act === 'copyall') copy(specText(), t);
    else if (act === 'copycode') { const s = st.spec && st.spec.spec.find((x) => x.id === 'cmp'); if (s) copy(s.code, t); }
    else if (/^(up|down|prev|next)$/.test(act)) nav(act);
  }

  // Test/automation hook (used by tools/check scripts): window.__inspect.select('.pf-hero')
  window.__inspect = {
    on: () => setOn(true), off: () => setOn(false),
    select: (q) => { const el = typeof q === 'string' ? phone().querySelector(q) : q; if (!st.on) setOn(true); select(el); return !!el; },
    text: specText, state: st,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
