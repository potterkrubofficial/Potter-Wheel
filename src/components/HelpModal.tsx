import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useI18n, type MsgKey } from '../i18n'

interface Props {
  open: boolean
  onClose: () => void
}

const SHORTCUTS: { keys: string; label: MsgKey }[] = [
  { keys: 'Space', label: 'kbdSpin' },
  { keys: 'Esc', label: 'kbdEsc' },
  { keys: 'T', label: 'kbdTheme' },
  { keys: 'N', label: 'kbdNoRepeat' },
  { keys: 'S', label: 'kbdSettings' },
  { keys: 'Ctrl + K', label: 'kbdSearch' },
  { keys: '?', label: 'kbdHelp' },
]

export default function HelpModal({ open, onClose }: Props) {
  const { t } = useI18n()
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="help-overlay"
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
            className="relative z-10 w-full max-w-xs rounded-[1.75rem] border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/95"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-700 dark:text-slate-100">{t('shortcuts')}</h2>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-400 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {SHORTCUTS.map((s) => (
                <div key={s.keys} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-700/50">
                  <kbd className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-xs font-extrabold text-slate-600 shadow-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200">
                    {s.keys}
                  </kbd>
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-300">{t(s.label)}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
