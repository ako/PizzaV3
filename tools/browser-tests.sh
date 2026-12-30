#!/bin/bash
# Runs the browser tests and prints only failures and totals.
# usage: tools/browser-tests.sh                    journeys, pixel comparison and reset
#        tools/browser-tests.sh journeys           one project: journeys, visual or reset
#        tools/browser-tests.sh journeys US-288    only tests whose title matches
cd "$(dirname "$0")/.." || exit 1
# A fresh app at speed 10: sessions of earlier runs would use up the six that the trial licence allows.
# KEEP_APP=1 skips this for a quick repeat of a few tests.
[ -n "$KEEP_APP" ] || tools/app.sh 10 || exit 1
# Use an installed Playwright when the project has none of its own.
[ -d e2e/node_modules ] || export NODE_PATH="$(npm root -g)"
runner=(npx --no-install playwright); command -v playwright > /dev/null && runner=(playwright)
args=(--trace off)
[ -n "$1" ] && args+=(--project="$1" --no-deps)
[ -n "$2" ] && args+=(-g "$2")
cd e2e || exit 1
"${runner[@]}" test "${args[@]}" > ../.mxcli/browser-tests.log 2>&1
result=$?
grep -E "^ +(✘|[0-9]+ (passed|failed|flaky|skipped|did not run))|Error:|not signed out" ../.mxcli/browser-tests.log | cut -c1-220
[ $result -eq 0 ] || echo "complete output: .mxcli/browser-tests.log"
exit $result
