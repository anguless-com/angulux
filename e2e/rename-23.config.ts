import { defineConfig, devices } from '@playwright/test';

/**
 * Config for `rename-23-snapshot.probe.ts` alone. It starts no server: SNAPSHOT_BASE_URL names a
 * showcase that is already served (the live site, or a local prod build), so a snapshot can be
 * taken of exactly the build being compared. One worker by default: a prerendered page served
 * to several workers at once is not the page a reader gets one at a time.
 */
export default defineConfig({
    testDir: '.',
    testMatch: /rename-23-snapshot\.probe\.ts$/,
    outputDir: '../test-results/rename-23',
    workers: Number(process.env['SNAPSHOT_WORKERS'] ?? 1),
    retries: 0,
    reporter: [['list']],
    use: {
        ...devices['Desktop Chrome'],
        baseURL: process.env['SNAPSHOT_BASE_URL'],
        launchOptions: { args: ['--blink-settings=maxTouchPoints=0'] }
    }
});
