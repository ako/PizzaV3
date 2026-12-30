#!/bin/bash
# Starts the app, or restarts it when it runs; a restart also ends all sessions.
# usage: tools/app.sh        kitchen and couriers at normal speed; needed for the unit tests
#        tools/app.sh 10     ten times faster; meant for the browser tests
cd "$(dirname "$0")/.." || exit 1
./mxcli run stop -p PizzaV3.mpr > /dev/null 2>&1
./mxcli run --local --watch --detach --test-endpoint --constant Simulation.SpeedFactor="${1:-1}" -p PizzaV3.mpr | tail -1
./mxcli run wait -p PizzaV3.mpr | tail -1
