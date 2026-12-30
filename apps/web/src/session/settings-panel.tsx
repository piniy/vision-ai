'use client'

import { useRef, useState } from 'react'
import type { GazeSettings, Preset } from '../gaze/gaze-settings'
import type { Recalibrate } from './options'
import { applyTheme, currentTheme, type Theme } from './theme'

const themeLabels: Record<Theme, string> = { light: 'Terang', dark: 'Gelap' }

const presetLabels: Record<Preset, string> = { low: 'Rendah', normal: 'Normal', high: 'Tinggi' }
const button =
  'min-h-11 rounded-full border-2 border-frame bg-surface px-5 py-2 text-lg font-bold focus-visible:outline-2'

// A technical panel for mouse and keyboard. It is deliberately not reachable by gaze yet.
export function SettingsPanel({
  settings,
  onChange,
  onRecalibrate,
}: {
  settings: GazeSettings
  onChange: (settings: GazeSettings) => void
  // Missing while the camera is off.
  onRecalibrate?: (method: Recalibrate['method']) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  // Read when the panel opens, because the server does not know the stored theme.
  const [theme, setTheme] = useState<Theme>('light')

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setTheme(currentTheme())
          dialog.current?.showModal()
        }}
        className={button}
      >
        Setting
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="settings-title"
        className="m-auto w-full max-w-md rounded-3xl bg-page p-6 text-left text-ink backdrop:bg-ink/60"
      >
        <form method="dialog" className="grid gap-6">
          <h2 id="settings-title" className="text-2xl font-bold">
            Setting teknis
          </h2>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-lg font-bold">Tema</legend>
            <div className="flex gap-4">
              {(Object.keys(themeLabels) as Theme[]).map((name) => (
                <label key={name} className="flex min-h-11 items-center gap-2 text-lg">
                  <input
                    type="radio"
                    name="theme"
                    checked={theme === name}
                    onChange={() => {
                      applyTheme(name)
                      setTheme(name)
                    }}
                  />
                  {themeLabels[name]}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="grid gap-2">
            <legend className="mb-2 text-lg font-bold">Sensitivitas tatapan</legend>
            <div className="flex gap-4">
              {(Object.keys(presetLabels) as Preset[]).map((preset) => (
                <label key={preset} className="flex min-h-11 items-center gap-2 text-lg">
                  <input
                    type="radio"
                    name="preset"
                    checked={settings.preset === preset}
                    onChange={() => onChange({ ...settings, preset })}
                  />
                  {presetLabels[preset]}
                </label>
              ))}
            </div>
            <p className="text-muted">Berlaku untuk mode satu tatapan ke tengah.</p>
          </fieldset>
          <label className="flex min-h-11 items-center gap-3 text-lg">
            <input
              type="checkbox"
              checked={!settings.needsReturn}
              onChange={(event) => onChange({ ...settings, needsReturn: !event.target.checked })}
            />
            Pilih tanpa kembali ke tengah (percobaan)
          </label>
          {onRecalibrate && (
            <div className="flex flex-wrap gap-3">
              <button type="submit" onClick={() => onRecalibrate('center')} className={button}>
                Pusatkan ulang
              </button>
              <button type="submit" onClick={() => onRecalibrate('full')} className={button}>
                Kalibrasi lengkap
              </button>
            </div>
          )}
          <button type="submit" className={button}>
            Tutup
          </button>
        </form>
      </dialog>
    </>
  )
}
