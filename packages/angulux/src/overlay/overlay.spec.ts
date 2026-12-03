import { ChangeDetectionStrategy, Component, DebugElement, input, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { Overlay } from './overlay';

describe('Overlay', () => {
    describe('PassThrough API', () => {
        @Component({
            changeDetection: ChangeDetectionStrategy.Eager,
            standalone: true,
            imports: [Overlay],
            template: `<agl-overlay [visible]="visible()" [mode]="mode()" [pt]="pt()">
                <div class="test-content">Test Content</div>
            </agl-overlay>`
        })
        class TestPTOverlayComponent {
            visible = input<boolean>(false);
            mode = input<'overlay' | 'modal'>('overlay');
            pt = input<any>();
        }

        let fixture: ComponentFixture<TestPTOverlayComponent>;
        let overlayElement: DebugElement;

        beforeEach(async () => {
            await TestBed.configureTestingModule({
                imports: [TestPTOverlayComponent, BrowserAnimationsModule],
                providers: [provideZonelessChangeDetection()]
            }).compileComponents();

            fixture = TestBed.createComponent(TestPTOverlayComponent);
            fixture.componentRef.setInput('visible', true);
            fixture.detectChanges();
            overlayElement = fixture.debugElement.query(By.css('agl-overlay'));
        });

        describe('Case 1: Simple string classes', () => {
            it('should apply string class to host section', async () => {
                fixture.componentRef.setInput('pt', { host: 'HOST_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(overlayElement.nativeElement.classList.contains('HOST_CLASS')).toBe(true);
            });

            it('should apply string class to root section', async () => {
                fixture.componentRef.setInput('pt', { root: 'ROOT_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('ROOT_CLASS')).toBe(true);
            });

            it('should apply string class to content section', async () => {
                fixture.componentRef.setInput('pt', { content: 'CONTENT_CLASS' });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('CONTENT_CLASS')).toBe(true);
            });
        });

        describe('Case 2: Objects (class, style, data, aria)', () => {
            it('should apply object with class to host section', async () => {
                fixture.componentRef.setInput('pt', { host: { class: 'HOST_OBJ_CLASS' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(overlayElement.nativeElement.classList.contains('HOST_OBJ_CLASS')).toBe(true);
            });

            it('should apply object with class to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { class: 'ROOT_OBJ_CLASS' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('ROOT_OBJ_CLASS')).toBe(true);
            });

            it('should apply object with style to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { style: { color: 'red', fontSize: '20px' } } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.style.color).toBe('red');
                expect(rootElement?.style.fontSize).toBe('20px');
            });

            it('should apply object with data attributes to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { 'data-test-id': 'root-test' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.getAttribute('data-test-id')).toBe('root-test');
            });

            it('should apply object with aria attributes to root section', async () => {
                fixture.componentRef.setInput('pt', { root: { 'aria-label': 'Overlay Test' } });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.getAttribute('aria-label')).toBe('Overlay Test');
            });

            it('should apply object with multiple properties to content section', async () => {
                fixture.componentRef.setInput('pt', {
                    content: {
                        class: 'CONTENT_OBJ_CLASS',
                        style: { backgroundColor: 'blue' },
                        'data-section': 'content'
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('CONTENT_OBJ_CLASS')).toBe(true);
                expect(contentElement?.style.backgroundColor).toBe('blue');
                expect(contentElement?.getAttribute('data-section')).toBe('content');
            });
        });

        describe('Case 3: Mixed object and string values', () => {
            it('should apply mixed values to root section', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'ROOT_MIXED_CLASS',
                        style: { margin: '5px' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('ROOT_MIXED_CLASS')).toBe(true);
                expect(rootElement?.style.margin).toBe('5px');
            });

            it('should apply mixed values to content section', async () => {
                fixture.componentRef.setInput('pt', {
                    content: {
                        class: 'CONTENT_MIXED_CLASS',
                        style: { padding: '10px' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('CONTENT_MIXED_CLASS')).toBe(true);
                expect(contentElement?.style.padding).toBe('10px');
            });
        });

        describe('Case 4: Use variables from instance', () => {
            it('should access visible property from instance in pt', async () => {
                fixture.componentRef.setInput('visible', true);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => ({
                        class: instance?.visible ? 'VISIBLE_CLASS' : 'HIDDEN_CLASS'
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('VISIBLE_CLASS')).toBe(true);
            });

            it('should access modal property from instance in pt', async () => {
                fixture.componentRef.setInput('mode', 'modal');
                fixture.componentRef.setInput('visible', true);
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                fixture.componentRef.setInput('pt', {
                    content: ({ instance }: any) => ({
                        class: instance?.modal ? 'MODAL_CLASS' : 'OVERLAY_CLASS'
                    })
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('MODAL_CLASS')).toBe(true);
            });
        });

        describe('Case 5: Event binding', () => {
            it('should bind onclick event to root section', async () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    root: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                rootElement?.click();
                expect(clicked).toBe(true);
            });

            it('should bind onclick event to content section', async () => {
                let clicked = false;
                fixture.componentRef.setInput('pt', {
                    content: {
                        onclick: () => {
                            clicked = true;
                        }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                contentElement?.click();
                expect(clicked).toBe(true);
            });
        });

        describe('Case 6: Test emitters', () => {
            it('should access onShow emitter through instance in pt', async () => {
                let emitterAccessed = false;
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        if (instance.onShow) {
                            emitterAccessed = true;
                        }
                        return {};
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(emitterAccessed).toBe(true);
            });

            it('should access onHide emitter through instance in pt', async () => {
                let emitterAccessed = false;
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        if (instance.onHide) {
                            emitterAccessed = true;
                        }
                        return {};
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(emitterAccessed).toBe(true);
            });

            it('should access visibleChange emitter through instance in pt', async () => {
                let emitterAccessed = false;
                fixture.componentRef.setInput('pt', {
                    root: ({ instance }: any) => {
                        if (instance.visibleChange) {
                            emitterAccessed = true;
                        }
                        return {};
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                expect(emitterAccessed).toBe(true);
            });
        });

        describe('Case 7: Inline test', () => {
            it('should apply inline styles and classes for root section', async () => {
                fixture.componentRef.setInput('pt', {
                    root: {
                        class: 'inline-test-root',
                        style: { display: 'block', padding: '15px' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const rootElement = overlayElement.nativeElement.querySelector('[data-pc-section="root"]');
                expect(rootElement?.classList.contains('inline-test-root')).toBe(true);
                expect(rootElement?.style.display).toBe('block');
                expect(rootElement?.style.padding).toBe('15px');
            });

            it('should apply inline styles and classes for content section', async () => {
                fixture.componentRef.setInput('pt', {
                    content: {
                        class: 'inline-test-content',
                        style: { width: '100%' }
                    }
                });
                fixture.changeDetectorRef.markForCheck();
                await fixture.whenStable();

                const contentElement = overlayElement.nativeElement.querySelector('[data-pc-section="content"]');
                expect(contentElement?.classList.contains('inline-test-content')).toBe(true);
                expect(contentElement?.style.width).toBe('100%');
            });
        });

        describe('Case 8: Test hooks', () => {
            it('should call onAfterViewInit hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                expect(hookCalled).toBe(true);
                hookFixture.destroy();
            });

            it('should call onAfterContentInit hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterContentInit: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                expect(hookCalled).toBe(true);
                hookFixture.destroy();
            });

            it('should call onAfterViewChecked hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onAfterViewChecked: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                expect(hookCalled).toBe(true);
                hookFixture.destroy();
            });

            it('should call onDestroy hook in pt', async () => {
                let hookCalled = false;
                const hookFixture = TestBed.createComponent(TestPTOverlayComponent);
                hookFixture.componentRef.setInput('visible', true);
                hookFixture.componentRef.setInput('pt', {
                    hooks: {
                        onDestroy: () => {
                            hookCalled = true;
                        }
                    }
                });
                hookFixture.changeDetectorRef.markForCheck();
                await hookFixture.whenStable();

                hookFixture.destroy();
                expect(hookCalled).toBe(true);
            });
        });
    });

    describe('in a box that scrolls', () => {
        @Component({
            imports: [Overlay],
            template: `
                <div id="ov-box" style="height: 80px; overflow: auto">
                    <input id="ov-field" aria-label="Fruit" />
                    <agl-overlay target="@prev" [visible]="false"></agl-overlay>
                    <div style="height: 400px"></div>
                </div>
                <button id="ov-elsewhere" type="button">Elsewhere</button>
            `
        })
        class ScrollBoxOverlayHost {}

        let fixture: ComponentFixture<ScrollBoxOverlayHost>;
        let overlay: Overlay;
        let box: HTMLElement;
        let field: HTMLInputElement;
        let panel: HTMLElement;
        let hide: jasmine.Spy;
        const key = (target: Element) => target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown', bubbles: true }));
        const scroll = () => box.dispatchEvent(new Event('scroll'));
        const nextFrames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        beforeEach(async () => {
            await TestBed.configureTestingModule({ imports: [ScrollBoxOverlayHost], providers: [provideZonelessChangeDetection()] }).compileComponents();
            fixture = TestBed.createComponent(ScrollBoxOverlayHost);
            await fixture.whenStable();
            overlay = fixture.debugElement.query(By.directive(Overlay)).componentInstance;
            box = fixture.nativeElement.querySelector('#ov-box');
            field = fixture.nativeElement.querySelector('#ov-field');
            // The panel where an open overlay keeps it with appendTo 'self': inside its host, so
            // inside the box. Motion does not run in the test bed, so it is put there by hand.
            panel = document.createElement('div');
            panel.innerHTML = '<input aria-label="Filter" />';
            overlay.el.nativeElement.appendChild(panel);
            spyOnProperty(overlay, 'overlayEl', 'get').and.returnValue(panel);
            hide = spyOn(overlay, 'hide');
            overlay.bindListeners();
        });

        afterEach(() => {
            overlay.unbindListeners();
            panel.remove();
        });

        it('stays open when a key in the field scrolls the box that holds the panel', () => {
            // ArrowDown brings the next option into view, and the browser scrolls the box as well.
            // A Select or a MultiSelect low in a dialog closed on the first option out of view.
            key(field);
            scroll();

            expect(hide).not.toHaveBeenCalled();
        });

        it('stays open when a key in the panel scrolls the box that holds it', () => {
            key(panel.querySelector('input')!);
            scroll();

            expect(hide).not.toHaveBeenCalled();
        });

        it('closes when the box scrolls with no key pressed, as a wheel scrolls it', () => {
            scroll();

            expect(hide).toHaveBeenCalled();
        });

        it('closes when the box scrolls a frame after the key', async () => {
            key(field);
            await nextFrames();
            scroll();

            expect(hide).toHaveBeenCalled();
        });

        it('closes when the box scrolls after a key pressed elsewhere on the page', () => {
            key(fixture.nativeElement.querySelector('#ov-elsewhere'));
            scroll();

            expect(hide).toHaveBeenCalled();
        });

        it('closes when the box scrolls under a panel that is not inside it, even right after a key', () => {
            // appendTo 'body': the box scrolls the field away from a panel that stays where it was.
            document.body.appendChild(panel);
            key(field);
            scroll();

            expect(hide).toHaveBeenCalled();
        });
    });
});
