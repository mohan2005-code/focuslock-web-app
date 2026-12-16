import { useState } from 'react'
import { Button, Card, Eyebrow, Icon, Toggle } from './ui.jsx'
import { isNative } from '../lib/native.js'

export default function SettingsView({ state, dispatch, installPrompt, onInstall }) {
  const { settings } = state
  const [goalDraft, setGoalDraft] = useState(String(settings.dailyGoalMin))
  const set = (patch) => dispatch({ type: 'settings', patch })

  const commitGoal = () => {
    const n = Math.round(Number(goalDraft))
    if (Number.isFinite(n) && n >= 5 && n <= 960) set({ dailyGoalMin: n })
    else setGoalDraft(String(settings.dailyGoalMin))
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <Card className="p-5 sm:p-6">
        <Eyebrow>Focus</Eyebrow>
        <div className="mt-2 divide-y divide-zinc-800">
          <div className="flex items-center justify-between gap-4 py-3">
            <span>
              <span className="block text-sm font-semibold text-zinc-100">Daily focus goal</span>
              <span className="mt-0.5 block text-sm text-zinc-400">Used for the goal bar and history chart.</span>
            </span>
            <span className="flex items-center gap-1">
              {[-15, 15].map((d) => (
                <Button
                  key={d}
                  variant="ghost"
                  className="size-9 text-lg"
                  aria-label={d < 0 ? 'Decrease goal' : 'Increase goal'}
                  onClick={() => {
                    const n = Math.min(960, Math.max(5, settings.dailyGoalMin + d))
                    set({ dailyGoalMin: n })
                    setGoalDraft(String(n))
                  }}
                >
                  {d < 0 ? '−' : '+'}
                </Button>
              ))}
              <input
                type="number"
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                onBlur={commitGoal}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                aria-label="Daily focus goal in minutes"
                className="tabular h-9 w-16 rounded-xl border border-zinc-800 bg-zinc-950 text-center font-mono text-zinc-100 outline-none focus:border-emerald-400/60"
              />
              <span className="text-xs text-zinc-500">min</span>
            </span>
          </div>
          <Toggle
            checked={settings.strict}
            onChange={(v) => set({ strict: v })}
            tone="crimson"
            label="Start in Strict Lock mode"
            description="Sessions can't be paused or ended early."
          />
          <Toggle
            checked={settings.emergencyUnlock}
            onChange={(v) => set({ emergencyUnlock: v })}
            label="Emergency Unlock button"
            description={
              settings.emergencyUnlock
                ? 'Hold for 5 seconds on the lock screen to break a strict session or an app lock.'
                : 'Off: strict sessions run to the end and app locks hold until midnight.'
            }
          />
          <Toggle checked={settings.sound} onChange={(v) => set({ sound: v })} label="Completion chime" description="A soft tone when a session finishes." />
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <Eyebrow>App</Eyebrow>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-sm text-zinc-400">
            {isNative
              ? 'FocusLock works offline and stores everything on this device only.'
              : 'FocusLock works offline and stores everything on this device only. Install it to your home screen for a full-screen, app-like experience.'}
          </p>
          {!isNative && (
            <Button variant="ghost" className="h-10 px-4 text-sm" disabled={!installPrompt} onClick={onInstall}>
              <Icon name="download" className="size-4" /> {installPrompt ? 'Install FocusLock' : 'Use browser menu to install'}
            </Button>
          )}
        </div>
      </Card>

      <Card className="border-crimson-900/60 p-5 sm:p-6">
        <Eyebrow className="text-crimson-400/80">Data</Eyebrow>
        <div className="mt-3 flex flex-wrap gap-2.5">
          <Button
            variant="ghost"
            className="h-10 px-4 text-sm"
            onClick={() => window.confirm('Delete all focus session history?') && dispatch({ type: 'clearHistory' })}
          >
            <Icon name="trash" className="size-4" /> Clear session history
          </Button>
          <Button
            variant="ghost"
            className="h-10 px-4 text-sm hover:border-crimson-500/60! hover:text-crimson-300!"
            disabled={!!state.active}
            onClick={() => {
              if (window.confirm('Reset FocusLock completely? This removes sessions, limits and settings.')) {
                dispatch({ type: 'reset' })
                setGoalDraft('120')
              }
            }}
          >
            <Icon name="reset" className="size-4" /> Reset everything
          </Button>
        </div>
      </Card>
    </div>
  )
}
