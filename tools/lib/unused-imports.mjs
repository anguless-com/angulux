/**
 * unused-imports — which entries of a component's `imports` array its template never uses.
 *
 * The template is read with Angular's own parser (`parseTemplate`), and every import is
 * matched the way the compiler matches it: a component or directive by its selector, through
 * `SelectorMatcher`, against each element's tag, static attributes, bound inputs and outputs and
 * template attributes; a pipe by its name in a pipe expression; an NgModule by everything it
 * exports, followed through exported NgModules.
 *
 * Only declarations of this library are judged. `CommonModule`, `RouterModule` and other
 * `@angular/*` imports are outside what this file can read, so they are counted as unexamined,
 * never as used or unused.
 *
 * The match leans towards "used": every attribute an element carries is offered to every
 * selector, bound or not. A wrong "used" leaves an import in place; a wrong "unused" would
 * tell someone to delete a live one. An NgModule that declares `providers` is reported apart,
 * because taking it out of `imports` can change what the injector holds even when the template
 * uses nothing from it.
 */
import ts from 'typescript';
import { CssSelector, RecursiveAstVisitor, SelectorMatcher, TmplAstRecursiveVisitor, parseTemplate, splitNsName, tmplAstVisitAll } from '@angular/compiler';

function decoratorsOf(node) {
    return ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : [];
}

function decoratorCall(node, names) {
    for (const decorator of decoratorsOf(node)) {
        const expression = decorator.expression;
        if (!ts.isCallExpression(expression) || !ts.isIdentifier(expression.expression)) continue;
        if (!names.includes(expression.expression.text)) continue;
        const metadata = expression.arguments[0];
        return { kind: expression.expression.text, metadata: metadata && ts.isObjectLiteralExpression(metadata) ? metadata : null };
    }
    return null;
}

function property(metadata, name) {
    if (!metadata) return null;
    for (const p of metadata.properties) {
        if (ts.isPropertyAssignment(p) && p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) && p.name.text === name) return p.initializer;
    }
    return null;
}

function stringValue(node) {
    return node && ts.isStringLiteralLike(node) ? node.text : null;
}

function identifiers(node) {
    if (!node || !ts.isArrayLiteralExpression(node)) return null;
    return node.elements.map((e) => (ts.isIdentifier(e) ? e.text : null));
}

/**
 * Read one source file: its declarations (component, directive, pipe, NgModule) and the
 * components that carry an `imports` array with an inline template.
 */
export function readDeclarations(source, file) {
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const declarations = [];
    /* Where each imported name comes from, so a name that happens to match a declaration of this
       library is judged only when it really is that declaration. */
    const from = new Map();
    for (const statement of sf.statements) {
        if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
        const bindings = statement.importClause?.namedBindings;
        if (bindings && ts.isNamedImports(bindings)) for (const e of bindings.elements) from.set(e.name.text, statement.moduleSpecifier.text);
    }
    const visit = (node) => {
        if (ts.isClassDeclaration(node) && node.name) {
            const call = decoratorCall(node, ['Component', 'Directive', 'Pipe', 'NgModule']);
            if (call) {
                const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
                const base = { name: node.name.text, kind: call.kind, file, line };
                if (call.kind === 'Pipe') base.pipe = stringValue(property(call.metadata, 'name'));
                if (call.kind === 'Component' || call.kind === 'Directive') base.selector = stringValue(property(call.metadata, 'selector'));
                if (call.kind === 'NgModule') {
                    base.exports = identifiers(property(call.metadata, 'exports')) ?? [];
                    base.providers = property(call.metadata, 'providers') !== null;
                }
                if (call.kind === 'Component') {
                    const imports = property(call.metadata, 'imports');
                    base.imports = identifiers(imports);
                    base.importedFrom = from;
                    if (imports && ts.isArrayLiteralExpression(imports)) {
                        base.importLines = imports.elements.map((e) => sf.getLineAndCharacterOfPosition(e.getStart(sf)).line + 1);
                    }
                    const template = property(call.metadata, 'template');
                    base.template = stringValue(template);
                    base.templateUrl = stringValue(property(call.metadata, 'templateUrl'));
                    if (template && base.template === null) base.templateUnreadable = true;
                }
                declarations.push(base);
            }
        }
        ts.forEachChild(node, visit);
    };
    visit(sf);
    return declarations;
}

class PipeNames extends RecursiveAstVisitor {
    constructor(found) {
        super();
        this.found = found;
    }
    visitPipe(ast, context) {
        this.found.add(ast.name);
        return super.visitPipe(ast, context);
    }
}

/** Every element and template node as a CssSelector, plus every pipe name, in one template. */
export function readTemplate(template, file) {
    const parsed = parseTemplate(template, file, { preserveWhitespaces: false });
    if (parsed.errors?.length) return { errors: parsed.errors.map((e) => e.toString()) };

    const nodes = [];
    const pipes = new Set();
    const pipeVisitor = new PipeNames(pipes);
    const expression = (ast) => ast && ast.visit(pipeVisitor);

    const selectorFor = (tag, attrs) => {
        const selector = new CssSelector();
        selector.setElement(splitNsName(tag)[1]);
        for (const [name, value] of attrs) {
            selector.addAttribute(splitNsName(name)[1], value);
            if (name.toLowerCase() === 'class') {
                for (const cls of value.trim().split(/\s+/)) if (cls) selector.addClassName(cls);
            }
        }
        return selector;
    };

    const visitor = new (class extends TmplAstRecursiveVisitor {
        collect(tag, node, extra = []) {
            const attrs = [];
            for (const a of node.attributes ?? []) attrs.push([a.name, a.value]);
            for (const i of node.inputs ?? []) attrs.push([i.name, '']);
            for (const o of node.outputs ?? []) attrs.push([o.name, '']);
            for (const t of extra) attrs.push([t.name, typeof t.value === 'string' ? t.value : '']);
            nodes.push(selectorFor(tag, attrs));
            for (const i of node.inputs ?? []) expression(i.value);
            for (const o of node.outputs ?? []) expression(o.handler);
        }
        visitElement(element) {
            this.collect(element.name, element);
            super.visitElement(element);
        }
        visitTemplate(template) {
            this.collect(template.tagName ?? 'ng-template', template, template.templateAttrs ?? []);
            if (template.tagName && template.tagName !== 'ng-template') this.collect('ng-template', template, template.templateAttrs ?? []);
            for (const t of template.templateAttrs ?? []) if (t.value && typeof t.value.visit === 'function') expression(t.value);
            super.visitTemplate(template);
        }
        visitBoundText(text) {
            expression(text.value);
        }
        visitIfBlockBranch(branch) {
            expression(branch.expression);
            super.visitIfBlockBranch(branch);
        }
        visitForLoopBlock(block) {
            expression(block.expression);
            super.visitForLoopBlock(block);
        }
        visitSwitchBlock(block) {
            expression(block.expression);
            super.visitSwitchBlock(block);
        }
        visitSwitchBlockCase(block) {
            expression(block.expression);
            super.visitSwitchBlockCase(block);
        }
        visitLetDeclaration(decl) {
            expression(decl.value);
        }
    })();
    tmplAstVisitAll(visitor, parsed.nodes);
    return { nodes, pipes };
}

/**
 * What an import name stands for, as selectors and pipe names. A component, directive or pipe
 * stands for itself. An NgModule stands for the declarations it exports by name (`direct`) and,
 * apart, for each NgModule it re-exports (`reexported`, keyed by that module's name, followed
 * all the way down). `unknown` is true when a name in the chain is not a declaration this
 * library holds; `providers` when any module in the chain declares providers.
 */
export function expand(name, byName) {
    const out = { direct: { selectors: [], pipes: [] }, reexported: new Map(), providers: false, unknown: false };
    const add = (into, declaration) => {
        if (declaration.kind === 'Pipe' && declaration.pipe) into.pipes.push(declaration.pipe);
        if ((declaration.kind === 'Component' || declaration.kind === 'Directive') && declaration.selector) into.selectors.push(declaration.selector);
    };
    const walk = (moduleName, into, seen) => {
        if (seen.has(moduleName)) return;
        seen.add(moduleName);
        const module = byName.get(moduleName);
        out.providers ||= module.providers;
        for (const exported of module.exports) {
            const found = exported ? byName.get(exported) : undefined;
            if (!found) {
                out.unknown = true;
                continue;
            }
            if (found.kind !== 'NgModule') add(into(moduleName), found);
            else walk(exported, into === top ? () => bucket(exported) : into, seen);
        }
    };
    const bucket = (moduleName) => {
        if (!out.reexported.has(moduleName)) out.reexported.set(moduleName, { selectors: [], pipes: [] });
        return out.reexported.get(moduleName);
    };
    const top = () => out.direct;
    const found = byName.get(name);
    if (!found) out.unknown = true;
    else if (found.kind !== 'NgModule') add(out.direct, found);
    else walk(name, top, new Set());
    return out;
}

function matches(set, read) {
    if (set.pipes.some((p) => read.pipes.has(p))) return true;
    if (set.selectors.length === 0) return false;
    const matcher = new SelectorMatcher();
    for (const s of set.selectors) matcher.addSelectables(CssSelector.parse(s), s);
    return read.nodes.some((node) => matcher.match(node, () => {}));
}

/**
 * For one component: each import, classified. `byName` maps a class name to its declaration;
 * a name declared twice in the library maps to null and is left unexamined.
 *
 *   used              the template uses a declaration the import exports by name
 *   reexport-only     the template uses only what the import re-exports from another NgModule
 *                     (`via` names those modules); import that module instead, or nothing when
 *                     the component already imports it
 *   unused            the template uses nothing the import brings
 *   unused-providers  as unused, but a module in the chain declares providers, so taking it out
 *                     may change the injector: read it before removing it
 *   external          not a declaration of this library (`@angular/*`), not examined
 *   unexamined        an expression, a name declared twice, or an export from outside the library
 */
export function classify(component, template, byName) {
    const result = [];
    if (!component.imports) return result;
    const read = readTemplate(template, component.file);
    if (read.errors) return [{ name: '*', status: 'template-error', detail: read.errors[0], line: component.line }];

    component.imports.forEach((name, index) => {
        const line = component.importLines?.[index] ?? component.line;
        if (!name) return result.push({ name: '(expression)', status: 'unexamined', line });
        const source = component.importedFrom?.get(name);
        const internal = source === undefined || source.startsWith('.') || source === '@anguless/angulux' || source.startsWith('@anguless/angulux/');
        if (!internal || !byName.has(name)) return result.push({ name, status: 'external', line });
        if (byName.get(name) === null) return result.push({ name, status: 'unexamined', detail: 'declared more than once', line });
        const what = expand(name, byName);
        if (matches(what.direct, read)) return result.push({ name, status: 'used', line });
        const via = [...what.reexported].filter(([, set]) => matches(set, read)).map(([module]) => module);
        if (via.length) {
            const missing = via.filter((module) => !component.imports.includes(module));
            return result.push({ name, status: 'reexport-only', via, missing, line });
        }
        if (what.unknown) return result.push({ name, status: 'unexamined', detail: 'exports a declaration from outside the library', line });
        result.push({ name, status: what.providers ? 'unused-providers' : 'unused', line });
    });
    return result;
}
