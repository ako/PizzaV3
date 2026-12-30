const { test, expect } = require('../support/shop');

const extra = (page, name) => page.locator('.g-xopt', { has: page.locator(`.g-nm:text-is("${name}")`) });
const open = async (page, slug) => { await page.goto('/p/configure/' + slug); await page.locator('.g-conf .g-xopt').first().waitFor(); };
const price = page => page.locator('.g-ctabar .g-t-price-lg');

test('US-042 US-043 US-044 US-045 price follows size, crust, sauce, cheese and extras', async ({ page, shop }) => {
    await open(page, 'root-pizza');
    await expect(price(page)).toHaveText('$14.99');
    await extra(page, 'extra_cheese').click();
    await expect(price(page)).toHaveText('$16.99');
    await shop.choose('LARGE');
    await expect(price(page)).toHaveText('$20.49');
    await shop.choose('SMALL');
    await expect(price(page)).toHaveText('$13.49');
    await open(page, 'root-pizza');
    await shop.choose('Cheese-Stuffed');
    await expect(price(page)).toHaveText('$17.49');
    await shop.choose('SMALL'); // a stuffed crust does not exist in small
    await expect(price(page)).toHaveText('$11.99');
    await expect(page.locator('.g-notice.g-warn')).toBeVisible();
});

test('US-046 US-047 allergens and diet labels follow the choices', async ({ page, shop }) => {
    await open(page, 'low-mem-garden');
    const allergens = page.locator('.g-panel-pad [aria-live]').first();
    const before = await allergens.innerText();
    await shop.choose('Cheese-Stuffed');
    await expect(allergens).not.toHaveText(before);
    await expect(allergens).toContainText('Milk');
    await open(page, 'calzone-container');
    for (const name of ['extra_cheese', 'fresh_basil', 'mushrooms']) await extra(page, name).click();
    await expect(page.locator('.g-group-head [aria-live]')).toContainText('3');
});

test('US-049 US-050 add a configured pizza and edit the line', async ({ page, shop }) => {
    await open(page, 'inferno-payload');
    await shop.choose('LARGE');
    await extra(page, 'cherry_tomatoes').click();
    await page.getByLabel('Increase quantity').click();
    await expect(price(page)).toHaveText('$50.00');
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(shop.toasts.first()).toContainText('Inferno Payload');
    await expect(shop.cartButton).toHaveAttribute('aria-label', /2 items/);
    await page.goto('/p/configure/inferno-payload/line/1');
    await expect(page.locator('.g-notice').first()).toContainText('Editing a manifest line.');
    await shop.choose('SMALL');
    await page.getByRole('button', { name: 'Update this line' }).click();
    await shop.toasts.first().waitFor();
    await shop.openCart();
    await expect(shop.drawer.locator('.g-cline')).toHaveCount(1);
    await expect(shop.drawer.locator('.g-cline')).toContainText('Small 10"');
});
