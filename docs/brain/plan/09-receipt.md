# Slice: 09-receipt

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-166 Order detail and receipt (`git show <hash>`) (Must)

Anchors: `@Storefront.Receipt` · id `7bfdbb` · 2026-12-29

As a guest, I want to open the full detail of my order, so that I can see exactly what I ordered and paid. 5 acceptance criteria: mxbench stories page, US-166.

## US-167 Print the receipt (Should)

Anchors: `@Storefront.Receipt` · id `8d8fe5` · 2026-12-29

As a guest who needs a receipt for expenses, I want to print it, so that I can hand it in. 2 acceptance criteria: mxbench stories page, US-167.
