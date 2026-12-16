import { useEffect, useRef, useState } from 'react'
import { dayKey, remainingSec } from '../lib/store.js'
import { fmtClock, fmtMinutes, secondsUntilMidnight } from '../lib/format.js'
import { randomQuote } from '../lib/quotes.js'
import { Button, Icon, Logo } from './ui.jsx'

const HOLD_MS = 5000

/** Friction button: must be held (pointer or Space/Enter) for 5 seconds. Releasing early resets it. */
function HoldToUnlock({ onComplete, label = 'Emergency Unlock' }) {
  const [progress, setProgress] = useState(0)
  const startRef = useRef(null)
  const rafRef = useRef(0)
  const doneRef = useRef(onComplete)
  doneRef.current = onComplete

  const cancel = () => {
    cancelAnimationFrame(rafRef.current)
    startRef.current = null
    setProgress(0)
  }
  const tick = () => {
    if (startRef.current == null) return
    const p = Math.min(1, (performance.now() - startRef.current) / HOLD_MS)
    setProgress(p)
    if (p >= 1) {
      startRef.current = null
      if (navigator.vibrate) navigator.vibrate(60)
      doneRef.current()
      return
    }
    rafRef.current = requestAnimationFrame(tick)
  }
  const begin = () => {
    if (startRef.current != null) return
    startRef.current = performance.now()
    if (navigator.vibrate) navigator.vibrate(15)
    rafRef.current = requestAnimationFrame(tick)
  }
  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const secondsLeft = Math.ceil((HOLD_MS / 1000) * (1 - progress))
  const holding = progress > 0

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId)
        begin()
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault()
          begin()
        }
      }}
      onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && cancel()}
      onBlur={cancel}
      onContextMenu={(e) => e.preventDefault()}
      className="relative h-14 w-full touch-none overflow-hidden rounded-2xl border border-crimson-500/40 bg-crimson-950/60 font-semibold text-crimson-200 select-none focus-visible:ring-2 focus-visible:ring-crimson-400/60 focus-visible:outline-none sm:w-80"
      aria-label={`${label}: press and hold for 5 seconds`}
    >
      <span
        className="absolute inset-0 origin-left bg-crimson-500/70"
        style={{ transform: `scaleX(${progress})`, transition: holding ? 'none' : 'transform 0.25s ease-out' }}
      />
      <span className="relative flex items-center justify-center gap-2">
        <Icon name="unlock" className="size-4" />
        {holding ? `Keep holding… ${secondsLeft}s` : `${label} · hold 5s`}
      </span>
    </button>
  )
}

export default function LockOverlay({ mode, state, app, now, dispatch, onBackToFocus }) {
  const { active, settings } = state
  const [quote, setQuote] = useState(() => randomQuote())
  const primaryRef = useRef(null)

  useEffect(() => {
    const id = setInterval(() => setQuote((q) => randomQuote(q)), 20000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    primaryRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const isFocus = mode === 'focus'
  const strict = isFocus && active?.strict
  const crimson = !isFocus || strict
  const remain = isFocus ? remainingSec(active, now) : secondsUntilMidnight(now)
  const total = isFocus ? active.plannedSec : 86400
  const progress = 1 - remain / total

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lock-title"
      className="animate-fade fixed inset-0 z-50 flex flex-col overflow-y-auto bg-zinc-950 text-zinc-100"
    >
      {/* ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className={`animate-breathe absolute top-1/2 left-1/2 size-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] ${
            crimson ? 'bg-crimson-600/20' : 'bg-emerald-500/15'
          }`}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,#09090b_70%)]" />
      </div>

      <header className="relative flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),1.25rem)] sm:px-8">
        <span className="flex items-center gap-2.5">
          <Logo className="size-8" />
          <span className="font-display text-sm font-semibold tracking-wide text-zinc-300">FocusLock</span>
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
            crimson ? 'border-crimson-500/40 bg-crimson-500/10 text-crimson-300' : 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
          }`}
        >
          <Icon name="lock" className="size-3.5" />
          {isFocus ? (strict ? 'Strict Lock' : 'Focus session') : `${app.name} limit reached`}
        </span>
      </header>

      <main className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <h1 id="lock-title" className="font-display text-2xl leading-tight font-semibold text-zinc-50 sm:text-4xl">
          FocusLock Active <span className={crimson ? 'text-crimson-400' : 'text-emerald-400'}>—</span> Stay on Track
        </h1>
        <p className="mt-3 max-w-md text-sm text-zinc-400 sm:text-base">
          {isFocus
            ? strict
              ? 'Strict Lock is on. No pausing, no exits. Just the work in front of you.'
              : 'Deep work in progress. Everything else can wait.'
            : `You've used your full ${fmtMinutes(app.limitMin * 60)} of ${app.name} today. It unlocks again at midnight.`}
        </p>

        <div className="mt-10 sm:mt-14">
          <p className={`tabular font-mono text-7xl font-light tracking-tight sm:text-9xl text-zinc-50`}>
            {fmtClock(remain)}
          </p>
          <p className="mt-3 text-xs font-semibold tracking-[0.25em] text-zinc-500 uppercase">
            {isFocus ? 'remaining in lock' : `until ${app.name} unlocks`}
          </p>
        </div>

        <div className="mt-8 h-1 w-full max-w-sm overflow-hidden rounded-full bg-zinc-800">
          <div
            className={`h-full origin-left transition-transform duration-500 ${crimson ? 'bg-crimson-500' : 'bg-emerald-400'}`}
            style={{ transform: `scaleX(${Math.max(0, Math.min(1, progress))})` }}
          />
        </div>

        <figure key={quote.text} className="animate-rise mt-12 max-w-lg sm:mt-16">
          <blockquote className="font-display text-lg leading-relaxed text-zinc-200 sm:text-xl">“{quote.text}”</blockquote>
          <figcaption className="mt-3 text-sm text-zinc-500">— {quote.by}</figcaption>
        </figure>
      </main>

      <footer className="relative flex flex-col items-center gap-3 px-6 pb-[max(env(safe-area-inset-bottom),1.5rem)] sm:pb-10">
        {isFocus && !strict && (
          <div className="grid w-full max-w-sm grid-cols-2 gap-3">
            <Button ref={primaryRef} variant="ghost" className="h-14" onClick={() => dispatch({ type: 'pause', now: Date.now() })}>
              <Icon name="pause" /> Pause
            </Button>
            <Button variant="ghost" className="h-14" onClick={() => dispatch({ type: 'stop', now: Date.now() })}>
              <Icon name="stop" className="size-4" /> End session
            </Button>
          </div>
        )}

        {!isFocus && (
          <Button ref={primaryRef} variant="primary" className="h-14 w-full max-w-sm text-base" onClick={onBackToFocus}>
            <Icon name="target" /> Back to focus
          </Button>
        )}

        {(strict || !isFocus) &&
          (settings.emergencyUnlock ? (
            <>
              <HoldToUnlock
                onComplete={() =>
                  isFocus ? dispatch({ type: 'stop', now: Date.now(), emergency: true }) : dispatch({ type: 'override', id: app.id, day: dayKey(now) })
                }
              />
              <p className="text-xs text-zinc-600">
                {isFocus ? 'Ends the session early. It will be logged as an emergency unlock.' : `Unlocks ${app.name} for the rest of today.`}
              </p>
            </>
          ) : (
            strict && <p className="text-sm text-zinc-500">Emergency Unlock is turned off. This lock ends when the timer does.</p>
          ))}
      </footer>
    </div>
  )
}

