import { useEffect, useState } from 'react'
import Header from './components/Header'
import Wheel from './components/Wheel'
import SidePanel from './components/SidePanel'
import WinnerModal from './components/WinnerModal'
import NameModal from './components/NameModal'
import SettingsModal from './components/SettingsModal'
import TemplatesModal from './components/TemplatesModal'
import HelpModal from './components/HelpModal'
import Toast from './components/Toast'
import { readShareFromHash } from './lib/shareUrl'
import { newId, useWheelStore } from './store/useWheelStore'
import { useI18n } from './i18n'

function WheelTitle() {
  const { t } = useI18n()
  const title = useWheelStore((s) => s.title)
  const setTitle = useWheelStore((s) => s.setTitle)
  return (
    <input
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      placeholder={t('titlePlaceholder')}
      maxLength={60}
      className="mx-auto mb-8 block w-full max-w-md rounded-2xl bg-white/70 px-4 py-2 text-center font-display text-2xl font-bold text-slate-700 shadow-sm outline-none transition placeholder:text-slate-300 hover:bg-white/90 focus:bg-white focus:ring-2 focus:ring-pink-300 dark:bg-slate-800/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:hover:bg-slate-800 dark:focus:bg-slate-800 md:text-3xl"
    />
  )
}

export default function App() {
  const [saveOpen, setSaveOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [templatesOpen, setTemplatesOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [present, setPresent] = useState(false)
  const applyShared = useWheelStore((s) => s.applyShared)
  const theme = useWheelStore((s) => s.theme)
  const toggleTheme = useWheelStore((s) => s.toggleTheme)
  const toggleNoRepeat = useWheelStore((s) => s.toggleNoRepeat)

  useEffect(() => {
    const onHash = () => {
      const shared = readShareFromHash()
      if (shared && shared.options.length >= 2) {
        applyShared(shared.title, shared.options.map((o) => ({ ...o, id: newId() })))
      }
    }
    onHash()
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [applyShared])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    const onOpenTemplates = () => setTemplatesOpen(true)
    window.addEventListener('wheel:open-templates', onOpenTemplates)
    return () => window.removeEventListener('wheel:open-templates', onOpenTemplates)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement
      const typing =
        el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || (el as HTMLElement).isContentEditable)

      if (e.key === 'Escape') {
        setSaveOpen(false)
        setSettingsOpen(false)
        setTemplatesOpen(false)
        setHelpOpen(false)
        useWheelStore.getState().setWinner(null)
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        document.getElementById('item-search')?.focus()
        return
      }
      if (typing) return

      if (e.code === 'Space') {
        if (useWheelStore.getState().winner) return
        e.preventDefault()
        useWheelStore.getState().requestSpin()
      } else if (e.key === '?') {
        e.preventDefault()
        setHelpOpen(true)
      } else if (e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey) {
        toggleTheme()
      } else if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey) {
        toggleNoRepeat()
      } else if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault()
        setSettingsOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleTheme, toggleNoRepeat])

  const togglePresent = () => {
    const next = !present
    setPresent(next)
    try {
      if (next) {
        void document.documentElement.requestFullscreen?.().catch(() => {})
      } else if (document.fullscreenElement) {
        void document.exitFullscreen?.().catch(() => {})
      }
    } catch {
      void 0
    }
  }

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setPresent(false)
    }
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  return (
    <div className="bg-fan relative min-h-screen overflow-x-hidden text-slate-800 dark:text-slate-100">
      <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-pink-200/40 blur-3xl dark:bg-fuchsia-900/20" />
      <div aria-hidden className="pointer-events-none absolute -right-28 top-1/3 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl dark:bg-indigo-900/20" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl dark:bg-purple-900/20" />

      <div className="relative mx-auto max-w-6xl px-4 pb-14">
        <Header
          onSave={() => setSaveOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
          present={present}
          onTogglePresent={togglePresent}
        />

        {present ? (
          <main className="flex min-h-[70vh] flex-col items-center justify-center">
            <WheelTitle />
            <Wheel large />
          </main>
        ) : (
          <main className="grid items-start gap-10 lg:grid-cols-[1fr_minmax(340px,420px)]">
            <section className="flex flex-col items-center">
              <WheelTitle />
              <div className="relative w-full">
                <div
                  aria-hidden
                  className="absolute inset-0 -z-10 scale-110 rounded-full bg-gradient-to-br from-pink-200/60 via-rose-100/40 to-sky-200/60 blur-2xl dark:from-fuchsia-900/30 dark:via-slate-800/0 dark:to-indigo-900/30"
                />
                <Wheel />
              </div>
            </section>
            <SidePanel />
          </main>
        )}

        <footer className="mt-12 text-center text-xs font-bold text-slate-300 dark:text-slate-600">
          WheelWeb · spin the wheel of fate 🎡
        </footer>
      </div>

      <WinnerModal />
      <NameModal open={saveOpen} onClose={() => setSaveOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <TemplatesModal open={templatesOpen} onClose={() => setTemplatesOpen(false)} />
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <Toast />
    </div>
  )
}
