// probe.cjs <chromium|webkit>: every demo of the documentation in the new application: does it draw, does it say an error, is it wider than the screen of a phone.
const { createServer } = require('node:http'); const { readFileSync, existsSync, statSync, readdirSync } = require('node:fs'); const { join, extname } = require('node:path'); const { gzipSync } = require('node:zlib');
const pw = require('@playwright/test'); const name = process.argv[2], root = join(process.cwd(), 'dist/fresh/browser');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
createServer((q, r) => { let f = join(root, q.url.split('?')[0]); if (!existsSync(f) || statSync(f).isDirectory()) f = join(root, 'index.html'); r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); }).listen(4300);
(async () => {
    const js = readdirSync(root).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(root, f)));
    console.log('RESULT JavaScript of the application:', js.reduce((s, f) => s + f.length, 0), 'bytes, gzip', js.reduce((s, f) => s + gzipSync(f).length, 0));
    const b = await pw[name].launch(), first = await b.newPage(); await first.goto('http://localhost:4300/'); await first.waitForFunction(() => window.demos);
    const ids = await first.evaluate(() => window.demos), todo = [...ids], bad = []; let drawn = 0; const empty = [];
    const work = async () => {
        for (let id; (id = todo.shift()); ) for (const width of [1100, 390]) {
            const p = await b.newPage({ viewport: { width, height: 800 } }); const said = [];
            p.on('pageerror', (e) => said.push('page: ' + e)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && said.push(m.type() + ': ' + m.text().slice(0, 200)));
            try {
                await p.goto('http://localhost:4300/?demo=' + id); await p.locator('main > *').first().waitFor({ state: 'attached', timeout: 15000 }); await p.waitForTimeout(350);
                const r = await p.evaluate(() => ({ high: document.querySelector('main').getBoundingClientRect().height, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth, tags: [...document.querySelectorAll('main *')].filter((e) => /^(p|agl)-/i.test(e.localName) && !e.childNodes.length && !e.attributes.length).length }));
                if (r.high > 0) drawn++; else empty.push(id); if (width === 390 && r.wide > 1) said.push(`${r.wide}px wider than a phone`);
            } catch (e) { said.push('ERR ' + String(e).split('\n')[0]); }
            if (said.length) bad.push(`${id} at ${width}: ${[...new Set(said)].join(' | ')}`); await p.close();
        }
    };
    await Promise.all(Array.from({ length: 5 }, work)); await b.close();
    console.log(`RESULT ${name}: ${ids.length} demos, drawn ${drawn} of ${ids.length * 2}, without height: ${[...new Set(empty)].join(' ') || 'none'}`);
    console.log(`RESULT ${name}: pages that said something: ${bad.length}`); bad.forEach((l) => console.log('SAID ' + l)); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
