# Findings

Surprises met while building, and how each was verified.

| # | Finding | How verified |
|---|---|---|
| 1 | The handover repository named on the stories page was not available to this session. The app is built from the stories and the prototype only; business-rule codes (BR-*) are cited where the stories quote them. | access request declined |
| 2 | Data widgets are not allowed directly in a layout (CE6086), but a snippet holding them is. Header, sidebar and footer therefore live in snippets. | mxbuild on a probe page |
| 3 | Pluggable widget builds stop at an interactive "update dependencies?" prompt when react differs from Mendix 11.18's version. `package.json` pins react 19.3.0 / react-native 0.88.0; build with stdin closed. | build hung, then passed |
| 4 | The runtime's Jackson library is not on the compile classpath of Java actions. `com.mendix.thirdparty.org.json` is. | compile error, then passed |
| 5 | Unit tests roll back after each test, so seed data must come from the startup microflow, not from a first test. | 6 of 9 tests failed until the seed moved to startup |
| 6 | The prototype refers to `illustrations/no-results.png`, but its server answers with a web page instead of a picture. The screen shows the placeholder the prototype itself renders in that case. | inspected the downloaded file |
| 7 | Without a licence the runtime allows six sessions. `mx.session.destroySession()` does nothing in the React client; only the real logout request frees a session. The browser tests sign out in a `finally` block. | session count in the database after passing and failing tests |
| 8 | The parts of a page load at the same time, so the first requests of a new visitor may both create the session row. A Java action creates it in its own transaction, one at a time per user. | two rows for one user before, one after |
| 9 | Quick presses in the configurator lost changes: two requests at a time each send their own copy of the view object. A small queue in `theme/web/js/app-frame.js` replays a press after the running request. | five presses with 300 ms latency give the right price |
| 10 | An action pressed while offline disappears without any message in the client. A wrapper around `fetch` shows one. | journey US-287 |
| 11 | Intervals pause while the connection is lost, so an interval cannot notice that it is back. The check retries on its own and sends an event. | journey US-287 |
| 12 | Two answers that arrive together could open the confirmation twice. The view object is marked before the page opens. | journeys US-101 to US-110 |
| 13 | Escape pressed within a few milliseconds after a window opened was lost: React attaches a listener of `useEffect` only after the first paint. The `pageBehavior` widget now uses `useLayoutEffect`. An earlier change, which remembered the key until the close action was ready, treated the wrong cause. | caught with recorded events: the key came 11 ms after the window and nothing handled it. Journey US-029 sends the key in the instant the window appears; it fails with the old widget and passes with the new one |
| 14 | After opening a page the client puts the focus on the first link, which draws a focus ring nobody asked for. It is removed unless a key or the pointer was used just before. | pixel comparison |
| 15 | Unit tests run without a current user, so `$currentUser/Name` is empty. `Session_Get` then uses one session named background. | 10 tests failed, then passed |
| 16 | An anonymous user must not be able to pass the id of an unpublished product: `Item_Get` checks the status itself, because microflows here run without entity access. | security report |
| 17 | The pixel comparison put a region on whole pixels once; content that arrived later moved it by a fraction again, which made the footer one pixel taller. The region is now kept in place until the picture is taken. | a block of 20.4 px added above the footer: failed before, passes now |
| 18 | `mxcli test --local` that is stopped halfway, also with Ctrl-C, leaves its `MxTest` module and startup flow in the model and a build server on port 6544; the next run refuses to start. | stopped three times in a copy; repaired with `git checkout` and by ending the build server |
| 19 | The block between the `mxcli:begin` and `mxcli:end` markers in `CLAUDE.md` is written again at every session start. Text of the project belongs below it. | `mxcli init --sync-skills` replaced an edit |
| 20 | `CHANGE` sets the attributes of an object one by one: an expression further on already reads the new value of an attribute set before it. | unit test US-103: the line total was calculated with the reduced quantity |
| 21 | The pause after five failed lookups was kept on the session only, so a new browser session gave five new attempts, and a successful lookup of an own order did too. Failures now also count per order number and per email. The price: someone can make the lookup of one order wait ten minutes; its tracking link keeps working. | journey US-136 failed before and passes now |
| 22 | A request that is still under way when a session signs out stores that session again, although the logout answers 200. In the browser tests 2 of 18 sessions stayed open, until the six of the trial licence were used up and a page ended on the error page. The tests now stop new requests and wait half a second before they sign out. | sessions counted in the database during a complete run: at most 4 open, none left. Once three sessions stayed open right after a cold start of the app; not explained |
