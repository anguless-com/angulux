import { Type } from '@angular/core';

/**
 * What each module's page shows, and in what order.
 *
 * The prose lives HERE rather than inside the demo components, and that is deliberate. A demo
 * file that also carried its own heading and explanation could not be shown to the reader
 * verbatim — they would have to mentally strip the parts that only exist because this is a
 * documentation site. Keeping the files pure is what lets `build-demos.mjs` publish them
 * as-is, which in turn is what makes "the code shown is the code that ran" true by
 * construction rather than by discipline.
 *
 * `id` must match the id `build-demos.mjs` derives from the file path — `<module>-<file>`,
 * with the `-doc.ts` suffix removed. `check:demo-code` compares the two and fails on a
 * mismatch, so an entry cannot name one demo and render another.
 */
export interface DemoSection {
    id: string;
    label: string;
    description: string;
    load: () => Promise<Type<unknown>>;
}

export const DEMO_SECTIONS: Record<string, DemoSection[]> = {
    button: [
        {
            id: 'button-basic',
            label: 'Basic',
            description: 'Text to display on a button is defined with the label property.',
            load: () => import('./button/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'button-directive',
            label: 'Directive',
            description: 'Button can also be used as a directive with aglButton, together with the aglButtonLabel and aglButtonIcon helpers.',
            load: () => import('./button/directive-doc').then((m) => m.DirectiveDoc)
        },
        {
            id: 'button-severity',
            label: 'Severity',
            description: 'Severity defines the type of button.',
            load: () => import('./button/severity-doc').then((m) => m.SeverityDoc)
        },
        {
            id: 'button-icons',
            label: 'Icons',
            description: 'The icon of a button is specified with the icon property, and its position is configured with iconPos.',
            load: () => import('./button/icons-doc').then((m) => m.IconsDoc)
        },
        {
            id: 'button-sizes',
            label: 'Sizes',
            description: 'Button provides small and large sizes as alternatives to the standard.',
            load: () => import('./button/sizes-doc').then((m) => m.SizesDoc)
        },
        {
            id: 'button-loading',
            label: 'Loading',
            description: 'Busy state is controlled with the loading property.',
            load: () => import('./button/loading-doc').then((m) => m.LoadingDoc)
        },
        {
            id: 'button-disabled',
            label: 'Disabled',
            description: 'When disabled is present, the element cannot be edited or focused.',
            load: () => import('./button/disabled-doc').then((m) => m.DisabledDoc)
        }
    ],
    inputtext: [
        {
            id: 'inputtext-basic',
            label: 'Basic',
            description: 'InputText is a directive, applied to a native input element so every attribute you already know keeps working.',
            load: () => import('./inputtext/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'inputtext-sizes',
            label: 'Sizes',
            description: 'Size is set with aglSize, which accepts small and large.',
            load: () => import('./inputtext/sizes-doc').then((m) => m.SizesDoc)
        },
        {
            id: 'inputtext-invalid',
            label: 'Invalid',
            description: 'The invalid property styles the field as failing validation, independently of any forms API.',
            load: () => import('./inputtext/invalid-doc').then((m) => m.InvalidDoc)
        },
        {
            id: 'inputtext-disabled',
            label: 'Disabled',
            description: 'Disabling uses the native attribute, because the directive does not replace the element.',
            load: () => import('./inputtext/disabled-doc').then((m) => m.DisabledDoc)
        }
    ],
    checkbox: [
        {
            id: 'checkbox-basic',
            label: 'Basic',
            description: 'A checkbox bound to a boolean needs binary, otherwise it works on a value collected into an array.',
            load: () => import('./checkbox/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'checkbox-group',
            label: 'Group',
            description: 'Several checkboxes bound to the same array collect their values into it.',
            load: () => import('./checkbox/group-doc').then((m) => m.GroupDoc)
        },
        {
            id: 'checkbox-indeterminate',
            label: 'Indeterminate',
            description: 'The indeterminate state is a third visual state, distinct from checked and unchecked.',
            load: () => import('./checkbox/indeterminate-doc').then((m) => m.IndeterminateDoc)
        },
        {
            id: 'checkbox-sizes',
            label: 'Sizes',
            description: 'Checkbox provides small and large sizes as alternatives to the standard.',
            load: () => import('./checkbox/sizes-doc').then((m) => m.SizesDoc)
        },
        {
            id: 'checkbox-disabled',
            label: 'Disabled',
            description: 'A disabled checkbox keeps its state on show and cannot be changed.',
            load: () => import('./checkbox/disabled-doc').then((m) => m.DisabledDoc)
        }
    ],
    radiobutton: [
        {
            id: 'radiobutton-basic',
            label: 'Basic',
            description: 'Radio buttons sharing a name and bound to the same value form one group.',
            load: () => import('./radiobutton/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'radiobutton-sizes',
            label: 'Sizes',
            description: 'RadioButton provides small and large sizes as alternatives to the standard.',
            load: () => import('./radiobutton/sizes-doc').then((m) => m.SizesDoc)
        },
        {
            id: 'radiobutton-disabled',
            label: 'Disabled',
            description: 'A disabled radio button keeps its place in the group and shows which one is chosen, but cannot be changed.',
            load: () => import('./radiobutton/disabled-doc').then((m) => m.DisabledDoc)
        }
    ],
    select: [
        {
            id: 'select-basic',
            label: 'Basic',
            description: 'Select takes an options array; optionLabel names the property to display.',
            load: () => import('./select/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'select-filter',
            label: 'Filter',
            description: 'Filtering is enabled with filter, and filterBy chooses which properties are searched.',
            load: () => import('./select/filter-doc').then((m) => m.FilterDoc)
        },
        {
            id: 'select-clear',
            label: 'Clear',
            description: 'showClear adds a control that returns the value to null.',
            load: () => import('./select/clear-doc').then((m) => m.ClearDoc)
        },
        {
            id: 'select-editable',
            label: 'Editable',
            description: 'An editable select accepts values that are not in the list.',
            load: () => import('./select/editable-doc').then((m) => m.EditableDoc)
        }
    ],
    datepicker: [
        {
            id: 'datepicker-basic',
            label: 'Basic',
            description: 'Two-way binding to a Date is all a plain date field needs.',
            load: () => import('./datepicker/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'datepicker-icon',
            label: 'Icon and button bar',
            description: 'showIcon adds a trigger button; showButtonBar adds Today and Clear.',
            load: () => import('./datepicker/icon-doc').then((m) => m.IconDoc)
        },
        {
            id: 'datepicker-inline',
            label: 'Inline',
            description: 'An inline picker is always visible instead of opening in an overlay.',
            load: () => import('./datepicker/inline-doc').then((m) => m.InlineDoc)
        },
        {
            id: 'datepicker-range',
            label: 'Range',
            description: 'In range mode the bound value is an array of two dates.',
            load: () => import('./datepicker/range-doc').then((m) => m.RangeDoc)
        },
        {
            id: 'datepicker-time',
            label: 'Time',
            description: 'showTime adds a time section; hourFormat switches between 12 and 24 hours.',
            load: () => import('./datepicker/time-doc').then((m) => m.TimeDoc)
        }
    ],
    dialog: [
        {
            id: 'dialog-basic',
            label: 'Basic',
            description: 'Visibility is controlled by the visible property and its visibleChange output. Without modal the page behind stays in use, so focusTrap is off here and Tab can leave the dialog too, as in a non-modal dialog.',
            load: () => import('./dialog/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'dialog-modal',
            label: 'Modal',
            description: 'A modal dialog blocks the page behind it and traps focus until it closes.',
            load: () => import('./dialog/modal-doc').then((m) => m.ModalDoc)
        },
        {
            id: 'dialog-maximizable',
            label: 'Maximizable',
            description: 'Maximizable adds a header control that expands the dialog to the full viewport.',
            load: () => import('./dialog/maximizable-doc').then((m) => m.MaximizableDoc)
        }
    ],
    toast: [
        {
            id: 'toast-basic',
            label: 'Basic',
            description: 'Toast renders whatever MessageService is told to add. The service is provided by the component that owns the toast.',
            load: () => import('./toast/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'toast-severity',
            label: 'Severity',
            description: 'Severity decides the colour and icon of the message.',
            load: () => import('./toast/severity-doc').then((m) => m.SeverityDoc)
        },
        {
            id: 'toast-position',
            label: 'Position',
            description: 'Several toasts can coexist when each has its own key, and messages are routed by that key.',
            load: () => import('./toast/position-doc').then((m) => m.PositionDoc)
        }
    ],
    card: [
        {
            id: 'card-basic',
            label: 'Basic',
            description: 'A card takes a header string and projects its children as content.',
            load: () => import('./card/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'card-advanced',
            label: 'With a footer',
            description: 'Header, title, subtitle, content and footer are template slots for anything that needs markup rather than a string.',
            load: () => import('./card/advanced-doc').then((m) => m.AdvancedDoc)
        }
    ],
    accordion: [
        {
            id: 'accordion-basic',
            label: 'Basic',
            description: 'An accordion holds panels, each a header and its content. value names the open one; bind it with [(value)] to read it or to open a panel from the page.',
            load: () => import('./accordion/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'accordion-multiple',
            label: 'Multiple',
            description: 'With multiple more than one panel can be open, and value is an array.',
            load: () => import('./accordion/multiple-doc').then((m) => m.MultipleDoc)
        },
        {
            id: 'accordion-heading',
            label: 'In headings',
            description: 'A screen reader lists the headings of a page. Put each header in one, of the level that fits, and the questions are in that list. It looks the same.',
            load: () => import('./accordion/heading-doc').then((m) => m.HeadingDoc)
        },
        {
            id: 'accordion-icons',
            label: 'Icons',
            description: 'expandIcon and collapseIcon take the classes of an icon. For anything else there is the toggleicon template of a header.',
            load: () => import('./accordion/icons-doc').then((m) => m.IconsDoc)
        },
        {
            id: 'accordion-disabled',
            label: 'Disabled',
            description: 'A disabled panel keeps the state it is in, and the keyboard goes past it.',
            load: () => import('./accordion/disabled-doc').then((m) => m.DisabledDoc)
        }
    ],
    breadcrumb: [
        {
            id: 'breadcrumb-basic',
            label: 'Basic',
            description:
                'The pages above this one, from the top, and this one last. Give each page a routerLink, or a url, and the last item only a label: a screen reader is then told that it is the page the reader is on. home is the first item and is drawn as a house.',
            load: () => import('./breadcrumb/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'breadcrumb-command',
            label: 'Commands',
            description: 'A trail can also stand for a place inside the page, such as a folder. An item with a command is a button, for the keyboard too.',
            load: () => import('./breadcrumb/command-doc').then((m) => m.CommandDoc)
        },
        {
            id: 'breadcrumb-icons',
            label: 'Icons',
            description: 'icon takes the classes of an icon, for home as well.',
            load: () => import('./breadcrumb/icons-doc').then((m) => m.IconsDoc)
        },
        {
            id: 'breadcrumb-separator',
            label: 'Separator',
            description: 'The separator template replaces the arrow. There is an item template too, which draws a whole item.',
            load: () => import('./breadcrumb/separator-doc').then((m) => m.SeparatorDoc)
        }
    ],
    panel: [
        {
            id: 'panel-basic',
            label: 'Basic',
            description: 'A box of content under a header. The header also names the content for a screen reader.',
            load: () => import('./panel/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'panel-toggleable',
            label: 'Toggleable',
            description:
                'toggleable adds a button that closes the content and opens it. collapsed is the state: give it a value to begin closed, and follow it with collapsedChange. What is in a closed panel stays as it was, a half filled form too.',
            load: () => import('./panel/toggleable-doc').then((m) => m.ToggleableDoc)
        },
        {
            id: 'panel-header',
            label: 'Whole header',
            description: 'With toggler set to header, a click anywhere in the header does what the button does. A control that the icons template puts there keeps its own work.',
            load: () => import('./panel/header-doc').then((m) => m.HeaderDoc)
        },
        {
            id: 'panel-template',
            label: 'Templates',
            description: 'The header template takes a real heading, so that the panel is in the outline of the page. The footer template stands under the content and is closed with it.',
            load: () => import('./panel/template-doc').then((m) => m.TemplateDoc)
        }
    ],
    stepper: [
        {
            id: 'stepper-basic',
            label: 'Basic',
            description:
                'A row of steps over their panels, joined by value. The content template of a panel is given activateCallback, which goes to the step of a value. To read the step from the page, or to change it from there, bind it with [(value)].',
            load: () => import('./stepper/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'stepper-linear',
            label: 'Linear',
            description: 'With linear the steps of the row cannot be pressed: the reader goes on with the buttons of the panels, when what they ask for is there.',
            load: () => import('./stepper/linear-doc').then((m) => m.LinearDoc)
        },
        {
            id: 'stepper-vertical',
            label: 'Vertical',
            description: 'In an agl-step-item each step stands over its own panel, down the page. The item holds the value for both. It has room for long names, on a phone too.',
            load: () => import('./stepper/vertical-doc').then((m) => m.VerticalDoc)
        },
        {
            id: 'stepper-progress',
            label: 'Steps only',
            description: 'Without panels it says how far something has come.',
            load: () => import('./stepper/progress-doc').then((m) => m.ProgressDoc)
        },
        {
            id: 'stepper-template',
            label: 'Template',
            description: 'The content template of a step draws something else in place of the number and the name. It is given activateCallback, active and disabled.',
            load: () => import('./stepper/template-doc').then((m) => m.TemplateDoc)
        }
    ],
    tabs: [
        {
            id: 'tabs-basic',
            label: 'Basic',
            description: 'Tabs is composed of Tabs, TabList, TabPanels and TabPanel. A tab and its panel are paired by value.',
            load: () => import('./tabs/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'tabs-scrollable',
            label: 'Scrollable',
            description: 'When the headers do not fit, scrollable adds navigators instead of wrapping.',
            load: () => import('./tabs/scrollable-doc').then((m) => m.ScrollableDoc)
        }
    ],
    tag: [
        {
            id: 'tag-basic',
            label: 'Basic',
            description: 'The label of a tag is defined with the value property.',
            load: () => import('./tag/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'tag-severity',
            label: 'Severity',
            description: 'Severity defines the colour of the tag.',
            load: () => import('./tag/severity-doc').then((m) => m.SeverityDoc)
        },
        {
            id: 'tag-rounded',
            label: 'Rounded',
            description: 'Rounded tags have fully round corners.',
            load: () => import('./tag/rounded-doc').then((m) => m.RoundedDoc)
        },
        {
            id: 'tag-icons',
            label: 'Icons',
            description: 'An icon is displayed next to the value with the icon property.',
            load: () => import('./tag/icons-doc').then((m) => m.IconsDoc)
        }
    ],
    avatar: [
        {
            id: 'avatar-basic',
            label: 'Basic',
            description: 'An avatar shows a label or an icon; image is a third option.',
            load: () => import('./avatar/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'avatar-sizes',
            label: 'Sizes',
            description: 'Size accepts large and xlarge as alternatives to the standard.',
            load: () => import('./avatar/sizes-doc').then((m) => m.SizesDoc)
        },
        {
            id: 'avatar-shape',
            label: 'Shape',
            description: 'Shape switches between a square and a circle.',
            load: () => import('./avatar/shape-doc').then((m) => m.ShapeDoc)
        }
    ],
    avatargroup: [
        {
            id: 'avatargroup-basic',
            label: 'Basic',
            description: 'Wrapping avatars in a group overlaps them and shares one outline.',
            load: () => import('./avatargroup/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    badge: [
        {
            id: 'badge-basic',
            label: 'Basic',
            description: 'The content of a badge is set with the value property.',
            load: () => import('./badge/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'badge-severity',
            label: 'Severity',
            description: 'Severity defines the colour of the badge.',
            load: () => import('./badge/severity-doc').then((m) => m.SeverityDoc)
        },
        {
            id: 'badge-directive',
            label: 'Directive',
            description: 'aglBadge attaches a badge to any element, which is how it is put on a button, a toggle button or an icon.',
            load: () => import('./badge/directive-doc').then((m) => m.DirectiveDoc)
        }
    ],
    chip: [
        {
            id: 'chip-basic',
            label: 'Basic',
            description: 'A chip displays its label.',
            load: () => import('./chip/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'chip-icon',
            label: 'Icon',
            description: 'An icon is shown before the label with the icon property.',
            load: () => import('./chip/icon-doc').then((m) => m.IconDoc)
        },
        {
            id: 'chip-removable',
            label: 'Removable',
            description: 'A removable chip gains a control that takes it out of the DOM.',
            load: () => import('./chip/removable-doc').then((m) => m.RemovableDoc)
        }
    ],
    divider: [
        {
            id: 'divider-basic',
            label: 'Basic',
            description: 'A divider goes between the items it separates.',
            load: () => import('./divider/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'divider-type',
            label: 'Type',
            description: 'Type switches the border style between solid, dashed and dotted.',
            load: () => import('./divider/type-doc').then((m) => m.TypeDoc)
        },
        {
            id: 'divider-vertical',
            label: 'Vertical',
            description: 'A vertical divider separates items placed side by side.',
            load: () => import('./divider/vertical-doc').then((m) => m.VerticalDoc)
        }
    ],
    skeleton: [
        {
            id: 'skeleton-basic',
            label: 'Basic',
            description: 'A skeleton stands in for content that has not arrived yet.',
            load: () => import('./skeleton/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'skeleton-shapes',
            label: 'Shapes and sizes',
            description: 'Shape, size, width, height and borderRadius describe the space being held.',
            load: () => import('./skeleton/shapes-doc').then((m) => m.ShapesDoc)
        },
        {
            id: 'skeleton-animation',
            label: 'Animation',
            description: 'Setting animation to none holds the space without moving.',
            load: () => import('./skeleton/animation-doc').then((m) => m.AnimationDoc)
        }
    ],
    progressbar: [
        {
            id: 'progressbar-basic',
            label: 'Basic',
            description: 'The value property drives the bar, and the label is shown by default.',
            load: () => import('./progressbar/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'progressbar-indeterminate',
            label: 'Indeterminate',
            description: 'Indeterminate mode is for work whose duration is not known.',
            load: () => import('./progressbar/indeterminate-doc').then((m) => m.IndeterminateDoc)
        },
        {
            id: 'progressbar-dynamic',
            label: 'Dynamic',
            description: 'Binding to a signal is enough; the bar follows whatever the value does.',
            load: () => import('./progressbar/dynamic-doc').then((m) => m.DynamicDoc)
        }
    ],
    progressspinner: [
        {
            id: 'progressspinner-basic',
            label: 'Basic',
            description: 'The spinner needs no configuration to run.',
            load: () => import('./progressspinner/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'progressspinner-custom',
            label: 'Custom',
            description: 'Stroke width, fill, duration and size are all adjustable.',
            load: () => import('./progressspinner/custom-doc').then((m) => m.CustomDoc)
        }
    ],
    message: [
        {
            id: 'message-basic',
            label: 'Basic',
            description: 'A message renders whatever is projected into it.',
            load: () => import('./message/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'message-severity',
            label: 'Severity',
            description: 'Severity decides the colour and the default icon.',
            load: () => import('./message/severity-doc').then((m) => m.SeverityDoc)
        },
        {
            id: 'message-icon',
            label: 'Icon',
            description: 'The icon property replaces the one severity would have chosen.',
            load: () => import('./message/icon-doc').then((m) => m.IconDoc)
        },
        {
            id: 'message-closable',
            label: 'Closable',
            description: 'A closable message gains a control that dismisses it.',
            load: () => import('./message/closable-doc').then((m) => m.ClosableDoc)
        }
    ],
    tooltip: [
        {
            id: 'tooltip-basic',
            label: 'Basic',
            description: 'aglTooltip attaches a tooltip to any element, with the text as its value.',
            load: () => import('./tooltip/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'tooltip-position',
            label: 'Position',
            description: 'tooltipPosition places the tooltip on any of the four sides.',
            load: () => import('./tooltip/position-doc').then((m) => m.PositionDoc)
        },
        {
            id: 'tooltip-delay',
            label: 'Delay',
            description: 'showDelay and hideDelay keep a tooltip from flickering on a passing cursor.',
            load: () => import('./tooltip/delay-doc').then((m) => m.DelayDoc)
        }
    ],
    ripple: [
        {
            id: 'ripple-basic',
            label: 'Basic',
            description: 'aglRipple adds the click ripple to any element that should feel pressable.',
            load: () => import('./ripple/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    iconfield: [
        {
            id: 'iconfield-basic',
            label: 'Basic',
            description: 'IconField wraps an input and an InputIcon so the two line up as one control.',
            load: () => import('./iconfield/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'iconfield-position',
            label: 'Position',
            description: 'The icon sits wherever it is written, before or after the input.',
            load: () => import('./iconfield/position-doc').then((m) => m.PositionDoc)
        }
    ],
    inputgroup: [
        {
            id: 'inputgroup-basic',
            label: 'Basic',
            description: 'A field and the text that belongs to it, drawn as one. The text is not the name of the field: say the unit in its label too.',
            load: () => import('./inputgroup/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'inputgroup-button',
            label: 'With buttons',
            description: 'A button stands in the group next to the field, without an addon around it. It is as high as the field, and only the ends of the group are rounded.',
            load: () => import('./inputgroup/button-doc').then((m) => m.ButtonDoc)
        },
        {
            id: 'inputgroup-fields',
            label: 'Other fields',
            description: 'InputNumber, Select, MultiSelect, DatePicker, Password and Textarea stand in a group as InputText does, and two of them can share one.',
            load: () => import('./inputgroup/fields-doc').then((m) => m.FieldsDoc)
        }
    ],
    inputgroupaddon: [
        {
            id: 'inputgroupaddon-basic',
            label: 'Basic',
            description: 'InputGroupAddon is the part of an InputGroup that is not a field: a unit, a prefix or an icon, before the field or after it.',
            load: () => import('./inputgroupaddon/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'inputgroupaddon-control',
            label: 'With a control',
            description: 'A checkbox, a radio button or a quiet button can stand in the addon. Give it a name of its own, since the text beside it is not one.',
            load: () => import('./inputgroupaddon/control-doc').then((m) => m.ControlDoc)
        }
    ],
    inputicon: [
        {
            id: 'inputicon-basic',
            label: 'Basic',
            description: 'InputIcon is the icon half of an IconField, and takes its icon from a class.',
            load: () => import('./inputicon/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    fluid: [
        {
            id: 'fluid-basic',
            label: 'Basic',
            description: 'Fluid makes the inputs inside it fill the width of their container.',
            load: () => import('./fluid/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    inputnumber: [
        {
            id: 'inputnumber-basic',
            label: 'Basic',
            description: 'InputNumber binds to a number and formats it for the locale.',
            load: () => import('./inputnumber/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'inputnumber-buttons',
            label: 'Buttons',
            description: 'showButtons adds spinners, stacked by default and horizontal on request.',
            load: () => import('./inputnumber/buttons-doc').then((m) => m.ButtonsDoc)
        },
        {
            id: 'inputnumber-currency',
            label: 'Currency',
            description: 'Currency mode formats the value for a currency and a locale.',
            load: () => import('./inputnumber/currency-doc').then((m) => m.CurrencyDoc)
        },
        {
            id: 'inputnumber-decimal',
            label: 'Decimals and affixes',
            description: 'Fraction digits, prefixes and suffixes are all properties rather than formatting done by hand.',
            load: () => import('./inputnumber/decimal-doc').then((m) => m.DecimalDoc)
        }
    ],
    password: [
        {
            id: 'password-basic',
            label: 'Basic',
            description: 'A plain password field, with the strength meter turned off.',
            load: () => import('./password/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'password-meter',
            label: 'Strength meter',
            description: 'Feedback is on by default and rates what is typed as it is typed.',
            load: () => import('./password/meter-doc').then((m) => m.MeterDoc)
        },
        {
            id: 'password-togglemask',
            label: 'Toggle mask',
            description: 'toggleMask adds the control that reveals what was typed.',
            load: () => import('./password/togglemask-doc').then((m) => m.ToggleMaskDoc)
        }
    ],
    textarea: [
        {
            id: 'textarea-basic',
            label: 'Basic',
            description: 'Textarea is a directive on a native textarea, so rows and cols keep working.',
            load: () => import('./textarea/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'textarea-autoresize',
            label: 'Auto resize',
            description: 'autoResize grows the field with its content instead of scrolling it.',
            load: () => import('./textarea/autoresize-doc').then((m) => m.AutoResizeDoc)
        },
        {
            id: 'textarea-invalid',
            label: 'Invalid',
            description: 'The invalid property styles the field as failing validation.',
            load: () => import('./textarea/invalid-doc').then((m) => m.InvalidDoc)
        }
    ],
    slider: [
        {
            id: 'slider-basic',
            label: 'Basic',
            description: 'A slider binds to a number, from 0 to 100 unless min and max say otherwise. Name it with ariaLabel, or with ariaLabelledBy and the id of its label.',
            load: () => import('./slider/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'slider-range',
            label: 'Range',
            description: 'With range it binds to an array of two numbers. startAriaLabel and endAriaLabel name the two handles. One that is dragged past the other goes on as the other, so the first number is never above the second.',
            load: () => import('./slider/range-doc').then((m) => m.RangeDoc)
        },
        {
            id: 'slider-step',
            label: 'Step',
            description: 'step is the distance between two values, counted from min. PageUp and PageDown move by a tenth of the bar, or by step where that is more.',
            load: () => import('./slider/step-doc').then((m) => m.StepDoc)
        },
        {
            id: 'slider-field',
            label: 'With a field',
            description: 'The same value in a slider and in a field, for a number that is quicker to type.',
            load: () => import('./slider/field-doc').then((m) => m.FieldDoc)
        },
        {
            id: 'slider-vertical',
            label: 'Vertical',
            description: 'An upright slider takes its height from the page, and is 100 pixels tall without one.',
            load: () => import('./slider/vertical-doc').then((m) => m.VerticalDoc)
        },
        {
            id: 'slider-disabled',
            label: 'Disabled',
            description: 'A disabled slider still shows its value.',
            load: () => import('./slider/disabled-doc').then((m) => m.DisabledDoc)
        }
    ],
    toggleswitch: [
        {
            id: 'toggleswitch-basic',
            label: 'Basic',
            description: 'A toggle switch binds to a boolean.',
            load: () => import('./toggleswitch/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'toggleswitch-preselection',
            label: 'Custom values',
            description: 'trueValue and falseValue replace the booleans with values of your own.',
            load: () => import('./toggleswitch/preselection-doc').then((m) => m.PreselectionDoc)
        },
        {
            id: 'toggleswitch-sizes',
            label: 'Sizes',
            description: 'Small and large are available as alternatives to the standard.',
            load: () => import('./toggleswitch/sizes-doc').then((m) => m.SizesDoc)
        },
        {
            id: 'toggleswitch-disabled',
            label: 'Disabled',
            description: 'A disabled switch still shows whether it is on or off.',
            load: () => import('./toggleswitch/disabled-doc').then((m) => m.DisabledDoc)
        }
    ],
    togglebutton: [
        {
            id: 'togglebutton-basic',
            label: 'Basic',
            description: 'A toggle button carries its own labels for each state.',
            load: () => import('./togglebutton/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'togglebutton-icons',
            label: 'Icons',
            description: 'onIcon and offIcon give each state its own icon.',
            load: () => import('./togglebutton/icons-doc').then((m) => m.IconsDoc)
        },
        {
            id: 'togglebutton-sizes',
            label: 'Sizes',
            description: 'Small and large are available as alternatives to the standard.',
            load: () => import('./togglebutton/sizes-doc').then((m) => m.SizesDoc)
        }
    ],
    selectbutton: [
        {
            id: 'selectbutton-basic',
            label: 'Basic',
            description: 'SelectButton is a single choice laid out as a row of buttons.',
            load: () => import('./selectbutton/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'selectbutton-multiple',
            label: 'Multiple',
            description: 'With multiple, the value becomes an array and several options can be on at once.',
            load: () => import('./selectbutton/multiple-doc').then((m) => m.MultipleDoc)
        }
    ],
    colorpicker: [
        {
            id: 'colorpicker-basic',
            label: 'Basic',
            description: 'The picker opens in an overlay and binds to a hex string.',
            load: () => import('./colorpicker/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'colorpicker-inline',
            label: 'Inline',
            description: 'An inline picker is always visible instead of opening in an overlay.',
            load: () => import('./colorpicker/inline-doc').then((m) => m.InlineDoc)
        },
        {
            id: 'colorpicker-format',
            label: 'Format',
            description: 'Format switches the bound value between hex, rgb and hsb.',
            load: () => import('./colorpicker/format-doc').then((m) => m.FormatDoc)
        }
    ],
    multiselect: [
        {
            id: 'multiselect-basic',
            label: 'Basic',
            description: 'MultiSelect binds to an array and summarises the selection in its label.',
            load: () => import('./multiselect/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'multiselect-chips',
            label: 'Chips',
            description: 'Chip display shows each selected item as its own removable chip.',
            load: () => import('./multiselect/chips-doc').then((m) => m.ChipsDoc)
        },
        {
            id: 'multiselect-filter',
            label: 'Filter',
            description: 'Filtering searches the properties named by filterBy.',
            load: () => import('./multiselect/filter-doc').then((m) => m.FilterDoc)
        }
    ],
    menu: [
        {
            id: 'menu-basic',
            label: 'Basic',
            description: 'Menu renders a MenuItem model, and nested items become groups.',
            load: () => import('./menu/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'menu-popup',
            label: 'Popup',
            description: 'A popup menu is opened from a trigger by calling toggle with the event.',
            load: () => import('./menu/popup-doc').then((m) => m.PopupDoc)
        }
    ],
    tieredmenu: [
        {
            id: 'tieredmenu-basic',
            label: 'Basic',
            description: 'TieredMenu is Menu with submenus that open on their own.',
            load: () => import('./tieredmenu/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'tieredmenu-popup',
            label: 'Popup',
            description: 'The same menu, opened from a trigger instead of sitting inline. On a narrow screen, or one with less height than the menu, submenus open in the list, which scrolls.',
            load: () => import('./tieredmenu/popup-doc').then((m) => m.PopupDoc)
        }
    ],
    splitbutton: [
        {
            id: 'splitbutton-basic',
            label: 'Basic',
            description: 'A split button pairs a default action with a menu of the rest.',
            load: () => import('./splitbutton/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'splitbutton-severity',
            label: 'Severity',
            description: 'Severity defines the colour, exactly as it does for Button.',
            load: () => import('./splitbutton/severity-doc').then((m) => m.SeverityDoc)
        },
        {
            id: 'splitbutton-outlined',
            label: 'Styles',
            description: 'Outlined, text and raised are the same style switches Button has.',
            load: () => import('./splitbutton/outlined-doc').then((m) => m.OutlinedDoc)
        }
    ],
    popover: [
        {
            id: 'popover-basic',
            label: 'Basic',
            description: 'A popover is anchored to whatever opened it and dismissed by clicking away.',
            load: () => import('./popover/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    drawer: [
        {
            id: 'drawer-basic',
            label: 'Basic',
            description: 'Visibility is controlled by the visible property and its visibleChange output.',
            load: () => import('./drawer/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'drawer-position',
            label: 'Position',
            description: 'Position decides which edge the drawer comes from.',
            load: () => import('./drawer/position-doc').then((m) => m.PositionDoc)
        },
        {
            id: 'drawer-fullscreen',
            label: 'Full screen',
            description: 'A full-screen drawer covers the viewport instead of one edge of it.',
            load: () => import('./drawer/fullscreen-doc').then((m) => m.FullScreenDoc)
        },
        {
            id: 'drawer-focus',
            label: 'Name and focus',
            description:
                'Header text names the drawer. Without it, ariaLabel does, or ariaLabelledBy with the id of an element. A modal drawer takes focus when it opens; one without a mask leaves it on the page, unless focusOnShow asks for it. initialFocus picks the control: a field, or the component it is in. With focusTrap off, Tab goes on from the drawer to the page beside it.',
            load: () => import('./drawer/focus-doc').then((m) => m.FocusDoc)
        }
    ],
    confirmdialog: [
        {
            id: 'confirmdialog-basic',
            label: 'Basic',
            description: 'ConfirmDialog renders what ConfirmationService is asked to confirm; the service is provided by the component that owns the dialog.',
            load: () => import('./confirmdialog/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    paginator: [
        {
            id: 'paginator-basic',
            label: 'Basic',
            description: 'Paginator reports the page it moved to; the caller owns first and rows.',
            load: () => import('./paginator/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'paginator-rowsperpage',
            label: 'Rows per page',
            description: 'rowsPerPageOptions adds the control that changes the page size.',
            load: () => import('./paginator/rowsperpage-doc').then((m) => m.RowsPerPageDoc)
        }
    ],
    timeline: [
        {
            id: 'timeline-basic',
            label: 'Basic',
            description: 'Timeline lays out a list of events, with the content slot rendering each one.',
            load: () => import('./timeline/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'timeline-horizontal',
            label: 'Horizontal',
            description: 'Layout switches the axis; align decides which side the content sits on.',
            load: () => import('./timeline/horizontal-doc').then((m) => m.HorizontalDoc)
        },
        {
            id: 'timeline-opposite',
            label: 'Opposite',
            description: 'The opposite slot fills the other side of the axis.',
            load: () => import('./timeline/opposite-doc').then((m) => m.OppositeDoc)
        }
    ],
    autofocus: [
        {
            id: 'autofocus-basic',
            label: 'Basic',
            description: 'aglAutoFocus puts the cursor in a field as soon as it renders.',
            load: () => import('./autofocus/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    focustrap: [
        {
            id: 'focustrap-basic',
            label: 'Basic',
            description: 'aglFocusTrap keeps keyboard focus inside its element, which is what makes a dialog usable without a mouse.',
            load: () => import('./focustrap/basic-doc').then((m) => m.FocusTrapDoc)
        }
    ],
    bind: [
        {
            id: 'bind-basic',
            label: 'Basic',
            description: 'aglBind applies a whole object of attributes in one binding.',
            load: () => import('./bind/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    icons: [
        {
            id: 'icons-basic',
            label: 'Basic',
            description: 'The icon set the library uses internally, addressed by a data attribute so no icon font is required.',
            load: () => import('./icons/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'icons-spin',
            label: 'Spin',
            description: 'Any icon can spin, which is how the loading states are drawn.',
            load: () => import('./icons/spin-doc').then((m) => m.SpinDoc)
        }
    ],
    overlay: [
        {
            id: 'overlay-basic',
            label: 'Basic',
            description: 'Overlay is the positioning primitive that select, popover and the menus are built on.',
            load: () => import('./overlay/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    scroller: [
        {
            id: 'scroller-basic',
            label: 'Basic',
            description: 'Ten thousand rows, of which only the visible ones are in the DOM.',
            load: () => import('./scroller/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'scroller-horizontal',
            label: 'Horizontal',
            description: 'Orientation switches the axis being virtualised.',
            load: () => import('./scroller/horizontal-doc').then((m) => m.HorizontalDoc)
        }
    ],
    fileupload: [
        {
            id: 'fileupload-basic',
            label: 'Basic',
            description: 'Basic mode is a single choose control; customUpload hands the files to your own code instead of posting them.',
            load: () => import('./fileupload/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'fileupload-advanced',
            label: 'Advanced',
            description: 'The full control adds drag and drop, a file list and progress.',
            load: () => import('./fileupload/advanced-doc').then((m) => m.AdvancedDoc)
        },
        {
            id: 'fileupload-icons',
            label: 'Icons',
            description: 'chooseIcon, uploadIcon and cancelIcon put an icon class of your own on each button. In basic mode the one button shows uploadIcon once a file is chosen. The icons are decorative: each button is named by its label.',
            load: () => import('./fileupload/icons-doc').then((m) => m.IconsDoc)
        }
    ],
    chart: [
        {
            id: 'chart-basic',
            label: 'Basic',
            description: 'Chart wraps Chart.js: type, data and options are passed straight through.',
            load: () => import('./chart/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'chart-doughnut',
            label: 'Doughnut',
            description: 'The same component draws every Chart.js type.',
            load: () => import('./chart/doughnut-doc').then((m) => m.DoughnutDoc)
        }
    ],
    table: [
        {
            id: 'table-basic',
            label: 'Basic',
            description: 'Table renders rows through the body slot, so the markup of a row stays yours.',
            load: () => import('./table/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'table-paginator',
            label: 'Paginator',
            description: 'Setting paginator and rows is enough; the control appears and drives the page.',
            load: () => import('./table/paginator-doc').then((m) => m.PaginatorDoc)
        },
        {
            id: 'table-sort',
            label: 'Sort',
            description: 'aglSortableColumn makes a header sortable, and agl-sortIcon shows which way.',
            load: () => import('./table/sort-doc').then((m) => m.SortDoc)
        },
        {
            id: 'table-globalfilter',
            label: 'Global filter',
            description: 'globalFilterFields names the fields a search looks in, and filterGlobal on the table runs it from a field of your own, here a labelled search box in the caption slot. The rows follow 300 ms after the last key, and the emptymessage slot says when none match.',
            load: () => import('./table/globalfilter-doc').then((m) => m.GlobalFilterDoc)
        },
        {
            id: 'table-columnfilter',
            label: 'Column filter',
            description: 'agl-columnFilter with display set to menu puts a filter button in a header. Enter opens the menu with focus inside it, and Enter in its field applies the filter. Apply, Clear and Escape close the menu with focus back on the button, and ariaLabel names both the menu and its field.',
            load: () => import('./table/columnfilter-doc').then((m) => m.ColumnFilterDoc)
        },
        {
            id: 'table-selection',
            label: 'Selection',
            description: 'Selection is two-way bound, and aglSelectableRow marks what can be selected. A click, Enter or Space selects a row, and the arrow keys move between rows. With aglSelectableRowIndex set, the selected row is their one tab stop.',
            load: () => import('./table/selection-doc').then((m) => m.SelectionDoc)
        },
        {
            id: 'table-radioselection',
            label: 'Radio selection',
            description: 'agl-tableRadioButton puts a radio in each row for a single selection, named by its ariaLabel. Given the same name, the radios form one group, as any radio group does: Tab reaches it once, at the chosen radio when there is one, and the arrow keys move the choice, which the selection follows.',
            load: () => import('./table/radioselection-doc').then((m) => m.RadioSelectionDoc)
        },
        {
            id: 'table-rowexpansion',
            label: 'Row expansion',
            description: 'aglRowToggler on a button shows or hides the details of a row, drawn by the expandedrow slot, and the body slot reads which rows are open from expanded. The button says so with aria-expanded, Enter or Space toggles it as a click does, and focus stays on it. Rows are told apart by dataKey.',
            load: () => import('./table/rowexpansion-doc').then((m) => m.RowExpansionDoc)
        },
        {
            id: 'table-checkboxselection',
            label: 'Checkbox selection',
            description: 'agl-tableCheckbox puts a checkbox in each row and agl-tableHeaderCheckbox one in the header that checks every row. Each is named for its state, "Row Selected" or "Row Unselected" and "All items selected" or "All items unselected", and the names change with it. The checkboxes are in the tab order, so Tab reaches them and Space checks them.',
            load: () => import('./table/checkboxselection-doc').then((m) => m.CheckboxSelectionDoc)
        },
        {
            id: 'table-lazy',
            label: 'Lazy loading',
            description: 'With lazy set, the table shows what value holds and asks for the rest: onLazyLoad gives first and rows for each page, here served by a stand-in for a server after 300 ms, and totalRecords sizes the paginator. loading covers the rows while a page loads, and focus stays in the paginator.',
            load: () => import('./table/lazy-doc').then((m) => m.LazyDoc)
        },
        {
            id: 'table-reordercolumns',
            label: 'Column reordering',
            description: 'With reorderableColumns, a header with aglReorderableColumn can be dragged onto another, and onColReorder reports the new order. Dragging is the only way: no key moves a column, so where the order matters, offer another way, as the next demo does for rows.',
            load: () => import('./table/reordercolumns-doc').then((m) => m.ReorderColumnsDoc)
        },
        {
            id: 'table-reorderrows',
            label: 'Row reordering',
            description: 'aglReorderableRow, with aglReorderableRowHandle on a cell, lets a row be dragged to a new place, and onRowReorder reports it. No key moves a row, so each row here also has Move up and Move down buttons that reorder value, and focus stays on the moved row (WCAG 2.1.1).',
            load: () => import('./table/reorderrows-doc').then((m) => m.ReorderRowsDoc)
        },
        {
            id: 'table-rowfields',
            label: 'Fields in a selectable row',
            description: 'A field or a button inside an aglSelectableRow keeps its own keys: the arrows, Home, End and Ctrl+A stay in the note, and Space presses the button. On the row itself, Space and Enter select it and the arrows move between rows.',
            load: () => import('./table/rowfields-doc').then((m) => m.RowFieldsDoc)
        },
        {
            id: 'table-celledit',
            label: 'Cell editing',
            description: 'aglEditableColumn opens a cell editor on a click, or on Enter or F2 once Tab has reached the cell. Enter closes it and keeps what was typed (onEditComplete); Escape closes it and puts back the value the row had (onEditCancel). Both put focus back on the cell.',
            load: () => import('./table/celledit-doc').then((m) => m.CellEditDoc)
        },
        {
            id: 'table-doubleclick',
            label: 'Double-click selection',
            description: 'aglSelectableRowDblClick selects a row on a double click, or on Enter or Space once the row has focus. The arrow keys move between rows, and with aglSelectableRowIndex set, the selected row is their one tab stop.',
            load: () => import('./table/doubleclick-doc').then((m) => m.DoubleClickDoc)
        },
        {
            id: 'table-resize',
            label: 'Column resizing',
            description: 'With resizableColumns, aglResizableColumn adds a resizer to a header: drag it, or Tab to it and press ArrowRight or ArrowLeft to change the width by 10 pixels. In the default fit mode, the next column gives or takes the difference, so the last column shows no resizer.',
            load: () => import('./table/resize-doc').then((m) => m.ResizeDoc)
        }
    ],
    treetable: [
        {
            id: 'treetable-basic',
            label: 'Basic',
            description: 'TreeTable is Table over a TreeNode hierarchy, with a toggler for each branch.',
            load: () => import('./treetable/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'treetable-checkboxselection',
            label: 'Checkbox selection',
            description: 'With selectionMode set to checkbox and selectionKeys bound, agl-treeTableCheckbox puts a checkbox in each row, named "Row Selected" or "Row Unselected" for its state. Checking a branch checks its children, a branch with only some of them checked shows as mixed, and Space or Enter on the focused row checks it as a click does. The checkboxes stay out of the tab order, so the rows are one tab stop for the whole table.',
            load: () => import('./treetable/checkboxselection-doc').then((m) => m.CheckboxSelectionDoc)
        },
        {
            id: 'treetable-celledit',
            label: 'Cell editing',
            description: 'ttEditableColumn works the same way: a click, or Enter or F2 on the focused cell, opens the editor; Enter keeps what was typed, Escape puts back the value the row had, and both put focus back on the cell.',
            load: () => import('./treetable/celledit-doc').then((m) => m.CellEditDoc)
        },
        {
            id: 'treetable-doubleclick',
            label: 'Double-click selection',
            description: 'ttSelectableRowDblClick selects a row on a double click, or on Enter or Space on the focused row; ttRow puts the rows in the tab order and moves between them with the arrow keys.',
            load: () => import('./treetable/doubleclick-doc').then((m) => m.DoubleClickDoc)
        },
        {
            id: 'treetable-rowfields',
            label: 'Fields in a selectable row',
            description: 'A field or a button inside a ttSelectableRow keeps Space and Enter: a space goes into the note, and the button is pressed. On the row itself, Space and Enter select it.',
            load: () => import('./treetable/rowfields-doc').then((m) => m.RowFieldsDoc)
        },
        {
            id: 'treetable-resize',
            label: 'Column resizing',
            description: 'ttResizableColumn does the same for TreeTable. With columnResizeMode set to expand, the table grows or shrinks instead, so the last column has a resizer too.',
            load: () => import('./treetable/resize-doc').then((m) => m.ResizeDoc)
        }
    ],
    floatlabel: [
        {
            id: 'floatlabel-basic',
            label: 'Basic',
            description: 'The label stands in the empty field and goes up when the field is used or holds something. It is a real label: its for is the id of the field.',
            load: () => import('./floatlabel/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'floatlabel-variants',
            label: 'Variants',
            description: 'over puts the label above the field, in inside its upper edge and on across its border.',
            load: () => import('./floatlabel/variants-doc').then((m) => m.VariantsDoc)
        },
        {
            id: 'floatlabel-fields',
            label: 'Other fields',
            description: 'Components take the id of their field as inputId, for the label to point at.',
            load: () => import('./floatlabel/fields-doc').then((m) => m.FieldsDoc)
        }
    ],
    toolbar: [
        {
            id: 'toolbar-basic',
            label: 'Basic',
            description: 'A bar with room for actions at its start, in its center and at its end, each in a template of that name. On a narrow screen the parts go to the next line. Give it a name with aria-label.',
            load: () => import('./toolbar/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    buttongroup: [
        {
            id: 'buttongroup-basic',
            label: 'Basic',
            description: 'Buttons that belong together are joined into one. Give the group a name with aria-label.',
            load: () => import('./buttongroup/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'buttongroup-split',
            label: 'Outlined and split',
            description: 'It takes buttons of every severity and variant, the directive on a native button and a split button too.',
            load: () => import('./buttongroup/split-doc').then((m) => m.SplitDoc)
        }
    ],
    overlaybadge: [
        {
            id: 'overlaybadge-basic',
            label: 'Basic',
            description: 'A badge pinned to the corner of what it holds. Without a value it is a dot.',
            load: () => import('./overlaybadge/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'overlaybadge-button',
            label: 'On a button',
            description: 'A number says little without its word: put it into the name of the button. badgeSize changes the size and badgeDisabled hides the badge.',
            load: () => import('./overlaybadge/button-doc').then((m) => m.ButtonDoc)
        }
    ],
    fieldset: [
        {
            id: 'fieldset-basic',
            label: 'Basic',
            description: 'Fields that belong together under one name. It is a fieldset of the browser, so a screen reader says the legend with each field.',
            load: () => import('./fieldset/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'fieldset-toggleable',
            label: 'Toggleable',
            description: 'With toggleable the legend is a button that closes and opens it. Bind [(collapsed)] to read the state from the page, or to change it from there.',
            load: () => import('./fieldset/toggleable-doc').then((m) => m.ToggleableDoc)
        },
        {
            id: 'fieldset-template',
            label: 'Template',
            description: 'The header template takes the place of the text of the legend.',
            load: () => import('./fieldset/template-doc').then((m) => m.TemplateDoc)
        }
    ],
    rating: [
        {
            id: 'rating-basic',
            label: 'Basic',
            description: 'Stars from one to five. Pressing the chosen star again, or Space on it, takes the rating back. Give it a name with aria-label.',
            load: () => import('./rating/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'rating-stars',
            label: 'Number of stars',
            description: 'stars says how many there are.',
            load: () => import('./rating/stars-doc').then((m) => m.StarsDoc)
        },
        {
            id: 'rating-icons',
            label: 'Icons',
            description: 'iconOnClass and iconOffClass name other icons. For anything else there are the templates onicon and officon.',
            load: () => import('./rating/icons-doc').then((m) => m.IconsDoc)
        },
        {
            id: 'rating-readonly',
            label: 'Read only and disabled',
            description: 'readonly shows a rating that cannot be changed and can still be read with the keyboard. disabled takes it out of use.',
            load: () => import('./rating/readonly-doc').then((m) => m.ReadonlyDoc)
        }
    ],
    keyfilter: [
        {
            id: 'keyfilter-names',
            label: 'By name',
            description: 'What does not fit is kept out of the field, typed or pasted. The names are pint, int, pnum, num, money, hex, email, alpha and alphanum.',
            load: () => import('./keyfilter/names-doc').then((m) => m.NamesDoc)
        },
        {
            id: 'keyfilter-pattern',
            label: 'Your own pattern',
            description: 'A pattern between ^ and $ is held against the whole text, any other against each character.',
            load: () => import('./keyfilter/pattern-doc').then((m) => m.PatternDoc)
        },
        {
            id: 'keyfilter-validate',
            label: 'Only validate',
            description: 'With aglValidateOnly everything gets in, and the control is invalid as long as the text does not fit.',
            load: () => import('./keyfilter/validate-doc').then((m) => m.ValidateDoc)
        }
    ],
    scrolltop: [
        {
            id: 'scrolltop-element',
            label: 'In an element',
            description: 'With target set to parent it watches the element it stands in. threshold says how far down it comes into sight.',
            load: () => import('./scrolltop/element-doc').then((m) => m.ElementDoc)
        }
    ],
    inplace: [
        {
            id: 'inplace-basic',
            label: 'Basic',
            description: 'A value that turns into its field when it is pressed. Focus goes into the field, and back to the value when the field is closed.',
            load: () => import('./inplace/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'inplace-active',
            label: 'From the page',
            description: 'Bind [(active)] to open it, close it or read its state from the page.',
            load: () => import('./inplace/active-doc').then((m) => m.ActiveDoc)
        }
    ],
    blockui: [
        {
            id: 'blockui-component',
            label: 'A component',
            description: 'Covers a part of the page while it is busy. What is under it takes neither the pointer nor the keyboard, and gets focus back afterwards. The target is a component that can be blocked, like a panel, a table or a toolbar.',
            load: () => import('./blockui/component-doc').then((m) => m.ComponentDoc)
        },
        {
            id: 'blockui-page',
            label: 'The page',
            description: 'Without a target it covers the whole page.',
            load: () => import('./blockui/page-doc').then((m) => m.PageDoc)
        }
    ],
    classnames: [
        {
            id: 'classnames-basic',
            label: 'Basic',
            description: 'Takes classes as text, as a list and as an object that says which of them are on.',
            load: () => import('./classnames/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    styleclass: [
        {
            id: 'styleclass-menu',
            label: 'Show and hide',
            description: 'aglStyleClass names an element, @next for the one after this, and a click takes a class off it and puts it on again. With hideOnOutsideClick and hideOnEscape it closes like a menu.',
            load: () => import('./styleclass/menu-doc').then((m) => m.MenuDoc)
        },
        {
            id: 'styleclass-toggle',
            label: 'One class',
            description: 'toggleClass puts a class on the element and takes it off with the next click.',
            load: () => import('./styleclass/toggle-doc').then((m) => m.ToggleDoc)
        }
    ],
    animateonscroll: [
        {
            id: 'animateonscroll-basic',
            label: 'Basic',
            description: 'The element comes with the animation of enterClass when it is scrolled into sight. With reduced motion in the system it is simply there.',
            load: () => import('./animateonscroll/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    imagecompare: [
        {
            id: 'imagecompare-basic',
            label: 'Basic',
            description: 'Two images of the same size in the templates left and right. The handle is a slider: drag it, or use the arrow keys.',
            load: () => import('./imagecompare/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    metergroup: [
        {
            id: 'metergroup-basic',
            label: 'Basic',
            description: 'The parts of a whole on one bar, with a list of them under it. The whole goes from min to max, 0 to 100 by default.',
            load: () => import('./metergroup/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'metergroup-list',
            label: 'The list',
            description: 'labelPosition puts it over the bar, labelOrientation one part under the other, and an icon takes the place of the dot.',
            load: () => import('./metergroup/list-doc').then((m) => m.ListDoc)
        },
        {
            id: 'metergroup-vertical',
            label: 'Upright',
            description: 'With orientation vertical the bar is as high as the component.',
            load: () => import('./metergroup/vertical-doc').then((m) => m.VerticalDoc)
        }
    ],
    inputotp: [
        {
            id: 'inputotp-basic',
            label: 'Basic',
            description: 'One field for each character of a code. It can be typed, pasted into any of them, and taken over from a message by a phone.',
            load: () => import('./inputotp/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'inputotp-mask',
            label: 'Hidden',
            description: 'mask hides the characters.',
            load: () => import('./inputotp/mask-doc').then((m) => m.MaskDoc)
        },
        {
            id: 'inputotp-sizes',
            label: 'Sizes',
            description: 'small and large, like the text field.',
            load: () => import('./inputotp/sizes-doc').then((m) => m.SizesDoc)
        }
    ],
    knob: [
        {
            id: 'knob-basic',
            label: 'Basic',
            description: 'A number on a dial. Turn it with the mouse or a finger, or use the arrow keys.',
            load: () => import('./knob/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'knob-range',
            label: 'Range and step',
            description: 'min, max and step say which numbers there are, and valueTemplate how the number is written. The colored part begins at zero.',
            load: () => import('./knob/range-doc').then((m) => m.RangeDoc)
        },
        {
            id: 'knob-state',
            label: 'Only to be read',
            description: 'readonly shows the number without a way to change it, disabled takes the dial out of use.',
            load: () => import('./knob/state-doc').then((m) => m.StateDoc)
        }
    ],
    terminal: [
        {
            id: 'terminal-basic',
            label: 'Basic',
            description: 'Each command goes through TerminalService to the application, which sends the answer back. Type date or hello.',
            load: () => import('./terminal/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    scrollpanel: [
        {
            id: 'scrollpanel-basic',
            label: 'Basic',
            description: 'Scrolls with narrow bars that lie over the content and show themselves when they are needed. Wheel, touch and keys work as in every element that scrolls.',
            load: () => import('./scrollpanel/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'scrollpanel-max',
            label: 'As high as its content',
            description: 'With maxHeight it grows with the content and scrolls from there on.',
            load: () => import('./scrollpanel/max-doc').then((m) => m.MaxDoc)
        }
    ],
    splitter: [
        {
            id: 'splitter-basic',
            label: 'Basic',
            description: 'A panel for each template with the name panel, and a line between two of them that can be dragged, or moved with the arrow keys. panelSizes are percentages, minSizes says how small a panel may get.',
            load: () => import('./splitter/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'splitter-nested',
            label: 'One in another',
            description: 'A splitter in a panel divides it again. layout vertical puts its panels one under the other.',
            load: () => import('./splitter/nested-doc').then((m) => m.NestedDoc)
        },
        {
            id: 'splitter-state',
            label: 'Remembered',
            description: 'With a stateKey the sizes are kept for the session, or with stateStorage local for the next visit.',
            load: () => import('./splitter/state-doc').then((m) => m.StateDoc)
        }
    ],
    organizationchart: [
        {
            id: 'organizationchart-basic',
            label: 'Basic',
            description: 'The first node, with what belongs to it as children. expanded says which nodes show them.',
            load: () => import('./organizationchart/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'organizationchart-selection',
            label: 'Selection',
            description: 'With selectionMode a click, or Enter, selects a node. The arrow keys go from one to the next.',
            load: () => import('./organizationchart/selection-doc').then((m) => m.SelectionDoc)
        },
        {
            id: 'organizationchart-template',
            label: 'Your own nodes',
            description: 'The template node draws each of them.',
            load: () => import('./organizationchart/template-doc').then((m) => m.TemplateDoc)
        }
    ],
    dock: [
        {
            id: 'dock-basic',
            label: 'Basic',
            description: 'Items with a picture at an edge of their container. The label of an item is what a screen reader says; tooltipOptions shows it too.',
            load: () => import('./dock/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'dock-position',
            label: 'At a side',
            description: 'position puts it at the top, the bottom, the left or the right.',
            load: () => import('./dock/position-doc').then((m) => m.PositionDoc)
        }
    ],
    dataview: [
        {
            id: 'dataview-basic',
            label: 'List and grid',
            description: 'The template list or grid gets the records of the page and draws them. layout says which of the two.',
            load: () => import('./dataview/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'dataview-pages',
            label: 'Pages, order and search',
            description: 'paginator and rows turn the list into pages, sortField and sortOrder put it in order, and filter finds a text in the filterBy fields.',
            load: () => import('./dataview/pages-doc').then((m) => m.PagesDoc)
        }
    ],
    confirmpopup: [
        {
            id: 'confirmpopup-basic',
            label: 'Basic',
            description: 'ConfirmationService asks the question beside the element it is about. The button that accepts has the focus, Escape rejects, and a click outside leaves it open to another time.',
            load: () => import('./confirmpopup/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'confirmpopup-headless',
            label: 'Your own content',
            description: 'The template headless replaces everything in the popup. onAccept and onReject answer and close it.',
            load: () => import('./confirmpopup/headless-doc').then((m) => m.HeadlessDoc)
        }
    ],
    image: [
        {
            id: 'image-preview',
            label: 'Preview',
            description: 'With preview the image opens over the page, where it can be turned and made larger. alt names the image, the button on it and the layer.',
            load: () => import('./image/preview-doc').then((m) => m.PreviewDoc)
        },
        {
            id: 'image-indicator',
            label: 'What lies on it',
            description: 'The template indicator takes the place of the eye.',
            load: () => import('./image/indicator-doc').then((m) => m.IndicatorDoc)
        }
    ],
    speeddial: [
        {
            id: 'speeddial-basic',
            label: 'Basic',
            description: 'A round button that opens a few actions. direction says to which side. Put it where it belongs with style, and give it an ariaLabel.',
            load: () => import('./speeddial/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'speeddial-shapes',
            label: 'Circles',
            description: 'type lays the actions on a circle, on half of one or on a quarter, with radius in pixels.',
            load: () => import('./speeddial/shapes-doc').then((m) => m.ShapesDoc)
        }
    ],
    steps: [
        {
            id: 'steps-basic',
            label: 'Where one is',
            description: 'By default the steps only show how far somebody is. Stepper also holds the content of the steps.',
            load: () => import('./steps/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'steps-interactive',
            label: 'Leading there',
            description: 'With readonly off a step can be chosen. It can also have a routerLink, a url or a command.',
            load: () => import('./steps/interactive-doc').then((m) => m.InteractiveDoc)
        }
    ],
    dragdrop: [
        {
            id: 'dragdrop-basic',
            label: 'Basic',
            description: 'What has aglDraggable can be dropped on an aglDroppable with the same scope. Not everybody can drag: here a button does the same.',
            load: () => import('./dragdrop/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    dynamicdialog: [
        {
            id: 'dynamicdialog-basic',
            label: 'Basic',
            description: 'DialogService opens a component of the application in a dialog. It gets its data from DynamicDialogConfig, and closes the dialog with an answer through DynamicDialogRef.',
            load: () => import('./dynamicdialog/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    autocomplete: [
        {
            id: 'autocomplete-basic',
            label: 'Basic',
            description: 'completeMethod asks for suggestions as somebody types, and they are shown once suggestions is another array. Text that is no suggestion is a value too.',
            load: () => import('./autocomplete/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'autocomplete-dropdown',
            label: 'With a button',
            description: 'dropdown shows all suggestions at a click, and forceSelection takes nothing but one of them.',
            load: () => import('./autocomplete/dropdown-doc').then((m) => m.DropdownDoc)
        },
        {
            id: 'autocomplete-multiple',
            label: 'Several values',
            description: 'With multiple each value is a chip in the field. The arrow keys go to the chips, and Backspace takes one out.',
            load: () => import('./autocomplete/multiple-doc').then((m) => m.MultipleDoc)
        },
        {
            id: 'autocomplete-words',
            label: 'Words of your own',
            description: 'Without typeahead there are no suggestions: Enter adds what was typed, and so does the separator.',
            load: () => import('./autocomplete/words-doc').then((m) => m.WordsDoc)
        }
    ],
    carousel: [
        {
            id: 'carousel-basic',
            label: 'Basic',
            description: 'Items a few at a time. numVisible says how many are seen, numScroll how many a button goes on by, and responsiveOptions gives other numbers for smaller screens.',
            load: () => import('./carousel/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'carousel-circular',
            label: 'Round and round',
            description: 'circular goes on from the last item to the first. autoplayInterval turns it by itself; it stops while somebody points at it, and for those who asked their system for less motion.',
            load: () => import('./carousel/circular-doc').then((m) => m.CircularDoc)
        }
    ],
    cascadeselect: [
        {
            id: 'cascadeselect-basic',
            label: 'Basic',
            description: 'Options in groups, each list beside the one before it. optionGroupChildren names the field of each level with what belongs to it.',
            load: () => import('./cascadeselect/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'cascadeselect-template',
            label: 'Your own options',
            description: 'The template option draws an option or a group, and value what is chosen.',
            load: () => import('./cascadeselect/template-doc').then((m) => m.TemplateDoc)
        }
    ],
    contextmenu: [
        {
            id: 'contextmenu-basic',
            label: 'Basic',
            description: 'A menu at the pointer, over the element of target: with the right button, with the menu key, or with a finger that stays.',
            load: () => import('./contextmenu/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'contextmenu-table',
            label: 'On the rows of a table',
            description: 'A table shows the menu of its contextMenu for the row under the pointer, and contextMenuSelection is that row.',
            load: () => import('./contextmenu/table-doc').then((m) => m.TableDoc)
        }
    ],
    galleria: [
        {
            id: 'galleria-basic',
            label: 'Basic',
            description: 'One picture at a time, with small ones to choose from. The template item draws the large one and thumbnail the small ones.',
            load: () => import('./galleria/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'galleria-full',
            label: 'Over the page',
            description: 'fullScreen lies over the page while visible is set. Escape closes it, and the focus goes back to where it was.',
            load: () => import('./galleria/full-doc').then((m) => m.FullDoc)
        }
    ],
    inputmask: [
        {
            id: 'inputmask-basic',
            label: 'Basic',
            description: 'mask says what goes where: 9 is a digit, a is a letter and * is either. The rest stands there by itself.',
            load: () => import('./inputmask/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'inputmask-optional',
            label: 'What need not be there',
            description: 'What stands after a question mark can be left out, and slotChar is seen in an empty place.',
            load: () => import('./inputmask/optional-doc').then((m) => m.OptionalDoc)
        },
        {
            id: 'inputmask-directive',
            label: 'In a field of your own',
            description: 'The directive aglInputMask does the same in any text field.',
            load: () => import('./inputmask/directive-doc').then((m) => m.DirectiveDoc)
        }
    ],
    megamenu: [
        {
            id: 'megamenu-basic',
            label: 'Basic',
            description: 'A bar whose menus have columns. items of an entry is a list of columns, and each column a list of groups.',
            load: () => import('./megamenu/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'megamenu-vertical',
            label: 'Beside the page',
            description: 'With orientation vertical the entries are under one another, and the columns open beside them.',
            load: () => import('./megamenu/vertical-doc').then((m) => m.VerticalDoc)
        }
    ],
    menubar: [
        {
            id: 'menubar-basic',
            label: 'Basic',
            description: 'The menu of an application, across its top. On a small screen it is a button that opens the whole menu.',
            load: () => import('./menubar/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'menubar-ends',
            label: 'What stands beside the items',
            description: 'The templates start and end put something before and after them.',
            load: () => import('./menubar/ends-doc').then((m) => m.EndsDoc)
        }
    ],
    panelmenu: [
        {
            id: 'panelmenu-basic',
            label: 'Basic',
            description: 'A menu at the side of a page, whose panels open under their names. With multiple more than one can be open.',
            load: () => import('./panelmenu/basic-doc').then((m) => m.BasicDoc)
        }
    ],
    tree: [
        {
            id: 'tree-basic',
            label: 'Basic',
            description: 'Nodes with nodes in them. A click on the arrow opens one, and so does the right arrow key.',
            load: () => import('./tree/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'tree-checkbox',
            label: 'Selection',
            description: 'selectionMode is single, multiple or checkbox. With checkbox a node takes those in it along, and shows when only some of them are chosen.',
            load: () => import('./tree/checkbox-doc').then((m) => m.CheckboxDoc)
        },
        {
            id: 'tree-filter',
            label: 'Search',
            description: 'filter puts a search field over the nodes. What is found stays in its place, under the nodes that lead to it.',
            load: () => import('./tree/filter-doc').then((m) => m.FilterDoc)
        },
        {
            id: 'tree-drag',
            label: 'Drag and drop',
            description: 'Nodes can be put into others, or between them. The provider TreeDragDropService is what trees use to give them to one another.',
            load: () => import('./tree/drag-doc').then((m) => m.DragDoc)
        }
    ],
    treeselect: [
        {
            id: 'treeselect-basic',
            label: 'Basic',
            description: 'A field with a tree in its panel.',
            load: () => import('./treeselect/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'treeselect-checkbox',
            label: 'Several folders',
            description: 'With selectionMode checkbox more than one can be chosen, and display chip shows each in the field.',
            load: () => import('./treeselect/checkbox-doc').then((m) => m.CheckboxDoc)
        }
    ],
    editor: [
        {
            id: 'editor-basic',
            label: 'Basic',
            description: 'A field for text with formats, built on Quill, which the application installs: npm install quill. The value is HTML, and null when it is empty.',
            load: () => import('./editor/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'editor-toolbar',
            label: 'Toolbar',
            description: 'The template header has the controls that Quill knows by their class, each with a name. formats says what the text may have: what is pasted loses the rest.',
            load: () => import('./editor/toolbar-doc').then((m) => m.ToolbarDoc)
        },
        {
            id: 'editor-form',
            label: 'Form',
            description: 'In a form it is a field like the others: touched when focus leaves it, and marked when it is invalid.',
            load: () => import('./editor/form-doc').then((m) => m.FormDoc)
        },
        {
            id: 'editor-readonly',
            label: 'Read only',
            description: 'With readonly the text is shown and cannot be changed. modules has the options of Quill, and toolbar: false leaves the toolbar out.',
            load: () => import('./editor/readonly-doc').then((m) => m.ReadonlyDoc)
        }
    ],
    listbox: [
        {
            id: 'listbox-basic',
            label: 'Basic',
            description: 'Options that are all in the page, to choose one of. It is one stop for Tab, and the arrow keys go through the options.',
            load: () => import('./listbox/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'listbox-multiple',
            label: 'Several',
            description: 'With multiple more than one can be chosen, and Shift with an arrow key takes all on the way. checkbox shows a box in each, and filter a field that narrows them down.',
            load: () => import('./listbox/multiple-doc').then((m) => m.MultipleDoc)
        },
        {
            id: 'listbox-group',
            label: 'Groups',
            description: 'With group the options are in groups, with a name over each. optionDisabled names the field that puts one out of use.',
            load: () => import('./listbox/group-doc').then((m) => m.GroupDoc)
        },
        {
            id: 'listbox-drag',
            label: 'Drag and drop',
            description: 'With dragdrop an option goes to another place, by dragging or with Alt and an arrow key. Lists with the same dropScope give them to one another, and onDrop has the options of both.',
            load: () => import('./listbox/drag-doc').then((m) => m.DragDoc)
        }
    ],
    orderlist: [
        {
            id: 'orderlist-basic',
            label: 'Basic',
            description: 'Items to put in an order, with the buttons for what is chosen, or by dragging.',
            load: () => import('./orderlist/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'orderlist-template',
            label: 'Search and content',
            description: 'filterBy names the fields that are searched: a move goes past what is seen then. The template item draws an item, and optionLabel names it for a screen reader.',
            load: () => import('./orderlist/template-doc').then((m) => m.TemplateDoc)
        }
    ],
    picklist: [
        {
            id: 'picklist-basic',
            label: 'Basic',
            description: 'Items that go from one list to the other: with the buttons, with a double click, or by dragging.',
            load: () => import('./picklist/basic-doc').then((m) => m.BasicDoc)
        },
        {
            id: 'picklist-filter',
            label: 'Search and order',
            description: 'Each list has a field with filterBy, and buttons for its order. sourceOptionDisabled names the field that keeps an item where it is.',
            load: () => import('./picklist/filter-doc').then((m) => m.FilterDoc)
        }
    ]
};
