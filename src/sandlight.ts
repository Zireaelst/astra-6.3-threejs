import * as T from 'three'
import { random } from './run'

// Tileable wind ripples and mineral flecks. Mipmaps keep the pattern quiet at speed.
export function windPrint() {
  const n = 512,
    bytes = new Uint8Array(n * n * 4),
    rng = random(1287)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i * 2 * Math.PI) / n,
        z = (j * 2 * Math.PI) / n
      const offset = Math.sin(3 * x + z) + 0.6 * Math.cos(2 * z - x) + Math.sin(2 * x)
      const ripple = Math.sin(z * 25 + x * 6 + offset * 2.4)
      const grain = rng() + rng() - 1
      const p = 4 * (j * n + i)
      bytes[p] = 128 + 55 * grain + 29 * ripple + 16 * Math.sin(3 * z + offset)
      bytes[p + 1] = rng() > 0.985 ? 255 : 0
      bytes[p + 2] =
        128 + 70 * Math.sin(z + x + 0.6 * offset) + 45 * Math.sin(2 * z + 3 * x + offset)
      bytes[p + 3] = 255
    }
  const map = new T.DataTexture(bytes, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
export const sandLighting = `
  #include <color_fragment>
  if (vFloor.z>0.5) {
    vec3 sand=texture2D(windMap,vFloor.xy/8.).rgb;
    float bank=texture2D(windMap,vFloor.xy/24.).b;
    float sunPatch=smoothstep(.06,.78,bank+.19*sand.b);
    diffuseColor.rgb*= (.65+.34*sunPatch+.37*sand.r+.10*sand.b);
    diffuseColor.rgb+=vec3(1.,.76,.32)*max(0.,sand.g-.28)*.85;
  }`
