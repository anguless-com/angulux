#!/usr/bin/env node
/**
 * check-unused-imports — a component may not import what its template never uses.
 *
 * WHY THIS EXISTS: on 2026-12-17 the library held 59 such entries in 45 files. Message imported
 * `MotionModule` and used none of it, so an app that showed only a Message also shipped the
 * motion entry point. Menu imported `BadgeModule`, MenuItemContent and TieredMenu imported
 * `TooltipModule` for a re-export, ten components imported `BindModule` while they attach `Bind`
 * through `hostDirectives`, and 44 imported `SharedModule`, which has been an empty NgModule since
 * the template-slot migration. Angular's own diagnostic for this (NG8113) does not look at
 * NgModules, because one may bring providers, and none of these did. They were found by reading,
 * one at a time, and every copied component could bring another back.
 *
 * What it does (tools/lib/unused-imports.mjs says how a template is matched):
 *
 *   1. Reads every component in `packages/angulux/src`, `apps/showcase/src` and `apps/verify/src`
 *      (no spec, no attic) whose decorator carries an `imports` array.
 *   2. Parses its template with Angular's parser and matches each import that is a declaration
 *      of this repository: a component or directive by its selector, a pipe by its name, an
 *      NgModule by what it exports.
 *   3. Fails on an import the template does not use, and on an NgModule imported only for what
 *      it re-exports from another (import that one instead, or nothing if it is imported already).
 *
 * `@angular/*` imports are not judged: their declarations are outside what this reads. A
 * template that is not one string literal, or that does not parse, fails, because a template this
 * cannot read is a template nothing checks.
 *
 * Exit codes: 0 = examined and clean · 1 = an unused import, or a template it cannot read ·
 * 2 = could not examine (no component with an `imports` array found).
 *
 * Usage: node tools/check-unused-imports.mjs
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { classify, readDeclarations } from './lib/unused-imports.mjs';

const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCOPES = ['packages/angulux/src', 'apps/showcase/src', 'apps/verify/src'];
const ATTIC = /(^|\/)attic\//;

export function main(root = defaultRoot) {
    const files = execFileSync('git', ['ls-files', '-z', '--', ...SCOPES.map((s) => `${s}/*.ts`)], { cwd: root, encoding: 'utf8' })
        .split('\0')
        .filter((file) => file && !ATTIC.test(file) && !file.endsWith('.spec.ts'));

    const declarations = files.flatMap((file) => readDeclarations(readFileSync(join(root, file), 'utf8'), file));
    const byName = new Map();
    for (const d of declarations) byName.set(d.name, byName.has(d.name) ? null : d);

    const findings = [];
    const unreadable = [];
    let components = 0;
    const tally = {};
    for (const component of declarations) {
        if (component.kind !== 'Component' || !component.imports) continue;
        let template = component.template;
        if (template === null && component.templateUrl) template = readFileSync(join(root, dirname(component.file), component.templateUrl), 'utf8');
        if (template === null) {
            unreadable.push(`${component.file}:${component.line} ${component.name}: the template is not one string literal`);
            continue;
        }
        components++;
        for (const r of classify(component, template, byName)) {
            tally[r.status] = (tally[r.status] ?? 0) + 1;
            if (r.status === 'template-error') unreadable.push(`${component.file}:${r.line} ${component.name}: ${r.detail.split('\n')[0]}`);
            else if (r.status !== 'used' && r.status !== 'external' && r.status !== 'unexamined') findings.push({ component, ...r });
        }
    }

    if (components === 0 && unreadable.length === 0) {
        console.error('✗ check-unused-imports: no component with an `imports` array was found. Nothing was examined, which is not the same as clean.');
        return 2;
    }

    if (findings.length || unreadable.length) {
        if (findings.length) {
            console.error(`✗ check-unused-imports: ${findings.length} import(s) that the template never uses:\n`);
            for (const f of findings) {
                const where = `${f.component.file}:${f.line}`;
                if (f.status === 'unused') console.error(`  ${where}  ${f.component.name} imports ${f.name}: the template uses nothing it brings. Remove it.`);
                if (f.status === 'unused-providers') console.error(`  ${where}  ${f.component.name} imports ${f.name}: the template uses nothing it brings, but a module behind it declares providers. Read them before removing it.`);
                if (f.status === 'reexport-only') {
                    const advice = f.missing.length ? `import ${f.missing.join(', ')} instead` : `${f.via.join(', ')} is imported already, so remove it`;
                    console.error(`  ${where}  ${f.component.name} imports ${f.name} only for ${f.via.join(', ')}, which it re-exports: ${advice}.`);
                }
            }
            console.error('\n  An import the template does not use still lands in every app that uses the component: an entry');
            console.error('  point, its styles, and whatever that entry point imports in turn.');
        }
        if (unreadable.length) {
            console.error(`\n✗ check-unused-imports: ${unreadable.length} template(s) it cannot read, so nothing checks their imports:\n`);
            for (const u of unreadable) console.error(`  ${u}`);
        }
        return 1;
    }

    const judged = (tally.used ?? 0) + (tally.unexamined ?? 0);
    console.log(
        `✓ check-unused-imports: ${components} components in ${files.length} files examined; every one of the ${tally.used ?? 0} imports declared in this repository is used by its template` +
            ` (${tally.external ?? 0} @angular/* imports not judged${tally.unexamined ? `, ${tally.unexamined} of ${judged} left unexamined` : ''}).`
    );
    return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main());
