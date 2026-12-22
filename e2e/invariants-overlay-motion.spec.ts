import { expect, test, type Page } from '@playwright/test';

/**
 * How a floating layer comes and goes: an anchored panel (select, menu, popover, date picker), a
 * dialog, a drawer, and the dimmed page behind a modal one.
 *
 * Lux names the timing in `semantic.motion`. A layer arrives on a decelerating curve and leaves on
 * an accelerating one, in less time than it took to arrive: the reader asked for it to go, and a
 * layer that lingers is in the way. The dimmed page clears no later than the dialog over it,
 * because the dialog takes the mask away when its own leave ends, and a mask still half dark at
 * that moment would vanish in one frame.
 *
 * The rules that read those tokens ship in @anguless/angulux-styles and in the drawer's own style,
 * to every application, whatever preset it runs. Under a preset that has no `motion` tokens (the
 * upstream one here) every value is the one it had before the tokens existed: the fallback of
 * each variable is the old literal, and the second test holds it there.
 *
 * The page is apps/verify/src/lux-layers.ts: `view=dialog` loads the dialog's style and the shared
 * one, `view=drawer` the drawer's. The timing is read from a hidden element given the class the
 * motion puts on a layer, so it is the timing the motion waits for, without waiting for it.
 */

interface Timing {
    duration: string;
    easing: string;
}

const DIALOG_VIEW = {
    overlayEnter: 'p-anchored-overlay-enter-active',
    overlayLeave: 'p-anchored-overlay-leave-active',
    modalEnter: 'p-dialog-enter-active',
    modalLeave: 'p-dialog-leave-active',
    maskEnter: 'p-overlay-mask-enter-active',
    maskLeave: 'p-overlay-mask-leave-active'
};

const DRAWER_VIEW = {
    drawerEnter: 'p-drawer-enter-right',
    drawerLeave: 'p-drawer-leave-right'
};

async function timings<T extends Record<string, string>>(page: Page, preset: string, view: 'dialog' | 'drawer', classes: T): Promise<Record<keyof T, Timing>> {
    await page.goto(`/lux-layers?preset=${preset}&view=${view}`);
    await expect(page.locator(view === 'dialog' ? '.p-dialog' : '.p-drawer')).toBeVisible();

    return page.evaluate((names) => {
        const read: Record<string, Timing> = {};

        for (const [key, name] of Object.entries(names)) {
            const probe = document.createElement('div');
            probe.className = name;
            probe.style.display = 'none';
            document.body.append(probe);
            const style = getComputedStyle(probe);
            read[key] = { duration: style.animationDuration, easing: style.animationTimingFunction };
            probe.remove();
        }

        return read;
    }, classes) as Promise<Record<keyof T, Timing>>;
}

const DECELERATE = 'cubic-bezier(0.19, 1, 0.22, 1)';
const ACCELERATE = 'cubic-bezier(0.4, 0, 1, 1)';
const DRAWER_CURVE = 'cubic-bezier(0.32, 0.72, 0, 1)';

for (const preset of ['lux', 'compact']) {
    test(`under ${preset}, every layer leaves faster than it arrives, on an accelerating curve, and the mask clears with the dialog`, async ({ page }) => {
        const layers = await timings(page, preset, 'dialog', DIALOG_VIEW);

        expect(layers.overlayEnter).toEqual({ duration: '0.3s', easing: DECELERATE });
        expect(layers.overlayLeave).toEqual({ duration: '0.15s', easing: ACCELERATE });
        expect(layers.modalEnter).toEqual({ duration: '0.3s', easing: DECELERATE });
        expect(layers.modalLeave).toEqual({ duration: '0.15s', easing: ACCELERATE });
        expect(layers.maskLeave.duration).toBe('0.15s');

        const drawer = await timings(page, preset, 'drawer', DRAWER_VIEW);

        expect(drawer.drawerEnter).toEqual({ duration: '0.5s', easing: DRAWER_CURVE });
        expect(drawer.drawerLeave).toEqual({ duration: '0.3s', easing: ACCELERATE });
    });
}

test('under a preset with no motion tokens, every layer keeps the timing it had before they existed', async ({ page }) => {
    const layers = await timings(page, 'aura', 'dialog', DIALOG_VIEW);

    expect(layers.overlayEnter).toEqual({ duration: '0.3s', easing: DECELERATE });
    expect(layers.overlayLeave).toEqual({ duration: '0.3s', easing: DECELERATE });
    expect(layers.modalEnter).toEqual({ duration: '0.3s', easing: DECELERATE });
    expect(layers.modalLeave).toEqual({ duration: '0.3s', easing: DECELERATE });
    // The mask leaves in the time it arrives in: the preset's mask.transition.duration, both ways.
    expect(layers.maskLeave.duration).toBe(layers.maskEnter.duration);

    const drawer = await timings(page, 'aura', 'drawer', DRAWER_VIEW);

    expect(drawer.drawerEnter).toEqual({ duration: '0.5s', easing: DRAWER_CURVE });
    expect(drawer.drawerLeave).toEqual({ duration: '0.5s', easing: DRAWER_CURVE });
});

/**
 * The motion package skips a layer's enter and leave when the reader's system asks for reduced
 * motion (`safe` is on by default): the layer appears and goes in place. Recorded from the first
 * script on, so a class that came and went before the test could look is still seen.
 */
for (const reduced of [false, true]) {
    test(`with reduced motion ${reduced ? 'asked for, a dialog and a drawer appear without moving' : 'not asked for, a dialog and a drawer move in'}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
        await page.addInitScript(() => {
            const seen = new Set<string>();
            (window as unknown as { motionSeen: Set<string> }).motionSeen = seen;
            new MutationObserver((records) => {
                for (const record of records) {
                    const target = record.target as Element;
                    for (const name of ['p-dialog-enter-active', 'p-drawer-enter-right']) {
                        if (target.classList?.contains(name)) seen.add(name);
                    }
                }
            }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
        });

        for (const view of ['dialog', 'drawer']) {
            await page.goto(`/lux-layers?preset=lux&view=${view}`);
            // Focus moves into a modal layer when its enter has ended, moved or skipped: from
            // then on a motion that ran has been recorded.
            await expect.poll(() => page.evaluate((layer) => !!document.activeElement?.closest(layer), `.p-${view}`)).toBe(true);

            const seen = await page.evaluate(() => [...(window as unknown as { motionSeen: Set<string> }).motionSeen]);
            const name = view === 'dialog' ? 'p-dialog-enter-active' : 'p-drawer-enter-right';

            expect(seen.includes(name)).toBe(!reduced);
        }
    });
}
