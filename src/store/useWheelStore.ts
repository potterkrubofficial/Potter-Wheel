import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PaletteName } from '../lib/colors'

export type WinEffect = 'confetti' | 'fireworks' | 'stars'
export type SpinSpeed = 'fast' | 'medium' | 'slow'

export interface WheelOption {
  id: string
  label: string
  weight: number
  color?: string
}

export interface HistoryEntry {
  id: string
  label: string
  at: number
}

export interface SavedWheel {
  id: string
  name: string
  title: string
  options: WheelOption[]
}

interface ToastMsg {
  id: number
  text: string
}

interface WheelState {
  title: string
  options: WheelOption[]
  history: HistoryEntry[]
  stats: Record<string, number>
  savedWheels: SavedWheel[]
  lang: 'th' | 'en'
  soundOn: boolean
  autoRemove: boolean
  palette: PaletteName
  theme: 'light' | 'dark'
  noRepeat: boolean
  usedLabels: string[]
  spinSpeed: SpinSpeed
  winEffect: WinEffect
  autoSpinLeft: number
  autoSpinTotal: number
  isSpinning: boolean
  winner: WheelOption | null
  spinRequest: number
  toast: ToastMsg | null
  setTitle: (t: string) => void
  addOption: (label: string) => void
  removeOption: (id: string) => void
  updateOption: (id: string, patch: Partial<Omit<WheelOption, 'id'>>) => void
  duplicateOption: (id: string) => void
  clearOptions: () => void
  shuffleOptions: () => void
  sortOptions: () => void
  setOptionsLabels: (labels: string[]) => void
  pushHistory: (label: string) => void
  clearHistory: () => void
  saveWheel: (name: string) => void
  loadWheel: (id: string) => void
  deleteWheel: (id: string) => void
  setSpinning: (v: boolean) => void
  setWinner: (w: WheelOption | null) => void
  requestSpin: () => void
  toggleLang: () => void
  toggleSound: () => void
  toggleAutoRemove: () => void
  setPalette: (p: PaletteName) => void
  toggleTheme: () => void
  toggleNoRepeat: () => void
  markUsed: (label: string) => void
  resetUsed: () => void
  setSpinSpeed: (s: SpinSpeed) => void
  setWinEffect: (e: WinEffect) => void
  startAutoSpin: (n: number) => void
  stopAutoSpin: () => void
  decAutoSpin: () => void
  showToast: (text: string) => void
  hideToast: () => void
  applyShared: (title: string, options: WheelOption[]) => void
}

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10)

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

const defaultOptions = (): WheelOption[] =>
  ['ข้าวผัด', 'ผัดไทย', 'มาม่า', 'ข้าวมันไก่', 'แกงเขียวหวาน', 'สุกี้'].map((label) => ({
    id: newId(),
    label,
    weight: 1,
  }))

export const useWheelStore = create<WheelState>()(
  persist(
    (set, get) => ({
      title: 'วันนี้กินอะไรดี?',
      options: defaultOptions(),
      history: [],
      stats: {},
      savedWheels: [],
      lang: 'th',
      soundOn: true,
      autoRemove: false,
      palette: 'pastel',
      theme: 'light',
      noRepeat: false,
      usedLabels: [],
      spinSpeed: 'fast',
      winEffect: 'confetti',
      autoSpinLeft: 0,
      autoSpinTotal: 0,
      isSpinning: false,
      winner: null,
      spinRequest: 0,
      toast: null,

      setTitle: (t) => set({ title: t.slice(0, 60) }),

      addOption: (label) => {
        const clean = label.trim()
        if (!clean) return
        set((s) => ({ options: [...s.options, { id: newId(), label: clean.slice(0, 60), weight: 1 }] }))
      },

      removeOption: (id) =>
        set((s) => ({ options: s.options.filter((o) => o.id !== id), winner: s.winner?.id === id ? null : s.winner })),

      updateOption: (id, patch) =>
        set((s) => ({
          options: s.options.map((o) =>
            o.id === id
              ? {
                  ...o,
                  ...patch,
                  weight:
                    patch.weight !== undefined
                      ? Math.min(99, Math.max(1, Math.round(patch.weight)))
                      : o.weight,
                }
              : o,
          ),
        })),

      duplicateOption: (id) =>
        set((s) => {
          const idx = s.options.findIndex((o) => o.id === id)
          if (idx < 0) return {}
          const src = s.options[idx]
          const arr = [...s.options]
          arr.splice(idx + 1, 0, { id: newId(), label: src.label, weight: src.weight })
          return { options: arr }
        }),

      clearOptions: () => set({ options: [], winner: null }),

      shuffleOptions: () =>
        set((s) => {
          const arr = [...s.options]
          for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1))
            ;[arr[i], arr[j]] = [arr[j], arr[i]]
          }
          return { options: arr }
        }),

      sortOptions: () =>
        set((s) => ({ options: [...s.options].sort((a, b) => a.label.localeCompare(b.label, 'th')) })),

      setOptionsLabels: (labels) =>
        set({ options: labels.map((l) => ({ id: newId(), label: l.slice(0, 60), weight: 1 })) }),

      pushHistory: (label) =>
        set((s) => ({
          history: [{ id: newId(), label, at: Date.now() }, ...s.history].slice(0, 50),
          stats: { ...s.stats, [label]: (s.stats[label] ?? 0) + 1 },
        })),

      clearHistory: () => set({ history: [], stats: {} }),

      saveWheel: (name) => {
        const s = get()
        const finalName = name.trim() || s.title.trim() || 'My wheel'
        set({
          savedWheels: [
            { id: newId(), name: finalName.slice(0, 40), title: s.title, options: clone(s.options) },
            ...s.savedWheels,
          ],
        })
      },

      loadWheel: (id) => {
        const w = get().savedWheels.find((x) => x.id === id)
        if (w) set({ title: w.title, options: clone(w.options), winner: null })
      },

      deleteWheel: (id) => set((s) => ({ savedWheels: s.savedWheels.filter((w) => w.id !== id) })),

      setSpinning: (v) => set({ isSpinning: v }),
      setWinner: (w) => set({ winner: w }),
      requestSpin: () => set((s) => ({ spinRequest: s.spinRequest + 1 })),

      toggleLang: () => set((s) => ({ lang: s.lang === 'th' ? 'en' : 'th' })),
      toggleSound: () => set((s) => ({ soundOn: !s.soundOn })),
      toggleAutoRemove: () => set((s) => ({ autoRemove: !s.autoRemove })),
      setPalette: (p) => set({ palette: p }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      toggleNoRepeat: () => set((s) => ({ noRepeat: !s.noRepeat })),
      markUsed: (label) =>
        set((s) => ({
          usedLabels: s.usedLabels.includes(label) ? s.usedLabels : [...s.usedLabels, label].slice(-300),
        })),
      resetUsed: () => set({ usedLabels: [] }),
      setSpinSpeed: (sp) => set({ spinSpeed: sp }),
      setWinEffect: (e) => set({ winEffect: e }),
      startAutoSpin: (n) => {
        const total = Math.min(50, Math.max(1, Math.round(n)))
        set({ autoSpinTotal: total, autoSpinLeft: total - 1 })
        get().requestSpin()
      },
      stopAutoSpin: () => set({ autoSpinLeft: 0, autoSpinTotal: 0 }),
      decAutoSpin: () => set((s) => ({ autoSpinLeft: Math.max(0, s.autoSpinLeft - 1) })),

      showToast: (text) => set({ toast: { id: Date.now(), text } }),
      hideToast: () => set({ toast: null }),

      applyShared: (title, options) => set({ title, options, winner: null }),
    }),
    {
      name: 'wheelweb-v1',
      partialize: (s) => ({
        title: s.title,
        options: s.options,
        history: s.history,
        stats: s.stats,
        savedWheels: s.savedWheels,
        lang: s.lang,
        soundOn: s.soundOn,
        autoRemove: s.autoRemove,
        palette: s.palette,
        theme: s.theme,
        noRepeat: s.noRepeat,
        usedLabels: s.usedLabels,
        spinSpeed: s.spinSpeed,
        winEffect: s.winEffect,
      }),
    },
  ),
)
