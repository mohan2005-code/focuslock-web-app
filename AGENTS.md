# AGENTS.md — FocusLock

Static React + Vite + Tailwind v4 SPA. There is no backend, and all state is kept in `localStorage`. This is deliberate: the product is meant to have zero external dependencies, so don't add a database unless the user asks for sync or accounts.

## Layout
- `src/lib/store.js`: the single reducer and `useFocusStore()` hook. All state (sessions, active session, apps, overrides, acknowledged, settings) is persisted under the key `focuslock:v1` and synced across tabs with the `storage` event. If you change the shape, update `normalize()` so older saved data still loads.
- `src/lib/stats.js`: derived data (today's summary, streak, 7-day series, per-app status). Keep components free of business math.
- `src/lib/format.js`, `quotes.js`, `sound.js`: helpers.
- `src/components/`: `FocusView` (timer and summary), `LimitsView`, `HistoryView`, `SettingsView`, `LockOverlay` (with `HoldToUnlock`), and `ui.jsx` (Card, Button, Bar, Toggle, Icon, Logo).
- `src/App.jsx`: tab routing (URL hash), the `now` ticker, session completion, usage simulation, and choosing which overlay to show.
- `public/`: `manifest.webmanifest`, `sw.js`, `favicon.svg`, `icons/*.png`.

## Non-obvious decisions
- The active session is stored as timestamps (`accumulatedSec` + `resumedAt`), never as a ticking counter. Remaining time is always derived from `Date.now()`, so it survives refreshes and closed tabs.
- Overlay priority: a running focus session wins over app locks. An app lock overlay appears once per app per day. "Back to focus" acknowledges it (the app stays locked until midnight). Emergency Unlock adds the app to `overrides[day]`.
- Strict sessions ignore `pause` in the reducer, not just in the UI.
- Sessions stopped before 30 seconds are not recorded.
- "Simulate" adds 60 s of usage per real second for demo purposes.
- Colors: emerald means active focus and crimson (custom `--color-crimson-*` in `src/index.css`) means locked or strict. Surfaces are zinc.
- Progress bars animate with `scaleX`/`scaleY` transforms, not width or height.
