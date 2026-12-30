<!--
Draft of the upgrade section of the angulux 23.0.0 release notes (plan 261219-0133-primeng-trace-removal, T2.16, spec AC-14).
It is appended under the generated changelog on the GitHub release. Rules: one line per paragraph, no hard wraps; outside a code span an angle bracket is written &lt; / &gt;.
The tables of inputs and pass-through keys are generated from tools/rename-23/rename-map.json; tools/test/rename-23-upgrade.test.mjs fails when they drift.
-->

### What changes for an app that upgrades

angulux 23 gives the DOM names of its components the `agl` prefix that its selectors and inputs already carry. Classes, data attributes, CSS variables, keyframes, the CSS layer, the generated attributes and ids, 15 inputs, the pass-through keys and the `$pc` properties of the components move to `agl` names in one step. Nothing else changes: the components look and behave as in 22. Every demo of the documentation site, 1,197,537 computed style values, reads the same in 22 and 23 once the names are mapped.

#### Upgrade with one command

```
ng update @anguless/angulux
```

It moves `@anguless/angulux` to 23 and `@anguless/angulux-themes` to 2 together, then renames the names in your own sources:

- stylesheets (`.css`, `.scss`, `.sass`, `.less`): classes, data attributes, `--p-` variables, keyframes, the layer;
- templates (`.html`): the same, plus class bindings, the 15 inputs and the keys of a `[pt]` object;
- TypeScript (`.ts`, specs included): inline templates and styles, selectors such as `By.css('.p-select')` and `querySelector('[data-pc-name="button"]')`, class lists, a preset's `css` block, a `…PassThrough` object.

A name is renamed only where angulux uses it: `p-4`, `p-2` and your own `.p-mine` stay as they are. The command skips `node_modules`, `dist`, `out-tsc`, `coverage`, `.angular`, `.git`, `.nx` and `.cache`, and does not read `.js` files or test snapshots (`.snap`).

It ends with the places it could not rewrite, one `file:line` each, and leaves them as written: a class built from the bare prefix at run time (`'p-' + kind`), `startsWith('p-')`, `[class^="p-"]`, a regular expression that names an angulux class. Rename those by hand.

#### What is renamed

| 22.x | 23.0.0 |
|---|---|
| classes `p-<x>`: every class a component renders (1171 names, such as `p-button`, `p-datatable-thead`) | `agl-<x>` (`agl-button`, `agl-datatable-thead`) |
| `data-pc-column-resizer`, `data-pc-extend`, `data-pc-group-section`, `data-pc-name`, `data-pc-section` | `data-agl-column-resizer`, `data-agl-extend`, `data-agl-group-section`, `data-agl-name`, `data-agl-section` |
| `data-p-<x>` (22 names, such as `data-p-disabled`) and `data-p` | `data-agl-<x>` and `data-agl` |
| a `data-pc-name` value that names a pass-through key (`pccolumnfilterbutton`) | the key's new name, lowercased (`aglcolumnfilterbutton`) |
| CSS variables `--p-<token>` (theme prefix `p`, the default) | `--agl-<token>` (prefix `agl`, the new default; `prefix: 'p'` keeps the old names, see below) |
| keyframes `p-<x>` (37, such as `p-progressspinner-dash`) | `agl-<x>` |
| the attribute of the style tags, `data-primevue-style-id` | `data-angulux-style-id` (the name angulux already writes; the last code path that wrote the old one is gone) |
| the CSS layer `primeui` (with `cssLayer` on and no name given) | `angulux` |
| the generated host attribute `pc<n>` | `agl<n>` |
| generated ids `pn_id_<n>` and `pui_id_<n>` | `agl_id_<n>` (one counter for both) |
| the 15 inputs below, such as `pButtonPT` | `aglButtonPT` |
| the pass-through keys that start with `pc` (81, such as `pcOverlay`) | `aglOverlay` |
| the `$pc` properties of the components, which hold the instance of a parent of the same kind (64, such as `$pcButton`) | `$aglButton` |

Component selectors (`agl-button`, `aglTooltip`), the rest of the component APIs and the token names of the presets (`{primary.color}`) do not change.

#### The 15 inputs

| 22.x | 23.0.0 |
|---|---|
| `pBadgePT` | `aglBadgePT` |
| `pBadgeUnstyled` | `aglBadgeUnstyled` |
| `pButtonIconPT` | `aglButtonIconPT` |
| `pButtonLabelPT` | `aglButtonLabelPT` |
| `pButtonLabelUnstyled` | `aglButtonLabelUnstyled` |
| `pButtonPT` | `aglButtonPT` |
| `pButtonUnstyled` | `aglButtonUnstyled` |
| `pInputTextPT` | `aglInputTextPT` |
| `pInputTextUnstyled` | `aglInputTextUnstyled` |
| `pPasswordPT` | `aglPasswordPT` |
| `pPasswordUnstyled` | `aglPasswordUnstyled` |
| `pTextareaPT` | `aglTextareaPT` |
| `pTextareaUnstyled` | `aglTextareaUnstyled` |
| `pTooltipPT` | `aglTooltipPT` |
| `pTooltipUnstyled` | `aglTooltipUnstyled` |

#### The pass-through keys and `$pc` properties

<details>
<summary>All 145 names</summary>

| 22.x | 23.0.0 |
|---|---|
| `$pcAccordion` | `$aglAccordion` |
| `$pcAccordionContent` | `$aglAccordionContent` |
| `$pcAccordionHeader` | `$aglAccordionHeader` |
| `$pcAccordionPanel` | `$aglAccordionPanel` |
| `$pcAvatar` | `$aglAvatar` |
| `$pcAvatarGroup` | `$aglAvatarGroup` |
| `$pcBadge` | `$aglBadge` |
| `$pcBadgeDirective` | `$aglBadgeDirective` |
| `$pcButton` | `$aglButton` |
| `$pcButtonDirective` | `$aglButtonDirective` |
| `$pcButtonIcon` | `$aglButtonIcon` |
| `$pcButtonLabel` | `$aglButtonLabel` |
| `$pcCard` | `$aglCard` |
| `$pcChart` | `$aglChart` |
| `$pcCheckbox` | `$aglCheckbox` |
| `$pcChip` | `$aglChip` |
| `$pcColorPicker` | `$aglColorPicker` |
| `$pcConfirmDialog` | `$aglConfirmDialog` |
| `$pcDatePicker` | `$aglDatePicker` |
| `$pcDialog` | `$aglDialog` |
| `$pcDivider` | `$aglDivider` |
| `$pcDrawer` | `$aglDrawer` |
| `$pcFileUpload` | `$aglFileUpload` |
| `$pcFluid` | `$aglFluid` |
| `$pcIconField` | `$aglIconField` |
| `$pcIftaLabel` | `$aglIftaLabel` |
| `$pcInputIcon` | `$aglInputIcon` |
| `$pcInputNumber` | `$aglInputNumber` |
| `$pcInputText` | `$aglInputText` |
| `$pcMenu` | `$aglMenu` |
| `$pcMessage` | `$aglMessage` |
| `$pcMotion` | `$aglMotion` |
| `$pcMotionDirective` | `$aglMotionDirective` |
| `$pcMultiSelect` | `$aglMultiSelect` |
| `$pcMultiSelectItem` | `$aglMultiSelectItem` |
| `$pcOverlay` | `$aglOverlay` |
| `$pcPaginator` | `$aglPaginator` |
| `$pcPassword` | `$aglPassword` |
| `$pcPasswordDirective` | `$aglPasswordDirective` |
| `$pcPopover` | `$aglPopover` |
| `$pcProgressBar` | `$aglProgressBar` |
| `$pcProgressSpinner` | `$aglProgressSpinner` |
| `$pcRadioButton` | `$aglRadioButton` |
| `$pcScroller` | `$aglScroller` |
| `$pcSelect` | `$aglSelect` |
| `$pcSelectButton` | `$aglSelectButton` |
| `$pcSelectItem` | `$aglSelectItem` |
| `$pcSkeleton` | `$aglSkeleton` |
| `$pcSlider` | `$aglSlider` |
| `$pcSplitButton` | `$aglSplitButton` |
| `$pcTab` | `$aglTab` |
| `$pcTabList` | `$aglTabList` |
| `$pcTabPanel` | `$aglTabPanel` |
| `$pcTabPanels` | `$aglTabPanels` |
| `$pcTabs` | `$aglTabs` |
| `$pcTag` | `$aglTag` |
| `$pcTextarea` | `$aglTextarea` |
| `$pcTieredMenu` | `$aglTieredMenu` |
| `$pcTieredMenuSub` | `$aglTieredMenuSub` |
| `$pcTimeline` | `$aglTimeline` |
| `$pcToast` | `$aglToast` |
| `$pcToggleButton` | `$aglToggleButton` |
| `$pcToggleSwitch` | `$aglToggleSwitch` |
| `$pcTooltip` | `$aglTooltip` |
| `pcAcceptButton` | `aglAcceptButton` |
| `pcAccordion` | `aglAccordion` |
| `pcAccordionPanel` | `aglAccordionPanel` |
| `pcAction` | `aglAction` |
| `pcAddRuleButtonLabel` | `aglAddRuleButtonLabel` |
| `pcBadge` | `aglBadge` |
| `pcButton` | `aglButton` |
| `pcCancelButton` | `aglCancelButton` |
| `pcCheckbox` | `aglCheckbox` |
| `pcChip` | `aglChip` |
| `pcChooseButton` | `aglChooseButton` |
| `pcClearButton` | `aglClearButton` |
| `pcCloseButton` | `aglCloseButton` |
| `pcColumnFilterButton` | `aglColumnFilterButton` |
| `pcColumnFilterClearButton` | `aglColumnFilterClearButton` |
| `pcDecrementButton` | `aglDecrementButton` |
| `pcDropdown` | `aglDropdown` |
| `pcFileBadge` | `aglFileBadge` |
| `pcFileRemoveButton` | `aglFileRemoveButton` |
| `pcFilter` | `aglFilter` |
| `pcFilterAddRuleButton` | `aglFilterAddRuleButton` |
| `pcFilterApplyButton` | `aglFilterApplyButton` |
| `pcFilterCheckbox` | `aglFilterCheckbox` |
| `pcFilterClearButton` | `aglFilterClearButton` |
| `pcFilterConstraintDropdown` | `aglFilterConstraintDropdown` |
| `pcFilterContainer` | `aglFilterContainer` |
| `pcFilterDatePicker` | `aglFilterDatePicker` |
| `pcFilterIconContainer` | `aglFilterIconContainer` |
| `pcFilterInput` | `aglFilterInput` |
| `pcFilterInputNumber` | `aglFilterInputNumber` |
| `pcFilterInputText` | `aglFilterInputText` |
| `pcFilterOperatorDropdown` | `aglFilterOperatorDropdown` |
| `pcFilterRemoveRuleButton` | `aglFilterRemoveRuleButton` |
| `pcFluid` | `aglFluid` |
| `pcHeaderCheckbox` | `aglHeaderCheckbox` |
| `pcIncrementButton` | `aglIncrementButton` |
| `pcInputText` | `aglInputText` |
| `pcJumpToPageDropdown` | `aglJumpToPageDropdown` |
| `pcJumpToPageInput` | `aglJumpToPageInput` |
| `pcListbox` | `aglListbox` |
| `pcMaximizeButton` | `aglMaximizeButton` |
| `pcMenu` | `aglMenu` |
| `pcMessage` | `aglMessage` |
| `pcMoveAllToSourceButton` | `aglMoveAllToSourceButton` |
| `pcMoveAllToTargetButton` | `aglMoveAllToTargetButton` |
| `pcMoveBottomButton` | `aglMoveBottomButton` |
| `pcMoveDownButton` | `aglMoveDownButton` |
| `pcMoveToSourceButton` | `aglMoveToSourceButton` |
| `pcMoveToTargetButton` | `aglMoveToTargetButton` |
| `pcMoveTopButton` | `aglMoveTopButton` |
| `pcMoveUpButton` | `aglMoveUpButton` |
| `pcNextButton` | `aglNextButton` |
| `pcNodeCheckbox` | `aglNodeCheckbox` |
| `pcOptionCheckbox` | `aglOptionCheckbox` |
| `pcOverlay` | `aglOverlay` |
| `pcPaginator` | `aglPaginator` |
| `pcPrevButton` | `aglPrevButton` |
| `pcProgressBar` | `aglProgressBar` |
| `pcRejectButton` | `aglRejectButton` |
| `pcRowCheckbox` | `aglRowCheckbox` |
| `pcRowEditorCancel` | `aglRowEditorCancel` |
| `pcRowEditorInit` | `aglRowEditorInit` |
| `pcRowEditorSave` | `aglRowEditorSave` |
| `pcRowPerPageDropdown` | `aglRowPerPageDropdown` |
| `pcScroller` | `aglScroller` |
| `pcSortBadge` | `aglSortBadge` |
| `pcSortableColumnBadge` | `aglSortableColumnBadge` |
| `pcSourceMoveBottomButton` | `aglSourceMoveBottomButton` |
| `pcSourceMoveDownButton` | `aglSourceMoveDownButton` |
| `pcSourceMoveTopButton` | `aglSourceMoveTopButton` |
| `pcSourceMoveUpButton` | `aglSourceMoveUpButton` |
| `pcTabList` | `aglTabList` |
| `pcTabs` | `aglTabs` |
| `pcTargetMoveBottomButton` | `aglTargetMoveBottomButton` |
| `pcTargetMoveDownButton` | `aglTargetMoveDownButton` |
| `pcTargetMoveTopButton` | `aglTargetMoveTopButton` |
| `pcTargetMoveUpButton` | `aglTargetMoveUpButton` |
| `pcTodayButton` | `aglTodayButton` |
| `pcToggleButton` | `aglToggleButton` |
| `pcTree` | `aglTree` |
| `pcUploadButton` | `aglUploadButton` |

</details>

#### Themes: Lux, and no `@primeuix/themes`

`@anguless/angulux` no longer declares `@primeuix/themes` as an optional peer. angulux 23 supports the presets of `@anguless/angulux-themes` 2: **Lux**, the default, and **Lux Compact**. The presets of `@primeuix/themes` are not supported any more: Aura and Material carry CSS that selects `.p-*` classes (Aura for the tree, the tree table, the data table and its global CSS; Material for 32 components), and 23 renders none of those classes. Lux starts from Aura and keeps its token names, so an override written for Aura applies to Lux unchanged. If you used Aura:

```ts
import Lux from '@anguless/angulux-themes/lux';

provideAngulux({ theme: { preset: Lux } });
```

Then remove `@primeuix/themes` from your dependencies.

#### Keeping the `--p-*` variables

Code that reads the theme variables by name, such as a Tailwind plugin written for PrimeNG, can keep them. Set the theme prefix:

```ts
provideAngulux({ theme: { preset: Lux, options: { prefix: 'p' } } });
```

The variables then stay `--p-*`; every other name still moves to `agl`. `ng update` finds the option in your sources, keeps your `--p-` variables too, and says so in its output. To move to `--agl-*` later, remove the option and rename the variables.

#### If you named the CSS layer yourself

`cssLayer: { name: 'primeui' }` keeps the name you gave: the option is yours, and `ng update` leaves it. It does rename `primeui` in the `@layer` statements of your stylesheets, so change the option to `'angulux'` as well, or remove `name`, whose default is now `angulux`.

#### Coming from PrimeNG

`npx angulux-migrate` moves a PrimeNG project to angulux: imports, selectors and the dependency. Once angulux 23 is installed in the project it also writes the names above; before that, run it with `--target 23`.

#### Check your tests

Specs in `.ts` are rewritten with the rest of the app. Look at what the command does not read: `.js` test files, test snapshots (update them after the upgrade), and tests outside the workspace.
