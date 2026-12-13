# Session 01 · integration and regression

Work is on main after c6c89c2. The original repository contained one README heading. The base gate passed at 7e9ea72. Journey and Zen, Daily Run, six runner regions, Photo Mode, and DUNES with Sand Surf, Zen Surf and six descents are now implemented. Keep the existing game intact.

The latest build and 17 Vitest checks passed. Latest additions awaiting full browser verification at this checkpoint are the ocean, daily finish screen, controller menu and static-host bundle changes. Finish the isolated six-sector surf benchmark, run node .qa/ocean.mjs if that local draft exists, then run browser regressions and refresh screenshots. No confirmed critical issues. More ambient and visual refinement are optional. Wall running remains intentionally deferred in favor of reliable surface contact.

## Resume
Follow AGENTS.md and inspect git status -sb, git log -5 --oneline and git diff. Preserve existing edits. Run npm install if necessary, npm run test and npm run build. Run npm run dev then npm run qa, node input.qa.mjs and node dunes.qa.mjs from another terminal. If Chromium is missing run npx playwright install chromium. With npm run preview active, run node production.mjs. Avoid source edits during live-server runs. node soak.mjs and SURF=1 node soak.mjs each start their own Vite server to collect continuous renderer and audio samples. Run them separately.

src/run.ts owns 120 Hz simulation and eight route slots. src/view.ts reuses six scenery batches. src/dunes/board.ts uses a separate physics model and src/dunes/sea.ts renders the sand. Positions are relative to forward distance. The constant downhill component is separate from local bank height. The development-only ?qa&seed=432 page exposes inspectRun() and seek(distance). DRAFT=1 node capture.mjs produces ignored previews. Full node capture.mjs and CAPTURE=1 node dunes.qa.mjs write docs/screenshots. Inspect frames before committing. No pushes.
