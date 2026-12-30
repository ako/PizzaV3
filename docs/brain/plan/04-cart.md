# Slice: 04-cart

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-071 Unavailable lines in the cart (Must)

Anchors: `@Storefront.Cart` · id `08969f` · 2026-12-29

As a guest, I want to be told when an item in my cart has become unavailable, so that I can fix my order before paying. 3 acceptance criteria: mxbench stories page, US-071.

## US-061 Review the cart (`MANIFEST.LOCK`) (Must)

Anchors: `@Storefront.Cart` · id `15e42d` · 2026-12-29

As a guest, I want to see every item in my cart with its configuration and price, so that I can check my order before paying. 6 acceptance criteria: mxbench stories page, US-061.

## US-067 Coupon validation messages (Must)

Anchors: `@Storefront.Cart` · id `3445c8` · 2026-12-29

As a guest, I want a precise reason when a coupon does not work, so that I know whether I can fix it. 5 acceptance criteria: mxbench stories page, US-067.

## US-073 Proceed to checkout (Must)

Anchors: `@Storefront.Cart` · id `42b450` · 2026-12-29

As a guest, I want to go from the cart to checkout, so that I can place my order. 2 acceptance criteria: mxbench stories page, US-073.

## US-065 Clear the cart (`rm -rf`) (Must)

Anchors: `@Storefront.Cart` · id `44c0d6` · 2026-12-29

As a guest, I want to empty the cart in one action, so that I can start over. 3 acceptance criteria: mxbench stories page, US-065.

## US-070 Delivery minimum and free-delivery hints (Must)

Anchors: `@Storefront.Cart` · id `6e8d00` · 2026-12-29

As a guest, I want to know whether my cart reaches the delivery minimum and free delivery, so that I can adjust it before checkout. 3 acceptance criteria: mxbench stories page, US-070.

## US-068 Remove or replace the coupon (Must)

Anchors: `@Storefront.Cart` · id `95ef41` · 2026-12-29

As a guest, I want to remove a coupon or try another, so that I can use the best one. 3 acceptance criteria: mxbench stories page, US-068.

## US-062 Empty cart state (Must)

Anchors: `@Storefront.Cart` · id `c72d5a` · 2026-12-29

As a guest, I want a helpful empty cart, so that I know what to do next. 2 acceptance criteria: mxbench stories page, US-062.

## US-072 Cart persistence in the guest session (Must)

Anchors: `@Storefront.Cart` · id `cb4933` · 2026-12-29

As a guest, I want my cart to survive page reloads and navigation in my browser session, so that I never lose items while I order. 2 acceptance criteria: mxbench stories page, US-072.

## US-063 Change the quantity of a line (Must)

Anchors: `@Storefront.Cart` · id `d25c7a` · 2026-12-29

As a guest, I want to change how many of an item I order, so that I do not have to add it again. 5 acceptance criteria: mxbench stories page, US-063.

## US-064 Remove a line (`rm`) (Must)

Anchors: `@Storefront.Cart` · id `d3d37c` · 2026-12-29

As a guest, I want to remove an item, so that I only pay for what I want. 2 acceptance criteria: mxbench stories page, US-064.

## US-069 Totals in the cart (Must)

Anchors: `@Storefront.Cart` · id `ee7944` · 2026-12-29

As a guest, I want to see the running totals in the cart, so that I know roughly what I will pay. 4 acceptance criteria: mxbench stories page, US-069.

## US-066 Apply a coupon (Must)

Anchors: `@Storefront.Cart` · id `f80ae8` · 2026-12-29

As a guest, I want to enter a coupon code, so that I get the discount I am entitled to. 4 acceptance criteria: mxbench stories page, US-066.
