const { defineConfig } = require('playwright/test');

// The trial licence of the runtime allows six sessions at a time, so the number of workers stays low
// and every test signs its session out (support/shop.js).
module.exports = defineConfig({
    testDir: __dirname,
    outputDir: '../.mxcli/e2e-results',
    workers: 3,
    timeout: 90000,
    expect: { timeout: 12000, toHaveScreenshot: { animations: 'disabled', caret: 'hide', threshold: 0.2, maxDiffPixelRatio: 0.002 } },
    snapshotPathTemplate: '{testDir}/visual/reference/{arg}{ext}',
    reporter: [['list']],
    use: { baseURL: process.env.APP_URL || 'http://localhost:8080', viewport: { width: 1440, height: 900 }, contextOptions: { reducedMotion: 'reduce' }, trace: 'off', screenshot: 'only-on-failure', actionTimeout: 10000 },
    projects: [
        { name: 'journeys', testMatch: 'journeys/*.spec.js', testIgnore: 'journeys/reset.spec.js', fullyParallel: true },
        { name: 'visual', testMatch: 'visual/*.spec.js', fullyParallel: true },
        { name: 'reset', testMatch: 'journeys/reset.spec.js', dependencies: ['journeys', 'visual'] }
    ]
});
