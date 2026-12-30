import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { booleanAttribute, Directive, inject, Input, NgModule, PLATFORM_ID, SimpleChanges } from '@angular/core';
import { createElement, focus } from '@anguless/angulux-utils';
import { BaseComponent } from '@anguless/angulux/basecomponent';
import { ɵfocusText, ɵgetFocusableElements } from '@anguless/angulux/dom';

/**
 * Focus Trap keeps focus within a certain DOM element while tabbing.
 * @group Components
 */
@Directive({
    selector: '[aglFocusTrap]',
    standalone: true
})
export class FocusTrap extends BaseComponent {
    /**
     * When set as true, focus wouldn't be managed.
     * @group Props
     */
    @Input({ transform: booleanAttribute }) aglFocusTrapDisabled: boolean = false;

    platformId = inject(PLATFORM_ID);

    document: Document = inject(DOCUMENT);

    firstHiddenFocusableElement!: HTMLElement;

    lastHiddenFocusableElement!: HTMLElement;

    onInit() {
        if (isPlatformBrowser(this.platformId) && !this.aglFocusTrapDisabled) {
            !this.firstHiddenFocusableElement && !this.lastHiddenFocusableElement && this.createHiddenFocusableElements();
        }
    }

    onChanges(changes: SimpleChanges) {
        if (changes.aglFocusTrapDisabled && isPlatformBrowser(this.platformId)) {
            if (changes.aglFocusTrapDisabled.currentValue) {
                this.removeHiddenFocusableElements();
            } else {
                this.createHiddenFocusableElements();
            }
        }
    }

    removeHiddenFocusableElements() {
        if (this.firstHiddenFocusableElement && this.firstHiddenFocusableElement.parentNode) {
            this.firstHiddenFocusableElement.parentNode.removeChild(this.firstHiddenFocusableElement);
        }

        if (this.lastHiddenFocusableElement && this.lastHiddenFocusableElement.parentNode) {
            this.lastHiddenFocusableElement.parentNode.removeChild(this.lastHiddenFocusableElement);
        }
    }
    getComputedSelector(selector) {
        return `:not(.p-hidden-focusable):not([data-p-hidden-focusable="true"])${selector ?? ''}`;
    }

    createHiddenFocusableElements() {
        const tabindex = '0';

        // The two edges take focus, so they are not aria-hidden: an element hidden from assistive
        // technology must not be focusable (axe aria-hidden-focus, WCAG 4.1.2). They have no
        // content and pass focus on as soon as they get it, so a screen reader never stops on one.
        // The overlay edges in Select and MultiSelect are built the same way.
        const createFocusableElement = (onFocus) => {
            return createElement('span', {
                class: 'p-hidden-accessible p-hidden-focusable',
                tabindex,
                role: 'presentation',
                'data-p-hidden-accessible': true,
                'data-p-hidden-focusable': true,
                onFocus: onFocus?.bind(this)
            }) as HTMLElement;
        };

        this.firstHiddenFocusableElement = createFocusableElement(this.onFirstHiddenElementFocus);
        this.lastHiddenFocusableElement = createFocusableElement(this.onLastHiddenElementFocus);

        this.firstHiddenFocusableElement.setAttribute('data-pc-section', 'firstfocusableelement');
        this.lastHiddenFocusableElement.setAttribute('data-pc-section', 'lastfocusableelement');

        this.el.nativeElement.prepend(this.firstHiddenFocusableElement);
        this.el.nativeElement.append(this.lastHiddenFocusableElement);
    }

    /**
     * The controls of the trap that can take focus, edges left out. The helpers of
     * `@anguless/angulux-utils` read each element's own display only, so a control inside a hidden
     * wrapper counted: the focus given to it went nowhere, an edge kept it, and the next Tab left the
     * trap. These also require an offset parent, which such a control does not have.
     */
    private controls(parent: HTMLElement): HTMLElement[] {
        return ɵgetFocusableElements(parent, ':not(.p-hidden-focusable)');
    }

    onFirstHiddenElementFocus(event) {
        this.passOn(event, this.lastHiddenFocusableElement, 0);
    }

    onLastHiddenElementFocus(event) {
        this.passOn(event, this.firstHiddenFocusableElement, -1);
    }

    /**
     * An edge that gets focus from outside the trap, or from the other edge, gives it to its nearest
     * control; from inside, to the other edge. In a trap without a control, focus rests on its text
     * and goes back there: an edge kept it, and the next Tab left the trap. A dialog or a drawer
     * behind whose mask the page lies can lose its last control while it is open, a button that is
     * disabled while it saves, and focus with it: the text takes it then.
     */
    private passOn({ currentTarget, relatedTarget }: FocusEvent, otherEdge: HTMLElement, index: number): void {
        const controls = this.controls((currentTarget as HTMLElement).parentElement as HTMLElement);
        const trap: HTMLElement | undefined = this.el.nativeElement;
        const from = relatedTarget as HTMLElement | null;
        const inside = from !== otherEdge && trap?.contains(from);

        if (controls.length) focus(inside ? otherEdge : controls.at(index)!);
        // Safari still says that focus comes from the button that has just been disabled.
        else if (inside && !from!.matches(':disabled')) focus(from!);
        else if (trap?.matches('[data-p~=modal]')) ɵfocusText(trap);
    }
}

/**
 * Keeps Enter and Space from the page behind a modal layer while the layer enters, as its mask keeps
 * the mouse. Focus stays on the opener until the layer has entered, so a second Enter, or one held
 * down, pressed the opener again behind the mask (#272). Every other key goes where it went. Returns
 * what ends it; a layer that is closed while it enters lets the keys through by itself.
 */
export function ɵholdPressesBehind(layer: HTMLElement): () => void {
    const doc = layer.ownerDocument;
    const hold = (event: KeyboardEvent) => {
        if ((event.key == 'Enter' || event.key == ' ') && layer.dataset['phase'] == 'enter' && !layer.contains(event.target as Node)) {
            event.preventDefault();
            event.stopImmediatePropagation();
        }
    };
    doc.addEventListener('keydown', hold, true);

    return () => doc.removeEventListener('keydown', hold, true);
}

@NgModule({
    imports: [FocusTrap],
    exports: [FocusTrap]
})
export class FocusTrapModule {}
