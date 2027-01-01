// Prints per story how many of the tested criteria are met, and writes the details to <OUT>/score.json.
const { mkdirSync, writeFileSync } = require('fs');

module.exports = class {
    constructor() { this.tests = new Map(); }
    onError(error) { console.log(`ERROR: ${error.message || error.value}`); }
    onTestEnd(test, result) { this.tests.set(test.id, { test, result }); }
    onEnd() {
        if (!this.tests.size) { console.log('ERROR: no test was run'); return { status: 'failed' }; }
        const criteria = [...this.tests.values()].map(({ test, result }) => ({
            story: test.parent.title,
            criterion: test.title,
            outcome: { expected: result.annotations.some(a => a.type === 'wording') ? 'other wording' : 'met', flaky: 'unstable', unexpected: 'not met', skipped: 'skipped' }[test.outcome()],
            remarks: result.annotations.filter(a => ['wording', 'lost click'].includes(a.type)).map(a => `${a.type}: ${a.description}`),
            seconds: Math.round(result.duration / 1000),
            reason: test.outcome() === 'expected' ? undefined
                : (test.results.find(r => r.error)?.error.message || '').replace(/\u001b\[\d+m/g, '').slice(0, 900)
        }));
        const stories = [...new Set(criteria.map(c => c.story))].sort();
        for (const story of stories) {
            const own = criteria.filter(c => c.story === story);
            console.log(`${String(own.filter(c => c.outcome === 'met').length).padStart(2)}/${own.length}  ${story}`);
            for (const c of own.filter(c => c.outcome !== 'met')) console.log(`        ${c.outcome}: ${c.criterion}\n            ${(c.reason ? c.reason.split('\n').slice(0, 2).join(' ') : c.remarks.join('; ')).slice(0, 260)}`);
        }
        const met = criteria.filter(c => c.outcome === 'met').length;
        const words = criteria.filter(c => c.outcome === 'other wording').length;
        const complete = stories.filter(s => criteria.every(c => c.story !== s || ['met', 'other wording'].includes(c.outcome))).length;
        const lost = criteria.flatMap(c => c.remarks).filter(r => r.startsWith('lost click')).length;
        if (lost) console.log(`\n${lost} times something had to be pressed again`);
        console.log(`\n${process.env.APP_URL}: ${met} of ${criteria.length} criteria met, ${words} more with other wording, ${complete} of ${stories.length} stories complete`);
        const out = process.env.OUT || 'results';
        mkdirSync(out, { recursive: true });
        writeFileSync(`${out}/score.json`, JSON.stringify({ url: process.env.APP_URL, met, otherWording: words, total: criteria.length, complete, stories: stories.length, criteria }, null, 2));
    }
};
