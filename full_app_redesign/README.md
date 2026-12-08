# InspireHub HR — Full Redesign · Interactive Prototype

A clickable HTML/CSS/JS prototype of the **entire** redesigned HR app. Every screen, dialog, bottom sheet and flow found in the Android project is represented with realistic sample data. Nothing talks to a backend and **no Android project file was modified** — this folder only reads the app's string resources (and copies the three language-flag images) as inputs.

## Open it

1. Open `index.html` in **Google Chrome** (double-click, or drag it into a Chrome window). No server or install needed.
2. Use the phone on the left exactly like a device. The panel on the right is a prototype control panel, not part of the design.

> Fonts (Inter / IBM Plex Sans Arabic) load from Google Fonts when online; offline the prototype falls back to system fonts.

## The control panel

| Control | What it does |
|---|---|
| **Light / Dark** | Switches the whole app theme (also available in the app: Settings › Dark mode). |
| **English / العربية / السعودية** | Switches language; Arabic and Saudi switch the phone to RTL with Arabic-Indic digits. Text comes from the app's real `values`, `values-ar` and `values-ar-rSA` string files. (Also in-app: Settings › Language.) |
| **◀ Android Back** (or **Esc**) | System back: closes the top dialog/sheet first, then navigates back, following each screen's real back rules. |
| **Device scenarios** | Simulates conditions the app reacts to: fingerprint hardware (enrolled / none enrolled / no sensor / unavailable), location (inside / outside range / different branch / permission denied / GPS off / fake GPS), network (online / offline / offline with changed clock), battery optimisation, Odoo version (v17 reports vs. per-expense send) and empty-data states. |
| **Simulate push notification** | Adds a new notification (shows the "new" marker in Notifications). |
| **Update available** | Shows the in-app update dialog from the splash screen. |
| **Jump to screen** | Opens any screen directly. |
| **Reset** | First launch (back to QR scan), replay the "What's new" wizards, or reset all sample data. |

State (theme, language, session, cart, created expenses, time-off requests…) is kept in the browser's localStorage so the prototype behaves consistently between reloads. Use **Reset** to start over.

## Inspect Mode (design specs for Jetpack Compose)

A Figma-like inspector for implementing the design in Compose. It is a separate tool (`css/inspect.css`, `js/inspect.js`); with Inspect Mode off the prototype looks and behaves exactly as before.

- **Turn on/off:** the **Inspect** button (bottom-left) or the **I** key. **Esc** deselects, and a second Esc turns it off.
- **Select:** click any element in the phone. Hover previews it with its name and size. The selected element gets a blue outline, its padding is shaded green and its margin orange.
- **Interact while inspecting:** **Alt + click** uses the prototype normally (open the drawer, a sheet, a dialog…), then inspect what opened.
- **Navigate nested elements:** use the breadcrumb, the Children chips, or **↑** parent, **↓** first child and **← →** siblings.
- **Copy:** click any value to copy it. **Copy All** copies the whole spec as text, and **Copy Compose** copies the code snippet.
- **Sections:** Overview, Layout, Typography, Colors, Borders & Effects, Icon/Image, Responsive (phones & tablets), Android Compose snippet, and Android source.

Every value has a tag that says where it comes from:

| Tag | Meaning |
|---|---|
| **CSS** | The actual value in this mockup, measured live from the browser's computed style. |
| **COMPOSE** | A recommendation: responsive Compose equivalents (`fillMaxWidth()`, `weight(1f)`, `heightIn(min = …)`, `Arrangement.spacedBy(…)`, `RoundedCornerShape(…)`, `Color(0xFF…)`…). Spacing, padding and radii are rounded to a 2/4-dp grid, with a note when that changes a value. Fixed component sizes (icons, avatars, buttons) keep their exact size. |
| **ANDROID** | Verified by reading the Kotlin source read-only: theme colours from `ui/theme/Theme.kt` + `Color.kt` (shown only when the HEX is identical, per light/dark scheme), typography from `Type.kt`, and component specs for the Profile cards, Bottom Bar, Drawer profile row and `MyDialog`/`SmallButtons`. Because the mockup is a redesign, these can differ from the CSS on purpose. |

The responsive section classifies each element as **Fixed** (icons, small controls), **Flexible** (cards, content containers) or **Adaptive** (rows that should reflow, e.g. `FlowRow` / `BoxWithConstraints`). It estimates widths at 320 / 360 / 411 / 600 dp and adds font-scale, touch-target and tablet notes. The mockup phone is 382px wide, and 1 CSS px ≈ 1 dp.

## Suggested journeys

1. **First launch** — Reset › First launch → Splash → **Scan QR** (tap *Scan a QR Code* to open the simulated camera, or paste a code) → **Sign In** (any email/password; password `wrong`, email starting `limit` or containing `nocompany` show the error paths) → **Choose protection** → PIN (create + confirm) or Fingerprint (system prompt with simulated success/failure) or *No Protection* (+ *Don't show this again*) → **What's new** wizards (Profile, Deduction, Saudi Arabic, Sound) → **Home**.
2. **Attendance day** — Home → *Check Out* (worked-hours confirmation) → *Check In* (sound feedback). Try the location / offline scenarios from the panel.
3. **Navigation** — bottom bar (Home · Time Off · Profile · Notifications · Attendance) and the drawer (☰, opens from the end side like the app) for Deduction, Expenses, Lunch, Notifications and Settings.
4. **Time Off** — tap a calendar day to request leave (try Permission, Half day, Sick leave with attachment) or tap a day with requests to see/delete them.
5. **Expenses** — New Expense (full form, taxes, analytic distribution, attachments) → Reports › Create Report → submit; selection mode & swipe-to-delete.
6. **Lunch** — browse/search/filter suppliers, favourites, add to cart, order, history & re-order.
7. **Settings** — language, dark mode, change protection method (re-verifies PIN/fingerprint), reminders permission flow, refresh configurations, change company, logout.
8. **Relaunch** — after setting a PIN or fingerprint, Jump to › Splash to see the locked start (Enter PIN / fingerprint unlock).

## Structure

```
index.html            phone frame + control panel
css/app.css           design system: tokens (light & dark), components, overlays
css/screens.css       start-up / protection / home / settings styles
js/strings.js         generated from the app's strings.xml (en / ar / ar-rSA) — tools/extract_strings.ps1
js/i18n.js            t(), digits, dates; prototype-only copy in en/ar(/sa)
js/icons.js           line-icon set
js/app.js             router & back stack, state, sheets/dialogs/pickers/snackbar, app bar, bottom nav, drawer
js/panel.js           prototype control panel
js/inspect.js         Inspect Mode: Figma-like inspector + Compose recommendations (tool only)
css/inspect.css       Inspect Mode panel / highlight styles (tool only)
js/screens/*.js       auth (splash, QR, sign-in, protection, PIN, fingerprint, wizards), home, more (profile,
                      notifications, deduction, settings), attendance, timeoff, expenses, lunch
assets/               language flags copied from the app's drawables
tools/                string extractor, headless screenshot / error-check / end-to-end scripts
shots/                screenshots produced during testing
INVENTORY.md          the screen & feature inventory the redesign is based on
```

## Design notes

- **Identity**: forest green `#4B644A` on white, `#F5F5F5` input fields (light). Dark theme uses a deep green-black surface stack with a soft sage accent `#9DCB97` for AA contrast.
- **System**: 8/12/16/20/28 px radii, Inter + IBM Plex Sans Arabic, line icons, tinted icon tiles, grouped lists, bottom sheets for pickers/forms, centred dialogs for confirmations, snackbars for results.
- **Chosen options from the earlier comparison boards**: Fingerprint = *Pulse rings* (A), PIN = *Dots + round keypad* (A), Settings = *Grouped list with current method*. These can be swapped.
- **Improvements over the current app** (no new features): consistent statuses as translated colour badges, visible current language / protection method, feedback snackbars where the app is silent (e.g. refresh configurations, time-off request saved), cart count on Lunch, timeline axis labels that match the bars, currency on report totals.

## UI catalog (components per screen)

The control panel has a **Components** section for the screen you have open. It lists every dialog, bottom sheet, picker, menu, snackbar, loading/empty state and inline message of that screen, found by tracing the Kotlin code.

- **Click an item** to open it in its real screen context, with the device scenario it needs (e.g. *Location permission required* switches the scenario to "permission denied" and taps Check In).
- The **details card** shows when it appears in the app, what is on screen now (title, message, button labels read from the rendered component), what each button does, and the **Android source** file and lines.
- **App** = exists in the Android code. **Redesign** = feedback or a state this prototype adds where the app shows nothing (e.g. snackbars after refresh / time-off saved).
- **↻ Show again** re-opens it; **↩ Main screen** closes it and restores the scenario you had before.
- **Search** finds components on every screen; the *Jump to screen* list shows each screen's component count.
- Android system dialogs (notification / location permission) are listed for completeness but aren't drawn.

Files: `js/catalog.js` (engine + panel section), `js/catalog-items.js` (the entries, with Kotlin file:line references).
