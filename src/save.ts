import { Daily } from './daily'
import { names } from './run'
import { Board } from './dunes/board'
import { standard } from './input'
import { mix } from './sound'
import { Run, region } from './run'
export const defaults = {
  ...mix,
  quality: 1,
  cloak: '#ff392b',
  motion: 1,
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
    return { ...base, ...JSON.parse(localStorage.getItem('afterlight.' + key) || '{}') }
  } catch {
    return { ...base }
  }
}
export const bindings = load('keys', { ...standard })
export const settings = load('settings', defaults),
  records = load('records', initial)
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
