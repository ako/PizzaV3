# Delivery notes

For whoever reviews or runs Git Pizza MxDev.

## Start

```bash
./mxcli run --local --watch --detach -p PizzaV3.mpr     # needs PostgreSQL on 127.0.0.1:5432, user mendix, database pizzav3
./mxcli run wait -p PizzaV3.mpr                         # then open http://localhost:8080
```

An empty database fills itself with the seed data. The shop has no accounts: every visitor is an anonymous guest.

## Settings

All are constants; override one for a single run with `--constant Module.Name=value`.

| Constant | Default | Meaning |
|---|---|---|
| `Simulation.SpeedFactor` | 1 | 10 makes kitchen, courier and payment ten times faster (an order is delivered in about 40 seconds) |
| `Simulation.ResetOnStartup` | false | true replaces all data by the seed at every start |
| `Simulation.EngineEnabled` | true | false stops the kitchen and the traffic |
| `Simulation.TrafficIntervalSeconds` | 120 | seconds between simulated orders |
| `Simulation.MaxOpenSimulatedOrders` | 8 | ceiling for simulated orders that are open |
| `Simulation.RetentionHours` | 24 | how long finished simulated orders are kept |
| `Ordering.*`, `Catalog.*` | see model | prices, limits and lookup protection |

The demo data resets itself every day. To reset now: `delete from "simulation$simstate";` in the local database and restart.

The random payment failure rate is fixed at 0 % (US-112). Only the test cards 0002, 9995 and 0005 fail.

## The page for an unexpected error (US-282)

Open any page, then break the database under it and go on:

```sql
ALTER TABLE "catalog$product" RENAME TO "catalog$product_away";   -- open the menu: ERROR 500 // SEG_FAULT with an INCIDENT_ID
ALTER TABLE "catalog$product_away" RENAME TO "catalog$product";   -- RETRY_DEPLOYMENT brings the menu back
```

The incident code stands in the server log as `INCIDENT_ID ERR-…`, next to the technical error. The page itself is at `/p/error`.

## Sessions (US-286)

A session stays alive while a tab is open and online, because open pages ask for changes every few seconds. After the last
tab is closed it ends after 10 minutes, the default of the Mendix runtime (`SessionTimeout`). A visitor who comes back later
gets a new session and is told when a filled cart was lost.

**Without a Mendix licence the runtime allows six sessions at a time.** A seventh visitor is refused until one ends. That is a
limit of the trial runtime, not of the app; a licensed environment does not have it.

## Before going to production

- Set the password of `MxAdmin` per environment.
- Security is at level Production with strict mode on. Guests can read nothing but published products and their own view objects;
  carts, orders and payments are reached through microflows that check the session.
- The role Administrator can read the data for support, without contact data, tokens and session keys. It has no pages of its own.
- Everything is simulated. The payment screen must not be connected to a real provider as it is.

## Known differences

- The handover repository that the stories refer to (business rules `BR-*`, text catalogue `TXT-*`, information model) could not be
  read. Rules and texts come from the story criteria that quote them and from the prototype.
- Where stories and prototype disagree the stories were followed; `e2e/README.md` lists the visible places.
