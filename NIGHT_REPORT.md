# AFTERLIGHT · Night report

## Executive summary
AFTERLIGHT and AFTERLIGHT: DUNES are playable local review builds. Journey, Zen and Daily Run use a shared runner. The expansion offers Sand Surf and Zen Surf with separate downhill simulation. Six regions cycle in each world. The game uses original procedural geometry and Web Audio, supports saved preferences, scores and cloaks, and exports PNGs from Photo Mode.

Launch the development build with npm install and npm run dev. The local archive is release/afterlight.zip. See the final verification section for the latest results. The earlier checkpoints below describe the state at each stage of development.

![The Forgotten Valley](docs/screenshots/afterlight-hero.png)

## Session 01 · 13 December 2026, Istanbul
Started 02:43 TRT from the one-line repository at 9e6c81a. The first checkpoint was the three-region game. No preexisting game code or uncommitted edits were present.

- Established strict TypeScript and Vite, fixed-step simulation, deterministic generation and a rolling set of chunks. A camera-relative world keeps the runner near the rendering origin.
- Sculpted the traveler, wind-reactive cloak, separate scarf, swooping birds, sky, distant mountain layers and monumental landscapes. A live menu opens on the Valley.
- Added adaptive Web Audio, four quality tiers, volume controls, remappable primary keys, gamepad polling, pause and results, local records, discoveries and four cloak palettes.
- A browser capture caught a missing obstacle mesh return. Further review exposed an initial chunk color seam and hovering water planes. Fixed the return and palette interpolation and sculpted basins. Seed changes now invalidate cached scenery.
- Reduced sky overdraw and distant detail. An isolated 960 × 540 Medium Zen sample went from 33.8 to 42.8 FPS. An early Low sample measured 57.7 FPS. These short 75-frame checks predate final scene details.

## Initial content checkpoint
Journey supports continuous running, strafing, sprinting, double jumps, gliding, diving, sliding and contextual low-wall vaults. Close passes, landings and collected light build a multiplier. Mistakes briefly slow the runner. Zen removes obstacles and lets the player choose speed. The Forgotten Valley, Luminous Forest and Crimson Expanse cycle with blended sky, fog, terrain colors and wind.

![Forest](docs/screenshots/luminous-forest.png)
![Expanse](docs/screenshots/crimson-expanse.png)

Wall running, further regions, challenge play and DUNES remain outside this build. The trail is continuous with no ledges. Ground contact follows the height function directly. The pools use animated highlights without scene reflections. Standard gamepad input was tested with simulated buttons only.

## Verification checkpoint
- 15 files and 959 lines under src including tests before formatting. Vite production build succeeded. JS 579.39 kB, gzip 149.71 kB. Vite flags the main chunk above 500 kB.
- Vitest passed 9 of 9 with zero failures. Includes a 110 km Zen simulation, a five-minute simulated sprint, buffer and collision checks, route determinism, inputs and progress accounting.
- Playwright exercised settings reload, menu selections, jump, slide, movement, audio context activation, pause, resume, restart, results, progress reload, resizing and Zen distance seeks through 200 km. Browser errors fail the script. Seeks do not constitute a continuous 200 km run.
- Chromium 160.0.8195.19 on ANGLE Vulkan SwiftShader. Hardware GPU performance, long-term heap retention, physical controller feel and speaker listening are unmeasured. Software rasterization and procedural geometry updates are performance concerns.
- Screenshots in docs/screenshots are 1920 × 1080 direct Playwright captures of the rendered game. The development harness can seek to a region and hide the HUD.

## Initial Git checkpoint
At the capture checkpoint, main was 15 local commits ahead of 9e6c81a, through 2872d5e. All game work and captures committed. A continuous browser test was in progress. No push. Use git log -1 and git status -sb for the current handoff commit and working tree.

## Initial follow-up plan
Complete continuous performance and audio measurements, tune input and visual feedback, then reassess the gate in AGENTS.md. Nothing requires owner intervention for local development. Hardware review and authorization for publication are separate.

## Run
```sh
npm install
npm run dev
```
In another terminal run the following.
```sh
npm run test
npm run build
npx playwright install chromium
npm run qa
node soak.mjs
```

## Base soak · 02:58 TRT

A continuous Low-preset run at 960 × 540 in Chromium SwiftShader covered 2305.87 m at Zen pace 19. Web Audio peak absolute sample was 0.247 on the master output. No browser errors were reported. The graphics counter measures renderer geometries, not total heap use.

| Passage | Mean FPS | 95th percentile frame time | Geometries at boundary |
| --- | ---: | ---: | ---: |
| Valley | 55.97 | 23.7 ms | 23 |
| Forest | 42.29 | 28.1 ms | 23 |
| Expanse | 59.84 | 20.3 ms | 23 |
| Valley again | 56.49 | 23.3 ms | 23 |

The production preview also passed Journey launch, sprint and jump input, pause, end and return at 800 × 600, 1500 × 640 and 1280 × 720. The development helper was absent from the built page.

### Gate decision · 02:59 TRT
Pass for starting expansion development. Base production build, launch, nine tests, Playwright interactions including rebinding and persistence, both modes, continuous transitions and sound output passed. Reviewed actual art and camera framing across all three biomes. Fixed-step response, buffering and recovery are exercised. No critical issue identified. README and gallery are current. The Low preset delivered playable software-rendered performance. A follow-up 75-frame Forest sample at 700 m improved from 38.6 to 52.3 FPS after reducing Low canopy geometry and culling through dense fog. This is a development gate, not a hardware 60 FPS certification or a substitute for player feedback.

## Expansion milestone · 03:10 TRT

DUNES development began after base verification. The board integrates local slope, lateral inertia, drift, natural takeoff, gravity, half-turn alignment and boost reserve at fixed timesteps. Sand Surf and Zen Surf cover six environments. The latter suppresses gusts and slippery handling. Expansion records remain separate from Journey. New art includes broken solar rings, canyon masks, observatories, moon crescents, glass spires and spiral storm columns.

![Golden Dunes](docs/screenshots/dunes-sunset.png)
![Moonlit Desert](docs/screenshots/dunes-moonlit.png)

Node dunes.qa.mjs passed switching between modes, drift, jump, restart, score saving, visits to six regions, and returning to Journey. Photo Mode passed the PNG download and pause check. Main-world polish added a ringed planet, levitating architecture, ice spires, aurora, and falling snow. The daily race and movement timing took the suite to 15 passing tests. The optional ocean is under visual review.

## Continuous main-world profile · 03:11 TRT

The five-region build ran 3,458 m continuously at 960 × 540 on Low in Chromium SwiftShader. This measurement preceded Ocean integration. It ran in an isolated Vite page while development and unit checks continued on the same machine. Peak audio sample was 0.252 and the measured geometry count plateaued at 24.

| Region | Mean FPS | Frame time p95 |
| --- | ---: | ---: |
| Valley | 57.35 | 20.4 ms |
| Forest | 51.46 | 23.3 ms |
| Expanse | 59.74 | 19.5 ms |
| Peaks | 57.97 | 19.6 ms |
| Celestial | 57.91 | 19.9 ms |
| Valley return | 58.15 | 20.2 ms |

The build now emits independently cacheable engine and game bundles, removing the oversized-chunk warning without increasing its limit. Static assets resolve relative to the entry page. Additional work includes a controller menu, landing feedback control, reduced motion preference, fallback for malformed saves and a WebGL startup message.

## DUNES continuous run · 03:14 TRT
Zen Surf traveled 3,460.83 m through the full six-region expansion. Chromium SwiftShader, Low, 960 × 540. Peak absolute audio sample was 0.274. Each boundary registered 26 geometries and 38 draw calls. The profile covered Zen Surf and did not simulate a player performing tricks.

| Region | Mean FPS | Frame time p95 |
| --- | ---: | ---: |
| Golden Dunes | 58.65 | 19.7 ms |
| Canyon of Giants | 49.41 | 23.4 ms |
| Buried Kingdom | 55.78 | 21.6 ms |
| Moonlit Desert | 58.89 | 19.4 ms |
| Glass Sea | 55.64 | 22.1 ms |
| Eternal Storm | 59.89 | 18.8 ms |

The first simulated controller pass caught the mouse overriding D-pad selection on return from Controls. Hover updates now require mouse motion and the rerun passed. A new wall contact check confirmed attachment, kick and landing, then a capture review led to a more central camera and tighter shoe contact.

## Final verification · Session 01

The completed runner includes wall-running, jumping, sprint vaults, sliding, diving, double jumps, glide and flow scoring. A late input grace period covers slide release and wall kick-off. The six worlds are the Forgotten Valley, Luminous Forest, Crimson Expanse, Frostbound Peaks, Celestial Ruins and Endless Ocean. DUNES traverses Golden Dunes, Canyon of Giants, Buried Kingdom, Moonlit Desert, the Glass Sea and the Eternal Storm. The Glass Sea reduces grip. The storm applies a lateral gust. Zen Surf removes those handling changes.

![Sky crossing](docs/screenshots/celestial-ruins.png)
![Ocean](docs/screenshots/endless-ocean.png)

- 25 files and 3,532 lines under src including styles and tests. The repository includes 15 real 1920 × 1080 screenshots.
- npm run test passed 18 of 18 tests across three files with zero failures. Formatting checks passed. Type checking and the production build succeeded.
- The latest production output includes 56.72 kB of game JS, 196.31 kB of Three.js core and 352.37 kB of rendering code. Corresponding gzip sizes are 24.47, 52.03 and 84.22 kB. The stylesheet is 4.45 kB. The local ZIP is 162,788 bytes and passed unzip integrity checks.
- Chromium verified the daily finish and retry, damaged-save recovery, PNG download, pause and resume, simulated standard controller, wall-run and kick, settings, controls, records, all six expansion regions and switching to and from Zen Surf. The main Journey launch also passed three viewport sizes in the production preview.
- Run npm run package to regenerate the ignored ZIP from source. Run node archive.qa.mjs to test it locally. Commands for the other checks are in README.md.

### Latest six-world benchmark · 03:19 TRT

The current runner traversed 3,457.91 m including the Endless Ocean at Low 960 × 540 in headless Chromium on SwiftShader. Peak absolute audio sample was 0.279. No browser test errors. Geometry counts rose as new types appeared and finished at 25. This run sampled geometry allocation and frame timing. It did not measure retained JS heap or native GPU memory.

| World | Mean FPS | p95 frame time | Geometries |
| --- | ---: | ---: | ---: |
| Forgotten Valley | 57.74 | 21.0 ms | 22 |
| Luminous Forest | 52.51 | 22.9 ms | 24 |
| Crimson Expanse | 59.77 | 19.8 ms | 24 |
| Frostbound Peaks | 56.43 | 22.4 ms | 24 |
| Celestial Ruins | 57.44 | 20.1 ms | 25 |
| Endless Ocean | 59.32 | 18.6 ms | 25 |

### Compatibility and release tests

- The ZIP extracted under a nested local HTTP path. All five modes advanced in a fresh Chromium context. No off-site requests or page errors were observed.
- The production preview passed Journey at three sizes and a DUNES launch in Chromium 160.0.8195.19 and Playwright WebKit 27.2. WebKit also completed the whole 1,152 m Daily Run in 72.26 simulation seconds, then reloaded and verified the same 3,710-point daily best.
- Chromium exercised all four render scales, reduced motion, persisted field of view, landing impact, mute and a quality change from the pause menu.
- Playwright Firefox could not launch. It reported “Could not find profile folder” with default, short temporary and dedicated profiles before any navigation. This leaves Firefox unverified. No security settings were changed. See TODO.md for a host-side follow-up.

### Memory and endurance

Chromium ran the local development build with scripted steering, jumping, sliding and boost inputs at 640 × 360 on Low. The test advanced 100 ms per rendered simulation frame. It checked memory after garbage collection every 3.6 km, allowing the engine to load all regions before measuring growth.

| Mode | First to last sample | JS heap in bytes | Backing storage in bytes | Geometries |
| --- | --- | --- | --- | --- |
| Journey | 3,613 to 14,405 m | 6,992,144 to 7,129,580 | 19,351,514 to 19,351,533 | 26 throughout |
| Sand Surf | 3,624 to 14,423 m | 7,518,140 to 7,445,772 | 23,687,908 to 23,687,688 | 38 throughout |

Both passed the regression test for less than 8 MiB growth per category within a mode. The sand scene is allocated on entry, accounting for a higher resource baseline in the second mode. Results cover accelerated gameplay, not a multihour real-time session or GPU memory profiling.

### Final Git summary and next review

Session 01 closed around 03:26 TRT on 13 December 2026. Started at 02:43 TRT and reached a review candidate before the expected usage reset. Branch main began at 9e6c81a. The last test implementation commit is 6f21155. The final documentation checkpoint brings the total to 44 local commits after the starting commit. The handoff commit is the branch tip, available with git log -1 --oneline. No remote push, history rewrite, account action or publication occurred. Generated dist and release outputs are ignored. The tracked working tree is clean at handoff.

No known critical gameplay bug remains in the tested configurations. The largest remaining uncertainties are sustained hardware performance, physical controls and listening quality. Confirm those on representative hardware before publishing. Firefox launcher troubleshooting is separate from game launch in tested browsers. See TODO.md for exact checks. No manual step blocks local play. Further development should prioritize issues found in review and performance captures before adding content.

## Session 02 · 13 December 2026
Resumed at 13:09 TRT on clean main at c3da23c. The production build succeeded and all 18 baseline tests passed. Both games were complete. The first priorities are reducing render submissions, improving hazard contrast, reviewing wall exit control and varying the score for long sessions.

### First polish pass

Baked obstacle inlays and batched markers. Closer mountains now occlude farther ridges in the shader and the flock shader runs only inside its flight area. Changed held steering to ease in over 220 ms on wall exit. Decoupled camera resets from redraws on pause. Chromium captured the following moves at 1920 × 1080 and verified that pausing mid-glide preserves camera position and FOV. A new 128-beat score uses four verses, rests and flow responses. The build and 22 unit checks passed at this checkpoint.

| Wall run | Glide |
| --- | --- |
| ![Gold rail](docs/screenshots/wall-run.png) | ![Glide](docs/screenshots/glide.png) |

Chromium software rendering, 960 × 540, Medium, seed 432, 240 frame samples per sweep. Each frame seeks along a 108 m section of track. These are short samples and sensitive to host load.

| Route | Mean calls before → after | FPS before → after | Final p95 frame interval |
| --- | --- | --- | --- |
| Journey Forest | 83.8 → 39.2 | 34.6 → 39.9 | 33.4 ms |
| Sand Surf Canyon | 38.0 → 37.4 | 39.7 → 46.4 | 33.4 ms |
| Journey Valley | 76.5 → 34.9 | 48.1 → 57.4 | 16.8 ms |

Batching alone brought Forest to 35.8 FPS. The larger gain followed the shader change. The test does not isolate GPU time.

### Continuous runs and interaction review

On the same 960 × 540 Chromium software renderer, both Low runs crossed all six regions at Zen pace 19. The numbers are the range of six region averages and six p95 intervals. Seed 432. Runs were sequential on isolated Vite servers. Results cover the shader, batching and music changes. The runner sample preceded the trail update. The board run preceded switch stance and the final terrain upload adjustment. These samples cannot predict desktop GPU performance.

| Mode | Distance | FPS range | p95 intervals | Peak audio amplitude | Geometries at checkpoints |
| --- | --- | --- | --- | --- | --- |
| Zen | 3,457 m | 59.7–60.0 | 20.3–20.8 ms | 0.267 | 21–24 |
| Zen Surf | 3,457 m | 59.6–60.0 | 20.3–20.7 ms | 0.293 | 26 |

The second pass addressed two frame-dependent effects. A short key tap between frames could miss a slide. The trail ribbon and track also changed length with frame rate. The input handler now retains a slide and both trails interpolate points by distance. A matched trajectory at four update rates passed. The HUD now reads the next hazard from the generated course. Tests cover 100 seeds with remapped keys and controller prompts.

A landed half-turn previously reset the model yaw instantly. The rider now keeps the opposite foot forward and absorbs the impact. Tests cover both spin directions, the browser landing, continued carving and restart. The DUNES frame below was captured after a clean half-turn.

![DUNES switch landing](docs/screenshots/switch.png)

### Release validation

All 28 Vitest cases passed across six files. The production build and format check succeeded. Chromium tested settings recovery, input swapping, fast slide taps, photo downloads, glide and pause, held wall kicks, DUNES transitions and saved records. A separate Web Audio test used simulated controller entry, explicitly suspended the graph and verified keyboard recovery and measured mute decay below 0.0001 followed by audible signal restoration. This does not establish listening quality.

Chromium 160.0.8195.19 and Playwright WebKit 27.2 passed the production Journey smoke check at three aspect ratios and launched Sand Surf. The high-DPI settings test passed. The extracted ZIP launched all five modes from a nested directory without external requests. The static distribution measured 611,572 bytes and the local ZIP measured 163,581 bytes. The 18 full-HD gallery frames include three new movement captures and refreshed Journey screenshots.

The full WebKit daily race finished at 1,152 m in 72.26 simulation seconds. Its 3,710-point daily total survived reload. The new rail sweep crossed 14 alternating walls across all regions at maximum Zen pace and FOV. Its minimum sampled lateral camera-center clearance was 1.26 m. A separate low photo orbit at 161 m exposed occlusion by the back of a rail. Photo Mode needs its own lens constraint.

### Final camera and memory validation

The low Photo Mode orbit is fixed at cf90002. The regression reproduced it with only 59 red pixels in the sampled center of the right-rail shot. The corrected camera showed 418 at the right rail and 421 at the left, and both screenshots were inspected. The lens stops inside the wall and responds immediately to reversed steering.

The initial wide-orbit harness loaded two instances of the board module during hot reload. This rendered runner scenery at board coordinates and produced a false obstruction in the Buried Kingdom. The test now imports through a single fixture and asserts that the active scene matches the requested mode. All 48 wide views passed on two seeds without changing the DUNES camera. Paired renders with the traveler visible and hidden differed by at least 55 sampled pixels in Journey and 66 in DUNES. This is a regression check for severe occlusion. Individual screenshots still require composition review.

The following Chromium samples used scripted inputs, 100 ms of simulation per rendered frame and garbage collection before reading retained memory. The last production change after this check affects Photo Mode only.

| Mode | Meters sampled | Heap bytes | Backing storage bytes | Geometries |
| --- | --- | --- | --- | --- |
| Journey | 3,611 → 14,418 | 6,428,268 → 6,652,468 | 19,420,772 → 19,420,805 | 27 |
| Sand Surf | 3,620 → 14,410 | 6,970,732 → 6,950,576 | 23,757,147 → 23,756,920 | 39 |

Both passed the 8 MiB growth budget. These results do not measure GPU memory or multihour retention.

### Session 02 handoff

As of 13:29 TRT on 13 December 2026 both games are ready for local review. Final counts are 33 files in src and 3,928 lines including tests and styles. The final build passed formatting and all 29 Vitest cases across seven files, with zero failures. The full Chromium game suite, both production browser checks, camera checks and extracted archive test passed. The rebuilt distribution is 611,861 bytes and the local review ZIP is 163,681 bytes. All 18 README images were confirmed at 1920 × 1080.

Branch main started at c3da23c and reached the last automated visibility test at 9f6654f. This handoff brings the session to 18 new local commits, 62 since the original 9e6c81a. Use git log -1 --oneline for the handoff hash. No push or publication occurred. The tracked working tree is clean at handoff. Use npm install, npm run dev, npm run test and npm run build. npm run package regenerates the local archive.

Next prioritize issues observed on representative displays, physical gamepads and speakers, then keyboard and controller navigation at high browser zoom. Firefox profile startup remains unverified. TODO.md contains exact human checks. No manual step blocks local play.

## Session 03 · 14 December 2026

Local movement and visual revision, approximately 22:43–22:51 TRT. Branch main started at af5dd6f, the prior published version. See CHANGELOG.md for the movement and rendering changes. Latest implementation 8f99a9d. No remote release of this revision.

The old cloak covered the legs during the stride. The new model exposes the footwork and bends its elbows. A low right-side photo initially showed the new cape intersecting a wall. A proximity response now sends the trailing edge back toward the open lane. The paired rail and 48-view checks passed after that correction. The build, formatting and 31 unit checks passed. Eight gallery images were refreshed. The local 14 s silent video uses scripted controls and fixed 60 Hz frame capture at 1280 × 720. It is independent of real-time timing measurements.

The real-time sprint check used headless Chromium at 960 × 540 on seed 432. It holds sprint from 18 m, avoids the center pillar and stops after 205 m. Both presets started at 16 m/s, finished at 22.9 m/s and collected five fragments in about 9.3 seconds. Medium measured 56.5 FPS during sprint with 33.3 ms p95 and a final render width of 729 px. Low measured 59.3 FPS with 16.8 ms p95 and a width of 672 px. Short software-renderer samples cannot establish hardware performance. No record migration was performed. Prior scores reflect the previous pace.

![Fast run in the Valley](docs/screenshots/afterlight-hero.png)

Final production checks passed in Chromium and WebKit. The archived game launched all five modes without external requests. The final settings, rail orbit, wall kick, glide and pause tests passed. Seven local commits including the handoff. Run npm run dev or npm run preview to play the updated build.
