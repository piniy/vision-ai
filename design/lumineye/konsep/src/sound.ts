let context: AudioContext | undefined

// The eyes are off the screen while a glance is held, so its state must be audible.
const tones = {
  seen: [330, 30],
  short: [520, 60],
  long: [780, 90],
  done: [1040, 70],
  // An answer or a failure arrived while the eyes may be resting elsewhere.
  ready: [660, 160],
  trouble: [220, 160],
} as const

export function play(tone: keyof typeof tones) {
  const [frequency, ms] = tones[tone]
  context ??= new AudioContext()
  const oscillator = new OscillatorNode(context, { frequency })
  const gain = new GainNode(context, { gain: 0.06 })
  const endsAt = context.currentTime + ms / 1000
  gain.gain.setTargetAtTime(0, endsAt - 0.02, 0.008)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start()
  oscillator.stop(endsAt + 0.03)
}
