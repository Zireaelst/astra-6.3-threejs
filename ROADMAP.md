# AFTERLIGHT roadmap

## Completed
1. **Movement and world** — fixed-step running, steering, sprint, jump, double jump, slide, vault, dive, glide, wall contact and kick-off, buffered inputs and forgiving recovery.
2. **Presentation** — seeded rolling chunks, reusable meshes, player-relative coordinates, stylized traveler, dynamic cloth, camera, adaptive Web Audio, skies and weather. The Forgotten Valley, Luminous Forest, Crimson Expanse, Frostbound Peaks, Celestial Ruins and Endless Ocean.
3. **Player systems** — Journey, Zen, records, discoveries, cloak unlocks, adjustable settings, remapping, controller input and PNG Photo Mode. The initial three-world gate was recorded in NIGHT_REPORT.md before beginning DUNES.
4. **Expansion** — separate slope, contact and drift physics, natural jumps, airborne rotations, landing chains, charge, board tracks, spray and Zen Surf. Golden Dunes, Canyon of Giants, Buried Kingdom, Moonlit Desert, Glass Sea and Eternal Storm.
5. **Challenge** — Daily Run with UTC routes, finish bonus and a separate personal best.
6. **Engineering and delivery** — automated simulation and browser checks, long-run profiling, visual gallery, relative build paths and local static ZIP packaging.

7. **Verification** — six-region continuous runs, archive validation, Chromium and WebKit launch and controller simulation.

8. **Regression** — full-length production daily race, saved score on reload, remapped inputs and simulated gamepad tests, quality changes, and extended retention sampling.

9. **Second polish pass** — measured route sweeps, instanced hazard inlays and pickups, sky occlusion, bounded terrain uploads, wall steering recovery, steady pause framing, seeded opening hints, menu focus, distance-based trails, switch landings four musical verses and Photo Mode rail clearance.

## In progress
- Local owner review candidate. No active implementation blocker.

## Planned
- Compare camera, keyboard and controller response with playtest feedback. Target reductions in Forest and Canyon frame times where representative hardware shows sustained drops.
- Collect listening and gameplay feedback on the longer score and paired chevrons. Evaluate environmental variation from additional seeds before adding more regions.
- Repeat the WebKit smoke test in native Safari and verify Firefox on a host where its profile opens.

## Blocked
- The local Playwright Firefox process cannot open a fresh profile. Chromium and WebKit were both verified.
- Real GPU profiling, physical controller testing and listening checks require access to the relevant hardware. This leaves the 60 FPS hardware target unverified.
- Remote publication requires explicit owner authorization.

## December 14 update
Completed the faster runner, athletic stride, cloth clearance, sunset trail treatment and adaptive Medium display. Planned follow-up includes high refresh rate review and record comparability.
