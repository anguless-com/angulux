#!/bin/bash
# compile.sh <dir with node_modules and app/>: type checks every template of the application with the Angular compiler, and sums up what it says
cd "$1" || exit 1
cat > shims.d.ts <<'X'
declare module '@docsearch/js'; declare module '@stackblitz/sdk'; declare module 'file-saver'; declare module 'jspdf'; declare module 'jspdf-autotable'; declare module 'prismjs'; declare module '@algolia/client-search';
X
cat > tsconfig.json <<'X'
{ "compilerOptions": { "target": "ES2022", "module": "ES2022", "moduleResolution": "bundler", "lib": ["ES2022", "DOM", "DOM.Iterable"], "experimentalDecorators": true, "useDefineForClassFields": false, "noEmit": true, "skipLibCheck": true, "strict": false, "types": ["node"], "esModuleInterop": true, "resolveJsonModule": true, "paths": { "@/*": ["./app/*"] } },
  "files": ["shims.d.ts", "app/app/main.ts"],
  "angularCompilerOptions": { "strictTemplates": true, "strictInjectionParameters": false, "strictInputAccessModifiers": false } }
X
npx ngc -p tsconfig.json > ngc.log 2>&1; sed 's/\x1b\[[0-9;]*m//g' ngc.log | grep -E "error (TS|NG)" > errors.log
echo "$(basename "$1"): $(wc -l < errors.log) errors in $(cut -d: -f1 errors.log | cut -d'(' -f1 | sort -u | wc -l) files"; grep -oE "error (TS|NG)-?[0-9]+" errors.log | sort | uniq -c | sort -rn | head -12
