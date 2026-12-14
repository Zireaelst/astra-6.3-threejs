import { MenuInput } from './menuInput'
import { Daily } from './daily'
import { Photo } from './photo'
import { Board } from './dunes/board'
import { Input, keys, standard, assign, type Action } from './input'
import { bindings } from './save'
import './style.css'
import { View } from './view'
import { Run } from './run'
import { Progress, save, settings as o } from './save'
import { Sound } from './sound'
import { main, render, hud, type Screen } from './ui'
function launch() {
  try {
    return new View()
  } catch {
    main.innerHTML =
      '<section><h2>AFTERLIGHT</h2><p>This game needs WebGL 2. Open it in a desktop browser with hardware acceleration enabled.</p><button>Try again</button></section>'
    main.querySelector('button')!.onclick = () => location.reload()
    return null
  }
}
const renderer = launch()
if (renderer) play(renderer)
function play(v: View) {
  const audio = new Sound(),
    input = new Input()
  // Controller buttons may launch a run without satisfying autoplay policy.
  const unlockAudio = () => {
    if (audio.context?.state === 'suspended') audio.start()
  }
  addEventListener('pointerdown', unlockAudio)
  addEventListener('keydown', unlockAudio)
  const menuInput = new MenuInput()
  let controller = false
  let photo: Photo | undefined
  let capture: Action | undefined
  let r = new Run(),
    progress = new Progress(),
    screen: Screen = 'title',
    inRun = false,
    snap = true,
    dirty = true
  let last = performance.now(),
    acc = 0,
    lastSave = 0,
    lastHud = 0
  function show(next: Screen) {
    capture = undefined
    keys.clear()
    screen = next
    main.hidden = false
    render(screen, r)
    dirty = true
    acc = 0
    save()
  }
  function start(zen: boolean, surf = false, daily = false) {
    const fixed = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('seed')) : 0
    const Mode = surf ? Board : Run
    r = daily
      ? new Daily(undefined, audio.cue)
      : new Mode(fixed || Math.floor(Math.random() * 0xffffff), zen, audio.cue)
    if (zen && !surf) r.speed = o.pace
    progress = new Progress()
    snap = true
    inRun = true
    show('play')
  }
  function action(id: string) {
    audio.start()
    if (id.startsWith('key-')) {
      capture = id.slice(4) as Action
      document.getElementById('guide')!.textContent =
        'Press a letter, number, Space or Shift. Esc cancels. Duplicate keys will swap.'
      return
    }
    switch (id) {
      case 'photo':
        if (o.quality === 1) v.resize(o.quality)
        photo = new Photo(v, r instanceof Board ? undefined : r.d)
        show('photo')
        break
      case 'download':
        photo?.download()
        break
      case 'resetKeys':
        Object.assign(bindings, standard)
        show('controls')
        break
      case 'dunes':
        show('dunes')
        break
      case 'surf':
      case 'surfZen':
        start(id === 'surfZen', true)
        break
      case 'daily':
        show('daily')
        break
      case 'race':
        start(false, false, true)
        break
      case 'journey':
      case 'zen':
      case 'restart':
        start(
          id === 'zen' || (id === 'restart' && r.zen),
          id === 'restart' && r instanceof Board,
          id === 'restart' && r instanceof Daily,
        )
        break
      case 'controls':
      case 'settings':
      case 'records':
        show(id)
        break
      case 'resume':
        show('play')
        break
      case 'finish':
        show('results')
        break
      case 'title':
        snap = true
        inRun = false
        r = new Run()
        show('title')
        break
      case 'back':
        show(inRun ? 'pause' : 'title')
        break
      case 'mute':
        o.mute = !o.mute
        show('title')
        break
      case 'full':
        void (
          document.fullscreenElement
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen()
        ).catch(() => {})
        break
    }
  }
  main.onclick = (e) => {
    const id = (e.target as Element).closest('button')?.dataset.id
    if (id) action(id)
  }
  main.oninput = (e) => {
    const el = e.target as HTMLInputElement,
      key = el.dataset.key as keyof typeof o
    if (!key) return
    Object.assign(o, {
      [key]: el.type === 'checkbox' ? el.checked : key === 'cloak' ? el.value : Number(el.value),
    })
    if (el.nextElementSibling) el.nextElementSibling.textContent = el.value
    dirty = true
    if (key === 'quality') v.resize(o.quality)
    save()
  }
  function select(i: number) {
    const buttons = Array.from(main.querySelectorAll('nav button'))
    buttons.forEach((b, j) =>
      b.classList.toggle('active', j === (i + buttons.length) % buttons.length),
    )
  }
  const highlight = (e: Event) => {
    const b = (e.target as Element).closest('nav button')
    if (b) select(Array.from(main.querySelectorAll('nav button')).indexOf(b))
  }
  main.addEventListener('focusin', highlight)
  main.onpointermove = highlight
  onkeydown = (e) => {
    if (e.metaKey || e.altKey) return
    controller = false
    const k = e.code
    if (capture) {
      e.preventDefault()
      if (k === 'Escape' || assign(bindings, capture, k)) show('controls')
      return
    }
    if (
      screen === 'title' &&
      ['ArrowUp', 'ArrowDown', 'Enter', 'Space'].includes(k) &&
      (!(e.target instanceof HTMLButtonElement) || !!e.target.closest('nav'))
    ) {
      e.preventDefault()
      const buttons = Array.from(main.querySelectorAll<HTMLButtonElement>('nav button')),
        i = buttons.findIndex((b) => b.classList.contains('active'))
      if (k === 'Enter' || k === 'Space') {
        if (!e.repeat) buttons[i].click()
      } else {
        const index = (i + buttons.length + (k === 'ArrowUp' ? -1 : 1)) % buttons.length
        select(index)
        buttons[index].focus()
      }
      return
    }
    if (
      (k === 'ArrowUp' || k === 'ArrowDown') &&
      main.querySelector('section') &&
      !(e.target instanceof HTMLSelectElement) &&
      !(e.target instanceof HTMLInputElement)
    ) {
      const items = Array.from(
        main.querySelectorAll<HTMLElement>('section button,section input,section select'),
      )
      if (items.length) {
        e.preventDefault()
        const i = items.indexOf(document.activeElement as HTMLElement)
        const index =
          i < 0
            ? k === 'ArrowUp'
              ? items.length - 1
              : 0
            : (i + items.length + (k === 'ArrowUp' ? -1 : 1)) % items.length
        items[index].focus()
        return
      }
    }
    if (k === 'Escape' && !e.repeat) {
      if (screen === 'play') show('pause')
      else if (screen === 'pause') show('play')
      else if (screen === 'results') action('title')
      else if (screen !== 'title') action('back')
      return
    }
    if (screen === 'photo') {
      e.preventDefault()
      if (!e.repeat && k === 'KeyH') main.hidden = !main.hidden
      if (!e.repeat && k === 'Space') photo?.download()
      keys.add(k)
      return
    }
    if (screen !== 'play') return
    if (k === 'Space' || k.startsWith('Arrow')) e.preventDefault()
    keys.add(k)
    if (!e.repeat && k === bindings.jump) r.jump()
    // A quick tap can fall entirely between two rendered frames.
    if (!e.repeat && (k === bindings.slide || k === 'ControlLeft' || k === 'ControlRight'))
      r.slideGrace = 0.12
    if (!e.repeat && k === bindings.hide) {
      o.hud = !o.hud
      save()
    }
  }
  onkeyup = (e) => keys.delete(e.code)
  onblur = () => {
    if (screen === 'play') show('pause')
  }
  onpagehide = save
  onresize = () => {
    v.resize(o.quality)
    dirty = true
  }
  v.renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    if (screen === 'play') show('pause')
  })
  v.renderer.domElement.addEventListener('webglcontextrestored', () => {
    dirty = true
  })
  v.resize(o.quality)
  show('title')
  function tick(now: number) {
    const dt = Math.min(0.15, (now - last) / 1000)
    last = now
    const pad = navigator.getGamepads?.().find((p) => p?.mapping === 'standard')
    if (pad && (Math.abs(pad.axes[0]) > 0.18 || pad.buttons.some((b) => b.pressed)))
      controller = true
    const c = input.poll(bindings, pad?.mapping === 'standard' ? pad : undefined)
    if (
      menuInput.poll(pad, screen, () => {
        if (screen === 'pause') show('play')
        else if (screen === 'results') action('title')
        else if (screen !== 'title') action('back')
      })
    )
      c.pressed = false
    if (c.pause) {
      if (screen === 'play') show('pause')
      else if (screen === 'pause') show('play')
    }
    const playing = screen === 'play'
    if (playing) {
      acc += dt
      if (c.pressed) r.jump()
      while (acc >= 1 / 120) {
        r.step(1 / 120, c, o.pace)
        acc -= 1 / 120
      }
      progress.bank(r)
      if (r instanceof Daily && r.complete) {
        show('results')
        requestAnimationFrame(tick)
        return
      }
      if (now - lastSave > 3000) {
        save()
        lastSave = now
      }
      if (now - lastHud > 70 || dirty) {
        hud(r, controller)
        lastHud = now
      }
    }
    audio.update(r, o, playing)
    if (screen === 'photo') photo?.draw(keys, dt)
    else if (playing || !inRun || dirty) {
      v.draw(r, inRun && !playing ? 0 : dt, !inRun, o, snap)
      snap = false
    }
    dirty = false
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('qa')) {
    Object.assign(window, {
      inspectRun: () => ({
        d: r.d,
        speed: r.speed,
        y: r.y,
        x: r.x,
        camera: [...v.cam.position.toArray(), v.cam.fov],
        glide: r.glide,
        slide: r.slide,
        wall: r.wall,
        lights: r.lights,
        screen,
        surf: r instanceof Board,
        drift: r instanceof Board ? r.drift : 0,
        spin: r instanceof Board ? r.spin : 0,
        switched: r instanceof Board && r.switched,
        tricks: r instanceof Board ? r.tricks : 0,
        audio: audio.context?.state,
        geometries: v.renderer.info.memory.geometries,
        calls: v.renderer.info.render.calls,
      }),
      seek: (d: number) => {
        r.d = d
        r.stream()
        snap = true
        progress.distance = d
        dirty = true
      },
    })
  }
}
