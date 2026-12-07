# Stage 1 — Screen & feature inventory (from the Android source, read-only)

Source: `app/src/main/java/net/inspirehub/hr` (~41k lines, 270 Kotlin files) + `res/values*/strings.xml` (470 strings × en / ar / ar-rSA). Every item below is represented in the prototype (prototype route in brackets).

## Start-up & navigation
- **Splash** [Splash] — animated logo; in-app update dialog (Update / Later). Start destination rules: notification-open → Sign in / Protection / Notifications; token+fingerprint → Fingerprint; token+PIN → Enter PIN; protection skipped → Home; no token → Sign in; first run → Scan QR.
- **Session expired** → Sign in (stack cleared). **Logout** (drawer & settings) → Sign in.
- **Bottom bar** (Home · Time Off · Profile centre button — shows the employee photo once the Profile API has returned one, otherwise the default · Notifications · Attendance). **App bar** (back, centred title, menu). **Drawer** (opens from end side): header (logo, app name, welcome), profile row (employee photo shared from the Profile screen, else default avatar) → Profile, items Home / Time Off / Attendance History / Deduction / Expenses / Lunch / Notifications / Settings, footer version + Logout (confirm dialog).

## Onboarding & protection
- **Scan QR** [ScanQr] — camera scan (portrait capture) or manual company info + Next; invalid-input error dialog; back exits.
- **Sign in** [SignIn] — back to Scan, Email, Password (visibility toggle), inline errors (device limit, email/password incorrect), "company ID or API key incorrect" dialog → Scan QR again, loading overlay.
- **Protection** [Protection] — Use Fingerprint (only with hardware), Use PIN Code, No Protection, Don't show this again; back arrow only when opened from Settings.
- **Fingerprint** [Fingerprint] — register / confirm-to-change / unlock; BiometricPrompt; success / failed status; not-enrolled (go to settings), no sensor, unavailable, not supported.
- **PIN** [PinCreate · PinConfirm · PinEnter] — Choose a PIN (4 digits), Confirm (mismatch error), Enter PIN (incorrect PIN, Forget your password? → choose new PIN; change-protection variant).
- **What's new wizards** [WizardProfile · WizardDeduction · WizardSaudi · WizardSound] — shown once each before Home; Explore / Skip.

## Home — Check in / out [Home]
Date header, menu, greeting (morning/afternoon/evening + first name), welcome lines, Sun–Thu week strip, big status ("You're in." / "Day done." / Loading), status pill with time, offline message, outside-range / permission-denied / GPS-off warnings, check button (states: in/out/disabled/loading), battery-optimisation warning card, summary (Check In · Check Out · Status). Dialogs: fake location, different branch, time changed offline, location permission, enable GPS, error, background location (with settings illustration), battery optimisation (with note), check-out confirmation with worked hours (online/offline variants). Snackbars: offline saved, wait one minute, unable to open settings. Sound on success.

## Attendance History [Attendance]
Tabs List / Timeline / Calendar, filter button, period navigator (day/week/month/quarter/year/custom). List: list / grid / large-card views (date, work-entry badges, worked hours, progress, attendance %). Timeline: per-day coloured bars. Calendar: segmented day rings + Attendance Summary (donut, total days, per-type counts, expected vs worked hours). Filter sheet: attendance status (work-entry types), time period, period selector / custom From–To, date validation, Apply / Reset. Day details sheet: Time Summary, Work Entry Details, Attendance Sessions. Loading & empty states.

## Time Off [TimeOff]
Leave balance cards, calendar with status icons (valid / confirmed-draft / refused) in leave colours, weekends & holidays, status legend, leave-type legend. Day tap → request sheet; day with requests → details sheet (cards, status, delete draft/confirm with confirm dialog, "create another leave request"). Request sheet: type, half day, dates (range dialog), period morning/night, permission period & duration, time pickers, duration (days/hours), description, attachments (when required), casual leave info/warning, Save / Discard, validations and error dialogs. Offline state with Retry.

## Deduction [Deduction]
Status card (minutes ring used/allowed, 4-line server message with highlighted numbers), This Month Summary (Allowed · Used · Remaining · Excess), Previous Month Overview; loading; "No Deductions Found".

## Expenses [Expenses · ExpenseForm · Reports · ReportForm]
List with search, filter sheet (date range, status, attachment), selection mode (select all, bulk delete), swipe-to-delete, locked "Cannot Edit", per-expense send (Odoo < 17), New Expense, Reports menu (Create Report / View Reports), payment-type sheet, "no expense to report". Add/Edit form: description, category (search, code, description), date, total + currency (conversion), included taxes, analytic distribution sheet, paid by, notes, attachments (gallery/camera/files sheet, delete confirm), Save/Update/Discard, discard-changes guard. My Reports: search, status filter, cards with collapsible expenses, submit, swipe/bulk delete, Create another report. Create/Edit report: summary, paid by, your expenses, add-more sheet (Add / New Expense), validations, snackbars.

## Lunch [Lunch]
Search, supplier filter sheet (select all, apply/discard), favourites sheet (add to cart / added, unfavourite, clear-all confirm), category chips, history sheet (grouped by day, re-order), my-order sheet (quantity, delete, total, Order Now), product cards (New badge, favourite), product sheet (description, supplier, price, note to restaurant, quantity, Add total), snackbars with View Cart, empty states.

## Notifications [Notifications]
Permission dialog (Android 13+), loading, grouped by Today / Yesterday / date, approved vs other icon, time, "new" dot until the screen is left, empty state. Read-only (no delete/mark actions in the app).

## Profile [Profile]
Data from the Employee Profile API (`POST /api/employee_profile` with `employee_token`, read from `result.profile`); loading, error (Retry) and empty states. Header (Base64 photo or initials fallback, name, job title, department + badge chips), Personal information (Contact: work/private email & phones · Personal details: gender, marital status, nationality, birthday, place of birth), Work information (job position, department, manager, coach, company, employee type, badge ID, joining date), Work locations (every `allowed_locations` entry, numbered: name, street/zip/city/country, allowed distance) / no locations. Odoo `false` values are never shown — the row is hidden.

## Settings [Settings]
General: Change company (confirm → Scan QR), Language (inline list: Arabic, Saudi Arabic, English), Dark mode. Security: Change protection method (confirm → re-verify fingerprint / PIN → Protection). Reminders: Check-in / Check-out reminder switches with explanation → background-location → battery-optimisation dialog chain, battery warning row, Hide auto notification. Account: Refresh configurations, Logout (confirm).

## Shared components
Dialog (title, message/custom content, confirm/dismiss, loading), small/full buttons, snackbar (with View Cart action), small & full-screen loading, calendar picker, dropdowns, switches, checkboxes, bottom sheets.
