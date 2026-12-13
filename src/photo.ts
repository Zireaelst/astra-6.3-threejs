import type { View } from './view'
import { clamp } from './run'

// A separate camera leaves tracking and field of view untouched on resume.
export class Photo {
  private angle = 0
  private lift = 0
  private zoom = 0
  private camera
  constructor(private view: View) {
    this.camera = view.cam.clone()
  }
  draw(keys: Set<string>, dt: number) {
    const axis = (a: string, b: string) => +keys.has(a) - +keys.has(b)
    this.angle = clamp(this.angle + axis('KeyD', 'KeyA') * dt * 0.7, -0.62, 0.62)
    this.lift = clamp(this.lift + axis('KeyW', 'KeyS') * dt * 2, -0.55, 2.6)
    this.zoom = clamp(this.zoom + axis('ArrowDown', 'ArrowUp') * dt * 31, -25, 22)
    const { cam, hero, sky, renderer, scene } = this.view
    const lens = this.camera
    lens.copy(cam)
    lens.fov = clamp(cam.fov + this.zoom, 31, 93)
    lens.updateProjectionMatrix()
    lens.position.x += Math.sin(this.angle) * cam.position.z
    lens.position.z *= Math.cos(this.angle)
    lens.position.y += this.lift
    lens.lookAt(hero.position.x, hero.position.y + 1.75, 0)
    sky.position.copy(lens.position)
    renderer.render(scene, lens)
  }
  download() {
    this.draw(new Set(), 0)
    this.view.renderer.domElement.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'afterlight-' + Date.now() + '.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 3000)
    })
  }
}
