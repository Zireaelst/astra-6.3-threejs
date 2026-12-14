# Session 03 · Sprint and atmosphere

14 December 2026. Branch main. Started from af5dd6f, the previous GitHub and Vercel release. Current implementation 8f99a9d. This sprint revision is local only. Keep the review build separate from production until the owner requests publication.

Journey now starts at 16 m/s and Daily at 18 m/s. The runner has articulated arms and an asymmetric wind-driven cape. Zen respects its saved pace. Added filtered sand ripples, sunset lighting, foot dust, camera tuning and an adaptive Medium preset. Review the 14-second silent 60 fps gameplay clip at release/afterlight-run.mp4 if present. Generated releases are ignored by Git.

The build, formatting and 31 Vitest cases passed. Run node sprint.qa.mjs on the dev server for a 205 m real-time run. Test both wall directions with node photo.qa.mjs after changing cloth. Next compare responsiveness on physical controllers and high refresh rate hardware. Check the changed Daily pace against existing local records. See NIGHT_REPORT.md for current measurements and the earlier handoff below for architecture and commands.

## Session 02 · Local review build

Branch main. Session 02 began at c3da23c following the original review candidate. Base gate 7e9ea72 preceded DUNES. No pushes. Latest implementation cf90002 and visibility regression 9f6654f. The documentation checkpoint follows it.

## Current phase

Both games are playable. Six regions per game, Journey, Zen, Daily Run, Sand Surf, Zen Surf, Photo Mode, wall-running, adaptive audio, records, controls and settings are in place. The gallery has 18 real 1080p frames. Keep the game intact.

Session 02 reduced draw submissions and sky work, changed hazard inlays, improved wall exits, pause framing, slide taps, controls, adaptive music and trails, added switch riding and reduced terrain uploads. Production Journey and DUNES passed Playwright Chromium and WebKit smoke checks. Settings and ZIP tests passed. WebKit finished a full daily race and recovered its best after reload. The 14-rail sweep passed. Fixed the low orbit occlusion beside rails. node photo.qa.mjs passed on both sides. npm run test passed 29 cases, the production build and formatting passed and the ZIP was refreshed. Both 14.4 km memory tests passed. The detailed results are in NIGHT_REPORT.md.

Next prioritize concrete playtest issues. The wide Photo Mode sweep passed 48 cases around obstacles and steep banks. For new QA, investigate narrow portrait views and the interaction of gamepad menu focus with browser zoom. Evaluate any confirmed issue using a before-and-after capture. Avoid changing the riding physics or art without evidence.

## Architecture

src/run.ts owns 120 Hz simulation and eight route slots. src/view.ts reuses six scenery batches. src/markers.ts batches all inlays and pickups. src/dunes/board.ts has independent physics and src/dunes/sea.ts renders sand. Positions are relative to forward distance. A constant drop is separate from local bank height. src/trail.ts stores distance-spaced points. src/score.ts schedules the melodic sequence for src/sound.ts. The development-only ?qa&seed=432 page exposes inspectRun() and seek(distance). Production removes these helpers.

## Resume

1. Follow AGENTS.md and read the handoff files in order. Inspect git status -sb, git log -5 --oneline and git diff. Preserve existing edits. Run npm install if needed, npm run test and npm run build.
2. Start npm run dev on port 5173. From another terminal run npm run qa:game. Install Chromium with npx playwright install chromium if necessary. Use node visibility.qa.mjs for wide photo sweeps, node rails.qa.mjs for all 14 rails, and node memory.mjs for the two 14.4 km retention runs. Avoid source edits during live-server tests.
3. For comparisons run QUALITY=1 node profile.mjs on the development server. node soak.mjs and SURF=1 node soak.mjs each start an isolated Vite server and measure all regions in real time. Run separately. See NIGHT_REPORT.md for measured results and version boundaries.
4. DRAFT=1 node capture.mjs produces ignored previews. Full node capture.mjs, CAPTURE=1 node dunes.qa.mjs, CAPTURE=1 node wall.qa.mjs and CAPTURE=1 node switch.qa.mjs write docs/screenshots. Inspect frames before committing.
5. For packaging run npm run package and node archive.qa.mjs. The local release/afterlight.zip is ignored. With npm run preview active on 4173 run node production.mjs, ENGINE=webkit node production.mjs and node settings.qa.mjs. ENGINE=webkit node race.qa.mjs plays the full daily race.
6. No confirmed critical gameplay defect remains in Chromium. GPU performance, physical controller feel, multihour retention and speaker balance require separate review. Firefox failed before navigation with an unavailable profile. See TODO.md. No remote publication.
