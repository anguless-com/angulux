import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import ts from 'typescript';
import { ROOT, MAP_FILE } from '../rename-23/map.mjs';
import { renameClass, rewriteCss, rewriteTemplate } from '../rename-23/rewrite-core.mjs';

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
