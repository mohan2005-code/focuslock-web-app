let ctx = null

/** Call from a user gesture (e.g. Start) so browsers allow audio later. */
export function primeAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
  } catch {
    ctx = null
  }
}

export function chime() {
  if (!ctx) return
  const t = ctx.currentTime
  ;[659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, t + i * 0.18)
    gain.gain.exponentialRampToValueAtTime(0.18, t + i * 0.18 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 0.9)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t + i * 0.18)
    osc.stop(t + i * 0.18 + 1)
  })
}
