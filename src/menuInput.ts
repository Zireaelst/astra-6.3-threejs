import { main, type Screen } from './ui'

// D-pad edges move focus once. Analog steering never changes a menu selection.
export class MenuInput {
  private last = new Set<number>()
  poll(pad: Gamepad | null | undefined, screen: Screen, onBack: () => void) {
    const held = new Set<number>()
    for (const i of [0, 1, 12, 13, 14, 15]) if (pad?.buttons[i]?.pressed) held.add(i)
    const previous = this.last
    this.last = held
    if (screen === 'play' || !held.size) return false
    const edge = (i: number) => held.has(i) && !previous.has(i)
    if (edge(1)) {
      onBack()
      return true
    }
    const items = Array.from(
      main.querySelectorAll<HTMLElement>(screen === 'title' ? 'nav button' : 'button,input,select'),
    )
    if (!items.length) return false
    const active = screen === 'title' ? main.querySelector('.active') : document.activeElement
    let index = items.findIndex((e) => e === active)
    if (edge(12) || edge(13)) {
      index = index < 0 ? 0 : (index + items.length + (edge(13) ? 1 : -1)) % items.length
      items.forEach((el, j) => el.classList.toggle('active', j === index))
      items[index].focus()
    }
    const el = items[Math.max(index, 0)]
    if (edge(0)) {
      if (
        el instanceof HTMLButtonElement ||
        (el instanceof HTMLInputElement && el.type === 'checkbox')
      )
        el.click()
      return true
    }
    const dir = +edge(15) - +edge(14)
    if (dir !== 0) {
      if (el instanceof HTMLInputElement && el.type === 'range') {
        if (dir > 0) el.stepUp()
        else el.stepDown()
      } else if (el instanceof HTMLSelectElement) {
        let j = el.selectedIndex + dir
        while (el.options[j]?.disabled) j += dir
        if (el.options[j]) el.selectedIndex = j
      } else return false
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
    return false
  }
}
