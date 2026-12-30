import { isFocusableElement } from '@anguless/angulux-utils';
import { DomHandler, ɵfocusedOrPressed, ɵgetFocusableElements, ɵkeepScrollReachable } from './domhandler';
import { withoutGlobal } from '../spec-helpers';

/*
 * A link is focusable. The selector for links used to read `[href][clientHeight][clientWidth]`:
 * `clientHeight` and `clientWidth` are DOM properties, never attributes, so that selector matched
 * no element at all and every caller skipped links — a dialog opened on the field after a link
 * instead of on the link, and isFocusableElement answered false for one.
 */
describe('focusable elements: links', () => {
    let root: HTMLElement;
    const ids = (elements: Element[]) => elements.map((element) => element.id);

    beforeEach(() => {
        root = document.createElement('div');
        document.body.appendChild(root);
    });

    afterEach(() => root.remove());

    it('ɵgetFocusableElements returns a link, in document order', () => {
        root.innerHTML = '<a id="help" href="#help">Help</a><input id="name" /><button id="save">Save</button>';
        expect(ids(ɵgetFocusableElements(root))).toEqual(['help', 'name', 'save']);
    });

    it('an anchor with no href is not focusable, and is not returned (control)', () => {
        root.innerHTML = '<a id="plain">Plain</a><input id="name" />';
        expect(ids(ɵgetFocusableElements(root))).toEqual(['name']);
    });

    it('a link taken out of the tab order, or hidden, is left out like any other element (control)', () => {
        root.innerHTML = '<a id="skipped" href="#a" tabindex="-1">A</a><a id="hidden" href="#b" hidden>B</a><input id="name" />';
        expect(ids(ɵgetFocusableElements(root))).toEqual(['name']);
    });

    it('every kind of control is returned, but for the ones that are off, out of the tab order or left out by the caller', () => {
        const kinds = ['button', 'a href="#a"', 'input', 'select', 'textarea', 'div tabindex="0"', 'div contenteditable="true"'];
        root.innerHTML = kinds.map((kind, i) => ['', 'disabled', 'hidden', 'style="display:none"', 'class="edge"'].map((off) => `<${kind} id="${off ? 'off' : `on${i}`}" ${off}></${kind.split(' ')[0]}>`).join('')).join('');
        expect(ids(ɵgetFocusableElements(root, ':not(.edge)'))).toEqual(kinds.map((_, i) => `on${i}`));
    });

    it('DomHandler.isFocusableElement accepts a link and refuses an anchor with no href', () => {
        root.innerHTML = '<a id="link" href="#help">Help</a><a id="plain">Plain</a>';
        expect(DomHandler.isFocusableElement(root.querySelector('#link'))).toBe(true);
        expect(DomHandler.isFocusableElement(root.querySelector('#plain'))).toBe(false);
    });

    it('isFocusableElement from angulux-utils accepts a link and refuses an anchor with no href', () => {
        root.innerHTML = '<a id="link" href="#help">Help</a><a id="plain">Plain</a>';
        expect(isFocusableElement(root.querySelector('#link'))).toBe(true);
        expect(isFocusableElement(root.querySelector('#plain'))).toBe(false);
    });
});

/*
 * A box that scrolls must take focus, or the keyboard cannot bring what lies past its edge into view. Chrome makes it a
 * stop by itself only when nothing inside can take focus; a table often has something that can.
 */
describe('ɵkeepScrollReachable', () => {
    let root: HTMLElement;
    let box: HTMLElement;
    let stop: () => void;
    const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    async function until(predicate: () => boolean) {
        for (let i = 0; i < 60 && !predicate(); i++) await frame();
    }

    beforeEach(() => {
        root = document.createElement('div');
        root.innerHTML = '<p id="name">Orders</p><div id="box" style="width: 200px; overflow-x: auto"><div style="width: 600px; height: 20px"><button>Inside</button></div></div>';
        document.body.appendChild(root);
        box = root.querySelector('#box') as HTMLElement;
    });

    afterEach(() => {
        stop?.();
        root.remove();
    });

    it('makes a box that scrolls a tab stop, a region named by the label, and undoes it when the box fits', async () => {
        stop = ɵkeepScrollReachable(box, () => 'name');
        await until(() => box.hasAttribute('tabindex'));
        expect(box.getAttribute('tabindex')).toBe('0');
        expect(box.getAttribute('role')).toBe('region');
        expect(box.getAttribute('aria-labelledby')).toBe('name');

        box.style.width = '800px';
        await until(() => !box.hasAttribute('tabindex'));
        expect(box.hasAttribute('tabindex')).toBe(false);
        expect(box.hasAttribute('role')).toBe(false);
        expect(box.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('reacts to what the box holds growing, as to the box itself', async () => {
        box.style.width = '800px';
        stop = ɵkeepScrollReachable(box, () => null);
        await frame();
        await frame();
        expect(box.hasAttribute('tabindex')).toBe(false);
        (box.firstElementChild as HTMLElement).style.width = '1200px';
        await until(() => box.hasAttribute('tabindex'));
        expect(box.getAttribute('tabindex')).toBe('0');
    });

    it('with no label, or a label that names nothing on the page, sets no role (a region needs a name)', async () => {
        stop = ɵkeepScrollReachable(box, () => 'missing');
        await until(() => box.hasAttribute('tabindex'));
        expect(box.getAttribute('tabindex')).toBe('0');
        expect(box.hasAttribute('role')).toBe(false);
        expect(box.hasAttribute('aria-labelledby')).toBe(false);
    });

    it('leaves alone an attribute the box already had (control)', async () => {
        box.setAttribute('tabindex', '-1');
        box.setAttribute('role', 'presentation');
        stop = ɵkeepScrollReachable(box, () => 'name');
        await until(() => box.hasAttribute('aria-labelledby'));
        expect(box.getAttribute('aria-labelledby')).toBe('name');
        expect(box.getAttribute('tabindex')).toBe('-1');
        expect(box.getAttribute('role')).toBe('presentation');
    });

    // A card around a table names the box itself while it scrolls (anguless BASE does). Measured on
    // 22.7.22: the observer took the role back on the next resize, because the box had none when it
    // started, and left the card's aria-label on a box with no role.
    it('leaves alone a value something else set after it started', async () => {
        stop = ɵkeepScrollReachable(box, () => null);
        await until(() => box.hasAttribute('tabindex'));
        box.setAttribute('role', 'region');
        box.setAttribute('aria-label', 'Orders, scrolls');

        box.style.width = '800px';
        await until(() => !box.hasAttribute('tabindex'));
        expect(box.hasAttribute('tabindex')).withContext('its own tab stop goes when the box fits').toBe(false);
        expect(box.getAttribute('role')).withContext('the role someone else set stays').toBe('region');
    });

    it('leaves alone a tab stop and a role set before its first measure, and takes up what nobody holds', async () => {
        stop = ɵkeepScrollReachable(box, () => 'name');
        box.setAttribute('tabindex', '0');
        box.setAttribute('role', 'region');
        await until(() => box.hasAttribute('aria-labelledby'));
        expect(box.getAttribute('aria-labelledby')).toBe('name');

        box.style.width = '800px';
        await until(() => !box.hasAttribute('aria-labelledby'));
        expect(box.hasAttribute('aria-labelledby')).withContext('its own name goes when the box fits').toBe(false);
        expect(box.getAttribute('tabindex')).toBe('0');
        expect(box.getAttribute('role')).toBe('region');
    });

    it('without ResizeObserver watches nothing and throws nothing', async () => {
        await withoutGlobal('ResizeObserver', () => {
            stop = ɵkeepScrollReachable(box, () => 'name');
        });
        await frame();
        expect(box.hasAttribute('tabindex')).toBe(false);
        expect(() => stop()).not.toThrow();
    });

    it('stops watching when told to', async () => {
        stop = ɵkeepScrollReachable(box, () => null);
        await until(() => box.hasAttribute('tabindex'));
        stop();
        box.style.width = '800px';
        await frame();
        await frame();
        expect(box.getAttribute('tabindex')).withContext('no longer measured').toBe('0');
    });
});

// Safari does not focus a button or link that is clicked. An overlay that sends
// focus back on close to what had it when it opened asks this instead of document.activeElement.
describe('ɵfocusedOrPressed', () => {
    let box: HTMLElement;
    const press = (el: Element) => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

    beforeEach(() => {
        ɵfocusedOrPressed(document);
        box = document.createElement('div');
        box.innerHTML = '<button id="fp-button" type="button"><span id="fp-label">Open</span></button><input id="fp-input" aria-label="field"><p id="fp-text">Text</p>';
        document.body.appendChild(box);
        (document.activeElement as HTMLElement | null)?.blur();
    });

    afterEach(() => box.remove());

    it('is the focused element when there is one', () => {
        const input = box.querySelector<HTMLInputElement>('#fp-input')!;
        input.focus();
        press(box.querySelector('#fp-label')!);

        expect(ɵfocusedOrPressed(document)).toBe(input);
    });

    it('is the focusable element a press landed in when focus is on the body', () => {
        press(box.querySelector('#fp-label')!);

        expect(document.activeElement).toBe(document.body);
        expect(ɵfocusedOrPressed(document)).toBe(box.querySelector<HTMLElement>('#fp-button'));
    });

    it('forgets the press once focus moves', () => {
        press(box.querySelector('#fp-button')!);
        const input = box.querySelector<HTMLInputElement>('#fp-input')!;
        input.focus();
        input.blur();

        expect(ɵfocusedOrPressed(document)).toBeNull();
    });

    it('is nothing after a press on what cannot take focus', () => {
        press(box.querySelector('#fp-button')!);
        press(box.querySelector('#fp-text')!);

        expect(ɵfocusedOrPressed(document)).toBeNull();
    });

    it('is nothing once the pressed element has left the page', () => {
        press(box.querySelector('#fp-button')!);
        box.querySelector('#fp-button')!.remove();

        expect(ɵfocusedOrPressed(document)).toBeNull();
    });
});
