# Slice: 15-errors

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-287 Connection lost or refresh failure (Must)

Anchors: `@Storefront.Tracking` · id `2d9abc` · 2026-12-29

As any user of a live screen, I want to know when updates stopped arriving, so that I do not trust stale data. 3 acceptance criteria: mxbench stories page, US-287.

## US-282 Unexpected error (500) (Must)

Anchors: `@Storefront.ServerError` · id `366f31` · 2026-12-29

As any user, I want a calm message and a retry when something breaks, so that I am not stuck. 3 acceptance criteria: mxbench stories page, US-282.

## US-286 Session expiry (Must)

Anchors: `@Storefront.Visit_Compare` · id `558e2b` · 2026-12-29

As a guest, I want to be told when my session expired and my cart was lost, so that I know why the cart is empty and how to find my order again. 1 acceptance criteria: mxbench stories page, US-286.

## US-289 No technical details exposed (Must)

Anchors: `@Storefront.NotFound` · id `5f6a7b` · 2026-12-29

As the owner, I want error texts to stay in the theme and free of internals, so that the app looks professional and does not leak implementation details. 3 acceptance criteria: mxbench stories page, US-289.

## US-281 Page not found (404) (Must)

Anchors: `@Storefront.NotFound` · id `949dc8` · 2026-12-29

As any visitor, I want a clear, on-brand page when something does not exist, so that I can get back on track. 5 acceptance criteria: mxbench stories page, US-281.

## US-288 Busy states and double-submit protection (Must)

Anchors: `@Storefront.Checkout` · id `972397` · 2026-12-29

As any user, I want buttons to show that they are working and to ignore a second click, so that I never create two orders or two refunds. 4 acceptance criteria: mxbench stories page, US-288.

## US-284 Field validation messages (Must)

Anchors: `@Storefront.Checkout` · id `b832d0` · 2026-12-29

As any user filling in a form, I want each error next to the field that caused it, so that I can fix it quickly. 5 acceptance criteria: mxbench stories page, US-284.

## US-285 Conflicting change by someone else (Must)

Anchors: `@Storefront.Tracking` · id `c120cc` · 2026-12-29

As a guest, I want to be told when my order changed just before my action (by the simulator or in another browser tab), so that nothing is done twice. 3 acceptance criteria: mxbench stories page, US-285.
