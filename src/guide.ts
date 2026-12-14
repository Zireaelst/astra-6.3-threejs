import { label, type standard } from './input'
import { names, region, type Run } from './run'

export function hintFor(r: Run, keys: typeof standard, controller: boolean) {
  const place = r.d % region < 42 ? names[Math.floor(r.d / region) % names.length] : ''
  if (r.zen) return place
  const jump = controller ? 'A' : label(keys.jump)
  if (r.wall) return jump + '  ·  Kick off'
  if (r.stun) return 'Recovering'
  if (r.d < 360) {
    const lead = Math.min(27, Math.max(19, r.speed * 1.35))
    for (const items of r.chunks.values())
      for (const item of items) {
        const ahead = item.d - r.d
        if (item.done || ahead < 0 || ahead > lead || item.kind === 'light') continue
        if (item.kind === 'arch') return (controller ? 'B' : label(keys.slide)) + '  ·  Slide'
        if (item.kind === 'pillar') return 'Steer around the cross'
        return (
          jump + '  ·  Jump     /     ' + (controller ? 'RT' : label(keys.sprint)) + '  ·  Vault'
        )
      }
    if (!r.challenge && r.d > 116 && r.d < 145) return 'Jump toward the gold rail  →'
    if (!r.challenge && r.d > 64 && r.d < 80) return 'Hold ' + jump + ' in the air to glide'
  }
  return place
}
