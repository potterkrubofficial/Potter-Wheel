import { useCallback, useEffect, useRef } from 'react'
import { useI18n } from '../i18n'
import { useWheelStore, type WheelOption } from '../store/useWheelStore'
import { optionColor } from '../lib/colors'
import { tickSound } from '../lib/audio'

const TAU = Math.PI * 2
const mod = (x: number, m: number) => ((x % m) + m) % m
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)

interface Frac {
  s: number
  e: number
}

function fractions(options: WheelOption[]): Frac[] {
  const tw = options.reduce((a, o) => a + o.weight, 0) || 1
  let acc = 0
  return options.map((o) => {
    const s = acc / tw
    acc += o.weight
    return { s, e: acc / tw }
  })
}

export default function Wheel({ large = false }: { large?: boolean }) {
  const { t } = useI18n()
  const options = useWheelStore((s) => s.options)
  const palette = useWheelStore((s) => s.palette)
  const isSpinning = useWheelStore((s) => s.isSpinning)
  const spinRequest = useWheelStore((s) => s.spinRequest)
  const showToast = useWheelStore((s) => s.showToast)

  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef<HTMLDivElement>(null)

  const sizeRef = useRef(0)
  const rotRef = useRef(0)
  const rafRef = useRef(0)
  const ptrRef = useRef(0)
  const lastIdxRef = useRef(-1)
  const drawRef = useRef<() => void>(() => {})

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const size = sizeRef.current
    if (size <= 0) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)

    const cx = size / 2
    const cy = size / 2
    const R = size / 2 - 8

    ctx.beginPath()
    ctx.arc(cx, cy, R + 4, 0, TAU)
    ctx.fillStyle = '#ffffff'
    ctx.fill()

    if (options.length === 0) {
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, TAU)
      ctx.fillStyle = '#f8fafc'
      ctx.fill()
      ctx.setLineDash([10, 10])
      ctx.strokeStyle = '#cbd5e1'
      ctx.lineWidth = 3
      ctx.stroke()
      return
    }

    const fr = fractions(options)
    const rot = rotRef.current
    const fontSize = options.length > 16 ? 12 : options.length > 10 ? 14 : 16

    for (let i = 0; i < options.length; i++) {
      const a0 = -Math.PI / 2 + rot + TAU * fr[i].s
      const a1 = -Math.PI / 2 + rot + TAU * fr[i].e
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, R, a0, a1)
      ctx.closePath()
      ctx.fillStyle = optionColor(i, palette)
      ctx.fill()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 3
      ctx.stroke()
    }

    for (let i = 0; i < options.length; i++) {
      const mid = -Math.PI / 2 + rot + TAU * ((fr[i].s + fr[i].e) / 2)
      let label = options[i].label.trim() || `#${i + 1}`
      if (label.length > 18) label = label.slice(0, 17) + '…'
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(mid)
      ctx.fillStyle = '#334155'
      ctx.font = `800 ${fontSize}px Nunito, sans-serif`
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, R - 16, 0)
      ctx.restore()
    }
  }, [options, palette])

  drawRef.current = draw

  useEffect(() => {
    draw()
  }, [draw])

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width)
      if (w > 0 && w !== sizeRef.current) {
        sizeRef.current = w
        drawRef.current()
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const spin = useCallback(() => {
    const st = useWheelStore.getState()
    const opts = st.options
    if (st.isSpinning) return
    if (opts.length < 2) {
      showToast(t('nothingToSpin'))
      return
    }

    let pool = opts
    if (st.noRepeat) {
      const avail = opts.filter((o) => !st.usedLabels.includes(o.label))
      if (avail.length === 0) {
        st.resetUsed()
        pool = opts
      } else {
        pool = avail
      }
    }

    const fr = fractions(opts)
    const tw = pool.reduce((a, o) => a + o.weight, 0)
    let r = Math.random() * tw
    let winnerOpt = pool[pool.length - 1]
    for (const o of pool) {
      r -= o.weight
      if (r <= 0) {
        winnerOpt = o
        break
      }
    }
    const pick = opts.findIndex((o) => o.id === winnerOpt.id)

    const f = fr[pick]
    const phi = (f.s + (f.e - f.s) * (0.18 + 0.64 * Math.random())) * TAU
    const desired = -phi
    const cur = rotRef.current
    const spins = 5 + Math.floor(Math.random() * 3)
    const finalRot = cur + spins * TAU + mod(desired - cur, TAU)
    const base = st.spinSpeed === 'fast' ? 4200 : st.spinSpeed === 'medium' ? 5600 : 7000
    const dur = base + Math.random() * 900
    st.setSpinning(true)
    const t0 = performance.now()

    const idxAtPhi = () => {
      const p = mod(-rotRef.current, TAU) / TAU
      for (let i = 0; i < fr.length; i++) if (p >= fr[i].s && p < fr[i].e) return i
      return fr.length - 1
    }

    cancelAnimationFrame(rafRef.current)
    const step = (now: number) => {
      const tt = Math.min(1, (now - t0) / dur)
      rotRef.current = cur + (finalRot - cur) * easeOutQuart(tt)
      ptrRef.current += -ptrRef.current * 0.16
      if (pointerRef.current) pointerRef.current.style.transform = `rotate(${ptrRef.current.toFixed(2)}deg)`
      const idx = idxAtPhi()
      if (idx !== lastIdxRef.current) {
        if (lastIdxRef.current !== -1) tickSound()
        ptrRef.current = -26
        lastIdxRef.current = idx
      }
      drawRef.current()
      if (tt < 1) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        lastIdxRef.current = -1
        const s2 = useWheelStore.getState()
        s2.setSpinning(false)
        useWheelStore.setState({ spinRequest: 0 })
        if (!winnerOpt) return
        if (s2.noRepeat) s2.markUsed(winnerOpt.label)
        if (s2.autoSpinLeft > 0) {
          s2.decAutoSpin()
          s2.pushHistory(winnerOpt.label)
          if (s2.autoRemove) s2.removeOption(winnerOpt.id)
          const s3 = useWheelStore.getState()
          if (s3.autoSpinLeft > 0) {
            s3.showToast(`🎲 ${s3.autoSpinTotal - s3.autoSpinLeft}/${s3.autoSpinTotal}`)
            window.setTimeout(() => useWheelStore.getState().requestSpin(), 650)
          } else {
            s3.setWinner(winnerOpt)
          }
        } else {
          if (s2.autoRemove) s2.removeOption(winnerOpt.id)
          s2.pushHistory(winnerOpt.label)
          s2.setWinner(winnerOpt)
        }
      }
    }
    rafRef.current = requestAnimationFrame(step)
  }, [showToast, t])

  useEffect(() => {
    if (spinRequest > 0) spin()
  }, [spinRequest, spin])

  return (
    <div ref={wrapRef} className={`relative mx-auto w-full select-none ${large ? 'max-w-[min(85vw,68vh)]' : 'max-w-[520px]'}`}>
      <div className="relative aspect-square cursor-pointer" onClick={() => spin()}>
        <canvas
          ref={canvasRef}
          className="block h-full w-full rounded-full shadow-[0_24px_60px_-16px_rgba(244,63,94,0.35)]"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            spin()
          }}
          disabled={isSpinning}
          className="absolute inset-0 m-auto grid h-24 w-24 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-pink-500 via-rose-500 to-orange-400 font-display text-xl font-bold tracking-wide text-white shadow-[0_6px_0_rgb(190,24,93)] transition active:scale-95 disabled:saturate-50 md:h-28 md:w-28 md:text-2xl"
        >
          {isSpinning ? '…' : t('spin')}
        </button>
      </div>
      <div
        ref={pointerRef}
        className="absolute top-[-16px] z-10 drop-shadow-md"
        style={{ left: '50%', marginLeft: -23, transformOrigin: '50% 15%' }}
      >
        <svg width="46" height="54" viewBox="0 0 44 52">
          <path d="M22 48 L8 14 Q22 4 36 14 Z" fill="#fb7185" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="22" cy="15" r="5.5" fill="#fff" />
        </svg>
      </div>
      <p className="mt-4 text-center text-sm font-semibold text-slate-400">{t('tapToSpin')}</p>
    </div>
  )
}
