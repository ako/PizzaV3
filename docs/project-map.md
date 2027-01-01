# Project map

Where things happen and how they hang together, so that a new session can start without reading everything.
What the model contains is not listed here, because mxcli answers that from the model itself:

| Question | Command |
|---|---|
| What is in a module? | `./mxcli -p PizzaV3.mpr -c "DESCRIBE STRUCTURE"` |
| What does one element look like? | `./mxcli describe microflow Ordering.Order_Place -p PizzaV3.mpr` |
| Who uses it? | `./mxcli refs Ordering.Order_Place -p PizzaV3.mpr` |
| Which requirement belongs to it? | `docs/brain/plan/`, or `./mxcli brain plan -p PizzaV3.mpr` |

Then read only the lines you need of the script it came from.

## Modules

They depend on each other in one direction: Storefront → Simulation → Ordering → Catalog.

| Module | Responsible for | Scripts |
|---|---|---|
| Catalog | products, options, recipes, coupons and zones; price and allergen rules; loading the seed data | `mdlsource/catalog/` |
| Ordering | guest session, cart, checkout rules, orders, payment, status changes, who may see an order | `mdlsource/ordering/` |
| Simulation | the clock, kitchen, couriers, other customers, demo data and its reset | `mdlsource/simulation/` |
| Storefront | pages, and the view objects with ready-made texts they show; no business rules | `mdlsource/storefront/` for logic, `mdlsource/ui/` for pages |

## Main flows

| Flow | Path |
|---|---|
| A page opens | page microflow `<Screen>_Get` → `<Screen>_Fill` puts ready-made texts in a view object; open pages repeat `<Screen>_Refresh` |
| Price of a pizza | `Catalog.Build_Recalculate`; every screen uses it, nothing calculates a price by itself |
| Totals of a cart or order | `Ordering.Totals_Calculate` |
| Place an order | `Storefront.Checkout_Submit` → `Ordering.Order_Place` → payment sheet, which asks for the result every second |
| An order moves on | `Simulation.Engine_Start` (Java thread, every second) → `Order_Advance` → `Ordering.Order_ChangeStatus` |
| Every status change | only through `Ordering.Order_ChangeStatus`, after `Ordering.Order_Lock`; the one exception is `Simulation.SeedOrder_BuildTimeline`, which writes the demo orders |
| Who is the visitor | `Ordering.Session_Get`; an order is only found through that session or its token |
| Start and reset | `Simulation.App_AfterStartup`, `Simulation.Demo_Reset` |

## Pages and look

1. Edit the template in `mdlsource/ui/*.xml`. `mdlsource/ui/generated/` is output; never edit it.
2. `tools/build-ui.sh menu cart` generates and applies only the scripts with these words in their name; without words it does all (about 50 s).
   The head of `tools/ui2mdl.py` explains the template language.

| Place | Content |
|---|---|
| `theme/web/gp/` | design tokens, components and screens; class names start with `g-` |
| `theme/web/js/app-frame.js` | what the Mendix client does not offer: error page, offline messages, closing the standard error box, field messages for screen readers, queue for quick presses, focus |
| `customwidgets/` | source of the two own widgets; the built `.mpk` files are in `widgets/` |

## Checking a change

| Script | Use |
|---|---|
| `./mxcli verify` | the standard step, see `CLAUDE.md` |
| `tools/app.sh [speed]` | (re)starts the app; also ends all sessions |
| `tools/browser-tests.sh [journeys\|visual\|reset] [filter]` | journeys and pixel comparison on a freshly started app at speed 10; `KEEP_APP=1` skips the restart |
| `outside-tests/run.sh name=url` | stories tested only through the browser, to compare this app with others built from the same stories; see its README |
| `tools/visual-diff.py [filter]` | after a failed comparison: expected, actual and difference side by side in one picture |

Before writing MDL, read `docs/mdl-cheat-sheet.md`. Surprises about the platform are in `FINDINGS.md`.
