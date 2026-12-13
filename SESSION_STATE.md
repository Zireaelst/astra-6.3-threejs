# Session 02 · gameplay and rendering polish

Branch main. Session 02 started at c3da23c. The latest implementation is 90e2943. The initial base gate passed at 7e9ea72. AFTERLIGHT and DUNES are implemented. Preserve this game and work from the current history. No remote push.

## Current phase

Session 02 updated route batching, obstacle markings, sky shading, held wall kicks, pause framing and adaptive music. Continuous runs and refreshed packaging are in progress. Next verify the new audio unlock, release ZIP and production browsers. Session 01 checks follow where unchanged. All six main regions, six DUNES regions, Journey, Zen, Daily Run, Sand Surf, Zen Surf, Photo Mode, wall-running, audio, records and settings are present. The gallery contains 17 captured 1080p game frames. npm run test passed 22 checks, npm run build and npm run format:check passed and Chromium menu, controller, wall-run and DUNES browser runs passed. The ZIP is generated locally and ignored by Git. Nested static launch passed all five modes without external requests. Chromium and WebKit passed production smoke checks. A full WebKit daily race persisted its final score. Firefox failed during profile startup on this host. See TODO.md.

No known critical game defect remains in the tested Chromium configuration. Actual GPU frame rate, physical controller feel, multihour retention and speaker balance have not been independently verified. Review NIGHT_REPORT.md for measured software-renderer results, including earlier tests that preceded the final worlds. No need to rebuild the game from scratch or repeat completed content.

## Resume
Follow AGENTS.md and inspect git status -sb, git log -5 --oneline and git diff. Preserve existing edits. Run npm install if necessary, npm run test and npm run build. Run npm run dev then npm run qa:game from another terminal. If Chromium is missing run npx playwright install chromium. With npm run preview active, run node production.mjs. Avoid source edits during live-server runs. node soak.mjs and SURF=1 node soak.mjs each start their own Vite server to collect continuous renderer and audio samples. Run them separately.

src/run.ts owns 120 Hz simulation and eight route slots. src/view.ts reuses six scenery batches. src/dunes/board.ts uses a separate physics model and src/dunes/sea.ts renders the sand. Positions are relative to forward distance. The constant downhill component is separate from local bank height. The development-only ?qa&seed=432 page exposes inspectRun() and seek(distance). DRAFT=1 node capture.mjs produces ignored previews. Full node capture.mjs and CAPTURE=1 node dunes.qa.mjs write docs/screenshots. Inspect frames before committing. No pushes.

For release checks run npm run package, then node archive.qa.mjs. The archive is release/afterlight.zip. Keep generated outputs out of Git. Next prioritize confirmed playtest issues, then benchmark geometry streaming on representative devices. See TODO.md.

Final endurance tests passed. The runner and board each crossed 14.4 km using scripted inputs with accelerated simulation. Chromium heap and backing-store results and real-time software-renderer measurements are recorded separately in NIGHT_REPORT.md. node memory.mjs uses the development server. For the preview server, node settings.qa.mjs tests rendering options and ENGINE=webkit node race.qa.mjs plays the full daily race. The latest test implementation commit is 6f21155. The documentation checkpoint follows it. Verify the current tip before making new changes.
