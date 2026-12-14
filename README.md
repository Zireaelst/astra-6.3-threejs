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
| Wall-run | Jump toward a gold rail and keep steering into it. Jump again to kick away |
| Toggle HUD | H |
| Pause or resume | Escape |

**Journey** starts at 16 m/s. Hold Shift for an immediate surge toward 21 m/s. Flow and distance can bring a full sprint up to 27 m/s. The cloak streams away from nearby rails, and the dust at your heels marks each stride. Journey rewards near misses, landings and chains of light with a growing score multiplier. Dodge tall pillars, vault low walls and duck beneath lintels. A hit costs momentum. End a run from the pause screen to review it. **Zen** removes hazards and score pressure. Set a pace in Settings and follow the scenery. Both modes contribute to cloak colors in Records.

**Daily Run** sets a 1,152 m course with a denser obstacle pattern and a new seed at midnight UTC. Finishing banks your best daily total locally. Collect light for bonus points and finish under 100 seconds for a time bonus.

Customize primary keys under Controls. A standard gamepad supports left-stick steering, A to jump, B to slide, right trigger to sprint and Start to pause. The D-pad navigates menus. A selects and B goes back. A mouse or keyboard gesture may be needed to activate browser audio.

## Reading the trail

Paired upward chevrons mark a jump or vault. Downward chevrons mark a slide. Steer around the coral cross on a pillar. Watch the gold inlays along the edges of the path for a chance to wall-run.

| Kick off a rail | Glide over the ruins |
| --- | --- |
| ![Wall-running at sunset](docs/screenshots/wall-run.png) | ![The traveler spreads their cloak above the Celestial Ruins](docs/screenshots/glide.png) |

Keep steering into a rail as you jump. Tap jump again to push away, then steer toward your landing. Hold jump on the way down to spread the cloak. These moves also work in Zen.

## Worlds

| The Luminous Forest | The Crimson Expanse |
| --- | --- |
| ![Forest pools and luminous fungi](docs/screenshots/luminous-forest.png) | ![An ancient gate in the Expanse](docs/screenshots/crimson-expanse.png) |
| **The Frostbound Peaks** | **The Celestial Ruins** |
| ![Ice and aurora](docs/screenshots/frostbound-peaks.png) | ![Floating temples](docs/screenshots/celestial-ruins.png) |
| **Title screen** | **Journey** |
| ![Live menu](docs/screenshots/main-menu.png) | ![Fragment trail](docs/screenshots/gameplay-flow.png) |

The Forgotten Valley opens at sunset. Every 576 meters the landscape changes, with the next sky and ground palette arriving gradually over the final 130 meters. The six regions cycle indefinitely. After the Celestial Ruins the trail descends into the Endless Ocean before looping back to the Valley.

![Sunlit crossing in the Endless Ocean](docs/screenshots/endless-ocean.png)

Choose **Photo Mode** from Pause to freeze the scene. Use A and D to orbit, W and S for height and the up and down arrows for the lens. Near gold rails the orbit stops before the camera passes through the stone. H hides the instructions. Space or Save PNG exports the current rendering without the interface.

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
- src/score.ts arranges four melodic verses, with offbeat accents on the board and answering notes at high flow. src/sound.ts synthesizes the music, wind and movement cues using Web Audio.
- src/main.ts, ui.ts and save.ts manage input, menus, settings and local progression.

Quality controls grass density and internal resolution. On Medium the scene can drop to 76% or 70% resolution after sustained slow frames. Menus and HUD retain native resolution. Photo Mode restores the full Medium resolution. Try Low on integrated graphics. Browser automation with a software renderer is useful for regression checks. Hardware performance needs separate validation.

## Rendering and accessibility

Use the four presets in Settings to balance internal resolution and vegetation detail. Camera effects control banking and speed-driven field of view. Landing impact has its own slider. The game starts with camera effects at zero when the browser requests reduced motion. Volume controls include master, music, ambient sound and effects. Mute persists across reloads.

## Hosting

The production build uses relative paths. To stage a static release, serve the contents of dist over HTTP with index.html at the root of the game folder. The development distance controls are excluded from this build. On a machine with zip and unzip, run these commands to build a local review archive and test the extracted copy. The ZIP is an ignored build output. It includes the Three.js license.

```sh
npm run package
node archive.qa.mjs
```

The archive test serves release/afterlight.zip from a temporary subdirectory on loopback, launches all five modes in Chromium and checks for off-site requests. No publishing step is included.

## Status

Playable development build. See [night report](NIGHT_REPORT.md) and [roadmap](ROADMAP.md) for validation and remaining work. All six DUNES regions are playable.

## Verification tools

| Command | Purpose |
| --- | --- |
| npm run qa:game | Run the main browser suite, controller recovery, wall-run and DUNES tests in sequence |
| npm run qa | Exercise the running dev build, including menu input, a saved binding, movement and distant chunk seeks |
| node audio.qa.mjs | Launch by simulated gamepad, suspend the real audio graph and measure its recovery, mute and restoration |
| node switch.qa.mjs | Land a half-turn, carve in the new stance and restart |
| node input.qa.mjs | Check simulated controller input and recovery from damaged or invalid local preferences |
| node rails.qa.mjs | Check both wall directions, contact and camera clearance across the six regions |
| node visibility.qa.mjs | Compare paired renders with and without the traveler in 48 low, wide orbits across both games |
| node photo.qa.mjs | Confirm the cloak remains visible during low orbits at both rails |
| node wall.qa.mjs | Verify rail attachment, held steering on kick-off, glide and pause framing. Set CAPTURE=1 for the two movement screenshots |
| QUALITY=1 node profile.mjs | Compare fixed 960 × 540 Forest, Canyon and Valley sweeps on Medium. Use 0 for Low |
| node sprint.qa.mjs | Measure a real-time 205 m Journey opening in Chromium, with sprint from 18 m onward. Set QUALITY=0 for Low |
| node bench.mjs | Sample a short Zen run at 960 × 540. Set LOW=1 for the lower preset |
| node soak.mjs | Run six continuous passages at Zen pace 19 and sample audio peaks, frame times and geometry counts. Set SURF=1 to test Zen Surf |
| node memory.mjs | Drive 14.4 km in each game at a simulated 100 ms per frame, sampling retained heap and buffer capacity after garbage collection |
| node settings.qa.mjs | Test all quality levels, mute, camera settings and reduced motion on the preview server |
| node race.qa.mjs | Finish a full production Daily Run and check the saved score on reload |
| node production.mjs | Check the built game at three aspect ratios with npm run preview active on port 4173 |
| DRAFT=1 node capture.mjs | Save a small review set under .qa. Omit DRAFT to replace the full-resolution gallery |

Keep the server running without source edits during measurements. The browser harness uses isolated Chromium profiles and a fixed seed for the gallery. The production game excludes distance-seek helpers.

## AFTERLIGHT: DUNES

![Carving into the sunset](docs/screenshots/dunes-sunset.png)

Select **Dunes** from the live menu. Choose **Sand surf** for score and combos or **Zen surf** for relaxed riding. Both traverse six regions on a continuous loop. Surf records are separate from Journey scores.

| Golden Dunes | Canyon of Giants |
| --- | --- |
| ![Board HUD](docs/screenshots/dunes-gameplay.png) | ![Canyon descent](docs/screenshots/dunes-canyon.png) |

| Buried Kingdom | Moonlit Desert |
| --- | --- |
| ![The submerged city](docs/screenshots/dunes-kingdom.png) | ![Moonlit crests](docs/screenshots/dunes-moonlit.png) |
| **The Glass Sea** | **The Eternal Storm** |
| ![Spires above turquoise dunes](docs/screenshots/dunes-glass.png) | ![Dust columns](docs/screenshots/dunes-storm.png) |

In Sand Surf, the Glass Sea reduces grip and the Eternal Storm adds a crosswind. Zen Surf suppresses these handling changes.

Carve with A and D. Hold C to drift and build boost. Spend it with Shift. Jump with Space or ride a crest at speed, then hold C in the air to spin. Release near multiples of 180° to land in alignment. Direction changes affect rotation. Landing an odd number of half-turns swaps your lead foot until you switch back. The board samples height and lateral slope continuously, carrying velocity over the crests. Its physics, terrain and tracks live under src/dunes.

![Carving after a 180° landing](docs/screenshots/switch.png)

Run node dunes.qa.mjs to test both modes, the board controls, restart, record saving and returning to the original game. CAPTURE=1 node dunes.qa.mjs refreshes the region screenshots. CAPTURE=1 node switch.qa.mjs captures a switch landing.

### Browser compatibility checks

Production smoke checks default to Chromium. Playwright can exercise its other engines against the same local preview.

```sh
npx playwright install firefox webkit
ENGINE=firefox node production.mjs
ENGINE=webkit node production.mjs
```

The test launches Journey at three viewport shapes, checks that development helpers are absent and launches Sand Surf. The WebKit test uses the Playwright build of the engine. In the development environment, Chromium and WebKit passed. The Firefox process failed while opening its profile, before page navigation. Native browser and graphics hardware can behave differently.
