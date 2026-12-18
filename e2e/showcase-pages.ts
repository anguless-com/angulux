import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The module pages, and the demo sections each one must have rendered before the page can be
 * measured. Read out of the showcase's own registry rather than duplicated in a spec: a list
 * kept by hand goes stale silently, and a gate that quietly stops covering a page is worse than
 * no gate. The showcase loads every section of a module eagerly (`Promise.all` over the
 * section loaders in module-page.ts), so waiting for the last section id is a sound
 * ready-signal — there is no scroll-triggered loading to race with.
 */
export function showcaseModules(): { module: string; sectionIds: string[] }[] {
    const src = readFileSync(join(__dirname, '../apps/showcase/src/doc/registry.ts'), 'utf8');
    const blocks = [...src.matchAll(/^ {4}([a-z][\w]*): \[$/gm)];

    return blocks.map((block, i) => {
        const from = block.index! + block[0].length;
        const to = i + 1 < blocks.length ? blocks[i + 1].index! : src.length;
        const sectionIds = [...src.slice(from, to).matchAll(/\bid: '([^']+)'/g)].map((m) => m[1]);

        return { module: block[1], sectionIds };
    });
}

/** Every page the showcase has: the three written pages and one per module in the registry. */
export function showcasePages(): string[] {
    return ['/', '/getting-started', '/theming', ...showcaseModules().map(({ module }) => `/${module}`)];
}
