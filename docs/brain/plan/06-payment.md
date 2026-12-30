# Slice: 06-payment

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-108 Cancel the order before payment (Must)

Anchors: `@Storefront.Payment` · id `063b95` · 2026-12-29

As a guest whose payment failed, I want to cancel the order, so that I can change my cart or stop. 3 acceptance criteria: mxbench stories page, US-108.

## US-110 Order confirmation (`DEPLOYMENT SUCCESSFUL // 200 OK`) (Must)

Anchors: `@Storefront.Confirmation` · id `06b850` · 2026-12-29

As a guest, I want a satisfying confirmation with my order reference and ETA, so that I know the order is in and how to follow it. 7 acceptance criteria: mxbench stories page, US-110.

## US-112 Random payment failure rate (Must)

Anchors: `@Simulation.Payment_Decide` · id `14ca55` · 2026-12-29

As the simulator, I want the outcome of a payment to depend only on the chosen test card, so that every run of the demo and of the acceptance tests gives the same result. 3 acceptance criteria: mxbench stories page, US-112.

## US-106 Retry payment with another method (Must)

Anchors: `@Storefront.Payment` · id `1f11e4` · 2026-12-29

As a guest whose payment failed, I want to retry with another card or wallet, so that I can still get my pizza. 3 acceptance criteria: mxbench stories page, US-106.

## US-109 Abandoned failed payment expires (Must)

Anchors: `@Simulation.Order_Advance` · id `3457e6` · 2026-12-29

As the store, I want a failed payment that nobody retries to expire, so that the order list stays clean. 3 acceptance criteria: mxbench stories page, US-109.

## US-114 Simulated customers pay through the same gateway (Must)

Anchors: `@Simulation.Traffic_Spawn` · id `6d3435` · 2026-12-29

As a guest watching the demo, I want simulated orders to go through the same payment simulation as mine, so that the kitchen queue, the couriers and the home page KPIs show realistic activity. 2 acceptance criteria: mxbench stories page, US-114.

## US-102 Payment processing sheet (Must)

Anchors: `@Storefront.Payment` · id `91b6f3` · 2026-12-29

As a guest, I want to see that my payment is being processed, so that I wait instead of pressing the button again. 4 acceptance criteria: mxbench stories page, US-102.

## US-107 Third failure rolls the order back (Must)

Anchors: `@Storefront.Payment` · id `9805ca` · 2026-12-29

As the store, I want an order to be rolled back after three failed payments, so that unpaid orders do not pile up. 4 acceptance criteria: mxbench stories page, US-107.

## US-105 Gateway timeout (Must)

Anchors: `@Storefront.Payment` · id `a39d1b` · 2026-12-29

As a demo viewer, I want to see what happens when the payment gateway does not answer, so that the demo shows a realistic technical failure. 2 acceptance criteria: mxbench stories page, US-105.

## US-111 Simulated refund on cancellation (Must)

Anchors: `@Storefront.Tracking` · id `a967e0` · 2026-12-29

As a guest whose paid order was cancelled, I want to see that my money was refunded, so that I trust the shop. 4 acceptance criteria: mxbench stories page, US-111.

## US-103 Successful payment (Must)

Anchors: `@Storefront.Payment` · id `c3f7c5` · 2026-12-29

As a guest, I want a successful payment to send my order straight to the kitchen, so that baking starts right away. 6 acceptance criteria: mxbench stories page, US-103.

## US-101 Choose a payment method and demo test card (Must)

Anchors: `@Storefront.Checkout` · id `d4062d` · 2026-12-29

As a guest, I want to choose how I pay — and, in this demo, which outcome I want to see — without typing any card data, so that I can try success and failure safely. 5 acceptance criteria: mxbench stories page, US-101.

## US-104 Declined card or insufficient funds (Must)

Anchors: `@Storefront.Payment` · id `ee7001` · 2026-12-29

As a guest, I want a clear reason when my payment fails, so that I can pick another way to pay. 5 acceptance criteria: mxbench stories page, US-104.

## US-113 Retry or cancel from the tracking page (Must)

Anchors: `@Storefront.Tracking` · id `effd00` · 2026-12-29

As a guest who closed the payment sheet, I want to finish or cancel a failed payment from the tracking page, so that I am never stuck. 4 acceptance criteria: mxbench stories page, US-113.

## Paying an order takes only the ordered items out of the cart; what the guest added after placing it stays. US-103 says the cart is emptied, which still holds when nothing was added.

Anchors: `@Ordering.Cart_RemoveOrdered` · id `717a1b` · 2026-12-30
