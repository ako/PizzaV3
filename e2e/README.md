# Browser tests

Playwright tests in three projects:

| Project | What it proves |
|---|---|
| `journeys` | 32 user journeys; the title of each names its stories |
| `visual` | 36 page and width combinations equal the prototype pixel by pixel (1440, 834 and 390 px wide) |
| `reset` | a failing database, and a scheduled reset of the demo data under an open screen; runs last, because it ends every session |

## Run them

```bash
cd e2e && npm install && npx playwright install chromium && cd ..   # once, unless Playwright is installed already
tools/browser-tests.sh                                              # starts the app, runs everything; or: journeys, visual, reset, and a filter
```

After a failed pixel comparison, `tools/visual-diff.py` puts all differences in one picture.

The journeys expect the seed data and read a few facts from the local database (`PGHOST`, `PGUSER`, `PGPASSWORD`,
`PGDATABASE`; default `mendix` / `pizzav3` on 127.0.0.1).

**Sessions.** Without a licence the Mendix runtime allows six sessions at a time. The tests use three workers and sign
out at the end, also after a failure. If pages start to land on `/p/error`, restart the app: that ends all sessions.

## Pixel comparison

`visual/pages.js` lists the regions. `visual/capture-prototype.js [url]` photographs them in the prototype and writes
`visual/reference/`; `visual/visual.spec.js` photographs the same regions in the app. A region passes when at most 0.2 %
of its pixels differ, which leaves room for anti-aliasing only.

Compared are regions, not whole pages, because the pages also contain moving parts (clock, queue, figures) and places
where the stories ask for something else than the prototype shows. The stories won in these places:

| Place | Prototype | App | Story |
|---|---|---|---|
| Options without surcharge | "included" | `$0.00`; at 834 px that text no longer wraps, so that row is 18 px lower | US-043 |
| Simulated map | no route line, ZIP as label of the destination | route line, first address line as label | US-126 |
| Order button | without amount | shows the total | US-091 |
| Labels of the summary | other wording | `SUBTOTAL_PAYLOAD`, `EXEC_TOTAL` and so on | US-087 |

## Reports

The fixture writes a journey log when `MXCLI_JOURNEY_LOG` is set, so mxcli can match server spans with journeys:

```bash
./mxcli run --local --detach --test-endpoint --trace-otlp http://127.0.0.1:4318 --constant Simulation.SpeedFactor=10 -p PizzaV3.mpr
./mxcli report performance -p PizzaV3.mpr -o performance.html --journeys-cmd 'cd e2e && npx playwright test --trace off --project=journeys --workers=1'
./mxcli report tests       -p PizzaV3.mpr -o tests.html       --journeys-cmd 'cd e2e && npx playwright test --trace off --project=journeys --workers=1'
```

`tools/volume.sql` first multiplies the orders to about 8,000.
