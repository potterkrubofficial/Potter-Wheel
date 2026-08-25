import { useRef, useState, type ReactNode } from 'react'
import { ArrowDownAZ, Check, Copy, Download, Eraser, Gift, Hash, Minus, Pencil, Plus, Repeat, RotateCcw, Scissors, Search, Shuffle, Trash2, Upload, Utensils } from 'lucide-react'
import { useI18n } from '../i18n'
import { useWheelStore, type WheelOption } from '../store/useWheelStore'
import { optionColor, PALETTES, type PaletteName } from '../lib/colors'
import { popSound } from '../lib/audio'

const DISH_NAMES = ['มิ้น', 'ปอนด์', 'เจมส์', 'เก๋', 'หญิง', 'เนย']

export default function OptionsPanel() {
  const { t } = useI18n()
  const options = useWheelStore((s) => s.options)
  const palette = useWheelStore((s) => s.palette)
  const autoRemove = useWheelStore((s) => s.autoRemove)
  const noRepeat = useWheelStore((s) => s.noRepeat)
  const usedLabels = useWheelStore((s) => s.usedLabels)
  const isSpinning = useWheelStore((s) => s.isSpinning)
  const title = useWheelStore((s) => s.title)
  const addOption = useWheelStore((s) => s.addOption)
  const removeOption = useWheelStore((s) => s.removeOption)
  const updateOption = useWheelStore((s) => s.updateOption)
  const duplicateOption = useWheelStore((s) => s.duplicateOption)
  const clearOptions = useWheelStore((s) => s.clearOptions)
  const shuffleOptions = useWheelStore((s) => s.shuffleOptions)
  const sortOptions = useWheelStore((s) => s.sortOptions)
  const setOptionsLabels = useWheelStore((s) => s.setOptionsLabels)
  const toggleAutoRemove = useWheelStore((s) => s.toggleAutoRemove)
  const toggleNoRepeat = useWheelStore((s) => s.toggleNoRepeat)
  const resetUsed = useWheelStore((s) => s.resetUsed)
  const setPalette = useWheelStore((s) => s.setPalette)
  const applyShared = useWheelStore((s) => s.applyShared)
  const showToast = useWheelStore((s) => s.showToast)

  const [draft, setDraft] = useState('')
  const [bulkOpen, setBulkOpen] = useState(false)
  const [bulkDraft, setBulkDraft] = useState('')
  const [query, setQuery] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDraft, setEditDraft] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const add = () => {
    if (!draft.trim()) return
    addOption(draft)
    setDraft('')
    popSound()
  }

  const addBulk = () => {
    const items = bulkDraft
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (items.length === 0) return
    setOptionsLabels([...options.map((o) => o.label), ...items])
    setBulkDraft('')
    setBulkOpen(false)
    popSound()
    showToast(`+${items.length}`)
  }

  const usedCount = usedLabels.filter((l) => options.some((o) => o.label === l)).length

  const doExport = () => {
    const data = {
      title,
      options: options.map(({ label, weight, color }) => ({ label, weight, ...(color ? { color } : {}) })),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${(title || 'wheel').slice(0, 30).replace(/[\\/:*?"<>|]/g, '')}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    showToast(t('exported'))
  }

  const doImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as { title?: unknown; options?: unknown }
        if (!Array.isArray(parsed.options)) throw new Error('bad')
        const cleaned: WheelOption[] = []
        for (const entry of parsed.options) {
          if (typeof entry !== 'object' || entry === null) continue
          const e = entry as Record<string, unknown>
          if (typeof e.label !== 'string' || !e.label.trim()) continue
          cleaned.push({
            id: Math.random().toString(36).slice(2, 10),
            label: e.label.slice(0, 60),
            weight: typeof e.weight === 'number' && Number.isFinite(e.weight) ? Math.min(99, Math.max(1, Math.round(e.weight))) : 1,
            ...(typeof e.color === 'string' ? { color: e.color } : {}),
          })
        }
        if (cleaned.length < 2) throw new Error('too few')
        applyShared(typeof parsed.title === 'string' ? parsed.title.slice(0, 60) : title, cleaned)
        showToast(t('imported'))
        popSound()
      } catch {
        showToast(t('importFailed'))
      }
    }
    reader.readAsText(file)
  }

  const presets: { icon: ReactNode; label: string; options: string[] }[] = [
    { icon: <Check size={12} />, label: t('yesNo'), options: ['ใช่', 'ไม่'] },
    { icon: <Hash size={12} />, label: t('oneTo6'), options: ['1', '2', '3', '4', '5', '6'] },
    { icon: <Hash size={12} />, label: t('oneTo20'), options: Array.from({ length: 20 }, (_, i) => String(i + 1)) },
    { icon: <Utensils size={12} />, label: t('whoDishes'), options: DISH_NAMES },
  ]

  const filtered = query.trim()
    ? options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))
    : options
  const hiddenCount = options.length - filtered.length

  const iconBtn =
    'grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-pink-500 disabled:opacity-40 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
  const ghostBtn =
    'flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-700/60 dark:hover:text-slate-200'

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-1.5">
        <div className="relative min-w-0 flex-1">
          <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
          <input
            id="item-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('search')}
            className="w-full rounded-full border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs font-semibold outline-none transition focus:border-pink-300 dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-100"
          />
        </div>
        <button type="button" className={iconBtn} title={t('templates')} onClick={() => window.dispatchEvent(new CustomEvent('wheel:open-templates'))}>
          <Gift size={14} />
        </button>
        <button type="button" className={iconBtn} title={t('exportJson')} onClick={doExport} disabled={options.length === 0}>
          <Download size={14} />
        </button>
        <button type="button" className={iconBtn} title={t('importJson')} onClick={() => fileRef.current?.click()} disabled={isSpinning}>
          <Upload size={14} />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) doImport(f)
            e.target.value = ''
          }}
        />
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{t('quickStart')}</p>
        <div className="flex flex-wrap gap-1.5">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              disabled={isSpinning}
              onClick={() => {
                setOptionsLabels(p.options)
                popSound()
              }}
              className="flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500 transition hover:border-pink-300 hover:text-pink-500 disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-pink-500/40"
            >
              {p.icon}
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder={t('addPlaceholder')}
          maxLength={60}
          disabled={isSpinning}
          className="min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-pink-300 focus:ring-2 focus:ring-pink-200 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-100"
        />
        <button
          type="button"
          aria-label={t('add')}
          onClick={add}
          disabled={!draft.trim() || isSpinning}
          className="grid place-items-center rounded-full bg-gradient-to-br from-pink-500 to-rose-500 px-4 text-white shadow-[0_3px_0_rgb(190,24,93)] transition active:scale-95 disabled:opacity-40"
        >
          <Plus size={18} />
        </button>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setBulkOpen((v) => !v)}
          className="text-[11px] font-extrabold text-slate-400 transition hover:text-pink-500"
        >
          📝 {bulkOpen ? '▾' : '▸'} {t('bulkAdd')}
        </button>
        {bulkOpen && (
          <div className="mt-2 flex flex-col gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <textarea
              value={bulkDraft}
              onChange={(e) => setBulkDraft(e.target.value)}
              placeholder={t('bulkPlaceholder')}
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-pink-300 dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={addBulk}
              disabled={!bulkDraft.trim() || isSpinning}
              className="rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 py-2 text-xs font-bold text-white shadow-[0_2px_0_rgb(190,24,93)] transition active:scale-95 disabled:opacity-40"
            >
              {t('bulkAddBtn')}
            </button>
          </div>
        )}
      </div>

      {options.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-14 text-slate-300 dark:text-slate-500">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-slate-100 dark:bg-slate-700/60">
            <Utensils size={26} className="text-slate-400" />
          </span>
          <p className="text-sm font-semibold">{t('emptyOptions')}</p>
        </div>
      ) : (
        <ul className="custom-scroll flex max-h-[32vh] min-h-[140px] flex-col gap-2 overflow-y-auto pr-1 lg:max-h-[280px]">
          {filtered.map((o) => {
            const i = options.indexOf(o)
            return (
              <li key={o.id} className="flex items-center gap-2 rounded-2xl border border-slate-100 bg-white px-3 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-800/80">
                <label
                  className="relative h-3.5 w-3.5 shrink-0 cursor-pointer rounded-full ring-2 ring-white dark:ring-slate-700"
                  style={{ background: o.color ?? optionColor(i, palette) }}
                  title={t('colorHint')}
                >
                  <input
                    type="color"
                    value={o.color ?? optionColor(i, palette)}
                    onChange={(e) => updateOption(o.id, { color: e.target.value })}
                    onDoubleClick={() => updateOption(o.id, { color: undefined })}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </label>
                {editingId === o.id ? (
                  <input
                    autoFocus
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    onBlur={() => {
                      updateOption(o.id, { label: editDraft.trim() || o.label })
                      setEditingId(null)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    maxLength={60}
                    className="min-w-0 flex-1 rounded-lg border border-pink-300 px-2 py-1 text-sm outline-none dark:bg-slate-900/40 dark:text-slate-100"
                  />
                ) : (
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-600 dark:text-slate-200">{o.label}</span>
                )}
                <div className="flex shrink-0 items-center gap-0.5 rounded-full bg-slate-100 p-0.5 dark:bg-slate-700/60">
                  <button
                    type="button"
                    aria-label="-"
                    disabled={isSpinning || o.weight <= 1}
                    onClick={() => updateOption(o.id, { weight: o.weight - 1 })}
                    className="grid h-5 w-5 place-items-center rounded-full bg-white text-slate-500 shadow-sm transition hover:text-rose-500 disabled:opacity-30 dark:bg-slate-900/40 dark:text-slate-300"
                  >
                    <Minus size={11} />
                  </button>
                  <span className="w-7 text-center text-xs font-extrabold text-slate-600 dark:text-slate-200" title={t('weight')}>
                    ×{o.weight}
                  </span>
                  <button
                    type="button"
                    aria-label="+"
                    disabled={isSpinning || o.weight >= 99}
                    onClick={() => updateOption(o.id, { weight: o.weight + 1 })}
                    className="grid h-5 w-5 place-items-center rounded-full bg-white text-slate-500 shadow-sm transition hover:text-emerald-500 disabled:opacity-30 dark:bg-slate-900/40 dark:text-slate-300"
                  >
                    <Plus size={11} />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label={t('duplicate')}
                  title={t('duplicate')}
                  disabled={isSpinning}
                  onClick={() => duplicateOption(o.id)}
                  className="text-slate-300 transition hover:text-emerald-500 disabled:opacity-40"
                >
                  <Copy size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Edit"
                  disabled={isSpinning}
                  onClick={() => {
                    setEditingId(o.id)
                    setEditDraft(o.label)
                  }}
                  className="text-slate-300 transition hover:text-sky-500 disabled:opacity-40"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  aria-label="Delete"
                  disabled={isSpinning}
                  onClick={() => removeOption(o.id)}
                  className="text-slate-300 transition hover:text-rose-500 disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            )
          })}
          {hiddenCount > 0 && (
            <li className="py-1 text-center text-[11px] font-bold text-slate-300">+{hiddenCount} 🔍</li>
          )}
        </ul>
      )}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between rounded-2xl border border-sky-100 bg-sky-50/60 px-3 py-2 dark:border-sky-500/20 dark:bg-sky-500/10">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-300">
            <Repeat size={13} className="text-sky-400" />
            {t('noRepeat')}
            {noRepeat && options.length > 0 && (
              <span className="font-extrabold text-sky-500">
                ({options.length - usedCount}/{options.length})
              </span>
            )}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              title={t('resetUsed')}
              onClick={resetUsed}
              disabled={usedCount === 0}
              className="grid h-6 w-6 place-items-center rounded-full bg-white text-sky-500 shadow-sm transition hover:text-sky-600 disabled:opacity-30 dark:bg-slate-900/40 dark:text-sky-300"
            >
              <RotateCcw size={11} />
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={noRepeat}
              onClick={toggleNoRepeat}
              className={`h-5 w-9 rounded-full transition ${noRepeat ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'}`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${noRepeat ? 'translate-x-[18px]' : 'translate-x-0.5'}`}
              />
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-pink-100 bg-pink-50/60 px-3 py-2 dark:border-pink-500/20 dark:bg-pink-500/10">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-300">
            <Scissors size={13} className="text-pink-400" />
            {t('autoRemove')}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={autoRemove}
            onClick={toggleAutoRemove}
            className={`h-5 w-9 rounded-full transition ${autoRemove ? 'bg-pink-500' : 'bg-slate-300 dark:bg-slate-600'}`}
          >
            <span
              className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${autoRemove ? 'translate-x-[18px]' : 'translate-x-0.5'}`}
            />
          </button>
        </label>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{t('theme')}</span>
        <div className="flex gap-1.5">
          {(Object.keys(PALETTES) as PaletteName[]).map((name) => {
            const c = PALETTES[name]
            return (
              <button
                key={name}
                type="button"
                title={name}
                aria-label={name}
                onClick={() => setPalette(name)}
                className={`h-6 w-6 rounded-full ring-2 ring-offset-2 transition dark:ring-offset-slate-800 ${
                  palette === name ? 'ring-pink-400' : 'ring-transparent hover:ring-slate-200 dark:hover:ring-slate-600'
                }`}
                style={{ background: `conic-gradient(${c[0]} 0 33%, ${c[1]} 33% 66%, ${c[4]} 66% 100%)` }}
              />
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-3 dark:border-slate-700">
        <span className="text-xs font-bold text-slate-400">
          {options.length} {t('items')}
        </span>
        <div className="flex gap-1">
          <button type="button" className={ghostBtn} onClick={shuffleOptions} disabled={options.length < 2 || isSpinning}>
            <Shuffle size={13} />
            {t('shuffle')}
          </button>
          <button type="button" className={ghostBtn} onClick={sortOptions} disabled={options.length < 2 || isSpinning}>
            <ArrowDownAZ size={13} />
            {t('sortAZ')}
          </button>
          <button type="button" className={ghostBtn} onClick={clearOptions} disabled={options.length === 0 || isSpinning}>
            <Eraser size={13} />
            {t('clearAll')}
          </button>
        </div>
      </div>
    </div>
  )
}
