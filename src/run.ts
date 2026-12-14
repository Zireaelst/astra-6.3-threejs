export const span = 48,
  region = span * 12
export const wallSide = (index: number) =>
  index >= 3 && index % 5 === 3 ? (index % 2 ? 1 : -1) : 0
export const names = [
  'The Forgotten Valley',
  'The Luminous Forest',
  'The Crimson Expanse',
  'The Frostbound Peaks',
  'The Celestial Ruins',
  'The Endless Ocean',
]
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const damp = (x: number, y: number, k: number, dt: number) =>
  x + (y - x) * (1 - Math.exp(-k * dt))
export const height = (d: number) => 1.3 * Math.sin(d * 0.036) + 0.46 * Math.sin(d * 0.089)
export const bend = (d: number) => 4 * Math.sin(d * 0.031) - 2 * Math.sin(d * 0.053)
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export type Item = {
  d: number
  x: number
  kind: 'light' | 'arch' | 'barrier' | 'pillar'
  done: boolean
}
export function route(i: number, seed: number, zen: boolean, daily = false) {
  const rng = random(Math.imul(i, 732139) ^ seed),
    items: Item[] = []
  const add = (d: number, x: number, kind: Item['kind']) =>
    items.push({ d: d + i * span, x, kind, done: false })
  const lane = () => 2.45 * (Math.floor(rng() * 3) - 1)
  const x = i === 0 ? 0 : lane()
  if (!zen && i > 0) {
    add(
      12,
      lane(),
      i === 1 ? 'barrier' : rng() < 0.33 ? 'pillar' : rng() < 0.5 ? 'arch' : 'barrier',
    )
    if (daily || (i > 7 && rng() < Math.min(0.85, i / 35))) add(36, lane(), 'pillar')
  }
  for (let j = 0; j < 5; j++) add(17 + j * 3, x, 'light')
  return items
}
export type Controls = { axis: number; sprint: boolean; slide: boolean; hold: boolean }
export class Run {
  d = 0
  x = 0
  y = 0
  vx = 0
  vy = 0
  speed = 16
  flow = 0
  score = 0
  lights = 0
  hits = 0
  buffer = 0
  jumps = 0
  slide = false
  glide = false
  stun = 0
  land = 0
  stride = 0
  pickup = 0
  vault = 0
  slideGrace = 0
  wall = 0
  private kick = 0
  private wallLock = false
  private wallGrace = 0
  private wallTime = 0
  private lastWall = 0
  chunks = new Map<number, Item[]>()
  constructor(
    public seed = 432,
    public zen = false,
    public cue = (event: string) => {},
  ) {
    if (zen) this.speed = 10
    this.stream()
  }
  get challenge() {
    return false
  }
  stream() {
    const n = Math.floor(this.d / span)
    for (const i of this.chunks.keys()) if (i < n - 1 || i > n + 6) this.chunks.delete(i)
    for (let i = Math.max(0, n - 1); i <= n + 6; i++)
      if (!this.chunks.has(i)) this.chunks.set(i, route(i, this.seed, this.zen, this.challenge))
  }
  jump() {
    this.buffer = 0.15
  }
  step(t: number, c: Controls, pace = 10) {
    this.stun = Math.max(0, this.stun - t)
    this.pickup = Math.max(0, this.pickup - t)
    this.vault = Math.max(0, this.vault - t)
    this.slideGrace = c.slide ? 0.11 : Math.max(0, this.slideGrace - t)
    this.land = Math.max(0, this.land - t)
    const target = this.zen
      ? pace
      : (this.challenge ? 18 : 16) + this.flow * 4 + (c.sprint ? 5 : 0) + Math.min(2, this.d / 700)
    this.speed = damp(this.speed, this.stun ? 10 : target, this.stun ? 8 : 4.8, t)
    // Ease steering back in after pushing off, even if the rail key is still down.
    this.kick = Math.max(0, this.kick - t)
    const steering = 1 - this.kick / 0.22
    this.vx = damp(this.vx, c.axis * (this.zen ? 9 : 11.8), this.y ? 10 * steering ** 2 : 19, t)
    this.x = clamp(this.x + t * this.vx, -3.75, 3.75)
    if (Math.abs(this.x) >= 3.75) this.vx = 0
    this.slide = this.slideGrace > 0 && !this.y
    const side = wallSide(Math.floor(this.d / span))
    const touching =
      side &&
      this.d % span > 4 &&
      this.d % span < 44 &&
      this.x * side > 3.36 &&
      c.axis * side > 0.25 &&
      !c.slide &&
      !this.stun
    if (this.wall && (!touching || this.wallTime > 1.65)) {
      this.wall = 0
      this.wallGrace = 0.11
    }
    if (touching && !this.wallLock && this.y > 0.68 && this.y < 2.35) {
      this.lastWall = this.wall = side
      this.wallTime = 0
      this.wallLock = true
      this.flow += 0.06
      this.cue('pass')
    }
    this.wallGrace = Math.max(0, this.wallGrace - t)
    const cadence = Math.min(16.4, 5.3 + this.speed * 0.47)
    if (this.wall) {
      this.wallTime += t
      this.stride += cadence * t
      this.flow += t * 0.076
      this.vy = clamp((1.5 - this.y) * 8, -2, 5) + 24 * t
    }
    if (this.buffer > 0 && (this.wall || this.wallGrace > 0) && !this.stun) {
      this.kick = 0.22
      this.vx = -this.lastWall * 13
      this.wall = this.wallGrace = 0
      this.vy = 8.4
      this.jumps = 1
      this.buffer = 0
      this.cue('jump')
    } else if (this.buffer > 0 && this.jumps < 2 && !this.stun) {
      this.vy = this.jumps ? 8 : 10
      this.jumps++
      this.buffer = 0
      this.slide = false
      this.slideGrace = 0
      this.cue('jump')
    }
    this.buffer -= t
    this.glide = !this.wall && c.hold && this.vy < 0 && this.y > 0 && !c.slide
    this.vy -= t * (c.slide ? 60 : 24)
    if (this.glide) this.vy = Math.max(this.vy, -2.3)
    this.y += this.vy * t
    if (this.y <= 0) {
      if (this.jumps) {
        this.land = 0.22
        this.flow += 0.018
        this.cue('land')
      }
      this.kick = 0
      this.wallLock = false
      this.wall = this.wallGrace = 0
      this.vy = this.y = this.jumps = 0
      if (!this.slide) {
        const s = this.stride
        this.stride += cadence * t
        if (Math.floor(s / Math.PI) !== Math.floor(this.stride / Math.PI)) this.cue('step')
      }
    }
    const delta = this.speed * t
    this.d += delta
    this.stream()
    this.flow += t * (this.stun ? 0 : 0.009)
    for (const items of this.chunks.values())
      for (const o of items) {
        if (o.done || o.d - this.d > 0.65 || this.d - o.d > 1) continue
        const dx = Math.abs(this.x - o.x)
        if (o.kind === 'light') {
          if (dx < 1.15 && this.y < 1.9 && this.d - o.d < 0.9) {
            o.done = true
            this.lights++
            this.pickup = 0.36
            this.flow += 0.046
            this.cue('light')
          }
          continue
        }
        // Resolve hazards close to the contact plane so late inputs still count.
        if (o.d - this.d > 0.21) continue
        o.done = true
        const wide = o.kind === 'pillar' ? 1.12 : 2.05
        if (dx >= wide + 0.55) continue
        if (
          !this.wall &&
          dx < wide &&
          (o.kind === 'pillar' ||
            (o.kind === 'arch'
              ? !(this.slide || (this.y < 0.19 && this.slideGrace > 0 && this.vy <= 0))
              : this.y < 0.86 && this.vy <= 0))
        ) {
          if (o.kind === 'barrier' && c.sprint && !this.y && !this.stun) {
            this.vy = 7
            this.jumps = 1
            this.y = 0.45
            this.vault = 0.38
            this.flow += 0.06
            this.cue('jump')
          } else {
            this.flow *= 0.3
            this.stun = 0.39
            this.hits++
            this.cue('hit')
          }
        } else {
          this.flow += 0.09
          this.cue('pass')
        }
      }
    this.flow = clamp(this.flow)
    this.score += delta * (1 + this.flow * 4)
  }
}
