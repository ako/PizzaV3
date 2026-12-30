# Slice: 14-simulation

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-273 Housekeeping of old simulated orders (Must)

Anchors: `@Simulation.Demo_Housekeeping` · id `3b9b18` · 2026-12-29

As the owner, I want old simulated orders to be removed automatically, so that a demo instance running for weeks stays fast and readable. 4 acceptance criteria: mxbench stories page, US-273.

## US-271 Live log lines for every step (Must)

Anchors: `@Simulation.Order_Advance` · id `639b35` · 2026-12-29

As a guest, I want every step of my order to be written to its log in terminal style, so that the pipeline is transparent. 5 acceptance criteria: mxbench stories page, US-271.

## US-270 Reset the demo (Must)

Anchors: `@Simulation.Demo_Reset` · id `79aa6e` · 2026-12-29

As the owner, I want the demo data to be restored to the initial state automatically, so that every test run and every demo day starts from the same, complete dataset. 7 acceptance criteria: mxbench stories page, US-270.

## US-265 Order traffic generator (Must)

Anchors: `@Simulation.Traffic_Spawn` · id `ca2a64` · 2026-12-29

As a guest watching the demo, I want simulated customers to keep ordering, so that the kitchen, the couriers and the home page KPIs are always busy. 6 acceptance criteria: mxbench stories page, US-265.

## US-272 Simulated pickup arrival (Must)

Anchors: `@Simulation.Order_Advance` · id `f8599e` · 2026-12-29

As a guest who ordered pickup, I want a simulated customer arrival to complete pickup orders, so that pickup orders finish without anyone operating the store. 3 acceptance criteria: mxbench stories page, US-272.
