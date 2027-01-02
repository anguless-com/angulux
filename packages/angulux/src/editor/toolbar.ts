import type Quill from 'quill';

/** A list of a toolbar, as Quill builds it around a `<select>`. */
interface Picker {
    container: HTMLElement;
    label: HTMLElement;
    options: HTMLElement;
    select: HTMLSelectElement;
    togglePicker(): void;
    close(): void;
}

/** The words that the style sheet draws in an element, which is where they are translated too. */
const drawn = (element: HTMLElement, at: '::before' | '::after') => getComputedStyle(element, at).content.match(/^"(.+)"$/)?.[1];

const step = (items: HTMLElement[], from: Element | null, by: number) => items[(items.indexOf(from as HTMLElement) + by + items.length) % items.length];

/**
 * Makes the controls that Quill builds usable with the keyboard and named to a screen reader.
 *
 * The toolbar is one stop of the Tab key, and the arrow keys go from control to control. A list opens with Enter, Space
 * or an arrow, its choices are gone through with the arrows, and Escape closes the list alone, not the dialog around the
 * editor. Each control says its name: that of a list is the `aria-label` of its `<select>`.
 */
export function wireToolbar(quill: Quill, toolbar: HTMLElement): void {
    const pickers = ((quill.theme as unknown as { pickers?: Picker[] }).pickers ?? []).filter((picker) => toolbar.contains(picker.container));
    const stops = Array.from(toolbar.querySelectorAll<HTMLElement>("button[class*='ql-'], .ql-picker-label"));
    const stopAt = (stop: Element | null) => stops.forEach((each) => (each.tabIndex = each === stop ? 0 : -1));
    const isOpen = ({ container }: Picker) => container.classList.contains('ql-expanded');

    for (const { container, label, options, select } of pickers) {
        const name = select.ariaLabel || (select.className.match(/ql-([a-z]+)/)?.[1] ?? '');

        container.removeAttribute('aria-label');

        // A list of words says the word that is chosen, and its name with it. The others show an icon, which Quill draws anew with each choice.
        if (container.matches('.ql-icon-picker, .ql-color-picker')) {
            label.ariaLabel = name;
        } else {
            const icon = label.querySelector('svg');

            icon?.setAttribute('role', 'img');
            icon?.setAttribute('aria-label', name);
        }

        for (const option of Array.from(options.children) as HTMLElement[]) {
            option.tabIndex = -1;
            option.ariaLabel = option.dataset['label'] || drawn(option, '::before') || option.dataset['value'] || 'Default';
        }

        container.addEventListener('focusout', (event) => {
            if (event.relatedTarget && !container.contains(event.relatedTarget as Node)) pickers.find((picker) => picker.container === container)!.close();
        });
    }

    /** Keeps a list that has just opened inside the screen. */
    const place = () => {
        for (const { options } of pickers.filter(isOpen)) {
            options.style.translate = '';
            const { left, right } = options.getBoundingClientRect();
            const over = Math.min(0, toolbar.ownerDocument.documentElement.clientWidth - 4 - right) || Math.max(0, 4 - left);

            options.style.translate = over ? `${over}px` : '';
        }
    };

    stopAt(stops[0]);
    toolbar.addEventListener('focusin', (event) => stops.includes(event.target as HTMLElement) && stopAt(event.target as HTMLElement));
    toolbar.addEventListener('mousedown', place);
    // Before Quill, which answers Enter and Escape on its lists, and lets both go on to what is around the editor.
    toolbar.addEventListener(
        'keydown',
        (event) => {
            const target = event.target as HTMLElement;
            const picker = pickers.find(({ container }) => container.contains(target));
            const onLabel = target === picker?.label;
            const { key } = event;
            const turned = getComputedStyle(toolbar).direction === 'rtl' ? -1 : 1;
            const ahead = { ArrowRight: turned, ArrowLeft: -turned }[key];

            if (picker && isOpen(picker) && /^(Arrow.+|Home|End|Escape|Enter| )$/.test(key)) {
                const items = Array.from(picker.options.children) as HTMLElement[];
                const by = ahead ?? { ArrowDown: 1, ArrowUp: -1 }[key];

                if (by) (onLabel ? items[by > 0 ? 0 : items.length - 1] : step(items, target, by)).focus();
                else if (key === 'Home') items[0].focus();
                else if (key === 'End') items[items.length - 1].focus();
                else if (key === 'Escape' || onLabel) picker.close();
                else target.click();

                if (key === 'Escape') picker.label.focus();
            } else if (onLabel && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(key)) {
                picker.togglePicker();
                place();
                (picker.options.querySelector<HTMLElement>('.ql-selected') ?? (picker.options.firstElementChild as HTMLElement)).focus();
            } else if (stops.includes(target) && ahead) {
                step(stops, target, ahead).focus();
            } else if (stops.includes(target) && (key === 'Home' || key === 'End')) {
                stops[key === 'Home' ? 0 : stops.length - 1].focus();
            } else {
                return;
            }

            event.preventDefault();
            event.stopPropagation();
        },
        true
    );
}

/**
 * The box of the text: where Tab moves a line to the right, in a list or in code, Escape and then Tab leaves. What the
 * tooltip of a link offers can be reached and pressed too.
 */
export function wireContent(content: HTMLElement): void {
    const tooltip = content.querySelector<HTMLElement>('.ql-tooltip');
    let leaving = false;

    if (tooltip) {
        const actions = Array.from(tooltip.querySelectorAll<HTMLElement>('.ql-action, .ql-remove'));

        tooltip.querySelector('input')?.setAttribute('aria-label', 'Link');
        for (const action of actions) {
            action.role = 'button';
            action.tabIndex = 0;
        }
        // Each time it opens, and when Edit becomes Save.
        new MutationObserver(() => actions.forEach((action) => (action.ariaLabel = drawn(action, '::after') || drawn(action, '::before') || null))).observe(tooltip, { attributeFilter: ['class'] });
    }

    content.addEventListener(
        'keydown',
        (event) => {
            const { key } = event;
            const target = event.target as HTMLElement;

            if (key === 'Tab' && leaving) event.stopPropagation();
            if (key !== 'Shift') leaving = key === 'Escape';
            if (target.matches('.ql-action, .ql-remove') && (key === 'Enter' || key === ' ')) {
                event.preventDefault();
                target.click();
            }
        },
        true
    );
    // The field of a link closes with Escape, and what is around the editor does not.
    content.addEventListener('keydown', (event) => event.key === 'Escape' && event.defaultPrevented && event.stopPropagation());
}
