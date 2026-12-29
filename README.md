# Git Pizza MxDev (Mendix 11.18.0)

A demo pizza shop with an IDE look: browse the menu as "modules", configure a pizza, check out with a simulated
payment and follow the order through a simulated kitchen and delivery. There are no accounts, no real payments and no
real deliveries.

- Requirements: the 111 user stories at https://mxbench.mecowhy.dev/stories.html (tracked in `docs/brain/plan/`)
- Look and feel: the clickable prototype at https://gitpizza.mecowhy.dev

## Run it

```bash
./mxcli run --local --watch --detach --test-endpoint -p PizzaV3.mpr   # http://localhost:8080
./mxcli test tests/ -p PizzaV3.mpr --attach                           # unit tests against the running app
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
| `RUN/delivery-notes.md` | what a reviewer needs to know to try everything |

Modules depend on each other in one direction: Storefront → Simulation → Ordering → Catalog.
