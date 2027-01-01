import { CommonModule, isPlatformBrowser } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, Directive, effect, inject, InjectionToken, Input, input, NgModule, SimpleChanges, ViewEncapsulation } from '@angular/core';
import { addClass, createElement, hasClass, isNotEmpty, removeClass, uuid } from '@anguless/angulux-utils';
import { SharedModule } from '@anguless/angulux/api';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { ɵstyleOf } from '@anguless/angulux/dom';
import type { BadgePassThrough } from '@anguless/angulux/types/badge';
import { BadgeStyle } from './style/badgestyle';

const BADGE_INSTANCE = new InjectionToken<Badge>('BADGE_INSTANCE');

const BADGE_DIRECTIVE_INSTANCE = new InjectionToken<BadgeDirective>('BADGE_DIRECTIVE_INSTANCE');

/**
 * Badge Directive is directive usage of badge component.
 * @group Components
 */
@Directive({
    selector: '[aglBadge]',
    providers: [BadgeStyle, { provide: BADGE_DIRECTIVE_INSTANCE, useExisting: BadgeDirective }, { provide: PARENT_INSTANCE, useExisting: BadgeDirective }],
    standalone: true
})
export class BadgeDirective extends BaseComponent {
    $pcBadgeDirective: BadgeDirective | undefined = inject(BADGE_DIRECTIVE_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    /**
     * Used to pass attributes to DOM elements inside the Badge component.
     * @defaultValue undefined
     * @deprecated use pBadgePT instead.
     * @group Props
     */
    ptBadgeDirective = input<BadgePassThrough | undefined>();
    /**
     * Used to pass attributes to DOM elements inside the Badge component.
     * @defaultValue undefined
     * @group Props
     */
    pBadgePT = input<BadgePassThrough | undefined>();
    /**
     * Indicates whether the component should be rendered without styles.
     * @defaultValue undefined
     * @group Props
     */
    pBadgeUnstyled = input<boolean | undefined>();
    /**
     * When specified, disables the component.
     * @group Props
     */
    @Input('badgeDisabled') public disabled: boolean;
    /**
     * Size of the badge, valid options are "small", "large" and "xlarge".
     * @group Props
     */
    @Input() public badgeSize: 'large' | 'xlarge' | 'small' | null | undefined;
    /**
     * Size of the badge, valid options are "small", "large" and "xlarge".
     * @group Props
     * @deprecated use badgeSize instead.
     */
    @Input() public set size(value: 'large' | 'xlarge' | 'small' | null | undefined) {
        this._size = value;
        console.log('size property is deprecated and will removed in v18, use badgeSize instead.');
    }
    get size() {
        return this._size;
    }
    _size: 'large' | 'xlarge' | 'small' | null | undefined;
    /**
     * Severity type of the badge.
     * @group Props
     */
    @Input() severity: 'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast' | null | undefined;
    /**
     * Value to display inside the badge.
     * @group Props
     */
    @Input() public value: string | number;
    /**
     * Inline style of the element.
     * @group Props
     */
    @Input({ transform: ɵstyleOf }) badgeStyle: { [klass: string]: any } | null | undefined;
    /**
     * Class of the element.
     * @group Props
     */
    @Input() badgeStyleClass: string;

    private id!: string;

    badgeEl: HTMLElement;

    _componentStyle = inject(BadgeStyle);

    /**
     * The element the badge is pinned to — the one whose top-inline-end corner it must sit on.
     *
     * A plain host (`<i>`, `<div>`, `<button>`) is that element. A custom element is not
     * necessarily, and the two shapes in this library disagree:
     *
     *   <agl-button> leaves its own host bare and puts .p-button on an inner <button>, so the
     *   badge belongs on the child. Anchoring to the wrapper would be wrong twice over: the
     *   containing block an inline box offers an absolutely positioned descendant comes from its
     *   line boxes, not from the inline-block button inside it, so `top: 0` would land on the
     *   text strut rather than on the button's edge.
     *
     *   <agl-togglebutton> wears .p-togglebutton on the host itself and renders
     *   <span class="p-togglebutton-content"> inside it. Anchoring to firstChild there put the
     *   badge 5px into the control on both axes — the same directive, the same markup, a
     *   different corner. And 5 is not a constant to subtract: it is the host's border width plus
     *   dt('togglebutton.padding'), so it moves with whatever theme is loaded.
     *
     * So the one thing this getter decides is: a custom element is the anchor when it already
     * wears its OWN component's root class. That is derivable from the element alone, with no
     * table to keep in sync — once both sides are compared with the dashes removed, because the
     * library gives most components three spellings of the selector
     * (`agl-toggleButton, agl-togglebutton, agl-toggle-button`) and the root class picks one of
     * them arbitrarily: .p-avatar-group keeps its dash, .p-togglebutton does not.
     *
     * Deliberately one-directional. This directive goes on arbitrary elements, and most hosts it
     * will ever see are not ours, so anything it cannot positively identify keeps the old anchor:
     * a third-party <my-widget>, or one of ours whose class does not derive from its tag
     * (agl-table wears .p-datatable), behaves exactly as it did. Tailwind cannot trip it either —
     * `p-4` and `p-px` both fail the comparison against the tag.
     */
    private get activeElement(): HTMLElement {
        const host: HTMLElement = this.el.nativeElement;

        if (host.nodeName.indexOf('-') === -1) {
            return host;
        }

        // AGL-TOGGLE-BUTTON -> 'togglebutton', and so does the class token 'p-togglebutton'.
        const tagKey = host.nodeName
            .toLowerCase()
            .replace(/^[^-]+-/, '')
            .replace(/-/g, '');
        const wearsOwnRootClass = Array.from(host.classList).some((token) => token.startsWith('p-') && token.slice('p-'.length).replace(/-/g, '') === tagKey);

        // firstElementChild, not firstChild: a comment node is a legal firstChild — Angular leaves
        // one as the anchor for every `@if` and `*ngIf` — and appending a badge to a comment throws
        // HierarchyRequestError. Falling back to the host is a worse corner than a child would have
        // been, but it beats throwing on a custom element that rendered no elements at all.
        return wearsOwnRootClass ? host : ((host.firstElementChild as HTMLElement) ?? host);
    }

    private get canUpdateBadge(): boolean {
        return isNotEmpty(this.id) && !this.disabled;
    }

    constructor() {
        super();
        effect(() => {
            const pt = this.ptBadgeDirective() || this.pBadgePT();
            pt && this.directivePT.set(pt);
        });

        effect(() => {
            this.pBadgeUnstyled() && this.directiveUnstyled.set(this.pBadgeUnstyled());
        });
    }

    onChanges(changes: SimpleChanges): void {
        const { value, size, badgeSize, severity, disabled, badgeStyle, badgeStyleClass } = changes;

        if (disabled) {
            this.toggleDisableState();
        }

        if (!this.canUpdateBadge) {
            return;
        }

        if (severity) {
            this.setSeverity(severity.previousValue);
        }

        if (size || badgeSize) {
            this.setSizeClasses();
        }

        if (value) {
            this.setValue();
        }

        if (badgeStyle || badgeStyleClass) {
            this.applyStyles();
        }
    }

    onAfterViewInit(): void {
        this.id = uuid('pn_id_') + '_badge';

        // `renderBadgeContent` builds an element with the global `document`, which does not
        // exist outside a browser. Eighteen components in this library already guard exactly
        // this way — `ButtonDirective.onAfterViewInit` is the closest twin, creating its icon
        // and label behind the same check — and this directive was the one that did not.
        //
        // The symptom was a `ReferenceError: document is not defined` on every server render,
        // thrown from a lifecycle hook, so it did not stop the page: the rest of the component
        // tree rendered and only the badge was missing from the HTML. A consumer running SSR
        // saw an error they could do nothing about, for a badge that appeared on hydration
        // anyway.
        if (isPlatformBrowser(this.platformId)) {
            this.renderBadgeContent();
        }
    }

    private setValue(element?: HTMLElement): void {
        const badge = element ?? this.document.getElementById(this.id);

        if (!badge) {
            return;
        }

        if (this.value != null) {
            if (hasClass(badge, 'p-badge-dot')) {
                removeClass(badge, 'p-badge-dot');
            }

            if (this.value && String(this.value).length === 1) {
                addClass(badge, 'p-badge-circle');
            } else {
                removeClass(badge, 'p-badge-circle');
            }
        } else {
            if (!hasClass(badge, 'p-badge-dot')) {
                addClass(badge, 'p-badge-dot');
            }

            removeClass(badge, 'p-badge-circle');
        }

        badge.textContent = '';
        const badgeValue = this.value != null ? String(this.value) : '';
        this.renderer.appendChild(badge, this.document.createTextNode(badgeValue));
    }

    private setSizeClasses(element?: HTMLElement): void {
        const badge = element ?? this.document.getElementById(this.id);

        if (!badge) {
            return;
        }

        const size = this.badgeSize || this.size;

        badge.classList.toggle('p-badge-sm', size === 'small');
        badge.classList.toggle('p-badge-lg', size === 'large');
        badge.classList.toggle('p-badge-xl', size === 'xlarge');
    }

    private renderBadgeContent(): void {
        if (this.disabled) {
            return;
        }

        const el = this.activeElement;
        const badge = <HTMLElement>createElement('span', { class: this.cx('root'), id: this.id, 'p-bind': this.ptm('root') });
        this.setSeverity(null, badge);
        this.setSizeClasses(badge);
        this.setValue(badge);
        // Read before the badge is inside: an icon says nothing, or is an <i> around the name of its glyph.
        const icon = !hasClass(el, 'p-component') && (el.nodeName === 'I' || !el.textContent?.trim());
        addClass(el, 'p-overlay-badge');
        this.renderer.appendChild(el, badge);
        this.badgeEl = badge;
        this.applyStyles();
        icon && this.setFont(el, badge);
    }

    /**
     * An icon draws its glyph in a font of its own, and what is inside the icon inherits that font. It has
     * no digits, so the browser drew the number of the badge in its default serif font. The badge takes the
     * font of what the icon stands in, unless the application gives the badge a font itself.
     */
    private setFont(icon: HTMLElement, badge: HTMLElement): void {
        const [own, inherited, around] = [badge, icon, icon.parentElement].map((el) => el && getComputedStyle(el).fontFamily);

        if (own === inherited && around && around !== inherited) {
            this.renderer.setStyle(badge, 'font-family', around);
        }
    }

    private applyStyles(): void {
        if (this.badgeEl && this.badgeStyle && typeof this.badgeStyle === 'object') {
            for (const [key, value] of Object.entries(this.badgeStyle)) {
                this.renderer.setStyle(this.badgeEl, key, value);
            }
        }
        if (this.badgeEl && this.badgeStyleClass) {
            this.badgeEl.classList.add(...this.badgeStyleClass.split(' '));
        }
    }

    private setSeverity(oldSeverity?: 'success' | 'info' | 'warn' | 'danger' | null, element?: HTMLElement): void {
        const badge = element ?? this.document.getElementById(this.id);

        if (!badge) {
            return;
        }

        if (this.severity) {
            addClass(badge, `p-badge-${this.severity}`);
        }

        if (oldSeverity) {
            removeClass(badge, `p-badge-${oldSeverity}`);
        }
    }

    private toggleDisableState(): void {
        if (!this.id) {
            return;
        }

        if (this.disabled) {
            const badge = this.activeElement?.querySelector(`#${this.id}`);

            if (badge) {
                this.renderer.removeChild(this.activeElement, badge);
            }
        } else {
            this.renderBadgeContent();
        }
    }
}
/**
 * Badge is a small status indicator for another element.
 * @group Components
 */
@Component({
    selector: 'agl-badge',
    template: `{{ value() }}`,
    standalone: true,
    imports: [CommonModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    providers: [BadgeStyle, { provide: BADGE_INSTANCE, useExisting: Badge }, { provide: PARENT_INSTANCE, useExisting: Badge }],
    host: {
        '[class]': "cn(cx('root'), styleClass())",
        '[style.display]': 'badgeDisabled() ? "none" : null',
        '[attr.data-p]': 'dataP'
    },
    hostDirectives: [Bind]
})
export class Badge extends BaseComponent<BadgePassThrough> {
    componentName = 'Badge';

    $pcBadge: Badge | undefined = inject(BADGE_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }
    /**
     * Class of the element.
     * @deprecated since v20.0.0, use `class` instead.
     * @group Props
     */
    styleClass = input<string>();
    /**
     * Size of the badge, valid options are "small", "large" and "xlarge".
     * @group Props
     */
    badgeSize = input<'small' | 'large' | 'xlarge' | null>();
    /**
     * Size of the badge, valid options are "small", "large" and "xlarge".
     * @group Props
     */
    size = input<'small' | 'large' | 'xlarge' | null>();
    /**
     * Severity type of the badge.
     * @group Props
     */
    severity = input<'secondary' | 'info' | 'success' | 'warn' | 'danger' | 'contrast' | null>();
    /**
     * Value to display inside the badge.
     * @group Props
     */
    value = input<string | number | null>();
    /**
     * When specified, disables the component.
     * @group Props
     */
    badgeDisabled = input<boolean, boolean>(false, { transform: booleanAttribute });

    _componentStyle = inject(BadgeStyle);

    get dataP() {
        return this.cn({
            circle: this.value() != null && String(this.value()).length === 1,
            empty: this.value() == null,
            disabled: this.badgeDisabled(),
            [this.severity() as string]: this.severity(),
            [this.size() as string]: this.size()
        });
    }
}

@NgModule({
    imports: [Badge, BadgeDirective, SharedModule],
    exports: [Badge, BadgeDirective, SharedModule]
})
export class BadgeModule {}
