# Remaining work

## Autonomous tasks
1. Finish browser soak and recheck the quality gate. Add coverage for keyboard remapping and settings. Keep frame costs and inputs stable at biome boundaries.
2. Make held movement feel consistent across pause, jump and landing. Improve turn anticipation, speed feedback and transition geometry when evidence warrants.
3. Review camera interactions near the margins and at maximum jump height. Check at 4:3, 16:9 and ultrawide.
4. If the base gate passes, begin DUNES with separate board physics. See ROADMAP.md.

## Bugs
- No critical issue identified after the latest browser pass. Look for shoreline clipping at extreme bends and any scenery popping in at chunk boundaries.
- Vite warns about the size of the JS bundle. It contains the Three.js renderer. Assess splitting only if it improves launch time.

## Improvements
- Broader feedback for pickups, chains and discoveries. More varied curved paths, landmarks and region-specific particles.
- Photo Mode and additional control accessibility. Further biomes and optional challenges follow core quality.

## Human intervention required
- Nothing blocks local development. For hardware validation run npm install and npm run dev on a GPU-equipped desktop, open the printed URL, compare Medium and Low through a full biome cycle, and try a physical standard controller. Automated Chromium here uses SwiftShader and virtual input, so physical feel and hardware FPS remain unverified. This affects performance claims.
- Publishing requires explicit owner authorization. No push has been made. This blocks remote publication only.
