import { Daily } from './daily'
import { names, clamp } from './run'
import { Board } from './dunes/board'
import { standard } from './input'
import { mix } from './sound'
import { Run, region } from './run'
export const defaults = {
  ...mix,
  quality: 1,
  cloak: '#ff392b',
  motion:
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0
      : 1,
  landing: 0.8,
  fov: 57,
  pace: 10,
  hud: true,
}
const initial = {
  daily: 0,
  date: '',
  surf: 0,
  surfScore: 0,
  best: 0,
  total: 0,
  lights: 0,
  flow: 0,
  score: 0,
  worlds: 1,
}
function load<T extends object>(key: string, base: T): T {
  if (typeof window === 'undefined') return { ...base }
  try {
    const saved = JSON.parse(localStorage.getItem('afterlight.' + key) || '{}')
    const result = { ...base }
    for (const k of Object.keys(base) as (keyof T)[]) {
      const v = saved?.[k]
      if (typeof v !== typeof base[k]) continue
      if (typeof v === 'number' && (!Number.isFinite(v) || v < 0)) continue
      if (typeof v === 'string' && !/^[a-zA-Z0-9#-]*$/.test(v)) continue
      result[k] = v
    }
    return result
  } catch {
    return { ...base }
  }
}
export const bindings = load('keys', { ...standard })
export const settings = load('settings', defaults),
  records = load('records', initial)
const bounds = {
  quality: [0, 3],
  motion: [0, 1],
  landing: [0, 1],
  fov: [48, 82],
  pace: [5, 19],
  master: [0, 100],
  music: [0, 100],
  ambient: [0, 100],
  effects: [0, 100],
}
for (const key of Object.keys(bounds) as (keyof typeof bounds)[]) {
  const [min, max] = bounds[key]
  settings[key] = clamp(settings[key], min, max)
}
settings.quality = Math.round(settings.quality)
if (!/^#[A-Fa-f0-9]{6}$/.test(settings.cloak)) settings.cloak = defaults.cloak
const codes = Object.values(bindings)
if (
  codes.some((k) => !/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight)$/.test(k)) ||
  new Set(codes).size !== codes.length
)
  Object.assign(bindings, standard)
export function save() {
  try {
    for (const [key, obj] of Object.entries({ settings, records, keys: bindings }))
      localStorage.setItem('afterlight.' + key, JSON.stringify(obj))
  } catch {
    /* Private sessions can still play. */
  }
}
export class Progress {
  distance = 0
  lights = 0
  bank(r: Run) {
    records.total += r.d - this.distance
    this.distance = r.d
    records.lights += r.lights - this.lights
    this.lights = r.lights
    if (r instanceof Board) {
      if (!r.zen) {
        records.surf = Math.max(records.surf, r.d)
        records.surfScore = Math.max(records.surfScore, r.score)
      }
      return
    }
    records.worlds = Math.max(records.worlds, Math.min(names.length, 1 + Math.floor(r.d / region)))
    if (r instanceof Daily) {
      if (r.complete) {
        records.daily = Math.max(r.result, r.day === records.date ? records.daily : 0)
        records.date = r.day
      }
      return
    }
    if (!r.zen) {
      records.best = Math.max(records.best, r.d)
      records.flow = Math.max(records.flow, r.flow)
      records.score = Math.max(records.score, r.score)
    }
  }
}
