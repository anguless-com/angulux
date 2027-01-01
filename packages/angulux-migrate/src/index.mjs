import { resolve } from 'node:path';
import { scan, themePrefixFile } from './scan.mjs';
import { checkWritable, apply, trackedFiles, gitPath } from './apply.mjs';
import { TARGETS, defaultTarget, projectTypeScript } from './rename-23.mjs';

export { scan } from './scan.mjs';
export { checkWritable, apply, rewriteText, rewriteManifest } from './apply.mjs';
export { ELEMENTS, ATTRIBUTES, IMPORT_FROM, IMPORT_TO } from './selector-map.mjs';

export const EXIT_OK = 0;
export const EXIT_REFUSED = 1;

const CATEGORIES = [
    ['dependency', 'dependency declaration'],
    ['import', 'import path'],
    ['element', 'element selector'],
    ['attribute', 'attribute selector'],
    ['template', 'template of a component'],
    ['symbol', 'name in TypeScript'],
    ['name', 'DOM name, angulux 23']
];

/** What a run at target 23 says instead of `kept`: what moved, what stayed, what is left to the reader. */
const MOVED_23 = [
    'At target 23 the DOM names of the components move to agl-: .p-* classes, data-pc-* and',
    'data-p-* attributes, --p-* variables, pc pass-through keys and the p…PT / p…Unstyled inputs.',
    "Names that are not angulux's stay: p-4, your own .p-mine. What is listed under \"needs a hand\"",
    'is left as written. Your TypeScript symbols keep their names, Button, ButtonModule and the rest:',
    'only the few with the old brand in them change, such as providePrimeNG.'
];

/**
 * Produce the report for a project, at a target: the angulux major whose names it writes (22, or
 * 23, which also renames the DOM names). Without one, 23 once angulux 23 or later is installed in
 * the project, else 22. With `write`, the apply step below is the only filesystem write.
 *
 * @returns {{code: number, lines: string[], findings: Array}}
 */
export function report(projectRoot = process.cwd(), { write = false, target: wanted } = {}) {
    const root = resolve(projectRoot);
    const refuse = (reason) => ({ code: EXIT_REFUSED, lines: [`✗ ${reason}`, '', 'Nothing was written.'], findings: [] });

    let target;
    let targetLine;
    if (wanted === undefined) ({ target, line: targetLine } = defaultTarget(root));
    else {
        target = /^\d+$/.test(String(wanted)) ? Number(wanted) : NaN;
        if (!TARGETS.includes(target)) return refuse(`unknown target ${wanted === '' ? '(none given)' : wanted}: use --target 22 or --target 23.`);
        targetLine = `Target: angulux ${target} (--target ${target}).`;
    }

    let ts = null;
    let prefixFile = null;
    if (target === 23) {
        ts = projectTypeScript(root);
        if (!ts) return refuse(`TypeScript is not installed in ${root}: --target 23 reads the .ts files with the project's own compiler. Install the project's dependencies first.`);
        prefixFile = themePrefixFile(root, ts);
    }
    const options = { target, ts, cssVariables: !prefixFile };

    const findings = scan(root, options);
    const changes = findings.filter((f) => f.category !== 'manual');
    const manual = findings.filter((f) => f.category === 'manual');
    const lines = [];

    if (!findings.length) {
        lines.push(
            '✓ No PrimeNG usage found — nothing to migrate.',
            '  Checked package.json, templates (.html and inline), and import specifiers.'
        );
        return { code: EXIT_OK, lines, findings };
    }

    lines.push(`angulux-migrate — ${changes.length} change(s) would be made in ${root}`, targetLine, '');

    for (const [key, label] of CATEGORIES) {
        const group = findings.filter((f) => f.category === key);
        if (!group.length) continue;
        lines.push(`  ${label} — ${group.length}`);
        for (const f of group) {
            lines.push(`    ${f.file}:${f.line}  ${f.from} → ${f.to}`);
        }
        lines.push('');
    }
    if (manual.length) {
        lines.push(`  needs a hand — ${manual.length}`);
        for (const f of manual) lines.push(`    ${f.file}:${f.line}  ${f.from}: ${f.to}`);
        lines.push('');
    }

    const kept22 = [
        'Your .p-* CSS class names are NOT part of this list and are never changed —',
        'angulux keeps them so your theming and custom styles keep working.',
        'Your TypeScript symbols keep their names too, Button, ButtonModule and the rest: only the',
        'few with the old brand in them change, such as providePrimeNG.'
    ];
    const kept = target === 23 ? [...MOVED_23] : kept22;
    if (prefixFile) kept.push(`${prefixFile} sets the theme prefix to 'p', so the theme variables stay --p-* in angulux 23: the --p- variables were kept.`);

    if (!write) {
        lines.push('Nothing was written. This run only reported what it found.', ...kept, '', 'Re-run with --write to apply it.');
        return { code: EXIT_OK, lines, findings };
    }

    const gate = checkWritable(root);
    if (!gate.ok) {
        lines.push(`✗ REFUSING TO WRITE — ${gate.reason}`, '', 'Nothing was written.');
        return { code: EXIT_REFUSED, lines, findings };
    }

    // The clean-tree check above is about what git TRACKS; the scan enumerated the
    // FILESYSTEM. Those two sets are not the same, and the difference is exactly the set
    // `git checkout -- .` cannot undo. Write only the intersection, and say what was left.
    const tracked = trackedFiles(root);
    const writable = findings.filter((f) => tracked.has(gitPath(f.file)));
    const skipped = changes.length - writable.filter((f) => f.category !== 'manual').length;

    const { filesChanged, edits } = apply(root, writable, options);
    lines.push(`✓ Applied ${edits} edit(s) across ${filesChanged} file(s).`);
    if (skipped) {
        lines.push(
            `  ${skipped} finding(s) were NOT written: git does not track those files, so this`,
            '  tool cannot promise you could undo them. Commit them first if you want them',
            '  migrated, or migrate them by hand.'
        );
    }
    lines.push(...kept, '', 'Revert it all with: git checkout -- .');
    return { code: EXIT_OK, lines, findings };
}
