import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { MAP_FILE, ROOT, domNameFiles, primeDomNameState } from '../rename-23/map.mjs';
import { REWORDS, isMapEntry, leftIn, reverseByPosition, rewriteFile, targetFiles } from '../rename-23/apply.mjs';

const APPLY = join(ROOT, 'tools/rename-23/apply.mjs');
const map = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));

/** A checkout with the real map and the given files, committed. */
function fixtureRepo(files) {
    const dir = mkdtempSync(join(tmpdir(), 'rename-23-apply-'));
    const write = (file, text) => {
        mkdirSync(dirname(join(dir, file)), { recursive: true });
        writeFileSync(join(dir, file), text);
    };
    write(MAP_FILE, readFileSync(join(ROOT, MAP_FILE), 'utf8'));
    for (const [file, text] of Object.entries(files)) write(file, text);
    const git = (...args) => execFileSync('git', ['-c', 'user.email=fixture@example.invalid', '-c', 'user.name=fixture', '-c', 'commit.gpgsign=false', ...args], { cwd: dir, encoding: 'utf8', stdio: 'pipe' });
    git('init', '-q');
    git('add', '-A');
    git('commit', '-qm', 'fixture');
    return { dir, git, write, read: (file) => readFileSync(join(dir, file), 'utf8'), done: () => rmSync(dir, { recursive: true, force: true }) };
}
const apply = (dir, ...args) => spawnSync(process.execPath, [APPLY, '--root', dir, ...args], { encoding: 'utf8' });

const FILES = {
    'packages/angulux/src/button/button.ts': [
        '/** The pcBadge of a .p-button. */',
        '@Component({ selector: \'agl-button\', template: `<button [class]="cx(\'root\')" class="p-button" [pt]="ptm(\'pcBadge\')"></button>` })',
        'export class Button {',
        "    $pcButton = this; id = uuid('pn_id_'); $attrSelector = uuid('pc');",
        '}',
        ''
    ].join('\n'),
    'packages/angulux/src/button/button.spec.ts': "expect(el.id).toMatch(/^pn_id_\\d+$/); expect(host.querySelector('.p-button')).toBeTruthy();\n",
    'packages/angulux-styles/src/button/index.ts': 'export const style = `.p-button[data-p-disabled="true"] { color: var(--p-primary-color); }`;\n',
    'packages/angulux-styles/src/skeleton/index.ts': 'export const style = `@keyframes p-skeleton-animation { to { opacity: 1; } } .p-skeleton { animation: p-skeleton-animation 1s; }`;\n',
    'packages/angulux/src/datepicker/datepicker.spec.ts': "const button = (root, part) => root.querySelector(`.p-datepicker-select-${part}`); // the 'data-p-test' of a pass-through stays\n",
    'packages/angulux-styled/src/config/index.ts': "export const config = { options: { prefix: 'p', darkModeSelector: 'system' } };\n",
    'packages/angulux-styled/src/utils/themeUtils.ts': "const layer = { name: 'primeui', order: 'primeui' }; const tag = `<style data-primevue-style-id=\"${id}\">`;\n",
    'packages/angulux-utils/src/uuid/index.ts': "export function uuid(prefix: string = 'pui_id_'): string { return prefix; }\n",
    'packages/angulux-utils/src/dom/blockBodyScroll.ts': "addClass(document.body, option || 'p-overflow-hidden');\n",
    'e2e/host.spec.ts': "expect(names.filter((n) => /^pc\\d+$/.test(n))).toEqual([]); await page.locator('agl-button .p-button-label').click();\n",
    'apps/showcase/src/page.html': '<agl-button class="p-button-sm"></agl-button>\n',
    'packages/angulux/attic/old/old.ts': "const kept = 'p-button';\n",
    'apps/verify/src/attic/parked.ts': "const kept = 'p-button';\n",
    'tools/other.ts': "const kept = 'p-button';\n",
    'README.md': 'The `.p-button` class.\n'
};

test('the files of the rename: the targets\' scripts and text files, never attic/, tools or the root documents', () => {
    const repo = fixtureRepo(FILES);
    try {
        const files = targetFiles(repo.dir);
        assert.ok(files.includes('packages/angulux/src/button/button.ts'));
        assert.ok(files.includes('apps/showcase/src/page.html'));
        assert.ok(files.includes('packages/angulux-utils/src/uuid/index.ts'));
        assert.deepEqual(files.filter((f) => /attic|^tools|README/.test(f)), [], 'an attic/ inside a target is skipped too');
    } finally {
        repo.done();
    }
});

test('--dry counts and writes nothing', () => {
    const repo = fixtureRepo(FILES);
    try {
        const run = apply(repo.dir, '--dry');
        assert.equal(run.status, 0, run.stderr);
        assert.match(run.stdout, /files to change: 11/);
        assert.match(run.stdout, /not rewritten {2}: 0/);
        assert.equal(repo.git('status', '--porcelain'), '');
    } finally {
        repo.done();
    }
});

test('apply renames every name of the map in the targets, by position, and leaves attic/, tools and the documents alone', () => {
    const repo = fixtureRepo(FILES);
    try {
        assert.equal(apply(repo.dir).status, 0);
        assert.equal(
            repo.read('packages/angulux/src/button/button.ts'),
            [
                '/** The aglBadge of a .agl-button. */',
                '@Component({ selector: \'agl-button\', template: `<button [class]="cx(\'root\')" class="agl-button" [pt]="ptm(\'aglBadge\')"></button>` })',
                'export class Button {',
                "    $aglButton = this; id = uuid('agl_id_'); $attrSelector = uuid('agl');",
                '}',
                ''
            ].join('\n')
        );
        assert.equal(repo.read('packages/angulux/src/button/button.spec.ts'), "expect(el.id).toMatch(/^agl_id_\\d+$/); expect(host.querySelector('.agl-button')).toBeTruthy();\n");
        assert.equal(repo.read('packages/angulux-styles/src/button/index.ts'), 'export const style = `.agl-button[data-agl-disabled="true"] { color: var(--agl-primary-color); }`;\n');
        assert.equal(repo.read('packages/angulux-styles/src/skeleton/index.ts'), 'export const style = `@keyframes agl-skeleton-animation { to { opacity: 1; } } .agl-skeleton { animation: agl-skeleton-animation 1s; }`;\n');
        assert.equal(repo.read('packages/angulux/src/datepicker/datepicker.spec.ts'), "const button = (root, part) => root.querySelector(`.agl-datepicker-select-${part}`); // the 'data-p-test' of a pass-through stays\n");
        assert.equal(repo.read('packages/angulux-styled/src/config/index.ts'), "export const config = { options: { prefix: 'agl', darkModeSelector: 'system' } };\n");
        assert.equal(repo.read('packages/angulux-styled/src/utils/themeUtils.ts'), "const layer = { name: 'angulux', order: 'angulux' }; const tag = `<style data-angulux-style-id=\"${id}\">`;\n");
        assert.equal(repo.read('packages/angulux-utils/src/uuid/index.ts'), "export function uuid(prefix: string = 'agl_id_'): string { return prefix; }\n");
        assert.equal(repo.read('packages/angulux-utils/src/dom/blockBodyScroll.ts'), "addClass(document.body, option || 'agl-overflow-hidden');\n");
        assert.equal(repo.read('e2e/host.spec.ts'), "expect(names.filter((n) => /^agl\\d+$/.test(n))).toEqual([]); await page.locator('agl-button .agl-button-label').click();\n");
        assert.equal(repo.read('apps/showcase/src/page.html'), '<agl-button class="agl-button-sm"></agl-button>\n');
        for (const file of ['packages/angulux/attic/old/old.ts', 'apps/verify/src/attic/parked.ts', 'tools/other.ts', 'README.md']) assert.equal(repo.read(file), FILES[file], file);
    } finally {
        repo.done();
    }
});

test('--verify passes on HEAD plus the rename, where agl-button the element sits beside agl-button the renamed class', () => {
    const repo = fixtureRepo(FILES);
    try {
        apply(repo.dir);
        const run = apply(repo.dir, '--verify');
        assert.equal(run.status, 0, run.stderr);
        assert.match(run.stdout, /compared 11 of 11 file\(s\)/);
        assert.match(run.stdout, /✓ The tree is HEAD plus the rename and nothing else/);
    } finally {
        repo.done();
    }
});

test('--verify fails when the rename was not applied, when a renamed file holds anything else, and when another file changed', () => {
    const repo = fixtureRepo(FILES);
    try {
        const before = apply(repo.dir, '--verify');
        assert.equal(before.status, 1);
        assert.match(before.stderr, /packages\/angulux\/src\/button\/button\.ts: position \d+ holds/);

        apply(repo.dir);
        repo.write('apps/showcase/src/page.html', repo.read('apps/showcase/src/page.html') + '<p>a hand edit</p>\n');
        repo.write('tools/other.ts', "const kept = 'agl-button';\n");
        const after = apply(repo.dir, '--verify');
        assert.equal(after.status, 1);
        assert.match(after.stderr, /apps\/showcase\/src\/page\.html: reversing the renames by position does not give HEAD back/);
        assert.match(after.stderr, /tools\/other\.ts: differs from HEAD, and the rename does not own it/);
    } finally {
        repo.done();
    }
});

test('reverseByPosition refuses a pair that is not an entry of the map, and isMapEntry knows every family', () => {
    assert.throws(() => reverseByPosition('agl-mine', [{ start: 0, end: 6, from: 'p-mine', to: 'agl-mine' }], map), /not an entry of the map/);
    for (const [from, to] of [['p-button', 'agl-button'], ['p-button-', 'agl-button-'], ['p-progressspinner-dash', 'agl-progressspinner-dash'], ['p-datepicker-select-', 'agl-datepicker-select-'], ['data-pc-section', 'data-agl-section'], ['pButtonPT', 'aglButtonPT'], ['$pcButton', '$aglButton'], ['pn_id_', 'agl_id_'], ['pui_id_', 'agl_id_'], ['--p-', '--agl-'], ['p', 'agl'], ['pc', 'agl'], ['primeui', 'angulux'], ['data-primevue-style-id', 'data-angulux-style-id']]) {
        assert.ok(isMapEntry(from, to, map), `${from} → ${to}`);
    }
    assert.ok(!isMapEntry('p-mine', 'agl-mine', map));
    assert.ok(!isMapEntry('p-zzz-', 'agl-zzz-', map));
    assert.ok(!isMapEntry('p-button', 'agl-other', map));
    assert.ok(!isMapEntry('constructor', map.ptKeys.constructor, map));
});

test('leftIn reads a renamed source with the map\'s own readers and the one-off names', () => {
    assert.deepEqual(leftIn('a.ts', "const a = 'p-button'; const b = uuid('pc'); const c = 'pn_id_'; class D { pcFluid = 1; }", map).sort(), ["p-button", 'pcFluid', 'pn_id_', "uuid('pc')"].sort());
    assert.deepEqual(leftIn('a.ts', "const a = 'agl-button p-4'; const b = uuid('agl'); import x from '@primeuix/themes';", map), []);
    assert.deepEqual(leftIn('a.spec.ts', "const pt = { pcDialog: 'x', root: { 'data-p-test': true } }; const pTemplateFixture = 1;", map), [], 'names of the shape outside the map are not the library\'s');
    assert.deepEqual(leftIn('a.ts', 'const s = `@keyframes p-skeleton-animation {}`;', map), ['p-skeleton-animation']);
    assert.deepEqual(leftIn('a.css', '.p-button { color: var(--p-c); } @layer primeui;', map).sort(), ['--p-', 'p-button', 'primeui'].sort());
});

test('the whole repository, in memory: every rename reverses by position to the file as committed, nothing is reported, no name of the map is left', () => {
    const files = targetFiles();
    assert.ok(files.length > 1000, `only ${files.length} files`);
    const problems = [];
    let changed = 0;
    let renames = 0;
    for (const file of files) {
        const before = readFileSync(join(ROOT, file), 'utf8');
        const { text, edits, unresolved } = rewriteFile(file, before, map);
        renames += edits.length;
        if (text !== before) changed += 1;
        for (const u of unresolved) problems.push(`${file}:${u.line} not rewritten: ${u.snippet}`);
        try {
            if (reverseByPosition(text, edits, map) !== before) problems.push(`${file}: does not reverse`);
        } catch (error) {
            problems.push(`${file}: ${error.message}`);
        }
        const left = leftIn(file, text, map);
        if (left.length) problems.push(`${file}: still names ${left.join(', ')}`);
    }
    assert.deepEqual(problems, []);
    assert.ok(changed > 300 && renames > 5000, `${changed} files, ${renames} renames`);
});

test('--verify refuses success when it compared nothing: files staged but never committed have no HEAD to compare against', () => {
    const dir = mkdtempSync(join(tmpdir(), 'rename-23-apply-'));
    try {
        mkdirSync(join(dir, 'tools/rename-23'), { recursive: true });
        mkdirSync(join(dir, 'e2e'), { recursive: true });
        writeFileSync(join(dir, MAP_FILE), readFileSync(join(ROOT, MAP_FILE), 'utf8'));
        writeFileSync(join(dir, 'e2e/a.spec.ts'), "const kept = 'agl-button';\n");
        execFileSync('git', ['init', '-q'], { cwd: dir });
        execFileSync('git', ['add', '-A'], { cwd: dir });
        const run = apply(dir, '--verify');
        assert.equal(run.status, 1);
        assert.match(run.stderr, /compared 0 of 1 file\(s\)/);
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('every rewording finds its comment once in the repository, takes the token renames inside it along, and leaves no PrimeTek name', () => {
    for (const rule of REWORDS) {
        const text = readFileSync(join(ROOT, rule.file), 'utf8');
        assert.equal(text.split(rule.from).length, 2, `${rule.file}: "${rule.from}" once`);
        const { text: after, edits } = rewriteFile(rule.file, text, map);
        assert.ok(!after.includes(rule.from) && (rule.to === '' || after.includes(rule.to)), rule.file);
        assert.doesNotMatch(after, /prime(?:react|vue|faces|tek|ng|blocks)/i, rule.file);
        assert.equal(reverseByPosition(after, edits, map), text, `${rule.file} reverses`);
        assert.equal(rewriteFile(rule.file, after, map).text, after, `${rule.file}: a second run changes nothing`);
    }
    assert.throws(() => rewriteFile(REWORDS[0].file, 'export default function resolveFieldData() {}\n', map), /found it nowhere; update REWORDS/);
});

test('the renamed repository passes group 14 of check:names, which fails from Angular 23 on any PrimeNG DOM name', () => {
    const files = domNameFiles();
    const before = primeDomNameState(files.map((file) => ({ file, text: readFileSync(join(ROOT, file), 'utf8') })), 23);
    assert.ok(before.findings.length > 1000, `group 14 finds ${before.findings.length} names before the rename`);
    const after = primeDomNameState(files.map((file) => ({ file, text: rewriteFile(file, readFileSync(join(ROOT, file), 'utf8'), map).text })), 23);
    assert.deepEqual(after.findings.map(({ file, kind, name }) => `${file}: ${kind} ${name}`), []);
});

test('a data-pc-name value that is a pass-through key: its rename is a map entry, and a value left behind is reported', () => {
    const map = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));
    assert.ok(isMapEntry('pccolumnfilterbutton', 'aglcolumnfilterbutton', map));
    assert.ok(!isMapEntry('pccolumnfilterbutton', 'aglpaginator', map));
    assert.deepEqual(leftIn('packages/angulux/src/table/table.ts', "findSingle(el, '[data-agl-name=\"pccolumnfilterbutton\"]');\n", map), ['pccolumnfilterbutton']);
    assert.deepEqual(leftIn('packages/angulux/src/table/table.ts', "findSingle(el, '[data-agl-name=\"aglcolumnfilterbutton\"]');\n", map), []);
    const { text, edits } = rewriteFile('packages/angulux/src/table/table.ts', "findSingle(el, '[data-pc-name=\"pccolumnfilterbutton\"]');\n", map);
    assert.equal(text, "findSingle(el, '[data-agl-name=\"aglcolumnfilterbutton\"]');\n");
    assert.equal(reverseByPosition(text, edits, map), "findSingle(el, '[data-pc-name=\"pccolumnfilterbutton\"]');\n");
});


test('leftIn counts a script string that is a whole lowercased pass-through key, and nothing like it', () => {
    assert.deepEqual(leftIn('e2e/upstream-repro.spec.ts', "await expect(clear).toHaveAttribute('data-agl-name', 'pcfilterclearbutton');\n", map), ['pcfilterclearbutton']);
    assert.deepEqual(leftIn('e2e/upstream-repro.spec.ts', "const kept = ['pcmine', 'aglfilterclearbutton', `pcfilter clear`];\n", map), []);
});
