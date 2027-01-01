const { test, expect, sql, GUEST, ADDRESS } = require('../support/shop');

test('US-081 US-089 US-091 delivery minimum, pickup and totals', async ({ page, shop }) => {
    await shop.add('Root Pizza');
    await shop.checkout();
    await expect(shop.execute).toBeDisabled();
    await shop.choose('PICKUP');
    await expect(shop.total).toHaveText('$16.28');
    await expect(shop.execute).toBeEnabled();
});

test('US-083 delivery zones and switching to pickup', async ({ page, shop }) => {
    await shop.add('Quad-Core');
    await shop.checkout();
    await shop.fill({ ZIP_CODE: '94105' });
    await expect(shop.field('ZIP_CODE').or(page.locator('.g-field-ok')).filter({ hasText: 'ZONE_OK' }).first()).toBeVisible();
    await shop.fill({ ZIP_CODE: '94121' });
    await expect(page.locator('.g-co')).toContainText('OUTSIDE_ZONE');
    await page.locator('.g-switch-type').click();
    await expect(shop.option('PICKUP')).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.g-co')).not.toContainText('OUTSIDE_ZONE');
});

test('US-085 US-284 field messages, focus on the first error, and correcting them', async ({ page, shop }) => {
    await shop.add('Quad-Core');
    await shop.checkout();
    await shop.fill({ ADDRESS_LINE_1: '   ', STATE: 'c1', CONTACT_EMAIL: 'taylor@', CONTACT_PHONE: '555-01' });
    await shop.execute.click();
    await expect(page.locator('.g-co')).toContainText('ADDRESS_LINE_1 is required');
    await expect(page.locator('.g-co')).toContainText('CONTACT_NAME is required');
    await expect(shop.field('ADDRESS_LINE_1').locator('input')).toBeFocused();
    for (const [name, message] of Object.entries({ ADDRESS_LINE_1: 'ADDRESS_LINE_1 is required', CONTACT_NAME: 'CONTACT_NAME is required' })) {
        await expect(shop.field(name).locator('input')).toHaveAttribute('aria-invalid', 'true');
        await expect(shop.field(name).locator('input')).toHaveAccessibleDescription(new RegExp(message));
    }
    const count = await page.locator('.g-co .g-field-error').count();
    expect(count).toBeGreaterThanOrEqual(5);
    await shop.fill({ STATE: 'ca', ...ADDRESS, ...GUEST });
    await expect(page.locator('.g-co .g-field-error')).toHaveCount(0);
    await expect(page.locator('.g-co input[aria-invalid="true"]')).toHaveCount(0);
    await expect(shop.field('ADDRESS_LINE_1').locator('input')).toHaveAccessibleDescription('');
    await expect(shop.field('STATE').locator('input')).toHaveValue('CA');
    await expect(shop.field('CONTACT_PHONE').locator('input')).toHaveValue('(415) 555-0199');
    await page.reload();
    await expect(shop.field('CONTACT_NAME').locator('input')).toHaveValue('Taylor Brooks');
});

test('US-091 US-288 a double click places exactly one order', async ({ page, shop }) => {
    await shop.add('Quad-Core');
    await shop.checkout();
    await shop.choose('PICKUP');
    const email = `twice.${Date.now()}@example.com`;
    await shop.fill({ ...GUEST, CONTACT_EMAIL: email });
    await shop.execute.dblclick();
    await shop.confirmed();
    await page.waitForTimeout(1500); // a second sheet would open its confirmation a moment later
    await expect(page.locator('.g-hashbox')).toHaveCount(1);
    expect(sql(`select count(*) from ordering$customerorder where contactemail='${email}'`)).toBe('1');
});
