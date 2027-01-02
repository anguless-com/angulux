/*
 * The rules for what is written in the editor, and the shape of the toolbar, follow the "Snow" style sheet of Quill 2
 * (https://quilljs.com): Copyright (c) 2017-2024 Slab, (c) 2014 Jason Chen, (c) 2013 salesforce.com, BSD-3-Clause.
 * The text of that licence is in the LICENSE of this package.
 */
export const style = /*css*/ `
    .p-editor {
        display: block;
    }

    /* The toolbar. The classes ql-* are those that Quill looks for, or puts there itself. */
    .p-editor-toolbar {
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 15px;
        padding: 8px;
        font-size: 14px;
        font-weight: 500;
        color: dt('editor.toolbar.item.color');
        background: dt('editor.toolbar.background');
        border: 1px solid dt('editor.toolbar.border.color');
        border-start-start-radius: dt('editor.toolbar.border.radius');
        border-start-end-radius: dt('editor.toolbar.border.radius');
    }
    .p-editor-toolbar .ql-formats {
        display: inline-flex;
        flex-wrap: wrap;
    }

    /* Until Quill is there its controls are not drawn, and take the room that they will take. */
    .p-editor-toolbar:not(.ql-toolbar) [class*='ql-'] {
        visibility: hidden;
    }
    .p-editor-toolbar select[class*='ql-'] {
        box-sizing: border-box;
        width: 98px;
        height: 24px;
    }

    .p-editor-toolbar button[class*='ql-'] {
        display: inline-block;
        width: 28px;
        height: 24px;
        padding: 3px 5px;
        color: inherit;
        background: none;
        border: 0 none;
        border-radius: 3px;
        cursor: pointer;
    }
    .p-editor-toolbar button[class*='ql-'] svg {
        display: block;
        height: 100%;
    }
    .p-editor-toolbar input.ql-image[type='file'] {
        display: none;
    }
    .p-editor-toolbar :is(button[class*='ql-'], .ql-picker-label):is(:hover, :focus) {
        color: dt('editor.toolbar.item.hover.color');
    }
    .p-editor-toolbar :is(button.ql-active, .ql-picker-label.ql-active, .ql-expanded > .ql-picker-label) {
        color: dt('editor.toolbar.item.active.color');
    }
    .p-editor :is(button[class*='ql-'], .ql-picker-label, .ql-picker-item, .ql-tooltip a):focus-visible {
        outline: dt('focus.ring.width') dt('focus.ring.style') dt('focus.ring.color');
        outline-offset: dt('focus.ring.offset');
        box-shadow: dt('focus.ring.shadow');
    }

    /* The icons of Quill, in the color of the control. */
    .p-editor-toolbar .ql-stroke {
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 2;
    }
    .p-editor-toolbar .ql-stroke-miter {
        fill: none;
        stroke: currentColor;
        stroke-miterlimit: 10;
        stroke-width: 2;
    }
    .p-editor-toolbar :is(.ql-fill, .ql-stroke.ql-fill) {
        fill: currentColor;
    }
    .p-editor-toolbar .ql-empty {
        fill: none;
    }
    .p-editor-toolbar .ql-even {
        fill-rule: evenodd;
    }
    .p-editor-toolbar :is(.ql-thin, .ql-stroke.ql-thin) {
        stroke-width: 1;
    }
    .p-editor-toolbar .ql-transparent {
        opacity: 0.4;
    }
    .p-editor-toolbar .ql-direction svg:last-child,
    .p-editor-toolbar .ql-direction.ql-active svg:first-child {
        display: none;
    }
    .p-editor-toolbar .ql-direction.ql-active svg:last-child {
        display: inline;
    }

    .p-editor-toolbar .ql-picker {
        position: relative;
        box-sizing: border-box;
        height: 24px;
    }
    .p-editor-toolbar .ql-picker-label {
        position: relative;
        display: flex;
        box-sizing: border-box;
        height: 100%;
        align-items: center;
        justify-content: space-between;
        padding-inline: 8px 2px;
        border-radius: 3px;
        cursor: pointer;
    }
    .p-editor-toolbar .ql-picker-label svg {
        flex: none;
        width: 18px;
    }
    .p-editor-toolbar .ql-picker-options {
        position: absolute;
        top: 100%;
        z-index: 1;
        display: none;
        box-sizing: border-box;
        min-width: 100%;
        padding: dt('editor.overlay.padding');
        white-space: nowrap;
        color: dt('editor.overlay.color');
        background: dt('editor.overlay.background');
        border: 1px solid dt('editor.overlay.border.color');
        border-radius: dt('editor.overlay.border.radius');
        box-shadow: dt('editor.overlay.shadow');
    }
    .p-editor-toolbar .ql-expanded .ql-picker-options {
        display: block;
    }
    .p-editor-toolbar .ql-picker-item {
        display: block;
        padding: dt('editor.overlay.option.padding');
        color: dt('editor.overlay.option.color');
        border-radius: dt('editor.overlay.option.border.radius');
        cursor: pointer;
    }
    .p-editor-toolbar .ql-picker-item:is(:hover, :focus) {
        color: dt('editor.overlay.option.focus.color');
        background: dt('editor.overlay.option.focus.background');
    }
    .p-editor-toolbar .ql-picker-item.ql-selected {
        color: dt('editor.toolbar.item.active.color');
    }

    .p-editor-toolbar :is(.ql-header, .ql-size) {
        width: 120px;
    }
    .p-editor-toolbar .ql-font {
        width: 108px;
    }
    .p-editor-toolbar :is(.ql-header, .ql-size) :is(.ql-picker-label, .ql-picker-item)::before {
        content: 'Normal';
    }
    .p-editor-toolbar .ql-header [data-value='1']::before {
        content: 'Heading 1';
    }
    .p-editor-toolbar .ql-header [data-value='2']::before {
        content: 'Heading 2';
    }
    .p-editor-toolbar .ql-header [data-value='3']::before {
        content: 'Heading 3';
    }
    .p-editor-toolbar .ql-header [data-value='4']::before {
        content: 'Heading 4';
    }
    .p-editor-toolbar .ql-header [data-value='5']::before {
        content: 'Heading 5';
    }
    .p-editor-toolbar .ql-header [data-value='6']::before {
        content: 'Heading 6';
    }
    .p-editor-toolbar .ql-font :is(.ql-picker-label, .ql-picker-item)::before {
        content: 'Sans Serif';
    }
    .p-editor-toolbar .ql-font [data-value='serif']::before {
        content: 'Serif';
    }
    .p-editor-toolbar .ql-font [data-value='monospace']::before {
        content: 'Monospace';
    }
    .p-editor-toolbar .ql-size [data-value='small']::before {
        content: 'Small';
    }
    .p-editor-toolbar .ql-size [data-value='large']::before {
        content: 'Large';
    }
    .p-editor-toolbar .ql-size [data-value='huge']::before {
        content: 'Huge';
    }
    .p-editor-toolbar .ql-picker:is(.ql-header, .ql-font, .ql-size) [data-label]:not([data-label=''])::before {
        content: attr(data-label);
    }
    .p-editor-toolbar .ql-header .ql-picker-item[data-value]::before {
        font-weight: bold;
    }

    .p-editor-toolbar :is(.ql-color, .ql-background, .ql-align, .ql-icon-picker, .ql-color-picker) {
        width: 28px;
    }
    .p-editor-toolbar :is(.ql-icon-picker, .ql-color-picker) .ql-picker-label {
        padding: 2px 4px;
    }
    .p-editor-toolbar .ql-icon-picker .ql-picker-item {
        box-sizing: content-box;
        width: 18px;
        height: 18px;
        padding: 5px;
    }
    .p-editor-toolbar .ql-expanded.ql-color-picker .ql-picker-options {
        display: grid;
        grid-template-columns: repeat(7, 20px);
        gap: 4px;
        padding: 6px;
    }
    .p-editor-toolbar .ql-color-picker .ql-picker-item {
        width: 20px;
        height: 20px;
        padding: 0;
        border: 1px solid dt('editor.overlay.border.color');
        border-radius: 3px;
    }
    .p-editor-toolbar .ql-color-picker .ql-picker-item:is(:hover, .ql-selected) {
        border-color: dt('editor.toolbar.item.active.color');
    }
    .p-editor-toolbar .ql-color-picker .ql-picker-item.ql-selected {
        box-shadow: inset 0 0 0 2px dt('editor.overlay.background');
    }
    .p-editor-toolbar .ql-color-picker.ql-color .ql-picker-item:not([data-value]) {
        background: dt('editor.content.color');
    }
    .p-editor-toolbar .ql-color-picker.ql-background .ql-picker-item:not([data-value]) {
        background: dt('editor.content.background');
    }

    /* The box that the text is in. */
    .p-editor-content {
        position: relative;
        box-sizing: border-box;
        min-height: 4rem;
        font-family: inherit;
        font-size: dt('form.field.font.size', '1rem');
        color: dt('editor.content.color');
        background: dt('editor.content.background');
        border: 1px solid dt('editor.content.border.color');
        border-end-end-radius: dt('editor.content.border.radius');
        border-end-start-radius: dt('editor.content.border.radius');
    }
    .p-editor-toolbar + .p-editor-content {
        border-block-start: 0 none;
    }
    .p-editor-content:first-child {
        border-radius: dt('editor.content.border.radius');
    }
    .p-editor-content > .ql-editor {
        min-height: inherit;
        border-radius: inherit;
    }
    .p-editor-content > .ql-editor:focus {
        box-shadow: inset 0 0 0 1px dt('form.field.focus.border.color');
    }
    .p-editor-content > .ql-clipboard {
        position: absolute;
        top: 50%;
        inset-inline-start: -100000px;
        height: 1px;
        overflow-y: hidden;
    }
    .p-editor.p-invalid :is(.p-editor-toolbar, .p-editor-content) {
        border-color: dt('form.field.invalid.border.color');
    }

    .ql-editor {
        box-sizing: border-box;
        height: 100%;
        padding: 12px 15px;
        overflow-y: auto;
        line-height: 1.42;
        tab-size: 4;
        text-align: start;
        white-space: pre-wrap;
        overflow-wrap: break-word;
        outline: none;
        counter-reset: list-0 list-1 list-2 list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .p-editor-content > .ql-editor > * {
        cursor: text;
    }
    .ql-editor.ql-blank::before {
        position: absolute;
        inset-inline: 15px;
        color: dt('form.field.placeholder.color');
        content: attr(data-placeholder);
        pointer-events: none;
    }
    .ql-editor :is(p, ol, ul, pre, blockquote, h1, h2, h3, h4, h5, h6) {
        margin: 0;
        padding: 0;
    }
    .ql-editor :is(p, h1, h2, h3, h4, h5, h6) {
        counter-set: list-0 list-1 list-2 list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor :is(h1, h2, h3, h4, h5, h6) {
        font-weight: bold;
    }
    .ql-editor h1,
    .p-editor-toolbar .ql-header .ql-picker-item[data-value='1']::before {
        font-size: 2em;
    }
    .ql-editor h2,
    .p-editor-toolbar .ql-header .ql-picker-item[data-value='2']::before {
        font-size: 1.5em;
    }
    .ql-editor h3,
    .p-editor-toolbar .ql-header .ql-picker-item[data-value='3']::before {
        font-size: 1.17em;
    }
    .ql-editor h4,
    .p-editor-toolbar .ql-header .ql-picker-item[data-value='4']::before {
        font-size: 1em;
    }
    .ql-editor h5,
    .p-editor-toolbar .ql-header .ql-picker-item[data-value='5']::before {
        font-size: 0.83em;
    }
    .ql-editor h6,
    .p-editor-toolbar .ql-header .ql-picker-item[data-value='6']::before {
        font-size: 0.67em;
    }
    .ql-editor a {
        color: dt('primary.color');
        text-decoration: underline;
    }
    .ql-editor img {
        max-width: 100%;
    }
    .ql-editor blockquote {
        margin-block: 5px;
        padding-inline-start: 16px;
        border-inline-start: 4px solid dt('editor.content.border.color');
    }
    .ql-editor code {
        padding: 2px 4px;
        font-size: 85%;
        background: dt('content.hover.background');
        border-radius: 3px;
    }
    .ql-editor :is(.ql-code-block-container, pre) {
        margin-block: 5px;
        padding: 5px 10px;
        font-family: monospace;
        color: #f8f8f2;
        background: #23241f;
        border-radius: 3px;
    }
    .ql-editor table {
        border-collapse: collapse;
    }
    .ql-editor td {
        padding: 2px 5px;
        border: 1px solid dt('editor.content.border.color');
    }

    /* A list. While it is written, each line says what it is, and its mark is an element of Quill. */
    .ql-editor :is(ol, ul) {
        padding-inline-start: 1.5em;
    }
    .ql-editor ul {
        list-style: disc;
    }
    .ql-editor ol {
        list-style: decimal;
    }
    .ql-editor li {
        padding-inline-start: 1.5em;
    }
    .ql-editor li[data-list] {
        position: relative;
        list-style: none;
    }
    .ql-editor li > .ql-ui::before {
        display: inline-block;
        width: 1.2em;
        margin-inline: -1.5em 0.3em;
        text-align: end;
        white-space: nowrap;
    }
    .ql-editor li[data-list='bullet'] > .ql-ui::before {
        content: '\\2022';
    }
    .ql-editor li[data-list='checked'] > .ql-ui::before {
        content: '\\2611';
    }
    .ql-editor li[data-list='unchecked'] > .ql-ui::before {
        content: '\\2610';
    }
    .ql-container:not(.ql-disabled) li:is([data-list='checked'], [data-list='unchecked']) > .ql-ui {
        cursor: pointer;
    }
    .ql-editor li[data-list='ordered'] {
        counter-increment: list-0;
    }
    .ql-editor li[data-list='ordered'] > .ql-ui::before {
        content: counter(list-0, decimal) '. ';
    }
    .ql-editor li[data-list] {
        counter-set: list-1 list-2 list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-1 {
        counter-increment: list-1;
    }
    .ql-editor li[data-list='ordered'].ql-indent-1 > .ql-ui::before {
        content: counter(list-1, lower-alpha) '. ';
    }
    .ql-editor li[data-list].ql-indent-1 {
        counter-set: list-2 list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-2 {
        counter-increment: list-2;
    }
    .ql-editor li[data-list='ordered'].ql-indent-2 > .ql-ui::before {
        content: counter(list-2, lower-roman) '. ';
    }
    .ql-editor li[data-list].ql-indent-2 {
        counter-set: list-3 list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-3 {
        counter-increment: list-3;
    }
    .ql-editor li[data-list='ordered'].ql-indent-3 > .ql-ui::before {
        content: counter(list-3, decimal) '. ';
    }
    .ql-editor li[data-list].ql-indent-3 {
        counter-set: list-4 list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-4 {
        counter-increment: list-4;
    }
    .ql-editor li[data-list='ordered'].ql-indent-4 > .ql-ui::before {
        content: counter(list-4, lower-alpha) '. ';
    }
    .ql-editor li[data-list].ql-indent-4 {
        counter-set: list-5 list-6 list-7 list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-5 {
        counter-increment: list-5;
    }
    .ql-editor li[data-list='ordered'].ql-indent-5 > .ql-ui::before {
        content: counter(list-5, lower-roman) '. ';
    }
    .ql-editor li[data-list].ql-indent-5 {
        counter-set: list-6 list-7 list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-6 {
        counter-increment: list-6;
    }
    .ql-editor li[data-list='ordered'].ql-indent-6 > .ql-ui::before {
        content: counter(list-6, decimal) '. ';
    }
    .ql-editor li[data-list].ql-indent-6 {
        counter-set: list-7 list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-7 {
        counter-increment: list-7;
    }
    .ql-editor li[data-list='ordered'].ql-indent-7 > .ql-ui::before {
        content: counter(list-7, lower-alpha) '. ';
    }
    .ql-editor li[data-list].ql-indent-7 {
        counter-set: list-8 list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-8 {
        counter-increment: list-8;
    }
    .ql-editor li[data-list='ordered'].ql-indent-8 > .ql-ui::before {
        content: counter(list-8, lower-roman) '. ';
    }
    .ql-editor li[data-list].ql-indent-8 {
        counter-set: list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-9 {
        counter-increment: list-9;
    }
    .ql-editor li[data-list='ordered'].ql-indent-9 > .ql-ui::before {
        content: counter(list-9, decimal) '. ';
    }
    .ql-editor .ql-indent-1 {
        --p-editor-indent: 3em;
    }
    .ql-editor .ql-indent-2 {
        --p-editor-indent: 6em;
    }
    .ql-editor .ql-indent-3 {
        --p-editor-indent: 9em;
    }
    .ql-editor .ql-indent-4 {
        --p-editor-indent: 12em;
    }
    .ql-editor .ql-indent-5 {
        --p-editor-indent: 15em;
    }
    .ql-editor .ql-indent-6 {
        --p-editor-indent: 18em;
    }
    .ql-editor .ql-indent-7 {
        --p-editor-indent: 21em;
    }
    .ql-editor .ql-indent-8 {
        --p-editor-indent: 24em;
    }
    .ql-editor .ql-indent-9 {
        --p-editor-indent: 27em;
    }
    .ql-editor [class*='ql-indent-'] {
        padding-inline-start: var(--p-editor-indent);
    }
    .ql-editor li[class*='ql-indent-'] {
        padding-inline-start: calc(var(--p-editor-indent) + 1.5em);
    }

    /* The formats that Quill writes as a class. */
    .ql-editor .ql-video {
        display: block;
        max-width: 100%;
    }
    .ql-editor .ql-video.ql-align-center {
        margin: 0 auto;
    }
    .ql-editor .ql-video.ql-align-right {
        margin: 0 0 0 auto;
    }
    .ql-editor .ql-bg-black {
        background: #000;
    }
    .ql-editor .ql-bg-red {
        background: #e60000;
    }
    .ql-editor .ql-bg-orange {
        background: #f90;
    }
    .ql-editor .ql-bg-yellow {
        background: #ff0;
    }
    .ql-editor .ql-bg-green {
        background: #008a00;
    }
    .ql-editor .ql-bg-blue {
        background: #06c;
    }
    .ql-editor .ql-bg-purple {
        background: #93f;
    }
    .ql-editor .ql-color-red {
        color: #e60000;
    }
    .ql-editor .ql-color-orange {
        color: #f90;
    }
    .ql-editor .ql-color-yellow {
        color: #ff0;
    }
    .ql-editor .ql-color-green {
        color: #008a00;
    }
    .ql-editor .ql-color-blue {
        color: #06c;
    }
    .ql-editor .ql-color-purple {
        color: #93f;
    }
    .ql-editor .ql-color-white {
        color: #fff;
    }
    .ql-editor .ql-font-serif,
    .p-editor-toolbar .ql-font .ql-picker-item[data-value='serif']::before {
        font-family:
            Georgia,
            Times New Roman,
            serif;
    }
    .ql-editor .ql-font-monospace,
    .p-editor-toolbar .ql-font .ql-picker-item[data-value='monospace']::before {
        font-family:
            Monaco,
            Courier New,
            monospace;
    }
    .ql-editor .ql-size-small {
        font-size: 0.75em;
    }
    .ql-editor .ql-size-large {
        font-size: 1.5em;
    }
    .ql-editor .ql-size-huge {
        font-size: 2.5em;
    }
    .ql-editor .ql-direction-rtl {
        direction: rtl;
        text-align: inherit;
    }
    .ql-editor .ql-align-center {
        text-align: center;
    }
    .ql-editor .ql-align-justify {
        text-align: justify;
    }
    .ql-editor .ql-align-right {
        text-align: right;
    }

    /* What a link says when the caret is in it, and where its address is written. */
    .p-editor-content .ql-tooltip {
        position: absolute;
        z-index: 1;
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 12px;
        width: max-content;
        max-width: 100%;
        padding: 6px 12px;
        font-size: 14px;
        line-height: 24px;
        color: dt('editor.overlay.color');
        background: dt('editor.overlay.background');
        border: 1px solid dt('editor.overlay.border.color');
        border-radius: dt('editor.overlay.border.radius');
        box-shadow: dt('editor.overlay.shadow');
        transform: translateY(10px);
    }
    .p-editor-content .ql-tooltip.ql-flip {
        transform: translateY(-10px);
    }
    .p-editor-content :is(.ql-tooltip.ql-hidden, .ql-tooltip:not(.ql-editing) input, .ql-editing :is(.ql-preview, .ql-remove)) {
        display: none;
    }
    .p-editor-content .ql-tooltip::before {
        content: 'Visit URL:';
    }
    .p-editor-content .ql-tooltip.ql-editing::before {
        content: 'Enter link:';
    }
    .p-editor-content .ql-tooltip.ql-editing[data-mode='formula']::before {
        content: 'Enter formula:';
    }
    .p-editor-content .ql-tooltip.ql-editing[data-mode='video']::before {
        content: 'Enter video:';
    }
    .p-editor-content .ql-tooltip a {
        color: dt('primary.color');
        cursor: pointer;
    }
    .p-editor-content .ql-tooltip .ql-preview {
        max-width: 200px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .p-editor-content .ql-tooltip .ql-action::after {
        content: 'Edit';
    }
    .p-editor-content .ql-tooltip.ql-editing .ql-action::after {
        content: 'Save';
    }
    .p-editor-content .ql-tooltip .ql-remove {
        padding-inline-start: 12px;
        border-inline-start: 1px solid dt('editor.overlay.border.color');
    }
    .p-editor-content .ql-tooltip .ql-remove::before {
        content: 'Remove';
    }
    .p-editor-content .ql-tooltip input {
        box-sizing: border-box;
        width: 170px;
        margin: 0;
        padding: 2px 6px;
        font: inherit;
        font-size: dt('form.field.font.size', '1rem');
        color: dt('form.field.color');
        background: dt('form.field.background');
        border: 1px solid dt('form.field.border.color');
        border-radius: 3px;
        outline: none;
    }
    .p-editor-content .ql-tooltip input:focus {
        border-color: dt('form.field.focus.border.color');
    }

    /* Under a finger the controls are larger, and further apart from one another. */
    @media (pointer: coarse) {
        .p-editor-toolbar {
            gap: 4px 8px;
        }
        .p-editor-toolbar :is(.ql-picker, select[class*='ql-'], button[class*='ql-']) {
            height: 36px;
        }
        .p-editor-toolbar button[class*='ql-'] {
            width: 36px;
            padding: 9px;
        }
        .p-editor-toolbar :is(.ql-color, .ql-background, .ql-align, .ql-icon-picker, .ql-color-picker) {
            width: 36px;
        }
        .p-editor-toolbar :is(.ql-icon-picker, .ql-color-picker) .ql-picker-label {
            padding: 9px;
        }
        .p-editor-toolbar .ql-icon-picker .ql-picker-item {
            padding: 9px;
        }
        .p-editor-toolbar .ql-expanded.ql-color-picker .ql-picker-options {
            grid-template-columns: repeat(7, 32px);
        }
        .p-editor-toolbar .ql-color-picker .ql-picker-item {
            width: 32px;
            height: 32px;
        }
        .p-editor-content .ql-tooltip {
            line-height: 32px;
        }
        .p-editor-content .ql-tooltip .ql-preview {
            max-width: 150px;
        }
    }
`;
