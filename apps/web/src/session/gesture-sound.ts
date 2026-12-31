// The eyes are off the screen while a gesture is held, so its state must be audible.
const tones = {
  short: { hertz: 520, durationMs: 60 },
  long: { hertz: 780, durationMs: 90 },
  done: { hertz: 1040, durationMs: 70 },
  // An answer or a failure arrived while the eyes may be resting elsewhere.
  ready: { hertz: 660, durationMs: 160 },
  trouble: { hertz: 220, durationMs: 160 },
} as const
const volume = 0.06

export function createGestureSound() {
  const context = new AudioContext()

  function play(tone: keyof typeof tones) {
    const { hertz, durationMs } = tones[tone]
    const oscillator = new OscillatorNode(context, { frequency: hertz })
    const gain = new GainNode(context, { gain: volume })
    const endsAt = context.currentTime + durationMs / 1_000
    gain.gain.setTargetAtTime(0, endsAt - 0.02, 0.008)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start()
    oscillator.stop(endsAt + 0.03)
  }

  return { play, close: () => void context.close() }
}
