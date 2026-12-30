const { test, expect } = require('../support/shop');

test('US-025 US-027 US-033 menu: categories, filters and search', async ({ page, shop }) => {
    await shop.menu();
    const names = page.locator('.g-pcard h3');
    await expect(names).toHaveCount(12);
    for (const [tab, count] of [['sides.yml', 5], ['drinks.env', 5], ['desserts.md', 3], ['pizzas.json', 12]]) {
        await page.getByRole('tab', { name: new RegExp(tab) }).click();
        await expect(names).toHaveCount(count);
    }
    await page.getByRole('button', { name: '--vegan' }).click();
    await expect(names).toHaveText(['Low-Mem Garden']);
    await page.getByRole('button', { name: '--vegan' }).click();
    await page.getByRole('button', { name: '--vegetarian' }).click();
    await expect(names).toHaveCount(5);
    await page.getByRole('button', { name: '--vegetarian' }).click();
    const search = page.locator('.g-search-row input');
    await search.fill('jalape');
    await expect(page.locator('.g-search-row [aria-live]')).toHaveText(/3 matches for 'jalape'/);
    await expect(names).toHaveText(['Inferno Payload', 'Hawaiian Legacy Fix', 'Jalapeño Patch Dip']);
    await search.fill('xyz');
    await expect(page.locator('.g-menu-empty')).toContainText("no modules match 'xyz'");
    await page.getByRole('button', { name: 'Clear search' }).click();
    await expect(names).toHaveCount(12);
});

test('US-031 US-029 sold-out item cannot be ordered; details open in a dialog that Escape closes', async ({ page, shop }) => {
    await shop.menu('desserts');
    await expect(shop.card('Tiramisu Stack')).toContainText(/SOLD_OUT|Sold out/i);
    await shop.menu();
    await page.getByLabel('Details, allergens and nutrition of Boolean Pepperoni').click();
    await expect(page.locator('.g-modal .g-facts')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.g-modal')).toHaveCount(0);
});

test('US-029 Escape closes the dialog even in the instant it appears', async ({ page, shop }) => {
    await shop.menu();
    // An observer runs before the window is painted, so this is earlier than any visitor can press the key.
    await page.evaluate(() => new MutationObserver((changes, observer) => {
        if (document.querySelector('.g-modal .g-facts')) {
            observer.disconnect();
            window.escapeSent = true;
            document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        }
    }).observe(document.body, { childList: true, subtree: true }));
    await page.getByLabel('Details, allergens and nutrition of Boolean Pepperoni').click();
    await page.waitForFunction(() => window.escapeSent);
    await expect(page.locator('.g-modal')).toHaveCount(0);
});

test('US-027 search from the header', async ({ page, shop }) => {
    await page.goto('/');
    await page.locator('.g-app-header input').fill('spicy');
    await page.locator('.g-app-header input').press('Enter');
    await expect(page).toHaveURL(/\/search\/spicy$/);
    await expect(page.locator('.g-pcard h3')).toHaveText(['Inferno Payload']);
});
