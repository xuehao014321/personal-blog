import { cancelReveal, revealAccent } from './motion.js'

// This is a site preference, separate from the old project-only preview setting.
const key = 'xh-site-accent'

export function initAccent(getLang, onLangChange, syncScene) {
  const root = document.documentElement
  const language = document.getElementById('lang-toggle')
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'lang-toggle accent-toggle'
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="5.25" fill="var(--xh-primary)"/>
    <g stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M3 11a9.1 9.1 0 0 1 15.6-5.3M18.6 2.4v3.5h-3.5"/>
      <path d="M21 13a9.1 9.1 0 0 1-15.6 5.3M5.4 21.6v-3.5h3.5"/>
    </g>
  </svg>`
  language?.before(button)

  // The middle stroke of the original logo straddles both halves.
  document.querySelector('.navbar-logo-svg defs')?.insertAdjacentHTML('beforeend', `
    <linearGradient id="xh-logo-split" gradientUnits="userSpaceOnUse" x1="0" x2="150">
      <stop offset="50%" stop-color="var(--xh-red)"/>
      <stop offset="50%" stop-color="var(--xh-orange)"/>
    </linearGradient>`)

  function label() {
    const orange = root.dataset.accent === 'orange'
    button.title = getLang() === 'zh'
      ? (orange ? '切换为阿童木红' : '切换为亮橙')
      : (orange ? 'Switch to Astro red' : 'Switch to orange')
    button.setAttribute('aria-label', button.title)
  }

  function apply(value) {
    root.dataset.accent = value === 'orange' ? 'orange' : 'red'
    label()
    syncScene()
  }

  let saved
  try { saved = localStorage.getItem(key) } catch { /* Storage is optional. */ }
  apply(saved)
  onLangChange(label)
  button.addEventListener('click', () => {
    revealAccent(button, () => {
      apply(root.dataset.accent === 'orange' ? 'red' : 'orange')
      try { localStorage.setItem(key, root.dataset.accent) } catch { /* Keep the current tab's choice. */ }
    })
  })
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      cancelReveal()
      apply(event.newValue)
    }
  })
}
