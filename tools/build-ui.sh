#!/bin/bash
# Generates the pages from mdlsource/ui/*.xml and applies them with the logic of the Storefront module.
# usage: tools/build-ui.sh            everything
#        tools/build-ui.sh menu cart  only scripts whose name contains one of the words
cd "$(dirname "$0")/.." || exit 1
python3 tools/ui2mdl.py > /dev/null || exit 1
files=(mdlsource/storefront/00-views.mdl mdlsource/ui/generated/00-placeholders.mdl)
for f in $(ls mdlsource/storefront/*.mdl | grep -v 00-views) $(ls mdlsource/ui/generated/*.mdl | grep -v 00-placeholders); do
  if [ $# -eq 0 ]; then files+=("$f"); continue; fi
  for word in "$@"; do [[ $f == *$word* ]] && files+=("$f") && break; done
done
for f in "${files[@]}"; do
  if ! ./mxcli check "$f" -p PizzaV3.mpr > /tmp/check.$$ 2>&1; then echo "✗ $f"; sed 's/\x1b\[[0-9;]*m//g' /tmp/check.$$ | grep -vE '^\s*$|at Storefront|Using project|Checking|Validating|Note:' | cut -c1-420 | head -${LINES_MAX:-25}; rm -f /tmp/check.$$; exit 1; fi
  ./mxcli exec "$f" -p PizzaV3.mpr > /tmp/check.$$ 2>&1 || { echo "✗ exec $f"; tail -8 /tmp/check.$$ | cut -c1-600; rm -f /tmp/check.$$; exit 1; }
done
rm -f /tmp/check.$$
echo "applied ${#files[@]} scripts"
