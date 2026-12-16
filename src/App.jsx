import { useCallback, useEffect, useState } from 'react'
import { dayKey, remainingSec, useFocusStore } from './lib/store.js'
import { appStatus } from './lib/stats.js'
import { fmtClock } from './lib/format.js'
import { chime } from './lib/sound.js'
import { useAndroidBackButton } from './lib/native.js'
import FocusView from './components/FocusView.jsx'
import LimitsView from './components/LimitsView.jsx'
import HistoryView from './components/HistoryView.jsx'
import SettingsView from './components/SettingsView.jsx'
import LockOverlay from './components/LockOverlay.jsx'
import { Icon, Logo } from './components/ui.jsx'

const TABS = [
  { id: 'focus', label: 'Focus', icon: 'focus' },
  { id: 'limits', label: 'Limits', icon: 'limits' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
]

function useNow(ms) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    const onVis = () => setNow(Date.now())
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [ms])
  return now
}

function useHashTab() {
  const read = () => {
    const h = window.location.hash.replace('#', '')
    return TABS.some((t) => t.id === h) ? h : 'focus'
  }
  const [tab, setTabState] = useState(read)
  useEffect(() => {
    const on = () => setTabState(read())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const setTab = useCallback((id) => {
    if (id === 'focus') history.replaceState(null, '', window.location.pathname)
    else window.location.hash = id
    setTabState(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])
  return [tab, setTab]
}

export default function App() {
  const [state, dispatch] = useFocusStore()
  const now = useNow(500)
  const [tab, setTab] = useHashTab()
  const [simulatingId, setSimulatingId] = useState(null)
  const [toast, setToast] = useState(null)
  const [installPrompt, setInstallPrompt] = useState(null)

  const today = dayKey(now)
  const { active, settings } = state
  const remaining = active ? remainingSec(active, now) : 0
  const focusRunning = !!(active && active.resumedAt)

  // Finish the session when the countdown hits zero (also on reload after it expired).
  useEffect(() => {
    if (active && remaining <= 0) {
      dispatch({ type: 'complete', now: Date.now() })
      if (settings.sound) chime()
      setToast({ tone: 'emerald', text: 'Session complete. Nice work, take a short break.' })
    }
  }, [active, remaining, settings.sound, dispatch])

  // Simulated live usage: 1 minute of app time per real second.
  useEffect(() => {
    if (!simulatingId) return
    const id = setInterval(() => dispatch({ type: 'logUsage', id: simulatingId, sec: 60, day: dayKey() }), 1000)
    return () => clearInterval(id)
  }, [simulatingId, dispatch])

  useEffect(() => {
    if (!simulatingId) return
    const app = state.apps.find((a) => a.id === simulatingId)
    if (!app || focusRunning || appStatus(app, state, today).locked) setSimulatingId(null)
  }, [state, simulatingId, focusRunning, today])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(id)
  }, [toast])

  useEffect(() => {
    document.title = active ? `${fmtClock(remaining)} · ${active.resumedAt ? 'Focusing' : 'Paused'} · FocusLock` : 'FocusLock — Stay on Track'
  }, [active, remaining])

  useEffect(() => {
    const on = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', on)
    return () => window.removeEventListener('beforeinstallprompt', on)
  }, [])

  const install = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice.catch(() => null)
    setInstallPrompt(null)
  }

  // Which lock (if any) takes over the screen. Focus sessions win over app locks.
  const acknowledged = state.acknowledged[today] || []
  const lockedApp = !focusRunning ? state.apps.find((a) => appStatus(a, state, today).locked && !acknowledged.includes(a.id)) : null
  const overlay = focusRunning ? 'focus' : lockedApp ? 'app' : null

  // Android hardware back: never dismisses a lock screen; otherwise steps back to the Focus tab, then backgrounds the app.
  useAndroidBackButton(() => {
    if (overlay) return true
    if (tab !== 'focus') {
      setTab('focus')
      return true
    }
    return false
  })

  const views = {
    focus: <FocusView state={state} dispatch={dispatch} now={now} setTab={setTab} />,
    limits: <LimitsView state={state} dispatch={dispatch} now={now} simulatingId={simulatingId} setSimulatingId={setSimulatingId} />,
    history: <HistoryView state={state} now={now} />,
    settings: <SettingsView state={state} dispatch={dispatch} installPrompt={installPrompt} onInstall={install} />,
  }

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[32rem] bg-[radial-gradient(ellipse_at_top,rgba(52,211,153,0.08),transparent_60%)]" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-32 sm:px-6 md:pb-14" aria-hidden={overlay ? true : undefined}>
        <header className="flex items-center justify-between gap-4 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-5 sm:pt-[calc(env(safe-area-inset-top)+1.75rem)] sm:pb-7">
          <button type="button" onClick={() => setTab('focus')} className="flex items-center gap-3 text-left">
            <Logo className="size-10" />
            <span>
              <span className="block font-display text-lg leading-none font-semibold tracking-tight text-zinc-50">FocusLock</span>
              <span className="mt-1 block text-xs text-zinc-500">
                {new Date(now).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-1 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-1 md:flex" aria-label="Primary">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  tab === t.id ? 'bg-zinc-800 text-zinc-50' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <Icon name={t.icon} className={`size-4 ${tab === t.id ? 'text-emerald-400' : ''}`} />
                {t.label}
              </button>
            ))}
          </nav>

          {active && !active.resumedAt && (
            <button
              type="button"
              onClick={() => setTab('focus')}
              className="tabular rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 font-mono text-xs text-zinc-300 md:hidden"
            >
              ⏸ {fmtClock(remaining)}
            </button>
          )}
        </header>

        <main key={tab} className="animate-rise">
          {views[tab]}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800/80 bg-zinc-950/85 backdrop-blur-xl md:hidden"
        aria-label="Primary"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 px-2 pt-2">
          {TABS.map((t) => {
            const on = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={on ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${on ? 'text-emerald-300' : 'text-zinc-500'}`}
              >
                <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors ${on ? 'bg-emerald-400/15' : ''}`}>
                  <Icon name={t.icon} className="size-5" />
                </span>
                {t.label}
              </button>
            )
          })}
        </div>
      </nav>

      {toast && (
        <div className="animate-rise fixed inset-x-0 top-[calc(env(safe-area-inset-top)+1rem)] z-[60] flex justify-center px-4" role="status">
          <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-400/30 bg-zinc-900/95 px-4 py-3 text-sm text-zinc-100 shadow-2xl backdrop-blur">
            <span className="grid size-6 place-items-center rounded-full bg-emerald-400/20 text-emerald-300">
              <Icon name="check" className="size-3.5" />
            </span>
            {toast.text}
          </div>
        </div>
      )}

      {overlay === 'focus' && <LockOverlay key="focus" mode="focus" state={state} now={now} dispatch={dispatch} />}
      {overlay === 'app' && (
        <LockOverlay
          key={lockedApp.id}
          mode="app"
          app={lockedApp}
          state={state}
          now={now}
          dispatch={dispatch}
          onBackToFocus={() => {
            dispatch({ type: 'acknowledge', id: lockedApp.id, day: today })
            setTab('focus')
          }}
        />
      )}
    </>
  )
}
