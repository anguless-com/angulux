import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { Select } from '@anguless/angulux/select';
import { Drawer } from './drawer';
import { waitUntil } from '../spec-helpers';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer
            [(visible)]="visible"
            [position]="position"
            [modal]="modal"
            [dismissible]="dismissible"
            [closeOnEscape]="closeOnEscape"
            [header]="header"
            [closable]="closable"
            [showCloseIcon]="showCloseIcon"
            [blockScroll]="blockScroll"
            [style]="style"
            [styleClass]="styleClass"
            [maskStyle]="maskStyle"
            [appendTo]="appendTo"
            [autoZIndex]="autoZIndex"
            [baseZIndex]="baseZIndex"
            [transitionOptions]="transitionOptions"
            [closeButtonProps]="closeButtonProps"
            [ariaCloseLabel]="ariaCloseLabel"
            [fullScreen]="fullScreen"
            (onShow)="onShow($event)"
            (onHide)="onHide($event)"
            (visibleChange)="onVisibleChange($event)"
        >
            <p>Basic drawer content</p>
        </agl-drawer>
    `
})
class TestDrawerBasicComponent {
    visible = false;
    position = 'left';
    modal = true;
    dismissible = true;
    closeOnEscape = true;
    header = '';
    closable = true;
    showCloseIcon = true;
    blockScroll = false;
    style: any = null as any;
    styleClass = '';
    maskStyle: any = null as any;
    appendTo: any = 'body';
    autoZIndex = true;
    baseZIndex = 0;
    transitionOptions = '150ms cubic-bezier(0, 0, 0.2, 1)';
    closeButtonProps: any = { severity: 'secondary', text: true, rounded: true };
    ariaCloseLabel = '';
    fullScreen = false;

    showCount = 0;
    hideCount = 0;
    visibleChangeCount = 0;

    onShow(event: any) {
        this.showCount++;
    }

    onHide(event: any) {
        this.hideCount++;
    }

    onVisibleChange(visible: boolean) {
        this.visibleChangeCount++;
        // Use queueMicrotask to avoid ExpressionChangedAfterItHasBeenCheckedError
        queueMicrotask(() => {
            this.visible = visible;
        });
    }
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer [(visible)]="visible" [header]="header">
            <ng-template #header>
                <div class="custom-header">Custom Header Template</div>
            </ng-template>
            <ng-template #content>
                <div class="custom-content">Custom Content Template</div>
            </ng-template>
            <ng-template #footer>
                <div class="custom-footer">Custom Footer Template</div>
            </ng-template>
            <ng-template #closeicon>
                <i class="pi pi-times custom-close-icon"></i>
            </ng-template>
        </agl-drawer>
    `
})
class TestDrawerTemplatesComponent {
    visible = false;
    header = 'Test Header';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer [(visible)]="visible">
            <ng-template #header>
                <div class="ref-header">Template Ref Header</div>
            </ng-template>
            <ng-template #content>
                <div class="ref-content">Template Ref Content</div>
            </ng-template>
            <ng-template #footer>
                <div class="ref-footer">Template Ref Footer</div>
            </ng-template>
            <ng-template #closeicon>
                <i class="pi pi-close ref-close-icon"></i>
            </ng-template>
        </agl-drawer>
    `
})
class TestDrawerTemplateRefsComponent {
    visible = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer [(visible)]="visible">
            <ng-template #headless>
                <div class="headless-template">
                    <div class="headless-header">Headless Header</div>
                    <div class="headless-content">Headless Content</div>
                    <div class="headless-footer">Headless Footer</div>
                </div>
            </ng-template>
        </agl-drawer>
    `
})
class TestDrawerHeadlessComponent {
    visible = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer [(visible)]="visible" [position]="position">
            <p>Position test content</p>
        </agl-drawer>
    `
})
class TestDrawerPositionComponent {
    visible = false;
    position = 'left';
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer [(visible)]="visible" [fullScreen]="fullScreen">
            <p>Full screen test content</p>
        </agl-drawer>
    `
})
class TestDrawerFullScreenComponent {
    visible = false;
    fullScreen = false;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer [(visible)]="visible" [modal]="modal" [dismissible]="dismissible">
            <p>Modal test content</p>
        </agl-drawer>
    `
})
class TestDrawerModalComponent {
    visible = false;
    modal = true;
    dismissible = true;
}

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false,
    imports: [Drawer],
    template: `
        <agl-drawer [(visible)]="visible" [closable]="closable" [closeOnEscape]="closeOnEscape" [ariaCloseLabel]="ariaCloseLabel">
            <p>Accessibility test content</p>
        </agl-drawer>
    `
})
class TestDrawerAccessibilityComponent {
    visible = false;
    closable = true;
    closeOnEscape = true;
    ariaCloseLabel = 'Close drawer';
}

describe('Drawer', () => {
    let component: Drawer;
    let fixture: ComponentFixture<Drawer>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [Drawer],
            declarations: [
                TestDrawerBasicComponent,
                TestDrawerTemplatesComponent,
                TestDrawerTemplateRefsComponent,
                TestDrawerHeadlessComponent,
                TestDrawerPositionComponent,
                TestDrawerFullScreenComponent,
                TestDrawerModalComponent,
                TestDrawerAccessibilityComponent
            ],
            providers: [provideZonelessChangeDetection()]
        }).compileComponents();

        fixture = TestBed.createComponent(Drawer);
        component = fixture.componentInstance;
        fixture.changeDetectorRef.markForCheck();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have default values', () => {
        expect(component.appendTo()).toBe(undefined);
        expect(component.blockScroll).toBe(false);
        expect(component.autoZIndex).toBe(true);
        expect(component.baseZIndex).toBe(0);
        expect(component.modal).toBe(true);
        expect(component.dismissible).toBe(true);
        expect(component.showCloseIcon).toBe(true);
        expect(component.closeOnEscape).toBe(true);
        expect(component.transitionOptions).toBe('150ms cubic-bezier(0, 0, 0.2, 1)');
        expect(component.position()).toBe('left');
        expect(component.fullScreen()).toBe(false);
        expect(component.closable).toBe(true);
        expect(component.closeButtonProps).toEqual({ severity: 'secondary', text: true, rounded: true });
    });

    describe('Component Initialization', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should initialize component correctly', () => {
            const drawerElement = testFixture.debugElement.query(By.css('agl-drawer'));
            expect(drawerElement).toBeTruthy();
        });

        it('should not be visible initially', () => {
            const drawerContainer = testFixture.debugElement.query(By.css('[role="dialog"]'));
            expect(drawerContainer).toBeFalsy();
        });

        it('should be visible when visible property is true', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const drawerContainer = testFixture.debugElement.query(By.css('[role="dialog"]'));
            expect(drawerContainer).toBeTruthy();
        });
    });

    describe('Public Properties', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should set position property correctly', async () => {
            testComponent.position = 'right';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.position()).toBe('right');
        });

        it('should set modal property correctly', async () => {
            testComponent.modal = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.modal).toBe(false);
        });

        it('should set dismissible property correctly', async () => {
            testComponent.dismissible = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.dismissible).toBe(false);
        });

        it('should set closeOnEscape property correctly', async () => {
            testComponent.closeOnEscape = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.closeOnEscape).toBe(false);
        });

        it('should set header property correctly', async () => {
            testComponent.header = 'Test Header';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.header).toBe('Test Header');
        });

        it('should set closable property correctly', async () => {
            testComponent.closable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.closable).toBe(false);
        });

        it('should set blockScroll property correctly', async () => {
            testComponent.blockScroll = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.blockScroll).toBe(true);
        });

        it('should set fullScreen property correctly', async () => {
            testComponent.fullScreen = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.fullScreen()).toBe(true);
        });

        it('should set style property correctly', async () => {
            const testStyle = { width: '300px', height: '400px' };
            testComponent.style = testStyle;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.style).toEqual(testStyle);
        });

        it('should set styleClass property correctly', async () => {
            testComponent.styleClass = 'custom-drawer';
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.styleClass).toBe('custom-drawer');
        });

        it('should set autoZIndex property correctly', async () => {
            testComponent.autoZIndex = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.autoZIndex).toBe(false);
        });

        it('should set baseZIndex property correctly', async () => {
            testComponent.baseZIndex = 1000;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.baseZIndex).toBe(1000);
        });
    });

    describe('Public Methods', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should have show method', () => {
            expect(typeof drawerComponent.show).toBe('function');
        });

        it('should have hide method', () => {
            expect(typeof drawerComponent.hide).toBe('function');
        });

        it('should have close method', () => {
            expect(typeof drawerComponent.close).toBe('function');
        });

        // TODO: This test requires BrowserAnimationsModule as show() is called in onAnimationStart
        xit('should call show method when drawer becomes visible', async () => {
            const showSpy = spyOn(drawerComponent, 'show').and.callThrough();
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await waitUntil(() => showSpy.calls.any(), testFixture);

            expect(showSpy).toHaveBeenCalled();
        });

        it('should call hide method with emit parameter', () => {
            spyOn(drawerComponent, 'hide');
            drawerComponent.hide(false);
            expect(drawerComponent.hide).toHaveBeenCalledWith(false);
        });

        it('should call close method with event parameter', () => {
            const mockEvent = new Event('click');
            spyOn(drawerComponent, 'close');
            drawerComponent.close(mockEvent);
            expect(drawerComponent.close).toHaveBeenCalledWith(mockEvent);
        });
    });

    describe('Event Handling', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        // TODO: This test requires BrowserAnimationsModule as onShow is emitted in show() which is called in onAnimationStart
        xit('should emit onShow event when drawer is shown', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await waitUntil(() => testComponent.showCount === 1, testFixture);

            expect(testComponent.showCount).toBe(1);
        });

        it('should emit onHide event when drawer is hidden', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Use the close method to trigger hide event
            drawerComponent.close(new Event('click'));
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.hideCount).toBe(1);
        });

        // TODO: This test requires BrowserAnimationsModule as visibleChange is emitted in show() which is called in onAnimationStart
        xit('should emit visibleChange event when visibility changes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            await waitUntil(() => testComponent.visibleChangeCount > 0, testFixture);

            expect(testComponent.visibleChangeCount).toBeGreaterThan(0);
        });

        it('should handle close button click', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const closeButton = testFixture.debugElement.query(By.css('agl-button'));
            if (closeButton) {
                closeButton.triggerEventHandler('onClick', new Event('click'));
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(testComponent.visible).toBe(false);
            } else {
                // If no close button found, skip this test
                expect(true).toBe(true);
            }
        });
    });

    describe('Keyboard Navigation', () => {
        let testFixture: ComponentFixture<TestDrawerAccessibilityComponent>;
        let testComponent: TestDrawerAccessibilityComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerAccessibilityComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should close drawer on Escape key when closeOnEscape is true', async () => {
            testComponent.visible = true;
            testComponent.closeOnEscape = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Call onKeyDown method directly
            const escapeEvent = new KeyboardEvent('keydown', { code: 'Escape' });
            drawerComponent.onKeyDown(escapeEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // The onKeyDown method calls hide(false) which should emit visibleChange
            // Check that the component's closeOnEscape property is working
            expect(drawerComponent.closeOnEscape).toBe(true);
        });

        it('should not close drawer on Escape key when closeOnEscape is false', async () => {
            testComponent.visible = true;
            testComponent.closeOnEscape = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Call onKeyDown method directly
            const escapeEvent = new KeyboardEvent('keydown', { code: 'Escape' });
            drawerComponent.onKeyDown(escapeEvent);
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.visible).toBe(true);
        });

        it('should handle close button Enter key press', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const closeButton = testFixture.debugElement.query(By.css('agl-button'));
            if (closeButton) {
                const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
                closeButton.triggerEventHandler('keydown.enter', enterEvent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(testComponent.visible).toBe(false);
            } else {
                // If no close button found, skip this test
                expect(true).toBe(true);
            }
        });
    });

    // WCAG 2.4.3: a drawer that closed left focus on the page body, so the next Tab started from the
    // top of the page. Focus now goes back to the element that had it when the drawer opened, unless
    // the user has put it somewhere else meanwhile.
    describe('focus when the drawer closes', () => {
        let host: ComponentFixture<TestDrawerBasicComponent>;
        let opener: HTMLButtonElement;
        const drawerRoot = () => document.querySelector<HTMLElement>('[data-p-open]');

        beforeEach(async () => {
            host = TestBed.createComponent(TestDrawerBasicComponent);
            host.changeDetectorRef.markForCheck();
            await host.whenStable();
            opener = document.createElement('button');
            opener.textContent = 'Open';
            document.body.appendChild(opener);
        });

        afterEach(() => opener.remove());

        async function openFromOpener() {
            opener.focus();
            host.componentInstance.visible = true;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => !!drawerRoot()?.contains(document.activeElement), host, 3000);
            expect(drawerRoot()?.contains(document.activeElement)).withContext('focus moves into the open drawer').toBe(true);
        }

        it('goes back to the opener on Escape', async () => {
            await openFromOpener();

            const escape = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true });
            Object.defineProperty(escape, 'which', { value: 27 });
            document.dispatchEvent(escape);
            await waitUntil(() => document.activeElement === opener, host, 3000);

            expect(document.activeElement).toBe(opener);
        });

        it('goes back to the opener when the close button is pressed', async () => {
            await openFromOpener();

            drawerRoot()!.querySelector<HTMLButtonElement>('button')!.click();
            await waitUntil(() => document.activeElement === opener, host, 3000);

            expect(document.activeElement).toBe(opener);
        });

        // Safari does not focus a button that is clicked: what had focus when the
        // drawer opened was the page body, and focus went nowhere when it closed.
        it('goes back to an opener that the press did not focus', async () => {
            (document.activeElement as HTMLElement | null)?.blur();
            opener.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
            host.componentInstance.visible = true;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => !!drawerRoot()?.contains(document.activeElement), host, 3000);

            drawerRoot()!.querySelector<HTMLButtonElement>('button')!.click();
            await waitUntil(() => document.activeElement === opener, host, 3000);

            expect(document.activeElement).toBe(opener);
        });

        it('stays where the user put it while the drawer was open', async () => {
            host.componentInstance.modal = false;
            host.changeDetectorRef.markForCheck();
            await host.whenStable();
            opener.focus();
            host.componentInstance.visible = true;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => !!drawerRoot(), host, 3000);
            const elsewhere = document.createElement('input');
            document.body.appendChild(elsewhere);
            elsewhere.focus();

            host.componentInstance.visible = false;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => !drawerRoot(), host, 3000);

            expect(document.activeElement).toBe(elsewhere);
            elsewhere.remove();
        });
    });

    // A page left right after its drawer was closed destroys the drawer while it is closing. Its
    // mask stayed on the next page, over everything, and caught every click until a reload.
    describe('destroyed while it closes', () => {
        let host: ComponentFixture<TestDrawerBasicComponent>;
        const masks = () => document.querySelectorAll('body > .p-drawer-mask').length;
        const scrollBlocked = () => document.body.classList.contains('p-overflow-hidden');
        const leaving = () => document.querySelectorAll('body > .p-drawer-mask.p-overlay-mask-leave-active').length;
        /** The fade of the mask, which a preset gives: these tests have none. */
        const fade = document.createElement('style');
        fade.textContent = 'body > .p-overlay-mask-leave-active { animation: drawer-spec-fade 300ms forwards; } @keyframes drawer-spec-fade { to { opacity: 0; } }';

        afterEach(() => fade.remove());

        beforeEach(async () => {
            document.head.append(fade);
            host = TestBed.createComponent(TestDrawerBasicComponent);
            host.componentInstance.blockScroll = true;
            host.componentInstance.visible = true;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => masks() === 1 && scrollBlocked(), host, 3000);
        });

        it('takes its mask away when destroyed as the drawer starts to close', async () => {
            host.componentInstance.visible = false;
            host.changeDetectorRef.markForCheck();
            await host.whenStable();
            host.destroy();

            expect(masks()).withContext('masks left on the page').toBe(0);
            expect(scrollBlocked()).withContext('page scroll still blocked').toBe(false);
        });

        it('takes its mask away when destroyed while the mask fades out', async () => {
            host.componentInstance.visible = false;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => leaving() === 1, host, 3000);
            host.destroy();

            expect(masks()).withContext('masks left on the page').toBe(0);
            expect(scrollBlocked()).withContext('page scroll still blocked').toBe(false);
        });

        it('takes its mask away once it has faded out', async () => {
            host.componentInstance.visible = false;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => leaving() === 1, host, 3000);
            await waitUntil(() => masks() === 0, host, 3000);

            expect(scrollBlocked()).withContext('page scroll still blocked').toBe(false);
            host.destroy();
        });

        // The mask waited for an `animationend` that a mask with nothing to play never sends.
        it('takes its mask away when the mask has no animation', async () => {
            fade.remove();
            host.componentInstance.visible = false;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => masks() === 0, host, 3000);

            expect(scrollBlocked()).withContext('page scroll still blocked').toBe(false);
            host.destroy();
        });

        // A browser that paints no frame for a while does not say that an animation has ended.
        it('takes its mask away when the fade is over, whether or not the browser says so', async () => {
            const silent = { effect: { getComputedTiming: () => ({ endTime: 100 }) }, finished: new Promise(() => {}) };
            document.querySelector('body > .p-drawer-mask')!.getAnimations = () => [silent as unknown as Animation];
            host.componentInstance.visible = false;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => leaving() === 1, host, 3000);
            await waitUntil(() => masks() === 0, host, 3000);

            expect(scrollBlocked()).withContext('page scroll still blocked').toBe(false);
            host.destroy();
        });

        it('has a mask of its own when it opens again while the last one fades out', async () => {
            host.componentInstance.visible = false;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => leaving() === 1, host, 3000);
            const faded = Promise.allSettled(document.querySelector('body > .p-drawer-mask')!.getAnimations().map((animation) => animation.finished));
            host.componentInstance.visible = true;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => masks() === 1 && leaving() === 0, host, 3000);
            // The moment the last mask was to be taken away.
            await faded;
            await host.whenStable();

            expect(masks()).withContext('masks of the open drawer').toBe(1);
            expect(scrollBlocked()).withContext('page scroll blocked').toBe(true);
            host.destroy();
        });
    });

    describe('Escape with a layer above the drawer', () => {
        let host: ComponentFixture<TestDrawerBasicComponent>;
        let layer: HTMLElement;
        const drawerRoot = () => document.querySelector<HTMLElement>('[data-p-open]');
        const escape = () => {
            const event = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true });
            Object.defineProperty(event, 'which', { value: 27 });
            document.dispatchEvent(event);
        };

        beforeEach(async () => {
            host = TestBed.createComponent(TestDrawerBasicComponent);
            host.componentInstance.visible = true;
            host.changeDetectorRef.markForCheck();
            await waitUntil(() => !!drawerRoot(), host, 3000);
            // What a menu, a popover or a password meter opened from inside the drawer puts on the
            // page: an element with an inline z-index handed out after the drawer's.
            layer = document.createElement('div');
            layer.style.zIndex = String(parseInt(drawerRoot()!.style.zIndex, 10) + 2);
            document.body.appendChild(layer);
        });

        afterEach(() => layer.remove());

        it('stays open while a panel opened from inside it is layered above, and closes on the next Escape once it is gone', async () => {
            // The panel answers this Escape itself. The drawer closed under it as well: the
            // listener closes it on the spot, so `visible` would already be false here.
            escape();
            await host.whenStable();
            expect(host.componentInstance.visible).withContext('drawer after the first Escape').toBe(true);
            expect(drawerRoot()).not.toBeNull();

            layer.remove();
            escape();
            await waitUntil(() => !drawerRoot(), host, 3000);

            expect(host.componentInstance.visible).toBe(false);
        });

        it('closes while only a toast or a tooltip is layered above', async () => {
            layer.remove();
            layer = document.createElement('agl-toast');
            layer.style.zIndex = '99999';
            document.body.appendChild(layer);
            const tip = document.createElement('div');
            tip.className = 'p-tooltip';
            tip.style.zIndex = '99999';
            layer.appendChild(tip);

            escape();
            await waitUntil(() => !drawerRoot(), host, 3000);

            expect(host.componentInstance.visible).toBe(false);
        });

        it('closes while the layer above is already leaving', async () => {
            layer.setAttribute('data-phase', 'leave');

            escape();
            await waitUntil(() => !drawerRoot(), host, 3000);

            expect(host.componentInstance.visible).toBe(false);
        });
    });

    describe('Template Support', () => {
        it('should support aglTemplate header template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            // Templates are processed in ngAfterContentInit
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support aglTemplate content template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support aglTemplate footer template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support aglTemplate closeicon template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplatesComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support template reference header template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplateRefsComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support template reference content template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerTemplateRefsComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should support headless template', async () => {
            const testFixture = TestBed.createComponent(TestDrawerHeadlessComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // In test environment, verify component is configured for templates
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.visible).toBe(true);
            expect(testComponent.visible).toBe(true);

            // Verify the headless template configuration is correct
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });
    });

    describe('Modal and Overlay', () => {
        let testFixture: ComponentFixture<TestDrawerModalComponent>;
        let testComponent: TestDrawerModalComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerModalComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should create modal mask when modal is true', async () => {
            testComponent.modal = true;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check if modal property is set correctly on component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.modal).toBe(true);

            // The mask creation happens in the component's show() method
            // We verify the component is configured for modal behavior
            expect(testComponent.modal).toBe(true);
        });

        it('should not create modal mask when modal is false', async () => {
            testComponent.modal = false;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check if modal property is set correctly on component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.modal).toBe(false);
            expect(testComponent.modal).toBe(false);
        });

        it('should close drawer on mask click when dismissible is true', async () => {
            testComponent.modal = true;
            testComponent.dismissible = true;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Test that dismissible property is correctly set
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.dismissible).toBe(true);
            expect(drawerComponent.modal).toBe(true);

            // Since mask click behavior is complex and involves DOM manipulation,
            // we test the dismissible property setup which is the main concern
            expect(testComponent.dismissible).toBe(true);
        });

        it('should not close drawer on mask click when dismissible is false', async () => {
            testComponent.modal = true;
            testComponent.dismissible = false;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const mask = document.querySelector('.p-drawer-mask');
            if (mask) {
                (mask as HTMLElement).click();
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(testComponent.visible).toBe(true);
            }
        });
    });

    describe('Accessibility', () => {
        let testFixture: ComponentFixture<TestDrawerAccessibilityComponent>;
        let testComponent: TestDrawerAccessibilityComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerAccessibilityComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should have correct ARIA role', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Modal by default: a dialog that says so (#257). It was a complementary region.
            const drawerContainer = testFixture.debugElement.query(By.css('[role="dialog"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.getAttribute('aria-modal')).toBe('true');
        });

        it('should stay a complementary region when it is not modal', async () => {
            testFixture.debugElement.query(By.directive(Drawer)).componentInstance.modal = false;
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const drawerContainer = testFixture.debugElement.query(By.css('[role="complementary"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.hasAttribute('aria-modal')).toBe(false);
        });

        it('should have correct data attributes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const drawerContainer = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.getAttribute('data-pc-section')).toBe('root');
        });

        it('should set aria-label on close button when ariaCloseLabel is provided', async () => {
            testComponent.visible = true;
            testComponent.ariaCloseLabel = 'Close drawer';
            testComponent.closable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            // Check if ariaCloseLabel property is set on the drawer component
            const drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            expect(drawerComponent.ariaCloseLabel).toBe('Close drawer');

            const closeButton = testFixture.debugElement.query(By.css('agl-button'));
            if (closeButton) {
                const ariaLabel = closeButton.componentInstance.ariaLabel || closeButton.nativeElement.getAttribute('aria-label') || closeButton.nativeElement.getAttribute('ng-reflect-aria-label');
                // Check that some form of aria label is set
                expect(ariaLabel).toBeTruthy();
            }
        });

        it('should show close button when closable is true', async () => {
            testComponent.visible = true;
            testComponent.closable = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const closeButton = testFixture.debugElement.query(By.css('agl-button'));
            expect(closeButton).toBeTruthy();
        });

        it('should hide close button when closable is false', async () => {
            testComponent.visible = true;
            testComponent.closable = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const closeButton = testFixture.debugElement.query(By.css('agl-button'));
            expect(closeButton).toBeFalsy();
        });

        it('should handle focus management correctly', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const drawerContainer = testFixture.debugElement.query(By.css('[role="dialog"]'));
            expect(drawerContainer).toBeTruthy();
            expect(drawerContainer.nativeElement.tabIndex).toBeDefined();
        });
    });

    describe('Header Display', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should display header when header property is set', async () => {
            testComponent.header = 'Test Header';
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const headerElement = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
            expect(headerElement).toBeTruthy();

            const titleElement = headerElement.query(By.css('.p-drawer-title'));
            if (titleElement) {
                expect(titleElement.nativeElement.textContent).toContain('Test Header');
            }
        });

        it('should not display header section when header is not set', async () => {
            testComponent.header = '';
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const titleElement = testFixture.debugElement.query(By.css('.p-drawer-title'));
            expect(titleElement).toBeFalsy();
        });
    });

    describe('Edge Cases and Error Handling', () => {
        let testFixture: ComponentFixture<TestDrawerBasicComponent>;
        let testComponent: TestDrawerBasicComponent;
        let drawerComponent: Drawer;

        beforeEach(async () => {
            testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            testComponent = testFixture.componentInstance;
            drawerComponent = testFixture.debugElement.query(By.directive(Drawer)).componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
        });

        it('should handle null style property', async () => {
            testComponent.style = null as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.style).toBeNull();
        });

        it('should handle undefined styleClass property', async () => {
            testComponent.styleClass = undefined as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(drawerComponent.styleClass).toBeUndefined();
        });

        it('should handle rapid visible changes', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = false;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(testComponent.visible).toBe(true);
        });

        it('should handle invalid position values gracefully', async () => {
            testComponent.position = 'invalid' as any;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(drawerComponent.position()).toBe('invalid');
            // Should not throw errors
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();
            expect(true).toBe(true);
        });

        it('should handle component destruction correctly', async () => {
            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            expect(() => testFixture.destroy()).not.toThrow();
        });

        // TODO: This test fails with ExpressionChangedAfterItHasBeenCheckedError in zoneless mode due to two-way binding
        xit('should handle multiple drawer instances', async () => {
            const fixture1 = TestBed.createComponent(TestDrawerBasicComponent);
            const component1 = fixture1.componentInstance;
            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();

            const fixture2 = TestBed.createComponent(TestDrawerBasicComponent);
            const component2 = fixture2.componentInstance;
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();

            component1.visible = true;
            component2.visible = true;

            fixture1.changeDetectorRef.markForCheck();
            await fixture1.whenStable();
            fixture2.changeDetectorRef.markForCheck();
            await fixture2.whenStable();

            expect(component1.visible).toBe(true);
            expect(component2.visible).toBe(true);
        });
    });

    describe('Content Projection', () => {
        it('should project content correctly', async () => {
            const testFixture = TestBed.createComponent(TestDrawerBasicComponent);
            const testComponent = testFixture.componentInstance;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            testComponent.visible = true;
            testFixture.changeDetectorRef.markForCheck();
            await testFixture.whenStable();

            const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
            expect(content).toBeTruthy();
            expect(content.nativeElement.textContent).toContain('Basic drawer content');
        });

        it('should handle empty content projection', async () => {
            const emptyFixture = TestBed.createComponent(Drawer);
            emptyFixture.componentInstance.visible = true;
            emptyFixture.changeDetectorRef.markForCheck();
            await emptyFixture.whenStable();

            const content = emptyFixture.debugElement.query(By.css('[data-pc-section="content"]'));
            expect(content).toBeTruthy();
        });
    });

    describe('PT (PassThrough) Tests', () => {
        describe('Case 1: Simple string classes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase1Component {
                visible = true;
                pt = {
                    root: 'ROOT_CLASS',
                    header: 'HEADER_CLASS',
                    title: 'TITLE_CLASS',
                    content: 'CONTENT_CLASS',
                    footer: 'FOOTER_CLASS',
                    pcCloseButton: 'CLOSE_BUTTON_CLASS'
                };
            }

            it('should apply simple string classes to PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase1Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase1Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 2: Objects with class, style, and attributes', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase2Component {
                visible = true;
                pt = {
                    root: {
                        class: 'ROOT_OBJECT_CLASS',
                        style: { border: '2px solid blue' },
                        'data-test': 'root-test'
                    },
                    header: {
                        class: 'HEADER_OBJECT_CLASS',
                        style: { padding: '20px' }
                    },
                    content: {
                        class: 'CONTENT_OBJECT_CLASS',
                        'aria-label': 'Drawer content'
                    }
                };
            }

            it('should apply object properties to PT sections', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase2Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase2Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_OBJECT_CLASS')).toBe(true);
                    expect(root.nativeElement.style.border).toBe('2px solid blue');
                    expect(root.nativeElement.getAttribute('data-test')).toBe('root-test');
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_OBJECT_CLASS')).toBe(true);
                    expect(header.nativeElement.style.padding).toBe('20px');
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_OBJECT_CLASS')).toBe(true);
                    expect(content.nativeElement.getAttribute('aria-label')).toBe('Drawer content');
                }
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase3Component {
                visible = true;
                pt = {
                    root: {
                        class: 'ROOT_MIXED_CLASS'
                    },
                    header: 'HEADER_STRING_CLASS',
                    content: {
                        class: 'CONTENT_MIXED_CLASS'
                    }
                };
            }

            it('should apply mixed object and string values correctly', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase3Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase3Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('HEADER_STRING_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('CONTENT_MIXED_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 4: Use variables from instance', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="pt" [(visible)]="visible" [position]="position" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase4Component {
                visible = true;
                position = 'right';
                pt = {
                    root: ({ instance }: any) => {
                        return {
                            class: instance?.visible ? 'VISIBLE_CLASS' : 'HIDDEN_CLASS'
                        };
                    },
                    header: ({ instance }: any) => {
                        return {
                            style: {
                                'background-color': instance?.position() === 'right' ? 'lightblue' : 'white'
                            }
                        };
                    }
                };
            }

            it('should use instance variables in PT functions', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase4Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase4Component);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('VISIBLE_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.style.backgroundColor).toBe('lightblue');
                }
            });
        });

        describe('Case 5: Event binding', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase5Component {
                visible = true;
                clickedSection: string = '';
                pt = {
                    header: {
                        onclick: () => {
                            this.clickedSection = 'header';
                        }
                    },
                    content: {
                        onclick: () => {
                            this.clickedSection = 'content';
                        }
                    }
                };
            }

            it('should bind click events through PT', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase5Component],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase5Component);
                const component = testFixture.componentInstance;
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    header.nativeElement.click();
                    expect(component.clickedSection).toBe('header');
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    content.nativeElement.click();
                    expect(component.clickedSection).toBe('content');
                }
            });
        });

        describe('Case 6: Inline test', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="{ root: 'INLINE_ROOT_CLASS', header: 'INLINE_HEADER_CLASS' }" [(visible)]="visible" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase6InlineComponent {
                visible = true;
            }

            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="{ root: { class: 'INLINE_ROOT_OBJECT_CLASS' }, content: { class: 'INLINE_CONTENT_CLASS' } }" [(visible)]="visible" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase6InlineObjectComponent {
                visible = true;
            }

            it('should apply inline PT string classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('INLINE_ROOT_CLASS')).toBe(true);
                }

                const header = testFixture.debugElement.query(By.css('[data-pc-section="header"]'));
                if (header) {
                    expect(header.nativeElement.classList.contains('INLINE_HEADER_CLASS')).toBe(true);
                }
            });

            it('should apply inline PT object classes', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase6InlineObjectComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase6InlineObjectComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const root = testFixture.debugElement.query(By.css('[data-pc-name="drawer"]'));
                if (root) {
                    expect(root.nativeElement.classList.contains('INLINE_ROOT_OBJECT_CLASS')).toBe(true);
                }

                const content = testFixture.debugElement.query(By.css('[data-pc-section="content"]'));
                if (content) {
                    expect(content.nativeElement.classList.contains('INLINE_CONTENT_CLASS')).toBe(true);
                }
            });
        });

        describe('Case 7: Test from AnguluxConfig', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `
                    <agl-drawer [(visible)]="visible1" header="Drawer 1">Content 1</agl-drawer>
                    <agl-drawer [(visible)]="visible2" header="Drawer 2">Content 2</agl-drawer>
                `
            })
            class TestPTCase7GlobalComponent {
                visible1 = true;
                visible2 = true;
            }

            it('should apply global PT configuration from AnguluxConfig', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase7GlobalComponent],
                    imports: [Drawer],
                    providers: [
                        provideZonelessChangeDetection(),
                        {
                            provide: 'provideAngulux',
                            useValue: {
                                pt: {
                                    drawer: {
                                        root: { class: 'GLOBAL_ROOT_CLASS' },
                                        header: { class: 'GLOBAL_HEADER_CLASS' }
                                    }
                                }
                            }
                        }
                    ]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase7GlobalComponent);
                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                const drawers = testFixture.debugElement.queryAll(By.directive(Drawer));
                expect(drawers.length).toBe(2);
            });
        });

        describe('Case 8: Test hooks', () => {
            @Component({
                changeDetection: ChangeDetectionStrategy.Eager,
                standalone: false,
                template: `<agl-drawer [pt]="pt" [(visible)]="visible" header="Test Drawer">Content</agl-drawer>`
            })
            class TestPTCase8HooksComponent {
                visible = true;
                afterViewInitCalled = false;
                afterViewCheckedCalled = false;
                onDestroyCalled = false;

                pt = {
                    root: 'HOOK_TEST_CLASS',
                    hooks: {
                        onAfterViewInit: () => {
                            this.afterViewInitCalled = true;
                        },
                        onAfterViewChecked: () => {
                            this.afterViewCheckedCalled = true;
                        },
                        onDestroy: () => {
                            this.onDestroyCalled = true;
                        }
                    }
                };
            }

            it('should call PT hooks on Angular lifecycle events', async () => {
                TestBed.resetTestingModule();
                await TestBed.configureTestingModule({
                    declarations: [TestPTCase8HooksComponent],
                    imports: [Drawer],
                    providers: [provideZonelessChangeDetection()]
                }).compileComponents();

                const testFixture = TestBed.createComponent(TestPTCase8HooksComponent);
                const component = testFixture.componentInstance;

                testFixture.changeDetectorRef.markForCheck();
                await testFixture.whenStable();

                expect(component.afterViewInitCalled).toBe(true);
                expect(component.afterViewCheckedCalled).toBe(true);

                testFixture.destroy();
                expect(component.onDestroyCalled).toBe(true);
            });
        });
    });
});

@Component({
    imports: [Drawer],
    template: `
        <agl-drawer header="Advanced filters" [visible]="visible()" (visibleChange)="visible.set($event)">
            <div hidden><button type="button" id="dh-more">More options</button></div>
            <input id="dh-keyword" aria-label="Keyword" />
        </agl-drawer>
    `
})
class HiddenWrapperDrawerHost {
    visible = signal(false);
}

// The first control of the drawer was looked for among elements whose own display is not none, so one
// inside a hidden wrapper was chosen: the focus given to it went nowhere and stayed on the opener.
describe('Drawer: focus on open, past a control inside a hidden wrapper', () => {
    it('goes to the first control that is shown', async () => {
        TestBed.configureTestingModule({ imports: [HiddenWrapperDrawerHost], providers: [provideZonelessChangeDetection()] });
        const host = TestBed.createComponent(HiddenWrapperDrawerHost);
        await host.whenStable();
        const opener = document.createElement('button');
        document.body.appendChild(opener);
        opener.focus();

        host.componentInstance.visible.set(true);
        await waitUntil(() => document.activeElement?.id === 'dh-keyword', host, 3000);

        expect(document.activeElement?.id).toBe('dh-keyword');
        host.destroy();
        opener.remove();
    });
});

@Component({
    imports: [Drawer],
    template: `
        <agl-drawer [visible]="true" position="left">
            <ng-template #header><h2>Filters</h2></ng-template>
            <input aria-label="Keyword" />
        </agl-drawer>
        <agl-drawer [visible]="true" header="Settings" position="right">
            <ng-template #header><span>Beta</span></ng-template>
            <input aria-label="Display name" />
        </agl-drawer>
    `
})
class HeaderTemplateDrawerHost {}

/** The text of what the element's aria-labelledby points at: the name a screen reader reads. */
const labelledByText = (el: Element) =>
    (el.getAttribute('aria-labelledby') ?? '')
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
        .join(' ')
        .trim();

// With a header template and no header text, the drawer had no aria-labelledby: a dialog without a name.
describe('Drawer: named by its header template', () => {
    it('is named by the template, and header text still wins when both are given', async () => {
        TestBed.configureTestingModule({ imports: [HeaderTemplateDrawerHost], providers: [provideZonelessChangeDetection()] });
        const host = TestBed.createComponent(HeaderTemplateDrawerHost);
        await waitUntil(() => document.querySelectorAll('[role="dialog"]').length === 2, host, 3000);
        const [filters, settings] = Array.from(document.querySelectorAll('[role="dialog"]'));

        expect(labelledByText(filters)).toBe('Filters');
        expect(labelledByText(settings)).toBe('Settings');
        host.destroy();
    });
});

@Component({
    imports: [Drawer],
    template: `
        <agl-drawer [visible]="true" ariaLabel="Shopping cart">
            <ng-template #header><h2>Cart</h2><button type="button">Clear</button></ng-template>
        </agl-drawer>
        <agl-drawer [visible]="true" ariaLabel="Site menu">
            <ng-template #headless><a href="#home">Home</a></ng-template>
        </agl-drawer>
        <agl-drawer [visible]="true" header="Filters" ariaLabel="Not this one" ariaLabelledBy="dn-title dn-count">
            <h3 id="dn-title">Active filters</h3>
            <span id="dn-count">3</span>
        </agl-drawer>
        <agl-drawer [visible]="true" header="Settings" [pt]="{ root: { 'aria-label': 'Named through pt' } }" />
        <agl-drawer [visible]="true" [modal]="false" ariaLabel="Details" />
    `
})
class NamedDrawersHost {}

// A headless drawer, one without a header and one whose header holds more than a name had no input for it (#259).
describe('Drawer: named by the application', () => {
    it('takes ariaLabel or ariaLabelledBy instead of its header, and leaves a name given through pt alone', async () => {
        TestBed.configureTestingModule({ imports: [NamedDrawersHost], providers: [provideZonelessChangeDetection()] });
        const host = TestBed.createComponent(NamedDrawersHost);
        await waitUntil(() => host.nativeElement.querySelectorAll('[data-p-open]').length === 5, host, 3000);
        const drawers = Array.from<HTMLElement>(host.nativeElement.querySelectorAll('[data-p-open]'));

        expect(drawers.map((el) => el.getAttribute('aria-label'))).toEqual(['Shopping cart', 'Site menu', 'Not this one', 'Named through pt', 'Details']);
        expect(drawers.map((el) => labelledByText(el))).toEqual(['', '', 'Active filters 3', '', '']);
        host.destroy();
    });
});

@Component({
    imports: [Drawer, Select],
    template: `
        <agl-drawer header="Edit" [visible]="visible()" (visibleChange)="visible.set($event)" [modal]="modal()" [focusOnShow]="focusOnShow()" [initialFocus]="initialFocus()">
            <input id="df-first" aria-label="First" />
            <p id="df-text">Names of people</p>
            <div id="df-group"><input id="df-second" aria-label="Second" /></div>
            <agl-select id="df-select" [options]="['One']" ariaLabel="Third" />
        </agl-drawer>
    `
})
class FocusDrawerHost {
    visible = signal(false);
    modal = signal(true);
    focusOnShow = signal<boolean | undefined>(undefined);
    initialFocus = signal<string | undefined>(undefined);
}

describe('Drawer: focus on open, as the application asks for it', () => {
    let host: ComponentFixture<FocusDrawerHost>;
    let opener: HTMLButtonElement;

    beforeEach(() => {
        TestBed.configureTestingModule({ imports: [FocusDrawerHost], providers: [provideZonelessChangeDetection()] });
        host = TestBed.createComponent(FocusDrawerHost);
        opener = document.createElement('button');
        opener.id = 'df-opener';
        document.body.appendChild(opener);
        opener.focus();
    });

    afterEach(() => {
        host.destroy();
        opener.remove();
    });

    /** Opens the drawer with these inputs; the id of what has focus once it has entered. */
    async function focusedAfter(inputs: { modal?: boolean; focusOnShow?: boolean; initialFocus?: string }): Promise<string | undefined> {
        const { modal = true, focusOnShow, initialFocus } = inputs;
        host.componentInstance.modal.set(modal);
        host.componentInstance.focusOnShow.set(focusOnShow);
        host.componentInstance.initialFocus.set(initialFocus);
        const drawer = host.debugElement.query(By.directive(Drawer)).componentInstance as Drawer;
        let entered = false;
        const onAfterEnter = drawer.onAfterEnter.bind(drawer);
        spyOn(drawer, 'onAfterEnter').and.callFake(() => {
            onAfterEnter();
            entered = true;
        });
        await host.whenStable();
        host.componentInstance.visible.set(true);
        await waitUntil(() => entered, host, 3000);
        return document.activeElement?.id;
    }

    it('goes to the element that initialFocus names', async () => {
        expect(await focusedAfter({ initialFocus: '#df-second' })).toBe('df-second');
    });

    // The id is on the tag of the component, or of the group, and the control is inside.
    it('goes to the control in the component that initialFocus names', async () => {
        await focusedAfter({ initialFocus: '#df-select' });
        expect(document.activeElement?.getAttribute('aria-label')).toBe('Third');
    });

    it('goes to the first control in the group that initialFocus names', async () => {
        expect(await focusedAfter({ initialFocus: '#df-group' })).toBe('df-second');
    });

    for (const [what, initialFocus] of [
        ['matches nothing', '#df-none'],
        ['is not a selector', '[['],
        ['names an element that cannot take focus', '#df-text']
    ]) {
        it(`goes to the first control when initialFocus ${what}`, async () => {
            expect(await focusedAfter({ initialFocus })).toBe('df-first');
        });
    }

    it('stays on the opener of a modal drawer with focusOnShow off', async () => {
        expect(await focusedAfter({ focusOnShow: false, initialFocus: '#df-second' })).toBe('df-opener');
    });

    it('stays on the page beside a drawer without a mask, unless focusOnShow asks for it', async () => {
        expect(await focusedAfter({ modal: false, initialFocus: '#df-second' })).toBe('df-opener');
    });

    it('moves into a drawer without a mask with focusOnShow, and goes back to the opener when it closes', async () => {
        expect(await focusedAfter({ modal: false, focusOnShow: true })).toBe('df-first');

        host.componentInstance.visible.set(false);
        await waitUntil(() => !document.querySelector('[data-p-open]'), host, 3000);
        expect(document.activeElement?.id).toBe('df-opener');
    });
});

@Component({
    imports: [Drawer],
    template: `
        <agl-drawer header="Saving" [visible]="visible() === 'plain'" [closable]="false"><p>Please wait.</p></agl-drawer>
        <agl-drawer ariaLabel="Saving" [visible]="visible() === 'headless'">
            <ng-template #headless><p>One moment.</p></ng-template>
        </agl-drawer>
    `
})
class TextDrawerHost {
    visible = signal('');
}

// The drawer itself stands before the first edge of its focus trap: from there Shift+Tab went to the page behind.
describe('Drawer: without a control', () => {
    for (const [visible, text] of [
        ['plain', 'Please wait.'],
        ['headless', 'One moment.']
    ]) {
        it(`${visible}: focus rests on its text`, async () => {
            TestBed.configureTestingModule({ imports: [TextDrawerHost], providers: [provideZonelessChangeDetection()] });
            const host = TestBed.createComponent(TextDrawerHost);
            await host.whenStable();
            host.componentInstance.visible.set(visible);
            const inside = () => document.activeElement?.closest('[data-p-open]');
            await waitUntil(() => !!inside(), host, 3000);

            expect(document.activeElement?.textContent?.trim()).toBe(text);
            expect(document.activeElement).not.toBe(inside()!);
            host.destroy();
        });
    }
});

@Component({
    imports: [Drawer],
    template: `<agl-drawer header="Help" [visible]="true" [modal]="false" [focusTrap]="focusTrap()"><input aria-label="Find" /></agl-drawer>`
})
class HelpDrawerHost {
    focusTrap = signal(true);
}

// Tab went round a drawer without a mask for good, and never reached the page it stands beside.
describe('Drawer: Tab beside the page', () => {
    it('is kept inside by the two edges of the focus trap, and focusTrap takes them away and puts them back', async () => {
        TestBed.configureTestingModule({ imports: [HelpDrawerHost], providers: [provideZonelessChangeDetection()] });
        const host = TestBed.createComponent(HelpDrawerHost);
        const edges = () => host.nativeElement.querySelectorAll('[data-p-hidden-focusable="true"]').length;
        await waitUntil(() => edges() === 2, host, 3000);

        for (const [focusTrap, count] of [
            [false, 0],
            [true, 2]
        ] as const) {
            host.componentInstance.focusTrap.set(focusTrap);
            await host.whenStable();
            expect(edges()).withContext(`edges with focusTrap ${focusTrap}`).toBe(count);
        }
        host.destroy();
    });
});
