// strings.cjs <chromium|webkit>: the page of strings.ts: does it draw, what does it say, how wide are the parts
const { createServer } = require('node:http'); const { readFileSync, existsSync, statSync } = require('node:fs'); const { join, extname } = require('node:path');
const pw = require('@playwright/test'); const name = process.argv[2], root = join(process.cwd(), 'dist/fresh/browser'); const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
createServer((q, r) => { let f = join(root, q.url.split('?')[0]); if (!existsSync(f) || statSync(f).isDirectory()) f = join(root, 'index.html'); r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(4301);
(async () => {
    const b = await pw[name].launch(), p = await b.newPage(), said = []; p.on('pageerror', (e) => said.push('page: ' + e)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && said.push(m.type() + ': ' + m.text().slice(0, 200)));
    await p.goto('http://localhost:4301/'); await p.waitForTimeout(1500);
    const seen = await p.evaluate(() => Object.fromEntries(['agl-button > button', 'agl-card', 'agl-fieldset > fieldset', 'agl-menu > div', 'agl-message', 'agl-password input', 'agl-inputnumber input', 'agl-steps > nav', 'agl-treeselect', 'agl-breadcrumb > nav'].map((s) => [s, document.querySelector(s)?.style.width ?? 'NOT THERE'])));
    console.log(`RESULT strings in ${name}: ${JSON.stringify(seen)}`); console.log(`RESULT said: ${JSON.stringify(said)}`); await b.close(); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
