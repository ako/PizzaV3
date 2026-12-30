# Ordering

<!-- mxcli-brain -->

Decisions anchored to the Ordering module. Loaded when Ordering is in play,
not otherwise.

## Guests never read carts, orders or payments directly. Microflows find them through the guest session and hand out view objects with ready-made texts, so the browser can neither guess an order nor calculate a price.

Anchors: `@Ordering.GuestSession`, `@Storefront.TrackView` · id `19d6b5` · 2026-12-30

## Modules depend on each other in one direction: Storefront, Simulation, Ordering, Catalog. Ordering must not know the simulation, so that a real kitchen could replace it.

Anchors: `@Ordering.CustomerOrder` · id `b7a8ff` · 2026-12-30
