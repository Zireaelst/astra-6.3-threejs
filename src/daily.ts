import { Run, region, type Controls } from './run'
export const dayKey = (date = new Date()) => date.toISOString().slice(0, 10)
export const finishLine = 2 * region
export class Daily extends Run {
  elapsed = 0
  speed = 18
  constructor(
    public day = dayKey(),
    cue?: (event: string) => void,
  ) {
    super(Number(day.replaceAll('-', '')), false, cue)
  }
  get complete() {
    return this.d >= finishLine
  }
  get result() {
    return Math.floor(this.score + this.lights * 20 + Math.max(0, 100 - this.elapsed) * 18)
  }
  override step(t: number, c: Controls) {
    if (this.complete) return
    this.elapsed += t
    super.step(t, c)
    this.d = Math.min(this.d, finishLine)
  }
  override get challenge() {
    return true
  }
}
