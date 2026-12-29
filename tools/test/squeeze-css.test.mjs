import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { squeeze, squeezeStylesheets } from '../build/squeeze-css.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (file) => readFileSync(join(root, file), 'utf8');
const MARKED = /\/\*\s*css\s*\*\/\s*`/;

const tracked = (...paths) => execFileSync('git', ['ls-files', ...paths], { cwd: root, encoding: 'utf8' }).split('\n').filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'));
const stylesheets = tracked('packages/angulux-styles/src', 'packages/angulux-themes/src', 'packages/angulux/src').filter((file) => MARKED.test(read(file)));

/** Squeezed until nothing changes: the browser squeezes what the build has squeezed, and once more takes out no more than white space. */
const settled = (text) => {
    for (let last = ''; last !== text; ) [last, text] = [text, squeeze(text)];
    return text.replace(/ ?` ?/g, '`');
};

test('it squeezes as the library does right before a sheet goes on the page', async () => {
    const source = ts.transpileModule(read('packages/angulux-utils/src/object/methods/minifyCSS.ts'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext } }).outputText;
    const { default: minifyCSS } = await import(`data:text/javascript,${encodeURIComponent(source)}`);

    assert.ok(stylesheets.length > 100, `${stylesheets.length} files with a stylesheet`);
    for (const file of stylesheets) assert.equal(squeeze(read(file)).trim(), minifyCSS(read(file)), file);
});

test('every stylesheet of the library says the same, on the same lines, in fewer bytes', () => {
    for (const file of stylesheets) {
        const before = read(file);
        const after = squeezeStylesheets(before, file);

        assert.ok(after.length < before.length, file);
        assert.equal(settled(after), settled(before), file);
        assert.equal(after.split('\n').length, before.split('\n').length, file);
    }
});

test('every file of the styles package has the mark a stylesheet is found by', () => {
    const unmarked = tracked('packages/angulux-styles/src/*/index.ts').filter((file) => !MARKED.test(read(file)));

    assert.deepEqual(unmarked, []);
});

test('what stands in an expression is code, and is left as it is', () => {
    const source = "const css = /*css*/ `\n    .a {\n        ${ on ? `top:  0; ${ x }` : 'left:  0' }\n    }\n    /* note */\n    ${rest}\n`;\nnext();\n";

    assert.equal(squeezeStylesheets(source), "const css = /*css*/ `.a{${ on ? `top:  0; ${ x }` : 'left:  0' }}${rest}`\n\n\n\n\n\n;\nnext();\n");
});

test('a template without the mark is not a stylesheet', () => {
    const source = 'const text = `\n    one,  two\n`;\n/*css*/ const other = `  a:  b  `;\n';

    assert.equal(squeezeStylesheets(source), source);
});
