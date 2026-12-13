import { Run, clamp, damp, region, type Controls } from '../run'

export const deserts = [
  'Golden Dunes',
  'Canyon of Giants',
  'Buried Kingdom',
  'Moonlit Desert',
  'The Glass Sea',
  'The Eternal Storm',
]
export const drop = 0.145
// Keep the constant descent separate from the local height to preserve precision.
export function sand(x: number, d: number) {
  const wave = Math.sin(0.105 * d + 0.07 * x)
  const bank = Math.max(0, Math.abs(x) - 8)
  return (
    1.32 * wave +
    1.53 * Math.sin(0.057 * d - 0.064 * x) +
    0.63 * Math.sin(0.29 * x + 0.068 * d) +
    bank * (0.136 + 0.095 * Math.sin(0.095 * d + x * 0.17)) +
    1.38 * Math.max(0, Math.sin(d * 0.083 - 0.16 * x)) ** 8
  )
}
export const slope = (x: number, d: number) => sand(x, d + 0.5) - sand(x, d - 0.5) - drop

export class Board extends Run {
  speed = 15
  spin = 0
  switched = false
  private correction = 0
  get heading() {
    return (this.switched ? Math.PI : 0) + this.spin + this.correction
  }
  depleted = false
  roll = 0
  drift = 0
  fuel = 0.35
  airTime = 0
  tricks = 0
  combo = 0
  feedback = ''
  flash = 0
  grace = 0
  override stream() {
    this.chunks.clear()
  }
  override step(t: number, c: Controls, pace = 10) {
    this.correction = damp(this.correction, 0, 15, t)
    const sector = Math.floor(this.d / region) % deserts.length
    const glide = sector === 4 && !this.zen
    const gust = sector === 5 && !this.zen ? 2.2 * Math.sin(this.d * 0.089) : 0
    const pitch = slope(this.x, this.d),
      grounded = this.y <= 0
    const lateral = sand(this.x + 0.5, this.d) - sand(this.x - 0.5, this.d)
    const grade = pitch * this.speed + lateral * this.vx
    this.land = Math.max(0, this.land - t)
    this.flash = Math.max(0, this.flash - t)
    this.stun = Math.max(0, this.stun - t)
    this.grace = grounded ? 0.09 : Math.max(0, this.grace - t)
    if (this.fuel < 0.01) this.depleted = true
    if (this.fuel > 0.2 || !c.sprint) this.depleted = false
    const boost = c.sprint && !this.depleted && this.fuel > 0.01 && !this.stun
    const carving =
      grounded && Math.abs(c.axis) > 0.1 && (Math.abs(this.x) < 9.99 || c.axis * this.x < 0)
    this.drift = damp(this.drift, +(carving && c.slide), 8, t)
    const brake = this.drift * 2 + (this.stun ? 15 : 0)
    this.speed = clamp(
      this.speed +
        t *
          ((grounded ? -pitch * 18 + 3.5 : 0) +
            (boost ? 14 : 0) -
            (glide ? 0.01 : 0.014) * this.speed ** 2 -
            brake),
      10,
      33,
    )
    if (this.zen) this.speed = damp(this.speed, pace + 7, 0.75, t)
    this.vx = damp(
      this.vx,
      c.axis * (grounded ? this.speed * 0.49 : 4) - lateral * 3 + gust,
      grounded ? (glide ? 2.1 : 3.6) + this.drift * 3 : 0.8,
      t,
    )
    this.roll = damp(this.roll, -this.vx * 0.033, 8, t)
    this.fuel = clamp(this.fuel + t * (boost ? -0.45 : carving ? 0.12 + 0.19 * this.drift : 0.03))
    if (this.buffer > 0 && this.grace > 0 && !this.stun) {
      this.vy = grade + 9.2
      this.grace = 0
      this.buffer = 0
      this.cue('jump')
    } else if (grounded) this.vy = grade
    this.buffer -= t
    const old = sand(this.x, this.d)
    const dx = t * this.vx,
      dd = t * this.speed
    this.x = clamp(this.x + dx, -10, 10)
    this.d += dd
    if (Math.abs(this.x) >= 10) this.vx = 0
    this.vy -= t * 21
    const next = sand(this.x, this.d) - dd * drop
    this.y = Math.max(0, this.y + old + this.vy * t - next)
    if (this.y < 0.00001) this.y = 0
    if (this.y > 0) {
      this.airTime += t
      if (c.slide) this.spin += t * (c.axis < 0 ? -1 : 1) * 8.2
    } else {
      if (this.airTime > 0.16) {
        const turns = Math.abs(this.spin) / Math.PI,
          n = Math.round(turns)
        const clean = Math.abs(n - turns) < 0.31
        this.land = 0.23
        this.flash = 1.15
        if (clean) {
          this.combo++
          this.tricks += n
          this.score += (1 + n) * 100 * Math.min(5, this.combo)
          this.fuel = clamp(this.fuel + 0.16 + 0.1 * n)
          this.feedback = n ? String(n * 180) + '°  ·  Clean landing' : 'Smooth landing'
          this.flow += 0.12 + n * 0.06
          this.cue('pass')
        } else {
          this.feedback = 'Off balance'
          this.hits++
          this.combo = 0
          this.flow *= 0.45
          this.stun = 0.43
          this.cue('hit')
        }
      }
      // Preserve world yaw on contact. Settle the residual angle over the next few frames.
      const halfTurns = Math.round(this.spin / Math.PI)
      if (halfTurns % 2) this.switched = !this.switched
      this.correction += this.spin - halfTurns * Math.PI
      this.spin = 0
      this.airTime = 0
    }
    this.flow = clamp(this.flow + t * (carving ? 0.07 : -0.015))
    this.score += dd * (1 + 4 * this.flow)
  }
}
