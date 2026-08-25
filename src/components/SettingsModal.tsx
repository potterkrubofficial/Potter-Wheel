import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PartyPopper, Rocket, Sparkles, Square, X, Zap } from 'lucide-react'
import { useI18n, type MsgKey } from '../i18n'
import { useWheelStore, type SpinSpeed, type WinEffect } from '../store/useWheelStore'

export default function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n()
  const spinSpeed = useWheelStore((s) => s.spinSpeed)
  const setSpinSpeed = useWheelStore((s) => s.setSpinSpeed)
  const winEffect = useWheelStore((s) => s.winEffect)
  const setWinEffect = useWheelStore((s) => s.setWinEffect)
  const startAutoSpin = useWheelStore((s) => s.startAutoSpin)
  const stopAutoSpin = useWheelStore((s) => s.stopAutoSpin)
  const autoSpinLeft = useWheelStore((s) => s.autoSpinLeft)
  const autoSpinTotal = useWheelStore((s) => s.autoSpinTotal)
  const [count, setCount] = useState(5)

  const speeds: { id: SpinSpeed; icon: ReactNode; label: MsgKey }[] = [
    { id: 'fast', icon: <Zap size={14} />, label: 'fast' },
    { id: 'medium', icon: <Sparkles size={14} />, label: 'medium' },
    { id: 'slow', icon: <PartyPopper size={14} />, label: 'slow' },
  ]
  const effects: { id: WinEffect; icon: ReactNode; label: MsgKey }[] = [
    { id: 'confetti', icon: <PartyPopper size={14} />, label: 'effectConfetti' },
    { id: 'fireworks', icon: <Rocket size={14} />, label: 'effectFireworks' },
    { id: 'stars', icon: <Sparkles size={14} />, label: 'effectStars' },
  ]

  const running = autoSpinLeft > 0

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="settings-overlay"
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
            className="relative z-10 w-full max-w-sm rounded-[1.75rem] border border-white/60 bg-white/95 p-6 shadow-2xl backdrop-blur dark:border-slate-700 dark:bg-slate-800/95"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-700 dark:text-slate-100">{t('settings')}</h2>
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-400 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{t('speed')}</p>
            <div className="mb-5 grid grid-cols-3 gap-1.5">
              {speeds.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSpinSpeed(sp.id)}
                  className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold transition ${
                    spinSpeed === sp.id
                      ? 'bg-pink-500 text-white shadow'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                >
                  {sp.icon}
                  {t(sp.label)}
                </button>
              ))}
            </div>

            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{t('winEffect')}</p>
            <div className="mb-5 grid grid-cols-3 gap-1.5">
              {effects.map((ef) => (
                <button
                  key={ef.id}
                  type="button"
                  onClick={() => setWinEffect(ef.id)}
                  className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold transition ${
                    winEffect === ef.id
                      ? 'bg-pink-500 text-white shadow'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                  }`}
                >
                  {ef.icon}
                  {t(ef.label)}
                </button>
              ))}
            </div>

            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{t('autoSpin')}</p>
            {running ? (
              <div className="flex items-center justify-between rounded-2xl border border-pink-100 bg-pink-50/60 px-3 py-2.5 dark:border-pink-500/20 dark:bg-pink-500/10">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-200">
                  🎲 {autoSpinTotal - autoSpinLeft}/{autoSpinTotal} · {t('left')} {autoSpinLeft} {t('times')}
                </span>
                <button
                  type="button"
                  onClick={stopAutoSpin}
                  className="flex items-center gap-1 rounded-full bg-rose-500 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-600"
                >
                  <Square size={11} />
                  {t('autoSpinStop')}
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-20 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-pink-300 dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    startAutoSpin(count)
                    onClose()
                  }}
                  className="flex-1 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 py-2 text-sm font-bold text-white shadow-[0_3px_0_rgb(190,24,93)] transition active:scale-95"
                >
                  {t('autoSpinStart')}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
