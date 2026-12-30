const { test, expect, sql } = require('../support/shop');

// Runs here and not next to the other journeys, because it breaks the menu for everyone while it lasts.
test('US-282 a failing database leads to the error page; retry brings the page back', async ({ page, shop }) => {
    await page.goto('/');
    await page.locator('.g-hero').waitFor();
    sql('alter table catalog$product rename to catalog$product_away');
    try {
        await page.goto('/p/menu/drinks');
        await expect(page).toHaveURL(/\/p\/error$/);
        await expect(page.locator('body')).toContainText(/ERR-\d{8}-\d{6}-[0-9A-F]{4}/);
    } finally {
        sql('alter table catalog$product_away rename to catalog$product');
    }
    await page.getByText('RETRY_DEPLOYMENT').click();
    await expect(page).toHaveURL(/\/p\/menu\/drinks$/);
    await expect(page.locator('.g-pcard')).toHaveCount(5);
});

test('US-270 a scheduled reset under an open screen: toast, empty cart and a dead tracking link', async ({ page, shop }) => {
    await shop.order({ type: 'PICKUP' });
    await shop.confirmed();
    await expect(page.locator('.g-linkbox')).toContainText('http');
    const link = await page.locator('.g-linkbox').innerText();
    await shop.add('Quad-Core');
    // Nothing in the app may start a reset, so the test moves the planned moment to the past.
    sql(`update simulation$simstate set nextresetat = '2020-01-01'`);
    await expect(shop.toasts.filter({ hasText: 'Demo data was reset' })).toBeVisible({ timeout: 40000 });
    await expect(shop.cartButton).toHaveAttribute('aria-label', /0 items/);
    expect(sql('select lastresetby from simulation$simstate')).toBe('scheduled');
    await page.goto(link);
    await expect(page.locator('main')).toContainText('ERROR 404 // DEPLOYMENT_NOT_FOUND');
});
