import { useEffect, useReducer } from 'react'

/**
 * Single source of truth for FocusLock. Everything lives in one object that is
 * mirrored to localStorage on every change. The active session is stored as
 * timestamps (not a ticking counter) so it survives refreshes and closed tabs.
 */
export const STORAGE_KEY = 'focuslock:v1'

export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4)

/** Local-calendar day key, e.g. "2026-12-16". */
export function dayKey(input = Date.now()) {
  const d = new Date(input)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Oldest → newest list of the last `n` days ending today. */
export function lastNDays(n, now = Date.now()) {
  const out = []
  const base = new Date(now)
  base.setHours(12, 0, 0, 0)
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(base)
    d.setDate(base.getDate() - i)
    out.push({ key: dayKey(d), date: d })
  }
  return out
}

export const APP_COLORS = ['#e1306c', '#ff4040', '#e4e4e7', '#8b5cf6', '#f59e0b', '#38bdf8', '#f472b6', '#a3e635']

export const PRESETS = [15, 25, 45, 60]

export const defaultSettings = {
  presetMin: 25,
  customMin: 50,
  useCustom: false,
  strict: false,
  emergencyUnlock: true,
  dailyGoalMin: 120,
  sound: true,
}

const seedApps = () => [
  { id: uid(), name: 'Instagram', limitMin: 30, color: '#e1306c', usage: {} },
  { id: uid(), name: 'YouTube', limitMin: 45, color: '#ff4040', usage: {} },
  { id: uid(), name: 'X', limitMin: 20, color: '#e4e4e7', usage: {} },
  { id: uid(), name: 'Gaming', limitMin: 60, color: '#8b5cf6', usage: {} },
]

function initialState() {
  return {
    version: 1,
    sessions: [],
    active: null,
    apps: seedApps(),
    overrides: {}, // { [day]: appId[] } — emergency-unlocked app locks
    acknowledged: {}, // { [day]: appId[] } — app locks the user has already seen
    settings: { ...defaultSettings },
  }
}

function normalize(p) {
  const base = initialState()
  if (!p || typeof p !== 'object') return base
  return {
    ...base,
    ...p,
    sessions: Array.isArray(p.sessions) ? p.sessions : [],
    apps: Array.isArray(p.apps) ? p.apps.map((a) => ({ usage: {}, ...a })) : base.apps,
    overrides: p.overrides || {},
    acknowledged: p.acknowledged || {},
    settings: { ...base.settings, ...(p.settings || {}) },
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? normalize(JSON.parse(raw)) : initialState()
  } catch {
    return initialState()
  }
}

export function elapsedSec(active, now) {
  if (!active) return 0
  const live = active.resumedAt ? Math.max(0, (now - active.resumedAt) / 1000) : 0
  return Math.min(active.plannedSec, active.accumulatedSec + live)
}

export function remainingSec(active, now) {
  if (!active) return 0
  return Math.max(0, active.plannedSec - elapsedSec(active, now))
}

const addToDay = (map, day, id) => {
  const list = map[day] || []
  return list.includes(id) ? map : { ...map, [day]: [...list, id] }
}
const removeFromDay = (map, day, id) => ({ ...map, [day]: (map[day] || []).filter((x) => x !== id) })

function reducer(state, a) {
  const s = state.active
  switch (a.type) {
    case 'hydrate':
      return normalize(a.state)

    case 'start':
      if (s) return state
      return {
        ...state,
        active: { id: uid(), plannedSec: a.plannedSec, accumulatedSec: 0, resumedAt: a.now, startedAt: a.now, strict: a.strict },
      }

    case 'pause':
      if (!s || s.strict || !s.resumedAt) return state
      return { ...state, active: { ...s, accumulatedSec: elapsedSec(s, a.now), resumedAt: null } }

    case 'resume':
      if (!s || s.resumedAt) return state
      return { ...state, active: { ...s, resumedAt: a.now } }

    case 'complete':
      if (!s) return state
      return {
        ...state,
        active: null,
        sessions: [
          ...state.sessions,
          { id: s.id, startedAt: s.startedAt, endedAt: a.now, plannedSec: s.plannedSec, focusedSec: s.plannedSec, completed: true, strict: s.strict },
        ],
      }

    case 'stop': {
      if (!s) return state
      const focusedSec = Math.round(elapsedSec(s, a.now))
      // Sessions shorter than 30 seconds are treated as accidental starts.
      const sessions =
        focusedSec >= 30
          ? [
              ...state.sessions,
              { id: s.id, startedAt: s.startedAt, endedAt: a.now, plannedSec: s.plannedSec, focusedSec, completed: false, strict: s.strict, emergency: !!a.emergency },
            ]
          : state.sessions
      return { ...state, active: null, sessions }
    }

    case 'addApp':
      return { ...state, apps: [...state.apps, { id: uid(), name: a.name, limitMin: a.limitMin, color: a.color, usage: {} }] }

    case 'updateApp':
      return { ...state, apps: state.apps.map((x) => (x.id === a.id ? { ...x, ...a.patch } : x)) }

    case 'removeApp':
      return { ...state, apps: state.apps.filter((x) => x.id !== a.id) }

    case 'logUsage':
      return {
        ...state,
        apps: state.apps.map((x) =>
          x.id === a.id ? { ...x, usage: { ...x.usage, [a.day]: Math.max(0, (x.usage[a.day] || 0) + a.sec) } } : x,
        ),
      }

    case 'resetUsage':
      return {
        ...state,
        apps: state.apps.map((x) => (x.id === a.id ? { ...x, usage: { ...x.usage, [a.day]: 0 } } : x)),
        overrides: removeFromDay(state.overrides, a.day, a.id),
        acknowledged: removeFromDay(state.acknowledged, a.day, a.id),
      }

    case 'override':
      return { ...state, overrides: addToDay(state.overrides, a.day, a.id) }

    case 'acknowledge':
      return { ...state, acknowledged: addToDay(state.acknowledged, a.day, a.id) }

    case 'settings':
      return { ...state, settings: { ...state.settings, ...a.patch } }

    case 'clearHistory':
      return { ...state, sessions: [] }

    case 'reset':
      return initialState()

    default:
      return state
  }
}

export function useFocusStore() {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage full or disabled — keep working in memory */
    }
  }, [state])

  // Keep multiple open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return
      try {
        dispatch({ type: 'hydrate', state: JSON.parse(e.newValue) })
      } catch {
        /* ignore malformed data */
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return [state, dispatch]
}
