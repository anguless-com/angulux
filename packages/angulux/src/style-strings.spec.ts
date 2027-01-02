import { Component, ErrorHandler, provideZonelessChangeDetection, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ConfirmationService } from '@anguless/angulux/api';
import { AutoComplete } from '@anguless/angulux/autocomplete';
import { AvatarGroup } from '@anguless/angulux/avatargroup';
import { BadgeDirective } from '@anguless/angulux/badge';
import { Breadcrumb } from '@anguless/angulux/breadcrumb';
import { Button } from '@anguless/angulux/button';
import { Card } from '@anguless/angulux/card';
import { Carousel } from '@anguless/angulux/carousel';
import { CascadeSelect } from '@anguless/angulux/cascadeselect';
import { Checkbox } from '@anguless/angulux/checkbox';
import { ConfirmDialog } from '@anguless/angulux/confirmdialog';
import { ConfirmPopup } from '@anguless/angulux/confirmpopup';
import { ContextMenu } from '@anguless/angulux/contextmenu';
import { DatePicker } from '@anguless/angulux/datepicker';
import { Dialog } from '@anguless/angulux/dialog';
import { Dock } from '@anguless/angulux/dock';
import { Drawer } from '@anguless/angulux/drawer';
import { Editor } from '@anguless/angulux/editor';
import { Fieldset } from '@anguless/angulux/fieldset';
import { FileUpload } from '@anguless/angulux/fileupload';
import { Galleria } from '@anguless/angulux/galleria';
import { Image } from '@anguless/angulux/image';
import { InputGroupAddon } from '@anguless/angulux/inputgroupaddon';
import { InputMask } from '@anguless/angulux/inputmask';
import { InputNumber } from '@anguless/angulux/inputnumber';
import { Listbox } from '@anguless/angulux/listbox';
import { MegaMenu } from '@anguless/angulux/megamenu';
import { Menu } from '@anguless/angulux/menu';
import { Menubar } from '@anguless/angulux/menubar';
import { Message } from '@anguless/angulux/message';
import { MultiSelect } from '@anguless/angulux/multiselect';
import { OrderList } from '@anguless/angulux/orderlist';
import { OverlayBadge } from '@anguless/angulux/overlaybadge';
import { PanelMenu } from '@anguless/angulux/panelmenu';
import { Password } from '@anguless/angulux/password';
import { PickList } from '@anguless/angulux/picklist';
import { Popover } from '@anguless/angulux/popover';
import { Rating } from '@anguless/angulux/rating';
import { Scroller } from '@anguless/angulux/scroller';
import { ScrollTop } from '@anguless/angulux/scrolltop';
import { Select } from '@anguless/angulux/select';
import { SpeedDial } from '@anguless/angulux/speeddial';
import { SplitButton } from '@anguless/angulux/splitbutton';
import { Splitter } from '@anguless/angulux/splitter';
import { Steps } from '@anguless/angulux/steps';
import { TableModule } from '@anguless/angulux/table';
import { TieredMenu } from '@anguless/angulux/tieredmenu';
import { TreeSelect } from '@anguless/angulux/treeselect';
import { TreeTableModule } from '@anguless/angulux/treetable';
import { waitUntil } from './spec-helpers';

type Opens = { show(event?: object): void };

const at = (c: Opens) => c.show({ currentTarget: document.querySelector('.at'), target: document.querySelector('.at'), stopPropagation() {}, preventDefault() {}, pageX: 1, pageY: 1 });
const show = (c: Opens) => c.show();
const ask = () => TestBed.inject(ConfirmationService).confirm({ target: document.querySelector('.at') as EventTarget, message: 'Sure?' });

/** The input, its component, the markup with the input at the `*`, and what brings its element into the page. */
const INPUTS: [name: string, type: Type<unknown>, markup: string, open?: (c: Opens) => void][] = [
    ['panelStyle', AutoComplete, '<agl-autocomplete #c * [suggestions]="items" />', show],
    ['inputStyle', AutoComplete, '<agl-autocomplete #c * />'],
    ['style', AvatarGroup, '<agl-avatar-group *>a</agl-avatar-group>'],
    ['badgeStyle', BadgeDirective, '<i aglBadge value="1" *></i>'],
    ['style', Breadcrumb, '<agl-breadcrumb * [model]="menu" />'],
    ['style', Button, '<agl-button label="a" * />'],
    ['style', Card, '<agl-card *>a</agl-card>'],
    ['indicatorsContentStyle', Carousel, '<agl-carousel [value]="items" *><ng-template #item let-i>{{ i }}</ng-template></agl-carousel>'],
    ['indicatorStyle', Carousel, '<agl-carousel [value]="items" *><ng-template #item let-i>{{ i }}</ng-template></agl-carousel>'],
    ['panelStyle', CascadeSelect, '<agl-cascadeselect #c [options]="items" * />', show],
    ['inputStyle', Checkbox, '<agl-checkbox * />'],
    ['style', ConfirmDialog, '<agl-confirmdialog * />', ask],
    ['style', ConfirmPopup, '<agl-confirmpopup * />', ask],
    ['style', ContextMenu, '<agl-contextmenu #c [model]="menu" * />', at],
    ['inputStyle', DatePicker, '<agl-datepicker * />'],
    ['panelStyle', DatePicker, '<agl-datepicker [inline]="true" * />'],
    ['contentStyle', Dialog, '<agl-dialog [visible]="true" *>a</agl-dialog>'],
    ['maskStyle', Dialog, '<agl-dialog [visible]="true" *>a</agl-dialog>'],
    ['style', Dialog, '<agl-dialog [visible]="true" *>a</agl-dialog>'],
    ['style', Drawer, '<agl-drawer [visible]="true" *>a</agl-drawer>'],
    ['maskStyle', Drawer, '<agl-drawer [visible]="true" *>a</agl-drawer>'],
    ['style', Editor, '<agl-editor * />'],
    ['style', Fieldset, '<agl-fieldset *>a</agl-fieldset>'],
    ['style', FileUpload, '<agl-fileupload * />'],
    ['style', FileUpload, '<agl-fileupload mode="basic" * />'],
    ['containerStyle', Galleria, '<agl-galleria [value]="items" *><ng-template #item let-i>{{ i }}</ng-template></agl-galleria>'],
    ['containerStyle', Galleria, '<agl-galleria [value]="items" [fullScreen]="true" [visible]="true" *><ng-template #item let-i>{{ i }}</ng-template></agl-galleria>'],
    ['imageStyle', Image, '<agl-image alt="a" * />'],
    ['style', InputGroupAddon, '<agl-inputgroup-addon *>a</agl-inputgroup-addon>'],
    ['style', InputMask, '<agl-inputmask mask="99" * />'],
    ['inputStyle', InputNumber, '<agl-inputnumber * />'],
    ['listStyle', Listbox, '<agl-listbox [options]="items" * />'],
    ['listStyle', Listbox, '<agl-listbox [options]="items" [virtualScroll]="true" [virtualScrollItemSize]="20" scrollHeight="100px" * />'],
    ['style', Menu, '<agl-menu [model]="menu" * />'],
    ['style', Menu, '<agl-menu #c [model]="menu" [popup]="true" * />', at],
    ['style', Message, '<agl-message *>a</agl-message>'],
    ['panelStyle', MultiSelect, '<agl-multiselect #c [options]="items" * />', show],
    ['listStyle', OrderList, '<agl-orderlist [value]="items" *><ng-template #item let-i>{{ i }}</ng-template></agl-orderlist>'],
    ['style', OverlayBadge, '<agl-overlaybadge value="1" *>a</agl-overlaybadge>'],
    ['inputStyle', Password, '<agl-password * />'],
    ['sourceStyle', PickList, '<agl-picklist [source]="items" [target]="items" *><ng-template #item let-i>{{ i }}</ng-template></agl-picklist>'],
    ['targetStyle', PickList, '<agl-picklist [source]="items" [target]="items" *><ng-template #item let-i>{{ i }}</ng-template></agl-picklist>'],
    ['style', Popover, '<agl-popover #c *>a</agl-popover>', at],
    ['iconOnStyle', Rating, '<agl-rating [ngModel]="3" * />'],
    ['iconOffStyle', Rating, '<agl-rating [ngModel]="3" * />'],
    ['style', Scroller, '<agl-scroller [items]="items" [itemSize]="20" *><ng-template #item let-i>{{ i }}</ng-template></agl-scroller>'],
    ['style', ScrollTop, '<div style="height: 50px; overflow: auto" class="tall"><p style="height: 900px"></p><agl-scrolltop target="parent" [threshold]="0" * /></div>', () => document.querySelector('.tall')?.scrollTo(0, 400)],
    ['panelStyle', Select, '<agl-select #c [options]="items" * />', show],
    ['style', SpeedDial, '<agl-speeddial [model]="menu" * />'],
    ['buttonStyle', SpeedDial, '<agl-speeddial [model]="menu" * />'],
    ['maskStyle', SpeedDial, '<agl-speeddial [model]="menu" [mask]="true" [visible]="true" * />'],
    ['menuStyle', SplitButton, '<agl-splitbutton label="a" [model]="menu" * />', () => document.querySelectorAll<HTMLElement>('agl-splitbutton button')[1].click()],
    ['panelStyle', Splitter, '<agl-splitter *><ng-template #panel>a</ng-template><ng-template #panel>b</ng-template></agl-splitter>'],
    ['style', Steps, '<agl-steps [model]="menu" * />'],
    ['tableStyle', TableModule, '<agl-table [value]="items" *><ng-template #body let-i><tr><td>{{ i }}</td></tr></ng-template></agl-table>'],
    ['tableStyle', TableModule, '<agl-table [value]="items" [virtualScroll]="true" [virtualScrollItemSize]="20" [scrollable]="true" scrollHeight="100px" *><ng-template #body let-i><tr><td>{{ i }}</td></tr></ng-template></agl-table>'],
    ['tableStyle', TreeTableModule, '<agl-treetable [value]="nodes" *><ng-template #body><tr><td>a</td></tr></ng-template></agl-treetable>'],
    ['tableStyle', TreeTableModule, '<agl-treetable [value]="nodes" [scrollable]="true" scrollHeight="100px" *><ng-template #header><tr><th>a</th></tr></ng-template><ng-template #body><tr><td>a</td></tr></ng-template></agl-treetable>'],
    ['style', TieredMenu, '<agl-tieredmenu [model]="menu" * />'],
    ['style', TieredMenu, '<agl-tieredmenu #c [model]="menu" [popup]="true" * />', at],
    ['panelStyle', TreeSelect, '<agl-treeselect #c [options]="nodes" * />', show],
    ['containerStyle', TreeSelect, '<agl-treeselect [options]="nodes" * />'],
    ['labelStyle', TreeSelect, '<agl-treeselect [options]="nodes" * />']
];

/** The menus, whose items carry styles of their own. */
const MENUS: [type: Type<unknown>, markup: string, open?: (c: Opens) => void][] = [
    [Breadcrumb, '<agl-breadcrumb * />'],
    [ContextMenu, '<agl-contextmenu #c * />', at],
    [Dock, '<agl-dock * />'],
    [MegaMenu, '<agl-megamenu * />'],
    [Menu, '<agl-menu * />'],
    [Menubar, '<agl-menubar * />'],
    [PanelMenu, '<agl-panelmenu * />'],
    [Steps, '<agl-steps * />'],
    [TieredMenu, '<agl-tieredmenu * />']
];

/** The elements of the page that carry the probe as a style of their own, by what they are. */
const carriers = () => [...document.querySelectorAll<HTMLElement>('*')].filter((e) => e.style?.getPropertyValue('--probe') === '1').map((e) => `${e.localName}.${[...e.classList].join('.')}`);

const styles = (style: object | string) => ({ style, linkStyle: style, iconStyle: style, labelStyle: style });

describe('A style written as a string', () => {
    async function draw(type: Type<unknown>, markup: string, open?: (c: Opens) => void) {
        class Host {
            items = ['a', 'b', 'c'];
            menu = [{ label: 'a' }, { label: 'b' }];
            nodes = [{ key: '0', label: 'a', data: 'a' }];
            object = { '--probe': '1' };
            asObject = [{ label: 'a', icon: 'a', url: '#a', ...styles(this.object), items: undefined }];
            asString = [{ label: 'a', icon: 'a', url: '#a', ...styles('--probe: 1'), items: undefined }];
        }
        const host = Component({ selector: 'style-host', imports: [type, FormsModule], template: `<button type="button" class="at">at</button>${markup}` })(Host) as unknown as Type<Host>;
        const errors: string[] = [];
        const handleError = (e: unknown) => errors.push(String(e).slice(0, 100));
        TestBed.configureTestingModule({ rethrowApplicationErrors: false, providers: [provideZonelessChangeDetection(), ConfirmationService, { provide: ErrorHandler, useValue: { handleError } }] });
        try {
            const fixture = TestBed.createComponent(host ?? Host);
            document.body.appendChild(fixture.nativeElement);
            await fixture.whenStable();
            const before = open ? carriers().length : 0;
            open?.(fixture.debugElement.children.map((e) => e.references['c']).find((c) => c));
            await waitUntil(() => carriers().length > before, fixture, 400);
        } catch (e) {
            handleError(e);
        }
        const found = carriers();
        TestBed.resetTestingModule();
        document.querySelectorAll('style-host, .p-overlay-mask, .p-dialog-mask').forEach((e) => e.remove());

        return errors.length ? errors.slice(0, 1) : found;
    }

    for (const [name, type, markup, open] of INPUTS) {
        it(`goes where an object goes: ${name} in ${markup}`, async () => {
            const object = await draw(type, markup.replace(' *', ` [${name}]="object"`), open);
            const bound = await draw(type, markup.replace(' *', ` [${name}]="'--probe: 1'"`), open);
            const plain = await draw(type, markup.replace(' *', ` ${name}="--probe: 1"`), open);

            expect(object.join()).toMatch(/^[^:]+$/);
            expect(bound).toEqual(object);
            // Angular puts a plain style on the element of the component too.
            expect(plain).toEqual(jasmine.arrayContaining(object));
        });
    }

    for (const [type, markup, open] of MENUS) {
        it(`goes where an object goes in an item of ${markup}`, async () => {
            const object = await draw(type, markup.replace(' *', ' [model]="asObject"'), open);

            expect(object.join()).toMatch(/^[^:]+$/);
            expect(await draw(type, markup.replace(' *', ' [model]="asString"'), open)).toEqual(object);
        });
    }

    it('goes where an object goes in the properties of a button', async () => {
        const object = await draw(Button, '<agl-button label="a" [buttonProps]="asObject[0]" />');

        expect(object.join()).toMatch(/^[^:]+$/);
        expect(await draw(Button, '<agl-button label="a" [buttonProps]="asString[0]" />')).toEqual(object);
    });
});
