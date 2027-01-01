# Outside tests

Stories tested from the outside, to compare apps that were built from the same
[111 stories](https://mxbench.mecowhy.dev/stories.html). An agent that tests its own work decides for itself
what is enough; these tests are the same for every app, whatever tool or agent built it.

## Run

Start each app at normal speed on a **fresh database**, then:

```bash
outside-tests/run.sh v3=http://127.0.0.1:8103/ v4=http://127.0.0.1:8104/       # several apps at the same time
GREP=US-087 outside-tests/run.sh v3=http://127.0.0.1:8103/                      # one story
```

It takes about ten minutes, also for three apps together. Playwright must be installed. Each app gets
`results/<name>/score.json` and `output.txt`; screenshots of failures are in `results/<name>/artifacts/`.

## Rules for these tests

1. **Only the browser.** They use the labels, prices and texts that the stories and the prototype prescribe: no class names,
   addresses, database or model. One exception: a test signs out at the end, because a trial licence admits six sessions.
2. **Every expectation comes from a story.** What one of the apps happens to do is never the norm.
3. **A visitor's pace.** Nothing is clicked in the first second of a page, and prices are awaited before a pizza is added.
4. **Keep them away from the agents that build.** An agent that knows the tests builds towards them.

## Results

| Result | Meaning |
|---|---|
| met | the criterion works |
| other wording | it works, but a text that the story quotes reads differently |
| unstable | failed first, passed at the second attempt |
| not met | failed twice |

"Pressed again" counts clicks that the app ignored and a visitor would have to repeat.
A failure is a reason to look, not a verdict: open the screenshot before blaming the app.

## The stories

| Area | Stories |
|---|---|
| Menu and pizza | US-027 search, US-028 quick add, US-042 size, US-047 allergens |
| Cart and checkout | US-063 quantity, US-067 coupon messages, US-083 delivery zone, US-087 totals, US-089 delivery minimum |
| Order | US-104 declined card, US-110 confirmation, US-129 rollback, US-133 lookup by number and email |
| Robustness | US-287 lost connection, US-288 double clicks |

Together 61 criteria, 4 on average per story, with at least one negative case for each story that has one.

`stories/harder.spec.js` adds 22 criteria that are easy to miss (run only these with `FILE=harder`):

| Area | Criteria |
|---|---|
| Phone | a complete order, no sideways scrolling at 320 pixels, price bar in view, resizing keeps what was entered |
| Slow or broken connection | quick changes, double click on the order button, connection dropped while a page loads |
| Two tabs or computers | rollback and retry in two tabs, tracking link, altered tracking link |
| Less common rules | third failed payment, gateway timeout, coupon replaced or paused, pickup and back, five extras, merging lines, checkout errors, back button, sixth lookup |

## First measurement, 1 January 2027

| App | Commit | Met | Other wording | Unstable | Not met |
|---|---|---|---|---|---|
| PizzaV3 | b5d7f20 | 61 | 0 | 0 | 0 |
| PizzaV4 | 5b4d3b6 | 56 | 5 | 0 | 0 |
| PizzaV5 | a81decf | 60 | 0 | 1 | 0 |

In the complete run before it PizzaV3 had two unstable results, both a lost click that is now repeated and counted, and PizzaV5 none.

Do the tests notice faults? Seven wrong values were planted in the database of PizzaV5 (a price, an extra's price, a distance,
a coupon percentage, an expiry date, a sold-out mark and a product name): all seven were found.

## What they do not measure

Looks, speed, security below the screen, maintainability, and the criteria of most other stories.
They were written by the agent that built PizzaV3, from the story texts; the wording of some checks was widened after
seeing that another app said the same thing differently.
