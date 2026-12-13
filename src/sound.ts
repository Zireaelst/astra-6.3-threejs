import { names } from './run'
import { melody } from './score'
import { Board, deserts } from './dunes/board'
import { Run, region } from './run'
export const mix = { master: 68, music: 62, effects: 66, ambient: 52, mute: false }
export class Sound {
  context?: AudioContext
  private master!: GainNode
  private music!: GainNode
  private effects!: GainNode
  private wind!: GainNode
  private filter!: BiquadFilterNode
  private targets = new WeakMap<AudioParam, number>()
  private next = 0
  private beat = 0
  private note = 0
  start() {
    if (this.context) {
      void this.context.resume()
      return
    }
    const a = (this.context = new AudioContext())
    const bus = (target: AudioNode) => {
      const g = a.createGain()
      g.gain.value = 0
      g.connect(target)
      return g
    }
    this.master = bus(a.destination)
    this.music = bus(this.master)
    this.effects = bus(this.master)
    this.wind = bus(this.master)
    const buffer = a.createBuffer(1, a.sampleRate * 5, a.sampleRate),
      data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = a.createBufferSource()
    source.buffer = buffer
    source.loop = true
    this.filter = a.createBiquadFilter()
    this.filter.Q.value = 0.4
    source.connect(this.filter).connect(this.wind)
    source.start()
    void a.resume()
  }
  private tone(
    freq: number,
    duration: number,
    vol: number,
    attack: number,
    bus: GainNode,
    end = freq,
  ) {
    const a = this.context!,
      now = a.currentTime,
      s = a.createOscillator(),
      g = a.createGain()
    s.frequency.value = freq
    s.frequency.exponentialRampToValueAtTime(end, now + duration)
    g.gain.setValueAtTime(0, now)
    g.gain.linearRampToValueAtTime(vol, now + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    s.connect(g).connect(bus)
    s.start()
    s.stop(now + duration)
  }
  cue = (event: string) => {
    if (this.context?.state !== 'running') return
    const pitch = [587, 740, 880, 1109, 1319, 1175, 880, 740]
    if (event === 'light' || event === 'pass')
      this.tone(pitch[this.note++ % 8], 1.23, 0.085, 0.019, this.effects)
    else if (event === 'jump') this.tone(190, 0.45, 0.067, 0.07, this.effects, 590)
    else
      this.tone(
        event === 'step' ? 95 : 144,
        event === 'hit' ? 0.43 : 0.12,
        event === 'step' ? 0.048 : 0.17,
        0.009,
        this.effects,
        36,
      )
  }
  update(r: Run, o: typeof mix, playing: boolean) {
    if (this.context?.state !== 'running') return
    const now = this.context.currentTime
    const set = (a: AudioParam, v: number) => {
      if (this.targets.get(a) === v) return
      this.targets.set(a, v)
      a.setTargetAtTime(v, now, 0.18)
    }
    set(this.master.gain, o.mute ? 0 : o.master / 100)
    set(this.music.gain, (o.music / 100) * (playing ? 1 : 0.42))
    set(this.effects.gain, o.effects / 100)
    set(this.wind.gain, (o.ambient / 100) * (0.19 + r.speed * 0.018))
    const surf = r instanceof Board
    const b = Math.floor(r.d / region) % (surf ? deserts.length : names.length)
    const f = Math.max(0, 1 - (region - (r.d % region)) / 130)
    const wind = surf ? [500, 360, 680, 280, 1110, 1340] : [490, 960, 300, 1240, 230, 610]
    set(
      this.filter.frequency,
      wind[b] * (1 - f) +
        wind[(b + 1) % wind.length] * f +
        r.speed * 11 +
        (surf ? r.drift * 1700 : 0),
    )
    if (this.next > now) return
    // Keep the musical clock independent of animation-frame jitter.
    this.next =
      Math.max(this.next, now - 0.08) +
      (surf && !r.zen ? 0.59 - r.flow * 0.1 : r.zen ? 0.84 : 0.73 - r.flow * 0.14)
    const j = this.beat++ % 32,
      base = 146.83 * 2 ** ([0, -5, -2, -7][Math.floor(j / 8)] / 12)
    if (j % 8 === 0)
      for (const k of [0.5, 1, 1.498, 2.003]) {
        this.tone(base * k, 10, 0.105, 1.4, this.music)
        this.tone(base * k * 1.003, 9, 0.041, 1.6, this.music)
      }
    if (surf && j % 2 === 0) {
      this.tone(base * 0.66, 1.7, 0.091, 0.045, this.music, base * 0.48)
      if (b === 5 && j % 4 === 0) this.tone(72, 2, 0.16, 0.13, this.music, 32)
      if (j % 4 === 2) this.tone(base * 3, 1.2, 0.039, 0.04, this.music)
    }
    const pitch = melody(this.beat - 1, b, surf, r.flow)
    if (pitch !== null) {
      const f = 293.66 * 2 ** ((pitch + (b === 1 ? 12 : 0)) / 12)
      this.tone(f, 3.6, 0.041 + 0.028 * r.flow, 0.13, this.music)
      if (!surf && b === 5) this.tone(f * 0.75, 4.8, 0.049, 0.47, this.music)
      if (b === 3) this.tone(f * 2.99, 4.2, 0.015, 0.32, this.music)
      if (b === 4) this.tone(f * 0.503, 5.6, 0.068, 0.65, this.music)
      if (b === 1) this.tone(f * 1.5, 2.6, 0.026, 0.29, this.music)
      if (b === 2 && j % 4 === 0) this.tone(base / 2, 1.6, 0.13, 0.06, this.music, base * 0.49)
      this.tone(f * 2.001, 1.8, 0.009, 0.07, this.music)
    }
  }
}
