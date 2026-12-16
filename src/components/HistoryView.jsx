import { fmtMinutes, shortDate, timeOfDay, weekday } from '../lib/format.js'
import { weekSeries } from '../lib/stats.js'
import { Card, Eyebrow, Icon } from './ui.jsx'

function WeekChart({ series, goal }) {
  const max = Math.max(goal, ...series.map((d) => d.minutes), 30)
  const goalPct = (goal / max) * 100
  return (
    <div className="relative">
      <div className="relative h-56 sm:h-64">
        {/* goal line */}
        <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-zinc-600" style={{ bottom: `${goalPct}%` }}>
          <span className="absolute -top-5 right-0 text-[11px] text-zinc-500">goal {goal}m</span>
        </div>
        <div className="absolute inset-0 grid grid-cols-7 items-end gap-2 sm:gap-4">
          {series.map((d, i) => {
            const pct = (d.minutes / max) * 100
            const hit = d.minutes >= goal
            return (
              <div key={d.key} className="group relative flex h-full flex-col justify-end" title={`${d.minutes} min · ${d.completed} sessions`}>
                <span
                  className={`tabular mb-1.5 text-center font-mono text-xs ${d.minutes ? (d.isToday ? 'text-emerald-300' : 'text-zinc-300') : 'text-zinc-600'}`}
                >
                  {d.minutes}
                </span>
                <div className="relative w-full overflow-hidden rounded-t-xl rounded-b-md bg-zinc-800/60" style={{ height: `${Math.max(pct, 1.5)}%` }}>
                  <div
                    className={`absolute inset-0 origin-bottom animate-[grow_0.7s_cubic-bezier(0.2,0.8,0.2,1)_both] ${
                      d.minutes === 0 ? 'bg-zinc-800' : hit || d.isToday ? 'bg-emerald-400' : 'bg-emerald-400/45'
                    }`}
                    style={{ animationDelay: `${i * 60}ms` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-2 sm:gap-4">
        {series.map((d) => (
          <span key={d.key} className={`text-center text-xs ${d.isToday ? 'font-semibold text-emerald-300' : 'text-zinc-500'}`}>
            {d.isToday ? 'Today' : weekday(d.date)}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function HistoryView({ state, now }) {
  const series = weekSeries(state, now)
  const total = series.reduce((s, d) => s + d.minutes, 0)
  const avg = Math.round(total / 7)
  const best = series.reduce((b, d) => (d.minutes > b.minutes ? d : b), series[0])
  const completedWeek = series.reduce((s, d) => s + d.completed, 0)
  const goal = state.settings.dailyGoalMin
  const goalDays = series.filter((d) => d.minutes >= goal).length
  const recent = [...state.sessions].sort((a, b) => b.startedAt - a.startedAt).slice(0, 15)

  const stats = [
    { label: 'Last 7 days', value: fmtMinutes(total * 60) },
    { label: 'Daily average', value: fmtMinutes(avg * 60) },
    { label: 'Best day', value: best.minutes ? `${weekday(best.date)} · ${best.minutes}m` : '—' },
    { label: 'Goal days', value: `${goalDays}/7` },
  ]

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label} className="p-4">
              <p className="text-xs text-zinc-500">{s.label}</p>
              <p className="tabular mt-1.5 font-display text-xl font-semibold text-zinc-50">{s.value}</p>
            </Card>
          ))}
        </div>
        <Card className="p-5 sm:p-7">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <Eyebrow>Focus minutes</Eyebrow>
              <h2 className="mt-1 font-display text-xl font-semibold">Past 7 days</h2>
            </div>
            <span className="text-sm text-zinc-400">
              <span className="tabular font-mono text-zinc-200">{completedWeek}</span> sessions completed
            </span>
          </div>
          <WeekChart series={series} goal={goal} />
        </Card>
      </div>

      <Card className="p-5 sm:p-6 lg:col-span-4">
        <Eyebrow>Session log</Eyebrow>
        {recent.length === 0 ? (
          <div className="py-12 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-zinc-800 text-zinc-400">
              <Icon name="history" />
            </div>
            <p className="mt-4 font-semibold text-zinc-200">No sessions yet</p>
            <p className="mt-1 text-sm text-zinc-500">Finish your first focus block and it shows up here.</p>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-800/80">
            {recent.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3">
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-xl ${
                    s.completed ? 'bg-emerald-400/15 text-emerald-300' : s.emergency ? 'bg-crimson-500/15 text-crimson-300' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  <Icon name={s.completed ? 'check' : s.emergency ? 'unlock' : 'stop'} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-zinc-200">
                    {fmtMinutes(s.focusedSec)} <span className="text-zinc-600">of {Math.round(s.plannedSec / 60)}m</span>
                    {s.strict && <span className="ml-2 rounded bg-crimson-500/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-crimson-300 uppercase">Strict</span>}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {shortDate(s.startedAt)} · {timeOfDay(s.startedAt)} · {s.completed ? 'Completed' : s.emergency ? 'Emergency unlock' : 'Ended early'}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
