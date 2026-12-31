import { signal } from '@angular/core';
import type { MenuItem } from './menuitem';
import { ɵTypeahead } from './typeahead';

/** An item in its place in a menu. */
export interface ɵMenuNode {
    item: MenuItem;
    /** Id of its element: the one of the item, or one after its place. */
    id: string;
    /** What a screen reader calls it. */
    name: string | undefined;
    index: number;
    level: number;
    parent: ɵMenuNode | null;
    children: ɵMenuNode[];
}

/** Whether an item can be gone to and chosen. */
export function ɵisUsable({ item }: ɵMenuNode): boolean {
    return item.visible !== false && !item.disabled && !item.separator;
}

/**
 * The way through a menu with submenus. The list keeps the focus, and an item is marked: this holds
 * which one, and which submenu is open. The menus say what a key does.
 */
export class ɵMenuNavigation {
    readonly roots = signal<ɵMenuNode[]>([]);

    /** The item that is marked. */
    readonly active = signal<ɵMenuNode | null>(null);

    /** The innermost item whose submenu is open. So are those of the items it belongs to. */
    readonly open = signal<ɵMenuNode | null>(null);

    private readonly byId = new Map<string, ɵMenuNode>();

    private readonly byItem = new Map<MenuItem, ɵMenuNode>();

    private readonly typeahead = new ɵTypeahead();

    /** Takes the items, and stays where it was when their place is still there. */
    load(model: MenuItem[] | null | undefined, id: string | undefined, children: (item: MenuItem) => MenuItem[] | null | undefined = (item) => item.items): void {
        const [active, open] = [this.active()?.id, this.open()?.id];
        const add = (items: MenuItem[] | null | undefined, parent: ɵMenuNode | null, prefix: string | undefined): ɵMenuNode[] =>
            (items ?? []).map((item, index) => {
                const key = `${prefix}_${index}`;
                const name = [item.escape === false ? item.label?.replace(/<[^>]*>/g, '') : item.label, item.badge].filter(Boolean).join(' ') || undefined;
                const node: ɵMenuNode = { item, id: item.id ?? key, name, index, level: parent ? parent.level + 1 : 0, parent, children: [] };

                node.children = add(children(item), node, key);
                this.byId.set(node.id, node);
                this.byItem.set(item, node);

                return node;
            });

        this.byId.clear();
        this.byItem.clear();
        this.roots.set(add(model, null, id));
        this.active.set(this.byId.get(active!) ?? null);
        this.open.set(this.byId.get(open!) ?? null);
    }

    of(item: MenuItem): ɵMenuNode | undefined {
        return this.byItem.get(item);
    }

    /** The item an event is about: one in its submenu, or beside its content, is not about it. */
    at(target: EventTarget | null): ɵMenuNode | undefined {
        const element = (target as Element | null)?.closest('[role=menuitem], [role=treeitem]');

        // An item of a menu holds the menu it opens; one of a tree is only its line.
        return (element?.matches('[role=treeitem]') ? element : element?.firstElementChild)?.contains(target as Node) ? this.byId.get(element!.id) : undefined;
    }

    isOpen(node: ɵMenuNode): boolean {
        for (let at = this.open(); at; at = at.parent) if (at === node) return true;

        return false;
    }

    /** The items beside the one that is marked. */
    get siblings(): ɵMenuNode[] {
        const active = this.active();

        return (active ? active.parent : this.open())?.children ?? this.roots();
    }

    /** Marks the item so many places on; `Infinity` is the last one and `-Infinity` the first. */
    move(by: number, among = this.siblings): void {
        const items = among.filter(ɵisUsable);
        const at = items.indexOf(this.active()!);
        const to = at < 0 && by < 0 ? items.length + by : at + by;

        this.typeahead.clear();
        if (items.length) this.active.set(items[Math.min(items.length - 1, Math.max(0, to))]);
    }

    /** Opens a submenu and marks its first item, or its last. */
    enter(node: ɵMenuNode, by = -Infinity): void {
        this.open.set(node);
        this.move(by, node.children);
    }

    /** Closes the submenu that the marked item is in, and marks the item it belongs to. */
    leave(): void {
        const parent = this.active()?.parent ?? this.open();

        if (!parent) return;
        this.active.set(parent);
        this.open.set(parent.parent);
    }

    /** The item of the menu itself that this one is in. */
    root(node: ɵMenuNode): ɵMenuNode {
        return node.parent ? this.root(node.parent) : node;
    }

    close(): void {
        this.active.set(null);
        this.open.set(null);
        this.typeahead.clear();
    }

    /** Marks the next item that begins with what has been typed. */
    search(key: string, among = this.siblings, locale?: string): void {
        const found = this.typeahead.find(key, among.filter(ɵisUsable), this.active(), ({ item }) => item.label, locale);

        if (found) this.active.set(found);
    }

    /** Clicks the marked item, on its link where it has one. */
    press(document: Document): void {
        const content = document.getElementById(this.active()?.id ?? '')?.firstElementChild;

        (content?.querySelector<HTMLElement>('a, button') ?? (content as HTMLElement | null))?.click();
    }

    destroy(): void {
        this.typeahead.destroy();
    }
}
