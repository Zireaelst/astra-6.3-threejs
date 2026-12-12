# Session 01
main at 3c0ae58. Journey and Zen playable with local records and audio. Production build passed, 4 Vitest tests passed. Playwright passed including audio state, restart, settings persistence, collection, pause, Zen and streaming seeks to 200 km. 
Current phase is performance and visual iteration. Chromium uses SwiftShader. Next optimize overdraw, then improve biome differentiation, obstacle readability, capture actual screenshots and check audio output. No critical bug currently identified. Gate still open, no expansion yet.
Follow AGENTS.md. Run npm install if dependencies are missing, npm run test, npm run build, npm run dev then npm run qa and node bench.mjs from a second terminal. The dev-only ?qa query exposes inspectRun() and seek(distance) for browser QA.
