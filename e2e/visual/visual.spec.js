const { test, expect } = require('../support/shop');
const pages = require('./pages');

for (const { name, app, prepare, regions } of pages) {
    for (const width of [1440, 834, 390]) {
        const wanted = Object.entries(regions).filter(([, [, widths]]) => widths.includes(width));
        if (!wanted.length) continue;
        test(`${name} at ${width} px equals the prototype`, async ({ page, shop }) => {
            await page.setViewportSize({ width, height: pages.height(width) });
            if (app) await page.goto(app);
            if (prepare) await prepare(shop);
            await page.locator('main .g-page, main .g-menu-wrap, .g-err-page').first().waitFor();
            await page.evaluate(() => document.fonts.ready);
            for (const [region, [selector, , own]] of wanted) {
                const target = page.locator(own || pages.appSelector(selector)).first();
                await pages.align(target);
                await expect.soft(target, region).toHaveScreenshot(`${name}-${region}-${width}.png`, { timeout: 6000 });
            }
        });
    }
}
