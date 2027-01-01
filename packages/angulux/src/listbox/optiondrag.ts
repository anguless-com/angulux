/** A list that options are dragged from and dropped on. */
export interface OptionDragList<T = unknown> {
    readonly owner: T;
    /** Element of the list. All of it takes what is dropped. */
    readonly element: HTMLElement;
    /** Whether it takes the options of a list. */
    takes(from: T): boolean;
    /** Marks the place that an option would go to: before the row with this number. */
    mark(place: number | null): void;
}

/** The lists on the page that take options. A list is in it from the time it is shown: never on a server. */
export const optionDragLists = new Set<OptionDragList>();

/** How far a mouse goes before it drags, in pixels: a hand is not quite still during a click. */
const SLOP = 5;

/** How long a finger rests before it drags, in milliseconds: one that moves sooner scrolls the list. */
const REST = 300;

/** How near to its edge a box scrolls while something is dragged, in pixels. */
const EDGE = 28;

const listen = (target: EventTarget, type: string, listener: (event: Event) => void): (() => void) => {
    const options = { capture: true, passive: false };

    target.addEventListener(type, listener, options);

    return () => target.removeEventListener(type, listener, options);
};

/**
 * One option on its way, from the press on it to where it is let go.
 *
 * A mouse drags at once, a finger or a pen after a short rest. Escape brings the option back.
 */
export class OptionDrag<T> {
    private readonly window: Window;

    private stops: (() => void)[];

    private timer: ReturnType<typeof setTimeout> | undefined;

    private preview: HTMLElement | undefined;

    private over: OptionDragList<T> | undefined;

    private place = 0;

    /** From the pointer to the corner of what goes along with it. */
    private offset = [0, 0];

    private x: number;

    private y: number;

    private frame = 0;

    constructor(
        private readonly from: OptionDragList<T>,
        private readonly option: HTMLElement,
        private readonly press: PointerEvent,
        /** Draws what goes along with the pointer, once it is on its way. */
        private readonly start: () => HTMLElement,
        /** Says what became of it: the owner of a list and the place in it, or neither. */
        private readonly end: (event: Event, over?: T, place?: number) => void
    ) {
        const window = (this.window = option.ownerDocument.defaultView!);
        const mouse = press.pointerType === 'mouse';

        this.x = press.clientX;
        this.y = press.clientY;
        if (!mouse) this.timer = setTimeout(() => this.begin(), REST);
        this.stops = [
            listen(window, 'pointermove', (event) => this.move(event as PointerEvent, mouse)),
            listen(window, 'pointerup', (event) => (event as PointerEvent).pointerId === press.pointerId && this.finish(event, true)),
            listen(window, 'pointercancel', (event) => this.finish(event)),
            listen(window, 'blur', (event) => event.target === window && this.finish(event)),
            listen(window, 'keydown', (event) => this.key(event as KeyboardEvent)),
            // A picture in an option would be dragged by the browser.
            listen(window, 'dragstart', (event) => event.preventDefault()),
            listen(window, 'contextmenu', (event) => this.preview && event.preventDefault()),
            // The list does not scroll under a finger that drags, also when a scroller takes the option out of the page on the way.
            listen(option, 'touchmove', (event) => this.preview && event.cancelable && event.preventDefault())
        ];
    }

    private begin(): void {
        const { left, top, width } = this.option.getBoundingClientRect();
        const preview = (this.preview = this.start());

        this.offset = [left - this.press.clientX, top - this.press.clientY];
        Object.assign(preview.style, { position: 'fixed', inset: '0 auto auto 0', margin: '0', padding: '0', border: '0', width: `${width}px`, pointerEvents: 'none' });
        preview.setAttribute('aria-hidden', 'true');
        // Over everything, and in its place even where something around it is moved by a transform.
        preview.popover = 'manual';
        this.from.element.append(preview);
        preview.showPopover?.();
        this.draw();
        this.scroll();
    }

    private draw(): void {
        const [left, top] = this.offset;

        this.preview!.style.translate = `${this.x + left}px ${this.y + top}px`;
        this.aim();
    }

    private move(event: PointerEvent, mouse: boolean): void {
        const { press } = this;

        if (event.pointerId !== press.pointerId) return;
        [this.x, this.y] = [event.clientX, event.clientY];
        if (this.preview) {
            event.preventDefault();
            this.draw();
        } else if (Math.hypot(this.x - press.clientX, this.y - press.clientY) > SLOP) {
            if (mouse) this.begin();
            else this.finish(event);
        }
    }

    /** Finds the list under the pointer, and the place in it. */
    private aim(): void {
        const { from, x, y } = this;
        const under = this.option.ownerDocument.elementFromPoint(x, y);
        const over = under ? [...(optionDragLists as Set<OptionDragList<T>>)].find((list) => list.element.contains(under) && list.takes(from.owner)) : undefined;

        if (over !== this.over) this.over?.mark(null);
        this.over = over;
        if (!over) return;

        const rows = [...over.element.querySelectorAll<HTMLElement>('[data-row]')];
        const next = rows.find((row) => {
            const { top, height } = row.getBoundingClientRect();

            return y < top + height / 2;
        });
        const last = rows.at(-1);

        this.place = next ? Number(next.dataset['row']) : last ? Number(last.dataset['row']) + 1 : 0;
        over.mark(this.place);
    }

    /**
     * Scrolls the list, or what it is in, for as long as the pointer is near an edge of it. Not towards the edge that the
     * option was near when it was pressed, until the pointer goes there: a last one may be on its way up.
     */
    private scroll(): void {
        const { document } = this.window;
        const { x, y, press } = this;
        const root = document.scrollingElement;

        for (let box = document.elementFromPoint(x, y); box; box = box.parentElement) {
            const page = box === root;

            if (!page && !/auto|scroll/.test(this.window.getComputedStyle(box).overflowY)) continue;

            const { top, bottom } = page ? { top: 0, bottom: this.window.innerHeight } : box.getBoundingClientRect();
            const step = y < top + EDGE && y < press.clientY ? (y - top - EDGE) / 4 : y > bottom - EDGE && y > press.clientY ? (y - bottom + EDGE) / 4 : 0;
            const before = box.scrollTop;

            // Up to a whole pixel, or nothing would move. At once, for a page may ask for a smooth way.
            box.scrollBy({ top: Math.sign(step) * Math.min(EDGE / 4, Math.ceil(Math.abs(step))), behavior: 'instant' });
            if (box.scrollTop === before) continue;
            this.aim();
            break;
        }
        this.frame = this.window.requestAnimationFrame(() => this.scroll());
    }

    private key(event: KeyboardEvent): void {
        if (!this.preview || event.key !== 'Escape') return;
        // Not also a dialog that the list is in.
        event.preventDefault();
        event.stopImmediatePropagation();
        this.finish(event);
    }

    private finish(event: Event, drops = false): void {
        const { preview, over, place } = this;

        this.stop();
        if (!preview) return;

        this.leaveClick(event);
        if (drops && over) this.end(event, over.owner, place);
        else this.end(event);
    }

    /**
     * The option that is let go is not also chosen: what the browser makes of it, one click, goes nowhere. It comes with the
     * release of the button, which after Escape may be much later. A new press or a key is the start of something else.
     */
    private leaveClick({ type }: Event): void {
        const { window } = this;
        const stop = () => this.stop();
        // A finger has its click a moment after it is lifted.
        const soon = () => (this.timer = setTimeout(stop, 50));

        this.stops = [
            listen(window, 'click', (click) => {
                click.preventDefault();
                click.stopImmediatePropagation();
                stop();
            }),
            listen(window, 'pointerdown', stop),
            listen(window, 'keydown', (event) => (event as KeyboardEvent).repeat || stop()),
            listen(window, 'pointerup', soon)
        ];
        if (/up|cancel/.test(type)) soon();
    }

    /** Forgets it, wherever it is. */
    stop(): void {
        clearTimeout(this.timer);
        this.window.cancelAnimationFrame(this.frame);
        this.stops.forEach((stop) => stop());
        this.over?.mark(null);
        this.preview?.remove();
        this.over = this.preview = undefined;
    }
}
