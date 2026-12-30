# Slice: 02-menu

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-030 Allergen and nutrition info for pizzas (Must)

Anchors: `@Storefront.Item_Info` · id `012fdb` · 2026-12-29

As a guest with a food allergy, I want to see a pizza's allergens, diet flags and calories before configuring it, so that I can choose safely. 4 acceptance criteria: mxbench stories page, US-030.

## US-033 Dietary quick filter (Could)

Anchors: `@Storefront.Menu` · id `0ac1b0` · 2026-12-29

As a vegetarian or vegan guest, I want to filter the menu by diet, so that I only see items I can eat. 4 acceptance criteria: mxbench stories page, US-033.

## US-031 Sold-out products (Must)

Anchors: `@Storefront.Home` · id `39cd91` · 2026-12-29

As a guest, I want to see which items are sold out today, so that I do not try to order something the kitchen cannot make. 4 acceptance criteria: mxbench stories page, US-031.

## US-034 Menu loading state (Should)

Anchors: `@Storefront.Menu` · id `3ff147` · 2026-12-29

As a guest on a slow connection, I want to see that the menu is loading, so that I do not think the page is broken. 2 acceptance criteria: mxbench stories page, US-034.

## US-021 Home hero and terminal intro (Must)

Anchors: `@Storefront.Home` · id `527b52` · 2026-12-29

As a first-time guest, I want a striking landing page that explains the concept in one look, so that I understand what Git Pizza MxDev is and start ordering. 5 acceptance criteria: mxbench stories page, US-021.

## US-024 Live build status of my active order on the home page (Must)

Anchors: `@Storefront.Home` · id `5ee702` · 2026-12-29

As a guest with an order in progress, I want to see its pipeline on the home page, so that I know its state without opening the tracking page. 6 acceptance criteria: mxbench stories page, US-024.

## US-026 Ingredients shown as a code block (Must)

Anchors: `@Storefront.Home` · id `611cf4` · 2026-12-29

As a developer-customer, I want each pizza's ingredients written as a small code snippet, so that the menu speaks my language while staying readable. 4 acceptance criteria: mxbench stories page, US-026.

## US-027 Menu search (`grep`) (Must)

Anchors: `@Storefront.Menu` · id `69bfa4` · 2026-12-29

As a guest, I want to search the whole menu by name, dish or ingredient, so that I find what I am craving fast. 7 acceptance criteria: mxbench stories page, US-027.

## US-032 Terminal Debugger cart panel (desktop menu) (Must)

Anchors: `@Storefront.Menu` · id `6da4b3` · 2026-12-29

As a guest on desktop, I want a live cart summary next to the menu, so that I see what I have added without opening the cart. 5 acceptance criteria: mxbench stories page, US-032.

## US-023 Live demo KPIs on the home page (Must)

Anchors: `@Storefront.Home` · id `71e60d` · 2026-12-29

As a visitor watching the demo, I want a few live numbers about today's operation on the home page, so that I can see the simulated business is running. 6 acceptance criteria: mxbench stories page, US-023.

## US-029 Item info for sides, drinks and desserts (Must)

Anchors: `@Storefront.Item_Info` · id `8ebf6e` · 2026-12-29

As a guest, I want to open the details of a side, drink or dessert, so that I can read its description, serving, allergens and calories before adding it. 6 acceptance criteria: mxbench stories page, US-029.

## US-025 Category tabs and product cards (Must)

Anchors: `@Storefront.Menu` · id `9cc610` · 2026-12-29

As a guest, I want to browse the menu by category with clear, appetizing cards, so that I can compare items and prices quickly. 8 acceptance criteria: mxbench stories page, US-025.

## US-028 Quick add (`+ import`) (Must)

Anchors: `@Storefront.Home` · id `ae2652` · 2026-12-29

As a guest, I want to add an item with its default configuration in one click, so that ordering a favorite is fast. 6 acceptance criteria: mxbench stories page, US-028.

## US-022 Featured modules carousel (Must)

Anchors: `@Storefront.Home` · id `f96c27` · 2026-12-29

As a guest, I want to see the house favorites on the home page, so that I can pick a great pizza without browsing the whole menu. 5 acceptance criteria: mxbench stories page, US-022.
