import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { classify, readDeclarations } from '../lib/unused-imports.mjs';
import { main } from '../check-unused-imports.mjs';

/**
 * The gate that keeps a component from importing what its template never uses. What matters is
 * the line between unused and everything that only looks unused: an import the gate calls unused
 * is an import someone will delete, so a wrong "unused" breaks a component, and a wrong "used"
 * only lets one through.
 */

const LIBRARY = `
import { NgModule, Component, Directive, Pipe } from '@angular/core';
@Directive({ selector: '[aglBind]' }) export class Bind {}
@NgModule({ imports: [Bind], exports: [Bind] }) export class BindModule {}
@Directive({ selector: '[aglTooltip]' }) export class Tooltip {}
@NgModule({ imports: [Tooltip, BindModule], exports: [Tooltip, BindModule] }) export class TooltipModule {}
@Component({ selector: 'agl-badge', template: '' }) export class Badge {}
@NgModule({ imports: [Badge], exports: [Badge] }) export class BadgeModule {}
@NgModule({}) export class SharedModule {}
@Directive({ selector: '[aglIf]' }) export class AglIf {}
@Directive({ selector: '[data-p-icon="times"]' }) export class TimesIcon {}
@Pipe({ name: 'safeHtml' }) export class SafeHtmlPipe {}
@Injectable() export class Service {}
@NgModule({ providers: [Service], exports: [] }) export class ProvidingModule {}
`;

/** Classify the imports of one component, written as `imports` plus a template. */
function run(imports, template, extra = '') {
    const library = readDeclarations(LIBRARY, 'lib.ts');
    const source = `import { CommonModule } from '@angular/common';\n${extra}\n@Component({ selector: 'agl-x', imports: [${imports}], template: \`${template}\` }) export class X {}`;
    const [component] = readDeclarations(source, 'x.ts').filter((d) => d.name === 'X');
    const byName = new Map();
    for (const d of library) byName.set(d.name, byName.has(d.name) ? null : d);
    return Object.fromEntries(classify(component, component.template, byName).map((r) => [r.name, r]));
}

const status = (imports, template, extra) => Object.fromEntries(Object.entries(run(imports, template, extra)).map(([k, v]) => [k, v.status]));

test('an import the template uses is used, however the template uses it', () => {
    assert.deepEqual(status('BindModule', '<div [aglBind]="x"></div>'), { BindModule: 'used' }, 'a bound input');
    assert.deepEqual(status('Tooltip', '<span aglTooltip="Save"></span>'), { Tooltip: 'used' }, 'a static attribute');
    assert.deepEqual(status('BadgeModule', '@if (a) { <agl-badge /> }'), { BadgeModule: 'used' }, 'an element inside a control-flow block');
    assert.deepEqual(status('AglIf', '<p *aglIf="a">x</p>'), { AglIf: 'used' }, 'a structural directive');
    assert.deepEqual(status('AglIf', '<ng-template aglIf><p>x</p></ng-template>'), { AglIf: 'used' }, 'an ng-template attribute');
    assert.deepEqual(status('TimesIcon', '<svg data-p-icon="times"></svg>'), { TimesIcon: 'used' }, 'an attribute selector with a value');
    assert.deepEqual(status('SafeHtmlPipe', '<p [innerHTML]="html | safeHtml"></p>'), { SafeHtmlPipe: 'used' }, 'a pipe in a binding');
    assert.deepEqual(status('SafeHtmlPipe', '@if (html | safeHtml) { x }'), { SafeHtmlPipe: 'used' }, 'a pipe in a block condition');
    assert.deepEqual(status('SafeHtmlPipe', '{{ html | safeHtml }}'), { SafeHtmlPipe: 'used' }, 'a pipe in text');
    assert.deepEqual(status('BindModule', '@defer { <div [aglBind]="x"></div> }'), { BindModule: 'used' }, 'inside a defer block');
});

test('an import the template does not use is unused', () => {
    assert.deepEqual(status('BadgeModule', '<div [aglBind]="x"></div>'), { BadgeModule: 'unused' });
    assert.deepEqual(status('SharedModule', '<div></div>'), { SharedModule: 'unused' }, 'an empty NgModule brings nothing');
    assert.deepEqual(status('Tooltip', '<div tooltip="x" class="aglTooltip"></div>'), { Tooltip: 'unused' }, 'a similar attribute or a class is not the selector');
    assert.deepEqual(status('BindModule', '<div></div>', "@Component({ selector: 'agl-y', hostDirectives: [Bind], template: '' }) class Y {}"), { BindModule: 'unused' }, 'a host directive needs no import');
    assert.deepEqual(status('SafeHtmlPipe', '<p>{{ a || b }}</p>'), { SafeHtmlPipe: 'unused' }, 'an "or" is not a pipe');
});

test('an NgModule used only for what it re-exports says which module to import instead', () => {
    const both = run('TooltipModule, BindModule', '<div [aglBind]="x"></div>');
    assert.equal(both.TooltipModule.status, 'reexport-only');
    assert.deepEqual(both.TooltipModule.via, ['BindModule']);
    assert.deepEqual(both.TooltipModule.missing, [], 'BindModule is imported already, so TooltipModule can simply go');
    assert.equal(both.BindModule.status, 'used');

    const alone = run('TooltipModule', '<div [aglBind]="x"></div>');
    assert.deepEqual(alone.TooltipModule.missing, ['BindModule'], 'removing it alone would break aglBind');

    assert.equal(run('TooltipModule', '<div aglTooltip="x" [aglBind]="y"></div>').TooltipModule.status, 'used');
});

test('an unused NgModule that declares providers is reported apart', () => {
    assert.deepEqual(status('ProvidingModule', '<div></div>'), { ProvidingModule: 'unused-providers' });
});

test('what this repository does not declare is not judged', () => {
    assert.deepEqual(status('CommonModule', '<div></div>'), { CommonModule: 'external' });
    const foreign = "import { BadgeModule } from 'some-other-library';";
    assert.deepEqual(status('BadgeModule', '<div></div>', foreign), { BadgeModule: 'external' }, 'a name that only matches a declaration of this library');
    const local = "import { BadgeModule } from '@anguless/angulux/badge';";
    assert.deepEqual(status('BadgeModule', '<div></div>', local), { BadgeModule: 'unused' }, 'the same name from the library is judged');
});

test('a name the library declares twice is left unexamined, never called unused', () => {
    const library = readDeclarations(LIBRARY + "@NgModule({}) export class BadgeModule {}\n", 'lib.ts');
    const [component] = readDeclarations("@Component({ selector: 'agl-x', imports: [BadgeModule], template: '<div></div>' }) export class X {}", 'x.ts');
    const byName = new Map();
    for (const d of library) byName.set(d.name, byName.has(d.name) ? null : d);
    assert.equal(classify(component, component.template, byName)[0].status, 'unexamined');
});

test('a template that does not parse is reported, not passed', () => {
    const [component] = readDeclarations("@Component({ selector: 'agl-x', imports: [BindModule], template: '<div [aglBind]=\"x\"' }) export class X {}", 'x.ts');
    assert.equal(classify(component, component.template, new Map())[0].status, 'template-error');
});

test('the repository is clean, and the gate reads it', () => {
    const lines = [];
    const log = console.log;
    console.log = (line) => lines.push(line);
    try {
        assert.equal(main(), 0);
    } finally {
        console.log = log;
    }
    const examined = Number(/(\d+) components/.exec(lines.join('\n'))?.[1]);
    assert.ok(examined > 200, `it examined ${examined} components; fewer than 200 means it stopped reading most of them`);
});

test('a tree with no component in it is not reported clean', () => {
    const empty = mkdtempSync(join(tmpdir(), 'unused-imports-'));
    const error = console.error;
    console.error = () => {};
    try {
        execFileSync('git', ['init', '-q'], { cwd: empty });
        assert.equal(main(empty), 2);
    } finally {
        console.error = error;
        rmSync(empty, { recursive: true, force: true });
    }
});
