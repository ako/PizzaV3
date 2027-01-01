// The address of the app under test is the only thing these tests know about it.
const out = process.env.OUT || 'results';
module.exports = {
    testDir: './stories',
    outputDir: `${out}/artifacts`,
    timeout: 75_000,
    expect: { timeout: 8_000 },
    // A trial licence admits six sessions: two workers with at most two visitors each stay below that.
    workers: Number(process.env.WORKERS || 2),
    fullyParallel: true,
    retries: 1, // a criterion that passes at the second attempt is reported as unstable, not as met
    reporter: [['./score.js']],
    use: {
        baseURL: process.env.APP_URL || 'http://127.0.0.1:8080/',
        viewport: { width: 1440, height: 900 },
        permissions: ['clipboard-read', 'clipboard-write'],
        actionTimeout: 8_000,
        screenshot: 'only-on-failure'
    }
};
