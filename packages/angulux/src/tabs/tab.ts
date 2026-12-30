import { CommonModule, isPlatformBrowser } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, ElementRef, forwardRef, HostListener, inject, InjectionToken, input, model, ViewEncapsulation } from '@angular/core';
import { equals, focus, getAttribute, isRTL } from '@anguless/angulux-utils';
import { BaseComponent, PARENT_INSTANCE } from '@anguless/angulux/basecomponent';
import { Bind } from '@anguless/angulux/bind';
import { Ripple } from '@anguless/angulux/ripple';
import { TabPassThrough } from '@anguless/angulux/types/tabs';
import { partId } from './part-id';
import { TabStyle } from './style/tabstyle';
import { TabList } from './tablist';
import { Tabs } from './tabs';

const TAB_INSTANCE = new InjectionToken<Tab>('TAB_INSTANCE');

/**
 * Defines valid properties in Tab component.
 * @group Components
 */
@Component({
    selector: 'agl-tab',
    standalone: true,
    imports: [CommonModule],
    template: ` <ng-content></ng-content>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None,
    host: {
        '[class]': 'cx("root")',
        '[attr.id]': 'id()',
        '[attr.aria-controls]': 'ariaControls()',
        '[attr.role]': '"tab"',
        '[attr.aria-selected]': 'active()',
        '[attr.aria-disabled]': 'disabled()',
        '[attr.data-p-disabled]': 'disabled()',
        '[attr.data-p-active]': 'active()',
        '[attr.tabindex]': 'tabindex()'
    },
    hostDirectives: [Ripple, Bind],
    providers: [TabStyle, { provide: TAB_INSTANCE, useExisting: Tab }, { provide: PARENT_INSTANCE, useExisting: Tab }]
})
export class Tab extends BaseComponent<TabPassThrough> {
    componentName = 'Tab';

    $pcTab: Tab | undefined = inject(TAB_INSTANCE, { optional: true, skipSelf: true }) ?? undefined;

    bindDirectiveInstance = inject(Bind, { self: true });

    onAfterViewChecked(): void {
        this.bindDirectiveInstance.setAttrs(this.ptms(['host', 'root']));
    }

    /**
     * Value of tab.
     * @defaultValue undefined
     * @group Props
     */
    value = model<number | string | undefined>();
    /**
     * Whether the tab is disabled.
     * @defaultValue false
     * @group Props
     */
    disabled = input(false, { transform: booleanAttribute });

    pcTabs = inject(forwardRef(() => Tabs));

    pcTabList = inject(forwardRef(() => TabList));

    el = inject(ElementRef);

    _componentStyle = inject(TabStyle);

    ripple = computed(() => this.config.ripple());

    id = computed(() => partId(this.pcTabs.id(), 'tab', this.value()));

    ariaControls = computed(() => partId(this.pcTabs.id(), 'tabpanel', this.value()));

    active = computed(() => equals(this.pcTabs.value(), this.value()));

    tabindex = computed(() => (this.disabled() ? -1 : this.active() ? this.pcTabs.tabindex() : -1));

    mutationObserver: MutationObserver | undefined;

    @HostListener('focus', ['$event']) onFocus(event: FocusEvent) {
        if (!this.disabled()) {
            this.pcTabs.selectOnFocus() && this.changeActiveValue();
        }
    }

    @HostListener('click', ['$event']) onClick(event: MouseEvent) {
        if (!this.disabled()) {
            this.changeActiveValue();
        }
    }

    @HostListener('keydown', ['$event']) onKeyDown(event: KeyboardEvent) {
        const target = event.target as HTMLElement;

        // A control inside the tab keeps the keys it uses. Enter on a close button chose the tab and did not
        // press the button, and a field for the name of the tab had no arrows, Home, End or space (upstream).
        if (target !== event.currentTarget && (['Enter', 'NumpadEnter', 'Space'].includes(event.code) || target.isContentEditable || target.matches('input, textarea, select'))) {
            return;
        }

        switch (event.code) {
            case 'ArrowRight':
            case 'ArrowLeft':
                // Right to left, the next tab is on the left, and ArrowLeft goes to it. The keys went
                // by their names alone, so in a right-to-left page they moved against the tabs (upstream).
                if ((event.code === 'ArrowRight') !== isRTL(event.currentTarget as HTMLElement)) {
                    this.onArrowRightKey(event);
                } else {
                    this.onArrowLeftKey(event);
                }
                break;

            case 'Home':
                this.onHomeKey(event);
                break;

            case 'End':
                this.onEndKey(event);
                break;

            case 'PageDown':
                this.onPageDownKey(event);
                break;

            case 'PageUp':
                this.onPageUpKey(event);
                break;

            case 'Enter':
            case 'NumpadEnter':
            case 'Space':
                this.onEnterKey(event);
                break;

            default:
                // A key the tab does not use goes on. Stopped here, Escape never reached the
                // dialog or the drawer around the tabs, which stayed open, and an app's own
                // shortcuts never reached their listeners.
                return;
        }

        event.stopPropagation();
    }

    onAfterViewInit(): void {
        this.bindMutationObserver();
    }

    onArrowRightKey(event) {
        const nextTab = this.findNextTab(event.currentTarget);
        nextTab ? this.changeFocusedTab(event, nextTab) : this.onHomeKey(event);
        event.preventDefault();
    }

    onArrowLeftKey(event) {
        const prevTab = this.findPrevTab(event.currentTarget);

        prevTab ? this.changeFocusedTab(event, prevTab) : this.onEndKey(event);
        event.preventDefault();
    }

    onHomeKey(event) {
        const firstTab = this.findFirstTab();

        this.changeFocusedTab(event, firstTab);
        event.preventDefault();
    }

    onEndKey(event) {
        const lastTab = this.findLastTab();

        this.changeFocusedTab(event, lastTab);
        event.preventDefault();
    }

    onPageDownKey(event) {
        this.scrollInView(this.findLastTab());
        event.preventDefault();
    }

    onPageUpKey(event) {
        this.scrollInView(this.findFirstTab());
        event.preventDefault();
    }

    onEnterKey(event) {
        if (!this.disabled()) {
            this.changeActiveValue();
        }
        event.preventDefault();
    }

    findNextTab(tabElement, selfCheck = false) {
        const element = selfCheck ? tabElement : tabElement.nextElementSibling;

        return element ? (getAttribute(element, 'data-p-disabled') || getAttribute(element, 'data-pc-section') === 'activebar' ? this.findNextTab(element) : element) : null;
    }

    findPrevTab(tabElement, selfCheck = false) {
        const element = selfCheck ? tabElement : tabElement.previousElementSibling;

        return element ? (getAttribute(element, 'data-p-disabled') || getAttribute(element, 'data-pc-section') === 'activebar' ? this.findPrevTab(element) : element) : null;
    }

    findFirstTab() {
        return this.findNextTab(this.pcTabList?.tabs?.nativeElement?.firstElementChild, true);
    }

    findLastTab() {
        return this.findPrevTab(this.pcTabList?.tabs?.nativeElement?.lastElementChild, true);
    }

    changeActiveValue() {
        this.pcTabs.updateValue(this.value());
    }

    changeFocusedTab(event, element) {
        // One scroll, the one below: Safari adds a second smooth scroll to the first and stops with the tab under a navigator button.
        focus(element, { preventScroll: true });
        this.scrollInView(element);
    }

    scrollInView(element) {
        this.pcTabList?.padScroll();
        element?.scrollIntoView?.({ block: 'nearest' });
    }

    bindMutationObserver() {
        if (isPlatformBrowser(this.platformId)) {
            this.mutationObserver = new MutationObserver((mutations) => {
                mutations.forEach(() => {
                    if (this.active()) {
                        this.pcTabList?.updateInkBar();
                    }
                });
            });
            this.mutationObserver.observe(this.el.nativeElement, { childList: true, characterData: true, subtree: true });
        }
    }

    unbindMutationObserver() {
        this.mutationObserver?.disconnect();
    }

    onDestroy() {
        if (this.mutationObserver) {
            this.unbindMutationObserver();
        }
    }
}
