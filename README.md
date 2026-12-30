# Git Pizza MxDev (Mendix 11.18.0)

A demo pizza shop with an IDE look: browse the menu as "modules", configure a pizza, check out with a simulated
payment and follow the order through a simulated kitchen and delivery. There are no accounts, no real payments and no
real deliveries.

- Requirements: the 111 user stories at https://mxbench.mecowhy.dev/stories.html (tracked in `docs/brain/plan/`)
- Look and feel: the clickable prototype at https://gitpizza.mecowhy.dev

## Run it

```bash
./mxcli run --local --watch --detach --test-endpoint -p PizzaV3.mpr   # http://localhost:8080
./mxcli test tests/ -p PizzaV3.mpr --attach                           # unit tests against the running app, at speed 1
```

A new database fills itself with the seed data in `resources/seed/` on first start.

## Where things are

| Path | Content |
|---|---|
| `mdlsource/` | the scripts the model is built from, one folder per module |
| `mdlsource/ui/` | page templates; `tools/ui2mdl.py` turns them into scripts |
| `theme/web/gp/` | design tokens, components, fonts |
| `customwidgets/` | two small pluggable widgets (`pageBehavior`, `actionElement`) |
| `tests/` | microflow unit tests |
| `e2e/` | browser journeys and pixel comparison with the prototype |
| `FINDINGS.md` | surprises met while building, and how they were verified |
| `docs/project-map.md` | main flows and helper scripts, for whoever changes something |
| `docs/mdl-cheat-sheet.md` | traps met while writing MDL |
| `verify-baseline/` | findings the project already has; `./mxcli verify` reports only new ones |
| `tools/volume.sql` | fills a local test database with about 8,000 orders for measuring |
| `RUN/delivery-notes.md` | what a reviewer needs to know to try everything |

Modules depend on each other in one direction: Storefront → Simulation → Ordering → Catalog.

## Decisions

- Where a user story and the prototype disagree, the story wins; `e2e/README.md` lists the visible places.
- Guests never read carts, orders or payments directly. Microflows find them through the guest session and hand out view
  objects with ready-made texts, so the browser can neither guess an order nor calculate a price.
- Ordering does not know the simulation, so a real kitchen could take its place.
- The engine is one Java thread that calls microflows by name, one transaction per order or courier. One failure stops nothing else.

## Quality, measured 2026-12-30

| Check | Result |
|---|---|
| Mendix consistency check | 0 errors |
| Unit tests | 43 of 43 |
| Browser journeys | 34 of 34, and 2 in the `reset` project |
| Pixel comparison | 36 of 36 |
| Microflow coverage by the journeys | 161 of 193; 24 more run at startup or on a schedule |
| Security report | no high or medium finding open |
| Performance report, about 10,000 orders | 6,481 queries in 4.2 s of database time over 34 journeys |
| Demo reset | 96 s with about 10,000 orders; nothing moves in the kitchen meanwhile |
| Lint score | 66 of 100, no errors, 50 warnings |

The lint score was 22 before the findings were worked through. A part of the gain comes from `.claude/lint-config.yaml`,
which leaves out Marketplace modules and rules that contradict a decision of this project, each with its reason. What stays
open is mostly entity size (snapshots and view objects with many attributes) and missing business keys on child rows.
