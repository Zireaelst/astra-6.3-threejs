# AFTERLIGHT

An endless third-person journey through a civilization of sun towers, luminous forests and buried gateways. Follow the light, skim past stone pillars and unfold your cloak in the air.

![Running through the Forgotten Valley](docs/screenshots/afterlight-hero.png)

## Play locally

Use a recent Node.js release with npm and a desktop browser supporting WebGL 2. Development has been tested with Node 26.

```sh
npm install
npm run dev
```

Open the local Vite URL. Select **Begin Journey** or **Zen Mode** to activate audio. Progress and preferences stay in this browser for this origin. No server account, API key or asset download is required during play.

| Action | Keys |
| --- | --- |
| Move | A / D or left / right |
| Jump and double jump | Space, then Space again |
| Glide | Hold Space while falling |
| Sprint and vault low obstacles | Hold Shift |
| Slide or dive | C or Ctrl |
| Toggle HUD | H |
| Pause or resume | Escape |

**Journey** rewards near misses, landings and chains of light with a growing score multiplier. Dodge tall pillars, vault low walls and duck beneath lintels. A hit costs momentum. End a run from the pause screen to review it. **Zen** removes hazards and score pressure. Set a pace in Settings and follow the scenery. Both modes contribute to cloak colors in Records.

Customize primary keys under Controls. A standard gamepad supports left-stick steering, A to jump, B to slide, right trigger to sprint and Start to pause. Use a keyboard or mouse for menus.

## Worlds

| The Luminous Forest | The Crimson Expanse |
| --- | --- |
| ![Forest pools and luminous fungi](docs/screenshots/luminous-forest.png) | ![An ancient gate in the Expanse](docs/screenshots/crimson-expanse.png) |
| **Title screen** | **Journey** |
| ![Live menu](docs/screenshots/main-menu.png) | ![Fragment trail](docs/screenshots/gameplay-flow.png) |

The Forgotten Valley opens at sunset. Every 576 meters the landscape changes, with the next sky and ground palette arriving gradually over the final 130 meters. The three regions cycle indefinitely.

## Development

```sh
npm run test
npm run build
npm run preview
```

For browser checks, leave the development server running on port 5173 and run these in another terminal.

```sh
npx playwright install chromium
npm run qa
node bench.mjs
```

- TypeScript and Vite package the game into static files in dist.
- src/run.ts simulates movement at 120 Hz and streams seeded route data.
- src/view.ts, land.ts, sky.ts and traveler.ts render a player-relative Three.js scene with reusable geometry, animated cloth and GLSL skies.
- src/sound.ts synthesizes ambient chords, melody, wind and feedback using Web Audio.
- src/main.ts, ui.ts and save.ts manage input, menus, settings and local progression.

Quality controls grass density and internal resolution. Try Low on integrated graphics. Browser automation with a software renderer is useful for regression checks. Hardware performance needs separate validation.

## Status

Playable development build. See [night report](NIGHT_REPORT.md) and [roadmap](ROADMAP.md) for validation and remaining work. DUNES is gated on base-game polish.
