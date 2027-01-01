/**
 * A style as people write it, on every input that takes one: `style="width: 10rem"` is a string.
 *
 * Nothing imports this file; `tools/check-signal-forms.mjs` type-checks it with `strictTemplates` on, against
 * the built package, and it must produce no diagnostic. The check reads the inputs from the corpus and fails
 * when one of them is missing here. The type of an object alone, `{ [klass: string]: unknown }`, refused the
 * string, and the value of an interface as well. That a string is drawn too, and is not only accepted, is
 * what `packages/angulux/src/style-strings.spec.ts` looks at.
 */
import { Component } from '@angular/core';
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
import { Drawer } from '@anguless/angulux/drawer';
import { Fieldset } from '@anguless/angulux/fieldset';
import { FileUpload } from '@anguless/angulux/fileupload';
import { Galleria } from '@anguless/angulux/galleria';
import { Image } from '@anguless/angulux/image';
import { InputGroupAddon } from '@anguless/angulux/inputgroupaddon';
import { InputMask } from '@anguless/angulux/inputmask';
import { InputNumber } from '@anguless/angulux/inputnumber';
import { Listbox } from '@anguless/angulux/listbox';
import { Menu } from '@anguless/angulux/menu';
import { Message } from '@anguless/angulux/message';
import { MultiSelect } from '@anguless/angulux/multiselect';
import { OrderList } from '@anguless/angulux/orderlist';
import { Overlay } from '@anguless/angulux/overlay';
import { OverlayBadge } from '@anguless/angulux/overlaybadge';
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

interface Box {
    width: string;
}

@Component({
    selector: 'fixture-styles',
    imports: [AutoComplete, AvatarGroup, BadgeDirective, Breadcrumb, Button, Card, Carousel, CascadeSelect, Checkbox, ConfirmDialog, ConfirmPopup, ContextMenu, DatePicker, Dialog, Drawer, Fieldset, FileUpload, Galleria, Image, InputGroupAddon, InputMask, InputNumber, Listbox, Menu, Message, MultiSelect, OrderList, Overlay, OverlayBadge, Password, PickList, Popover, Rating, Scroller, ScrollTop, Select, SpeedDial, SplitButton, Splitter, Steps, TableModule, TieredMenu, TreeSelect, TreeTableModule],
    template: `
        <agl-autocomplete panelStyle="width: 10rem" inputStyle="width: 10rem" />
        <agl-avatargroup style="width: 10rem" />
        <i aglBadge badgeStyle="width: 10rem"></i>
        <agl-breadcrumb style="width: 10rem" />
        <agl-button style="width: 10rem" />
        <agl-card style="width: 10rem" />
        <agl-carousel indicatorsContentStyle="width: 10rem" indicatorStyle="width: 10rem" />
        <agl-cascadeselect panelStyle="width: 10rem" />
        <agl-checkbox inputStyle="width: 10rem" />
        <agl-confirmdialog style="width: 10rem" />
        <agl-confirmpopup style="width: 10rem" />
        <agl-contextmenu style="width: 10rem" />
        <agl-datepicker inputStyle="width: 10rem" panelStyle="width: 10rem" />
        <agl-dialog contentStyle="width: 10rem" maskStyle="width: 10rem" style="width: 10rem" />
        <agl-drawer style="width: 10rem" maskStyle="width: 10rem" />
        <agl-fieldset style="width: 10rem" />
        <agl-fileupload style="width: 10rem" />
        <agl-galleria containerStyle="width: 10rem" />
        <agl-image imageStyle="width: 10rem" />
        <agl-inputgroup-addon style="width: 10rem" />
        <agl-inputmask style="width: 10rem" />
        <agl-inputnumber inputStyle="width: 10rem" />
        <agl-listbox listStyle="width: 10rem" />
        <agl-menu style="width: 10rem" />
        <agl-message style="width: 10rem" />
        <agl-multiselect panelStyle="width: 10rem" />
        <agl-orderlist listStyle="width: 10rem" />
        <agl-overlay style="width: 10rem" contentStyle="width: 10rem" />
        <agl-overlaybadge style="width: 10rem" />
        <agl-password inputStyle="width: 10rem" />
        <agl-picklist sourceStyle="width: 10rem" targetStyle="width: 10rem" />
        <agl-popover style="width: 10rem" />
        <agl-rating iconOnStyle="width: 10rem" iconOffStyle="width: 10rem" />
        <agl-scroller style="width: 10rem" />
        <agl-scrolltop style="width: 10rem" />
        <agl-select panelStyle="width: 10rem" />
        <agl-speeddial style="width: 10rem" buttonStyle="width: 10rem" maskStyle="width: 10rem" />
        <agl-splitbutton menuStyle="width: 10rem" />
        <agl-splitter panelStyle="width: 10rem" />
        <agl-steps style="width: 10rem" />
        <agl-table tableStyle="width: 10rem" />
        <agl-tieredmenu style="width: 10rem" />
        <agl-treeselect panelStyle="width: 10rem" containerStyle="width: 10rem" labelStyle="width: 10rem" />
        <agl-treetable tableStyle="width: 10rem" />

        <agl-fieldset [style]="box" />
        <agl-fieldset [style]="{ width: '10rem' }" />
        <agl-fieldset [style]="null" />
    `
})
export class StylesFixture {
    box: Box = { width: '10rem' };
}
