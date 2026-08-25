import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bookmark, History as HistoryIcon, ListPlus } from 'lucide-react'
import { useI18n, type MsgKey } from '../i18n'
import { useWheelStore } from '../store/useWheelStore'
import OptionsPanel from './OptionsPanel'
import HistoryPanel from './HistoryPanel'
import SavedPanel from './SavedPanel'

type TabId = 'options' | 'history' | 'saved'

export default function SidePanel() {
  const { t } = useI18n()
  const options = useWheelStore((s) => s.options)
  const optCount = options.length
  const histCount = useWheelStore((s) => s.history.length)
  const savedCount = useWheelStore((s) => s.savedWheels.length)
  const lastResult = useWheelStore((s) => s.history[0]?.label)
  const [tab, setTab] = useState<TabId>('options')

  const counts: Record<TabId, number> = { options: optCount, history: histCount, saved: savedCount }
  const tabs: { id: TabId; icon: ReactNode; label: MsgKey }[] = [
    { id: 'options', icon: <ListPlus size={16} />, label: 'options' },
    { id: 'history', icon: <HistoryIcon size={16} />, label: 'history' },
    { id: 'saved', icon: <Bookmark size={16} />, label: 'saved' },
  ]

  return (
    <aside className="flex flex-col gap-3">
      <div
        className={`rounded-3xl px-4 py-3 text-center shadow-lg transition-all ${
          lastResult
            ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-orange-400 text-white shadow-rose-300/50 dark:shadow-black/40'
            : 'border border-dashed border-slate-300 bg-white/50 text-slate-300 dark:border-slate-600 dark:bg-slate-800/40 dark:text-slate-500'
        }`}
      >
        <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] opacity-80">{t('result')}</p>
        <p className="mt-0.5 truncate font-display text-2xl font-bold leading-tight">
          {lastResult ?? '—'}
        </p>
      </div>

      <div className="rounded-3xl border border-white bg-white/75 p-4 shadow-xl shadow-pink-200/40 backdrop-blur dark:border-slate-700/60 dark:bg-slate-800/70 dark:shadow-black/30 md:p-5">
        <div className="mb-4 grid grid-cols-3 gap-1 rounded-full bg-slate-100/80 p-1 dark:bg-slate-900/40">
          {tabs.map((tb) => (
            <button
              key={tb.id}
              type="button"
              onClick={() => setTab(tb.id)}
              className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-sm font-bold transition ${
                tab === tb.id
                  ? 'bg-white text-pink-500 shadow dark:bg-slate-700 dark:text-pink-300'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`}
            >
              {tb.icon}
              <span className="hidden sm:inline">{t(tb.label)}</span>
              {counts[tb.id] > 0 && (
                <span className="rounded-full bg-pink-100 px-1.5 text-[11px] font-extrabold text-pink-500 dark:bg-pink-500/20 dark:text-pink-300">
                  {counts[tb.id]}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="min-h-[380px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
            >
              {tab === 'options' && <OptionsPanel />}
              {tab === 'history' && <HistoryPanel />}
              {tab === 'saved' && <SavedPanel />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </aside>
  )
}
