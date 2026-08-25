import { Bookmark, Trash2, Upload } from 'lucide-react'
import { useI18n } from '../i18n'
import { useWheelStore } from '../store/useWheelStore'
import { popSound } from '../lib/audio'

export default function SavedPanel() {
  const { t } = useI18n()
  const savedWheels = useWheelStore((s) => s.savedWheels)
  const loadWheel = useWheelStore((s) => s.loadWheel)
  const deleteWheel = useWheelStore((s) => s.deleteWheel)
  const showToast = useWheelStore((s) => s.showToast)

  return (
    <div className="flex flex-col gap-3">
      {savedWheels.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-14 text-slate-300 dark:text-slate-500">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-100 dark:bg-slate-700/60">
            <Bookmark size={26} className="text-slate-400" />
          </span>
          <p className="text-sm font-semibold">{t('noSaved')}</p>
        </div>
      ) : (
        <ul className="custom-scroll flex max-h-[46vh] min-h-[240px] flex-col gap-2 overflow-y-auto pr-1 lg:max-h-[420px]">
          {savedWheels.map((w) => (
            <li
              key={w.id}
              className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3 py-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-800/80"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-pink-100 to-amber-100 text-pink-500 dark:from-pink-500/20 dark:to-amber-500/20 dark:text-pink-300">
                <Bookmark size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-600 dark:text-slate-200">{w.name}</p>
                <p className="text-xs font-semibold text-slate-300 dark:text-slate-500">
                  {w.options.length} {t('items')}
                </p>
              </div>
              <button
                type="button"
                title={t('loaded')}
                onClick={() => {
                  loadWheel(w.id)
                  showToast(t('loaded'))
                  popSound()
                }}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-pink-100 text-pink-500 transition hover:bg-pink-200 active:scale-95 dark:bg-pink-500/20 dark:text-pink-300 dark:hover:bg-pink-500/30"
              >
                <Upload size={15} />
              </button>
              <button
                type="button"
                aria-label="Delete"
                onClick={() => deleteWheel(w.id)}
                className="text-slate-300 transition hover:text-rose-500"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
