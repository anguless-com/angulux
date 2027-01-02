#!/bin/bash
# pages.sh: the pages of PrimeNG 21.1.9's own site, compiled with strict templates as they are, and migrated with the tool and the packages of this branch
W=$GITHUB_WORKSPACE; T=$RUNNER_TEMP; git clone -q --depth 1 -b 21.1.9 https://github.com/primefaces/primeng $T/up
mk() { mkdir -p $T/$1/app && cp -r $T/up/apps/showcase/. $T/$1/app/ && rm -rf $T/$1/app/{node_modules,public} && echo "$2" > $T/$1/package.json && (cd $T/$1 && npm i --legacy-peer-deps > /dev/null 2>&1; ls node_modules | wc -l); }
F=$(for f in $W/packs/*.tgz; do n=$(basename $f .tgz | sed -E 's/^anguless-//; s/-[0-9].*//'); printf '"@anguless/%s":"file:%s",' $n $f; done); F=${F%,}; echo "$F"
a='"@angular/animations":"V","@angular/cdk":"V","@angular/common":"V","@angular/compiler":"V","@angular/core":"V","@angular/forms":"V","@angular/platform-browser":"V","@angular/router":"V","@angular/compiler-cli":"V","chart.js":"^4.4.2","quill":"^2.0.3","rxjs":"^7.8.2","tslib":"^2.8.1","@types/node":"^22.9.0","@primeuix/themes":"2.0.3","@primeuix/utils":"0.7.2","@primeuix/styled":"0.7.4"'
mk old "{\"private\":true,\"dependencies\":{${a//V/^21.0.0},\"typescript\":\"~5.9.0\",\"primeng\":\"21.1.9\"}}" & mk new "{\"private\":true,\"dependencies\":{${a//V/^22.0.0},\"typescript\":\"~6.0.0\",$F}}" & wait
cd $T/new/app && git init -q . && git add -A && git -c user.name=t -c user.email=t@t commit -qm base; node $W/packages/angulux-migrate/bin/angulux-migrate.mjs . --write > ../migrate.log; grep -E " — [0-9]+$|Applied|REFUS" ../migrate.log | sed 's/^/COUNT /'
sed -n '/needs a hand/,/^$/p' ../migrate.log | sed 's/^/HAND /'; echo "AGAIN $(node $W/packages/angulux-migrate/bin/angulux-migrate.mjs . | head -1)"
$W/ci-migrate/compile.sh $T/new | sed 's/^/NEW /'; sed 's/^/FIRST /' ../errors.log
$W/ci-migrate/compile.sh $T/old | sed 's/^/OLD /'
norm() { sed -E 's/:[0-9]+:[0-9]+//; s/agl/p/g; s/Agl/P/g; s#@anguless/angulux#primeng#g' $1 | sort; }; diff <(norm $T/old/errors.log) <(norm $T/new/errors.log) | grep '^>' | sed 's/^/MORE /'
