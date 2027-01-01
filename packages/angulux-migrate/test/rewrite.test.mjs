import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rewrite, rewriteManifestFile } from '../src/rewrite.mjs';

// Each of these was found with the pages of PrimeNG 21.1.9 itself, migrated and compiled against angulux 22.11.0.
const html = (text) => rewrite(text).text;
const code = (text) => rewrite(text, { code: true }).text;
const byHand = (text, options) => rewrite(text, options).findings.filter(({ category }) => category === 'manual').map(({ line, from, to }) => `${line} ${from}: ${to}`);

test('an element of the project whose name begins like one of the library is left whole', () => {
    // The open tag became <agl-table-tools>, the closing one stayed, and the report named neither.
    const own = '<p-table-tools [x]="1"></p-table-tools>\n<p-tab-strip />\n<p-buttons></p-buttons>';

    assert.equal(html(own), own);
    assert.deepEqual(rewrite(own).findings, []);
    assert.equal(html('<p-table\n  [value]="v"\n></p-table\n>'), '<agl-table\n  [value]="v"\n></agl-table\n>');
});

test('the inputs of a directive that carry its name go along', () => {
    assert.equal(
        html(`<tr [pSelectableRow]="row" [pSelectableRowIndex]="i" pSelectableRowDisabled><td [pEditableColumn]="row" [pEditableColumnField]="'a'"></td></tr><input pInputText pSize="small">`),
        `<tr [aglSelectableRow]="row" [aglSelectableRowIndex]="i" aglSelectableRowDisabled><td [aglEditableColumn]="row" [aglEditableColumnField]="'a'"></td></tr><input aglInputText aglSize="small">`
    );
    assert.equal(html('<div [pDraggable]="x" *pMine (pMotionOnEnter)="a()" [(pSize)]="b">'), '<div [aglDraggable]="x" *pMine (aglMotionOnEnter)="a()" [(aglSize)]="b">');
});

test('a name is an attribute only in a tag, not in a sentence, a value or a variable', () => {
    const text = '<p title="use pTooltip here">Write pTooltip or pButton </p>';

    assert.equal(html(text), text);

    const variable = 'for (let i = 0; i<n; i++) { let pSize = 10; }\nconst all = new Map<string, number>();\nlet pBadge = "a > b";\n';

    assert.equal(code(variable), variable);
    assert.equal(code('class A { constructor(a: Map<constructor>) {} }'), 'class A { constructor(a: Map<constructor>) {} }');
});

test('a pTemplate becomes the name of its template', () => {
    // As an attribute of its own, aglTemplate="header", no directive reads it: the build passes and the header is empty.
    assert.equal(html('<p-table><ng-template pTemplate="header" let-columns>'), '<agl-table><ng-template #header let-columns>');
    assert.equal(html(`<p-table><ng-template [pTemplate]="'body'" let-row>`), '<agl-table><ng-template #body let-row>');
    assert.equal(code("template: '<p-card><ng-template pTemplate=\"title\">A</ng-template></p-card>'"), "template: '<agl-card><ng-template #title>A</ng-template></agl-card>'");
    assert.equal(code(String.raw`template: "<p-card><ng-template pTemplate=\"title\">A</ng-template></p-card>"`), 'template: "<agl-card><ng-template #title>A</ng-template></agl-card>"');
});

test('a template that has the name already keeps it once', () => {
    assert.equal(html('<p-table><ng-template #header pTemplate="header" let-c><ng-template pTemplate="body" #body><ng-template #mine pTemplate="footer">'), '<agl-table><ng-template #header let-c><ng-template #body><ng-template #mine #footer>');
    assert.equal(html('<p-tree><ng-template #node\n  pTemplate="default"></ng-template></p-tree>'), '<agl-tree><ng-template #node></ng-template></agl-tree>');
});

test('a pTemplate takes the name that its component reads', () => {
    assert.equal(html('<p-toolbar><ng-template pTemplate="left">'), '<agl-toolbar><ng-template #start>');
    assert.equal(html('<p-autoComplete><ng-container *ngIf="a"><ng-template let-x pTemplate="selectedItem">'), '<agl-autoComplete><ng-container *ngIf="a"><ng-template let-x #selecteditem>');
    // The component around it, not the one before it
    assert.equal(html('<p-toolbar><p-button /><p-checkbox></p-checkbox><ng-template pTemplate="right">'), '<agl-toolbar><agl-button /><agl-checkbox></agl-checkbox><ng-template #end>');
    // Any other name was the content, or the item
    assert.equal(html('<p-panel><ng-template pTemplate="body">'), '<agl-panel><ng-template #content>');
    assert.equal(html('<p-splitter><ng-template pTemplate>'), '<agl-splitter><ng-template #panel>');
});

test('a pTemplate that angulux has no place for is left, and listed', () => {
    const own = '<my-card><ng-template pTemplate="title"></ng-template></my-card>';

    assert.equal(html(own), own);
    assert.deepEqual(byHand(own), ['1 pTemplate="title": angulux has no pTemplate: give the template a name, <ng-template #title>, and read it with contentChild()']);
    assert.deepEqual(byHand('<p-table>\n<ng-template pTemplate="frozenheader">'), ['2 pTemplate="frozenheader": p-table of angulux has no such template']);
    assert.deepEqual(byHand('<p-select>\n<ng-template #cancelicon>'), ['2 #cancelicon: p-select of angulux has no such template']);
    assert.match(byHand('<p-table><ng-template [pTemplate]="name">')[0], /^1 \[pTemplate\]="name": angulux reads a template by its name alone/);
});

test('one template for every node is #node, several by the type of the node are listed', () => {
    assert.equal(html('<p-tree><ng-template let-node pTemplate="default">{{ node.label }}</ng-template></p-tree>'), '<agl-tree><ng-template let-node #node>{{ node.label }}</ng-template></agl-tree>');

    const two = '<p-tree><ng-template let-node pTemplate="url">a</ng-template><ng-template let-node pTemplate="default">b</ng-template></p-tree>';

    assert.equal(html(two), two.replaceAll('p-tree', 'agl-tree'));
    assert.equal(byHand(two).length, 2);
    assert.match(byHand(two)[0], /one template, #node: bring them together there, with @switch \(node\.type\)/);
});

test('<p-header> and <p-footer> become templates of the component around them', () => {
    assert.equal(
        html('<p-dialog><p-header>Title <b>1</b></p-header>Text<p-footer><button pButton></button></p-footer></p-dialog>'),
        '<agl-dialog><ng-template #header>Title <b>1</b></ng-template>Text<ng-template #footer><button aglButton></button></ng-template></agl-dialog>'
    );

    const attributes = '<p-dialog><p-header class="big">Title</p-header></p-dialog>';

    assert.equal(html(attributes), attributes.replaceAll('p-dialog', 'agl-dialog'));
    assert.match(byHand(attributes)[0], /put what is in it into <ng-template #header>/);
});

test('what version 1.0 left half done is finished by another run', () => {
    assert.equal(
        html('<agl-table><ng-template aglTemplate="header"></ng-template><tr [aglSelectableRow]="r" [pSelectableRowIndex]="i"></tr></agl-table><agl-dialog><agl-header>A</agl-header></agl-dialog>'),
        '<agl-table><ng-template #header></ng-template><tr [aglSelectableRow]="r" [aglSelectableRowIndex]="i"></tr></agl-table><agl-dialog><ng-template #header>A</ng-template></agl-dialog>'
    );

    const left = html('<p-tree><ng-template pTemplate="a"></ng-template></p-tree>');

    assert.equal(html(left), left);
    assert.match(byHand(left)[0], /agl-tree with one template, #node/, 'and what needs a hand is listed until it is done');
});

test('an input that angulux does not have is listed', () => {
    assert.deepEqual(byHand('<p-autocomplete [baseZIndex]="5" showTransitionOptions="0s" />'), ['1 [baseZIndex]: p-autocomplete of angulux has no such input', '1 showTransitionOptions: p-autocomplete of angulux has no such input']);
    assert.deepEqual(byHand('<p-select [baseZIndex]="5" />'), []);
});

test('a style that angulux takes as an object is written as one', () => {
    assert.equal(
        html('<p-confirmpopup style="width: 20rem; --gap: 1px; margin-top:calc(1px + 2px) !important;" /><p-treeselect class="a" panelStyle="color:red" />'),
        `<agl-confirmpopup [style]="{ width: '20rem', '--gap': '1px', 'margin-top': 'calc(1px + 2px) !important' }" /><agl-treeselect class="a" [panelStyle]="{ color: 'red' }" />`
    );
    assert.equal(html('<p-button style="width: 1rem" /><p-rating [iconOnStyle]="a" /><p-steps style="" />'), '<agl-button style="width: 1rem" /><agl-rating [iconOnStyle]="a" /><agl-steps style="" />');
    assert.equal(code('template: `<p-steps style="width: 1rem" />`'), 'template: `<agl-steps [style]="{ width: \'1rem\' }" />`');

    for (const [text, options] of [[`<p-steps style="width: {{ w }}px" />`], [`<p-steps style="font-family: 'A'" />`], [`template: '<p-steps style="width: 1rem" />'`, { code: true }]]) {
        assert.equal(rewrite(text, options).text, text.replace('p-steps', 'agl-steps'));
        assert.match(byHand(text, options)[0], /p-steps of angulux takes an object here: \[style\]="\{ width: '10rem' \}"$/);
    }
});

test('the word primeng is a module only where a module is named', () => {
    // The layer of the styles became '@anguless/angulux', which is no name of a layer, and the styles were gone.
    const layer = "options: { cssLayer: { name: 'primeng', order: 'theme, base, primeng' } }\nthis.translate.get('primeng');\n";

    assert.equal(code(layer), layer);
    assert.equal(code("import 'primeng';\nconst a = await import('primeng/button');\njest.mock('primeng');"), "import '@anguless/angulux';\nconst a = await import('@anguless/angulux/button');\njest.mock('@anguless/angulux');");
});

test('a module that angulux does not have keeps its name, and is listed', () => {
    const text = "import { Editor } from 'primeng/editor';\nimport { Calendar } from 'primeng/calendar';\n";

    assert.equal(code(text), text);
    assert.match(byHand(text, { code: true })[0], /^1 primeng\/editor: angulux has no editor/);
    assert.match(byHand(text, { code: true })[1], /^2 primeng\/calendar: neither PrimeNG 21 nor angulux has this module/);
});

test('the names with the old brand are renamed in the code that imports them, and not in its strings and comments', () => {
    assert.equal(
        code(`import { PrimeNG, providePrimeNG } from 'primeng/config';
import { MenuItem, PrimeIcons } from "primeng/api";
// PrimeNG is set up here
const title = 'PrimeNG', quote = /['"]PrimeNG/, half = a / b;
const text = \`PrimeNG \${inject(PrimeNG).ripple({ a: \`\${1}\` })} PrimeNG\`;
class A { primeng: PrimeNG = inject(PrimeNG); icon = PrimeIcons.PLUS; other = theirs.PrimeNG; }
providers: [providePrimeNG({})]
`),
        `import { AnguluxConfig, provideAngulux } from '@anguless/angulux/config';
import { MenuItem, AglIcons } from "@anguless/angulux/api";
// PrimeNG is set up here
const title = 'PrimeNG', quote = /['"]PrimeNG/, half = a / b;
const text = \`PrimeNG \${inject(AnguluxConfig).ripple({ a: \`\${1}\` })} PrimeNG\`;
class A { primeng: AnguluxConfig = inject(AnguluxConfig); icon = AglIcons.PLUS; other = theirs.PrimeNG; }
providers: [provideAngulux({})]
`
    );

    const own = "import { PrimeNG } from './primeng';\nnew PrimeNG();\n";

    assert.equal(code(own), own);
    assert.equal(code("import { PrimeNG as Config } from 'primeng/config';\nclass PrimeNG extends Config {}"), "import { AnguluxConfig as Config } from '@anguless/angulux/config';\nclass PrimeNG extends Config {}");
});

test('a name that the project gave stays, for a template or another file reads it', () => {
    const head = "import { PrimeIcons } from 'primeng/api';\n";
    const headOf = "import { AglIcons } from '@anguless/angulux/api';\n";

    assert.equal(code(`${head}class A { readonly PrimeIcons = PrimeIcons; protected PrimeIcons: typeof PrimeIcons = PrimeIcons; }`), `${headOf}class A { readonly PrimeIcons = AglIcons; protected PrimeIcons: typeof AglIcons = AglIcons; }`);
    assert.equal(code(`${head}const a = { PrimeIcons, b: [PrimeIcons, 1] }, c = { PrimeIcons: 1 }, d = e ? PrimeIcons : null;`), `${headOf}const a = { PrimeIcons: AglIcons, b: [AglIcons, 1] }, c = { PrimeIcons: 1 }, d = e ? AglIcons : null;`);
    assert.equal(code(`${head}export { PrimeIcons };\nexport { PrimeIcons as Icons };`), `${headOf}export { AglIcons as PrimeIcons };\nexport { AglIcons as Icons };`);
    assert.equal(code("export { MenuItem, PrimeIcons } from 'primeng/api';\nconst PrimeIcons = 1;"), "export { MenuItem, AglIcons as PrimeIcons } from '@anguless/angulux/api';\nconst PrimeIcons = 1;");
});

test('PrimeTemplate leaves the imports, and is listed where it does more', () => {
    assert.equal(
        code("import { MenuItem, PrimeTemplate } from 'primeng/api';\nimport { Table } from 'primeng/table';\n@Component({ imports: [Table, PrimeTemplate] })"),
        "import { MenuItem } from '@anguless/angulux/api';\nimport { Table } from '@anguless/angulux/table';\n@Component({ imports: [Table] })"
    );
    assert.equal(
        code("import { PrimeTemplate } from 'primeng/api';\nimport { Table } from 'primeng/table';\n@Component({\n    imports: [\n        PrimeTemplate,\n        Table\n    ]\n})"),
        "import { Table } from '@anguless/angulux/table';\n@Component({\n    imports: [\n        Table\n    ]\n})"
    );
    assert.equal(
        code("import {\n    MenuItem,\n    PrimeTemplate,\n} from 'primeng/api';\nconst all = [\n    Table,\n    PrimeTemplate,\n];"),
        "import {\n    MenuItem,\n} from '@anguless/angulux/api';\nconst all = [\n    Table,\n];"
    );
    assert.equal(code("import { Footer, Header } from 'primeng/api';\nconst all = [Header, Footer];"), 'const all = [];');

    const query = "import { PrimeTemplate } from 'primeng/api';\n@ContentChildren(PrimeTemplate) templates;\n";

    assert.equal(code(query), query.replace('primeng/api', '@anguless/angulux/api'));
    assert.match(byHand(query, { code: true })[0], /^1 PrimeTemplate: angulux has no such class/);
});

test('the functions of a theme move to the package whose theme the components read, and the presets stay', () => {
    // From @primeuix/themes, updatePreset() changes a theme that no component of angulux reads, and throws nothing.
    assert.equal(
        code("import { definePreset, updatePreset } from '@primeuix/themes';\nimport { $dt } from \"@primeuix/styled\";\nimport Aura from '@primeuix/themes/aura';\nconst packages = ['@primeuix/themes'];\n"),
        "import { definePreset, updatePreset } from '@anguless/angulux-themes';\nimport { $dt } from \"@anguless/angulux-themes\";\nimport Aura from '@primeuix/themes/aura';\nconst packages = ['@primeuix/themes'];\n"
    );

    const manifest = '{\n  "dependencies": {\n    "@primeuix/themes": "latest",\n    "primeng": "^21.1.9"\n  }\n}\n';
    const { text, findings } = rewriteManifestFile(manifest, { themes: true });

    assert.equal(text, '{\n  "dependencies": {\n    "@primeuix/themes": "latest",\n    "@anguless/angulux": "^22.11.0",\n    "@anguless/angulux-themes": "^1.7.0"\n  }\n}\n');
    assert.match(findings[0].to, /first release of it under a commercial licence: write \^2\.0\.3/);
    assert.equal(rewriteManifestFile(text, { themes: true }).text, text, 'once');
    assert.deepEqual(JSON.parse(rewriteManifestFile('{"dependencies":{"primeng":"21.1.9","rxjs":"7"}}', { themes: true }).text).dependencies, { '@anguless/angulux': '^22.11.0', '@anguless/angulux-themes': '^1.7.0', rxjs: '7' });
});

test('the dependency gets a version that exists, and the Angular it needs is named', () => {
    // "@anguless/angulux": "^21.1.9" is a version no registry has: the next npm install failed.
    const { text, findings } = rewriteManifestFile('{\n  "dependencies": {\n    "@angular/core": "^21.2.0",\n    "primeng": "^21.1.9",\n    "primeng-extra": "1.0.0"\n  }\n}\n');

    assert.equal(text, '{\n  "dependencies": {\n    "@angular/core": "^21.2.0",\n    "@anguless/angulux": "^22.11.0",\n    "primeng-extra": "1.0.0"\n  }\n}\n');
    assert.deepEqual(findings.map(({ category, line }) => `${category} ${line}`), ['manual 3', 'dependency 4']);
    assert.match(findings[0].to, /angulux 22 needs Angular 22\. Update it before --write: npx ng update @angular\/core@22 @angular\/cli@22 --force/);
    assert.match(rewriteManifestFile('{"dependencies":{"primeng":"~21.1.0"}}', { target: 23 }).text, /"@anguless\/angulux":"\^23\.0\.0"/);

    assert.deepEqual(rewriteManifestFile('{"dependencies":{"@angular/core":"^21.0.0"}}').findings, [], 'a project without PrimeNG is told nothing');

    const workspace = rewriteManifestFile('{"dependencies":{"primeng":"catalog:ui"}}');

    assert.equal(workspace.text, '{"dependencies":{"@anguless/angulux":"catalog:ui"}}');
    assert.match(workspace.findings[1].to, /write the version of angulux, \^22\.11\.0, where yours is kept/);
});
