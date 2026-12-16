export function Icon({ name, className = 'size-5' }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const paths = {
    focus: (
      <>
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2.5M9.5 2.5h5" />
      </>
    ),
    limits: (
      <>
        <path d="M4 6h10M4 12h16M4 18h7" />
        <circle cx="17" cy="6" r="2" />
        <circle cx="14" cy="18" r="2" />
      </>
    ),
    history: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
      </>
    ),
    lock: (
      <>
        <rect x="4" y="11" width="16" height="10" rx="2.5" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    ),
    unlock: (
      <>
        <rect x="4" y="11" width="16" height="10" rx="2.5" />
        <path d="M8 11V7a4 4 0 0 1 7.8-1.2" />
      </>
    ),
    play: <path d="M7 4.5v15l12-7.5-12-7.5Z" fill="currentColor" stroke="none" />,
    pause: (
      <>
        <rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
        <rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none" />
      </>
    ),
    stop: <rect x="5.5" y="5.5" width="13" height="13" rx="2" fill="currentColor" stroke="none" />,
    flame: <path d="M12 3c.5 3.5 5 5.5 5 10.5A5 5 0 0 1 7 13.5c0-2.2 1.2-3.6 2.3-4.6.3 1.6 1 2.6 2 3 0-3 .2-6 .7-8.9Z" />,
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    plus: <path d="M12 5v14M5 12h14" />,
    trash: <path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />,
    reset: <path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5" />,
    edit: <path d="m14.5 5.5 4 4M4 20l1-5L15.5 4.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L9 19l-5 1Z" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    download: <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14" />,
    target: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...common}>
      {paths[name]}
    </svg>
  )
}

export function Logo({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#18181b" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#3f3f46" strokeWidth="4" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="#34d399" strokeWidth="4" strokeDasharray="95.5 119.4" transform="rotate(-90 32 32)" />
      <circle cx="32" cy="30" r="5" fill="#34d399" />
      <rect x="30" y="31" width="4" height="10" fill="#34d399" />
    </svg>
  )
}

export function Card({ className = '', children, ...rest }) {
  return (
    <section
      className={`relative rounded-3xl border border-zinc-800/80 bg-zinc-900/60 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] backdrop-blur-sm ${className}`}
      {...rest}
    >
      {children}
    </section>
  )
}

export function Eyebrow({ children, className = '' }) {
  return <p className={`text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500 ${className}`}>{children}</p>
}

export function Toggle({ checked, onChange, label, description, tone = 'emerald' }) {
  const on = tone === 'crimson' ? 'bg-crimson-500' : 'bg-emerald-500'
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block text-sm font-semibold text-zinc-100">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-zinc-400">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span
          className={`h-7 w-12 rounded-full border border-zinc-700 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-emerald-400/60 ${checked ? `${on} border-transparent` : 'bg-zinc-800'}`}
        />
        <span
          className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`}
        />
      </span>
    </label>
  )
}

/** Horizontal bar using scaleX so it animates on the compositor. */
export function Bar({ ratio, className = 'bg-emerald-400', track = 'bg-zinc-800', height = 'h-2' }) {
  const r = Math.max(0, Math.min(1, ratio))
  return (
    <div className={`relative w-full overflow-hidden rounded-full ${track} ${height}`}>
      <div
        className={`absolute inset-0 origin-left rounded-full transition-transform duration-500 ease-out ${className}`}
        style={{ transform: `scaleX(${r})` }}
      />
    </div>
  )
}

export function Button({ variant = 'ghost', className = '', children, ...rest }) {
  const variants = {
    primary:
      'bg-emerald-400 text-zinc-950 hover:bg-emerald-300 shadow-[0_10px_40px_-12px_rgba(52,211,153,0.7)] disabled:bg-zinc-700 disabled:text-zinc-400 disabled:shadow-none',
    danger: 'bg-crimson-500 text-white hover:bg-crimson-400 shadow-[0_10px_40px_-12px_rgba(227,32,74,0.7)]',
    ghost: 'border border-zinc-700/80 bg-zinc-900 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800 disabled:opacity-40',
    subtle: 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 disabled:opacity-40',
  }
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 disabled:cursor-not-allowed disabled:active:scale-100 ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
