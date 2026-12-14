# Remaining work

## Autonomous tasks
- Resume from SESSION_STATE.md. Recheck the production build, movement tests and gallery if source changes. Keep release verification separate from development-only seed and seek controls.
- Re-run Chromium and WebKit launch checks after rendering or input changes.
- For device comparisons run QUALITY=1 node profile.mjs on the development server. Match the Forest, Canyon and Valley measurements in NIGHT_REPORT.md. Rerun continuous measurements before accepting a performance change.
- Run node photo.qa.mjs and node rails.qa.mjs after camera changes. Run node visibility.qa.mjs for the 48 obstacle and crest cases. Further scope includes browser zoom and narrow viewports with controller navigation.

## Bugs
No confirmed critical gameplay defect remains in the tested Chromium configuration. The low Photo Mode rail occlusion has been fixed. Regression risks include photo clipping near other scenery, occasional variation in generated shoreline intersections and stutter on chunk replacement. Chromium heap and buffer sampling covers one seed and two modes. It cannot establish a memory ceiling for all machines.

## Improvements
- Review the new chevrons, switch stance and 128-beat score on varied monitors and audio equipment. Check long sessions for repetition.
- Check controller-only launch audio on retail browser profiles. A browser can require mouse or keyboard activation. Keyboard entry is still used for key rebinding.
- Keep packaging, test coverage and visual documentation current. Avoid adding modes without a clear gameplay purpose.

## Human intervention required
- **Firefox** — the Playwright Firefox binary exited with “Could not find profile folder” before opening the page. Fresh temporary and dedicated profiles produced the same error. On another desktop with a working Playwright Firefox installation, run npx playwright install firefox and npm run preview, then ENGINE=firefox node production.mjs from a second terminal. This affects Firefox verification only.
- **Hardware review** — run npm install and npm run dev on a GPU-equipped desktop, open the printed URL and compare Medium and Low over a full cycle. Try both steering schemes with a physical controller. Listen for balance in headphones and speakers. Automated Chromium uses software rendering and simulated buttons. This affects hardware and comfort claims, without blocking local development.
- **Publication** — the owner must authorize any push or upload. Inspect git status -sb, git log --oneline 9e6c81a..HEAD and the local release/afterlight.zip before deciding. This blocks remote publication only.

## Sprint follow-up
- Compare saved Daily scores across physics revisions before deciding on a new record category. Preserve existing progress.
- Repeat node sprint.qa.mjs on hardware at 60 Hz and 120 Hz. Check that the small cloak movements remain readable in turns.
