// Only Medium adapts. Use a sustained frame deficit so a single expensive
// chunk or window resize cannot lower the quality for the rest of a run.
export class Resolution {
  scale = 1
  private seconds = 0
  private slow = 0
  private frames = 0

  reset() {
    this.scale = 1
    this.clear()
  }
  private clear() {
    this.frames = this.slow = this.seconds = 0
  }
  sample(dt: number) {
    if (dt <= 0 || dt > 0.1 || this.scale <= 0.7) return false
    this.seconds += dt
    this.frames++
    if (dt > 0.021) this.slow++
    if (this.seconds < 1.6) return false
    const reduce = this.slow > this.frames * 0.14 && this.frames / this.seconds < 55
    this.clear()
    if (reduce) this.scale = this.scale === 1 ? 0.76 : 0.7
    return reduce
  }
}
