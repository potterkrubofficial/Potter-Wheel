import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useI18n } from '../i18n'
import { useWheelStore } from '../store/useWheelStore'
import { popSound } from '../lib/audio'

interface Props {
  open: boolean
  onClose: () => void
}

export default function NameModal({ open, onClose }: Props) {
  const { t } = useI18n()
  const title = useWheelStore((s) => s.title)
  const saveWheel = useWheelStore((s) => s.saveWheel)
  const showToast = useWheelStore((s) => s.showToast)
  const [name, setName] = useState('')

  useEffect(() => {
    if (open) setName(title)
  }, [open, title])

  const submit = () => {
    saveWheel(name || title)
    showToast(t('savedOk'))
    popSound()
    setName('')
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="name-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] grid place-items-center p-4"
        >
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ scale: 0.85, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 24 }}
            className="relative z-10 w-full max-w-xs rounded-[1.75rem] border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/95"
          >
            <h2 className="font-display text-xl font-bold text-slate-700 dark:text-slate-100">{t('saveWheel')}</h2>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder={t('wheelName')}
              maxLength={40}
              className="mt-4 w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-pink-300 focus:ring-2 focus:ring-pink-200 dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-100"
            />
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full bg-slate-100 py-2.5 text-sm font-bold text-slate-500 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={submit}
                className="flex-1 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 py-2.5 font-display text-sm font-bold text-white shadow-[0_3px_0_rgb(190,24,93)] transition active:scale-95"
              >
                {t('save')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
