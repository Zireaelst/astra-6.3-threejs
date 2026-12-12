# Session 01 · main

Latest checkpoint 46010dc. Review build with two modes and three regions. Last completed work includes nine passing tests, a successful production build, Playwright menu and movement coverage and reviewed full-HD screenshots. Continuous browser soak running at checkpoint. Next inspect its output, verify keyboard remapping through Playwright and revisit the base gate in AGENTS.md. No known critical bugs. DUNES has not started. Additional regions, advanced modes and wall running remain open.

Run the resume protocol in AGENTS.md, verify git status -sb and git log -5 --oneline, inspect outstanding changes. Use npm install when dependencies are missing. Run npm run test and npm run build. Start npm run dev, then npm run qa, node bench.mjs and node soak.mjs in a second terminal. Use npx playwright install chromium if needed. Do not edit live modules while browser benchmarks run. Vite reloads invalidate the run.

src/run.ts owns 120 Hz simulation and eight route slots. src/view.ts reuses six scenery batches. Positions are local to the current distance. src/sky.ts controls palettes. The development-only ?qa&seed=432 page exposes inspectRun() and seek(distance). DRAFT=1 node capture.mjs writes ignored previews. Full captures overwrite docs/screenshots. Check actual frames before committing. Keep all work local.
