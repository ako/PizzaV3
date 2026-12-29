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
