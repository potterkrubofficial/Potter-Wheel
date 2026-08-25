import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { I18nProvider } from './i18n'
import { useWheelStore } from './store/useWheelStore'

if (import.meta.env.DEV) {
  ;(window as unknown as Record<string, unknown>).__wheelStore = useWheelStore
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
)
