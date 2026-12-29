# Slice: 03-configurator

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-041 Open the configurator with the default configuration (Must)

Anchors: `@Storefront.Configurator` · id `0ea049` · 2026-12-29

As a guest, I want the configurator to open with the pizza exactly as listed on the menu, so that I only change what I care about. 4 acceptance criteria: mxbench stories page, US-041.

## US-043 Choose the crust (`core_kernel`) (Must)

Anchors: `@Storefront.Configurator` · id `28772b` · 2026-12-29

As a guest, I want to choose the crust, including gluten-free and stuffed options, so that the base suits my taste or diet. 5 acceptance criteria: mxbench stories page, US-043.

## US-052 Price breakdown (Should)

Anchors: `@Storefront.Configurator` · id `523e07` · 2026-12-29

As a price-conscious customer, I want to see how the unit price is made up, so that I understand every surcharge. 2 acceptance criteria: mxbench stories page, US-052.

## US-048 Live `manifest.json` preview (Must)

Anchors: `@Storefront.Configurator` · id `6acb9a` · 2026-12-29

As a developer-customer, I want to see my pizza as a live JSON manifest, so that the configuration feels like writing code and I can double-check every choice. 4 acceptance criteria: mxbench stories page, US-048.

## US-042 Choose the size (`scale_factor`) (Must)

Anchors: `@Storefront.Configurator` · id `6fb4dc` · 2026-12-29

As a guest, I want to choose Small, Medium or Large, so that the pizza fits my appetite and the price updates at once. 5 acceptance criteria: mxbench stories page, US-042.

## US-045 Add extra toppings (inject dependencies) (Must)

Anchors: `@Storefront.Configurator` · id `72b093` · 2026-12-29

As a guest, I want to add extra toppings up to the allowed number, so that I can build the pizza I want. 7 acceptance criteria: mxbench stories page, US-045.

## US-046 Remove default ingredients (unlink) (Must)

Anchors: `@Storefront.Configurator` · id `c647ad` · 2026-12-29

As a guest, I want to remove ingredients I do not like, for free, so that the pizza is made the way I want. 4 acceptance criteria: mxbench stories page, US-046.

## US-050 Edit a cart line in the configurator (Must)

Anchors: `@Storefront.Cart` · id `c7bb38` · 2026-12-29

As a guest, I want to change a pizza that is already in my cart, so that I do not have to delete and rebuild it. 4 acceptance criteria: mxbench stories page, US-050.

## US-049 Set quantity and add to cart (`Build & Deploy`) (Must)

Anchors: `@Storefront.Configurator` · id `c954db` · 2026-12-29

As a guest, I want to add my configured pizza to the cart in the quantity I need, so that I can continue ordering. 6 acceptance criteria: mxbench stories page, US-049.

## US-053 Phone layout with sticky price bar (Should)

Anchors: `@Storefront.Configurator` · id `db418c` · 2026-12-29

As a guest on a phone, I want the price and the add button always in reach while I scroll through the options, so that I can finish quickly. 3 acceptance criteria: mxbench stories page, US-053.

## US-047 Live allergens and diet flags (Must)

Anchors: `@Storefront.Configurator` · id `e30a54` · 2026-12-29

As a guest with dietary needs, I want allergens and vegetarian/vegan flags to update with every change, so that I know exactly what I am ordering. 8 acceptance criteria: mxbench stories page, US-047.

## US-051 Unavailable options and ingredients (Must)

Anchors: `@Storefront.Configurator` · id `e5d351` · 2026-12-29

As a guest, I want unavailable options to be visibly disabled, so that I never configure something the kitchen cannot make today. 4 acceptance criteria: mxbench stories page, US-051.

## US-044 Choose sauce and cheese (`base_layer`, `cheese_driver`) (Must)

Anchors: `@Storefront.Configurator` · id `e8aceb` · 2026-12-29

As a guest, I want to change the sauce and the cheese, so that I can make a white pizza, a vegan pizza or a richer one. 5 acceptance criteria: mxbench stories page, US-044.
