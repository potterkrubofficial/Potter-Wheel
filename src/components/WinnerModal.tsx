import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Trash2, X } from 'lucide-react'
import { useI18n } from '../i18n'
import { useWheelStore } from '../store/useWheelStore'
import { fireWinEffect } from '../lib/effects'
import { winSound } from '../lib/audio'

const EMOJIS = ['🎉', '🎊', '🏆', '🌟', '🎯', '🔥', '💎', '🍀']

export default function WinnerModal() {
  const { t } = useI18n()
  const winner = useWheelStore((s) => s.winner)
  const setWinner = useWheelStore((s) => s.setWinner)
  const removeOption = useWheelStore((s) => s.removeOption)
  const requestSpin = useWheelStore((s) => s.requestSpin)
  const showToast = useWheelStore((s) => s.showToast)
  const [emoji, setEmoji] = useState('🎉')

  useEffect(() => {
    if (!winner) return
    setEmoji(EMOJIS[Math.floor(Math.random() * EMOJIS.length)])
    winSound()
    fireWinEffect(useWheelStore.getState().winEffect)
  }, [winner])

  const removeAndRespin = () => {
    if (!winner) return
    const remaining = useWheelStore.getState().options.filter((o) => o.id !== winner.id).length
    removeOption(winner.id)
    setWinner(null)
    if (remaining >= 2) requestSpin()
    else showToast(t('nothingToSpin'))
  }

  const total = useWheelStore.getState().options.reduce((a, o) => a + o.weight, 0)
  const odds =
    winner != null
      ? Math.round((winner.weight / Math.max(1, total + (useWheelStore.getState().options.some((o) => o.id === winner.id) ? 0 : winner.weight))) * 100)
      : 0

  return (
    <AnimatePresence>
      {winner && (
        <motion.div
          key="winner-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center p-4"
        >
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setWinner(null)} />
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            className="relative z-10 w-full max-w-sm rounded-[2rem] border border-white/60 bg-white/90 p-8 text-center shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/90"
          >
            <button
              type="button"
              aria-label={t('cancel')}
              onClick={() => setWinner(null)}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
            >
              <X size={16} />
            </button>
            <motion.div
              key={emoji + winner.id}
              animate={{ rotate: [0, -14, 14, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="text-5xl"
            >
              {emoji}
            </motion.div>
            <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.25em] text-slate-400">{t('winner')}</p>
            <p className="mt-2 break-words font-display text-4xl font-bold leading-tight">
              <span className="bg-gradient-to-r from-pink-500 via-orange-400 to-purple-500 bg-clip-text text-transparent">
                {winner.label}
              </span>
            </p>
            <p className="mt-3 text-xs font-bold text-slate-400 dark:text-slate-500">
              {t('weight')} ×{winner.weight} · {t('odds')} ~{odds}%
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setWinner(null)}
                className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 py-3 font-display text-base font-bold text-white shadow-[0_4px_0_rgb(190,24,93)] transition active:scale-95"
              >
                <RotateCcw size={17} />
                {t('spinAgain')}
              </button>
              <button
                type="button"
                onClick={removeAndRespin}
                className="flex items-center justify-center gap-2 rounded-full border-2 border-rose-200 py-2.5 text-sm font-bold text-rose-500 transition hover:bg-rose-50 active:scale-95 dark:border-rose-500/30 dark:hover:bg-rose-500/10"
              >
                <Trash2 size={15} />
                {t('removeAndSpin')}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
