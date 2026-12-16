import { useState } from 'react'
import { APP_COLORS, dayKey } from '../lib/store.js'
import { fmtClock, fmtMinutes, secondsUntilMidnight } from '../lib/format.js'
import { appStatus } from '../lib/stats.js'
import { barTone } from './FocusView.jsx'
import { Bar, Button, Card, Eyebrow, Icon } from './ui.jsx'

const SUGGESTIONS = [
  { name: 'TikTok', color: '#38bdf8', limitMin: 20 },
  { name: 'Reddit', color: '#f59e0b', limitMin: 25 },
  { name: 'Netflix', color: '#ff4040', limitMin: 60 },
  { name: 'News', color: '#a3e635', limitMin: 15 },
  { name: 'Shopping', color: '#f472b6', limitMin: 15 },
]

function AddAppForm({ dispatch, existing }) {
  const [name, setName] = useState('')
  const [limit, setLimit] = useState('30')
  const [color, setColor] = useState(APP_COLORS[5])
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const n = name.trim()
    const l = Math.round(Number(limit))
    if (!n) return setError('Give it a name, like “YouTube” or “news sites”.')
    if (existing.some((a) => a.name.toLowerCase() === n.toLowerCase())) return setError(`${n} is already on your list.`)
    if (!Number.isFinite(l) || l < 1 || l > 1440) return setError('Daily limit must be between 1 and 1440 minutes.')
    dispatch({ type: 'addApp', name: n, limitMin: l, color })
    setName('')
    setError('')
  }

  const unused = SUGGESTIONS.filter((s) => !existing.some((a) => a.name.toLowerCase() === s.name.toLowerCase()))

  return (
    <Card className="p-5 sm:p-6">
      <Eyebrow>Add an app or website</Eyebrow>
      <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
        <div className="grid grid-cols-[1fr_6.5rem] gap-2.5">
          <label className="block">
            <span className="sr-only">Name</span>
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="e.g. YouTube, reddit.com"
              maxLength={32}
              className="h-12 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 text-zinc-100 placeholder:text-zinc-600 outline-none transition focus:border-emerald-400/60"
            />
          </label>
          <label className="relative block">
            <span className="sr-only">Daily limit in minutes</span>
            <input
              type="number"
              min={1}
              max={1440}
              inputMode="numeric"
              value={limit}
              onChange={(e) => {
                setLimit(e.target.value)
                setError('')
              }}
              className="tabular h-12 w-full rounded-2xl border border-zinc-800 bg-zinc-950/60 pr-11 pl-4 font-mono text-zinc-100 outline-none transition focus:border-emerald-400/60"
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-zinc-500">min</span>
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5" role="radiogroup" aria-label="Color">
            {APP_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={color === c}
                aria-label={`Color ${c}`}
                onClick={() => setColor(c)}
                className={`size-7 rounded-full border-2 transition-transform active:scale-90 ${color === c ? 'scale-110 border-zinc-100' : 'border-transparent'}`}
                style={{ background: c }}
              />
            ))}
          </div>
          <Button type="submit" variant="primary" className="h-11 px-5">
            <Icon name="plus" className="size-4" /> Add limit
          </Button>
        </div>
        {error && <p className="text-sm text-crimson-300">{error}</p>}
        {unused.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800 pt-4">
            <span className="text-xs text-zinc-500">Quick add:</span>
            {unused.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => dispatch({ type: 'addApp', ...s })}
                className="rounded-full border border-zinc-800 px-3 py-1 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100"
              >
                + {s.name} · {s.limitMin}m
              </button>
            ))}
          </div>
        )}
      </form>
    </Card>
  )
}

function AppCard({ app, state, dispatch, now, simulating, onSimulate, focusRunning, index }) {
  const day = dayKey(now)
  const st = appStatus(app, state, day)
  const [editing, setEditing] = useState(false)
  const [limitDraft, setLimitDraft] = useState(String(app.limitMin))
  const blocked = st.locked || focusRunning

  const log = (min) => dispatch({ type: 'logUsage', id: app.id, sec: min * 60, day })
  const saveLimit = () => {
    const n = Math.round(Number(limitDraft))
    if (Number.isFinite(n) && n >= 1 && n <= 1440) dispatch({ type: 'updateApp', id: app.id, patch: { limitMin: n } })
    else setLimitDraft(String(app.limitMin))
    setEditing(false)
  }

  return (
    <li
      className={`animate-rise rounded-3xl border p-4 transition-colors sm:p-5 ${
        st.locked ? 'border-crimson-500/40 bg-crimson-950/40' : 'border-zinc-800/80 bg-zinc-900/60'
      }`}
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-start gap-3.5">
        <div
          className="grid size-11 shrink-0 place-items-center rounded-2xl font-display text-lg font-semibold"
          style={{ background: `${app.color}22`, color: app.color, boxShadow: `inset 0 0 0 1px ${app.color}44` }}
        >
          {app.name.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate font-semibold text-zinc-100">{app.name}</h3>
            {st.locked ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-crimson-500/20 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-crimson-300 uppercase">
                <Icon name="lock" className="size-3" /> Locked
              </span>
            ) : st.overridden ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-400">
                <Icon name="unlock" className="size-3" /> Unlocked
              </span>
            ) : simulating ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                <span className="size-1.5 animate-pulse rounded-full bg-amber-300" /> In use
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2 text-sm">
            <span className="tabular font-mono text-zinc-300">
              {fmtMinutes(st.used)} <span className="text-zinc-600">/</span>{' '}
              {editing ? (
                <input
                  autoFocus
                  type="number"
                  min={1}
                  max={1440}
                  value={limitDraft}
                  onChange={(e) => setLimitDraft(e.target.value)}
                  onBlur={saveLimit}
                  onKeyDown={(e) => e.key === 'Enter' && saveLimit()}
                  aria-label={`Daily limit for ${app.name} in minutes`}
                  className="w-16 rounded-lg border border-emerald-400/50 bg-zinc-950 px-1.5 text-center text-zinc-100 outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setLimitDraft(String(app.limitMin))
                    setEditing(true)
                  }}
                  className="text-zinc-500 underline decoration-zinc-700 decoration-dotted underline-offset-4 hover:text-zinc-200"
                  title="Edit daily limit"
                >
                  {fmtMinutes(app.limitMin * 60)}
                </button>
              )}
            </span>
            <span className={`text-xs ${st.locked ? 'text-crimson-300' : st.ratio >= 0.75 && !st.overridden ? 'text-amber-300' : 'text-zinc-500'}`}>
              {st.locked
                ? `resets in ${fmtClock(secondsUntilMidnight(now))}`
                : st.overridden
                  ? 'emergency unlocked today'
                  : `${fmtMinutes(st.remaining)} before lock`}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <Bar ratio={st.ratio} className={barTone(st)} height="h-2.5" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {[1, 5, 15].map((m) => (
          <Button key={m} variant="ghost" className="h-9 px-3 text-sm" disabled={blocked} onClick={() => log(m)}>
            +{m}m
          </Button>
        ))}
        <Button
          variant="ghost"
          className={`h-9 px-3 text-sm ${simulating ? 'border-amber-400/50 text-amber-200' : ''}`}
          disabled={blocked && !simulating}
          onClick={onSimulate}
          title="Simulates live usage: 1 minute per second"
        >
          {simulating ? <Icon name="pause" className="size-3.5" /> : <Icon name="play" className="size-3.5" />}
          {simulating ? 'Stop' : 'Simulate'}
        </Button>
        <span className="flex-1" />
        <Button
          variant="subtle"
          className="size-9"
          onClick={() => dispatch({ type: 'resetUsage', id: app.id, day })}
          title={`Reset today's usage for ${app.name}`}
          aria-label={`Reset today's usage for ${app.name}`}
        >
          <Icon name="reset" className="size-4" />
        </Button>
        <Button
          variant="subtle"
          className="size-9 hover:text-crimson-300!"
          onClick={() => window.confirm(`Stop tracking ${app.name}?`) && dispatch({ type: 'removeApp', id: app.id })}
          title={`Remove ${app.name}`}
          aria-label={`Remove ${app.name}`}
        >
          <Icon name="trash" className="size-4" />
        </Button>
      </div>
      {focusRunning && !st.locked && <p className="mt-3 text-xs text-zinc-500">Usage logging is paused during focus sessions.</p>}
    </li>
  )
}

export default function LimitsView({ state, dispatch, now, simulatingId, setSimulatingId }) {
  const day = dayKey(now)
  const focusRunning = !!(state.active && state.active.resumedAt)
  const totals = state.apps.reduce(
    (acc, a) => {
      const st = appStatus(a, state, day)
      acc.used += st.used
      acc.limit += st.limit
      if (st.locked) acc.locked++
      return acc
    },
    { used: 0, limit: 0, locked: 0 },
  )

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <Card className="p-5 sm:p-6">
          <Eyebrow>Screen time today</Eyebrow>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="tabular font-display text-4xl font-semibold text-zinc-50">{fmtMinutes(totals.used)}</span>
            <span className="text-sm text-zinc-500">of {fmtMinutes(totals.limit)} allowed</span>
          </p>
          <div className="mt-4">
            <Bar ratio={totals.limit ? totals.used / totals.limit : 0} className={totals.used >= totals.limit && totals.limit ? 'bg-crimson-500' : 'bg-zinc-300'} />
          </div>
          <p className="mt-3 text-sm text-zinc-400">
            {totals.locked
              ? `${totals.locked} ${totals.locked === 1 ? 'app is' : 'apps are'} locked until midnight.`
              : 'Each app locks the moment it reaches 100% of its daily limit.'}
          </p>
        </Card>
        <AddAppForm dispatch={dispatch} existing={state.apps} />
      </div>

      <div className="lg:col-span-7">
        <div className="mb-3 flex items-end justify-between px-1">
          <div>
            <Eyebrow>Tracked</Eyebrow>
            <h2 className="mt-1 font-display text-xl font-semibold">Distraction limits</h2>
          </div>
          <span className="text-xs text-zinc-500">Simulate = 1 min per second</span>
        </div>
        {state.apps.length === 0 ? (
          <Card className="grid place-items-center px-6 py-16 text-center">
            <div className="grid size-14 place-items-center rounded-2xl bg-zinc-800 text-zinc-400">
              <Icon name="limits" className="size-6" />
            </div>
            <p className="mt-4 font-semibold text-zinc-200">Nothing tracked yet</p>
            <p className="mt-1 max-w-xs text-sm text-zinc-500">Add the apps and sites that steal your attention and give each a daily budget.</p>
          </Card>
        ) : (
          <ul className="space-y-3">
            {state.apps.map((app, i) => (
              <AppCard
                key={app.id}
                index={i}
                app={app}
                state={state}
                dispatch={dispatch}
                now={now}
                focusRunning={focusRunning}
                simulating={simulatingId === app.id}
                onSimulate={() => setSimulatingId(simulatingId === app.id ? null : app.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
