export type Theme = 'light' | 'dark'

export const themeKey = 'vision-ai.theme'

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(themeKey, theme)
  } catch {
    // Blocked storage only means the choice is forgotten on reload.
  }
}
