import { dayKey, elapsedSec, lastNDays } from './store.js'

export function focusSecByDay(sessions) {
  const map = {}
  for (const s of sessions) {
    const k = dayKey(s.startedAt)
    map[k] = (map[k] || 0) + (s.focusedSec || 0)
  }
  return map
}

/** Consecutive days (ending today, or yesterday if today has none yet) with ≥1 completed session. */
export function currentStreak(sessions, now = Date.now()) {
  const days = new Set(sessions.filter((s) => s.completed).map((s) => dayKey(s.startedAt)))
  const cursor = new Date(now)
  cursor.setHours(12, 0, 0, 0)
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function todaySummary(state, now) {
  const today = dayKey(now)
  const todays = state.sessions.filter((s) => dayKey(s.startedAt) === today)
  let focusedSec = todays.reduce((sum, s) => sum + (s.focusedSec || 0), 0)
  if (state.active && dayKey(state.active.startedAt) === today) focusedSec += elapsedSec(state.active, now)
  return {
    focusedSec,
    completed: todays.filter((s) => s.completed).length,
    streak: currentStreak(state.sessions, now),
  }
}

export function weekSeries(state, now) {
  const byDay = focusSecByDay(state.sessions)
  const today = dayKey(now)
  return lastNDays(7, now).map(({ key, date }) => {
    let sec = byDay[key] || 0
    if (key === today && state.active && dayKey(state.active.startedAt) === today) sec += elapsedSec(state.active, now)
    const sessions = state.sessions.filter((s) => dayKey(s.startedAt) === key)
    return { key, date, minutes: Math.floor(sec / 60), completed: sessions.filter((s) => s.completed).length, isToday: key === today }
  })
}

export const usedSec = (app, day) => app.usage?.[day] || 0

export function appStatus(app, state, day) {
  const used = usedSec(app, day)
  const limit = app.limitMin * 60
  const ratio = limit ? used / limit : 0
  const overridden = (state.overrides[day] || []).includes(app.id)
  return { used, limit, ratio, remaining: Math.max(0, limit - used), locked: ratio >= 1 && !overridden, overridden: ratio >= 1 && overridden }
}
