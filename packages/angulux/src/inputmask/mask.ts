/** A place in a mask: one to fill, with what fits in it, or a character that is always there. */
interface Place {
    fits: RegExp | null;
    /** What is shown while it is empty, or the character that is always there. */
    text: string;
}

/**
 * What is typed into a field with a mask, and where each character goes.
 *
 * In a mask `9` takes a digit, `a` a letter and `*` either. What comes after `?` may be left empty.
 * Every other character stands for itself.
 */
export class Mask {
    readonly places: Place[] = [];

    /** What was filled in, with '' for an empty place. */
    private filled: string[] = [];

    /** Places before this one have to be filled. */
    private readonly required: number;

    /** The characters before the first place to fill. */
    private readonly prefix: string;

    constructor(mask: string, slotChar: string, letters: string) {
        const tests: Record<string, RegExp> = { '9': /[0-9]/, a: new RegExp(letters), '*': new RegExp(`${letters}|[0-9]`) };
        const optional = mask.indexOf('?');

        for (const char of mask.replace('?', '')) {
            const fits = tests[char] ?? null;

            this.places.push({ fits, text: fits ? slotChar[this.places.length] || slotChar[0] || ' ' : char });
        }
        this.required = optional < 0 ? this.places.length : optional;
        this.prefix = this.text.slice(0, this.next(0));
        this.clear();
    }

    /** Whether only digits fit in it. */
    get numeric(): boolean {
        return this.places.every(({ fits }) => !fits || !fits.test('a'));
    }

    get empty(): boolean {
        return this.filled.every((char) => !char);
    }

    get complete(): boolean {
        return this.places.slice(0, this.required).every(({ fits }, at) => !fits || this.filled[at]);
    }

    /** What was typed, without the characters of the mask. */
    get typed(): string {
        return this.filled.join('');
    }

    /** All of it, with the empty places. */
    get text(): string {
        return this.places.map(({ text }, at) => this.filled[at] || text).join('');
    }

    /** What is left when the field is left: up to the last character, for a mask whose end may be empty. */
    get value(): string {
        const last = this.filled.reduce((last, char, at) => (char ? at + 1 : last), 0);

        return this.empty ? '' : this.complete ? this.text.slice(0, Math.max(last, this.required)) : this.text;
    }

    /** The first place to fill from here on, or the end. */
    next(at: number): number {
        while (at < this.places.length && !this.places[at].fits) at++;

        return at;
    }

    /** The last place to fill before here, or -1. */
    previous(at: number): number {
        while (--at >= 0 && !this.places[at].fits);

        return at;
    }

    /** The first place that is empty, or the end. */
    get vacancy(): number {
        const at = this.places.findIndex(({ fits }, at) => fits && !this.filled[at]);

        return at < 0 ? this.places.length : at;
    }

    clear(): void {
        this.filled = this.places.map(() => '');
    }

    /** Takes a value, with the characters of the mask or without. */
    set(value: string): void {
        this.clear();
        this.fill(0, value);
    }

    /** Puts characters in from here on, past the places they do not fit in. Returns the place after them. */
    private fill(at: number, text: string): number {
        // A value with the beginning of the mask has the rest of it too. Without, a digit is always one that was typed.
        const whole = !at && text.startsWith(this.prefix);

        if (whole) at = this.prefix.length;
        else if (!at && this.prefix.startsWith(text)) return 0;

        for (const char of whole ? text.slice(at) : text) {
            const to = this.next(at);
            const fits = !!this.places[to]?.fits?.test(char);
            const own = this.places.slice(at, to).findIndex(({ text }) => text === char);

            if (own >= 0 && (whole || !fits)) {
                at += own + 1;
            } else if (fits) {
                this.filled.splice(to, 1, char);
                at = to + 1;
            }
        }

        return at;
    }

    private refill(at: number, rest: string[]): void {
        for (let to = this.next(at); to < this.places.length && rest.length; to = this.next(to + 1)) {
            if (this.places[to].fits!.test(rest[0])) this.filled.splice(to, 1, rest.shift()!);
        }
    }

    /** Takes out what is between two places, and puts characters in there. What comes after moves up. Returns the place after them. */
    replace(begin: number, end: number, text: string): number {
        const rest = this.filled.slice(end).filter(Boolean);

        this.filled.fill('', begin);

        const after = text ? this.fill(begin, text) : begin;

        this.refill(after, rest);

        return after;
    }

    /** Takes a value that was changed up to the caret. Returns the place after what is before it. */
    read(value: string, caret: number): number {
        const tail = value.length - caret;
        // Another value altogether, which the browser filled in.
        const other = tail > 0 && !this.text.endsWith(value.slice(caret));
        const rest = tail > 0 && !other ? this.filled.slice(-tail).filter(Boolean) : [];

        this.clear();

        const after = this.fill(0, other ? value : value.slice(0, caret));

        this.refill(after, rest);

        return after;
    }
}

/**
 * A field that is typed into through a mask. It changes the field before the browser does, and puts
 * right what the browser did where it cannot be kept from it: the keyboards of phones, and a value
 * that the browser fills in.
 */
export class MaskedField {
    /** What was in it when it got the focus. */
    private before = '';

    /** The value that the form knows. */
    private told = '';

    private caret = 0;

    private wasComplete = false;

    private telling = false;

    private timer: ReturnType<typeof setTimeout> | undefined;

    private readonly stop: (() => void)[] = [];

    constructor(
        readonly input: HTMLInputElement,
        private readonly options: { mask: () => Mask | null; keeps: () => boolean; completed: () => void }
    ) {
        const on = <K extends keyof HTMLElementEventMap>(type: K, listener: (event: HTMLElementEventMap[K]) => void) => {
            // Ahead of the form, which reads the value.
            input.addEventListener(type, listener, true);
            this.stop.push(() => input.removeEventListener(type, listener, true));
        };

        on('beforeinput', (event) => this.onBeforeInput(event));
        on('input', (event) => this.onInput(event as InputEvent));
        on('focus', () => this.onFocus());
        on('blur', () => this.onBlur());
        on('keydown', (event) => this.onKeyDown(event));
    }

    /** The mask, when the field can be typed into. */
    private get mask(): Mask | null {
        return this.input.readOnly || this.input.disabled ? null : this.options.mask();
    }

    /** Shows a value from outside. */
    show(value: unknown): void {
        const mask = this.options.mask();

        this.input.value = value === null || value === undefined ? '' : String(value);
        if (mask) {
            mask.set(this.input.value);
            this.finish(mask);
            this.wasComplete = mask.complete;
            this.before = mask.typed;
        }
        this.told = this.input.value;
    }

    destroy(): void {
        clearTimeout(this.timer);
        this.stop.forEach((stop) => stop());
    }

    private onFocus(): void {
        const { mask, input } = this;

        if (!mask) return;
        mask.set(input.value);
        this.told = input.value;
        this.before = mask.typed;
        this.wasComplete = mask.complete;
        clearTimeout(this.timer);
        // The browser puts the caret where it was pressed after this.
        this.timer = setTimeout(() => {
            if (input !== input.ownerDocument.activeElement) return;
            this.write(mask, mask.vacancy);
            if (mask.vacancy === mask.places.length) input.select();
        }, 10);
    }

    private onBeforeInput(event: InputEvent): void {
        const { mask, input } = this;
        const { inputType: type } = event;
        let [begin, end] = [input.selectionStart ?? 0, input.selectionEnd ?? 0];

        this.caret = begin;
        if (!mask) return;
        // Typed before the caret was put in its place: it is where the text goes on now.
        clearTimeout(this.timer);
        if (input.value !== mask.text) mask.set(input.value);
        if (!event.cancelable || event.isComposing) return;

        const deletes = type.startsWith('delete');
        const text = deletes ? '' : type === 'insertFromDrop' ? null : (event.data ?? event.dataTransfer?.getData('text/plain'));

        if (text === null || text === undefined) return;
        event.preventDefault();
        if (deletes && begin === end) {
            const forward = type.endsWith('Forward');
            const line = type.includes('Line');

            if (forward) end = line ? mask.places.length : mask.next(begin) + 1;
            else begin = line ? 0 : mask.previous(begin);
            // A word goes as far as the next character of the mask.
            if (type.includes('Word')) {
                if (forward) while (mask.places[end]?.fits) end++;
                else while (mask.places[begin - 1]?.fits) begin--;
            }
            if (begin < 0) return;
        }

        const before = mask.text;
        const after = mask.replace(begin, end, text);

        this.write(mask, deletes || after === begin ? begin : mask.next(after));
        if (mask.text !== before) this.tell();
    }

    /** Puts right what the browser has already changed. */
    private onInput(event: InputEvent): void {
        const { mask, input } = this;

        if (!mask || this.telling) return;

        const { typed } = mask;
        let caret = mask.read(input.value, input.selectionStart ?? input.value.length);

        if (!event.inputType?.startsWith('delete')) {
            caret = mask.next(caret);
        } else if (mask.typed === typed) {
            // It took out a character of the mask, where the one before that was meant.
            caret = Math.max(0, mask.previous(this.caret));
            mask.replace(caret, this.caret, '');
        }
        this.write(mask, caret);
        this.told = input.value;
        this.check(mask);
    }

    private onKeyDown(event: KeyboardEvent): void {
        const { mask } = this;

        if (!mask) return;
        if (event.key === 'Enter') {
            // Before the form is sent.
            this.leave(mask);
        } else if (event.key === 'Escape' && mask.typed !== this.before) {
            // Not also a dialog that the field is in.
            event.preventDefault();
            event.stopPropagation();
            mask.set(this.before);
            this.write(mask, mask.vacancy);
            this.tell();
        }
    }

    private onBlur(): void {
        const { mask, input } = this;

        clearTimeout(this.timer);
        if (!mask) return;
        this.leave(mask);
        // The browser does not say it of a value that was written by a script.
        if (mask.typed !== this.before) input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    private leave(mask: Mask): void {
        const { input } = this;

        if (input.value !== mask.text) mask.set(input.value);
        this.finish(mask);
        if (input.value !== this.told) this.tell();
    }

    private finish(mask: Mask): void {
        if (!mask.complete && !this.options.keeps()) mask.clear();
        this.input.value = mask.value;
    }

    private write(mask: Mask, caret: number): void {
        this.input.value = mask.text;
        this.input.setSelectionRange(caret, caret);
    }

    /** What listens to the field hears of it as of anything that is typed. */
    private tell(): void {
        this.told = this.input.value;
        this.telling = true;
        this.input.dispatchEvent(new Event('input', { bubbles: true }));
        this.telling = false;
        this.check(this.options.mask()!);
    }

    private check({ complete }: Mask): void {
        if (complete && !this.wasComplete) this.options.completed();
        this.wasComplete = complete;
    }
}
