/**
 * The contrast table on the Theming guide.
 *
 * Kept apart from the page, with no framework import, so that e2e/contrast.spec.ts can read it too.
 * That test renders each row in a browser in Lux and requires the Lux ratio below to be the one it
 * measures. A number changed here without the colours changing turns the browser gate red, and so
 * does the reverse. The upstream ratios are a record, measured the same way on angulux 22.
 *
 * `part` and `text` say which text node on the measured page (apps/verify/src/contrast.ts) a row
 * stands for. The page does not show them.
 */
export interface ContrastRow {
    /** What a reader sees failing. */
    where: string;
    scheme: 'light' | 'dark';
    /** The palette step the upstream preset uses, and the ratio it gave on angulux 22. */
    upstream: string;
    upstreamRatio: number;
    /** The step Lux moves it to, and the ratio that gives. */
    lux: string;
    luxRatio: number;
    part: string;
    text: string;
}

export const CONTRAST_ROWS: ContrastRow[] = [
    { where: 'primary fill', scheme: 'light', upstream: 'emerald.500', upstreamRatio: 2.54, lux: 'emerald.700', luxRatio: 5.48, part: 'p-button-label', text: 'primary' },
    { where: 'success fill', scheme: 'light', upstream: 'green.500', upstreamRatio: 2.28, lux: 'green.700', luxRatio: 5.02, part: 'p-button-label', text: 'success' },
    { where: 'info fill', scheme: 'light', upstream: 'sky.500', upstreamRatio: 2.77, lux: 'sky.700', luxRatio: 5.93, part: 'p-button-label', text: 'info' },
    { where: 'warn fill', scheme: 'light', upstream: 'orange.500', upstreamRatio: 2.8, lux: 'orange.700', luxRatio: 5.18, part: 'p-button-label', text: 'warn' },
    { where: 'danger fill', scheme: 'light', upstream: 'red.500', upstreamRatio: 3.76, lux: 'red.600', luxRatio: 4.83, part: 'p-button-label', text: 'danger' },
    { where: 'help fill', scheme: 'light', upstream: 'purple.500', upstreamRatio: 3.96, lux: 'purple.600', luxRatio: 5.38, part: 'p-button-label', text: 'help' },
    { where: 'success message text', scheme: 'light', upstream: 'green.600', upstreamRatio: 3.16, lux: 'green.700', luxRatio: 4.8, part: 'p-message-text', text: 'success message' },
    { where: 'warn message text', scheme: 'light', upstream: 'yellow.600', upstreamRatio: 2.85, lux: 'yellow.700', luxRatio: 4.77, part: 'p-message-text', text: 'warn message' },
    { where: 'error message text', scheme: 'light', upstream: 'red.600', upstreamRatio: 4.43, lux: 'red.700', luxRatio: 5.94, part: 'p-message-text', text: 'error message' },
    { where: 'toggle button label, off', scheme: 'light', upstream: 'surface.500', upstreamRatio: 4.34, lux: 'surface.600', luxRatio: 6.92, part: 'p-togglebutton-label', text: 'No' },
    { where: 'info message text', scheme: 'dark', upstream: 'blue.500', upstreamRatio: 3.96, lux: 'blue.400', luxRatio: 5.73, part: 'p-message-text', text: 'info message' },
    { where: 'error message text', scheme: 'dark', upstream: 'red.500', upstreamRatio: 3.98, lux: 'red.400', luxRatio: 5.42, part: 'p-message-text', text: 'error message' }
];
