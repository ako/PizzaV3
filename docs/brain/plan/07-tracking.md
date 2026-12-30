# Slice: 07-tracking

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-126 Simulated map with the courier (Must)

Anchors: `@Storefront.Tracking` · id `1d3f5c` · 2026-12-29

As a guest, I want to see the courier moving towards me on a map, so that delivery feels real and I can judge the remaining time. 6 acceptance criteria: mxbench stories page, US-126.

## US-135 `./track.log` navigation target (Must)

Anchors: `@Storefront.Track_Open` · id `33f33b` · 2026-12-29

As a guest, I want the "track" navigation item to take me straight to the most relevant order, so that I need no extra clicks. 2 acceptance criteria: mxbench stories page, US-135.

## US-133 Look up an order by number and email (Must)

Anchors: `@Storefront.Track_Lookup` · id `371c80` · 2026-12-29

As a guest who lost the tracking link, I want to find my order with its number and my email, so that I can still track it. 4 acceptance criteria: mxbench stories page, US-133.

## US-122 Pipeline stepper (Must)

Anchors: `@Storefront.Tracking` · id `43580c` · 2026-12-29

As a guest, I want to see my order as five pipeline stages, so that I understand at a glance how far it is. 5 acceptance criteria: mxbench stories page, US-122.

## US-125 ETA countdown (Must)

Anchors: `@Storefront.Tracking` · id `534900` · 2026-12-29

As a hungry customer, I want a countdown to delivery or pickup, so that I know when to expect my pizza. 4 acceptance criteria: mxbench stories page, US-125.

## US-131 Cancelled order display (Must)

Anchors: `@Storefront.Tracking` · id `621115` · 2026-12-29

As a guest, I want to understand why my order was cancelled and whether I was refunded, so that I know what happened to my money. 4 acceptance criteria: mxbench stories page, US-131.

## US-129 Roll back (cancel) a queued order (Must)

Anchors: `@Storefront.Tracking` · id `6e500c` · 2026-12-29

As a guest, I want to cancel my order while the kitchen has not started it, so that I can change my mind and get my money back. 5 acceptance criteria: mxbench stories page, US-129.

## US-124 Automatic refresh (Must)

Anchors: `@Storefront.Tracking` · id `82e728` · 2026-12-29

As a guest, I want the tracking page to update by itself, so that I never have to reload. 3 acceptance criteria: mxbench stories page, US-124.

## US-137 Completed order view (Must)

Anchors: `@Storefront.Tracking` · id `9e3829` · 2026-12-29

As a guest whose pizza arrived, I want the tracking page to confirm completion and offer the receipt, so that the journey ends cleanly. 4 acceptance criteria: mxbench stories page, US-137.

## US-132 Pickup tracking (Must)

Anchors: `@Storefront.Tracking` · id `a63cb2` · 2026-12-29

As a guest who chose pickup, I want to know exactly when to come to the store, so that my pizza is hot when I arrive. 3 acceptance criteria: mxbench stories page, US-132.

## US-134 Invalid tracking link (Must)

Anchors: `@Storefront.Tracking` · id `ac6b1c` · 2026-12-29

As a guest with a broken or outdated link, I want a clear message and a way forward, so that I am not left on an empty page. 2 acceptance criteria: mxbench stories page, US-134.

## US-121 Open the tracking page (Must)

Anchors: `@Storefront.Tracking` · id `b751ea` · 2026-12-29

As a guest, I want to open the tracking page of my order from wherever I am, so that I can follow it at any time. 4 acceptance criteria: mxbench stories page, US-121.

## US-130 Rollback rejected after baking starts (Must)

Anchors: `@Storefront.Tracking` · id `bdcdb2` · 2026-12-29

As the store, I want guests not to be able to cancel food that is already being made, so that we do not waste it. 4 acceptance criteria: mxbench stories page, US-130.

## US-128 Order summary and receipt link (Must)

Anchors: `@Storefront.Tracking` · id `d4083f` · 2026-12-29

As a guest, I want to see what I ordered and what I paid on the tracking page, so that I can check it at a glance. 2 acceptance criteria: mxbench stories page, US-128.

## US-127 Courier and oven information (Must)

Anchors: `@Storefront.Tracking` · id `de0c9c` · 2026-12-29

As a guest, I want to know which oven bakes my pizza and which courier brings it, so that the process feels personal. 3 acceptance criteria: mxbench stories page, US-127.

## US-123 Live order log (`bash — track.log`) (Must)

Anchors: `@Storefront.Tracking` · id `eb93a8` · 2026-12-29

As a developer-customer, I want to watch my order's log like a build log, so that the wait is entertaining and transparent. 4 acceptance criteria: mxbench stories page, US-123.

## US-136 Lookup abuse protection (Should)

Anchors: `@Storefront.Lookup_IsBlocked` · id `fadaca` · 2026-12-29

As the store, I want repeated failed lookups to be slowed down, so that nobody can guess other people's orders. 2 acceptance criteria: mxbench stories page, US-136.

## Failed order lookups count per session (US-136) and also per order number and per email across sessions, so that a new session gives no new attempts. A success does not reset the count.

Anchors: `@Ordering.Lookup_IsRefused` · id `d1c43c` · 2026-12-30
