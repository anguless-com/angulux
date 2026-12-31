/**
 * extract — read one source file's public Angular surface straight out of its syntax tree.
 *
 * WHY A SYNTAX WALK AND NOT A TYPE CHECKER. The corpus needs the type as an author WROTE it
 * ("'small' | 'large' | undefined"), not as a checker resolves it. A resolved type would be
 * both slower to produce and less useful to a reader, and a full Program would have to
 * resolve the whole library to answer a question the text already answers.
 *
 * WHY THE JSDOC IS PARSED BY HAND. `node.jsDoc` is a TypeScript internal. `getJSDocTags`
 * exists but returning the *description* through it wants a checker. `getLeadingCommentRanges`
 * is public, stable, and the JSDoc in this library is simple enough that a dozen lines beat
 * taking a dependency on an internal shape that can move in any minor release.
 *
 * WHAT IT DELIBERATELY DOES NOT DO: guess. `iconPos` is initialised to 'left' in code and
 * declares no @defaultValue, so the extracted default is null with defaultDeclared:false.
 * Reporting 'left' would be manufacturing documentation the source never wrote — and the
 * whole point of the corpus is that a model can tell what we actually know.
 */

import ts from 'typescript';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DECLARATION_KIND = { Component: 'component', Directive: 'directive' };

const EMPTY_DOC = { description: '', group: null, default: null, defaultDeclared: false, deprecated: null };

function decoratorsOf(node) {
    return ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : [];
}

function decoratorName(decorator) {
    const expression = decorator.expression;
    const callee = ts.isCallExpression(expression) ? expression.expression : expression;
    return ts.isIdentifier(callee) ? callee.text : null;
}

function hasDecorator(node, name) {
    return decoratorsOf(node).some((d) => decoratorName(d) === name);
}

/** Pull `selector: 'agl-button'` out of the @Component/@Directive metadata object. */
function selectorOf(decorator, sourceFile) {
    const expression = decorator.expression;
    if (!ts.isCallExpression(expression) || expression.arguments.length === 0) return '';

    const metadata = expression.arguments[0];
    if (!ts.isObjectLiteralExpression(metadata)) return '';

    for (const property of metadata.properties) {
        if (!ts.isPropertyAssignment(property)) continue;
        if (property.name?.getText(sourceFile) !== 'selector') continue;
        if (ts.isStringLiteralLike(property.initializer)) return property.initializer.text;
    }
    return '';
}

/**
 * Parse a raw `/** ... *\/` block into a description plus the tags the corpus cares about.
 * Exported so its behaviour is testable without constructing a syntax tree.
 */
export function parseJsDoc(raw) {
    const lines = raw
        .replace(/^\/\*\*/, '')
        .replace(/\*\/$/, '')
        .split('\n')
        .map((line) => line.replace(/^\s*\*/, '').replace(/^ /, ''));

    const description = [];
    const tags = new Map();
    let current = null;

    for (const line of lines) {
        const match = /^@(\w+)\s*(.*)$/.exec(line.trim());
        if (match) {
            current = match[1];
            tags.set(current, [match[2]]);
            continue;
        }
        if (current) tags.get(current).push(line.trim());
        else description.push(line);
    }

    const tag = (name) => {
        const value = tags.get(name);
        if (value === undefined) return null;
        return value.join(' ').trim();
    };

    const defaultValue = tag('defaultValue');

    return {
        description: description.join('\n').trim(),
        group: tag('group'),
        default: defaultValue === null || defaultValue === '' ? null : defaultValue,
        defaultDeclared: defaultValue !== null,
        deprecated: tag('deprecated')
    };
}

function docFor(node, text) {
    const ranges = ts.getLeadingCommentRanges(text, node.getFullStart()) ?? [];
    const block = ranges.filter((range) => text.slice(range.pos, range.pos + 3) === '/**').pop();
    return block ? parseJsDoc(text.slice(block.pos, block.end)) : { ...EMPTY_DOC };
}

/** `x = input<T>()` / `input.required<T>()` / `output<T>()` / `model<T>()` — the signal-based style. */
function signalCall(node, names) {
    if (!ts.isPropertyDeclaration(node) || !node.initializer) return null;
    if (!ts.isCallExpression(node.initializer)) return null;

    const callee = node.initializer.expression;
    const root = ts.isPropertyAccessExpression(callee) ? callee.expression : callee;
    if (!ts.isIdentifier(root) || !names.includes(root.text)) return null;

    return node.initializer;
}

/**
 * The name a CALLER writes, when it differs from the name the class uses.
 *
 * Angular lets a member be published under a different name, and 60 of them here are:
 *   `@Input('aglAutoFocus') autofocus`   and   `size = input(…, { alias: 'aglSize' })`
 *
 * Recording the property name alone made the corpus describe an API nobody can use — a
 * template that writes `autofocus` binds nothing, silently, because an unknown attribute on
 * a element is not an error. Both names are kept, for the same reason slots keep both: the
 * module's own JSDoc and its specs speak in field names, so an answer naming only one of the
 * two cannot be checked against the source.
 */
function aliasOf(node, wanted, call, sourceFile) {
    const decorator = decoratorsOf(node).find((d) => decoratorName(d) === wanted);
    const decoratorArg = decorator && ts.isCallExpression(decorator.expression) ? decorator.expression.arguments[0] : undefined;

    if (decoratorArg && ts.isStringLiteralLike(decoratorArg)) return decoratorArg.text;

    // Both `@Input({ alias: 'x' })` and `input(default, { alias: 'x' })` put it in an options
    // object; the only difference is which argument that object is.
    for (const candidate of [decoratorArg, call?.arguments?.[1], call?.arguments?.[0]]) {
        if (!candidate || !ts.isObjectLiteralExpression(candidate)) continue;

        for (const property of candidate.properties) {
            if (!ts.isPropertyAssignment(property)) continue;
            if (property.name.getText(sourceFile) !== 'alias') continue;
            if (ts.isStringLiteralLike(property.initializer)) return property.initializer.text;
        }
    }

    return null;
}

/** `{ name, field }` — `field` present only when the two differ, as with slots. */
function published(propertyName, alias) {
    return alias && alias !== propertyName ? { name: alias, field: propertyName } : { name: propertyName, field: propertyName };
}

/**
 * The class this one extends, without its type arguments.
 *
 * Angular inputs are inherited, and this library leans on that hard: `BaseInput` alone
 * publishes ten of them, so `min` and `max` are real on `agl-inputNumber` and appeared
 * nowhere in the corpus. The bases are `@Directive`s and already have their own entries, so
 * naming the parent is enough — a renderer can resolve it against the same corpus. Copying
 * the members down instead would duplicate `BaseComponent` into all 91 of its subclasses and
 * lose the one fact a reader wants, which is where the member came from.
 */
function extendsOf(node, sourceFile) {
    const clause = node.heritageClauses?.find((h) => h.token === ts.SyntaxKind.ExtendsKeyword);
    const type = clause?.types?.[0]?.expression;

    return type && ts.isIdentifier(type) ? type.text : null;
}

function typeTextOf(node, sourceFile, call) {
    if (node.type) return node.type.getText(sourceFile);
    if (call?.typeArguments?.length) return call.typeArguments[0].getText(sourceFile);
    return '';
}

/**
 * Extract every documentable declaration from one file.
 *
 * @param {string} filePath absolute path to a .ts file
 * @returns {Array<{name:string,kind:string,selector:string,description:string,inputs:Array,outputs:Array,slots:Array}>}
 */
export function extractFile(filePath) {
    // Normalise line endings at the door. Git checks this tree out as CRLF on Windows and LF
    // on the Linux runner, so a description carrying raw source newlines would serialise
    // differently on each — and T6's byte-identical drift gate would then fail forever on
    // whichever platform did not generate the committed file. The corpus is LF, everywhere.
    const text = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
    const sourceFile = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true);
    const declarations = [];

    for (const statement of sourceFile.statements) {
        if (!ts.isClassDeclaration(statement) || !statement.name) continue;

        const decorator = decoratorsOf(statement).find((d) => decoratorName(d) in DECLARATION_KIND);
        // An @NgModule is real Angular but not a documentable surface: it has no selector and
        // no inputs, and listing it would pad the corpus with entries a caller cannot use.
        if (!decorator) continue;

        const inputs = [];
        const outputs = [];
        const slots = [];

        for (const member of statement.members) {
            const isAccessorOrProperty =
                ts.isPropertyDeclaration(member) || ts.isGetAccessorDeclaration(member) || ts.isSetAccessorDeclaration(member);
            if (!isAccessorOrProperty || !member.name) continue;

            const name = member.name.getText(sourceFile);
            const doc = docFor(member, text);

            if (hasDecorator(member, 'Input')) {
                inputs.push({ ...published(name, aliasOf(member, 'Input', null, sourceFile)), type: typeTextOf(member, sourceFile), ...doc, signal: false });
                continue;
            }
            if (hasDecorator(member, 'Output')) {
                const { description, group, deprecated } = doc;
                outputs.push({ ...published(name, aliasOf(member, 'Output', null, sourceFile)), type: typeTextOf(member, sourceFile), description, group, deprecated, signal: false });
                continue;
            }

            // A template slot: `headerTemplate = contentChild<TemplateRef<void>>('header')`.
            //
            // BL-35 left exactly one way to fill a slot — `<ng-template #header>` — and the
            // string literal is the only part of that declaration a caller ever writes. It is
            // therefore the only part a model can get wrong, and it appears nowhere else in the
            // corpus: it is not an input, not an output, and not derivable from the field name
            // (`_closeiconTemplate` fills `#closeicon`, `template` fills `#template`).
            //
            // The field travels with it because the module's own JSDoc, its gate and its specs
            // all speak in field names, so an answer that mentions only one of the two cannot be
            // checked against the source.
            // `contentChildren('panel')` is a slot that is filled more than once.
            const slotCall = signalCall(member, ['contentChild', 'contentChildren']);
            if (slotCall) {
                const [first] = slotCall.arguments;
                // `contentChild(ButtonIcon)` queries a directive rather than naming a template —
                // `button` has two of those. Only a string literal names a slot a caller can fill.
                if (first && ts.isStringLiteralLike(first)) {
                    const { description, deprecated } = doc;
                    slots.push({ name: first.text, field: name, description, deprecated });
                }
                continue;
            }

            // `value = model<T>()` is Angular's two-way binding: an input under the member's name
            // and an output under that name plus `Change`, which `[(value)]` binds. Read as neither,
            // Tabs, Tab and TabPanel lost `value` from the corpus, and `check_usage` answered that
            // `[(value)]` on agl-tabs binds nothing.
            const modelCall = signalCall(member, ['model']);
            if (modelCall) {
                const input = { ...published(name, aliasOf(member, 'Input', modelCall, sourceFile)), type: typeTextOf(member, sourceFile, modelCall), ...doc, signal: true };
                const { description, group, deprecated } = doc;
                inputs.push(input);
                outputs.push({ name: `${input.name}Change`, field: name, type: input.type, description, group, deprecated, signal: true });
                continue;
            }

            const inputCall = signalCall(member, ['input']);
            if (inputCall) {
                inputs.push({ ...published(name, aliasOf(member, 'Input', inputCall, sourceFile)), type: typeTextOf(member, sourceFile, inputCall), ...doc, signal: true });
                continue;
            }

            const outputCall = signalCall(member, ['output']);
            if (outputCall) {
                const { description, group, deprecated } = doc;
                outputs.push({
                    ...published(name, aliasOf(member, 'Output', outputCall, sourceFile)),
                    type: typeTextOf(member, sourceFile, outputCall),
                    description,
                    group,
                    deprecated,
                    signal: true
                });
            }
        }

        declarations.push({
            name: statement.name.text,
            kind: DECLARATION_KIND[decoratorName(decorator)],
            selector: selectorOf(decorator, sourceFile),
            extends: extendsOf(statement, sourceFile),
            description: docFor(statement, text).description,
            inputs,
            outputs,
            slots
        });
    }

    return declarations;
}

/**
 * The `.ts` files in a module that may legitimately declare public API.
 *
 * Recurses, because "components live in the module's top-level file" is an assumption about
 * 64 directories nobody has verified — and the test compares this list against a regex over
 * the same files, so a missed subdirectory shows up as a disagreement rather than as a
 * quietly shorter corpus.
 *
 * Spec files are excluded on purpose. The 48 in-scope spec files declare throwaway host
 * components with invented selectors; documenting those would put fiction in front of a
 * model with no way for a reader to tell.
 */
export function sourceFilesOf(moduleDir) {
    const found = [];

    const walk = (dir) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const full = join(dir, entry.name);
            if (entry.isDirectory()) {
                walk(full);
                continue;
            }
            if (!entry.name.endsWith('.ts')) continue;
            if (entry.name.endsWith('.spec.ts') || entry.name.endsWith('.d.ts')) continue;
            found.push(full);
        }
    };

    walk(moduleDir);
    return found.sort();
}

/**
 * Every documentable declaration in one module directory.
 *
 * Returns an empty array for a module that declares nothing — `api` is types and injection
 * tokens with no renderable surface. Absence is data: the corpus records that the module
 * exists and declares nothing, rather than dropping it and leaving a reader to guess whether
 * it was missed or is genuinely empty.
 *
 * @param {string} moduleDir absolute path to `packages/angulux/src/<module>`
 */
export function extractModule(moduleDir) {
    return sourceFilesOf(moduleDir).flatMap((file) => extractFile(file));
}

/**
 * The `@NgModule` classes a module declares.
 *
 * This file used to skip them, and the reasoning was sound as far as it went: an NgModule has
 * no selector, no inputs and no slots, so listing it among the DECLARATIONS would pad the
 * corpus with rows a caller cannot use. That is still true, which is why this is a separate
 * module-level field rather than a fifth declaration kind.
 *
 * What the old reasoning missed is that the import line is not a declaration either, and it
 * is the one thing a reader needs before anything else on the page can be used. Knowing that
 * `agl-button` takes a `label` is worth nothing without knowing to write
 * `import { ButtonModule } from '@anguless/angulux/button'` — and the module pages printed
 * `import { … }` with an ellipsis, because nothing in the corpus knew the name.
 *
 * A module may legitimately have none: `icons` exports standalone components under their own
 * entry points and has no NgModule at all. An empty array is that answer, and the renderer
 * says so rather than printing an import that does not exist.
 */
export function extractNgModules(moduleDir) {
    const found = [];

    for (const file of sourceFilesOf(moduleDir)) {
        const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
        const sourceFile = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);

        for (const statement of sourceFile.statements) {
            if (!ts.isClassDeclaration(statement) || !statement.name) continue;
            if (!hasDecorator(statement, 'NgModule')) continue;

            found.push(statement.name.text);
        }
    }

    return found;
}
