import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import ts from 'typescript';
import { ROOT, MAP_FILE, codeClassNames, dataAttributeNames, pInputNames, pcNames, trackedSources } from '../rename-23/map.mjs';
import { APP_SOURCE, libraryClassName, libraryEdits, ptKeyValue, renameClass, rewriteAppFile, rewriteCss, rewriteTemplate, rewriteTs, setsThemePrefix } from '../rename-23/rewrite-core.mjs';

const map = JSON.parse(readFileSync(join(ROOT, MAP_FILE), 'utf8'));
const FIXTURES = join(ROOT, 'tools/rename-23/fixtures/css');
const pairs = readdirSync(FIXTURES)
    .filter((f) => f.includes('.input.'))
    .map((input) => [input, input.replace('.input.', '.expected.')]);

test('the CSS fixtures exist: global CSS, nested SCSS and a preset css block', () => {
    assert.deepEqual(pairs.map(([input]) => input).sort(), ['global.input.css', 'nested.input.scss', 'preset-block.input.css']);
});

for (const [input, expected] of pairs) {
    test(`rewriteCss: ${input} becomes ${expected}, and rewriting the result changes nothing`, () => {
        const source = readFileSync(join(FIXTURES, input), 'utf8');
        const want = readFileSync(join(FIXTURES, expected), 'utf8');
        assert.equal(rewriteCss(source, map).text, want);
        assert.equal(rewriteCss(want, map).text, want);
    });
}

test('renameClass: a class of the map, a name completed from a prefix, and names that are not angulux classes', () => {
    assert.equal(renameClass('p-button', map), 'agl-button');
    assert.equal(renameClass('p-toast-top-right', map), 'agl-toast-top-right');
    for (const name of ['p-4', 'p-2', 'p-mine', 'agl-button', 'button']) assert.equal(renameClass(name, map), null, name);
});

test('a class selector is renamed wherever the selector puts it: compound, inside :not(), after a combinator', () => {
    const cases = [
        ['.p-button{}', '.agl-button{}'],
        ['a.p-button.p-component{}', 'a.agl-button.agl-component{}'],
        [':is(.p-select,.p-mine)>.p-select-label{}', ':is(.agl-select,.p-mine)>.agl-select-label{}'],
        ['.p-button:hover::after{}', '.agl-button:hover::after{}']
    ];
    for (const [from, to] of cases) assert.equal(rewriteCss(from, map).text, to, from);
});

test('strings and url() keep their text: a file name or generated content is not a selector', () => {
    const css = `.x { content: ".p-button"; background: url(img/a.p-button.png); } @import "theme.p-button.css";`;
    assert.equal(rewriteCss(css, map).text, css);
});

test('CSS variables: declarations and var() references move to --agl-, other variables stay, and the prefix can be kept', () => {
    assert.equal(rewriteCss('a{--p-x:1;color:var(--p-primary-color,var(--app-p-y))}', map).text, 'a{--agl-x:1;color:var(--agl-primary-color,var(--app-p-y))}');
    // spec AC-9: an app that keeps `prefix: 'p'` keeps --p-*.
    assert.equal(rewriteCss('a{color:var(--p-primary-color)}', map, { cssVariables: false }).text, 'a{color:var(--p-primary-color)}');
});

test('attribute selectors: data attributes of the map and the style-tag attribute; an unknown data-p name stays', () => {
    assert.equal(rewriteCss('[data-pc-section = "root" i],[data-p-mine],style[data-primevue-style-id]{}', map).text, '[data-agl-section = "root" i],[data-p-mine],style[data-angulux-style-id]{}');
});

test('a class attribute selector is renamed when its value is a class or a prefix of the map, and reported when it is not', () => {
    const { text, unresolved } = rewriteCss('[class~="p-button"],[class^="p-button-"],[class*="p-"],[class*="p-mine"]{}', map);
    assert.equal(text, '[class~="agl-button"],[class^="agl-button-"],[class*="p-"],[class*="p-mine"]{}');
    assert.deepEqual(
        unresolved.map((u) => u.snippet),
        ['[class*="p-"]']
    );
    assert.match(unresolved[0].reason, /every angulux class/);
});

test('@layer: the primeui layer becomes angulux in a statement and in a block, and a layer of another name stays', () => {
    assert.equal(rewriteCss('@layer reset, primeui, app; @layer primeui { a{} } @layer primeuix {}', map).text, '@layer reset, angulux, app; @layer angulux { a{} } @layer primeuix {}');
});

test('the line of an unresolved occurrence is reported, for the migration to print file:line', () => {
    const { unresolved } = rewriteCss('a {}\n\n[class^="p-"] {}', map);
    assert.equal(unresolved[0].line, 3);
});

test('the names read from the map are matched as written, metacharacters and backslashes included', () => {
    const odd = { ...map, cssVarPrefix: { from: '--p\\.x-', to: '--agl-' }, layer: { from: 'prime.ui', to: 'angulux' } };
    assert.equal(rewriteCss('a{color:var(--p\\.x-c);color:var(--pAx-c)} @layer primeXui, prime.ui;', odd).text, 'a{color:var(--agl-c);color:var(--pAx-c)} @layer primeXui, angulux;');
});

const HTML_FIXTURES = join(ROOT, 'tools/rename-23/fixtures/html');
const htmlPairs = readdirSync(HTML_FIXTURES)
    .filter((f) => f.includes('.input.'))
    .map((input) => [input, input.replace('.input.', '.expected.')]);
/** The library fixture is an inline template of angulux itself; the other is an app's. */
const scopeOf = (file) => (file.startsWith('library.') ? 'library' : 'app');
const template = (html, options) => rewriteTemplate(html, map, options).text;

test('the template fixtures exist: an app template and a library inline template', () => {
    assert.deepEqual(htmlPairs.map(([input]) => input).sort(), ['app.input.html', 'library.input.html']);
});

for (const [input, expected] of htmlPairs) {
    test(`rewriteTemplate: ${input} becomes ${expected}, and rewriting the result changes nothing`, () => {
        const source = readFileSync(join(HTML_FIXTURES, input), 'utf8');
        const want = readFileSync(join(HTML_FIXTURES, expected), 'utf8');
        const scope = scopeOf(input);
        assert.equal(template(source, { scope }), want);
        assert.equal(template(want, { scope }), want);
    });
}

test('the fixtures report what the rewrite cannot place: the app\'s p-button string of an interpolation, the p- + kind of the library', () => {
    const app = rewriteTemplate(readFileSync(join(HTML_FIXTURES, 'app.input.html'), 'utf8'), map, { scope: 'app' });
    assert.deepEqual(app.unresolved.map(({ line, snippet }) => [line, snippet]), [[10, 'p-button']]);
    const library = rewriteTemplate(readFileSync(join(HTML_FIXTURES, 'library.input.html'), 'utf8'), map, { scope: 'library' });
    assert.deepEqual(library.unresolved.map(({ line, snippet }) => [line, snippet]), [[11, 'p-']]);
});

test('a class list keeps every name outside the map, mixed with angulux classes, quoted or not', () => {
    assert.equal(template('<a class="p-button p-4 mine p-component"></a>'), '<a class="agl-button p-4 mine agl-component"></a>');
    assert.equal(template('<a class=p-button></a>'), '<a class=agl-button></a>');
    assert.equal(template('<a styleClass="p-button-sm" iconClass="p-mine p-button-icon"></a>'), '<a styleClass="agl-button-sm" iconClass="p-mine agl-button-icon"></a>');
});

test('a name finished at run time: a prefix of the map is renamed, p- alone is reported, an app prefix stays', () => {
    const { text, unresolved } = rewriteTemplate(`<a [class]="'p-button-' + size" [ngClass]="'p-' + kind" class="p-mine-{{ x }}"></a>`, map);
    assert.equal(text, `<a [class]="'agl-button-' + size" [ngClass]="'p-' + kind" class="p-mine-{{ x }}"></a>`);
    assert.deepEqual(unresolved.map((u) => u.snippet), ['p-']);
    assert.match(unresolved[0].reason, /run time/);
});

test('template literals in a class binding: the text around each value is a class list', () => {
    assert.equal(template('<a [class]="`p-chip ${x ? \'p-chip-image\' : \'\'} p-button-${size}`"></a>'), '<a [class]="`agl-chip ${x ? \'agl-chip-image\' : \'\'} agl-button-${size}`"></a>');
});

test('text, comments and other attributes are not class positions and stay as written', () => {
    const html = '<!-- class="p-button" --><p title="p-button" data-phase="p-button">p-button {{ label }}</p><img alt="p-button" src="img/p-button.png">';
    assert.equal(template(html), html);
});

test('animation classes: animate.enter / animate.leave, aglMotionName and the name of <agl-motion>; a name attribute elsewhere stays', () => {
    assert.equal(
        template(`<div animate.enter="p-overlay-mask-enter-active" [animate.leave]="'p-overlay-mask-leave-active'" aglMotionName="p-anchored-overlay"></div><agl-motion name="p-anchored-overlay" /><input name="p-anchored-overlay" />`),
        `<div animate.enter="agl-overlay-mask-enter-active" [animate.leave]="'agl-overlay-mask-leave-active'" aglMotionName="agl-anchored-overlay"></div><agl-motion name="agl-anchored-overlay" /><input name="p-anchored-overlay" />`
    );
});

test('an app expression string that names an angulux class where the rewrite cannot place it is reported, and stays', () => {
    const html = `<agl-select [motionOptions]="{ name: 'p-anchored-overlay' }" [label]="'Save'" (click)="go('p-' + kind)"></agl-select>`;
    const { text, unresolved } = rewriteTemplate(html, map);
    assert.equal(text, html);
    assert.deepEqual(unresolved.map((u) => u.snippet), ['p-anchored-overlay', 'p-']);
});

test('pass-through keys in an app: object keys of [pt] and the PT inputs, quoted or shorthand; an app identifier of the same name stays', () => {
    assert.equal(
        template(`<agl-select [pt]="{ 'pcOverlay': overlay, pcFilter }" [pButtonPT]="{ pcBadge: { root: 'p-badge-sm' } }" [value]="pcOverlay"></agl-select>`),
        `<agl-select [pt]="{ 'aglOverlay': overlay, aglFilter: pcFilter }" [aglButtonPT]="{ aglBadge: { root: 'agl-badge-sm' } }" [value]="pcOverlay"></agl-select>`
    );
});

test('the library renames its pc identifiers and pc strings everywhere; an app does not', () => {
    const html = `<i [class]="cx('pcSortBadge')" (click)="$pcButton.toggle(pcFluid)"></i>`;
    assert.equal(template(html, { scope: 'library' }), `<i [class]="cx('aglSortBadge')" (click)="$aglButton.toggle(aglFluid)"></i>`);
    assert.equal(template(html, { scope: 'app' }), html);
});

test('a dotted PassThrough path in the library is renamed by its pc head; a path under another head stays', () => {
    const html = `<svg [aglBind]="getHeaderCheckboxPTOptions('pcHeaderCheckbox.icon')" [pt]="ptm('root.icon')"></svg>`;
    assert.equal(template(html, { scope: 'library' }), `<svg [aglBind]="getHeaderCheckboxPTOptions('aglHeaderCheckbox.icon')" [pt]="ptm('root.icon')"></svg>`);
});

test('binding names: [class.x], [attr.x], [style.--x], static data attributes and the 15 inputs in every binding form', () => {
    assert.equal(
        template('<a [class.p-button]="a" [attr.data-pc-name]="n" [style.--p-gap.px]="g" data-pc-section="root" [(pButtonPT)]="pt" bind-pTooltipPT="pt" pBadgeUnstyled></a>'),
        '<a [class.agl-button]="a" [attr.data-agl-name]="n" [style.--agl-gap.px]="g" data-agl-section="root" [(aglButtonPT)]="pt" bind-aglTooltipPT="pt" aglBadgeUnstyled></a>'
    );
});

test('styles in a template: a <style> element, ngStyle keys and the style attribute; --p- kept on request', () => {
    const html = '<style>.p-button { color: var(--p-c); }</style><a [ngStyle]="{ \'--p-gap\': g }" style="color: var(--p-c)"></a>';
    assert.equal(template(html), '<style>.agl-button { color: var(--agl-c); }</style><a [ngStyle]="{ \'--agl-gap\': g }" style="color: var(--agl-c)"></a>');
    assert.equal(template(html, { cssVariables: false }), '<style>.agl-button { color: var(--p-c); }</style><a [ngStyle]="{ \'--p-gap\': g }" style="color: var(--p-c)"></a>');
});

test('control flow parameters are expressions: @if, @else if, @for, @switch, @case and @let', () => {
    const html = "@if ($pcButton) {} @else if (pcFluid) {} @for (b of $pcButtons; track b) {} @switch (pcTabs) { @case ('pcSortBadge') {} } @let x = pcFluid;";
    assert.equal(template(html, { scope: 'library' }), "@if ($aglButton) {} @else if (aglFluid) {} @for (b of $pcButtons; track b) {} @switch (aglTabs) { @case ('aglSortBadge') {} } @let x = aglFluid;");
});

/** Every template of the library: its .html files and the inline `template` of its components. */
function libraryTemplates() {
    const files = execFileSync('git', ['ls-files', 'packages/angulux/src'], { cwd: ROOT, encoding: 'utf8' })
        .split('\n')
        .filter((f) => /\.(ts|html)$/.test(f) && !f.endsWith('.spec.ts'));
    const templates = [];
    for (const file of files) {
        const text = readFileSync(join(ROOT, file), 'utf8');
        if (file.endsWith('.html')) templates.push([file, text]);
        else if (text.includes('template:')) {
            const visit = (node) => {
                if (ts.isPropertyAssignment(node) && node.name.getText() === 'template' && ts.isStringLiteralLike(node.initializer)) templates.push([file, node.initializer.text]);
                ts.forEachChild(node, visit);
            };
            visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true));
        }
    }
    return templates;
}

test('the library\'s own templates: each rewrites without a report, and no pc key, data attribute or class position of the map is left', () => {
    const templates = libraryTemplates();
    assert.ok(templates.length > 100, `only ${templates.length} templates found`);
    const escape = (name) => name.replace(/[\\^$.*+?()[\]{}|\/-]/g, '\\$&');
    const pc = new RegExp(`(?<![\\w$])(?:${Object.keys(map.ptKeys).map(escape).join('|')})(?![\\w$])`);
    const data = new RegExp(`(?<![\\w-])(?:${Object.keys(map.attributes).map(escape).join('|')})(?![\\w-])`);
    const left = [];
    let changed = 0;
    for (const [file, body] of templates) {
        const { text, unresolved } = rewriteTemplate(body, map, { scope: 'library' });
        if (text !== body) changed += 1;
        for (const u of unresolved) left.push(`${file}: reported ${u.snippet}`);
        if (pc.test(text)) left.push(`${file}: ${pc.exec(text)[0]}`);
        if (data.test(text)) left.push(`${file}: ${data.exec(text)[0]}`);
        // the rule the map was generated by: every class token of the template text
        for (const [, name] of text.matchAll(/(?<![\w-])\.?(p-[a-zA-Z][\w-]*)/g)) if (Object.hasOwn(map.classes, name) || Object.hasOwn(map.classPrefixes, name)) left.push(`${file}: ${name}`);
        assert.equal(rewriteTemplate(text, map, { scope: 'library' }).text, text, `${file}: a second rewrite changed it`);
    }
    assert.deepEqual(left, []);
    assert.ok(changed > 30, `only ${changed} templates changed`);
});

const TS_FIXTURES = join(ROOT, 'tools/rename-23/fixtures/ts');
const tsPairs = readdirSync(TS_FIXTURES)
    .filter((f) => f.includes('.input.'))
    .map((input) => [input, input.replace('.input.', '.expected.')]);
const script = (source, options = {}) => rewriteTs(source, map, { ts, ...options });

test('the TypeScript fixtures exist: an app component with its preset and providers, an app spec, a library component', () => {
    assert.deepEqual(tsPairs.map(([input]) => input).sort(), ['app.input.ts', 'app.spec.input.ts', 'library.input.ts']);
});

for (const [input, expected] of tsPairs) {
    test(`rewriteTs: ${input} becomes ${expected}, and rewriting the result changes nothing`, () => {
        const source = readFileSync(join(TS_FIXTURES, input), 'utf8');
        const want = readFileSync(join(TS_FIXTURES, expected), 'utf8');
        const options = { scope: scopeOf(input), fileName: input };
        assert.equal(script(source, options).text, want);
        assert.equal(script(want, options).text, want);
    });
}

test('the report names file:line for what was built at run time or sits where the rename cannot tell what it is', () => {
    const reported = (input) =>
        script(readFileSync(join(TS_FIXTURES, input), 'utf8'), { scope: scopeOf(input), fileName: input }).unresolved.map(({ file, line, snippet }) => `${file}:${line} ${snippet}`);
    assert.deepEqual(reported('app.input.ts'), ['app.input.ts:32 pcFilter', 'app.input.ts:39 p-', 'app.input.ts:40 p-button']);
    assert.deepEqual(reported('app.spec.input.ts'), []);
    assert.deepEqual(reported('library.input.ts'), [], "the library's 'p-' + kind is renamed: every class of the library is agl- after the rename");
});

test('rewriteTs takes the TypeScript compiler from its caller, so the core itself imports nothing', () => {
    assert.throws(() => rewriteTs('const a = 1;', map), /pass \{ ts \}/);
});

test('a module path is not a class: imports and exports stay and are not reported', () => {
    const source = "import { a } from './p-button';\nexport * from './p-select';\n";
    const { text, unresolved } = script(source);
    assert.deepEqual({ text, unresolved }, { text: source, unresolved: [] });
});

test('every way an app types a PassThrough object: annotation, as, satisfies, a typed field, a signal or input type argument, pt/ptOptions', () => {
    const source = [
        "const a = { pcOverlay: 'p-select' } as SelectPassThrough;",
        "const b = { pcOverlay: {} } satisfies Partial<SelectPassThrough>;",
        "class C { pt: SelectPassThrough = { pcFilter, root: { 'data-pc-section': 'x' } }; s = input<SelectPassThrough>({ pcOverlay: {} }); }",
        "const d = { ptOptions: { mergeSections: true }, pt: { select: { pcFilter: 'p-mine' } } };"
    ].join('\n');
    assert.equal(
        script(source).text,
        [
            "const a = { aglOverlay: 'agl-select' } as SelectPassThrough;",
            "const b = { aglOverlay: {} } satisfies Partial<SelectPassThrough>;",
            "class C { pt: SelectPassThrough = { aglFilter: pcFilter, root: { 'data-agl-section': 'x' } }; s = input<SelectPassThrough>({ aglOverlay: {} }); }",
            "const d = { ptOptions: { mergeSections: true }, pt: { select: { aglFilter: 'p-mine' } } };"
        ].join('\n')
    );
});

test('a stylesheet built with a value: the class around the value is renamed by its prefix, p- before a value is reported, --p- kept on request', () => {
    const { text, unresolved } = script('const css = `.p-button-${size} { color: var(--p-c); } .p-${kind} {}`;\nconst s = { styles: [css] };\nconst x = { css: `.p-button-${size} { color: var(--p-c); } .p-${kind} {}` };');
    assert.equal(text.split('\n')[2], 'const x = { css: `.agl-button-${size} { color: var(--agl-c); } .p-${kind} {}` };');
    assert.deepEqual(unresolved.map((u) => [u.line, u.snippet]), [[1, 'p-button-'], [1, 'p-'], [3, 'p-']]);
    assert.equal(script('const x = { css: `.p-a { color: var(--p-c); }` };', { cssVariables: false }).text, 'const x = { css: `.p-a { color: var(--p-c); }` };');
});

test('the library\'s own sources: after the rewrite, the readers the map was generated by find none of the names it renames', () => {
    const files = trackedSources(['packages/angulux/src']);
    assert.ok(files.length > 300, `only ${files.length} sources`);
    const left = [];
    let changed = 0;
    for (const file of files) {
        const source = readFileSync(join(ROOT, file), 'utf8');
        const { text, unresolved } = rewriteTs(source, map, { ts, scope: 'library', fileName: file });
        if (text !== source) changed += 1;
        for (const u of unresolved) left.push(`${file}:${u.line} reported ${u.snippet}`);
        const { classes, prefixes } = codeClassNames(text, file);
        for (const name of [...classes, ...prefixes]) if (Object.hasOwn(map.classes, name) || Object.hasOwn(map.classPrefixes, name)) left.push(`${file}: ${name}`);
        for (const name of dataAttributeNames(text, file)) if (Object.hasOwn(map.attributes, name)) left.push(`${file}: ${name}`);
        for (const name of pInputNames(text, file)) left.push(`${file}: input ${name}`);
        for (const name of pcNames(text, file)) left.push(`${file}: ${name}`);
        if (text !== source) assert.equal(rewriteTs(text, map, { ts, scope: 'library', fileName: file }).text, text, `${file}: a second rewrite changed it`);
    }
    assert.deepEqual(left, []);
    assert.ok(changed > 100, `only ${changed} sources changed`);
});

test('library scope follows the names into comments and regular expressions, and leaves names outside the map there too', () => {
    const source = [
        '/** Passes attributes to the pcBadge of a .p-button; data-pc-id is not in the map. */',
        "const id = /^pn_id_\\d+$/; // the p-4 utility stays",
        "expect(el.matches('.p-button')).toBe(true); /* p-button-label */"
    ].join('\n');
    assert.equal(
        script(source, { scope: 'library' }).text,
        [
            '/** Passes attributes to the aglBadge of a .agl-button; data-pc-id is not in the map. */',
            "const id = /^agl_id_\\d+$/; // the p-4 utility stays",
            "expect(el.matches('.agl-button')).toBe(true); /* agl-button-label */"
        ].join('\n')
    );
});

test('library scope renames the one-off names of the map and its two internal rules: uuid(\'pc\') with /^pc\\d/, and prefix: \'p\'', () => {
    const source = [
        "$attrSelector = uuid('pc'); const other = uuid('pcx');",
        "expect(names.filter((n) => /^pc\\d+$/.test(n))).toEqual([]);",
        "const ids = [uuid('pn_id_'), uuid('pui_id_')];",
        "const theme = { options: { prefix: 'p', cssLayer: { name: 'primeui', order: 'primeui' } }, other: { prefix: 'px' } };",
        "acc.push(`<style data-primevue-style-id=\"${id}\">`); import a from '@primeuix/themes';"
    ].join('\n');
    const { text, edits } = script(source, { scope: 'library' });
    assert.equal(
        text,
        [
            "$attrSelector = uuid('agl'); const other = uuid('pcx');",
            "expect(names.filter((n) => /^agl\\d+$/.test(n))).toEqual([]);",
            "const ids = [uuid('agl_id_'), uuid('agl_id_')];",
            "const theme = { options: { prefix: 'agl', cssLayer: { name: 'angulux', order: 'angulux' } }, other: { prefix: 'px' } };",
            "acc.push(`<style data-angulux-style-id=\"${id}\">`); import a from '@primeuix/themes';"
        ].join('\n')
    );
    for (const edit of edits) assert.equal(source.slice(edit.start, edit.end), edit.from);
});

test('libraryEdits: one entry per token, with its index, never overlapping', () => {
    const raw = '.p-button[data-pc-section="root"] { color: var(--p-c); } pcBadge pButtonPT';
    assert.deepEqual(
        libraryEdits(raw, map).map(({ index, from, to }) => [raw.slice(index, index + from.length) === from, from, to]),
        [
            [true, 'p-button', 'agl-button'],
            [true, 'data-pc-section', 'data-agl-section'],
            [true, '--p-', '--agl-'],
            [true, 'pcBadge', 'aglBadge'],
            [true, 'pButtonPT', 'aglButtonPT']
        ]
    );
});

test('rewriteCss renames the keyframes of the library where a stylesheet names them, and leaves an app\'s own', () => {
    const css = [
        '@keyframes p-progressspinner-dash { to { opacity: 1; } }',
        '@-webkit-keyframes p-skeleton-animation { to { opacity: 1; } }',
        '@keyframes p-mine { to { opacity: 1; } }',
        '.spin { animation: p-progressspinner-dash 1.5s ease-in-out infinite, p-mine 2s; }',
        '.load { animation-name: p-skeleton-animation; -webkit-animation-name: p-skeleton-animation; }',
        '.other { transition-property: p-progressspinner-dash; }'
    ].join('\n');
    assert.deepEqual(rewriteCss(css, map), {
        text: [
            '@keyframes agl-progressspinner-dash { to { opacity: 1; } }',
            '@-webkit-keyframes agl-skeleton-animation { to { opacity: 1; } }',
            '@keyframes p-mine { to { opacity: 1; } }',
            '.spin { animation: agl-progressspinner-dash 1.5s ease-in-out infinite, p-mine 2s; }',
            '.load { animation-name: agl-skeleton-animation; -webkit-animation-name: agl-skeleton-animation; }',
            '.other { transition-property: p-progressspinner-dash; }'
        ].join('\n'),
        unresolved: []
    });
});

test('libraryClassName: a class, a prefix, a keyframes name, and a prefix only a reader of the classes writes', () => {
    assert.equal(libraryClassName('p-button', map), 'agl-button');
    assert.equal(libraryClassName('p-button-', map), 'agl-button-');
    assert.equal(libraryClassName('p-progressspinner-dash', map), 'agl-progressspinner-dash');
    assert.equal(libraryClassName('p-datepicker-select-', map), 'agl-datepicker-select-');
    for (const name of ['p-', 'p-zzz-', 'p-4', 'p-px', 'p-bind', 'p-mine']) assert.equal(libraryClassName(name, map), null, name);
    assert.ok(!Object.hasOwn(map.classPrefixes, 'p-datepicker-select-'), 'the spec prefix is not one the library writes');

    const spec = "const button = (root, part) => root.querySelector(`.p-datepicker-select-${part}`); const odd = `.p-zzz-${x}`;";
    assert.equal(script(spec, { scope: 'library' }).text, "const button = (root, part) => root.querySelector(`.agl-datepicker-select-${part}`); const odd = `.p-zzz-${x}`;");
});

test('library scope: a class completed at run time from a prefix of the map, and the bare prefix in code and in a selector, keep the class rule; comments keep a bare p-', () => {
    const source = [
        "expect(button.classList.contains('p-button-primary')).toBe(true); const upload = host.querySelector('.p-fileupload-upload');",
        "const own = classes.some((token) => token.startsWith('p-') && token.slice('p-'.length) === key); el.classList.add('p-' + kind);",
        "const owner = parent.closest('[class*=\"p-\"]'); const css = `.p-floatlabel:has([class^='p-'][class$='-fluid']) { top: 0; }`;",
        "const built = `p-${kind}`; // a utility class that starts with `p-` stays a utility: p-4, p-px",
        "const kept = ['p-4', 'p-px', 'p-mine', 'p-zzz-'];"
    ].join('\n');
    const { text, unresolved, edits } = script(source, { scope: 'library' });
    assert.equal(
        text,
        [
            "expect(button.classList.contains('agl-button-primary')).toBe(true); const upload = host.querySelector('.agl-fileupload-upload');",
            "const own = classes.some((token) => token.startsWith('agl-') && token.slice('agl-'.length) === key); el.classList.add('agl-' + kind);",
            "const owner = parent.closest('[class*=\"agl-\"]'); const css = `.agl-floatlabel:has([class^='agl-'][class$='-fluid']) { top: 0; }`;",
            "const built = `agl-${kind}`; // a utility class that starts with `p-` stays a utility: p-4, p-px",
            "const kept = ['p-4', 'p-px', 'p-mine', 'p-zzz-'];"
        ].join('\n')
    );
    assert.deepEqual(unresolved, []);
    for (const edit of edits) assert.equal(source.slice(edit.start, edit.end), edit.from);
});

test('app scope reports the bare prefix and a regular expression naming angulux classes, and reads a selector or stylesheet written with escaped quotes', () => {
    const source = [
        "const own = [...el.classList].find((c) => c.startsWith('p-'));",
        "const dotted = selector.startsWith('.p-');",
        'const own2 = [...el.classList].find((c) => /^p-/.test(c));',
        'const isButton = /\\bp-button\\b/.test(cls) || /p-button-(?:sm|lg)$/.test(cls);',
        'const mine = /p-4|p-mine|\\.p-zzz-/.test(cls);',
        'document.querySelector("[class^=\\"p-\\"]");',
        'document.querySelector("[data-pc-name=\\"button\\"] .p-button");',
        "const s = { styles: '[data-pc-section=\\'root\\'] { color: var(--p-c) }' };",
        'const both = "a\\\\\\"b" + document.querySelector(".md\\\\:p-4 [data-p-disabled=\\"true\\"]");',
        "const padding = 'p-4';"
    ].join('\n');
    const { text, unresolved } = script(source);
    const lines = text.split('\n');
    assert.equal(lines[6], 'document.querySelector("[data-agl-name=\\"button\\"] .agl-button");');
    assert.equal(lines[7], "const s = { styles: '[data-agl-section=\\'root\\'] { color: var(--agl-c) }' };");
    assert.equal(lines[8], 'const both = "a\\\\\\"b" + document.querySelector(".md\\\\:p-4 [data-agl-disabled=\\"true\\"]");', 'every other escape stays as written: the escaped backslash of a Tailwind class, the one before an escaped quote');
    for (const index of [0, 1, 2, 3, 4, 5, 9]) assert.equal(lines[index], source.split('\n')[index], `line ${index + 1} is reported or left, not rewritten`);
    assert.deepEqual(
        unresolved.map((u) => [u.line, u.snippet]),
        [
            [1, 'p-'],
            [2, '.p-'],
            [3, '/^p-/'],
            [4, '/\\bp-button\\b/'],
            [4, '/p-button-(?:sm|lg)$/'],
            [6, '[class^="p-"]']
        ],
        'p-4, p-mine and p-zzz- are not angulux classes: their expression is not reported'
    );
    assert.match(unresolved[0].reason, /agl-/);
    assert.match(unresolved[2].reason, /regular expression/);
    const again = script(text);
    assert.equal(again.text, text, 'rewriting the result changes nothing');
});

test('rewriteAppFile: what an app migration reads, chosen by extension, with the report naming the file', () => {
    for (const name of ['a.css', 'a.scss', 'a.sass', 'a.less', 'a.html', 'a.ts', 'a.spec.ts']) assert.ok(APP_SOURCE.test(name), name);
    for (const name of ['a.md', 'a.js', 'a.mjs', 'a.json', 'a.htm', 'a.tsx']) assert.equal(rewriteAppFile(name, '.p-button', map, { ts }), null, name);
    assert.equal(rewriteAppFile('src/a.scss', '.p-button { color: var(--p-c); }', map, { ts }).text, '.agl-button { color: var(--agl-c); }');
    assert.equal(rewriteAppFile('src/a.less', '.p-select { gap: 0; }', map, { ts }).text, '.agl-select { gap: 0; }');
    assert.equal(rewriteAppFile('src/a.html', '<div class="p-button p-4" [pButtonPT]="pt"></div>', map, { ts }).text, '<div class="agl-button p-4" [aglButtonPT]="pt"></div>');
    assert.equal(rewriteAppFile('src/a.ts', "el.querySelector('.p-button');", map, { ts }).text, "el.querySelector('.agl-button');");
    assert.equal(rewriteAppFile('src/a.scss', 'a { color: var(--p-c); }', map, { ts, cssVariables: false }).text, 'a { color: var(--p-c); }');
    const { unresolved } = rewriteAppFile('src/app/a.ts', "\nel.classList.add('p-' + kind);", map, { ts });
    assert.deepEqual(unresolved.map((u) => [u.file, u.line, u.snippet]), [['src/app/a.ts', 2, 'p-']]);
    for (const [name, text] of [['src/a.css', '[class^="p-"] {}'], ['src/a.html', "<div [class]=\"'p-' + kind\"></div>"]]) {
        assert.deepEqual(rewriteAppFile(name, text, map, { ts }).unresolved.map((u) => u.file), [name], `a report from ${name} names it`);
    }
});

test('setsThemePrefix: the theme options of an app set the prefix to p, and nothing else does', () => {
    const sets = (text) => setsThemePrefix(text, map, { ts });
    assert.equal(sets("provideAngulux({ theme: { preset: Lux, options: { prefix: 'p', darkModeSelector: '.dark' } } });"), true);
    assert.equal(sets('providePrimeNG({ theme: { options: { "prefix": "p" } } });'), true);
    assert.equal(sets("const o = { options: { cssLayer: { name: 'x' }, prefix: 'p' } };"), true, 'after a nested object');
    assert.equal(sets("const o = { options: { prefix: 'app' } };"), false, 'another prefix');
    assert.equal(sets("const o = { icons: { prefix: 'p' } };"), false, 'not the options');
    assert.equal(sets("const o = { prefix: 'p' };"), false, 'not in an object of its own');
});

/* data-pc-name carries a pass-through key lowercased (`pccolumnfilterbutton`); in 23 the key is aglColumnFilterButton, so the value is `aglcolumnfilterbutton`. */

test('ptKeyValue: a lowercased pass-through key of the map is renamed, another value is not', () => {
    assert.equal(ptKeyValue('pccolumnfilterbutton', map), 'aglcolumnfilterbutton');
    assert.equal(ptKeyValue('pcpaginator', map), 'aglpaginator');
    assert.equal(ptKeyValue('button', map), null);
    assert.equal(ptKeyValue('pcColumnFilterButton', map), null, 'the DOM value is lowercase');
    assert.equal(ptKeyValue('pcmine', map), null);
});

test('a string that is a whole lowercased pass-through key: the library renames it, an app is told', () => {
    const source = [
        "await expect(clear).toHaveAttribute('data-pc-name', 'pcfilterclearbutton');",
        'expect(root.getAttribute("data-pc-name")).toBe(`pcoptioncheckbox`);',
        "const kept = ['pcmine', 'button', 'pcfilter clear', 'xpcfilter', 'pcFilter'];",
        ''
    ].join('\n');
    const library = rewriteTs(source, map, { ts, scope: 'library', fileName: 'upstream-repro.spec.ts' });
    assert.equal(
        library.text,
        [
            "await expect(clear).toHaveAttribute('data-agl-name', 'aglfilterclearbutton');",
            'expect(root.getAttribute("data-agl-name")).toBe(`agloptioncheckbox`);',
            "const kept = ['pcmine', 'button', 'pcfilter clear', 'xpcfilter', 'aglFilter'];",
            ''
        ].join('\n')
    );
    assert.deepEqual(
        library.edits.filter(({ from }) => /^pc[a-z]+$/.test(from)).map(({ from, to }) => [from, to]),
        [
            ['pcfilterclearbutton', 'aglfilterclearbutton'],
            ['pcoptioncheckbox', 'agloptioncheckbox']
        ]
    );
    const app = rewriteTs(source, map, { ts, scope: 'app', fileName: 'app.spec.ts' });
    assert.match(app.text, /toHaveAttribute\('data-agl-name', 'pcfilterclearbutton'\)/, 'an app keeps the value: its position does not say it is the DOM name');
    const told = app.unresolved.filter(({ snippet }) => /^pc[a-z]+$/.test(snippet));
    assert.deepEqual(
        told.map(({ snippet, line }) => [snippet, line]),
        [
            ['pcfilterclearbutton', 1],
            ['pcoptioncheckbox', 2]
        ]
    );
    assert.match(told[0].reason, /aglfilterclearbutton/, 'the report names the 23 value');
});

test('a data-pc-name selector naming a pass-through key gets the 23 value, in every scope', () => {
    const css = rewriteCss('[data-pc-name="pcpaginator"] .p-paginator, [data-pc-name=pcfilter], [data-pc-name="button"], [data-pc-name="pcmine"] {}', map);
    assert.equal(css.text, '[data-agl-name="aglpaginator"] .agl-paginator, [data-agl-name=aglfilter], [data-agl-name="button"], [data-agl-name="pcmine"] {}');
    const spec = "const input = fixture.debugElement.query(By.css('[data-pc-name=\"pcfilter\"]'));\nconst el = document.querySelector(\"[data-pc-name='pcoverlay']\");\n";
    const app = rewriteTs(spec, map, { ts, scope: 'app', fileName: 'select.spec.ts' });
    assert.equal(app.text, "const input = fixture.debugElement.query(By.css('[data-agl-name=\"aglfilter\"]'));\nconst el = document.querySelector(\"[data-agl-name='agloverlay']\");\n");
    const source = "const button = findSingle(this.el.nativeElement, '[data-pc-name=\"pccolumnfilterbutton\"]');\nconst label = event.target.closest('[data-pc-name=\\'pcaddrulebuttonlabel\\']');\n";
    const library = rewriteTs(source, map, { ts, scope: 'library', fileName: 'table.ts' });
    assert.equal(library.text, "const button = findSingle(this.el.nativeElement, '[data-agl-name=\"aglcolumnfilterbutton\"]');\nconst label = event.target.closest('[data-agl-name=\\'agladdrulebuttonlabel\\']');\n");
    assert.deepEqual(
        libraryEdits('[data-pc-name="pcfilter"]', map).map(({ from, to }) => [from, to]),
        [
            ['data-pc-name', 'data-agl-name'],
            ['pcfilter', 'aglfilter']
        ]
    );
});
