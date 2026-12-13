# Remaining work

## Autonomous tasks
- Resume from SESSION_STATE.md. Recheck the production build, movement tests and gallery if source changes. Keep release verification separate from development-only seed and seek controls.
- Extend compatibility coverage to Firefox and WebKit when those Playwright engines are available. Record actual renderer support and results.
- If profiling slower devices, compare Forest canopy overdraw and Canyon geometry cost at the same resolution, seed and quality. Rerun continuous measurements before accepting a performance change.

## Bugs
No confirmed critical gameplay defect remains in the tested Chromium configuration. Regression risks include camera clipping near sharply curved rails, occasional variation in generated shoreline intersections and stutter on chunk replacement. The geometry counter does not prove that every browser heap stays flat.

## Improvements
- Tune obstacle contrast, cliff placement and music phrasing using actual playtest feedback.
- Evaluate controller-only launch audio. A browser can require mouse or keyboard activation. Keyboard entry is still used for key rebinding.
- Keep packaging, test coverage and visual documentation current. Avoid adding modes without a clear gameplay purpose.

## Human intervention required
- **Hardware review** — run npm install and npm run dev on a GPU-equipped desktop, open the printed URL and compare Medium and Low over a full cycle. Try both steering schemes with a physical controller. Listen for balance in headphones and speakers. Automated Chromium uses software rendering and simulated buttons. This affects hardware and comfort claims, without blocking local development.
- **Publication** — the owner must authorize any push or upload. Inspect git status -sb, git log --oneline 9e6c81a..HEAD and the local release/afterlight.zip before deciding. This blocks remote publication only.
