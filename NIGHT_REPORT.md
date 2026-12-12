# AFTERLIGHT · Night report

## Executive summary
The repository now contains a playable browser game with two modes, three connected regions, custom geometry, a procedural score and local progression. Build and automated play checks pass. This is a review build. The expansion is gated on the base game.

![The Forgotten Valley](docs/screenshots/afterlight-hero.png)

## Session 01 · 13 December 2026, Istanbul
Started 02:43 TRT from the one-line repository at 9e6c81a. Active at this checkpoint. No preexisting game code or uncommitted edits were present.

- Established strict TypeScript and Vite, fixed-step simulation, deterministic generation and a rolling set of chunks. A camera-relative world keeps the runner near the rendering origin.
- Sculpted the traveler, wind-reactive cloak, separate scarf, swooping birds, sky, distant mountain layers and monumental landscapes. A live menu opens on the Valley.
- Added adaptive Web Audio, four quality tiers, volume controls, remappable primary keys, gamepad polling, pause and results, local records, discoveries and four cloak palettes.
- A browser capture caught a missing obstacle mesh return. Further review exposed an initial chunk color seam and hovering water planes. Fixed the return and palette interpolation and sculpted basins. Seed changes now invalidate cached scenery.
- Reduced sky overdraw and distant detail. An isolated 960 × 540 Medium Zen sample went from 33.8 to 42.8 FPS. An early Low sample measured 57.7 FPS. These short 75-frame checks predate final scene details.

## Content and readiness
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

## Git and ownership
At the capture checkpoint, main was 15 local commits ahead of 9e6c81a, through 2872d5e. All game work and captures committed. A continuous browser test was in progress. No push. Use git log -1 and git status -sb for the current handoff commit and working tree.

## Next steps and manual checks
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
