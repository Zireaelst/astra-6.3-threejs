import type { Controls } from './run'
export const standard = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'Space',
  sprint: 'ShiftLeft',
  slide: 'KeyC',
  hide: 'KeyH',
}
export type Action = keyof typeof standard
export const label = (k: string) =>
  k.replace(/^Key/, '').replace('ShiftLeft', 'Left Shift').replace('ShiftRight', 'Right Shift')
export const keys = new Set<string>()
export function assign(bindings: typeof standard, action: Action, key: string) {
  if (!/^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight)$/.test(key)) return false
  for (const k of Object.keys(standard) as Action[])
    if (bindings[k] === key) bindings[k] = bindings[action]
  bindings[action] = key
  return true
}
export class Input {
  private jump = false
  private start = false
  poll(
    o: typeof standard,
    pad?: { axes: readonly number[]; buttons: readonly { pressed: boolean }[] },
  ): Controls & { pressed: boolean; pause: boolean } {
    const btn = (i: number) => !!pad?.buttons[i]?.pressed
    const x = pad?.axes[0] || 0
    const right = keys.has(o.right) || keys.has('ArrowRight') || btn(15)
    const left = keys.has(o.left) || keys.has('ArrowLeft') || btn(14)
    const jump = btn(0),
      start = btn(9)
    const pressed = jump && !this.jump,
      pause = start && !this.start
    this.jump = jump
    this.start = start
    return {
      axis: right || left ? +right - +left : Math.abs(x) > 0.18 ? x : 0,
      sprint:
        keys.has(o.sprint) ||
        (o.sprint === 'ShiftLeft' &&
          keys.has('ShiftRight') &&
          !Object.values(o).includes('ShiftRight')) ||
        btn(7),
      slide: keys.has(o.slide) || keys.has('ControlLeft') || keys.has('ControlRight') || btn(1),
      hold: keys.has(o.jump) || jump,
      pressed,
      pause,
    }
  }
}
