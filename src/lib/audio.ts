import { useWheelStore } from '../store/useWheelStore'

let ac: AudioContext | null = null

function ctx(): AudioContext | null {
  try {
    if (!ac) ac = new AudioContext()
    if (ac.state === 'suspended') void ac.resume()
    return ac
  } catch {
    return null
  }
}

function blip(freq: number, dur: number, gain: number, type: OscillatorType = 'triangle', when = 0) {
  if (!useWheelStore.getState().soundOn) return
  const a = ctx()
  if (!a) return
  const t = a.currentTime + when
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

export const tickSound = () => blip(1900, 0.05, 0.055, 'square')
export const popSound = () => blip(540, 0.09, 0.08, 'sine')

export function winSound() {
  ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => blip(f, 0.45, 0.13, 'triangle', i * 0.13))
}
