import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/jetbrains-mono/600.css'
import '@fontsource/jetbrains-mono/700.css'
import './styles/global.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { activateLocaleOrDefault, detectLocale } from './i18n/locale'
import { FramedNotice, isFramed } from './layout/FramedNotice'
import { initTheme } from './lib/theme'
import { registerServiceWorker } from './registerServiceWorker'

const LOCALE_STORAGE_KEY = 'hushbind:locale'

/** localStorage throws in some private modes — a saved locale is optional anyway. */
function readSavedLocale(): string | null {
  try {
    return localStorage.getItem(LOCALE_STORAGE_KEY)
  } catch {
    return null
  }
}

async function start(): Promise<void> {
  const root = document.getElementById('root')
  if (!root) throw new Error('#root element is missing in index.html')

  // theme-init.js already put a saved theme on the page; this covers the device theme too
  initTheme()

  // Load messages before the first render: no flash of untranslated ids
  await activateLocaleOrDefault(detectLocale(readSavedLocale(), navigator.languages))

  const framed = isFramed()
  createRoot(root).render(
    <StrictMode>
      {/* Inside someone else's page: no app at all, so nothing to click-jack */}
      {framed ? <FramedNotice /> : <App />}
    </StrictMode>,
  )
  if (!framed) registerServiceWorker()
}

void start()
