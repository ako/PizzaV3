// Photographs the regions of pages.js in the clickable prototype: node e2e/visual/capture-prototype.js [url of the prototype]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const pages = require('./pages');

const root = (process.argv[2] || 'https://gitpizza.mecowhy.dev') + '/customer/';
const target = path.join(__dirname, 'reference');

(async () => {
    fs.mkdirSync(target, { recursive: true });
    const browser = await chromium.launch();
    await Promise.all([1440, 834, 390].map(async width => {
        for (const { name, proto, regions } of pages) {
            const page = await browser.newPage({ viewport: { width, height: pages.height(width) }, reducedMotion: 'reduce' });
            await page.goto(root + proto);
            await page.addStyleTag({ content: '.proto-fab,.proto-panel{display:none!important}' });
            await page.evaluate(() => document.fonts.ready);
            await page.waitForTimeout(1200);
            for (const [region, [selector, widths]] of Object.entries(regions)) {
                if (!widths.includes(width)) continue;
                await pages.align(page.locator(selector).first());
                await page.locator(selector).first().screenshot({ path: path.join(target, `${name}-${region}-${width}.png`), animations: 'disabled', caret: 'hide', timeout: 5000 })
                    .catch(error => console.log(`${name} ${region} ${width}: ${error.message.split('\n')[0]}`));
            }
            await page.close();
        }
    }));
    await browser.close();
})();
