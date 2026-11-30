/**
 * trim-injector-imports — takes out of TableModule's and TreeTableModule's injector the
 * imports that only their optional parts use, so an app carries those parts only when it uses them.
 *
 * Why the compiler leaves them there. An NgModule's injector definition (`ɵinj.imports`) keeps
 * every NgModule it imports from another entry point, and every standalone component it imports
 * from one: the compiler reads them from .d.ts files and assumes they may declare providers, since a
 * library may add providers in any release. Only directives and pipes are dropped. So an app that
 * imports `TableModule` keeps Button, Checkbox, RadioButton, Badge and the filter and sort icons
 * through the injector, even when it renders none of the column filter, the sort icon or the row
 * checkboxes that use them. Measured in a fresh Angular 22.3 app on 22.6.29: a bare Table carries
 * 71 kB it does not use, a Table with sort icons and checkbox selection 47 kB, a TreeTable 25 kB.
 *
 * No source change avoids it: a wrapper NgModule, a standalone declaration or a forwardRef all
 * resolve to the same .d.ts class. But every one of these entry points ships in this same package,
 * at the same version, so here it can be proven what the compiler had to assume: that an import
 * brings no provider and runs no code. An entry is removed only when that proof holds for its
 * whole tree, walked the way Angular's injector walks it (`walkProviderTree`):
 *
 * - an NgModule must declare no `providers`, and its class must hold nothing but its Angular
 *   definitions (no constructor, no `ngOnDestroy`), because the injector instantiates it;
 * - a standalone component is walked through every dependency of its template;
 * - an NgModule from outside the package (`CommonModule`, `FormsModule`) cannot be inspected, so it
 *   must stay in the trimmed injector itself, which keeps whatever it provides;
 * - anything the module's main component (`Table`, `TreeTable`) reaches through its template, or
 *   through the templates of the declarations it renders, is kept as it is.
 *
 * Nothing else changes. Each declaration still names what its template needs in its own
 * `dependencies`, so a column filter that an app does use renders exactly as before. The module's
 * `ɵmod`, which JIT compilation and TestBed overrides read, keeps the full list. A removed entry is
 * overwritten with spaces of the same length, so the file keeps its lines and columns and its
 * source map stays exact.
 */

/** The NgModules to trim, with the component an app always renders when it imports them. */
export const TRIMMED = [
    { file: 'anguless-angulux-table.mjs', module: 'TableModule', main: 'Table' },
    { file: 'anguless-angulux-treetable.mjs', module: 'TreeTableModule', main: 'TreeTable' }
];

const PACKAGE = '@anguless/angulux/';
const fileOfSpec = (spec) => `anguless-angulux-${spec.slice(PACKAGE.length).replace(/\//g, '-')}.mjs`;

/**
 * The text from `start` (an opening bracket) to its matching closing bracket, both included.
 * Brackets inside string and template literals do not count: a component's template is one.
 */
function balanced(text, start, open, close) {
    let depth = 0;
    for (let i = start; i < text.length; i++) {
        const ch = text[i];
        if (ch === '"' || ch === "'" || ch === '`') {
            for (i++; i < text.length && text[i] !== ch; i++) if (text[i] === '\\') i++;
        } else if (ch === open) depth++;
        else if (ch === close && --depth === 0) return { text: text.slice(start, i + 1), end: i + 1 };
    }
    throw new Error(`unbalanced ${open}${close} at offset ${start}`);
}

/** The entries of the array literal that opens at `start`, with their offsets in `text`. */
function arrayEntries(text, start) {
    const { text: list } = balanced(text, start, '[', ']');
    const entries = [];
    let from = 1;
    for (let i = 1; i <= list.length - 1; i++) {
        if (list[i] !== ',' && i !== list.length - 1) continue;
        const raw = list.slice(from, i);
        const lead = raw.length - raw.trimStart().length;
        const value = raw.trim();
        if (value) {
            if (!/^[\w$.]+$/.test(value)) throw new Error(`unexpected injector import \`${value}\``);
            const at = start + from + lead;
            entries.push({ value, start: at, end: at + value.length, comma: list[i] === ',' });
        }
        from = i + 1;
    }
    return entries;
}

/**
 * Whether the class body that opens at `open` holds nothing but `static ɵfac`, `static ɵmod` and
 * `static ɵinj`: no constructor, no lifecycle hook, no field the injector would run.
 */
function onlyDefinitions(text, open) {
    const { text: body } = balanced(text, open, '{', '}');
    let rest = body.slice(1, -1);
    for (;;) {
        const m = rest.match(/^\s*static ɵ(?:fac|mod|inj) = i0\.ɵɵngDeclare\w+\(/);
        if (!m) break;
        const call = balanced(rest, m[0].length - 1, '(', ')');
        if (rest[call.end] !== ';') return false;
        rest = rest.slice(call.end + 1);
    }
    return rest.trim() === '';
}

/** What one fesm file declares: its imports, its components and its NgModules. */
export function parseFesm(file, text) {
    const source = new Map();
    for (const m of text.matchAll(/^import \* as (\w+) from '([^']+)';/gm)) source.set(m[1], m[2]);
    for (const m of text.matchAll(/^import \{([^}]*)\} from '([^']+)';/gm)) {
        for (const part of m[1].split(',')) if (part.trim()) source.set(part.trim().split(/\s+as\s+/).pop(), m[2]);
    }
    const components = new Map();
    for (const m of text.matchAll(/ɵɵngDeclareComponent\(/g)) {
        const { text: body } = balanced(text, m.index + m[0].length, '{', '}');
        const name = (body.match(/\btype: (\w+)\b/) || [])[1];
        const deps = [];
        const at = body.indexOf('dependencies: [');
        if (at >= 0) {
            const { text: list } = balanced(body, at + 'dependencies: '.length, '[', ']');
            for (const d of list.matchAll(/\{ kind: "(\w+)", type: (?:i0\.forwardRef\(\(\) => )?([\w$.]+)/g)) deps.push({ kind: d[1], expr: d[2] });
        }
        components.set(name, { standalone: !/isStandalone: false/.test(body), deps });
    }
    const directives = new Set([...text.matchAll(/ɵɵngDeclare(?:Directive|Pipe)\(\{[^]*?\btype: (\w+)\b/g)].map((m) => m[1]));
    const modules = new Map();
    for (const m of text.matchAll(/ɵɵngDeclareInjector\(/g)) {
        const open = m.index + m[0].length;
        const { text: body } = balanced(text, open, '{', '}');
        const name = (body.match(/\btype: (\w+)\b/) || [])[1];
        const providers = /\bproviders: \[\s*[^\]\s]/.test(body);
        const at = body.indexOf('imports: [');
        const imports = at >= 0 ? arrayEntries(text, open + at + 'imports: '.length) : [];
        const cls = text.match(new RegExp(`^class ${name} \\{`, 'm'));
        modules.set(name, { providers, imports, onlyDefinitions: cls !== null && onlyDefinitions(text, cls.index + cls[0].length - 1) });
    }
    return { file, source, components, directives, modules };
}

/** Index every fesm file, and resolve a type expression written in one of them to its class. */
export function indexFesm(files) {
    const parsed = new Map([...files].map(([file, text]) => [file, parseFesm(file, text)]));
    const declaredIn = new Map();
    for (const p of parsed.values()) {
        for (const name of [...p.components.keys(), ...p.modules.keys(), ...p.directives]) {
            if (!declaredIn.has(name)) declaredIn.set(name, []);
            declaredIn.get(name).push(p.file);
        }
    }
    const resolve = (expr, from) => {
        const [first, ...rest] = expr.split('.');
        const name = rest.length ? rest[rest.length - 1] : first;
        const spec = rest.length ? parsed.get(from).source.get(first) : parsed.get(from).source.get(first) ?? null;
        if (spec === null) return { name, file: from };
        if (spec === undefined) throw new Error(`${from}: cannot tell where \`${expr}\` comes from`);
        if (!spec.startsWith(PACKAGE)) return { name, external: spec };
        const direct = fileOfSpec(spec);
        if ((declaredIn.get(name) ?? []).includes(direct)) return { name, file: direct };
        const anywhere = declaredIn.get(name) ?? [];
        if (anywhere.length === 1) return { name, file: anywhere[0] };
        throw new Error(`${from}: \`${expr}\` from ${spec} is declared in ${anywhere.length ? anywhere.join(', ') : 'no file'}`);
    };
    return { parsed, resolve };
}

/**
 * Why an entry cannot leave the injector, walked as Angular's injector walks it, or null when it
 * provides nothing and runs no code anywhere in its tree. `kept` holds the names of the external
 * NgModules the trimmed injector still imports.
 */
function cannotRemove(ref, index, kept, seen = new Set()) {
    if (ref.external) return kept.has(ref.name) ? null : `reaches ${ref.name} from ${ref.external}, which the module does not keep`;
    const key = `${ref.file}#${ref.name}`;
    if (seen.has(key)) return null;
    seen.add(key);
    const p = index.parsed.get(ref.file);
    const mod = p.modules.get(ref.name);
    if (mod) {
        if (mod.providers) return `${ref.name} declares providers`;
        if (!mod.onlyDefinitions) return `${ref.name} has code of its own, which the injector would run`;
        for (const entry of mod.imports) {
            const why = cannotRemove(index.resolve(entry.value, ref.file), index, kept, seen);
            if (why) return `${ref.name} → ${why}`;
        }
        return null;
    }
    const cmp = p.components.get(ref.name);
    if (cmp) {
        if (!cmp.standalone) return null;
        for (const dep of cmp.deps) {
            if (dep.kind === 'directive' || dep.kind === 'pipe') continue;
            const why = cannotRemove(index.resolve(dep.expr, ref.file), index, kept, seen);
            if (why) return `${ref.name} → ${why}`;
        }
        return null;
    }
    if (p.directives.has(ref.name)) return null;
    return `${ref.name} is neither an NgModule nor a component`;
}

/** Everything the main component reaches through its template and the local templates it renders. */
function reachedByMain(index, file, main) {
    const p = index.parsed.get(file);
    if (!p.components.has(main)) throw new Error(`${file}: no component ${main}`);
    const reached = new Set();
    const visit = (name) => {
        for (const dep of p.components.get(name).deps) {
            const ref = index.resolve(dep.expr, file);
            const key = ref.external ? `${ref.external}#${ref.name}` : `${ref.file}#${ref.name}`;
            if (reached.has(key)) continue;
            reached.add(key);
            if (ref.file === file && p.components.has(ref.name)) visit(ref.name);
        }
    };
    reached.add(`${file}#${main}`);
    visit(main);
    return reached;
}

/**
 * Plan the trim of each target. Returns the new text of every changed file and, per module, what
 * was removed and why each other entry stayed. Throws when a target cannot be found as expected,
 * so a change in the compiler's output stops the build instead of shipping an untrimmed package.
 */
export function trimInjectors(files, targets = TRIMMED) {
    const index = indexFesm(files);
    const changed = new Map();
    const report = [];
    for (const { file, module, main } of targets) {
        const p = index.parsed.get(file);
        if (!p) throw new Error(`no ${file} in the build output`);
        const mod = p.modules.get(module);
        if (!mod) throw new Error(`${file}: no injector for ${module}`);
        const reached = reachedByMain(index, file, main);
        const reachedFiles = new Set([...reached].map((k) => k.split('#')[0]));
        const refs = mod.imports.map((entry) => ({ entry, ref: index.resolve(entry.value, file) }));
        const kept = new Set(refs.filter(({ ref }) => ref.external).map(({ ref }) => ref.name));
        const removed = [];
        const stayed = [];
        for (const { entry, ref } of refs) {
            let why = null;
            if (ref.external) why = `from ${ref.external}, outside this package`;
            else if (ref.file === file) why = 'declared in this entry point';
            else if (index.parsed.get(ref.file).modules.has(ref.name) ? reachedFiles.has(ref.file) : reached.has(`${ref.file}#${ref.name}`)) why = `${main} uses it`;
            else why = cannotRemove(ref, index, kept);
            if (why) stayed.push({ name: entry.value, why });
            else removed.push(entry);
        }
        let text = changed.get(file) ?? files.get(file);
        for (const entry of [...removed].sort((a, b) => b.start - a.start)) {
            const end = entry.comma ? text.indexOf(',', entry.end) + 1 : entry.end;
            text = text.slice(0, entry.start) + ' '.repeat(end - entry.start) + text.slice(end);
        }
        changed.set(file, text);
        const names = [...new Set(removed.map((e) => e.value))];
        report.push({ module, removed: names, stayed });
    }
    for (const [file, text] of changed) if (text === files.get(file)) changed.delete(file);
    return { changed, report };
}
