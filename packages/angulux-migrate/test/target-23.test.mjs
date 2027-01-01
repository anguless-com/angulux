import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { report } from '../src/index.mjs';

// spec AC-11: run on its PrimeNG fixture app with angulux 23 as the target, angulux-migrate emits the 23
// names: .agl-* classes, the new attributes and variables, the renamed inputs and pass-through keys.
const HERE = dirname(fileURLToPath(import.meta.url));
const BIN = resolve(HERE, '..', 'bin', 'angulux-migrate.mjs');
const FIXTURE = join(HERE, 'fixtures', 'app');
const TYPESCRIPT = dirname(createRequire(import.meta.url).resolve('typescript/package.json'));

/** A copy of a project in a git repository of its own, with the TypeScript of this repo installed in it. */
function gitProject(files, { typescript = true } = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'migrate23-'));
    if (typeof files === 'string') cpSync(files, dir, { recursive: true });
    else {
        for (const [rel, text] of Object.entries(files)) {
            mkdirSync(dirname(join(dir, rel)), { recursive: true });
            writeFileSync(join(dir, rel), text);
        }
    }
    if (typescript) {
        mkdirSync(join(dir, 'node_modules'), { recursive: true });
        symlinkSync(TYPESCRIPT, join(dir, 'node_modules', 'typescript'), 'junction');
    }
    writeFileSync(join(dir, '.gitignore'), 'node_modules/\n');
    const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' });
    git('init', '-q');
    git('config', 'user.email', 't@e.com');
    git('config', 'user.name', 'T');
    git('add', '-A');
    git('commit', '-qm', 'base');
    return dir;
}
const read = (dir, rel) => readFileSync(join(dir, rel), 'utf8');
const run = (...args) => spawnSync(process.execPath, [BIN, ...args], { encoding: 'utf8' });

const EXPECTED = {
    'src/styles.css': [
        '/* Custom theming. Target 22 leaves it as written: angulux 22 keeps the .p-* class names. Target 23 moves the angulux names to agl-, and leaves the rest, such as a pTooltip in a comment. */',
        '.agl-button { font-weight: 600; }',
        '.agl-datatable .agl-datatable-header { padding: 0; }',
        '.agl-datatable [data-agl-section="header"] { color: var(--agl-primary-color); }',
        '.p-mine, .p-4 { padding: 1rem; }',
        ''
    ].join('\n'),
    'src/app/demo.component.html': [
        `<agl-table [value]="items" [pt]="{ aglPaginator: { root: 'p-mine' } }">`,
        '    <ng-template #header>',
        '        <tr><th aglSortableColumn="name">Name</th></tr>',
        '    </ng-template>',
        '</agl-table>',
        '<agl-card>',
        '    <agl-badge value="3"></agl-badge>',
        '</agl-card>',
        `<button aglButton [aglButtonPT]="{ root: 'p-4' }" aglTooltip="hint" aglTooltipUnstyled class="agl-button-sm p-mine"></button>`,
        ''
    ].join('\n')
};

test('target 23 reports every AC-11 name with file:line, and lists apart what needs a hand', () => {
    const { code, lines, findings } = report(FIXTURE, { target: 23 });
    assert.equal(code, 0);
    const names = findings.filter((f) => f.category === 'name').map((f) => `${f.file.split('\\').join('/')}:${f.line}  ${f.from} → ${f.to}`);
    for (const want of [
        'src/styles.css:2  p-button → agl-button',
        'src/styles.css:4  data-pc-section → data-agl-section',
        'src/styles.css:4  --p-primary-color → --agl-primary-color',
        'src/app/demo.component.html:1  pcPaginator → aglPaginator',
        'src/app/demo.component.html:9  pButtonPT → aglButtonPT',
        'src/app/demo.component.html:9  pTooltipUnstyled → aglTooltipUnstyled',
        'src/app/demo.component.html:9  p-button-sm → agl-button-sm',
        'src/app/demo.component.ts:16  p-button → agl-button'
    ]) {
        assert.ok(names.includes(want), `${want}\n  in\n${names.join('\n')}`);
    }
    assert.ok(!findings.some((f) => /^(?:p-4|p-mine)$/.test(f.from)), 'p-4 and .p-mine are not angulux names');
    const manual = findings.filter((f) => f.category === 'manual');
    assert.deepEqual(manual.map((f) => `${f.file.split('\\').join('/')}:${f.line} ${f.from}`), ['package.json:7 @angular/core 22', 'src/app/demo.component.ts:24 p-']);
    assert.ok(lines.includes('Target: angulux 23 (--target 23).'), lines.join('\n'));
    assert.ok(lines.includes('At target 23 the DOM names of the components move to agl-: .p-* classes, data-pc-* and'), 'it says what moves');
    assert.ok(!lines.some((line) => /are NOT part of this list and are never changed/.test(line)), 'and not what target 22 says');
    assert.ok(lines.some((line) => /needs a hand — 2/.test(line)));
    assert.ok(lines.some((line) => /src[\\/]app[\\/]demo\.component\.ts:24 {2}p-: a class built at run time/.test(line)));
});

test('--write --target 23 writes the 23 names into the PrimeNG fixture app, and a second report finds nothing left to change', () => {
    const dir = gitProject(FIXTURE);
    try {
        const changes = report(dir, { target: 23 }).findings.filter((f) => f.category !== 'manual').length;
        const out = run(dir, '--write', '--target', '23');
        assert.equal(out.status, 0, out.stderr + out.stdout);
        assert.match(out.stdout, new RegExp(`✓ Applied ${changes} edit\\(s\\) across 4 file\\(s\\)\\.`), 'every listed change is one edit; what needs a hand is not');
        for (const [rel, want] of Object.entries(EXPECTED)) assert.equal(read(dir, rel), want, rel);
        const ts = read(dir, 'src/app/demo.component.ts');
        assert.match(ts, /from '@anguless\/angulux\/button'/);
        assert.match(ts, /<agl-button label="Save"><\/agl-button>/);
        assert.match(ts, /`\.agl-button \{ border-radius: 4px; \}`/);
        assert.match(ts, /el\.classList\.add\('p-' \+ this\.kind\);/, 'what needs a hand is left as written');
        assert.match(read(dir, 'package.json'), /"@anguless\/angulux": "\^23\.0\.0"/);
        const again = report(dir, { target: 23 });
        assert.deepEqual(again.findings.filter((f) => f.category !== 'manual'), []);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('without --target, the target is 23 only once angulux 23 or later is installed in the project', () => {
    const dir = gitProject(FIXTURE);
    try {
        const none = report(dir);
        assert.equal(none.findings.filter((f) => f.category === 'name').length, 0);
        assert.ok(none.lines.includes('Target: angulux 22, because no @anguless/angulux 23 or later is installed here. Moving to angulux 23? Re-run with --target 23.'), none.lines.join('\n'));
        const installed = join(dir, 'node_modules', '@anguless', 'angulux');
        mkdirSync(installed, { recursive: true });
        writeFileSync(join(installed, 'package.json'), JSON.stringify({ name: '@anguless/angulux', version: '22.7.29' }));
        assert.equal(report(dir).findings.filter((f) => f.category === 'name').length, 0, '22.x installed: target 22');
        writeFileSync(join(installed, 'package.json'), JSON.stringify({ name: '@anguless/angulux', version: '23.0.0' }));
        const at23 = report(dir);
        assert.ok(at23.findings.some((f) => f.category === 'name'));
        assert.ok(at23.lines.includes('Target: angulux 23, because @anguless/angulux 23.0.0 is installed here.'), at23.lines.join('\n'));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('an unknown target is refused before anything is read, in both spellings of the flag', () => {
    const refused = report(FIXTURE, { target: 21 });
    assert.equal(refused.code, 1);
    assert.match(refused.lines.join('\n'), /unknown target 21: use --target 22 or --target 23/);
    assert.deepEqual(refused.findings, []);
    assert.equal(run(FIXTURE, '--target').status, 1, 'a flag without its value');
    assert.equal(run(FIXTURE, '--target', 'next').status, 1);
    const equals = run(FIXTURE, '--target=23');
    assert.equal(equals.status, 0);
    assert.match(equals.stdout, /Target: angulux 23 \(--target 23\)\./);
    const before = run('--target', '23', FIXTURE);
    assert.equal(before.status, 0, 'the value of --target is not the project');
    assert.ok(before.stdout.includes(`would be made in ${FIXTURE}`), before.stdout.split('\n')[0]);
});

test('a line whose words do not pair up is one finding, before and after; a file the rename refuses needs a hand', () => {
    const files = {
        'package.json': '{ "name": "app" }\n',
        'src/select-pt.ts': 'export const pt: SelectPassThrough = { pcFilter };\n',
        // the core holds each value of a template literal stylesheet with a marker 0_N_0: one already in it cannot be read back
        'src/odd.ts': 'export const s = { styles: `.p-button-0_1_0 ${x} .p-select {}` };\n'
    };
    const dir = gitProject(files);
    try {
        const { findings } = report(dir, { target: 23 });
        const at = (rel) => findings.filter((f) => f.file.split('\\').join('/') === rel).map((f) => [f.category, f.line, f.from, f.to]);
        assert.deepEqual(at('src/select-pt.ts'), [['name', 1, 'export const pt: SelectPassThrough = { pcFilter };', 'export const pt: SelectPassThrough = { aglFilter: pcFilter };']]);
        const odd = at('src/odd.ts');
        assert.equal(odd.length, 1);
        assert.deepEqual(odd[0].slice(0, 3), ['manual', 1, 'src/odd.ts']);
        assert.match(odd[0][3], /^not migrated/);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('target 23 keeps the --p- variables of an app whose theme options set the prefix to p, and says so (AC-9)', () => {
    const files = {
        'package.json': '{ "name": "app" }\n',
        'src/app/app.config.ts': "export const providers = [providePrimeNG({ theme: { options: { prefix: 'p', darkModeSelector: '.dark' } } })];\n",
        'src/styles.css': '.p-button { color: var(--p-primary-color); }\n'
    };
    const dir = gitProject(files);
    try {
        const { findings, lines } = report(dir, { target: 23 });
        assert.deepEqual(findings.filter((f) => f.category === 'name').map((f) => f.from), ['p-button']);
        assert.ok(lines.some((line) => /app\.config\.ts sets the theme prefix to 'p'.*--p-/.test(line)), lines.join('\n'));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('target 23 refuses a project without its TypeScript, and writes nothing', () => {
    const files = { 'package.json': '{ "name": "app" }\n', 'src/app.ts': "document.querySelector('.p-button');\n", 'src/styles.css': '.p-button {}\n' };
    const dir = gitProject(files, { typescript: false });
    try {
        const out = run(dir, '--write', '--target', '23');
        assert.equal(out.status, 1);
        assert.match(out.stderr, /TypeScript is not installed/);
        for (const [rel, text] of Object.entries(files)) assert.equal(read(dir, rel), text, rel);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('--target 22 writes the same files as the default run without angulux 23 installed', () => {
    const explicit = gitProject(FIXTURE);
    const implicit = gitProject(FIXTURE);
    try {
        assert.equal(run(explicit, '--write', '--target', '22').status, 0);
        assert.equal(run(implicit, '--write').status, 0);
        for (const rel of ['package.json', 'src/styles.css', 'src/app/demo.component.html', 'src/app/demo.component.ts']) assert.equal(read(explicit, rel), read(implicit, rel), rel);
        assert.equal(read(explicit, 'src/styles.css'), read(FIXTURE, 'src/styles.css'), 'target 22 never touches a stylesheet');
    } finally {
        rmSync(explicit, { recursive: true, force: true });
        rmSync(implicit, { recursive: true, force: true });
    }
});
