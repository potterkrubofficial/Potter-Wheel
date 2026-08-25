import { BookmarkPlus, CircleHelp, Globe, Maximize2, Minimize2, Moon, Settings, Share2, Sun, Volume2, VolumeX } from 'lucide-react'
import { useI18n } from '../i18n'
import { useWheelStore } from '../store/useWheelStore'
import { buildShareUrl } from '../lib/shareUrl'
import { popSound } from '../lib/audio'

interface Props {
  onSave: () => void
  onOpenSettings: () => void
  onOpenHelp: () => void
  present: boolean
  onTogglePresent: () => void
}

export default function Header({ onSave, onOpenSettings, onOpenHelp, present, onTogglePresent }: Props) {
  const { t } = useI18n()
  const lang = useWheelStore((s) => s.lang)
  const soundOn = useWheelStore((s) => s.soundOn)
  const theme = useWheelStore((s) => s.theme)
  const title = useWheelStore((s) => s.title)
  const options = useWheelStore((s) => s.options)
  const toggleLang = useWheelStore((s) => s.toggleLang)
  const toggleSound = useWheelStore((s) => s.toggleSound)
  const toggleTheme = useWheelStore((s) => s.toggleTheme)
  const showToast = useWheelStore((s) => s.showToast)

  const share = async () => {
    const url = buildShareUrl({ title, options: options.map(({ label, weight, color }) => ({ label, weight, ...(color ? { color } : {}) })) })
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = url
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        document.execCommand('copy')
      } catch {
        window.prompt(t('share'), url)
      }
      ta.remove()
    }
    showToast(t('linkCopied'))
    popSound()
  }

  const btn =
    'rounded-full border border-white bg-white/80 p-2.5 text-slate-600 shadow-sm transition hover:bg-white hover:text-pink-500 active:scale-95 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-pink-300'

  return (
    <header className="sticky top-3 z-40 mb-6 flex items-center justify-between gap-3 rounded-3xl border border-white/80 bg-white/70 px-4 py-2.5 shadow-lg shadow-pink-100/60 backdrop-blur-md dark:border-slate-700/60 dark:bg-slate-800/70 dark:shadow-black/30">
      <div className="flex items-center gap-3">
        <span className="text-3xl drop-shadow-sm">🎡</span>
        <div>
          <h1 className="font-display text-xl font-bold leading-none text-slate-700 dark:text-slate-100">Potter Wheel</h1>
          <p className="mt-0.5 text-[11px] font-bold text-slate-400">{t('appTagline')}</p>
        </div>
      </div>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" className={btn} title={t('share')} onClick={share}>
            <Share2 size={17} />
          </button>
          <button type="button" className={btn} title={t('saveWheel')} onClick={onSave}>
            <BookmarkPlus size={17} />
          </button>
        </div>
        <span className="h-5 w-px bg-slate-200 dark:bg-slate-600" />
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" className={btn} title={t('themeToggle')} onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
          <button type="button" className={btn} title="Sound" onClick={toggleSound}>
            {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <button type="button" className={`${btn} flex items-center gap-1 !px-3`} onClick={toggleLang}>
            <Globe size={14} />
            <span className="text-xs font-extrabold">{lang === 'th' ? 'EN' : 'TH'}</span>
          </button>
        </div>
        <span className="h-5 w-px bg-slate-200 dark:bg-slate-600" />
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" className={btn} title={t('settings')} onClick={onOpenSettings}>
            <Settings size={17} />
          </button>
          <button type="button" className={btn} title={t('kbdHelp')} onClick={onOpenHelp}>
            <CircleHelp size={17} />
          </button>
          <button
            type="button"
            className={`${btn} flex items-center gap-1.5 !px-3`}
            title={present ? t('exitPresent') : t('present')}
            onClick={onTogglePresent}
          >
            {present ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            <span className="hidden text-xs font-extrabold md:inline">
              {present ? t('exitPresent') : t('present')}
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
