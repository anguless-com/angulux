# angulux-migrate

Shows what migrating a PrimeNG project to [angulux](https://github.com/anguless-com/angulux)
would change, file by file and line by line: imports, templates, the dependency.

```bash
npx angulux-migrate                # report only — writes nothing
npx angulux-migrate --write        # apply it
npx angulux-migrate --target 23    # write the names of angulux 23
```

Run without flags and it writes nothing at all: you get a list of every change it would
make, with file and line, and your project is byte-for-byte as you left it.

## Applying it

`--write` requires a **clean git working tree**, and refuses outside a repository.

That is not caution for its own sake. The only guarantee a codemod can honestly make is that
you can throw its work away, and that requires something to revert to. So there is no
`--force`: an escape hatch on a safety property is the safety property being optional.

When it finishes:

```
✓ Applied 16 edit(s) across 3 file(s).
Revert it all with: git checkout -- .
```

## From Angular 21

angulux 22 needs Angular 22, and PrimeNG 21 asks for Angular 21. So update Angular first, with `--force`
past that one objection, and migrate then:

```bash
npx ng update @angular/core@22 @angular/cli@22 --force    # then commit
npx angulux-migrate --write
npm install
```

## Target: angulux 22 or 23

The report starts with the target, the angulux major whose names it writes:

- **22** writes what angulux 22 needs (the changes below), and nothing else.
- **23** also renames the DOM names of the components, because angulux 23 renames them to `agl-`:
  `.p-button` → `.agl-button`, `data-pc-section` → `data-agl-section`, `--p-primary-color` →
  `--agl-primary-color`, the pass-through key `pcOverlay` → `aglOverlay`, the input `pButtonPT` →
  `aglButtonPT`. It reads stylesheets, templates and TypeScript for that, through the one list of names
  angulux 23 renames. A name not on that list stays: `p-4`, your own `.p-mine`. What it cannot rename
  from the text, such as a class built at run time (`'p-' + kind`), is listed under **needs a hand**,
  with its line, and left as written. If your theme options set `prefix: 'p'`, your theme variables
  stay `--p-*` in angulux 23, and the `--p-` variables of your stylesheets are kept. Target 23 reads
  the `.ts` files with your project's own TypeScript, so install your dependencies first.

Without `--target`, the target is 23 once angulux 23 or later is installed in the project, and 22
otherwise. Moving to angulux 23 from PrimeNG? Pass `--target 23`, so the names are rewritten once.

## What changes in a migration

- **Import paths**: `primeng/button` → `@anguless/angulux/button`
- **Elements and directives**: `<p-button>` → `<agl-button>`, `pTooltip` → `aglTooltip`, with the
  inputs that carry the name of their directive: `[pSelectableRowIndex]` → `[aglSelectableRowIndex]`
- **Templates**: `<ng-template pTemplate="header">` → `<ng-template #header>`, and `<p-header>` in a
  dialog the same. angulux reads a template by its name alone. Where a name differs, it is the one the
  component reads: `left` of a toolbar becomes `#start`.
- **A style written as text on the components that take an object**: `<p-steps style="width: 20rem">` →
  `<agl-steps [style]="{ width: '20rem' }">`
- **The names in TypeScript with the old brand in them**, in a file that imports them: `providePrimeNG`
  → `provideAngulux`, `PrimeNG` → `AnguluxConfig`, `PrimeNGConfigType` → `AnguluxConfigType`,
  `PRIME_NG_CONFIG` → `ANGULUX_CONFIG`, `PrimeIcons` → `AglIcons`. `PrimeTemplate` leaves the imports.
- **The functions of a theme**: `updatePreset`, `definePreset`, `$dt` and the others come from
  `@anguless/angulux-themes` instead of `@primeuix/themes`. From the old package they would change a theme
  that no component of angulux reads. Your preset stays where it is: angulux takes
  `@primeuix/themes/aura` and the other three, which are MIT through 2.0.3.
- **The dependency**: `primeng` → `@anguless/angulux`, with a version of angulux, for angulux begins at
  22. `@anguless/angulux-themes` is added when your code imports it.

A project that version 1.0 of this tool migrated can be run through it again: what that version left half
done is finished, such as `aglTemplate="header"`, which nothing in angulux reads.

## What does not change

- **Your `.p-*` CSS class names, at target 22.** angulux 22 keeps every one of them, so your
  themes, your overrides and your custom styling keep working. At target 22 this tool never reads
  a stylesheet, and never reports one. (At target 23 it renames the ones angulux 23 renames: see
  above.)
- **Every other name in your TypeScript.** `Button`, `ButtonModule`, `MenuItem` and the rest keep their
  names, and so do the inputs and outputs of the components.
- **The name of your CSS layer**, a key of your translations, or any other string that says `primeng`:
  the word is a module only where a module is named.

## What needs a hand

What the tool cannot decide is listed under **needs a hand**, with its line and what to write, and is
left as it was:

- `primeng/editor`: the one module of PrimeNG 21 that angulux does not have.
- A `pTemplate` whose name is an expression, one on a component of your own, and one that angulux has no
  place for, such as `frozenheader` of a table.
- Several templates by the type of a node in a tree or an organization chart. angulux draws every node
  with one template, `#node`: bring them together there, with `@switch (node.type)`.
- An input that angulux does not have, such as `showTransitionOptions` of an image.
- A version of `primeng` such as `workspace:*`, and an Angular below the one angulux needs.

## How the matching works, and why it matters

The rewrite is a **list of known names, matched by position**, not a find and replace of `p-` by `agl-`.

Position means that `.p-button` in a stylesheet is never mistaken for `<p-button>` in a template, nor the
word `pTooltip` in a sentence for the directive. The list means that your own `<p-widget>`, which PrimeNG
never had, is left alone, and your `<p-table-tools>` too: a name counts only when it is whole. A rename by
pattern would get these wrong in silence: the project would still build, and the styling, or your
component, would be gone.

The list is held to the source of angulux by tests, and the whole was tried on the pages of PrimeNG 21.1.9's
own site, compiled with strict templates before and after.

## Reading the report

```
  element selector — 8
    src/app/demo.component.html:1  p-table → agl-table
```

Every line is one edit at one place. An open tag and its closing tag count separately,
because they are two edits. At target 23, `DOM name, angulux 23` lists one line per renamed name.

## Scope

Written for projects on **PrimeNG 21.1.9**, the version angulux forked. On an older major, or
on a commercially licensed 22.x, the report may be incomplete — and it does not claim
otherwise.

Angular only. For PrimeVue and PrimeReact, this tool has nothing to say.

## Licence

MIT.
