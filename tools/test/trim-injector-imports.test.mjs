import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFesm, trimInjectors } from '../build/trim-injector-imports.mjs';

/**
 * The postbuild step that takes out of TableModule's and TreeTableModule's injector the imports
 * only their optional parts use. It edits the compiler's output, so these tests pin both halves of
 * the promise: an entry leaves only when it provably provides nothing and runs no code, and the
 * file it leaves behind is still valid JavaScript with the same lines and columns.
 */

const V = 'minVersion: "12.0.0", version: "22.2.2", ngImport: i0';
const cmp = (name, standalone, deps) =>
    `class ${name} {\n    static ɵcmp = i0.ɵɵngDeclareComponent({ ${V}, type: ${name}, isStandalone: ${standalone}, selector: "x-${name}", template: \`<p>{{ '}' }}</p>\`, isInline: true, dependencies: [${deps.join(', ')}] });\n}\n`;
const mod = (name, imports, { providers = false, code = '' } = {}) =>
    `class ${name} {\n${code}    static ɵfac = i0.ɵɵngDeclareFactory({ ${V}, type: ${name}, deps: [], target: i0.ɵɵFactoryTarget.NgModule });\n    static ɵinj = i0.ɵɵngDeclareInjector({ ${V}, type: ${name}${imports}${providers ? ', providers: [Token]' : ''} });\n}\n`;
const dep = (kind, type) => `{ kind: "${kind}", type: ${type}, selector: "x" }`;

/** A small build output: a Table entry point and the entry points its module imports. */
function fixture({ last = 'BusyModule' } = {}) {
    const order = ['CommonModule', 'PaginatorModule', 'ButtonModule', 'RouterishModule', 'ProvidingModule', 'BusyModule', 'ScrollerModule'];
    const imports = [...order.filter((x) => x !== last), last];
    const table = [
        "import * as i0 from '@angular/core';",
        "import { CommonModule } from '@angular/common';",
        "import * as i1 from '@anguless/angulux/paginator';",
        "import { PaginatorModule } from '@anguless/angulux/paginator';",
        "import * as i2 from '@anguless/angulux/button';",
        "import { ButtonModule } from '@anguless/angulux/button';",
        "import * as i3 from '@anguless/angulux/scroller';",
        "import { ScrollerModule } from '@anguless/angulux/scroller';",
        "import { RouterishModule } from '@anguless/angulux/routerish';",
        "import { ProvidingModule } from '@anguless/angulux/providing';",
        "import { BusyModule } from '@anguless/angulux/busy';",
        '',
        cmp('Table', false, [dep('component', 'i1.Paginator'), dep('component', 'i0.forwardRef(() => TableBody)')]),
        cmp('TableBody', false, [dep('component', 'i3.Scroller')]),
        cmp('ColumnFilter', false, [dep('component', 'i2.Button')]),
        `class TableModule {\n    static ɵinj = i0.ɵɵngDeclareInjector({ ${V}, type: TableModule, providers: [TableStyle], imports: [${imports.map((x, i) => (i ? `\n            ${x}` : x)).join(',')}] });\n}\n`
    ].join('\n');
    const entry = (cls, modName) =>
        [`import * as i0 from '@angular/core';`, `import { CommonModule } from '@angular/common';`, cmp(cls, true, [dep('ngmodule', 'CommonModule')]), mod(modName, `, imports: [CommonModule, ${cls}]`)].join('\n');
    return new Map([
        ['anguless-angulux-table.mjs', table],
        ['anguless-angulux-paginator.mjs', entry('Paginator', 'PaginatorModule')],
        ['anguless-angulux-button.mjs', entry('Button', 'ButtonModule')],
        ['anguless-angulux-scroller.mjs', entry('Scroller', 'ScrollerModule')],
        ['anguless-angulux-routerish.mjs', [`import * as i0 from '@angular/core';`, `import { RouterModule } from '@angular/router';`, mod('RouterishModule', ', imports: [RouterModule]')].join('\n')],
        ['anguless-angulux-providing.mjs', [`import * as i0 from '@angular/core';`, mod('ProvidingModule', '', { providers: true })].join('\n')],
        ['anguless-angulux-busy.mjs', [`import * as i0 from '@angular/core';`, mod('BusyModule', '', { code: '    constructor() { console.log(1); }\n' })].join('\n')]
    ]);
}
const target = [{ file: 'anguless-angulux-table.mjs', module: 'TableModule', main: 'Table' }];
const injectorOf = (text) => [...parseFesm('t.mjs', text).modules.get('TableModule').imports].map((e) => e.value);

test('removes an import only an optional declaration uses, and keeps every other with its reason', () => {
    const { changed, report } = trimInjectors(fixture(), target);
    assert.deepEqual(report[0].removed, ['ButtonModule']);
    const why = Object.fromEntries(report[0].stayed.map((s) => [s.name, s.why]));
    assert.match(why.CommonModule, /outside this package/);
    assert.match(why.PaginatorModule, /Table uses it/, 'the main component renders the paginator');
    assert.match(why.ScrollerModule, /Table uses it/, 'reached through TableBody, which Table renders');
    assert.match(why.RouterishModule, /RouterModule .*does not keep/, 'an external NgModule it would drop from the tree');
    assert.match(why.ProvidingModule, /declares providers/);
    assert.match(why.BusyModule, /code of its own/, 'the injector would run its constructor');
    assert.deepEqual(injectorOf(changed.get('anguless-angulux-table.mjs')), ['CommonModule', 'PaginatorModule', 'RouterishModule', 'ProvidingModule', 'ScrollerModule', 'BusyModule']);
});

test('keeps the length and line count of the file, so its source map stays exact', () => {
    const files = fixture();
    const before = files.get('anguless-angulux-table.mjs');
    const after = trimInjectors(files, target).changed.get('anguless-angulux-table.mjs');
    assert.equal(after.length, before.length);
    assert.equal(after.split('\n').length, before.split('\n').length);
    assert.equal((before.match(/ButtonModule/g) ?? []).length, 2, 'its import statement and the injector');
    assert.equal((after.match(/ButtonModule/g) ?? []).length, 1, 'only its import statement');
});

test('leaves valid JavaScript when the removed entry is the last one, which has no comma after it', () => {
    const dir = mkdtempSync(join(tmpdir(), 'trim-injector-'));
    try {
        for (const last of ['BusyModule', 'ButtonModule']) {
            const text = trimInjectors(fixture({ last }), target).changed.get('anguless-angulux-table.mjs');
            const file = join(dir, `${last}.mjs`);
            writeFileSync(file, text);
            const check = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
            assert.equal(check.status, 0, check.stderr);
            assert.ok(!injectorOf(text).includes('ButtonModule'));
        }
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
});

test('stops instead of shipping an untrimmed package when the output is not what it expects', () => {
    assert.throws(() => trimInjectors(fixture(), [{ file: 'anguless-angulux-nope.mjs', module: 'TableModule', main: 'Table' }]), /no anguless-angulux-nope\.mjs/);
    assert.throws(() => trimInjectors(fixture(), [{ ...target[0], module: 'NopeModule' }]), /no injector for NopeModule/);
    assert.throws(() => trimInjectors(fixture(), [{ ...target[0], main: 'Nope' }]), /no component Nope/);
    const files = fixture();
    files.set('anguless-angulux-table.mjs', files.get('anguless-angulux-table.mjs').replace('BusyModule] });', '[BusyModule]] });'));
    assert.throws(() => trimInjectors(files, target), /unexpected injector import/);
});

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../../packages/angulux/dist/fesm2022');
test('on the built package: TableModule and TreeTableModule keep none of the optional parts in their injector', { skip: !existsSync(dist) && 'the library is not built' }, () => {
    const files = new Map(readdirSync(dist).filter((f) => f.endsWith('.mjs')).map((f) => [f, readFileSync(join(dist, f), 'utf8')]));
    const { changed } = trimInjectors(files);
    const injector = (file, module) => parseFesm(file, changed.get(file) ?? files.get(file)).modules.get(module).imports.map((e) => e.value);
    const table = injector('anguless-angulux-table.mjs', 'TableModule');
    for (const gone of ['ButtonModule', 'CheckboxModule', 'RadioButtonModule', 'BadgeModule', 'FilterIcon', 'SortAltIcon']) assert.ok(!table.includes(gone), `TableModule still imports ${gone}`);
    for (const kept of ['CommonModule', 'PaginatorModule', 'ScrollerModule', 'SpinnerIcon']) assert.ok(table.includes(kept), `TableModule lost ${kept}`);
    const tree = injector('anguless-angulux-treetable.mjs', 'TreeTableModule');
    for (const gone of ['Checkbox', 'BadgeModule', 'SortAltIcon']) assert.ok(!tree.includes(gone), `TreeTableModule still imports ${gone}`);
    for (const kept of ['PaginatorModule', 'Scroller']) assert.ok(tree.includes(kept), `TreeTableModule lost ${kept}`);
});
