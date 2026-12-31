# angulux-themes

Theme presets for angulux. Two ship today: **Lux**, the default, and **Lux Compact**, the same
preset with less padding.

```ts
import { provideAngulux } from '@anguless/angulux/config';
import Lux from '@anguless/angulux-themes/lux';

bootstrapApplication(App, {
    providers: [provideAngulux({ theme: { preset: Lux } })]
});
```

Part of [angulux](https://github.com/anguless-com/angulux). Published so that a styled
angulux application needs no package whose upstream has moved to a commercial license.

## What Lux changes

Lux starts from the Aura preset and keeps its token names, so an override written for Aura
applies to Lux unchanged. It differs in two things.

**The colours that carry text.**

- **Light scheme.** A solid button, a badge, and the text of an outlined button, a text
  button, a message, a toast and an unchecked toggle button all use a palette step dark
  enough for 4.5:1 against the colour they sit on. In Aura, white text on the six solid
  fills measures between 2.28:1 and 3.96:1.
- **Dark scheme.** The info and error text of a message and a toast move one step lighter.
  No other text colour in the dark scheme changes.

**The shape.**

| | Aura | Lux |
|---|---|---|
| Text of a field, a button, a select, a multi-select | 16px (`1rem`) | 14px (`form.field.font.size`) |
| Border of a field, a divider | an opaque grey | the text colour at 14% and 9% |
| A focused field | a coloured border | a coloured border and a 3px halo |
| Focus ring | 1px | 2px, in the colour of the button; on a message or a toast, of its words |
| Item of a menu or option of a list the arrow keys are on | a grey fill | a grey fill and the focus ring |
| Table header | the text colour, weight 600 | the muted colour, weight 500 |
| Message, toast | 6px corners | 8px |
| Tag | 6px corners | fully round, with a hairline of its own colour |
| Card | two drop shadows, 12px corners | a 1px line, no shadow, 8px |
| Checkbox | 20px square | 18px square |
| Radio button | 20px circle, a 12px dot when chosen | 18px circle, an 8px dot |
| Switch | 40px wide | 44px |
| Page button of a paginator | a 40px circle | a 36px square, 6px corners; on a phone as narrow as one line asks, and still 36px tall |
| Title of a dialog, a drawer | 20px, 24px | 18px |
| Summary of a toast | 16px | 14px |
| Text of a tooltip | the size of the page's text | 13px |
| Shadow under a floating layer | close and dark | wide; faint on a light page, strong on a dark one |

A field, a button, a list option and a floating layer keep Aura's corners (6px, 4px and
6px; a dialog 12px).

The padding of a control is Aura's, so a control is shorter than in Aura by the difference
between a line of 14px text and one of 16px. A table cell has 2px more padding above and
below, so a row of text is 4px taller; an option of a list is 4px shorter and an item of a
menu 2px taller. Text outside a control (a table cell, a menu
item, a tab) takes the size of the text around it: Lux is drawn for an application whose
body text is 14px. A tree table takes the header and the cells of a table.

Controls of one size are one height, in all three sizes: a toggle button and a select button take
their padding from the tokens of a field, and a button with an icon alone is as wide as a button
is tall. A preset of yours that changes `form.field.padding` changes them all together. This is
so where a field and a button take the line height of the page, as they do under Tailwind's reset
and most others. A browser gives them one of its own: without a reset, on a page that sets
`line-height`, add `input, button, textarea { font: inherit; }` to your own styles.

In a table, a row with a button or a field in it is as tall as a row of words, and does not
grow when a cell opens its editor. A cell that stacks content, or spans columns, keeps its
padding, and so does a small or a large table.

What stands beside a line of words is level with it: the checkbox and the radio button of a
table, the toggler of a tree table, the filter button of a header, the marker of a timeline, the
icon of a toast. A message with a close button is as tall as one without.

A paginator is one height, with a select of rows per page in it or without: its selects and its
field are as tall as its buttons (`paginator.nav.button.height`), under a finger too.

The button that adds a rule to the filter of a column is in the accent colour. The table asks for
`severity: 'info'` on it, and Lux paints that one button as a primary one; any other severity you
give it in `filterButtonProps` keeps its own colour.

A dialog wider than the screen stops 16px short of both edges. For one that covers a phone from
edge to edge, set `max-width: none` on it beside its width.

**On a touch screen** the text of a field, a button and a select is 16px, in every size and in
Lux Compact too. Safari on iOS zooms the page into a focused field whose text is smaller, and
leaves it zoomed. Lux raises `form.field.font.size` and its `sm` and `lg` where the pointer is
coarse; a preset of yours that sets them larger than 16px keeps its own.

Lux cannot raise a size that your application sets on a field itself. A `text-sm` or `text-xs`
class that wins over the theme leaves the field small, and the page zooms: add the size for touch
beside it (`pointer-coarse:text-base` in Tailwind 4.1). The same goes for a field that is not a
component of this library, such as a native `<input>` or the editing area of a rich-text editor.

The contrast of each severity and every number in the table above are measured in a browser
on every build of this repository (`e2e/contrast.spec.ts`, `e2e/lux-shape.spec.ts`,
`e2e/lux-layers.spec.ts`). A tooltip and the panel of a date picker take the 6px corners of
the list of a select, a toast the 8px of a message; a drawer stays flush with the edge of the
screen.

## Lux Compact

```ts
import LuxCompact from '@anguless/angulux-themes/lux-compact';

provideAngulux({ theme: { preset: LuxCompact } });
```

Lux with less padding, for screens that are mostly tables and forms. A field, a button, a select
and a toggle button are 4px shorter than in Lux, an option of a list, an item of a menu and a node of a tree 4px shorter, and
a row of a table or a tree table 8px shorter; the caption and the summary of a table start where
its columns do. The totals depend on the line height of your font; the differences do
not. Colours, corners, shadows and the text size are Lux's.

It is not the default, on purpose. A control that short is comfortable with a mouse and small
under a finger, so choose it for the screens where it fits.

The overrides are exported on their own, to layer on a preset you defined:

```ts
import { definePreset } from '@anguless/angulux-themes';
import { compact } from '@anguless/angulux-themes/lux-compact';

export const BrandCompact = definePreset(Brand, compact);
```

## Customising

`definePreset` takes a preset and the tokens you want to change. Everything you do not name is
inherited.

```ts
import { definePreset } from '@anguless/angulux-themes';
import Lux from '@anguless/angulux-themes/lux';

export const Brand = definePreset(Lux, {
    semantic: {
        primary: { 500: '{indigo.500}', 600: '{indigo.600}', 700: '{indigo.700}', 800: '{indigo.800}', 900: '{indigo.900}' }
    }
});
```

The token types are exported from `@anguless/angulux-themes/types`.

## Provenance

Derived from the Aura preset of `@primeuix/themes`, MIT, at the final public commit of
[primefaces/primeuix](https://github.com/primefaces/primeuix) (`b9467bc`, repository
archived 2026-06-28\), which published as `@primeuix/themes 2.0.3`.

Unlike its sibling packages, this one is **not** a complete copy of that release. The Lara,
Nora and Material presets, the UMD builds and the generated token catalogue are not here.
If you need one of those presets, `@primeuix/themes@2.0.3` is MIT and still works with
angulux: pin it exactly, because `3.0.0` is the first commercial release.

This package is versioned **independently of angulux**. angulux locks its major to Angular's,
but nothing here depends on Angular, so tying these versions to an Angular release would
claim a relationship that does not exist. The lineage lives in this file and in
`PROVENANCE.md`, not in the version number.

## License

MIT. See `LICENSE` and the repository's `NOTICE`. angulux is not affiliated with,
endorsed by, or sponsored by PrimeTek.
