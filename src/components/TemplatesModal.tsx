import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useI18n } from '../i18n'
import { useWheelStore } from '../store/useWheelStore'
import { TEMPLATES } from '../lib/templates'
import { popSound } from '../lib/audio'

interface Props {
  open: boolean
  onClose: () => void
}

export default function TemplatesModal({ open, onClose }: Props) {
  const { t, lang } = useI18n()
  const options = useWheelStore((s) => s.options)
  const applyShared = useWheelStore((s) => s.applyShared)
  const showToast = useWheelStore((s) => s.showToast)
  const resetUsed = useWheelStore((s) => s.resetUsed)

  const apply = (id: string) => {
    const tpl = TEMPLATES.find((x) => x.id === id)
    if (!tpl) return
    if (options.length > 0 && !window.confirm(`${t('replaceConfirm')}\n「${tpl.title[lang]}」`)) return
    applyShared(tpl.title[lang], tpl.labels.map((label) => ({ id: Math.random().toString(36).slice(2, 10), label, weight: 1 })))
    resetUsed()
    showToast(t('loaded'))
    popSound()
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="templates-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] grid place-items-center p-4"
        >
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.9, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 24 }}
            className="relative z-10 max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/95"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-700 dark:text-slate-100">🎁 {t('templates')}</h2>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-400 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
              >
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => apply(tpl.id)}
                  className="group rounded-2xl border border-slate-100 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:hover:border-pink-500/40"
                >
                  <span className="text-2xl">{tpl.icon}</span>
                  <p className="mt-1 truncate text-sm font-bold text-slate-600 group-hover:text-pink-500 dark:text-slate-200">
                    {tpl.title[lang]}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-slate-400">{tpl.desc[lang]}</p>
                  <p className="mt-1 text-[10px] font-extrabold text-slate-300">
                    {tpl.labels.length} {t('items')}
                  </p>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
