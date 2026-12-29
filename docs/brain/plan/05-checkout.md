# Slice: 05-checkout

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-092 Empty-cart redirect (Must)

Anchors: `@Storefront.Checkout` · id `17c45d` · 2026-12-29

As a guest, I want to be sent back to the menu if I open checkout with an empty cart, so that I never see a broken checkout. 1 acceptance criteria: mxbench stories page, US-092.

## US-094 Coupon re-check for the order type (Must)

Anchors: `@Storefront.Checkout` · id `1d3c35` · 2026-12-29

As a guest, I want the coupon to be checked again when I choose delivery or pickup, so that I see the real discount before paying. 3 acceptance criteria: mxbench stories page, US-094.

## US-087 Order summary and total (Must)

Anchors: `@Storefront.Checkout` · id `253325` · 2026-12-29

As a guest, I want to see a complete breakdown of what I will pay before I place the order, so that there are no surprises. 6 acceptance criteria: mxbench stories page, US-087.

## US-093 Pickup details (Should)

Anchors: `@Storefront.Checkout` · id `3649ee` · 2026-12-29

As a guest ordering pickup, I want to see where and roughly when I can collect my order, so that I can plan my walk to the store. 2 acceptance criteria: mxbench stories page, US-093.

## US-081 Choose delivery or pickup (Must)

Anchors: `@Storefront.Checkout` · id `81dc7e` · 2026-12-29

As a guest, I want to choose delivery or pickup, so that I get my pizza the way that suits me. 3 acceptance criteria: mxbench stories page, US-081.

## US-091 Place the order (`Execute Order --force`) (Must)

Anchors: `@Storefront.Checkout` · id `93e4bb` · 2026-12-29

As a guest, I want to place the order with one button once everything is valid, so that the kitchen starts as soon as my payment is through. 5 acceptance criteria: mxbench stories page, US-091.

## US-082 Enter a delivery address (`.env` variables) (Must)

Anchors: `@Storefront.Checkout` · id `a37299` · 2026-12-29

As a guest, I want to enter my delivery address in clear fields, so that the courier finds me. 5 acceptance criteria: mxbench stories page, US-082.

## US-097 Delivery preview map (Could)

Anchors: `@Storefront.Checkout` · id `b05b8b` · 2026-12-29

As a guest, I want a small map preview of the route from the store to my ZIP code, so that I feel the delivery is real. 2 acceptance criteria: mxbench stories page, US-097.

## US-085 Contact details (Must)

Anchors: `@Storefront.Checkout` · id `b35c8d` · 2026-12-29

As a guest, I want to give my name, email and phone, so that the store and courier can reach me and I can look up my order later. 4 acceptance criteria: mxbench stories page, US-085.

## US-086 Courier tip (Must)

Anchors: `@Storefront.Checkout` · id `c42d7c` · 2026-12-29

As a guest ordering delivery, I want to add a tip for the courier, so that I can reward good service. 4 acceptance criteria: mxbench stories page, US-086.

## US-089 Minimum delivery order (Must)

Anchors: `@Storefront.Checkout` · id `cdf5b2` · 2026-12-29

As the store, I want delivery orders to reach a minimum subtotal, so that small orders are picked up instead. 3 acceptance criteria: mxbench stories page, US-089.

## US-088 Delivery fee (Must)

Anchors: `@Storefront.Checkout` · id `dee785` · 2026-12-29

As a guest, I want to see when delivery is free and why, so that I can decide whether to add more or use a coupon. 5 acceptance criteria: mxbench stories page, US-088.

## US-095 Item became unavailable during checkout (Must)

Anchors: `@Storefront.Checkout` · id `e94572` · 2026-12-29

As a guest, I want to be told if something in my order sold out while I was checking out, so that I am not charged for food the kitchen cannot make. 1 acceptance criteria: mxbench stories page, US-095.

## US-083 Delivery-zone check (Must)

Anchors: `@Storefront.Checkout` · id `eebf00` · 2026-12-29

As a guest, I want to know immediately whether the store delivers to my ZIP code, so that I do not complete a form for nothing. 5 acceptance criteria: mxbench stories page, US-083.
