#!/usr/bin/env bash
# The tree of the 23 rehearsal (plan T2.14), in the checkout it runs in: main with the hand changes
# of $BRAND_REF merged in, renamed by apply.mjs and checked by --verify, at versions that are never
# published (angulux 23.0.0-rehearsal.$REHEARSAL, the five forks 2.0.0-rehearsal.$REHEARSAL), and
# built: the forks, then the library.
#
# The library is built as `build:package` builds it, less check:names. On a renamed tree that gate
# refuses the 22 exceptions until trip day sets the catalog to Angular 23 and empties them (plan
# T3.1); with those settings it passes on this tree (T2.7).
set -euo pipefail
: "${BRAND_REF:?the branch with the hand changes, such as next/23-brand}"
: "${REHEARSAL:?a number for the rehearsal versions}"

# A build may rewrite a tracked file; the rehearsal starts from main's sources, not from a build's.
changed=$(git status --porcelain --untracked-files=no)
if [ -n "$changed" ]; then
    echo "tracked files a build changed, put back as main has them:"
    echo "$changed"
    git checkout -- .
fi

git fetch --no-tags --quiet origin "$BRAND_REF"
git -c user.name=rehearsal -c user.email=rehearsal@localhost merge --quiet --no-edit FETCH_HEAD
echo "merged $BRAND_REF at $(git rev-parse --short FETCH_HEAD)"

corepack pnpm install --frozen-lockfile

node tools/rename-23/apply.mjs
node tools/rename-23/apply.mjs --verify

node -e "
const fs = require('fs');
const text = fs.readFileSync('package.json', 'utf8');
const next = text.replace(/^(\s*)\"version\"\s*:\s*\"[^\"]+\"/m, '\$1\"version\": \"' + process.argv[1] + '\"');
if (next === text) throw new Error('no version field in package.json');
fs.writeFileSync('package.json', next);
" "23.0.0-rehearsal.$REHEARSAL"
node release/set-fork-versions.mjs "2.0.0-rehearsal.$REHEARSAL"

for p in utils styled motion styles themes; do
    echo "::group::angulux-$p"
    (cd "packages/angulux-$p" && corepack pnpm run build)
    echo "::endgroup::"
done

echo "::group::angulux"
(
    cd packages/angulux
    export NODE_ENV=production PKG_DIR=. INPUT_DIR=src/ OUTPUT_DIR=dist/
    npm run check:license
    npm run build:prebuild
    npx ng build angulux
    npm run build:postbuild
)
echo "::endgroup::"
echo "built @anguless/angulux@$(node -p "require('./packages/angulux/dist/package.json').version")"
