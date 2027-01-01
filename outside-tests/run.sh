#!/bin/bash
# Runs the outside tests on one or more apps at the same time.
# usage: outside-tests/run.sh v3=http://127.0.0.1:8103/ v4=http://127.0.0.1:8104/
#        GREP=US-087 outside-tests/run.sh v3=http://127.0.0.1:8103/      only some stories
#        FILE=harder outside-tests/run.sh ...                              only one file
cd "$(dirname "$0")" || exit 1
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
for target in "$@"; do
    name=${target%%=*}; mkdir -p "results/$name"
    APP_URL=${target#*=} OUT="results/$name" playwright test ${FILE:-} --trace off ${GREP:+-g "$GREP"} > "results/$name/output.txt" 2>&1 &
done
wait
for target in "$@"; do echo "=== ${target%%=*}"; cat "results/${target%%=*}/output.txt"; done
