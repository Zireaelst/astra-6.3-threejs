// Sample a fixed distance apart. The live head stays attached to the traveler
// while the older points keep their position in the landscape.
export class Trail {
  readonly points: { d: number; x: number; value: number }[]
  count = 0
  constructor(
    capacity: number,
    private spacing: number,
  ) {
    this.points = Array.from({ length: capacity }, () => ({ d: 0, x: 0, value: 0 }))
  }
  update(d: number, x: number, value: number) {
    const head = this.points[0]
    if (!this.count || d < head.d || d - head.d > 5) {
      head.d = d
      head.x = x
      head.value = value
      this.count = 1
      return
    }
    if (d === head.d) return
    if (this.count === 1) {
      Object.assign(this.points[1], head)
      this.count = 2
    }
    while (this.points[1].d + this.spacing <= d) {
      const next = this.points[1].d + this.spacing
      const t = (next - head.d) / (d - head.d)
      const sample = this.points.pop()!
      this.points.splice(1, 0, sample)
      sample.d = next
      sample.x = head.x + (x - head.x) * t
      sample.value = head.value + (value - head.value) * t
      this.count = Math.min(this.points.length, this.count + 1)
    }
    head.d = d
    head.x = x
    head.value = value
  }
}
