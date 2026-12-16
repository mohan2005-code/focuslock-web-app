/** 1499 → "24:59", 3725 → "1:02:05" */
export function fmtClock(totalSec) {
  const t = Math.max(0, Math.ceil(totalSec))
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = t % 60
  const mm = String(m).padStart(h ? 2 : 2, '0')
  const ss = String(s).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

/** Seconds → "1h 05m" or "25m" */
export function fmtMinutes(totalSec) {
  const m = Math.floor(Math.max(0, totalSec) / 60)
  if (m < 60) return `${m}m`
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
}

export function secondsUntilMidnight(now = Date.now()) {
  const d = new Date(now)
  d.setHours(24, 0, 0, 0)
  return Math.max(0, (d.getTime() - now) / 1000)
}

export const weekday = (date) => date.toLocaleDateString(undefined, { weekday: 'short' })
export const timeOfDay = (ts) => new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
export const shortDate = (ts) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
