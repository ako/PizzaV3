# Simulation

<!-- mxcli-brain -->

Decisions anchored to the Simulation module. Loaded when Simulation is in play,
not otherwise.

## The engine is one Java thread that calls microflows by name, one transaction per order or courier. A scheduled event cannot tick every second, and one failure must not stop the others.

Anchors: `@Simulation.Engine_Start` · id `98a7e2` · 2026-12-30
