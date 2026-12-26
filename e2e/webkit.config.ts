import { devices } from '@playwright/test';
import base from './playwright.config';

/**
 * The browser gate again, in WebKit, the engine of Safari. It takes every project of
 * playwright.config.ts as it stands, so a new spec runs in both engines without a line here.
 *
 *     npx playwright test --config e2e/webkit.config.ts --project=verify-webkit
 *
 * What it caught when it was first run: with the arrow keys, a tab of scrollable tabs came to rest
 * under the Next button, in Safari only.
 *
 * CI runs it on Linux. Playwright's WebKit there keeps two defaults that differ from Safari on a Mac,
 * where a click gives no focus to a button and Tab passes over buttons and links:
 * - the first one breaks overlays that give focus back to what opened them, so
 *   probe-opener-focus.spec.ts reproduces it (mac-safari-click.ts), in both engines;
 * - the second one is a setting of the reader's. On a Mac about forty tests that move with Tab are
 *   red for that reason alone: read a red one against the Linux run before calling it a defect.
 *
 * A macOS runner was tried and is not what a required check can wait for: of two jobs one was
 * never given a machine, and the other took 22 minutes for what takes 13 on Linux.
 */
const only = process.argv.flatMap((arg, i, all) => (arg === '--project' ? [all[i + 1]] : arg.startsWith('--project=') ? [arg.slice(10)] : []));
const projects = base.projects!.map((project) => ({
    ...project,
    name: `${project.name}-webkit`,
    // The base passes a flag of Chromium's to every browser it starts. WebKit has no use for it.
    use: { ...devices['Desktop Safari'], baseURL: project.use!.baseURL, launchOptions: { args: [] } }
}));
const wanted = projects.filter((project) => !only.length || only.includes(project.name));

export default {
    ...base,
    projects,
    outputDir: '../test-results/evidence-webkit',
    // Each project has a server of its own, and a run of one project has no need of the other's.
    webServer: [base.webServer!].flat().filter((server) => wanted.some((project) => project.use.baseURL === server.url))
};
