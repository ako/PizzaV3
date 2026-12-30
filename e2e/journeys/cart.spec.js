const { test, expect } = require('../support/shop');

test('US-066 to US-071 coupons: conditions, unknown and expired codes, discount', async ({ page, shop }) => {
    await shop.add('The Root Pizza');
    await shop.openCart();
    const coupon = shop.drawer.locator('.g-coupon');
    await expect(shop.drawer.locator('.g-notice.g-warn')).toHaveText(/Delivery minimum is \$15\.00\. Add \$0\.01 more, or choose pickup at checkout\./);
    await shop.coupon('github_student');
    await expect(coupon).toContainText('Add $5.01 more to use GITHUB_STUDENT');
    await shop.coupon('PIZZA50');
    await expect(coupon).toContainText('Coupon not found: PIZZA50');
    await shop.coupon('hotfix10');
    await expect(coupon).toContainText('Coupon HOTFIX10 has expired');
    await page.keyboard.press('Escape');
    await expect(shop.drawer).toHaveCount(0);
    await shop.add(['Garlic Knot Loop', 'sides']);
    await shop.openCart();
    await expect(coupon).toContainText('VALIDATED (−$3.22)');
    await expect(shop.drawer.locator('.g-drawer-foot')).toContainText('$18.27');
});

test('US-063 US-064 US-065 US-072 quantities, removing a line, emptying, and the cart survives a reload', async ({ page, shop }) => {
    await shop.add('The Root Pizza', 'Binary BBQ');
    await expect(shop.cartButton).toHaveAttribute('aria-label', /2 items/);
    await page.reload();
    await expect(shop.cartButton).toHaveAttribute('aria-label', /2 items/);
    await shop.openCart();
    await expect(shop.drawer.locator('.g-cline')).toHaveCount(2);
    const plus = page.getByLabel('Increase quantity').first();
    for (let quantity = 2; quantity <= 10; quantity++) {
        await plus.click();
        await expect(shop.drawer.locator('.g-cline .g-val').first()).toHaveText(String(quantity));
    }
    await expect(plus).toHaveClass(/is-disabled/);
    await page.getByLabel('Remove The Root Pizza from cart').click();
    await expect(shop.drawer.locator('.g-cline')).toHaveCount(1);
    await page.getByRole('button', { name: 'Empty cart' }).click();
    await page.getByRole('button', { name: 'Empty the cart' }).click();
    await expect(shop.drawer).toContainText('MANIFEST.LOCK is empty');
});

test('US-089 an order needs more than drinks', async ({ page, shop }) => {
    await shop.add(['Mate Compiler Tonic', 'drinks']);
    await shop.openCart();
    await expect(shop.drawer).toContainText("Drinks-only orders can't be deployed.");
    await expect(shop.drawer.getByLabel('Go to checkout')).toHaveAttribute('aria-disabled', 'true');
});
