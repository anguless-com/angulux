import AxeBuilder from '@axe-core/playwright';
import { type Page, expect, test } from '@playwright/test';
import { hydrated } from './hydrated';

/**
 * Overlays driven from the keyboard on the showcase: when one closes, focus goes back to the control
 * that opened it.
 *
 * A keyboard user who opens a menu and closes it again expects to carry on from where they were.
 * When focus is dropped instead, it lands on the page body and the next Tab starts from the top of
 * the page (WCAG 2.4.3, Focus Order; the WAI-ARIA menu button and dialog patterns both return focus
 * to the opener).
 *
 * The other way round, too: an overlay that a click opens again once it has been closed opens again
 * from the keyboard (WCAG 2.1.1, Keyboard).
 */

test('SplitButton: closing its menu from the keyboard puts focus back on the dropdown button', async ({ page }) => {
    await page.goto('/splitbutton');
    await hydrated(page);

    const dropdown = page.locator('agl-splitbutton-basic-doc').getByRole('button', { name: 'More actions' });
    const menu = page.getByRole('menu');

    // Escape.
    await dropdown.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(dropdown).toBeFocused();

    // An item chosen with Enter.
    await page.keyboard.press('Enter');
    await expect(menu).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(dropdown).toBeFocused();
});

test('Dialog: closing it puts focus back on the button that opened it', async ({ page }) => {
    await page.goto('/dialog');
    await hydrated(page);

    const show = page.locator('agl-dialog-basic-doc').getByRole('button', { name: 'Show' });
    const dialog = page.getByRole('dialog');

    await show.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(show).toBeFocused();
});

test('Dialog without modal: Tab leaves it, and it is not modal to a screen reader', async ({ page }) => {
    await page.goto('/dialog');
    await hydrated(page);

    // The basic demo leaves the page usable and sets focusTrap to false, as a non-modal dialog should.
    const show = page.locator('agl-dialog-basic-doc').getByRole('button', { name: 'Show' });
    const dialog = page.getByRole('dialog');

    await show.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await expect(dialog).not.toHaveAttribute('aria-modal', 'true');
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((el) => el.contains(document.activeElement)), 'focus is still in the dialog').toBe(false);
});

test('Dialog, modal: closing it, by Escape or by its Cancel button, puts focus back on the button that opened it', async ({ page }) => {
    await page.goto('/dialog');
    await hydrated(page);

    const show = page.locator('agl-dialog-modal-doc').getByRole('button', { name: 'Show modal' });
    const dialog = page.getByRole('dialog');

    // Escape.
    await show.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(show).toBeFocused();

    // Cancel, which has focus when the dialog opens.
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(show).toBeFocused();
});

test('Drawer: closing it, by Escape or by its close button, puts focus back on the button that opened it', async ({ page }) => {
    await page.goto('/drawer');
    await hydrated(page);

    const open = page.locator('agl-drawer-basic-doc').getByRole('button', { name: 'Open' });
    const drawer = page.getByRole('dialog');

    // Escape.
    await open.focus();
    await page.keyboard.press('Enter');
    await expect(drawer.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(open).toBeFocused();

    // The close button, which has focus when the drawer opens.
    await page.keyboard.press('Enter');
    await expect(drawer.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(drawer).toBeHidden();
    await expect(open).toBeFocused();
});

test('ConfirmDialog: answering or dismissing it puts focus back on the button that opened it', async ({ page }) => {
    await page.goto('/confirmdialog');
    await hydrated(page);

    const del = page.locator('agl-confirmdialog-basic-doc').getByRole('button', { name: 'Delete' });
    const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'));

    // Escape.
    await del.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'No' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(del).toBeFocused();

    // No, which has focus when the dialog opens.
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'No' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(del).toBeFocused();
});

test('DatePicker: once Escape has closed it, ArrowDown or Alt+ArrowDown opens it again', async ({ page }) => {
    await page.goto('/datepicker');
    await hydrated(page);

    const input = page.locator('agl-datepicker-basic-doc').getByRole('combobox', { name: 'Date' });
    const panel = page.getByRole('dialog', { name: 'Choose Date' });

    // Focus opens it; Escape closes it and leaves focus on the input. A click opens it again from
    // here, and until now no key did: the keyboard had to leave the input and come back.
    await input.focus();
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(input).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(panel).toBeVisible();
    await expect(input).toBeFocused();

    // With it open, ArrowDown goes on into the calendar, as it did when focus opened it.
    await page.keyboard.press('ArrowDown');
    await expect(panel.locator(':focus')).toHaveCount(1);

    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(input).toBeFocused();
    await page.keyboard.press('Alt+ArrowDown');
    await expect(panel).toBeVisible();
    await expect(input).toBeFocused();
});

test('Tooltip: keyboard focus shows it and describes the field with it, and moving on hides it', async ({ page }) => {
    await page.goto('/tooltip');
    await hydrated(page);

    // Shown on hover only, the tooltip never reached a keyboard user (WCAG 2.1.1).
    const input = page.locator('agl-tooltip-basic-doc input');
    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toHaveCount(0);

    await input.focus();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('Enter your username');
    await expect(input).toHaveAccessibleDescription('Enter your username');

    await page.keyboard.press('Tab');
    await expect(tooltip).toHaveCount(0);
});

test('Tooltip: focus a script moves after a mouse click shows none, and keyboard focus does', async ({ page }) => {
    await page.goto('/tooltip');
    await hydrated(page);

    // A dialog or overlay that focuses a control as it opens moves focus by script. After a mouse
    // click that is not keyboard focus (the control does not match :focus-visible), and the control's
    // tooltip appeared in front of a mouse user who never asked for it.
    const demo = page.locator('agl-tooltip-position-doc');
    const right = demo.getByRole('button', { name: 'Right' });
    const top = demo.getByRole('button', { name: 'Top' });
    const tooltip = page.getByRole('tooltip');

    // The click has to put focus somewhere, as a click on the button that opens a dialog does. The
    // card is made focusable for that: a click on text in the page focuses nothing.
    const card = demo.locator('.card');
    await card.evaluate((el) => el.setAttribute('tabindex', '-1'));
    await card.click({ position: { x: 4, y: 4 } });
    await expect(card).toBeFocused();
    await right.evaluate((el) => (el as HTMLElement).focus());
    await expect(right).toBeFocused();
    expect(await right.evaluate((el) => el.matches(':focus-visible')), 'the browser counts this focus as not from the keyboard').toBe(false);
    // With no showDelay a tooltip is shown while the focus event is handled, so it would be here now.
    await expect(tooltip).toHaveCount(0);

    // Tab is keyboard focus: the next button shows its tooltip.
    await page.keyboard.press('Tab');
    await expect(top).toBeFocused();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('Add');
});

test('ColorPicker: Space opens it, and Escape, Space or Tab closes it', async ({ page }) => {
    await page.goto('/colorpicker');
    await hydrated(page);

    const input = page.locator('agl-colorpicker-basic-doc').getByRole('textbox');
    // The inline demo's panel is on screen all the time, so only the popup one is counted. A sweep
    // that counted both once reported this picker as one that no key closes.
    const panel = page.locator('.p-colorpicker-panel:not(agl-colorpicker-inline-doc *)');

    // Escape, with focus left on the input.
    await input.focus();
    await page.keyboard.press('Space');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(input).toBeFocused();

    // Space again.
    await page.keyboard.press('Space');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Space');
    await expect(panel).toBeHidden();
    await expect(input).toBeFocused();

    // Tab, which moves on.
    await page.keyboard.press('Space');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(panel).toBeHidden();
    await expect(input).not.toBeFocused();
});

// The colour area and the hue bar used to take the pointer only (WCAG 2.1.1). Both are sliders now.
test('ColorPicker: ArrowDown moves into the open panel, the arrow keys set the colour and the hue, and Escape goes back to the input', async ({ page }) => {
    await page.goto('/colorpicker');
    await hydrated(page);

    const demo = page.locator('agl-colorpicker-basic-doc');
    const input = demo.getByRole('textbox');
    const value = demo.locator('span');
    const panel = page.locator('.p-colorpicker-panel:not(agl-colorpicker-inline-doc *)');
    const area = panel.getByRole('slider', { name: 'Saturation and brightness' });
    const hue = panel.getByRole('slider', { name: 'Hue' });
    const start = (await value.textContent())!.trim();

    // ArrowDown opens it, as in DatePicker, and a second ArrowDown moves into it.
    await input.focus();
    await page.keyboard.press('ArrowDown');
    await expect(panel).toBeVisible();
    await expect(input).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(area).toBeFocused();

    // Saturation down by 10: the colour changes, and the slider reads it out as its hex code.
    await page.keyboard.press('Shift+ArrowLeft');
    await expect(value).not.toHaveText(start);
    const afterArea = (await value.textContent())!.trim();
    await expect(area).toHaveAttribute('aria-valuetext', afterArea.startsWith('#') ? afterArea : `#${afterArea}`);

    // Tab moves to the hue bar; Shift+ArrowUp raises the hue by 10.
    await page.keyboard.press('Tab');
    await expect(hue).toBeFocused();
    const hueBefore = Number(await hue.getAttribute('aria-valuenow'));
    await page.keyboard.press('Shift+ArrowUp');
    await expect(hue).toHaveAttribute('aria-valuenow', String(hueBefore + 10));
    await expect(value).not.toHaveText(afterArea);

    // Tab stays in the open panel; Escape closes it with focus back on the input.
    await page.keyboard.press('Tab');
    await expect(area).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(input).toBeFocused();
});

test('ColorPicker, inline: Tab reaches its colour area and hue bar, and the arrow keys change the colour', async ({ page }) => {
    await page.goto('/colorpicker');
    await hydrated(page);

    const inline = page.locator('agl-colorpicker-inline-doc');
    const area = inline.getByRole('slider', { name: 'Saturation and brightness' });
    const hue = inline.getByRole('slider', { name: 'Hue' });

    await area.focus();
    const before = await area.getAttribute('aria-valuetext');
    await page.keyboard.press('ArrowUp');
    await expect(area).not.toHaveAttribute('aria-valuetext', before ?? '');

    await page.keyboard.press('Tab');
    await expect(hue).toBeFocused();
    const hueBefore = Number(await hue.getAttribute('aria-valuenow'));
    await page.keyboard.press('ArrowDown');
    await expect(hue).toHaveAttribute('aria-valuenow', String(hueBefore - 1));
});

test('Password: Tab reaches the show-password toggle after the field, and Enter and Space show and hide what was typed', async ({ page }) => {
    await page.goto('/password');
    await hydrated(page);

    const demo = page.locator('agl-password-togglemask-doc');
    const input = demo.locator('input');
    const toggle = demo.getByRole('button', { name: 'Show password' });

    await input.focus();
    await page.keyboard.type('secret');
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await page.keyboard.press('Enter');
    await expect(input).toHaveAttribute('type', 'text');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.keyboard.press('Space');
    await expect(input).toHaveAttribute('type', 'password');
    await expect(toggle).toBeFocused();
});

test('Select: Enter, Space, ArrowDown and Alt+ArrowDown open it, the arrows move the active option, Enter chooses, Escape closes', async ({ page }) => {
    await page.goto('/select');
    await hydrated(page);

    const combobox = page.locator('agl-select-basic-doc [role="combobox"]');
    const panel = page.locator('.p-select-overlay');
    await expect(panel).toHaveCount(0);

    // Each key opens it; Escape closes it; focus never leaves the combobox.
    await combobox.focus();
    for (const key of ['Enter', 'Space', 'ArrowDown', 'Alt+ArrowDown']) {
        await page.keyboard.press(key);
        await expect(panel, `${key} opens it`).toBeVisible();
        await expect(combobox).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(panel, `Escape closes it after ${key}`).toBeHidden();
        await expect(combobox).toBeFocused();
    }

    // The arrows move the active option, which the combobox names; Enter chooses it and closes.
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    const before = await combobox.getAttribute('aria-activedescendant');
    await page.keyboard.press('ArrowDown');
    await expect.poll(() => combobox.getAttribute('aria-activedescendant'), 'ArrowDown moves the active option').not.toBe(before);
    const activeId = await combobox.getAttribute('aria-activedescendant');
    expect(activeId).toBeTruthy();
    const chosen = (await page.locator(`[id="${activeId}"]`).textContent())?.trim() ?? '';
    expect(chosen).not.toBe('');
    await page.keyboard.press('Enter');
    await expect(panel).toBeHidden();
    await expect(combobox).toBeFocused();
    await expect(combobox).toHaveText(chosen);
});

test('MultiSelect: Enter opens it and Escape closes it, with focus back on the combobox', async ({ page }) => {
    await page.goto('/multiselect');
    await hydrated(page);

    // Only opening, closing and where focus ends up. What each option exposes is not checked here:
    // its nested checkbox is an open question (see the MultiSelect case in showcase-open-overlays).
    const combobox = page.locator('agl-multiselect-basic-doc [role="combobox"]');
    const panel = page.locator('.p-multiselect-overlay');
    await expect(panel).toHaveCount(0);

    await combobox.focus();
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(combobox).toBeFocused();
});

test('Menu popup: focus moves into it, and Escape or an item chosen with Enter puts it back on the button', async ({ page }) => {
    await page.goto('/menu');
    await hydrated(page);

    const show = page.locator('agl-menu-popup-doc').getByRole('button', { name: 'Show' });
    // The page also shows an inline menu, which is a role="menu" list all the time.
    const menu = page.locator('.p-menu-overlay [role="menu"]');
    await expect(menu).toHaveCount(0);

    // Escape.
    await show.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(show).toBeFocused();

    // Opened with a key, it marks its first item, and an item is chosen with Enter.
    await page.keyboard.press('Enter');
    await expect(menu).toBeFocused();
    await expect(menu.getByRole('menuitem').first()).toHaveAttribute('data-p-focused', 'true');
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(show).toBeFocused();
});

test('Popover: Escape closes it, with focus still on the button that opened it', async ({ page }) => {
    await page.goto('/popover');
    await hydrated(page);

    const show = page.locator('agl-popover-basic-doc').getByRole('button', { name: 'Show' });
    const panel = page.locator('.p-popover');
    await expect(panel).toHaveCount(0);

    await show.focus();
    await page.keyboard.press('Enter');
    await expect(panel).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(show).toBeFocused();
});

test('Dialog, modal: Tab and Shift+Tab keep focus inside it', async ({ page }) => {
    await page.goto('/dialog');
    await hydrated(page);

    const show = page.locator('agl-dialog-modal-doc').getByRole('button', { name: 'Show modal' });
    const dialog = page.getByRole('dialog');

    await show.focus();
    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();

    // Twelve presses each way go round the dialog's three buttons several times.
    for (const key of ['Tab', 'Shift+Tab']) {
        for (let i = 1; i <= 12; i++) {
            await page.keyboard.press(key);
            await expect(dialog.locator(':focus'), `${key} ×${i} keeps focus inside`).toHaveCount(1);
        }
    }
});

test('TieredMenu popup: closing it from the keyboard puts focus back on the button that opened it', async ({ page }) => {
    await page.goto('/tieredmenu');
    await hydrated(page);

    const show = page.locator('agl-tieredmenu-popup-doc').getByRole('button', { name: 'Show' });
    // The root list; a submenu is a second list inside it.
    const menu = page.locator('.p-tieredmenu-overlay [role="menu"]').first();

    // Escape.
    await show.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(show).toBeFocused();

    // File > Open, chosen with Enter. File, the first item, is marked as the menu opens.
    await page.keyboard.press('Enter');
    await expect(menu).toBeFocused();
    await expect(menu.getByRole('menuitem', { name: 'File' })).toHaveAttribute('data-p-focused', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('menuitem', { name: 'Open' })).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(menu).toBeHidden();
    await expect(show).toBeFocused();
});

test('Toast: keyboard focus on a message keeps it past its life, and it closes once focus leaves', async ({ page }) => {
    await page.goto('/toast');
    await hydrated(page);

    const demo = page.locator('agl-toast-basic-doc');
    const show = demo.getByRole('button', { name: 'Show' });
    const message = demo.locator('[role="alert"]');

    await show.focus();
    await page.keyboard.press('Enter');
    await expect(message).toHaveCount(1);
    await page.keyboard.press('Shift+Tab');
    await expect(message.getByRole('button')).toBeFocused();

    // The demo's life is the default 3000 ms; with focus in the message it has to outlast that.
    await page.waitForTimeout(4000);
    await expect(message).toHaveCount(1);

    await show.focus();
    await expect(message).toHaveCount(0, { timeout: 6000 });
});

/** axe over one demo, with the state a key has just put it in: what the sweep at rest cannot see. */
async function axeViolations(page: Page, demo: string) {
    const result = await new AxeBuilder({ page }).include(demo).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();

    return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test('Table, cell editing: Tab reaches each editable cell, Enter or F2 opens its editor, and Enter or Escape closes it with focus back on the cell', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-celledit-doc');
    const name = demo.getByRole('cell', { name: 'Bamboo Watch' });
    const quantity = name.locator('xpath=following-sibling::td[1]');

    // An editable cell is a tab stop and the code cell is not, so Tab goes from one editable cell to the next.
    // (Not from a click on the code cell: on the site, a click there focuses the page's main element.)
    await expect(demo.getByRole('cell', { name: 'f230fh0g3' })).not.toHaveAttribute('tabindex');
    await name.focus();
    await page.keyboard.press('Tab');
    await expect(quantity).toBeFocused();
    await expect(quantity).not.toHaveCSS('outline-style', 'none');

    // F2 opens the quantity editor; Enter closes it with the new value.
    await page.keyboard.press('F2');
    const quantityInput = demo.getByRole('spinbutton', { name: 'Quantity' });
    await expect(quantityInput).toBeFocused();
    await quantityInput.fill('30');
    await page.keyboard.press('Enter');
    await expect(quantityInput).toHaveCount(0);
    await expect(quantity).toBeFocused();
    await expect(quantity).toHaveText('30');

    // Enter opens the name editor, which axe finds named; Escape closes it.
    await page.keyboard.press('Shift+Tab');
    await expect(name).toBeFocused();
    await page.keyboard.press('Enter');
    const nameInput = demo.getByRole('textbox', { name: 'Name' });
    await expect(nameInput).toBeFocused();
    expect(await axeViolations(page, 'agl-table-celledit-doc')).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(nameInput).toHaveCount(0);
    await expect(name).toBeFocused();
});

test('TreeTable, cell editing: Tab reaches each editable cell, Enter or F2 opens its editor, the caret keys stay in it, and Enter or Escape closes it with focus back on the cell', async ({ page }) => {
    await page.goto('/treetable');
    await hydrated(page);

    const demo = page.locator('agl-treetable-celledit-doc');
    const row = demo.getByRole('row', { name: /Documents/ });
    const size = row.getByRole('gridcell').nth(1);
    const type = row.getByRole('gridcell').nth(2);

    // From the row's toggler, Tab lands on the size cell, then on the type cell.
    await expect(size).toHaveText('75kb');
    await row.getByRole('button').focus();
    await page.keyboard.press('Tab');
    await expect(size).toBeFocused();
    await expect(size).not.toHaveCSS('outline-style', 'none');

    // Enter opens the size editor; Enter closes it with the new value.
    await page.keyboard.press('Enter');
    const sizeInput = demo.getByRole('textbox', { name: 'Size' });
    await expect(sizeInput).toBeFocused();
    await sizeInput.fill('80kb');

    // The caret keys stay in the editor rather than moving between rows.
    await page.keyboard.press('End');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.type('X');
    await expect(sizeInput).toHaveValue('80Xkb');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Home');
    await expect(sizeInput).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(sizeInput).toHaveCount(0);
    await expect(size).toBeFocused();
    await expect(size).toHaveText('80Xkb');

    // F2 opens the type editor, which axe finds named; Escape closes it.
    await page.keyboard.press('Tab');
    await expect(type).toBeFocused();
    await page.keyboard.press('F2');
    const typeInput = demo.getByRole('textbox', { name: 'Type' });
    await expect(typeInput).toBeFocused();
    expect(await axeViolations(page, 'agl-treetable-celledit-doc')).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(typeInput).toHaveCount(0);
    await expect(type).toBeFocused();
});

test('Table, selection: the arrows move between rows, Enter or Space selects one, and the selected row is then the one tab stop among them', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-selection-doc');
    const row = (name: string) => demo.getByRole('row', { name: new RegExp(`^${name} `) });
    const selected = demo.getByText(/^Selected:/);
    const stops = () => demo.locator('tbody tr').evaluateAll((rows) => rows.map((r) => r.getAttribute('tabindex')));

    // Until a row is selected, every row is a tab stop.
    expect(await stops()).toEqual(['0', '0', '0', '0', '0']);

    await row('Bamboo Watch').focus();
    await page.keyboard.press('ArrowDown');
    await expect(row('Black Watch')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(selected).toHaveText('Selected: Black Watch');

    await page.keyboard.press('ArrowDown');
    await expect(row('Blue Band')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(selected).toHaveText('Selected: Blue Band');
    expect(await axeViolations(page, 'agl-table-selection-doc')).toEqual([]);

    // Then the selected row is the one tab stop, so Tab leaves the table from it.
    await expect.poll(stops).toEqual(['-1', '-1', '0', '-1', '-1']);
    await page.keyboard.press('Tab');
    await expect(row('Blue Band')).not.toBeFocused();
    expect(await page.evaluate(() => !!document.activeElement?.closest('agl-table-selection-doc tbody'))).toBe(false);

    // A click selects too, and moves the tab stop with it.
    await row('Bracelet').click();
    await expect(selected).toHaveText('Selected: Bracelet');
    await expect.poll(stops).toEqual(['-1', '-1', '-1', '-1', '0']);
});

test('Table, double-click selection: the rows take focus, the arrows move between them, and Enter or Space selects one, as a double click does', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-doubleclick-doc');
    const row = (name: string) => demo.getByRole('row', { name: new RegExp(`^${name} `) });
    const selected = demo.getByText(/^Selected:/);

    await row('Bamboo Watch').focus();
    await page.keyboard.press('ArrowDown');
    await expect(row('Black Watch')).toBeFocused();
    await expect(row('Black Watch')).not.toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Enter');
    await expect(selected).toHaveText('Selected: Black Watch');

    await page.keyboard.press('ArrowDown');
    await expect(row('Blue Band')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(selected).toHaveText('Selected: Blue Band');
    expect(await axeViolations(page, 'agl-table-doubleclick-doc')).toEqual([]);

    // Once a row is selected, it is the one tab stop among the rows.
    await expect(row('Blue Band')).toHaveAttribute('tabindex', '0');
    await expect(row('Bamboo Watch')).toHaveAttribute('tabindex', '-1');
    await expect(row('Bracelet')).toHaveAttribute('tabindex', '-1');

    // A double click still selects.
    await row('Bracelet').dblclick();
    await expect(selected).toHaveText('Selected: Bracelet');
});

test('TreeTable, double-click selection: Enter or Space on a focused row selects it, as a double click does', async ({ page }) => {
    await page.goto('/treetable');
    await hydrated(page);

    const demo = page.locator('agl-treetable-doubleclick-doc');
    const row = (name: string) => demo.getByRole('row', { name: new RegExp(`${name} `) });
    const selected = demo.getByText(/^Selected:/);

    await row('Documents').focus();
    await page.keyboard.press('Enter');
    await expect(selected).toHaveText('Selected: Documents');

    await page.keyboard.press('ArrowDown');
    await expect(row('Pictures')).toBeFocused();
    await expect(row('Pictures')).not.toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Space');
    await expect(selected).toHaveText('Selected: Pictures');
    expect(await axeViolations(page, 'agl-treetable-doubleclick-doc')).toEqual([]);

    // A double click still selects.
    await row('Documents').dblclick();
    await expect(selected).toHaveText('Selected: Documents');
});

test('Table, column resizing: each resizer is a named tab stop that reports its column width, and the arrow keys resize the column by 10 px', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-resize-doc');
    const code = demo.getByRole('columnheader', { name: /^Code / });
    const name = demo.getByRole('columnheader', { name: /^Name / });
    const codeResizer = code.getByRole('separator', { name: 'Resize column' });
    const nameResizer = name.getByRole('separator', { name: 'Resize column' });
    const width = async () => (await code.boundingBox())!.width;

    // Tab goes from one resizer to the next, and shows the focus ring.
    await codeResizer.focus();
    await page.keyboard.press('Tab');
    await expect(nameResizer).toBeFocused();
    await expect(nameResizer).not.toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Shift+Tab');
    await expect(codeResizer).toBeFocused();
    expect(Number(await codeResizer.getAttribute('aria-valuenow'))).toBeCloseTo(await width(), -1);
    expect(await axeViolations(page, 'agl-table-resize-doc')).toEqual([]);

    const before = await width();
    await page.keyboard.press('ArrowRight');
    await expect.poll(width).toBeCloseTo(before + 10, 0);
    expect(Number(await codeResizer.getAttribute('aria-valuenow'))).toBeCloseTo(before + 10, -1);
    await page.keyboard.press('ArrowLeft');
    await expect.poll(width).toBeCloseTo(before, 0);

    // In fit mode the last column has no next column to give or take width, so its resizer is hidden and takes no focus.
    await expect(demo.getByRole('columnheader', { name: /^Category/ }).getByRole('separator', { includeHidden: true })).toBeHidden();
});

test('TreeTable, column resizing: each resizer is a named tab stop, and the arrow keys widen and narrow its column by 10 px', async ({ page }) => {
    await page.goto('/treetable');
    await hydrated(page);

    const demo = page.locator('agl-treetable-resize-doc');
    const name = demo.getByRole('columnheader', { name: /^Name / });
    const size = demo.getByRole('columnheader', { name: /^Size / });
    const nameResizer = name.getByRole('separator', { name: 'Resize column' });
    const sizeResizer = size.getByRole('separator', { name: 'Resize column' });
    const width = async () => (await size.boundingBox())!.width;

    await nameResizer.focus();
    await page.keyboard.press('Tab');
    await expect(sizeResizer).toBeFocused();
    await expect(sizeResizer).not.toHaveCSS('outline-style', 'none');
    expect(await axeViolations(page, 'agl-treetable-resize-doc')).toEqual([]);

    const before = await width();
    await page.keyboard.press('ArrowRight');
    await expect.poll(width).toBeCloseTo(before + 10, 0);
    await page.keyboard.press('ArrowLeft');
    await expect.poll(width).toBeCloseTo(before, 0);
});

test('TreeTable, row toggle: ArrowRight and ArrowLeft open and close a row, and its toggle button is named for the row state', async ({ page }) => {
    await page.goto('/treetable');
    await hydrated(page);

    const demo = page.locator('agl-treetable-basic-doc');
    const documents = demo.getByRole('row', { name: /Documents/ });
    const toggle = documents.getByRole('button');
    const work = demo.getByRole('row', { name: /Work/ });

    await expect(toggle).toHaveAccessibleName('Row Collapsed');
    await expect(work).toHaveCount(0);

    // ArrowRight opens the row and moves to its first child; ArrowLeft there goes back to the parent, and once more closes it.
    await documents.focus();
    await page.keyboard.press('ArrowRight');
    await expect(work).toBeFocused();
    await expect(documents).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveAccessibleName('Row Expanded');
    expect(await axeViolations(page, 'agl-treetable-basic-doc')).toEqual([]);

    await page.keyboard.press('ArrowLeft');
    await expect(documents).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(work).toHaveCount(0);
    await expect(toggle).toHaveAccessibleName('Row Collapsed');

    // A click on the button opens it as well.
    await toggle.click();
    await expect(work).toHaveCount(1);
    await expect(toggle).toHaveAccessibleName('Row Expanded');
});

test('Site: the skip link moves focus to the content, and a click in the page does not, so Tab carries on from the clicked spot', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const main = page.locator('main#content');
    const copy = main.getByRole('button', { name: 'Copy as Markdown' }).first();

    // The skip link is the first tab stop, and Enter on it moves focus to this page's content. The
    // page has <base href="/">, so following the link as a plain "#content" would load the home page.
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/table$/);
    await expect(main).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(copy).toBeFocused();

    // Once focus has left it, the content is no longer focusable, so a click in the page leaves
    // focus where the reader clicked and the next Tab goes to the next control after that spot.
    await expect(main).not.toHaveAttribute('tabindex');
    const text = page.locator('agl-table-selection-doc').getByText(/^Selected:/);
    await text.click();
    await expect(main).not.toBeFocused();
    await page.keyboard.press('Tab');
    await expect(copy).not.toBeFocused();
    expect(await text.evaluate((clicked) => !!(clicked.compareDocumentPosition(document.activeElement!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
});

/**
 * Waits until Angular has rendered what was just typed. The Clear button sets the note back to ''.
 * Pressed in the same frame as the typing, before Angular has seen the typed text, the bound value
 * is '' both before and after, so Angular has nothing to write and the field keeps the text. No
 * one types and presses a button within one frame, so the tests wait for it. A zoneless
 * application renders on the next animation frame.
 */
const angularHasRendered = (page: Page) => page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

test('Table, fields in a selectable row: the caret keys and Ctrl+A stay in the note, Space presses the button, and the row itself still selects', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-rowfields-doc');
    const row = (name: string) => demo.getByRole('row', { name: new RegExp(`^${name} `) });
    const note = demo.getByRole('textbox', { name: 'Note on Black Watch' });
    const clear = demo.getByRole('button', { name: 'Clear the note on Black Watch' });
    const selected = demo.getByText(/^Selected:/);

    // ArrowLeft moves the caret. ArrowDown, ArrowUp, Home and End stay in the note too, so what is
    // typed next still lands there. Where they put the caret is the platform's: on macOS, Home and
    // End do not move it at all.
    await note.focus();
    await page.keyboard.type('a b');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.type('X');
    await expect(note).toHaveValue('aX b');
    for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) await page.keyboard.press(key);
    await page.keyboard.type('!');
    await expect(note).toBeFocused();
    await expect(note).toHaveValue(/^(?=.*!)(?=.*X).{5}$/);

    // Ctrl+A or Cmd+A selects the note's text, not every row.
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('new');
    await expect(note).toHaveValue('new');
    await expect(selected).toHaveText('Selected: none');

    // Space presses the button in the row, and does not select the row.
    await angularHasRendered(page);
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await page.keyboard.press('Space');
    await expect(note).toHaveValue('');
    await expect(selected).toHaveText('Selected: none');

    // On the row itself, the keys still move between rows and select.
    await row('Bamboo Watch').focus();
    await page.keyboard.press('ArrowDown');
    await expect(row('Black Watch')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(selected).toHaveText('Selected: Black Watch');
    expect(await axeViolations(page, 'agl-table-rowfields-doc')).toEqual([]);
});

test('TreeTable, fields in a selectable row: Space and Enter type in the note and press the button, and the row itself still selects', async ({ page }) => {
    await page.goto('/treetable');
    await hydrated(page);

    const demo = page.locator('agl-treetable-rowfields-doc');
    const note = demo.getByRole('textbox', { name: 'Note on Documents' });
    const clear = demo.getByRole('button', { name: 'Clear the note on Documents' });
    const selected = demo.getByText(/^Selected:/);

    // A space goes into the note, and Enter there does not select the row.
    await note.focus();
    await page.keyboard.type('a b');
    await page.keyboard.press('Enter');
    await expect(note).toHaveValue('a b');
    await expect(selected).toHaveText('Selected: none');

    // Enter presses the button, and so does Space, without selecting the row.
    await angularHasRendered(page);
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(note).toHaveValue('');
    await note.focus();
    await page.keyboard.type('c');
    await expect(note).toHaveValue('c');
    await angularHasRendered(page);
    await page.keyboard.press('Tab');
    await expect(clear).toBeFocused();
    await page.keyboard.press('Space');
    await expect(note).toHaveValue('');
    await expect(selected).toHaveText('Selected: none');

    // Space on the row itself selects it. The row's name starts with its toggle button's.
    const documents = demo.getByRole('row', { name: /Row (Collapsed|Expanded) Documents / });
    await documents.focus();
    await page.keyboard.press('Space');
    await expect(selected).toHaveText('Selected: Documents');
    expect(await axeViolations(page, 'agl-treetable-rowfields-doc')).toEqual([]);
});

test('TreeTable, checkbox selection: each row checkbox is named for its state, and Space or Enter on the row checks it as a click does', async ({ page }) => {
    await page.goto('/treetable');
    await hydrated(page);

    const demo = page.locator('agl-treetable-checkboxselection-doc');
    const row = (name: string) => demo.getByRole('row').filter({ hasText: name });
    const box = (name: string) => row(name).getByRole('checkbox');
    const checked = demo.getByText(/^Checked:/);

    // Every checkbox has a name before anything is checked.
    for (const name of ['Reports', 'Sales', 'Stock', 'Settings']) {
        await expect(box(name)).toHaveAccessibleName('Row Unselected');
    }

    // A click checks one child, and its branch shows as mixed.
    await box('Sales').click();
    await expect(box('Sales')).toBeChecked();
    await expect(box('Sales')).toHaveAccessibleName('Row Selected');
    await expect(box('Reports')).toHaveJSProperty('indeterminate', true);
    await expect(checked).toHaveText('Checked: Sales');

    // Space on the other child's row checks it, and with it the whole branch.
    await row('Stock').focus();
    await page.keyboard.press('Space');
    await expect(box('Stock')).toBeChecked();
    await expect(box('Reports')).toBeChecked();
    await expect(box('Reports')).toHaveAccessibleName('Row Selected');
    await expect(checked).toHaveText('Checked: Reports, Sales, Stock');

    // Enter on the branch unchecks it and its children.
    await row('Reports').focus();
    await page.keyboard.press('Enter');
    await expect(checked).toHaveText('Checked: none');
    await expect(box('Sales')).not.toBeChecked();
    await expect(box('Sales')).toHaveAccessibleName('Row Unselected');

    // The rows are the table's one tab stop: Tab from a row leaves the table instead of stopping on each checkbox.
    await row('Sales').focus();
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('agl-treetable-checkboxselection-doc tbody'))).toBe(false);
    expect(await axeViolations(page, 'agl-treetable-checkboxselection-doc')).toEqual([]);
});

test('Table, checkbox selection: the row and header checkboxes are named for their state from the start, and the names follow every change', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-checkboxselection-doc');
    const tasks = ['Write the agenda', 'Book the room', 'Send the invites', 'Order lunch'];
    const all = demo.getByRole('columnheader').getByRole('checkbox');
    const box = (task: string) => demo.getByRole('row').filter({ hasText: task }).getByRole('checkbox');
    const selected = demo.getByText(/^Selected:/);

    // Named before anything is checked.
    await expect(all).toHaveAccessibleName('All items unselected');
    for (const task of tasks) await expect(box(task)).toHaveAccessibleName('Row Unselected');

    // Tab from the header checkbox to the rows, and Space checks one, then a second.
    await all.focus();
    await page.keyboard.press('Tab');
    await expect(box('Write the agenda')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(box('Book the room')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(box('Book the room')).toBeChecked();
    await expect(box('Book the room')).toHaveAccessibleName('Row Selected');
    await expect(box('Write the agenda')).toHaveAccessibleName('Row Unselected');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    await expect(box('Send the invites')).toHaveAccessibleName('Row Selected');
    await expect(selected).toHaveText('Selected: Book the room, Send the invites');

    // Space again unchecks it, and the name goes back.
    await page.keyboard.press('Space');
    await expect(box('Send the invites')).toHaveAccessibleName('Row Unselected');

    // The header checkbox checks every row, and unchecks them.
    await all.click();
    await expect(all).toHaveAccessibleName('All items selected');
    for (const task of tasks) await expect(box(task)).toHaveAccessibleName('Row Selected');
    await all.click();
    await expect(all).toHaveAccessibleName('All items unselected');
    for (const task of tasks) await expect(box(task)).toHaveAccessibleName('Row Unselected');
    await expect(selected).toHaveText('Selected: none');
    expect(await axeViolations(page, 'agl-table-checkboxselection-doc')).toEqual([]);
});

test('Table, global filter: the labelled search box filters the rows on the named fields as you type, and says when none match', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-globalfilter-doc');
    const search = demo.getByRole('searchbox', { name: 'Search products', exact: true });
    const names = () => demo.locator('tbody tr td:first-child').allInnerTexts();
    const all = ['Bamboo Watch', 'Black Watch', 'Blue Band', 'Blue T-Shirt', 'Bracelet'];

    expect(await names()).toEqual(all);
    expect(await axeViolations(page, 'agl-table-globalfilter-doc')).toEqual([]);

    // Name is one of the fields, and the match ignores case.
    await search.focus();
    await page.keyboard.type('watch');
    await expect.poll(names).toEqual(['Bamboo Watch', 'Black Watch']);

    // So is category.
    await search.fill('');
    await page.keyboard.type('fitness');
    await expect.poll(names).toEqual(['Blue Band']);

    // Quantity is not, so a number matches nothing.
    await search.fill('');
    await page.keyboard.type('24');
    await expect(demo.locator('tbody tr')).toHaveText(['No products found.']);
    expect(await axeViolations(page, 'agl-table-globalfilter-doc')).toEqual([]);

    // An empty search shows every row again.
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await expect.poll(names).toEqual(all);
});

test('Table, column filter: Enter opens the menu with focus inside, Enter in its field filters, and Apply, Clear or Escape close it with focus back on the button', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-columnfilter-doc');
    const names = () => demo.locator('tbody tr td:first-child').allInnerTexts();
    const all = ['Bamboo Watch', 'Black Watch', 'Blue Band', 'Blue T-Shirt', 'Bracelet'];
    // While it is open, the menu is attached at the end of the page, outside the demo.
    const menu = (name: string) => page.getByRole('dialog', { name, exact: true });
    // The button is named for what it does next: Show Filter Menu, then Hide Filter Menu while the menu is open.
    const button = (name: string) => demo.getByRole('columnheader', { name: new RegExp(`^${name}`) }).getByRole('button', { name: /^(Show|Hide) Filter Menu$/ });
    const open = async (name: string) => {
        await button(name).focus();
        await page.keyboard.press('Enter');
        await expect(menu(name)).toBeVisible();
        await expect(button(name)).toHaveAttribute('aria-expanded', 'true');
        await expect(button(name)).toHaveAccessibleName('Hide Filter Menu');
        // Focus moves into the menu, on its first control.
        await expect(menu(name).getByRole('combobox').first()).toBeFocused();
    };
    const closed = async (name: string) => {
        await expect(menu(name)).toBeHidden();
        await expect(button(name)).toBeFocused();
        await expect(button(name)).toHaveAttribute('aria-expanded', 'false');
        await expect(button(name)).toHaveAccessibleName('Show Filter Menu');
    };

    await expect(button('Name')).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(button('Name')).toHaveAttribute('aria-expanded', 'false');
    await expect(button('Name')).toHaveAccessibleName('Show Filter Menu');

    // Enter in the field applies the filter and leaves the menu open.
    await open('Name');
    expect(await axeViolations(page, '[role="dialog"]')).toEqual([]);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(menu('Name').getByRole('textbox', { name: 'Name', exact: true })).toBeFocused();
    await page.keyboard.type('Bl');
    await page.keyboard.press('Enter');
    await expect.poll(names).toEqual(['Black Watch', 'Blue Band', 'Blue T-Shirt']);
    await expect(menu('Name')).toBeVisible();

    // Apply closes it, and the filter stays.
    await menu('Name').getByRole('button', { name: 'Apply', exact: true }).focus();
    await page.keyboard.press('Enter');
    await closed('Name');
    expect(await names()).toEqual(['Black Watch', 'Blue Band', 'Blue T-Shirt']);

    // Escape closes it too.
    await open('Name');
    await page.keyboard.press('Escape');
    await closed('Name');

    // Clear closes it and shows every row again.
    await open('Name');
    await menu('Name').getByRole('button', { name: 'Clear', exact: true }).focus();
    await page.keyboard.press('Enter');
    await closed('Name');
    expect(await names()).toEqual(all);

    // A numeric column has a number field, named for the column.
    await open('Quantity');
    await menu('Quantity').getByRole('spinbutton', { name: 'Quantity', exact: true }).focus();
    await page.keyboard.type('24');
    await page.keyboard.press('Enter');
    await expect.poll(names).toEqual(['Bamboo Watch']);
    await page.keyboard.press('Escape');
    await closed('Quantity');
    expect(await axeViolations(page, 'agl-table-columnfilter-doc')).toEqual([]);
});

test('Table, radio selection: the row radios are one group, which Tab reaches once, and the arrow keys move the choice and the selection with it', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-radioselection-doc');
    const radio = (name: string) => demo.getByRole('radio', { name, exact: true });
    const selected = demo.getByText(/^Selected:/);
    const checked = () => demo.getByRole('radio').evaluateAll((radios) => radios.map((r) => (r as HTMLInputElement).checked));

    expect(await checked()).toEqual([false, false, false, false]);
    await expect(selected).toHaveText('Selected: none');
    expect(await axeViolations(page, 'agl-table-radioselection-doc')).toEqual([]);

    await radio('Solo').focus();
    await page.keyboard.press('Space');
    await expect(selected).toHaveText('Selected: Solo');

    await page.keyboard.press('ArrowDown');
    await expect(radio('Team')).toBeFocused();
    await expect(selected).toHaveText('Selected: Team');
    await page.keyboard.press('ArrowDown');
    await expect(selected).toHaveText('Selected: Business');
    await page.keyboard.press('ArrowUp');
    await expect(radio('Team')).toBeFocused();
    await expect(selected).toHaveText('Selected: Team');
    expect(await checked()).toEqual([false, true, false, false]);

    // Tab leaves the group, and Shift+Tab comes back to the chosen radio.
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.type)).not.toBe('radio');
    await page.keyboard.press('Shift+Tab');
    await expect(radio('Team')).toBeFocused();

    // A click chooses too.
    await radio('Enterprise').click();
    await expect(selected).toHaveText('Selected: Enterprise');
    expect(await checked()).toEqual([false, false, false, true]);
    expect(await axeViolations(page, 'agl-table-radioselection-doc')).toEqual([]);
});

test('Table, row expansion: each toggle is named for its row and says whether the details are shown, and Enter or Space shows and hides them with focus kept on it', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-rowexpansion-doc');
    const toggle = (order: string) => demo.getByRole('button', { name: `Items of order ${order}`, exact: true });
    const rows = () => demo.locator('tbody tr').allInnerTexts();

    for (const order of ['1001', '1002', '1003']) await expect(toggle(order)).toHaveAttribute('aria-expanded', 'false');
    expect(await rows()).toHaveLength(3);
    expect(await axeViolations(page, 'agl-table-rowexpansion-doc')).toEqual([]);

    // Enter shows the details, in a row right below the order, and focus stays on the toggle.
    await toggle('1001').focus();
    await page.keyboard.press('Enter');
    await expect(toggle('1001')).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle('1001')).toBeFocused();
    await expect.poll(rows).toHaveLength(4);
    expect((await rows())[1]).toMatch(/1 × Bamboo Watch\s+2 × Blue Band/);

    // Space hides them.
    await page.keyboard.press('Space');
    await expect(toggle('1001')).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle('1001')).toBeFocused();
    await expect.poll(rows).toHaveLength(3);

    // More than one row can be open, and a click toggles as the keys do.
    await page.keyboard.press('Space');
    await toggle('1003').click();
    await expect(toggle('1003')).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle('1002')).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(rows).toHaveLength(5);
    expect(await axeViolations(page, 'agl-table-rowexpansion-doc')).toEqual([]);
});

test('Table, lazy loading: each page is asked for as the paginator is used from the keyboard, and focus stays in the paginator', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-lazy-doc');
    const ids = () => demo.locator('tbody tr td:first-child').allInnerTexts();
    const pager = (name: string) => demo.getByRole('button', { name, exact: true });

    await expect.poll(ids).toEqual(['1', '2', '3', '4', '5']);
    await expect(demo.locator('table')).not.toHaveAttribute('aria-busy');
    expect(await axeViolations(page, 'agl-table-lazy-doc')).toEqual([]);

    // While a page loads the table says it is busy, and stops saying so once the rows are in.
    await demo.locator('table').evaluate((table) => {
        const seen: (string | null)[] = [];
        (window as unknown as { busy: (string | null)[] }).busy = seen;
        new MutationObserver(() => seen.push(table.getAttribute('aria-busy'))).observe(table, { attributes: true, attributeFilter: ['aria-busy'] });
    });
    await pager('Next Page').focus();
    await page.keyboard.press('Enter');
    await expect.poll(ids).toEqual(['6', '7', '8', '9', '10']);
    await expect(pager('Next Page')).toBeFocused();
    await expect.poll(() => page.evaluate(() => (window as unknown as { busy: (string | null)[] }).busy)).toEqual(['true', null]);

    await pager('3').focus();
    await page.keyboard.press('Enter');
    await expect.poll(ids).toEqual(['11', '12', '13', '14', '15']);
    await expect(pager('3')).toHaveAttribute('aria-current', 'page');

    // The last page has the last three of 23, and Last Page, now disabled, hands focus to the paginator.
    await pager('Last Page').focus();
    await page.keyboard.press('Enter');
    await expect.poll(ids).toEqual(['21', '22', '23']);
    await expect(pager('Last Page')).toBeDisabled();
    expect(await page.evaluate(() => !!document.activeElement?.closest('agl-table-lazy-doc agl-paginator'))).toBe(true);
    expect(await axeViolations(page, 'agl-table-lazy-doc')).toEqual([]);
});

test('Table, column reordering: a header dragged onto another moves its column, and the cells follow', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-reordercolumns-doc');
    const header = (name: string) => demo.getByRole('columnheader', { name, exact: true });

    expect(await demo.locator('thead th').allInnerTexts()).toEqual(['Name', 'Category', 'Quantity']);
    expect(await axeViolations(page, 'agl-table-reordercolumns-doc')).toEqual([]);

    // Dropped on the left half of Name, Quantity goes before it.
    await header('Quantity').dragTo(header('Name'), { targetPosition: { x: 4, y: 10 } });
    await expect.poll(() => demo.locator('thead th').allInnerTexts()).toEqual(['Quantity', 'Name', 'Category']);
    await expect(demo.getByText(/^Columns:/)).toHaveText('Columns: Quantity, Name, Category');
    expect(await demo.locator('tbody tr').first().locator('td').allInnerTexts()).toEqual(['24', 'Bamboo Watch', 'Accessories']);
});

test('Table, row reordering: Move up and Move down reorder the rows from the keyboard with focus kept on the moved row, and the handle still drags', async ({ page }) => {
    await page.goto('/table');
    await hydrated(page);

    const demo = page.locator('agl-table-reorderrows-doc');
    const move = (name: string) => demo.getByRole('button', { name, exact: true });
    const order = demo.getByText(/^Order:/);

    await expect(order).toHaveText('Order: Plan, Build, Test, Ship');
    await expect(move('Move Plan up')).toBeDisabled();
    await expect(move('Move Ship down')).toBeDisabled();
    expect(await axeViolations(page, 'agl-table-reorderrows-doc')).toEqual([]);

    // Build goes first. Its up button is then disabled, so focus goes to its down button.
    await move('Move Build up').focus();
    await page.keyboard.press('Enter');
    await expect(order).toHaveText('Order: Build, Plan, Test, Ship');
    await expect(move('Move Build down')).toBeFocused();

    // And back down twice, focus staying on the same button.
    await page.keyboard.press('Enter');
    await expect(order).toHaveText('Order: Plan, Build, Test, Ship');
    await expect(move('Move Build down')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(order).toHaveText('Order: Plan, Test, Build, Ship');
    await expect(move('Move Build down')).toBeFocused();

    // The handle drags a row to a new place.
    await demo.locator('tbody tr').nth(3).locator('[aglReorderableRowHandle]').dragTo(demo.locator('tbody tr').nth(0), { targetPosition: { x: 50, y: 3 } });
    await expect(order).toHaveText('Order: Ship, Plan, Test, Build');
    expect(await demo.locator('tbody tr td:nth-child(2)').allInnerTexts()).toEqual(['Ship', 'Plan', 'Test', 'Build']);
    expect(await axeViolations(page, 'agl-table-reorderrows-doc')).toEqual([]);
});
