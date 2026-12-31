export type Preset = 'low' | 'normal' | 'high'
export const presets: readonly Preset[] = ['low', 'normal', 'high']
export const presetLabels: Record<Preset, string> = {
  low: 'Rendah',
  normal: 'Normal',
  high: 'Tinggi',
}
// Degrees from where the person looks at the middle of the screen.
export type Reach = { sideDeg: number; upDeg: number }
export type GazeSettings = { preset: Preset; needsReturn: boolean }

// Starting points that still have to be measured with a real webcam.
export const reaches: Record<Preset, Reach> = {
  low: { sideDeg: 20, upDeg: 25 },
  normal: { sideDeg: 16, upDeg: 15 },
  high: { sideDeg: 13, upDeg: 11 },
}

export const defaultSettings: GazeSettings = { preset: 'normal', needsReturn: true }

// Without the return, a glance has to last long enough that a passing look does not select.
export const dwellTiming = { selectMs: 400, menuMs: 900 }

const storageKey = 'vision-ai.gaze-settings'

export function loadSettings(): GazeSettings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    const { preset, needsReturn } = (saved ?? {}) as Partial<GazeSettings>
    return {
      preset: preset && preset in reaches ? preset : defaultSettings.preset,
      needsReturn: typeof needsReturn === 'boolean' ? needsReturn : defaultSettings.needsReturn,
    }
  } catch {
    return defaultSettings
  }
}

export function saveSettings(settings: GazeSettings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(settings))
  } catch {
    // Blocked storage only means the choice is forgotten on reload.
  }
}
