import { useEffect, useState } from 'react'
import { PRESETS, dayKey, remainingSec } from '../lib/store.js'
import { fmtClock, fmtMinutes, secondsUntilMidnight } from '../lib/format.js'
import { appStatus, todaySummary } from '../lib/stats.js'
import { primeAudio } from '../lib/sound.js'
import { Bar, Button, Card, Eyebrow, Icon } from './ui.jsx'

function TimerRing({ progress, tone, children }) {
  const R = 132
  const C = 2 * Math.PI * R
  const stroke = tone === 'crimson' ? '#ff5c7a' : tone === 'paused' ? '#a1a1aa' : '#34d399'
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-[22rem]">
      <svg viewBox="0 0 300 300" className="absolute inset-0 size-full -rotate-90">
        {Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2
          const r1 = i % 5 === 0 ? 146 : 148
          return (
            <line
              key={i}
              x1={150 + Math.cos(a) * r1}
              y1={150 + Math.sin(a) * r1}
              x2={150 + Math.cos(a) * 150}
              y2={150 + Math.sin(a) * 150}
              stroke={i / 60 < progress ? stroke : '#3f3f46'}
              strokeOpacity={i % 5 === 0 ? 0.9 : 0.45}
              strokeWidth={i % 5 === 0 ? 2 : 1}
            />
          )
        })}
        <circle cx="150" cy="150" r={R} fill="none" stroke="#27272a" strokeWidth="10" />
        <circle
          cx="150"
          cy="150"
          r={R}
          fill="none"
          stroke={stroke}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - progress)}
          style={{ transition: 'stroke-dashoffset 0.5s linear, stroke 0.3s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  )
}

function TimerCard({ state, dispatch, now }) {
  const { active, settings } = state
  const selectedMin = settings.useCustom ? settings.customMin : settings.presetMin
  const planned = active ? active.plannedSec : selectedMin * 60
  const remain = active ? remainingSec(active, now) : planned
  const progress = active ? 1 - remain / planned : 0
  const paused = !!active && !active.resumedAt
  const strict = active ? active.strict : settings.strict
  const [customDraft, setCustomDraft] = useState(String(settings.customMin))

  useEffect(() => setCustomDraft(String(settings.customMin)), [settings.customMin])

  const commitCustom = (raw) => {
    const n = Math.round(Number(raw))
    if (!Number.isFinite(n) || n < 1) {
      setCustomDraft(String(settings.customMin))
      return
    }
    dispatch({ type: 'settings', patch: { customMin: Math.min(240, n), useCustom: true } })
  }

  const start = () => {
    primeAudio()
    dispatch({ type: 'start', plannedSec: selectedMin * 60, strict: settings.strict, now: Date.now() })
  }

  const statusLabel = !active ? 'Ready' : paused ? 'Paused' : strict ? 'Strict lock' : 'Focusing'

  return (
    <Card className="overflow-hidden p-5 sm:p-8">
      <div
        className={`pointer-events-none absolute -top-32 left-1/2 size-[28rem] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700 ${
          strict ? 'bg-crimson-500/10' : 'bg-emerald-400/10'
        }`}
      />
      <div className="relative flex items-center justify-between">
        <div>
          <Eyebrow>Session timer</Eyebrow>
          <h2 className="mt-1 font-display text-xl font-semibold text-zinc-50">
            {active ? (paused ? 'Session paused' : 'Locked in') : 'Start a focus block'}
          </h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
            strict
              ? 'border-crimson-500/40 bg-crimson-500/10 text-crimson-300'
              : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
          }`}
        >
          <Icon name={strict ? 'lock' : 'target'} className="size-3.5" />
          {strict ? 'Strict Lock' : 'Standard'}
        </span>
      </div>

      <div className="relative mt-6">
        <TimerRing progress={progress} tone={paused ? 'paused' : strict ? 'crimson' : 'emerald'}>
          <span
            className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${
              paused ? 'text-zinc-400' : strict ? 'text-crimson-300' : 'text-emerald-300'
            }`}
          >
            {statusLabel}
          </span>
          <span className="tabular mt-2 font-mono text-6xl font-light tracking-tight text-zinc-50 sm:text-7xl">
            {fmtClock(remain)}
          </span>
          <span className="mt-2 text-sm text-zinc-500">{Math.round(planned / 60)} minute block</span>
        </TimerRing>
      </div>

      {!active ? (
        <div className="relative mt-8 space-y-5">
          <div>
            <Eyebrow className="mb-2.5">Duration</Eyebrow>
            <div className="grid grid-cols-5 gap-2">
              {PRESETS.map((m) => {
                const on = !settings.useCustom && settings.presetMin === m
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => dispatch({ type: 'settings', patch: { presetMin: m, useCustom: false } })}
                    className={`rounded-2xl border py-3 text-center transition-all active:scale-95 ${
                      on
                        ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-200'
                        : 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700'
                    }`}
                    aria-pressed={on}
                  >
                    <span className="tabular block font-mono text-lg">{m}</span>
                    <span className="block text-[10px] uppercase tracking-widest text-zinc-500">min</span>
                  </button>
                )
              })}
              <label
                className={`flex flex-col items-center justify-center rounded-2xl border py-2 transition-all ${
                  settings.useCustom ? 'border-emerald-400/60 bg-emerald-400/10' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
                }`}
              >
                <input
                  type="number"
                  min={1}
                  max={240}
                  inputMode="numeric"
                  aria-label="Custom minutes"
                  value={customDraft}
                  onFocus={() => commitCustom(customDraft)}
                  onChange={(e) => setCustomDraft(e.target.value)}
                  onBlur={(e) => commitCustom(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  className="tabular w-full bg-transparent text-center font-mono text-lg text-zinc-100 outline-none"
                />
                <span className="block text-[10px] uppercase tracking-widest text-zinc-500">custom</span>
              </label>
            </div>
          </div>

          <div>
            <Eyebrow className="mb-2.5">Mode</Eyebrow>
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/60 p-1.5">
              {[
                { strict: false, title: 'Standard', hint: 'Pause anytime' },
                { strict: true, title: 'Strict Lock', hint: 'No pausing, no exits' },
              ].map((m) => {
                const on = settings.strict === m.strict
                return (
                  <button
                    key={m.title}
                    type="button"
                    aria-pressed={on}
                    onClick={() => dispatch({ type: 'settings', patch: { strict: m.strict } })}
                    className={`rounded-xl px-3 py-2.5 text-left transition-all ${
                      on ? (m.strict ? 'bg-crimson-500/15 ring-1 ring-crimson-500/50' : 'bg-zinc-800 ring-1 ring-emerald-400/40') : 'hover:bg-zinc-900'
                    }`}
                  >
                    <span className={`flex items-center gap-1.5 text-sm font-semibold ${on ? (m.strict ? 'text-crimson-300' : 'text-emerald-200') : 'text-zinc-300'}`}>
                      {m.strict && <Icon name="lock" className="size-3.5" />}
                      {m.title}
                    </span>
                    <span className="block text-xs text-zinc-500">{m.hint}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <Button variant={settings.strict ? 'danger' : 'primary'} className="h-14 w-full text-base" onClick={start}>
            <Icon name={settings.strict ? 'lock' : 'play'} className="size-5" />
            {settings.strict ? `Start Strict Lock · ${selectedMin} min` : `Start Focus · ${selectedMin} min`}
          </Button>
        </div>
      ) : (
        <div className="relative mt-8 grid grid-cols-2 gap-3">
          {paused ? (
            <Button variant="primary" className="h-14 text-base" onClick={() => dispatch({ type: 'resume', now: Date.now() })}>
              <Icon name="play" /> Resume
            </Button>
          ) : (
            <Button
              variant="ghost"
              className="h-14 text-base"
              disabled={strict}
              onClick={() => dispatch({ type: 'pause', now: Date.now() })}
            >
              <Icon name="pause" /> Pause
            </Button>
          )}
          <Button variant="ghost" className="h-14 text-base" disabled={strict} onClick={() => dispatch({ type: 'stop', now: Date.now() })}>
            <Icon name="stop" className="size-4" /> End session
          </Button>
        </div>
      )}
    </Card>
  )
}

function Stat({ label, value, unit, icon, accent }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4">
      <div className="flex items-center gap-1.5 text-zinc-500">
        <Icon name={icon} className={`size-4 ${accent}`} />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-2 flex items-baseline gap-1">
        <span className="tabular font-display text-3xl font-semibold text-zinc-50">{value}</span>
        <span className="text-sm text-zinc-500">{unit}</span>
      </p>
    </div>
  )
}

function SummaryCard({ state, now }) {
  const sum = todaySummary(state, now)
  const minutes = Math.floor(sum.focusedSec / 60)
  const goal = state.settings.dailyGoalMin
  const ratio = goal ? sum.focusedSec / 60 / goal : 0
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <Eyebrow>Today</Eyebrow>
        <span className="flex items-center gap-1.5 text-xs text-zinc-500">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          Live
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <Stat label="Focused" value={minutes} unit="min" icon="focus" accent="text-emerald-400" />
        <Stat label="Sessions" value={sum.completed} unit="done" icon="check" accent="text-emerald-400" />
        <Stat label="Streak" value={sum.streak} unit={sum.streak === 1 ? 'day' : 'days'} icon="flame" accent="text-amber-400" />
      </div>
      <div className="mt-5">
        <div className="mb-2 flex items-baseline justify-between text-sm">
          <span className="text-zinc-400">Daily goal</span>
          <span className="tabular font-mono text-zinc-300">
            {fmtMinutes(sum.focusedSec)} <span className="text-zinc-600">/ {fmtMinutes(goal * 60)}</span>
          </span>
        </div>
        <Bar ratio={ratio} height="h-2.5" />
        <p className="mt-2 text-xs text-zinc-500">
          {ratio >= 1 ? 'Goal reached. Anything more is a bonus.' : `${fmtMinutes(Math.max(0, goal * 60 - sum.focusedSec))} to go today.`}
        </p>
      </div>
    </Card>
  )
}

function DistractionWatch({ state, now, onManage }) {
  const day = dayKey(now)
  const rows = state.apps
    .map((app) => ({ app, st: appStatus(app, state, day) }))
    .sort((a, b) => b.st.ratio - a.st.ratio)
    .slice(0, 4)
  const lockedCount = state.apps.filter((a) => appStatus(a, state, day).locked).length
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <Eyebrow>Distraction watch</Eyebrow>
        {lockedCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-crimson-500/15 px-2.5 py-0.5 text-xs font-semibold text-crimson-300">
            <Icon name="lock" className="size-3" /> {lockedCount} locked
          </span>
        )}
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-400">No apps tracked yet. Add the ones that pull you away.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {rows.map(({ app, st }) => (
            <li key={app.id}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium text-zinc-200">
                  <span className="size-2 rounded-full" style={{ background: app.color }} />
                  {app.name}
                </span>
                <span className={`tabular font-mono text-xs ${st.locked ? 'text-crimson-300' : 'text-zinc-400'}`}>
                  {st.locked ? `locked · ${fmtClock(secondsUntilMidnight(now))}` : `${fmtMinutes(st.remaining)} left`}
                </span>
              </div>
              <Bar ratio={st.ratio} height="h-1.5" className={barTone(st)} />
            </li>
          ))}
        </ul>
      )}
      <Button variant="subtle" className="mt-5 -ml-2 px-2 py-1.5 text-sm" onClick={onManage}>
        Manage limits <Icon name="arrow" className="size-4" />
      </Button>
    </Card>
  )
}

export function barTone(st) {
  if (st.locked) return 'bg-crimson-500'
  if (st.overridden) return 'bg-zinc-400'
  if (st.ratio >= 0.75) return 'bg-amber-400'
  return 'bg-emerald-400'
}

export default function FocusView({ state, dispatch, now, setTab }) {
  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <TimerCard state={state} dispatch={dispatch} now={now} />
      </div>
      <div className="space-y-5 lg:col-span-5">
        <SummaryCard state={state} now={now} />
        <DistractionWatch state={state} now={now} onManage={() => setTab('limits')} />
      </div>
    </div>
  )
}
