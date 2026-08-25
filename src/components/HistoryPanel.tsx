import { Dices, PartyPopper, Trash } from 'lucide-react'
import { useI18n } from '../i18n'
import { useWheelStore } from '../store/useWheelStore'

const fmt = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export default function HistoryPanel() {
  const { t } = useI18n()
  const history = useWheelStore((s) => s.history)
  const stats = useWheelStore((s) => s.stats)
  const clearHistory = useWheelStore((s) => s.clearHistory)

  const statEntries = Object.entries(stats)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
  const maxWin = statEntries[0]?.[1] ?? 1
  const totalSpins = statEntries.reduce((a, [, n]) => a + n, 0)

  return (
    <div className="flex flex-col gap-3">
      {statEntries.length > 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-800/80">
          <p className="mb-2.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{t('stats')}</p>
          {statEntries.slice(0, 6).map(([label, n], i) => (
            <div key={label} className="mb-1.5 flex items-center gap-2 last:mb-0">
              <span className="w-20 shrink-0 truncate text-xs font-bold text-slate-500 dark:text-slate-300">{label}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full ${i === 0 ? 'bg-gradient-to-r from-pink-400 to-rose-400' : 'bg-gradient-to-r from-sky-300 to-indigo-300'}`}
                  style={{ width: `${(n / maxWin) * 100}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right text-xs font-extrabold text-slate-500 dark:text-slate-300">
                {n} ({Math.round((n / totalSpins) * 100)}%)
              </span>
            </div>
          ))}
          <div className="mt-3 flex flex-col gap-1 border-t border-dashed border-slate-200 pt-2.5 dark:border-slate-600">
            <div className="flex justify-between text-[11px] font-bold text-slate-400">
              <span>{t('lucky')}</span>
              <span className="text-emerald-500">
                {statEntries[0][0]} ({statEntries[0][1]}×)
              </span>
            </div>
            {statEntries.length > 1 && (
              <div className="flex justify-between text-[11px] font-bold text-slate-400">
                <span>{t('unlucky')}</span>
                <span className="text-rose-400">
                  {statEntries[statEntries.length - 1][0]} ({statEntries[statEntries.length - 1][1]}×)
                </span>
              </div>
            )}
            <div className="flex justify-between text-[11px] font-bold text-slate-400">
              <span>{t('totalSpins')}</span>
              <span>
                {totalSpins} {t('times')}
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {history.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-14 text-slate-300 dark:text-slate-500">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-100 dark:bg-slate-700/60">
            <PartyPopper size={26} className="text-slate-400" />
          </span>
          <p className="text-sm font-semibold">{t('noHistory')}</p>
        </div>
      ) : (
        <>
          <ul className="custom-scroll flex max-h-[36vh] min-h-[120px] flex-col gap-2 overflow-y-auto pr-1 lg:max-h-[240px]">
            {history.map((h, i) => (
              <li
                key={h.id}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-800/80"
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                    i === 0 ? 'bg-pink-100 text-pink-500 dark:bg-pink-500/20 dark:text-pink-300' : 'bg-slate-100 text-slate-400 dark:bg-slate-700'
                  }`}
                >
                  <Dices size={14} />
                </span>
                <span className="w-8 shrink-0 text-[10px] font-extrabold text-slate-300">#{history.length - i}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-600 dark:text-slate-200">{h.label}</span>
                <time className="shrink-0 text-xs font-bold text-slate-300">{fmt(h.at)}</time>
              </li>
            ))}
          </ul>
          <div className="flex justify-end border-t border-dashed border-slate-200 pt-3 dark:border-slate-700">
            <button
              type="button"
              onClick={clearHistory}
              className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200"
            >
              <Trash size={13} />
              {t('clearHistory')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
