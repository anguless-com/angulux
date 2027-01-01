/**
 * What PrimeNG 21.1.9 and angulux name differently beside the selectors, and what angulux does not have.
 *
 * The left sides are names of PrimeNG 21.1.9, the version angulux forked; the right sides and the slots
 * are in angulux 22. `test/template-map.test.mjs` compares them with the corpus of the library, so an
 * input or a slot that the library gains or loses fails there and not in a stranger's project.
 */

/** Inputs and outputs that carry the name of their directive: `pSelectableRowIndex` -> `aglSelectableRowIndex`. */
export const INPUTS = Object.fromEntries(
    [
        'pContextMenuRowDisabled', 'pContextMenuRowIndex', 'pEditableColumnDisabled', 'pEditableColumnField', 'pEditableColumnRowIndex',
        'pEditableRowDisabled', 'pFocusCellSelector', 'pFocusTrapDisabled', 'pInputMaskPT', 'pInputMaskUnstyled', 'pMotionAppear', 'pMotionDisabled',
        'pMotionDuration', 'pMotionEnter', 'pMotionEnterActiveClass', 'pMotionEnterFromClass', 'pMotionEnterToClass', 'pMotionHideStrategy', 'pMotionLeave',
        'pMotionLeaveActiveClass', 'pMotionLeaveFromClass', 'pMotionLeaveToClass', 'pMotionName', 'pMotionOnAfterEnter', 'pMotionOnAfterLeave',
        'pMotionOnBeforeEnter', 'pMotionOnBeforeLeave', 'pMotionOnEnter', 'pMotionOnEnterCancelled', 'pMotionOnLeave', 'pMotionOnLeaveCancelled',
        'pMotionOptions', 'pMotionSafe', 'pMotionType', 'pReorderableColumnDisabled', 'pReorderableRowDisabled', 'pResizableColumnDisabled',
        'pRowTogglerDisabled', 'pSelectableRowDisabled', 'pSelectableRowIndex', 'pSize', 'pSortableColumnDisabled', 'pTableBodyTemplate',
        'pTreeTableBodyTemplate'
    ].map((name) => [name, 'agl' + name.slice(1)])
);

/** Classes, types and functions with the brand in their name. All others keep theirs. */
export const SYMBOLS = {
    PrimeNG: 'AnguluxConfig',
    PrimeNGConfigType: 'AnguluxConfigType',
    PRIME_NG_CONFIG: 'ANGULUX_CONFIG',
    providePrimeNG: 'provideAngulux',
    PrimeIcons: 'AglIcons'
};

/** Exports of `primeng/api` that only the old templates needed. */
export const RETIRED = ['PrimeTemplate', 'Header', 'Footer'];

/** The entry points that both have, by their first segment. `primeng/editor` is not among them. */
export const ENTRIES = new Set([
    'accordion', 'animateonscroll', 'api', 'autocomplete', 'autofocus', 'avatar', 'avatargroup', 'badge', 'base', 'basecomponent', 'baseeditableholder',
    'baseinput', 'basemodelholder', 'bind', 'blockui', 'breadcrumb', 'button', 'buttongroup', 'card', 'carousel', 'cascadeselect', 'chart', 'checkbox',
    'chip', 'classnames', 'colorpicker', 'config', 'confirmdialog', 'confirmpopup', 'contextmenu', 'dataview', 'datepicker', 'dialog', 'divider', 'dock',
    'dom', 'dragdrop', 'drawer', 'dynamicdialog', 'fieldset', 'fileupload', 'floatlabel', 'fluid', 'focustrap', 'galleria', 'iconfield', 'icons',
    'iftalabel', 'image', 'imagecompare', 'inplace', 'inputgroup', 'inputgroupaddon', 'inputicon', 'inputmask', 'inputnumber', 'inputotp', 'inputtext',
    'keyfilter', 'knob', 'listbox', 'megamenu', 'menu', 'menubar', 'message', 'metergroup', 'motion', 'multiselect', 'orderlist', 'organizationchart',
    'overlay', 'overlaybadge', 'paginator', 'panel', 'panelmenu', 'passthrough', 'password', 'picklist', 'popover', 'progressbar', 'progressspinner',
    'radiobutton', 'rating', 'ripple', 'scroller', 'scrollpanel', 'scrolltop', 'select', 'selectbutton', 'skeleton', 'slider', 'speeddial', 'splitbutton',
    'splitter', 'stepper', 'steps', 'styleclass', 'table', 'tabs', 'tag', 'terminal', 'textarea', 'tieredmenu', 'timeline', 'toast', 'togglebutton',
    'toggleswitch', 'toolbar', 'tooltip', 'tree', 'treeselect', 'treetable', 'ts-helpers', 'types', 'usestyle', 'utils'
]);

/** A component by its element, however it is spelled: `p-tree-table`, `p-treeTable` and `p-treetable` are one. */
export const componentOf = (element) => element.replaceAll('-', '').toLowerCase();

/** The templates of each component, `<ng-template #name>`. */
export const SLOTS = {
    paccordionheader: ['toggleicon'],
    pautocomplete: ['item', 'empty', 'header', 'footer', 'selecteditem', 'group', 'loader', 'removeicon', 'loadingicon', 'clearicon', 'dropdownicon'],
    pblockui: ['content'],
    pbreadcrumb: ['item', 'separator'],
    pbutton: ['content', 'loadingicon', 'icon'],
    pcard: ['header', 'title', 'subtitle', 'content', 'footer'],
    pcarousel: ['item', 'header', 'footer', 'previousicon', 'nexticon'],
    pcascadeselect: ['value', 'option', 'header', 'footer', 'triggericon', 'loadingicon', 'optiongroupicon', 'clearicon'],
    pcelleditor: ['input', 'output'],
    pcheckbox: ['icon'],
    pchip: ['removeicon'],
    pcolumnfilter: ['header', 'filter', 'footer', 'filtericon', 'removeruleicon', 'addruleicon'],
    pconfirmdialog: ['header', 'footer', 'rejecticon', 'accepticon', 'message', 'icon', 'headless'],
    pconfirmpopup: ['content', 'accepticon', 'rejecticon', 'headless'],
    pcontextmenu: ['item', 'submenuicon'],
    pdataview: ['list', 'grid', 'header', 'emptymessage', 'footer', 'paginatorleft', 'paginatorright', 'paginatordropdownitem', 'loadingicon'],
    pdatepicker: [
        'date', 'header', 'footer', 'disabledDate', 'decade', 'previousicon', 'nexticon', 'triggericon', 'clearicon', 'decrementicon', 'incrementicon',
        'inputicon', 'buttonbar'
    ],
    pdialog: ['header', 'content', 'footer', 'closeicon', 'maximizeicon', 'minimizeicon', 'headless'],
    pdock: ['item'],
    pdrawer: ['header', 'footer', 'content', 'closeicon', 'headless'],
    pfieldset: ['header', 'expandicon', 'collapseicon', 'content'],
    pfileupload: ['file', 'header', 'content', 'toolbar', 'chooseicon', 'filelabel', 'uploadicon', 'cancelicon', 'empty'],
    pgalleria: [
        'header', 'footer', 'indicator', 'caption', 'closeicon', 'previousthumbnailicon', 'nextthumbnailicon', 'itempreviousicon', 'itemnexticon', 'item',
        'thumbnail'
    ],
    pimage: ['indicator', 'rotaterighticon', 'rotatelefticon', 'zoomouticon', 'zoominicon', 'closeicon', 'preview', 'image'],
    pimagecompare: ['left', 'right'],
    pinplace: ['display', 'content', 'closeicon'],
    pinputmask: ['clearicon'],
    pinputnumber: ['clearicon', 'incrementbuttonicon', 'decrementbuttonicon'],
    pinputotp: ['input'],
    plistbox: ['item', 'group', 'header', 'filter', 'footer', 'emptyfilter', 'empty', 'filtericon', 'checkicon', 'checkmark', 'loader'],
    pmegamenu: ['start', 'end', 'menuicon', 'submenuicon', 'item', 'button', 'buttonicon'],
    pmenu: ['start', 'end', 'item', 'submenuheader'],
    pmenubar: ['start', 'end', 'item', 'menuicon', 'submenuicon'],
    pmessage: ['container', 'icon', 'closeicon'],
    pmetergroup: ['label', 'meter', 'end', 'start', 'icon'],
    pmultiselect: [
        'item', 'group', 'loader', 'header', 'filter', 'footer', 'emptyfilter', 'empty', 'selecteditems', 'loadingicon', 'filtericon', 'removetokenicon',
        'chipicon', 'clearicon', 'dropdownicon', 'itemcheckboxicon', 'headercheckboxicon'
    ],
    porderlist: ['item', 'empty', 'emptyfilter', 'filter', 'header', 'moveupicon', 'movetopicon', 'movedownicon', 'movebottomicon', 'filtericon'],
    porganizationchart: ['node', 'togglericon'],
    poverlay: ['content'],
    ppaginator: ['dropdownicon', 'firstpagelinkicon', 'previouspagelinkicon', 'lastpagelinkicon', 'nextpagelinkicon'],
    ppanel: ['header', 'icons', 'content', 'footer', 'headericons'],
    ppanelmenu: ['submenuicon', 'headericon', 'item'],
    ppassword: ['content', 'footer', 'header', 'clearicon', 'hideicon', 'showicon'],
    ppicklist: [
        'item', 'sourceHeader', 'targetHeader', 'sourceFilter', 'targetFilter', 'emptymessagesource', 'emptyfiltermessagesource', 'emptymessagetarget',
        'emptyfiltermessagetarget', 'moveupicon', 'movetopicon', 'movedownicon', 'movebottomicon', 'movetotargeticon', 'movealltotargeticon',
        'movetosourceicon', 'movealltosourceicon', 'targetfiltericon', 'sourcefiltericon'
    ],
    ppopover: ['content'],
    pprogressbar: ['content'],
    prating: ['onicon', 'officon'],
    pscroller: ['content', 'item', 'loader', 'loadericon'],
    pscrollpanel: ['content'],
    pscrolltop: ['icon'],
    pselect: ['item', 'group', 'loader', 'selectedItem', 'header', 'filter', 'footer', 'emptyfilter', 'empty', 'dropdownicon', 'loadingicon', 'clearicon', 'filtericon'],
    pselectbutton: ['item'],
    pspeeddial: ['button', 'item', 'icon'],
    psplitbutton: ['content', 'dropdownicon'],
    psplitter: ['panel'],
    pstep: ['content'],
    psteppanel: ['content'],
    ptable: [
        'header', 'headergrouped', 'body', 'loadingbody', 'caption', 'footer', 'footergrouped', 'summary', 'colgroup', 'expandedrow', 'groupheader',
        'groupfooter', 'frozenexpandedrow', 'frozenbody', 'emptymessage', 'paginatorleft', 'paginatorright', 'paginatordropdownitem', 'loadingicon',
        'reorderindicatorupicon', 'reorderindicatordownicon', 'sorticon', 'checkboxicon', 'headercheckboxicon', 'paginatordropdownicon',
        'paginatorfirstpagelinkicon', 'paginatorlastpagelinkicon', 'paginatorpreviouspagelinkicon', 'paginatornextpagelinkicon'
    ],
    ptablist: ['previcon', 'nexticon'],
    ptabpanel: ['content'],
    ptag: ['icon'],
    ptieredmenu: ['submenuicon', 'item'],
    ptimeline: ['content', 'opposite', 'marker'],
    ptoast: ['message', 'headless'],
    ptogglebutton: ['icon', 'content'],
    ptoggleswitch: ['handle'],
    ptoolbar: ['start', 'end', 'center'],
    ptree: ['filter', 'node', 'header', 'footer', 'loader', 'empty', 'togglericon', 'checkboxicon', 'loadingicon', 'filtericon'],
    ptreeselect: [
        'value', 'node', 'header', 'empty', 'footer', 'clearicon', 'triggericon', 'dropdownicon', 'filtericon', 'itemtogglericon', 'itemcheckboxicon',
        'itemloadingicon'
    ],
    ptreetable: [
        'colgroup', 'caption', 'header', 'body', 'footer', 'summary', 'emptymessage', 'paginatorleft', 'paginatorright', 'paginatordropdownitem',
        'frozenheader', 'frozenbody', 'frozenfooter', 'frozencolgroup', 'loadingicon', 'reorderindicatorupicon', 'reorderindicatordownicon', 'sorticon',
        'checkboxicon', 'headercheckboxicon', 'togglericon', 'paginatorfirstpagelinkicon', 'paginatorlastpagelinkicon', 'paginatorpreviouspagelinkicon',
        'paginatornextpagelinkicon', 'loader'
    ],
    ptreetablecelleditor: ['input', 'output'],
    pvirtualscroller: ['content', 'item', 'loader', 'loadericon']
};

/** Names of `pTemplate` whose slot is spelled otherwise. */
export const SLOT_NAMES = {
    pautocomplete: { selectedItem: 'selecteditem', removetokenicon: 'removeicon' },
    pcheckbox: { checkboxicon: 'icon' },
    pmultiselect: { selectedItems: 'selecteditems' },
    ppicklist: { option: 'item' },
    ptoolbar: { left: 'start', right: 'end' }
};

/** Where a `pTemplate` of any other name went. */
export const DEFAULT_SLOT = {
    ...Object.fromEntries(['pautocomplete', 'pbreadcrumb', 'pcarousel', 'pcontextmenu', 'pdock', 'plistbox', 'pmegamenu', 'pmenu', 'pmenubar', 'pmultiselect', 'porderlist', 'ppanelmenu', 'ppicklist', 'pscroller', 'pselect', 'ptieredmenu'].map((c) => [c, 'item'])),
    ...Object.fromEntries(['pblockui', 'pbutton', 'pcard', 'pdialog', 'pdrawer', 'poverlay', 'ppanel', 'ppassword', 'pprogressbar', 'pscrollpanel', 'psplitbutton', 'ptogglebutton'].map((c) => [c, 'content'])),
    pchip: 'removeicon',
    pcolumnfilter: 'filter',
    pdatepicker: 'date',
    pfileupload: 'file',
    pimage: 'indicator',
    pinputotp: 'input',
    psplitter: 'panel',
    ptoast: 'message',
    ptoggleswitch: 'handle'
};

/** Components whose `pTemplate` names a type of node. angulux draws every node with one template, `#node`. */
export const BY_NODE_TYPE = new Set(['ptree', 'ptreeselect', 'porganizationchart']);

/** Templates of PrimeNG 21.1.9 that angulux does not draw. */
export const GONE_SLOTS = {
    pcolumnfilter: ['clearfiltericon'],
    pdataview: ['listicon', 'gridicon'],
    pmenu: ['header'],
    pselect: ['cancelicon', 'officon', 'onicon'],
    ptable: ['frozencolgroup', 'frozenfooter', 'frozenheader'],
    ptreeselect: ['closeicon']
};

/** Inputs of PrimeNG 21.1.9 that angulux does not have. */
export const GONE_INPUTS = {
    pautocomplete: ['autoZIndex', 'baseZIndex', 'hideTransitionOptions', 'showTransitionOptions'],
    pconfirmpopup: ['hideTransitionOptions', 'showTransitionOptions'],
    pdataview: ['gridStyleClass', 'trackBy'],
    pimage: ['hideTransitionOptions', 'modalEnterAnimation', 'modalLeaveAnimation', 'showTransitionOptions']
};

/** Styles that angulux takes as an object only, where PrimeNG 21.1.9 took a string too. */
export const OBJECT_STYLES = {
    pautocomplete: ['inputStyle', 'panelStyle'],
    pbreadcrumb: ['style'],
    pcarousel: ['indicatorStyle', 'indicatorsContentStyle'],
    pcascadeselect: ['panelStyle'],
    pconfirmpopup: ['style'],
    pcontextmenu: ['style'],
    pfieldset: ['style'],
    pgalleria: ['containerStyle'],
    pimage: ['imageStyle'],
    pinputgroupaddon: ['style'],
    pinputmask: ['style'],
    plistbox: ['listStyle'],
    porderlist: ['listStyle'],
    poverlaybadge: ['style'],
    ppicklist: ['sourceStyle', 'targetStyle'],
    prating: ['iconOffStyle', 'iconOnStyle'],
    pscrolltop: ['style'],
    pspeeddial: ['buttonStyle', 'maskStyle', 'style'],
    psplitter: ['panelStyle'],
    psteps: ['style'],
    ptreeselect: ['containerStyle', 'labelStyle', 'panelStyle']
};
