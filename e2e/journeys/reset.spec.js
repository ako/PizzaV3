const { test, expect, sql } = require('../support/shop');

test('US-270 a scheduled reset under an open screen: toast, empty cart and a dead tracking link', async ({ page, shop }) => {
    await shop.order({ type: 'PICKUP' });
    await shop.confirmed();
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
