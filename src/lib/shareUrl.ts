import type { WheelOption } from '../store/useWheelStore'

export interface SharedWheel {
  title: string
  options: Pick<WheelOption, 'label' | 'weight'>[]
}

function b64urlEncode(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(s: string): Uint8Array {
  s = s.replace(/-/g, '+').replace(/_/g, '/')
  while (s.length % 4 !== 0) s += '='
  const bin = atob(s)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export function encodeWheel(w: SharedWheel): string {
  const compact = { t: w.title, o: w.options.map((o) => [o.label, o.weight] as [string, number]) }
  return b64urlEncode(new TextEncoder().encode(JSON.stringify(compact)))
}

export function decodeWheel(raw: string): SharedWheel | null {
  try {
    const data = JSON.parse(new TextDecoder().decode(b64urlDecode(raw))) as { t?: unknown; o?: unknown }
    if (typeof data.t !== 'string' || !Array.isArray(data.o)) return null
    const options: SharedWheel['options'] = []
    for (const entry of data.o) {
      if (!Array.isArray(entry) || entry.length < 1 || typeof entry[0] !== 'string') continue
      const label = entry[0].slice(0, 60)
      if (!label.trim()) continue
      const w = typeof entry[1] === 'number' && Number.isFinite(entry[1]) ? entry[1] : 1
      options.push({ label, weight: Math.min(99, Math.max(1, Math.round(w))) })
    }
    return { title: data.t.slice(0, 60), options }
  } catch {
    return null
  }
}

export function buildShareUrl(w: SharedWheel): string {
  return `${location.origin}${location.pathname}#w=${encodeWheel(w)}`
}

export function readShareFromHash(): SharedWheel | null {
  const m = location.hash.match(/^#w=(.+)$/)
  return m ? decodeWheel(m[1]) : null
}
