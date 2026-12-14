/* UI catalog entries. Source of truth: the Kotlin code under app/src/main/java/net/inspirehub/hr (paths below start at hr/).
   src:'app'      = the component exists in the Android app (kt = where).
   src:'redesign' = feedback or a state this prototype adds where the app shows nothing. */
(function () {
  const add = Catalog.add;
  const top = () => [...document.querySelectorAll('#ovls .ovl')].pop();
  const inPhone = (sel) => (top() && top().querySelector(sel)) || (curScreenEl() && curScreenEl().querySelector(sel));
  const tap = (sel, d = 0) => setTimeout(() => { const el = inPhone(sel); if (el) el.click(); }, d);
  const ok = (d = 350) => tap('[data-dlg="ok"]', d);
  const later = (fn, d) => setTimeout(fn, d);
  const P = () => S.stack[S.stack.length - 1].p;
  const H = () => D('home');
  const X = () => D('expenses');
  const firstDay = () => D('attendance').days.find(d => d.entries.length).date;
  const MD = 'Shared MyDialog (hr/MyDialog.kt:16): close X top-end, title, message, filled confirm + optional grey dismiss; tapping outside = dismiss.';

  /* ---------------- Start ---------------- */
  add('Splash', [
    { id: 'update', kind: 'dialog', name: 'Update available', src: 'app', kt: 'hr/splash/presentation/SplashScreen.kt:95-111',
      trigger: 'Google Play reports an update when the app starts. The splash still moves on to the next screen, so the dialog appears over it.',
      outcomes: ['Update → opens the app page in Google Play (dialog stays)', 'Later / X / outside → closes the dialog'],
      open: () => later(() => showUpdateDialog(), 1900), wait: 2400 },
  ]);

  add('ScanQr', [
    { id: 'manual', kind: 'state', name: 'Manual company info', src: 'app', kt: 'hr/scan_qr_code/presentation/ScanQrCodeScreen.kt:191-198', p: { mode: 'code' },
      trigger: 'Entering company information by hand instead of scanning.', outcomes: ['Next is enabled only when the field is not blank → Sign in'] },
    { id: 'empty', kind: 'dialog', name: 'Invalid request (empty input)', src: 'app', kt: 'hr/scan_qr_code/presentation/ScanQrCodeScreen.kt:91-135, 200-208', p: { mode: 'code', code: '' },
      trigger: 'Keyboard Done with an empty field (the Next button is disabled then). In the app the message is the hard-coded "Please enter your company information."',
      outcomes: ['Okay / X / outside → closes'], open: () => A.au_company(), wait: 900 },
    { id: 'bad', kind: 'dialog', name: 'Invalid request (code can’t be read)', src: 'app', kt: 'hr/scan_qr_code/presentation/ScanQrCodeScreen.kt:91-135', p: { mode: 'code', code: 'invalid-company-code' },
      trigger: 'The pasted or typed company info fails to decode. The app shows the raw error, type and cause.', outcomes: ['Okay / X / outside → closes'], open: () => A.au_company(), wait: 1400 },
    { id: 'scan', kind: 'system', name: 'QR scanner', src: 'app', kt: 'hr/scan_qr_code/presentation/ScanQrCodeScreen.kt:65-84, 149-167',
      trigger: 'Tap the QR image. The app opens the ZXing camera scanner (prompt "Scan a QR Code"); the prototype simulates it.',
      outcomes: ['Code read → continues to Sign in', 'Cancel or failure → nothing is shown in the app'], open: () => A.au_scan() },
    { id: 'lang', kind: 'picker', name: 'Language picker', src: 'redesign', trigger: 'Language button on the scan screen (the app changes language only in Settings).', open: () => A.au_lang() },
  ]);

  add('SignIn', [
    { id: 'disabled', kind: 'state', name: 'Sign in disabled', src: 'app', kt: 'hr/sign_in/presentation/SignInScreen.kt:178-188', p: {},
      trigger: 'Email or password is empty.', outcomes: ['The button enables once both fields have text'] },
    { id: 'cred', kind: 'inline', name: 'Email or password is incorrect', src: 'app', kt: 'hr/sign_in/presentation/SignInScreen.kt:70-93, 196-205', p: { email: 'ahmed@inspirehub.net', pw: 'wrong', err: 'cred' },
      trigger: 'The server answers "Employee not found".' },
    { id: 'limit', kind: 'inline', name: 'Device limit reached', src: 'app', kt: 'hr/sign_in/presentation/SignInScreen.kt:70-93', p: { email: 'limit@inspirehub.net', pw: 'x', err: 'limit' },
      trigger: 'The server answers DEVICE_LIMIT_REACHED.' },
    { id: 'company', kind: 'dialog', name: 'Company ID or API key incorrect', src: 'app', kt: 'hr/sign_in/presentation/SignInScreen.kt:230-244', p: { email: 'a@nocompany.com', pw: 'x' },
      trigger: 'The server answers "No company found".', outcomes: ['Scan QR Code Again → resets sign-in and opens Scan QR', 'X / outside → closes (error state stays)'],
      open: () => A.au_signin(), wait: 1900 },
    { id: 'loading', kind: 'loading', name: 'Signing in', src: 'app', kt: 'hr/sign_in/presentation/SignInScreen.kt:273-275', p: { email: 'ahmed@inspirehub.net', pw: '••••' },
      trigger: 'While the sign-in request runs. The app shows a spinner over the form with no scrim.', open: () => UI.loading(2500) },
    { id: 'ok', kind: 'snack', name: 'Login successful', src: 'app', kt: 'hr/sign_in/presentation/SignInScreen.kt:248-266',
      note: 'The app shows this as plain text for a moment before navigating; the redesign uses a snackbar.', trigger: 'Sign-in succeeds.',
      outcomes: ['Then → Protection, or Home if protection was skipped'], open: () => UI.snack(t('login_successful')) },
  ]);

  /* ---------------- Protection ---------------- */
  add('Protection', [
    { id: '__main', p: { back: 0 } },
    { id: 'settings', kind: 'state', name: 'Opened from Settings', src: 'app', kt: 'hr/protection/presentation/ProtectionScreen.kt:86-92', p: { back: 1 },
      trigger: 'Settings › Change protection method, when no method is set.', outcomes: ['Back arrow → returns to Settings'] },
    { id: 'nosensor', kind: 'state', name: 'No fingerprint sensor', src: 'app', kt: 'hr/protection/presentation/ProtectionScreen.kt:55-56, 117', sim: { fpHardware: 'no_sensor' },
      trigger: 'BiometricManager reports no hardware. The Fingerprint option is hidden.' },
    { id: 'pin', kind: 'state', name: 'PIN code selected', src: 'redesign', p: { sel: 'pin' }, trigger: 'Redesign: options are selected first, then confirmed with Continue (the app navigates on tap).',
      outcomes: ['Continue → Choose a PIN (same as the app’s Use PIN Code)'] },
    { id: 'none', kind: 'state', name: 'No protection + Don’t show again', src: 'app', kt: 'hr/protection/presentation/ProtectionScreen.kt:141-171', p: { sel: 'none', dont: true },
      trigger: 'The app’s "No Protection" link and "Don’t show this again" checkbox. The amber card and warning are the redesign’s presentation.',
      outcomes: ['Continue without protection → saves method 3 (and "skipped" if the box is ticked), opens Home'] },
    { id: 'exit', kind: 'snack', name: 'Back exits the app', src: 'app', kt: 'hr/protection/presentation/ProtectionScreen.kt:68-70', p: { back: 0 },
      trigger: 'System back during first sign-in. The app closes (exitProcess); the prototype shows a note instead.', open: () => back() },
  ]);

  const fp = (mode) => ({ mode });
  add('Fingerprint', [
    { id: '__main', p: fp('register') },
    { id: 'prompt', kind: 'system', name: 'Biometric prompt', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:258-303', p: fp('register'),
      trigger: 'Opens automatically on entry and again when the fingerprint icon is tapped. It is the Android system prompt; the prototype draws a stand-in with simulate buttons. In the redesign it opens from the button only; the ring is a status visual.',
      outcomes: ['Recognised → success state, then Home (or Protection when changing method)', 'Not recognised / cancel → failed state'], open: () => A.au_fpPrompt() },
    { id: 'ok', kind: 'state', name: 'Authentication succeeded', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:79-94, 109-114', p: { mode: 'register', st: 'ok' }, trigger: 'The prompt succeeds.' },
    { id: 'fail', kind: 'state', name: 'Authentication failed', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:109-114, 312-320', p: { mode: 'register', st: 'fail' }, trigger: 'A failed attempt, an error or cancel.' },
    { id: 'none', kind: 'state', name: 'No fingerprints enrolled', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:116-120, 218-244', p: fp('register'), sim: { fpHardware: 'none_enrolled' },
      trigger: 'The device has a sensor but no enrolled fingerprints.', outcomes: ['Go to settings → opens Android fingerprint enrolment'] },
    { id: 'nohw', kind: 'state', name: 'No fingerprint sensor', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:121-122, 245-249', p: fp('register'), sim: { fpHardware: 'no_sensor' }, trigger: 'BIOMETRIC_ERROR_NO_HARDWARE.' },
    { id: 'unavail', kind: 'state', name: 'Fingerprint unavailable', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:124-125', p: fp('register'), sim: { fpHardware: 'unavailable' }, trigger: 'BIOMETRIC_ERROR_HW_UNAVAILABLE.' },
    { id: 'change', kind: 'state', name: 'Confirm to change protection', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:164-173', p: fp('change'),
      trigger: 'Settings › Change protection method when fingerprint is the current method.', outcomes: ['Success → Choose protection (with back arrow)'] },
    { id: 'unlock', kind: 'state', name: 'Unlock at app start', src: 'app', kt: 'hr/protection/presentation/FingerPrintScreen.kt:61-76', p: fp('unlock'), trigger: 'Opening the app when fingerprint protection is set.' },
  ]);

  add('PinCreate', [
    { id: 'off', kind: 'state', name: 'Next disabled', src: 'app', kt: 'hr/protection/presentation/PinCodeScreen.kt:220-231', p: { v: '12' }, trigger: 'Fewer than 4 digits entered.' },
    { id: 'on', kind: 'state', name: 'Next enabled', src: 'app', kt: 'hr/protection/presentation/PinCodeScreen.kt:220-231', p: { v: '1234' }, trigger: 'All 4 digits entered.', outcomes: ['Next → Confirm your PIN'] },
  ]);
  add('PinConfirm', [
    { id: 'mismatch', kind: 'inline', name: 'PINs don’t match', src: 'app', kt: 'hr/protection/presentation/ConfirmPinScreen.kt:197-214', p: () => ({ pin: '1234', v: '5678', err: t('re_enter_your_4_digit_pin') }),
      trigger: 'Confirm with a PIN different from the one chosen. The app shows "Re-enter your 4-digit PIN" in red.' },
  ]);
  add('PinEnter', [
    { id: 'wrong', kind: 'inline', name: 'Incorrect PIN', src: 'app', kt: 'hr/protection/presentation/EnterPinScreen.kt:207-220', p: () => ({ v: '0000', err: t('incorrect_pin') }), trigger: 'Submit with the wrong PIN.' },
    { id: 'change', kind: 'state', name: 'Confirm PIN to change protection', src: 'app', kt: 'hr/protection/presentation/EnterPinScreen.kt:67-80, 224-246', p: { change: true },
      trigger: 'Settings › Change protection method when PIN is the current method. Shows a back arrow and hides "Forget your password?".', outcomes: ['Correct PIN → Choose protection'] },
  ]);

  /* ---------------- Home: Check in / out ---------------- */
  const hp = (o) => () => Object.assign(H(), o);
  add('Home', [
    { id: 'in', kind: 'state', name: 'Checked in', src: 'app', kt: 'hr/check_in_out/components/YourStatusText.kt:27, AttendanceStatusCard.kt:62', prep: hp({ status: 'checked_in' }), trigger: 'Status is checked_in. Main button reads Check Out.' },
    { id: 'out', kind: 'state', name: 'Checked out (Day done)', src: 'app', kt: 'hr/check_in_out/components/YourStatusText.kt:28', prep: hp({ status: 'checked_out' }), trigger: 'Status is checked_out. Main button reads Check In.' },
    { id: 'busy', kind: 'loading', name: 'Spinner on the check button', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1656-1658', p: { busy: true }, trigger: 'While a check-in/out request runs.' },
    { id: 'offline', kind: 'state', name: 'Offline banner', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1333-1346', sim: { offline: true }, trigger: 'No internet (checked every 3 s). Replaces the big status text.' },
    { id: 'outside', kind: 'inline', name: 'Outside company range', src: 'app', kt: 'hr/check_in_out/components/OutSideCompany.kt:36-49', sim: { location: 'outside' }, trigger: 'Farther than the allowed distance. The button is disabled.' },
    { id: 'denied', kind: 'inline', name: 'Location permission denied', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1375-1401', sim: { location: 'denied' }, trigger: 'Location permission not granted. The button stays enabled and opens the permission dialog.' },
    { id: 'gpsoff', kind: 'inline', name: 'GPS is turned off', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1389-1393, 1059-1061', sim: { location: 'gps_off' },
      trigger: 'GPS off. The app also opens the Enable GPS dialog on entry, as here.' },
    { id: 'batt', kind: 'inline', name: 'Battery restricted card', src: 'app', kt: 'hr/check_in_out/components/BatteryWarningCard.kt:70-102', sim: { battery: 'restricted' }, prep: hp({ batteryCard: true }),
      trigger: 'The battery dialog was dismissed and the app is still battery-restricted.', outcomes: ['Tap the card → battery optimisation settings'] },
    { id: 'fake', kind: 'dialog', name: 'Fake location detected', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1683-1691', sim: { location: 'fake' }, prep: () => { H().bgAsked = true; },
      trigger: 'A mock location is detected when the screen opens.', outcomes: ['Okay / X / outside → closes'], wait: 1000 },
    { id: 'branch', kind: 'dialog', name: 'Different branch', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1693-1704', sim: { location: 'branch' }, prep: hp({ status: 'checked_out' }),
      trigger: 'A check-in or confirmed check-out succeeds at a branch other than the registered one.', outcomes: ['Okay / X → closes'], open: () => A.ho_punch(), wait: 1900 },
    { id: 'timechg', kind: 'dialog', name: 'Check not allowed (clock changed offline)', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1711-1720', sim: { offline: 'timechg', location: 'inside' },
      trigger: 'Tapping the button while offline after the device time was changed.', outcomes: ['Okay → closes'], open: () => A.ho_punch() },
    { id: 'perm', kind: 'dialog', name: 'Location permission required', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1723-1787', sim: { location: 'denied' },
      trigger: 'Tapping the button without location permission.', outcomes: ['Allow Permission → asks again, or opens the app’s settings page', 'Cancel → closes'], open: () => A.ho_punch() },
    { id: 'gps', kind: 'dialog', name: 'Enable location (GPS)', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1789-1802',
      trigger: 'GPS is off on entry, on resume, or when the button is tapped.', outcomes: ['Enable Now → Android location settings', 'Cancel → closes'], open: () => A.ho_gps() },
    { id: 'error', kind: 'dialog', name: 'Invalid request (server error)', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1806-1815',
      note: 'The message comes from the server; the example shows the app’s fallback text.', trigger: 'A check-in/out request fails.', outcomes: ['Okay → closes'],
      open: () => UI.dialog({ icon: 'alertc', tone: 'err', title: t('invalid_request'), msg: 'Something went wrong. Please try again.', ok: t('ok') }) },
    { id: 'bg', kind: 'dialog', name: 'Background location permission', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1817-1959',
      trigger: 'Attendance tracking is enabled for the employee and "Allow all the time" location is missing.', outcomes: ['Open Settings → asks Android for background location', 'Cancel → closes; tracking runs in the foreground only'], open: () => A.ho_bgDialog() },
    { id: 'battery', kind: 'dialog', name: 'Battery optimisation', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1962-2068', sim: { battery: 'restricted' },
      trigger: 'All location permissions granted but the app is battery-restricted.', outcomes: ['Open Settings → battery exemption screen', 'Cancel → closes and shows the battery card'], open: () => A.ho_batteryDialog() },
    { id: 'confirm', kind: 'dialog', name: 'Check-out confirmation', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:2073-2133', prep: hp({ status: 'checked_in' }),
      trigger: 'Tapping Check Out while online. Shows the worked hours.', outcomes: ['Okay → spinner on the buttons, sends the check-out', 'Cancel → closes'], open: () => A.ho_punch(), wait: 1500 },
    { id: 'confirmOff', kind: 'dialog', name: 'Check-out confirmation (offline)', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:2083-2108', sim: { offline: true }, prep: hp({ status: 'checked_in', lastOffline: 0 }),
      trigger: 'Tapping Check Out while offline.', outcomes: ['Okay → saved and sent when back online (snackbar)', 'Cancel → closes'], open: () => A.ho_punch() },
    { id: 'offSaved', kind: 'snack', name: 'Saved offline', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1547, 2108', sim: { offline: true }, prep: hp({ status: 'checked_out', lastOffline: 0 }),
      trigger: 'Check-in while offline, or a confirmed offline check-out.', open: () => A.ho_punch() },
    { id: 'wait', kind: 'snack', name: 'Wait 1 minute', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1443-1448', sim: { offline: true }, prep: () => { H().lastOffline = Date.now(); },
      trigger: 'Tapping again within a minute of an offline action.', open: () => A.ho_punch() },
    { id: 'noSettings', kind: 'snack', name: 'Unable to open settings', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1781',
      trigger: 'Android can’t open the app settings page from the permission dialog.', open: () => UI.snack(t('unable_open_settings')) },
    { id: 'sync', kind: 'snack', name: 'Offline actions sent', src: 'redesign', trigger: 'Back online with a queued action (the app syncs silently).', prep: hp({ queued: 'check_in' }), open: () => onBackOnline() },
    { id: 'notifPerm', kind: 'system', name: 'Notification permission', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:1214-1220', trigger: 'Android 13+ system dialog on entry when notifications aren’t allowed. Not drawn in the prototype.' },
    { id: 'locPerm', kind: 'system', name: 'Location permission', src: 'app', kt: 'hr/check_in_out/presentation/CheckInOutScreen.kt:548-553', trigger: 'Android system dialog on entry when location isn’t granted. Not drawn in the prototype.' },
    { id: 'drawer', kind: 'menu', name: 'Navigation drawer', src: 'app', kt: 'hr/drawer/DrawerContent.kt', trigger: 'Menu icon on any main screen.', outcomes: ['Items → open that screen', 'Logout → confirmation dialog'], open: () => A.openDrawer() },
    { id: 'logout', kind: 'dialog', name: 'Logout (from drawer)', src: 'app', kt: 'hr/drawer/DrawerContent.kt:55-84',
      trigger: 'Logout at the bottom of the drawer.', outcomes: ['Okay → logs out, opens Sign in (back stack cleared)', 'Cancel / X → closes'], open: () => { A.openDrawer(); later(() => A.askLogout(), 400); }, wait: 900 },
  ]);

  /* ---------------- Attendance history ---------------- */
  add('Attendance', [
    { id: 'timeline', kind: 'state', name: 'Timeline tab', src: 'app', kt: 'hr/attendance/components/TimelineTab.kt', trigger: 'Timeline tab.', open: () => A.att_tab(null, 'timeline') },
    { id: 'calendar', kind: 'state', name: 'Calendar tab + summary', src: 'app', kt: 'hr/attendance/components/CalendarTab.kt, AttendanceSummary.kt', trigger: 'Calendar tab.', open: () => A.att_tab(null, 'calendar') },
    { id: 'grid', kind: 'state', name: 'Grid view', src: 'app', kt: 'hr/attendance/presentation/AttendanceScreen.kt:514-548', trigger: 'Grid icon on the List tab.', open: () => { A.att_tab(null, 'list'); A.att_view(null, 'grid'); } },
    { id: 'card', kind: 'state', name: 'Card view', src: 'app', kt: 'hr/attendance/presentation/AttendanceScreen.kt:550-575', trigger: 'Card icon on the List tab.', open: () => { A.att_tab(null, 'list'); A.att_view(null, 'card'); } },
    { id: 'empty', kind: 'empty', name: 'No attendance found', src: 'app', kt: 'hr/attendance/components/AttendanceEmptyState.kt:28', sim: { empty: true },
      trigger: 'No days in the selected period. A failed request shows the same state (no error UI in the app).', open: () => A.att_tab(null, 'list') },
    { id: 'filter', kind: 'sheet', name: 'Filter', src: 'app', kt: 'hr/attendance/components/FilterBottomSheet.kt:152-331',
      trigger: 'Filter icon.', outcomes: ['Apply → validates and applies status + period', 'Reset → back to this month / All, closes', 'X / outside → closes'], open: () => A.att_openFilter() },
    { id: 'custom', kind: 'sheet', name: 'Filter · custom range', src: 'app', kt: 'hr/attendance/components/CustomRange.kt, FilterBottomSheet.kt:298-320',
      trigger: 'Custom period. Apply with From after To shows "Please check the date you entered".', open: () => { A.att_openFilter(); later(() => A.att_fPeriod(null, 'custom'), 200); } },
    { id: 'date', kind: 'picker', name: 'Date picker (From / To)', src: 'app', kt: 'hr/expenses/components/ExpenseCalendar.kt:52-205',
      trigger: 'Tap From or To in a custom range (the app reuses the expenses calendar dialog).', outcomes: ['Apply → sets the date', 'Discard / outside → closes'],
      open: () => { A.att_openFilter(); later(() => A.att_fPeriod(null, 'custom'), 200); later(() => A.att_fDate(null, 0), 450); }, wait: 1000 },
    { id: 'day', kind: 'sheet', name: 'Daily attendance summary', src: 'app', kt: 'hr/attendance/components/DetailsBottomSheet.kt:57-130',
      trigger: 'Tap a day in any view.', outcomes: ['X / outside → closes'], open: () => A.att_day(null, firstDay()) },
  ]);

  /* ---------------- Time off ---------------- */
  const req = (type, then) => () => { A.to_newType(null, type); if (then) later(then, 350); };
  add('TimeOff', [
    { id: 'offline', kind: 'empty', name: 'You are offline + Retry', src: 'app', kt: 'hr/time_off/presentation/TimeOffScreen.kt:254-280', sim: { offline: true },
      trigger: 'No internet when the screen loads.', outcomes: ['Retry → reloads'] },
    { id: 'loading', kind: 'loading', name: 'Loading', src: 'app', kt: 'hr/time_off/presentation/TimeOffScreen.kt:281-282', sim: { offline: true }, trigger: 'While leave data loads.', open: () => A.to_retry() },
    { id: 'day', kind: 'sheet', name: 'Day details', src: 'app', kt: 'hr/time_off/components/DetalisDayBottomSheet.kt:115-241',
      trigger: 'Tap a day that has requests.', outcomes: ['Delete icon (draft / to approve only) → delete confirmation', 'Create another leave request → request sheet'], open: () => A.to_pick(null, '2026-12-03') },
    { id: 'del', kind: 'dialog', name: 'Delete request', src: 'app', kt: 'hr/time_off/components/MyCalendarPicker.kt:534-568',
      trigger: 'Delete icon on a draft or to-approve request.', outcomes: ['Yes, Delete → deletes, closes the sheet, refreshes', 'Cancel → closes'],
      open: () => { A.to_pick(null, '2026-12-08'); tap('[data-a="to_del"]', 450); }, wait: 1000 },
    { id: 'req', kind: 'sheet', name: 'Time off request', src: 'app', kt: 'hr/time_off/components/TimeOffRequestBottomSheet.kt:460-489',
      trigger: 'Tap a day without requests.', outcomes: ['Save → validates and sends', 'Discard / X → closes'], open: () => A.to_pick(null, '2026-12-10') },
    { id: 'type', kind: 'picker', name: 'Time off type', src: 'app', kt: 'hr/time_off/components/DropDown.kt:75-237',
      trigger: 'Tap Time Off Type. Each item shows the remaining balance; types with no balance are hidden.', open: req(1, () => A.to_type()) },
    { id: 'range', kind: 'picker', name: 'Date range', src: 'app', kt: 'hr/time_off/components/TimeOffRequestBottomSheet.kt:571-867',
      trigger: 'Tap From or To.', outcomes: ['Apply → sets the range, recalculates duration', 'Discard → restores the dates'], open: req(1, () => A.to_dates()) },
    { id: 'half', kind: 'picker', name: 'Half day · period', src: 'app', kt: 'hr/time_off/components/HalfDayDropdown.kt:38-115',
      trigger: 'Half Day ticked on a half-day leave type. Options: Morning / Night.', open: req(4, () => { A.to_half(); later(() => A.to_period(), 300); }), wait: 1100 },
    { id: 'perm', kind: 'picker', name: 'Permission period', src: 'app', kt: 'hr/time_off/components/PermissionPeriodDropDown.kt:35-107',
      trigger: 'A leave type with time slots (Permission).', open: req(5, () => A.to_perm()) },
    { id: 'permErr', kind: 'inline', name: 'Select the permission period', src: 'app', kt: 'hr/time_off/components/TimeOffRequestBottomSheet.kt:888-895',
      trigger: 'Save without choosing a permission period.', open: req(5, () => A.to_save()) },
    { id: 'casual', kind: 'inline', name: 'Casual leave info', src: 'app', kt: 'hr/time_off/components/CasualLeave.kt:41-50, CasualLeaveWarning.kt:27-53',
      trigger: 'Casual leave selected. The server can return a warning instead, shown in the same place.', open: req(3) },
    { id: 'attach', kind: 'state', name: 'Attachments', src: 'app', kt: 'hr/time_off/components/AttachmentPicker.kt:125-145',
      trigger: 'The leave type needs a supporting document (Sick Leave).', open: req(2) },
    { id: 'doc', kind: 'dialog', name: 'Supporting document missing', src: 'app', kt: 'hr/time_off/components/TimeOffRequestBottomSheet.kt:1297-1308',
      trigger: 'Save a full-day request without the required attachment.', outcomes: ['Okay → closes'], open: req(2, () => A.to_save()) },
    { id: 'rmfile', kind: 'dialog', name: 'Delete attachment', src: 'app', kt: 'hr/time_off/components/AttachmentPicker.kt:242-263',
      trigger: 'Delete on an attachment.', outcomes: ['Delete → removes the file', 'Cancel → closes'], open: req(2, () => { A.to_upload(); later(() => A.to_rmfile(null, 0), 400); }), wait: 1200 },
    { id: 'apiErr', kind: 'dialog', name: 'Invalid request (server)', src: 'app', kt: 'hr/time_off/components/TimeOffRequestBottomSheet.kt:1336-1379',
      note: 'The message comes from the server; the example shows a balance error.', trigger: 'The request is rejected.', outcomes: ['Okay → closes'],
      open: req(1, () => UI.dialog({ icon: 'alertc', tone: 'err', title: t('invalid_request'), msg: t('to_err_balance'), ok: t('ok') })) },
    { id: 'sent', kind: 'snack', name: 'Request sent', src: 'redesign', trigger: 'A request is saved (the app just closes the sheet).', open: () => UI.snack(t('to_req_sent')) },
    { id: 'deleted', kind: 'snack', name: 'Request deleted', src: 'redesign', trigger: 'A request is deleted (the app gives no feedback).', open: () => UI.snack(t('to_deleted')) },
  ]);

  /* ---------------- Deduction · Profile · Notifications ---------------- */
  add('Deduction', [
    { id: 'loading', kind: 'loading', name: 'Loading', src: 'app', kt: 'hr/deduction/presentation/DeductionScreen.kt:100-107', p: { loading: true }, trigger: 'While this month’s deductions load.' },
    { id: 'empty', kind: 'empty', name: 'No deductions found', src: 'app', kt: 'hr/deduction/presentation/DeductionScreen.kt:148-150', p: { loading: false }, sim: { empty: true },
      trigger: 'No data, or the request failed (the app shows the same state).' },
  ]);
  add('Profile', [
    { id: 'noloc', kind: 'empty', name: 'No work locations', src: 'app', kt: 'hr/profile/components/WorkLocationCard.kt:55-60', sim: { empty: true }, trigger: 'The employee has no work locations.' },
  ]);
  add('Notifications', [
    { id: 'perm', kind: 'dialog', name: 'Enable notifications', src: 'app', kt: 'hr/notifications/presentation/NotificationsScreen.kt:90-119', prep: () => { D('notifications').permAsked = false; },
      trigger: 'Android 13+ and notifications not allowed, on entry.', outcomes: ['Enable Now → app notification settings', 'Cancel / X → closes'], wait: 1500 },
    { id: 'loading', kind: 'loading', name: 'Loading', src: 'app', kt: 'hr/notifications/presentation/NotificationsScreen.kt:149-153', p: { init: true, loading: true }, trigger: 'On entry (about 2 s in the app).' },
    { id: 'empty', kind: 'empty', name: 'No notifications yet', src: 'app', kt: 'hr/notifications/components/NoNotifications.kt:32-38', sim: { empty: true }, p: { init: true }, trigger: 'The list is empty.' },
    { id: 'new', kind: 'state', name: 'New notification marker', src: 'app', kt: 'hr/notifications/presentation/NotificationsScreen.kt', p: { init: true }, trigger: 'A notification arrived since the screen was last opened.', open: () => { simulatePush(); } },
  ]);

  /* ---------------- Settings ---------------- */
  const st = (o) => () => Object.assign(D('settings'), o);
  add('Settings', [
    { id: 'lang', kind: 'menu', name: 'Language list', src: 'app', kt: 'hr/settings/components/GeneralSettingsCard.kt:130-197', prep: st({ langOpen: true }),
      trigger: 'Tap Language. The list expands inline (Arabic, Saudi Arabic, English).', outcomes: ['Pick one → applies the language, collapses'] },
    { id: 'company', kind: 'dialog', name: 'Change company', src: 'app', kt: 'hr/settings/components/GeneralSettingsCard.kt:95-123',
      trigger: 'Tap Change company.', outcomes: ['Okay → clears the company, opens Scan QR', 'Cancel / X → closes'], open: () => A.mo_changeCompany() },
    { id: 'prot', kind: 'dialog', name: 'Change protection method', src: 'app', kt: 'hr/settings/components/SecurityCard.kt:68-93',
      trigger: 'Tap Change protection method.', outcomes: ['Okay → fingerprint: confirm fingerprint · PIN: enter PIN · none: Choose protection', 'Cancel / X → closes'], open: () => A.mo_changeProt() },
    { id: 'remIn', kind: 'dialog', name: 'Check-in reminder consent', src: 'app', kt: 'hr/settings/components/AttendanceReminderCard.kt:393-419, 608-688', prep: st({ inRem: false }),
      trigger: 'Turn on the Check-In reminder.', outcomes: ['Okay → background location dialog (if needed), then battery dialog (if restricted)', 'Cancel / X → switch stays off'], open: () => A.mo_rem(null, 'in') },
    { id: 'remOut', kind: 'dialog', name: 'Check-out reminder consent', src: 'app', kt: 'hr/settings/components/AttendanceReminderCard.kt:437-463, 692-772', prep: st({ outRem: false }),
      trigger: 'Turn on the Check-Out reminder.', outcomes: ['Same chain as check-in'], open: () => A.mo_rem(null, 'out') },
    { id: 'bg', kind: 'dialog', name: 'Background location (reminders)', src: 'app', kt: 'hr/settings/components/AttendanceReminderCard.kt:774-877', prep: () => { st({ inRem: false })(); H().bgGranted = false; },
      trigger: 'Reminder consent accepted without "Allow all the time" location.', outcomes: ['Open Settings → asks Android for background location', 'Cancel / X → switch off'],
      open: () => { A.mo_rem(null, 'in'); ok(400); }, wait: 1300 },
    { id: 'battery', kind: 'dialog', name: 'Battery optimisation (reminders)', src: 'app', kt: 'hr/settings/components/AttendanceReminderCard.kt:887-970', sim: { battery: 'restricted' }, prep: () => { st({ inRem: false })(); H().bgGranted = true; },
      trigger: 'Location is granted but the app is battery-restricted.', outcomes: ['Open Settings → battery exemption; the reminder turns on', 'Cancel / X → the reminder turns on anyway'],
      open: () => { A.mo_rem(null, 'in'); ok(400); }, wait: 1300 },
    { id: 'battWarn', kind: 'inline', name: 'Reminders won’t work (battery)', src: 'app', kt: 'hr/settings/components/AttendanceReminderCard.kt:482-535', sim: { battery: 'restricted' }, prep: st({ inRem: true }),
      trigger: 'A reminder is on and the app is battery-restricted. The Hide auto notification switch also appears.', outcomes: ['Tap → battery exemption'] },
    { id: 'refresh', kind: 'loading', name: 'Refresh configurations', src: 'redesign', trigger: 'Tap Refresh configurations. The app refreshes silently, with no loading or result.', open: () => A.mo_refresh(), wait: 1600 },
    { id: 'logout', kind: 'dialog', name: 'Logout', src: 'app', kt: 'hr/settings/components/AccountCard.kt:206-230',
      trigger: 'Tap Logout.', outcomes: ['Okay → logs out, opens Sign in', 'Cancel / X → closes'], open: () => A.askLogout() },
    { id: 'langSnack', kind: 'snack', name: 'Language applied', src: 'redesign', trigger: 'After picking a language (the app recreates the screen).', open: () => UI.snack(t('language_applied')) },
    { id: 'remSnack', kind: 'snack', name: 'Reminder on / off', src: 'redesign', trigger: 'After turning a reminder on or off (the app only moves the switch).', open: () => UI.snack(t('reminders_on')) },
  ]);

  /* ---------------- Expenses ---------------- */
  const exp = (fn) => () => { const e = X().expenses.find(fn); return e && e.id; };
  const draftId = exp(e => e.state === 'draft'), lockedId = exp(e => e.state !== 'draft'), approvedId = exp(e => ['approved', 'done'].includes(e.state));
  add('Expenses', [
    { id: 'empty', kind: 'empty', name: 'No expenses yet', src: 'app', kt: 'hr/expenses/presentation/ExpensesScreen.kt:394-424', sim: { empty: true }, trigger: 'No expenses, or nothing matches the search / filter.' },
    { id: 'older', kind: 'state', name: 'Send icon per expense (older Odoo)', src: 'app', kt: 'hr/expenses/components/ExpenseItemCard.kt:252-275', sim: { odoo17: false },
      trigger: 'Odoo before v17: each card has a Send icon (a check when already sent) and there is no Reports button.' },
    { id: 'sel', kind: 'state', name: 'Selection mode', src: 'app', kt: 'hr/expenses/presentation/ExpensesScreen.kt:236-306', p: { sel: [] },
      trigger: 'Checklist icon. Delete is disabled until something is selected.', outcomes: ['Select all / Unselect all', 'Delete → confirmation', 'Cancel → leaves selection mode'] },
    { id: 'bulk', kind: 'dialog', name: 'Delete selected', src: 'app', kt: 'hr/expenses/presentation/ExpensesScreen.kt:517-577', p: { sel: [] },
      trigger: 'Delete in selection mode.', outcomes: ['Delete → deletes, snackbar with the result', 'Cancel → closes'], open: () => { A.ex_selAll(); later(() => A.ex_selDel(), 300); }, wait: 1000 },
    { id: 'swipe', kind: 'dialog', name: 'Swipe to delete', src: 'app', kt: 'hr/expenses/components/SwipeToDeleteItem.kt:36-98',
      trigger: 'Swipe a card to the left.', outcomes: ['Delete → deletes (snackbar)', 'Cancel → card slides back'], open: () => A.ex_swDel(null, draftId()) },
    { id: 'nodel', kind: 'dialog', name: 'Cannot delete', src: 'app', kt: 'hr/expenses/presentation/ExpensesScreen.kt:507-515',
      trigger: 'The server refuses the delete (the reason comes from the server).', outcomes: ['Okay → closes'], open: () => { A.ex_swDel(null, approvedId()); ok(400); }, wait: 1100 },
    { id: 'noedit', kind: 'dialog', name: 'Cannot edit', src: 'app', kt: 'hr/expenses/components/ExpenseItemCard.kt:290-298',
      trigger: 'Tap an expense that can’t be reported (already in a report, approved…).', outcomes: ['Okay → closes'], open: () => tap('[data-a="ex_open"][data-p="' + lockedId() + '"]') },
    { id: 'filter', kind: 'sheet', name: 'Filter', src: 'app', kt: 'hr/expenses/components/ExpensesFilterBottomSheet.kt:62-240',
      trigger: 'Filter button.', outcomes: ['Apply → validates dates, applies', 'Reset → clears (sheet stays open)', 'X → closes'], open: () => A.ex_filter() },
    { id: 'reports', kind: 'menu', name: 'Reports menu', src: 'app', kt: 'hr/expenses/components/NewAndReportButton.kt:79-105',
      trigger: 'Reports button (Odoo 17+).', outcomes: ['Create Report → checks expenses, then payment type sheet or the report form', 'View Reports → My Reports'], open: () => A.ex_reportsMenu() },
    { id: 'none', kind: 'dialog', name: 'No expense to report', src: 'app', kt: 'hr/expenses/presentation/ExpensesScreen.kt:579-588',
      trigger: 'Create Report when no expense can be reported.', outcomes: ['Okay → closes'],
      open: () => UI.dialog({ icon: 'info', tone: 'info', title: t('invalid_request'), msg: t('you_have_no_expense_to_report'), ok: t('ok') }) },
    { id: 'pay', kind: 'sheet', name: 'Choose payment type', src: 'app', kt: 'hr/expenses/components/PaymentTypeBottomSheet.kt:42-133',
      trigger: 'Create Report when reportable expenses mix company and employee payments.', outcomes: ['Company / Employee → report form for that type', 'X → closes'],
      prep: () => { const d = X().expenses.filter(e => e.state === 'draft'); if (d.length > 1) { d[0].pay = 'company_account'; d[1].pay = 'own_account'; } },
      open: () => { A.ex_reportsMenu(); tap('[data-v="create"]', 450); }, wait: 1100 },
    { id: 'sent', kind: 'snack', name: 'Expense sent', src: 'app', kt: 'hr/expenses/presentation/ExpensesScreen.kt:482-495', sim: { odoo17: false },
      trigger: 'Send icon succeeds (older Odoo).', open: () => tap('[data-a="ex_send"]:not([disabled])'), wait: 1400 },
    { id: 'delSnack', kind: 'snack', name: 'Expense deleted', src: 'app', kt: 'hr/expenses/presentation/ExpensesScreen.kt:462-466', trigger: 'A swipe delete succeeds.', open: () => UI.snack(t('expense_deleted_successfully')) },
  ]);

  const addForm = { mode: 'add', source: 'expenses' };
  add('ExpenseForm', [
    { id: '__main', p: addForm },
    { id: 'edit', kind: 'state', name: 'Edit expense', src: 'app', kt: 'hr/expenses/presentation/EditExpensesScreen.kt:201-260', p: () => ({ mode: 'edit', id: draftId(), source: 'expenses' }),
      trigger: 'Tap an editable expense.', outcomes: ['Update → saves (snackbar)', 'Discard → guard if changed'] },
    { id: 'errs', kind: 'inline', name: 'Required fields', src: 'app', kt: 'hr/expenses/presentation/AddExpensesScreen.kt:178-190, 294-376', p: addForm,
      trigger: 'Save with description, category, amount or currency missing.', open: () => A.ex_formSave() },
    { id: 'cat', kind: 'picker', name: 'Category', src: 'app', kt: 'hr/expenses/components/CategoryDropdown.kt:67-177', p: addForm, trigger: 'Tap Category (searchable).', open: () => A.ex_pickCat() },
    { id: 'date', kind: 'picker', name: 'Expense date', src: 'app', kt: 'hr/expenses/components/ExpenseDate.kt:44-87', p: addForm, trigger: 'Tap the date.', outcomes: ['Apply → sets the date', 'Discard → closes'], open: () => A.ex_pickDate() },
    { id: 'cur', kind: 'picker', name: 'Currency', src: 'app', kt: 'hr/expenses/components/TotalPriceExpenses.kt:124-319', p: addForm, trigger: 'Tap the currency (searchable).', open: () => A.ex_pickCur() },
    { id: 'tax', kind: 'picker', name: 'Included taxes', src: 'app', kt: 'hr/expenses/components/IncludedTaxes.kt:97-271', p: addForm, trigger: 'Tap Included taxes.', open: () => A.ex_pickTax() },
    { id: 'an', kind: 'sheet', name: 'Analytic distribution', src: 'app', kt: 'hr/expenses/components/Analytic Distribution.kt:107-352', p: addForm,
      trigger: 'Tap Analytic distribution.', outcomes: ['Add a Line → new row', 'Delete → removes a row', 'Apply → saves and closes'], open: () => A.ex_analytic() },
    { id: 'up', kind: 'sheet', name: 'Attachment source', src: 'app', kt: 'hr/expenses/components/UploadBottomSheet.kt:45-149', p: addForm,
      trigger: 'Tap the upload box.', outcomes: ['Gallery / Camera / Files → system picker or camera'], open: () => A.ex_upload() },
    { id: 'rm', kind: 'dialog', name: 'Delete attachment', src: 'app', kt: 'hr/expenses/components/AttachmentsSection.kt:195-220', p: addForm,
      trigger: 'Delete on an attachment.', outcomes: ['Delete → removes it', 'Cancel → closes'], open: () => { A.ex_addFile(null, 'gallery'); later(() => A.ex_rmFile(null, 0), 1200); }, wait: 1700 },
    { id: 'discard', kind: 'dialog', name: 'Discard changes?', src: 'app', kt: 'hr/expenses/presentation/AddExpensesScreen.kt:452-473', p: addForm,
      trigger: 'Back or Discard with unsaved changes.', outcomes: ['Discard → leaves without saving', 'Cancel → stays'], open: () => { P().f.name = 'Taxi to client'; back(); } },
    { id: 'created', kind: 'snack', name: 'Expense created / updated', src: 'app', kt: 'hr/expenses/presentation/AddExpensesScreen.kt:211-245, EditExpensesScreen.kt:234-242', p: addForm,
      trigger: 'Save succeeds.', open: () => UI.snack(t('expense_created_successfully')) },
    { id: 'locked', kind: 'snack', name: 'Paid by is locked', src: 'redesign', p: { mode: 'add', source: 'edit_report', paymentMode: 'own_account' },
      trigger: 'Changing Paid by on an expense created from a report (the app ignores the tap silently).', open: () => A.ex_pay(null, 'company_account') },
  ]);

  const repId = (fn) => () => { const r = (X().reports || []).find(fn); return r && r.id; };
  add('Reports', [
    { id: 'empty', kind: 'empty', name: 'No reports yet', src: 'app', kt: 'hr/expenses/presentation/MyReportScreen.kt:261-291', sim: { empty: true }, trigger: 'No reports, or nothing matches.' },
    { id: 'sel', kind: 'state', name: 'Selection mode', src: 'app', kt: 'hr/expenses/presentation/MyReportScreen.kt:126-197', p: { sel: [] }, trigger: 'Checklist icon.' },
    { id: 'bulk', kind: 'dialog', name: 'Delete selected reports', src: 'app', kt: 'hr/expenses/presentation/MyReportScreen.kt:359-408', p: { sel: [] },
      trigger: 'Delete in selection mode.', outcomes: ['Delete → deletes, snackbar', 'Cancel → closes'], open: () => { A.rp_selAll(); later(() => A.rp_selDel(), 300); }, wait: 1000 },
    { id: 'swipe', kind: 'dialog', name: 'Swipe to delete report', src: 'app', kt: 'hr/expenses/components/SwipeToDeleteReportItem.kt:28-77',
      trigger: 'Swipe a report to the left.', outcomes: ['Delete → deletes (snackbar)', 'Cancel → slides back'], open: () => A.rp_swDel(null, repId(r => r.state === 'draft')()) },
    { id: 'noedit', kind: 'dialog', name: 'Cannot edit report', src: 'app', kt: 'hr/expenses/components/ReportCard.kt:301-309',
      trigger: 'Tap a report that isn’t draft or refused.', outcomes: ['Okay → closes'], open: () => tap('[data-a="rp_open"][data-p="' + repId(r => !['draft', 'cancel'].includes(r.state))() + '"]') },
    { id: 'filter', kind: 'sheet', name: 'Status filter', src: 'app', kt: 'hr/expenses/presentation/MyReportScreen.kt:445-470', trigger: 'Filter button.', open: () => A.rp_filter() },
    { id: 'sent', kind: 'snack', name: 'Report sent', src: 'app', kt: 'hr/expenses/presentation/MyReportScreen.kt:335-348', trigger: 'Send on a draft report succeeds.', open: () => tap('[data-a="rp_send"][data-p="' + repId(r => r.state === 'draft')() + '"]'), wait: 1400 },
  ]);

  const repForm = { mode: 'create', type: 'employee' };
  add('ReportForm', [
    { id: '__main', p: repForm },
    { id: 'err', kind: 'inline', name: 'Summary required', src: 'app', kt: 'hr/expenses/presentation/CreateReportScreen.kt:147-148, 227-234', p: repForm, trigger: 'Save with an empty summary.', open: () => A.rf_save() },
    { id: 'noexp', kind: 'dialog', name: 'Add at least one expense', src: 'app', kt: 'hr/expenses/presentation/CreateReportScreen.kt:317-329', p: repForm,
      trigger: 'Save with no expenses in the report.', outcomes: ['Add Expenses → closes and reloads the list', 'Cancel → closes'],
      open: () => { const p = P(); if (p.f) { p.f.name = 'December travel'; p.f.sel = []; } A.rf_save(); }, wait: 1200 },
    { id: 'more', kind: 'sheet', name: 'Add more expenses', src: 'app', kt: 'hr/expenses/components/EditReportBottomSheet.kt:59-216', p: repForm,
      trigger: 'Add more expenses.', outcomes: ['Add → adds to the report', 'New Expense → expense form', 'Discard / X → closes'], open: () => A.rf_addMore() },
    { id: 'discard', kind: 'dialog', name: 'Discard changes?', src: 'app', kt: 'hr/expenses/presentation/CreateReportScreen.kt:331-346', p: repForm,
      trigger: 'Back or Discard with unsaved changes.', open: () => { const p = P(); if (p.f) p.f.name = 'December travel'; back(); } },
  ]);

  /* ---------------- Lunch ---------------- */
  add('Lunch', [
    { id: 'empty', kind: 'empty', name: 'No results found', src: 'app', kt: 'hr/lunch/presentation/LunchScreen.kt:349-360', p: { q: 'zzzz' }, trigger: 'Search or filters match no meal.' },
    { id: 'sup', kind: 'sheet', name: 'Filter by suppliers', src: 'app', kt: 'hr/lunch/components/SuppliersFilterBottomSheet.kt:80-331',
      trigger: 'Supplier button.', outcomes: ['Select all', 'Apply → filters', 'Discard → clears the filter'], open: () => A.lu_suppliers() },
    { id: 'fav', kind: 'sheet', name: 'My favourites', src: 'app', kt: 'hr/lunch/components/MyFavorites.kt:62-145',
      trigger: 'Star button.', outcomes: ['Add to cart (becomes Added)', 'Star → unfavourite', 'Clear favorites → confirmation'], open: () => A.lu_favs() },
    { id: 'clear', kind: 'dialog', name: 'Clear favourites', src: 'app', kt: 'hr/lunch/components/MyFavorites.kt:146-160',
      trigger: 'Clear favorites in the favourites sheet.', outcomes: ['Clear → removes all', 'Cancel → closes'], open: () => { A.lu_favs(); tap('#luclear', 450); }, wait: 1000 },
    { id: 'hist', kind: 'sheet', name: 'Order history', src: 'app', kt: 'hr/lunch/components/MyHistoryBottomSheet.kt:89-176',
      trigger: 'History button.', outcomes: ['Re order → adds the items to the cart (snackbar with View Cart)'], open: () => A.lu_history() },
    { id: 'cart', kind: 'sheet', name: 'My order (cart)', src: 'app', kt: 'hr/lunch/components/MyOrderBottomSheet.kt:73-225',
      trigger: 'Cart button or View Cart.', outcomes: ['− / + quantity', 'Delete → removes the row', 'Order Now → places the order'], open: () => A.lu_cart() },
    { id: 'prod', kind: 'sheet', name: 'Product details', src: 'app', kt: 'hr/lunch/components/LunchBottomSheet.kt:84-235',
      trigger: 'Tap a meal.', outcomes: ['Star → favourite', '− / + quantity', 'Add → adds to cart (snackbar)'], open: () => A.lu_open(null, 1) },
    { id: 'added', kind: 'snack', name: 'Added to cart', src: 'app', kt: 'hr/lunch/presentation/LunchScreen.kt:164-175',
      trigger: 'Add on the product sheet.', outcomes: ['View Cart → opens the cart'], open: () => { A.lu_open(null, 1); tap('#luadd', 450); }, wait: 1100 },
    { id: 'placed', kind: 'snack', name: 'Order placed', src: 'app', kt: 'hr/lunch/presentation/LunchScreen.kt:317-329', trigger: 'Order Now succeeds.', open: () => UI.snack(t('your_order_has_been_placed_successfully')) },
    { id: 'reorder', kind: 'snack', name: 'Order reordered', src: 'app', kt: 'hr/lunch/presentation/LunchScreen.kt:331-344',
      trigger: 'Re order in the history sheet.', outcomes: ['View Cart → opens the cart'], open: () => UI.snack(t('order_reordered_successfully'), { action: t('view_cart_action'), onAction: () => A.lu_cart() }) },
  ]);

  void MD;
})();
