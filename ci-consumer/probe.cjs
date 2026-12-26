// Cell editing in an application that installed the packages from npm. States what the screen shows; expects nothing, so it runs on the version before as well.
const { chromium } = require('@playwright/test');
const { createServer } = require('node:http');
const { readFileSync, existsSync } = require('node:fs');
const { join, extname } = require('node:path');
const root = join(__dirname, 'dist/consumer/browser');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = createServer((q, r) => { const f = join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
(async () => {
    await new Promise((d) => server.listen(4300, d));
    const b = await chromium.launch(); const errors = []; const wait = (p, ms = 500) => p.waitForTimeout(ms);
    const open = async () => { const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errors.push(m.text())); await p.goto('http://localhost:4300/'); await p.waitForSelector('#tree td'); return p; };
    const shows = (p, t) => p.evaluate((t) => [...document.querySelectorAll(`#${t} tr`)].map((tr) => [...tr.querySelectorAll('td')].map((td) => (td.querySelector('input, [role=combobox]') ? 'EDITOR' : td.innerText.trim())).join(' ')).join(' / '), t);
    const say = async (p, t, what) => console.log(`RESULT ${t}, ${what}: ${await shows(p, t)}`);
    const cell = (p, t, r, c) => p.locator(`#${t} tr`).nth(r).locator('td').nth(c);
    const type = async (p, t, r, c, text) => { await cell(p, t, r, c).click(); await wait(p, 200); const i = cell(p, t, r, c).locator('input'); await i.press('ControlOrMeta+A'); text ? await i.pressSequentially(text) : await i.press('Delete'); };
    for (const t of ['row', 'value', 'tree']) {
        for (const [what, c, text, act] of [
            ['a name typed, Escape', 0, 'Typed', (p) => p.keyboard.press('Escape')], ['a price typed, Escape', 1, '25', (p) => p.keyboard.press('Escape')], ['a required name emptied, Escape', 0, '', (p) => p.keyboard.press('Escape')],
            ['a name typed, Enter', 0, 'Typed', (p) => p.keyboard.press('Enter')], ['a price typed, Enter', 1, '25', (p) => p.keyboard.press('Enter')], ['a name typed, a click on the heading', 0, 'Typed', (p) => p.locator('h1').click()]
        ]) { const p = await open(); await type(p, t, 0, c, text); await act(p); await wait(p); await say(p, t, what); await p.context().close(); }
    }
    { const p = await open(); await p.locator('#set').click(); await wait(p); await say(p, 'value', 'a price set by the page'); await p.context().close(); }
    for (const t of ['row', 'tree']) for (const [what, c, field, items, panel] of [['days', 2, 'input', '.p-datepicker-panel .p-datepicker-day:not(.p-disabled)', '.p-datepicker-panel'], ['options', 3, '.p-multiselect-dropdown', '.p-multiselect-overlay .p-multiselect-option', '.p-multiselect-overlay']]) {
        const p = await open(); await cell(p, t, 0, c).click(); await wait(p, 200); await cell(p, t, 0, c).locator(field).first().click(); await wait(p); let picked = 0;
        for (const n of [1, 2]) picked += await p.locator(items).nth(n).click({ timeout: 1500 }).then(() => 1, () => 0); await wait(p);
        await say(p, t, `${picked} of 2 ${what} could be clicked`);
        const i = cell(p, t, 0, c).locator('input, [role=combobox]').first(); if (await i.count()) { await i.focus(); await p.keyboard.press('Escape'); await wait(p); console.log(`RESULT ${t}, ${what}, Escape: panels ${await p.locator(panel).count()}, ${await shows(p, t)}`); await p.keyboard.press('Escape'); await wait(p); await say(p, t, `${what}, Escape again`); }
        await p.context().close(); }
    console.log(`RESULT page errors ${errors.length} ${errors.slice(0, 3).join(' | ')}`); await b.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
