import { Daily, dayKey, finishLine } from './daily'
import { Board, deserts } from './dunes/board'
import { label, type Action } from './input'
import { bindings } from './save'
import { Run, names, region } from './run'
import { settings as o, records as a } from './save'
export const main = document.querySelector('main')!
const emblem = `<svg class="seal" viewBox="-95 -56 190 112" fill="none" stroke="currentColor">
<circle r="29" stroke-width=".7"/><circle r="22" stroke-dasharray="1 3"/>
${Array.from({ length: 32 }, (_, i) => `<path transform="rotate(${i * 11.25})" d="M0 -32V-${i % 8 === 0 ? 54 : i % 4 === 0 ? 44 : i % 2 === 0 ? 38 : 34}"/>`).join('')}
<path fill="currentColor" stroke="none" d="M0 -34Q2 -2 20 0Q2 2 0 34Q-2 2 -20 0Q-2 -2 0 -34"/>
<path d="M-60 0h-32M60 0h32M0 -11L6 0 0 11 -6 0Z"/><circle cx="64" r="2" fill="currentColor"/><circle cx="-64" r="2" fill="currentColor"/></svg>`
const icons: Record<string, string> = {
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8M19 5q7 7 0 14',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
}
const icon = (id: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`
const button = (id: string, label: string) =>
  `<button aria-label="${label}" data-id="${id}">${label}</button>`
const row = (label: string, value: string) => `<label>${label}<span>${value}</span></label>`
export const num = (v: number) => Math.floor(v).toLocaleString('en-US')
const stats = (r: Run) =>
  row('Distance', num(r.d) + ' m') +
  (r instanceof Daily
    ? row('Time', r.elapsed.toFixed(2) + ' s') +
      (r.complete ? row('Daily total', num(r.result)) + row('Best today', num(a.daily)) : '')
    : '') +
  (r instanceof Board
    ? row('Half turns landed', num(r.tricks))
    : row('Light fragments', num(r.lights))) +
  (r.zen ? '' : row('Score', num(r.score)) + row('Stumbles', num(r.hits)))
const range = (key: keyof typeof o, label: string, min = 0, max = 100, step = 1) =>
  row(
    label,
    `<input aria-label="${label}" data-key="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${o[key]}"><output>${o[key]}</output>`,
  )
const toggle = (key: 'mute' | 'hud', label: string) =>
  row(label, `<input type="checkbox" data-key="${key}" ${o[key] ? 'checked' : ''}>`)
export type Screen =
  | 'daily'
  | 'photo'
  | 'dunes'
  | 'title'
  | 'settings'
  | 'controls'
  | 'records'
  | 'play'
  | 'pause'
  | 'results'
export function render(screen: Screen, r: Run) {
  main.className = screen
  const panel = (name: string, body: string, back = true) =>
    `<section><small>A F T E R L I G H T</small><h2>${name}</h2>${body}${back ? button('back', 'Back') : ''}</section>`
  const pages = {
    daily: panel(
      'Daily Run',
      row('UTC route', dayKey()) +
        row('Best today', a.date === dayKey() ? num(a.daily) : '—') +
        '<p>Race 1,152 meters through the Valley and Forest. The same route lasts until midnight UTC. Build flow and collect light for 20 bonus points each. Every second under 100 earns another 18 points.</p>' +
        button('race', 'Start race'),
    ),
    photo: `<footer><span>A / D · Orbit　 W / S · Height　 ↑ / ↓ · Lens　 H · Hide　 Esc · Back</span>${button('download', 'Save PNG')}</footer>`,
    title: `<div class="brand">${emblem}<h1>AFTERLIGHT</h1><div class="rule">✦</div><nav>${button('journey', 'Begin Journey') + button('zen', 'Zen Mode') + button('dunes', 'Dunes') + button('daily', 'Daily Run') + button('records', 'Records') + button('settings', 'Settings') + button('controls', 'Controls')}</nav></div>
 <footer><span><kbd>↑</kbd> <kbd>↓</kbd> Navigate　 <kbd>Enter</kbd> Select</span><aside><button aria-label="Toggle sound" data-id="mute">${icon(o.mute ? 'mute' : 'sound')}</button><button aria-label="Fullscreen" data-id="full">${icon('full')}</button></aside></footer>`,
    dunes: panel(
      'DUNES',
      `<p>Ride through six deserts, from Golden Dunes to the Eternal Storm. Carve to charge your boost and launch from the crests.</p>` +
        row('Carve', '← / →') +
        row('Jump', label(bindings.jump)) +
        row('Drift or spin in air', label(bindings.slide)) +
        row('Boost', label(bindings.sprint)) +
        '<p>Release spin at each half turn to land cleanly. Zen Surf uses your Zen speed setting.</p>' +
        button('surf', 'Sand surf') +
        button('surfZen', 'Zen surf'),
    ),
    play: '<div class="hud"></div><div class="hint"></div>',
    pause: panel(
      'Paused',
      stats(r) +
        button('resume', 'Resume') +
        button('photo', 'Photo Mode') +
        button('settings', 'Settings') +
        button('controls', 'Controls') +
        button('restart', 'Restart') +
        button('finish', 'End run'),
      false,
    ),
    results: panel(
      r instanceof Daily
        ? r.complete
          ? 'Finish line'
          : 'Race ended'
        : r instanceof Board
          ? 'Descent complete'
          : r.zen
            ? 'Zen passage'
            : 'Journey complete',
      stats(r) + button('restart', 'Run again') + button('title', 'Main menu'),
      false,
    ),
    controls: panel(
      'Controls',
      Object.entries({
        left: 'Move left',
        right: 'Move right',
        jump: r instanceof Board ? 'Board jump' : 'Jump / hold to glide',
        sprint: r instanceof Board ? 'Boost' : 'Sprint & vault',
        slide: r instanceof Board ? 'Drift / spin' : 'Slide / dive',
        hide: 'Toggle HUD',
      })
        .map(
          ([k, v]) =>
            `<div class="binding">${v}${button('key-' + k, label(bindings[k as Action]))}</div>`,
        )
        .join('') +
        `<p id="guide">Select a key to rebind it. Arrows and Ctrl always work. Press Esc to pause. ${r instanceof Board ? 'Land in half turns to keep a combo.' : 'Double jump for height. Jump toward a gold rail and keep steering to wall-run.'}</p><p>Gamepad · Left stick to steer, A to jump, ${r instanceof Board ? 'B to drift, RT to boost' : 'B to slide, RT to sprint'} and Start to pause.</p>` +
        button('resetKeys', 'Restore defaults'),
    ),
    records: panel(
      'Records',
      row('Longest journey', num(a.best) + ' m') +
        row('High score', num(a.score)) +
        row('Longest surf', num(a.surf) + ' m') +
        row('Surf score', num(a.surfScore)) +
        row('Peak flow', Math.round(a.flow * 100) + '%') +
        row('Lifetime travel', num(a.total) + ' m') +
        row('Light fragments', num(a.lights)) +
        '<p>' +
        names.slice(0, a.worlds).join(' · ') +
        '</p>' +
        row(
          'Cloak',
          `<select data-key="cloak">${['Ember', 'Glacier', 'Amethyst', 'Sunrise']
            .map((label, j) => {
              const color = ['#ff392b', '#36dcfb', '#ae65ff', '#ffbe25'][j],
                cost = [0, 25, 75, 150][j]
              return `<option value="${color}" ${o.cloak === color ? 'selected' : ''} ${a.lights < cost ? 'disabled' : ''}>${label} ${a.lights < cost ? '· ' + cost + ' light' : ''}</option>`
            })
            .join('')}</select>`,
        ),
    ),
    settings: panel(
      'Settings',
      row(
        'Quality',
        `<select data-key="quality">${['Low', 'Medium', 'High', 'Ultra'].map((q, i) => `<option value="${i}" ${i === o.quality ? 'selected' : ''}>${q}</option>`).join('')}</select>`,
      ) +
        range('fov', 'Field of view', 48, 82) +
        range('motion', 'Camera effects', 0, 1, 0.1) +
        range('landing', 'Landing impact', 0, 1, 0.1) +
        range('pace', 'Zen speed', 5, 19) +
        toggle('hud', 'Show HUD') +
        range('master', 'Master') +
        range('music', 'Music') +
        range('ambient', 'Ambience') +
        range('effects', 'Effects') +
        toggle('mute', 'Mute audio'),
    ),
  }
  main.innerHTML = pages[screen]
  if (screen === 'title') main.querySelector('nav button')?.classList.add('active')
}
export function hud(r: Run) {
  main.hidden = !o.hud
  if (main.hidden) return
  const h = main.firstElementChild!,
    hint = main.lastElementChild!
  if (r instanceof Board) {
    hint.textContent =
      r.flash > 0 && !r.zen
        ? r.feedback
        : r.d % region < 65
          ? deserts[Math.floor(r.d / region) % deserts.length]
          : ''
    h.innerHTML = r.zen
      ? ''
      : `<div>${num(r.d)} <small>m</small></div><div><small>BOOST</small> ${Math.round(r.fuel * 100)}%<i style="--flow:${100 * r.fuel}%"></i></div><div>${r.y > 0 ? Math.round((Math.abs(r.spin) * 180) / Math.PI) + '°' : num(r.speed * 3.6) + ' <small>km/h</small>'}</div>`
    return
  }
  const message = r.zen
    ? r.d % region < 42
      ? names[Math.floor(r.d / region) % names.length]
      : ''
    : r.wall
      ? label(bindings.jump) + '  ·  Kick off'
      : r.d > 137 && r.d < 150 && !r.zen
        ? 'Jump toward the gold rail  →'
        : r.stun
          ? 'Recovering'
          : r.d % region < 42
            ? names[Math.floor(r.d / region) % names.length]
            : r.d < 95 && !r.zen
              ? label(bindings.jump) +
                '  ·  Jump     /     ' +
                label(bindings.sprint) +
                '  ·  Vault'
              : r.d < 152 && !r.zen
                ? label(bindings.slide) +
                  '  ·  Slide     /     Hold ' +
                  label(bindings.jump) +
                  '  ·  Glide'
                : ''
  if (hint.textContent !== message) hint.textContent = message
  h.innerHTML = r.zen
    ? ''
    : `<div>${num(r instanceof Daily ? finishLine - r.d : r.d)} <small>${r instanceof Daily ? 'm left' : 'm'}</small></div><div><small>FLOW</small> ×${(1 + 4 * r.flow).toFixed(1)}<i style="--flow:${r.flow * 100}%"></i></div><div>✧ ${r.lights}</div>`
}
