# Roadmap
1. Completed — fixed step movement, seeded routes, forgiving collisions, flow and tests.
2. Completed — pooled landscape, animated traveler, camera, Valley, Forest and Expanse, transitions.
3. Completed — Journey and Zen menus, settings, records, unlocks and adaptive sound.
4. In progress — browser QA, extended runs, visual iteration, performance, captures and documentation.
5. In progress after base quality gate — DUNES. Share renderer, input, audio and saves. Build a separate slope simulation with carving, drift, board contact, airborne tricks, landings, boost and spray. Validate Golden Dunes and Canyon of Giants first, then Buried Kingdom, Moonlit Desert, Glass Sea, Eternal Storm and Zen Surf.
6. Planned after polish — Frostbound Peaks, Celestial Ruins, optional Ocean, photo tools, controller and accessibility improvements, daily challenges and wider QA.

## Expansion sequencing

After the gate, first test a downhill height field with continuous derivatives and a board simulation independent of the runner. Measure slope acceleration, carving response, braking drift, airtime, controlled spins, landing alignment, surface contact, natural launches and boost spending. Treat a failed landing as recoverable. Then integrate the shared renderer, audio, camera, controls and records. Verify that mode changes restore the original Journey and Zen experiences. Capture both expansion regions from the running build. Continue to prioritize base-game regressions ahead of new content.
