const { test, expect } = require('../support/shop');

test('US-001 US-002 US-004 US-012 US-073 frame: demo banner, navigation, titles and disabled checkout', async ({ page, shop }) => {
    await page.goto('/');
    await expect(page.getByText('Payments, kitchen and delivery are simulated.')).toBeVisible();
    await expect(shop.cartButton).toHaveAttribute('aria-label', /0 items/);
    await page.locator('.g-main-nav a', { hasText: 'menu.ts' }).click();
    await expect(page).toHaveURL(/\/menu\/pizzas$/);
    await expect(page).toHaveTitle(/^Menu — Git Pizza MxDev$/);
    await page.locator('.g-main-nav a', { hasText: 'track.log' }).click();
    await expect(page).toHaveURL(/\/track$/);
    await page.goto('/p/checkout');
    await expect(page).toHaveURL(/\/menu\/pizzas$/);
    await expect(shop.toasts.first()).toBeVisible();
});

test('US-003 US-011 phone: tab bar instead of sidebar, nothing wider than the screen', async ({ page, shop }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ['/', '/p/menu/pizzas', '/p/configure/root-pizza', '/p/track']) {
        await page.goto(path);
        await page.locator('main .g-page, main .g-menu-wrap').first().waitFor();
        await expect(page.locator('.g-sidebar')).toBeHidden();
        expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(390);
    }
});

test('US-021 US-022 US-023 US-028 home: figures, featured pizzas and add to cart', async ({ page, shop }) => {
    await page.goto('/');
    await expect(page.locator('.g-kpi').first()).toBeVisible();
    await expect(page.getByText(/KITCHEN_LOAD/i).first()).toBeVisible();
    await page.locator('.g-pcard .g-btn-primary').first().click();
    await expect(shop.toasts.first()).toContainText('added to the manifest.');
    await expect(shop.cartButton).toHaveAttribute('aria-label', /1 items/);
});

test('US-281 US-289 unknown addresses show the themed 404 without technical details', async ({ page, shop }) => {
    for (const path of ['/p/account', '/p/configure/nope', '/p/track/MX-1009', '/p/receipt/MX-1009']) {
        await page.goto(path);
        await expect(page.getByText('CRUST_NOT_FOUND').first(), path).toBeVisible();
        await expect(page.locator('body')).not.toContainText(/microflow|Storefront\.|NullPointer|SELECT /i);
    }
    await page.getByRole('link', { name: 'Go to the home page' }).click();
    await expect(page.locator('.g-pcard').first()).toBeVisible();
});

test('US-282 unexpected error page has an incident reference and two ways out', async ({ page, shop }) => {
    await page.goto('/p/error');
    await expect(page.getByText('SEG_FAULT').first()).toBeVisible();
    await expect(page.locator('body')).toContainText(/ERR-\d{8}-\d{6}-[0-9A-F]{4}/);
    await page.getByText('RETURN_TO_MAIN').click();
    await expect(page.locator('.g-pcard').first()).toBeVisible();
});

test('US-287 connection lost: banner, refused action and recovery', async ({ page, shop, context }) => {
    await shop.menu();
    await context.setOffline(true);
    await expect(page.getByText('CONNECTION_LOST //')).toBeVisible({ timeout: 25000 });
    await shop.card('Root Pizza').locator('.g-btn-primary').click();
    await expect(page.locator('.g-toast.g-error')).toContainText('could not be sent');
    await context.setOffline(false);
    await expect(page.getByText('Connection restored. Live updates resumed.')).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('CONNECTION_LOST //')).toHaveCount(0);
    await expect(shop.cartButton).toHaveAttribute('aria-label', /0 items/);
});

for (const [moment, wait] of [['its code', 0], ['its data', 50]]) {
    test(`US-289 US-287 connection lost while a page loads ${moment}: our message, not the standard box`, async ({ page, context }) => {
        await page.goto('/');
        await page.locator('.g-app-header').waitFor();
        await page.waitForLoadState('networkidle');
        await page.getByText('./menu.ts').first().click();
        if (wait) await page.waitForTimeout(wait);
        await context.setOffline(true);
        await expect(page.locator('.g-toast.g-error')).toContainText('could not be sent');
        await page.waitForTimeout(3000);
        await expect(page.locator('.mx-dialog')).toHaveCount(0);
        await context.setOffline(false);
        await page.getByText('./menu.ts').first().click();
        await expect(page.locator('.g-pcard')).toHaveCount(12, { timeout: 15000 });
    });
}
