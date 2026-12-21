#!/usr/bin/env bash
# The upgrade of an app to the rehearsal (plan T2.15, spec AC-8 and AC-10).
#
# The consumer-22 fixture's src/ in an Angular 22 shell, on angulux 22 from npm: built and tested.
# Then the rehearsal tarballs installed over it, and `ng update --migrate-only` run from the
# installed package, which is how `ng update @anguless/angulux` runs it. The result must be the
# fixture's expected tree, file for file, and must build and pass its test on 23. Last, the
# installed tree is searched for a PrimeTek package, and the install log for a peer warning.
#
# Usage: consumer.sh <directory of the rehearsal tarballs> <work directory>
set -euo pipefail
TARBALLS=$(cd "$1" && pwd)
WORK=$2
ROOT=$(git rev-parse --show-toplevel)
FIXTURE="$ROOT/tools/rename-23/fixtures/consumer-22"
NPM="npm --no-audit --no-fund --loglevel=warn"

rm -rf "$WORK"
mkdir -p "$WORK"
cp -R "$ROOT/tools/rename-23/rehearse/consumer/." "$WORK/"
cp -R "$FIXTURE/input/src/." "$WORK/src/"
cd "$WORK"

echo "::group::angulux 22 from npm: install, build, test"
$NPM install 2>&1 | tee install-22.log
FROM=$(node -p "require('@anguless/angulux/package.json').version")
npx ng build 2>&1 | tee build-22.log
npx ng test --watch=false 2>&1 | tee test-22.log
echo "::endgroup::"

echo "::group::the rehearsal tarballs"
ls "$TARBALLS"
$NPM install "$TARBALLS"/*.tgz 2>&1 | tee install-23.log
TO=$(node -p "require('@anguless/angulux/package.json').version")
echo "::endgroup::"

echo "::group::ng update @anguless/angulux --migrate-only --from=$FROM --to=23.0.0 (installed: $TO)"
npx ng update @anguless/angulux --migrate-only --from="$FROM" --to=23.0.0 --allow-dirty 2>&1 | tee update.log
echo "::endgroup::"

echo "::group::the migrated tree against the fixture's expected tree"
differ=0
while IFS= read -r file; do
    if ! diff -u "$FIXTURE/expected/src/$file" "src/$file"; then differ=$((differ + 1)); fi
done < <(cd "$FIXTURE/expected/src" && find . -type f | sort)
echo "::endgroup::"
if [ "$differ" -ne 0 ]; then
    echo "::error::$differ file(s) of the migrated app differ from the fixture's expected tree"
    exit 1
fi

echo "::group::angulux 23 rehearsal: build, test"
npx ng build 2>&1 | tee build-23.log
npx ng test --watch=false 2>&1 | tee test-23.log
echo "::endgroup::"

npm ls --all > ls.txt 2>&1 || true
prime=$(grep -ci 'prime' ls.txt || true)
peer=$(grep -ciE 'peer|ERESOLVE' install-23.log || true)
files=$(cd "$FIXTURE/expected/src" && find . -type f | wc -l | tr -d ' ')
packages=$(grep -c '@' ls.txt || true)
{
    echo "consumer: angulux $FROM -> $TO"
    echo "consumer: ng update renamed the app; $files file(s) equal the fixture's expected tree"
    echo "consumer: npm ls --all lists $packages entries, $prime matching /prime/i"
    echo "consumer: $peer peer warning line(s) in the install of the tarballs"
} | tee consumer-summary.txt
grep -n -i 'prime' ls.txt || true
grep -n -iE 'peer|ERESOLVE' install-23.log || true
[ "$prime" -eq 0 ] && [ "$peer" -eq 0 ]
