const { test, expect, sql } = require('../support/shop');

const failed = page => page.getByRole('heading', { name: 'ERROR 402 // PAYMENT_FAILED' });
const attempts = order => sql(`select count(*) from ordering$paymentattempt a join ordering$customerorder o on o.id = a.ordering$paymentattempt_customerorder where o.ordernumber = ${order.slice(3)}`);

test('US-101 US-102 US-103 US-110 approved payment leads to the confirmation and empties the cart', async ({ page, shop }) => {
    const order = await shop.order({ card: '4242' });
    await page.keyboard.press('Escape');
    await expect(page.locator('.g-modal')).toHaveCount(1); // a payment in progress cannot be closed
    await shop.confirmed();
    await expect(page.locator('.g-modal')).toContainText(order);
    await expect(shop.cartButton).toHaveAttribute('aria-label', /0 items/);
    await expect(page.locator('.g-linkbox')).toContainText('http'); // the address of the site is added in the browser
    const link = await page.locator('.g-linkbox').innerText();
    expect(new URL(link).pathname).toMatch(/^\/p\/t\/[0-9a-f]{20,}$/);
    await page.getByLabel('Track this order', { exact: true }).click();
    await expect(page).toHaveURL(new RegExp('/track/' + order));
});

test('US-103 paying an earlier order keeps what was added to the cart afterwards', async ({ page, shop }) => {
    const order = await shop.order({ card: '0002' });
    await expect(failed(page)).toBeVisible();
    await shop.add(['Mate Compiler Tonic', 'drinks']);
    await expect(shop.cartButton).toHaveAttribute('aria-label', /2 items/);
    await shop.track(order);
    await page.getByText('Retry payment').click();
    await page.locator('.g-modal .g-opt', { hasText: '4242' }).click();
    await page.getByLabel(/Retry payment/).last().click();
    await shop.confirmed();
    await expect(shop.cartButton).toHaveAttribute('aria-label', / 1 items/);
});

test('US-104 to US-107 three failed payments roll the order back and keep the cart', async ({ page, shop }) => {
    await shop.order({ card: '0002' });
    await expect(failed(page)).toBeVisible();
    const sheet = page.locator('.g-modal');
    await expect(sheet).toContainText('Card declined by issuer. Attempt 1 of 3 failed.');
    await sheet.locator('.g-opt', { hasText: '9995' }).click();
    await page.getByLabel(/Retry payment/).click();
    await expect(sheet).toContainText('Attempt 2 of 3 failed.');
    await page.getByLabel(/Retry payment/).click();
    await expect(sheet).toContainText('was rolled back.');
    await page.getByText('Back to manifest').click();
    await expect(shop.drawer.locator('.g-cline')).toHaveCount(1);
});

test('US-105 US-108 gateway timeout, then cancel without a charge', async ({ page, shop }) => {
    const order = await shop.order({ card: '0005' });
    await expect(failed(page)).toBeVisible({ timeout: 20000 });
    await page.getByRole('button', { name: 'Cancel order' }).first().click();
    await shop.dialog.locator('.g-btn-danger-strong').click();
    await expect(shop.toasts.last()).toContainText(`Order ${order} cancelled. Nothing was charged.`);
    await expect(shop.drawer.locator('.g-cline')).toHaveCount(1);
});

test('US-285 retry in two tabs starts one attempt', async ({ page, shop, context }) => {
    const order = await shop.order({ card: '0002' });
    await expect(failed(page)).toBeVisible();
    const other = await context.newPage();
    await other.goto('/p/track/' + order);
    await other.getByText('Retry payment').click();
    await expect(failed(other)).toBeVisible();
    for (const tab of [page, other]) await tab.locator('.g-modal .g-opt', { hasText: '0005' }).click(); // the slowest answer
    await Promise.all([page, other].map(tab => tab.getByLabel(/Retry payment/).last().click()));
    await expect.poll(async () => (await page.locator('.g-toast').allInnerTexts()).concat(await other.locator('.g-toast').allInnerTexts()).join(' ')).toContain('already being processed');
    expect(attempts(order)).toBe('2');
    await other.close();
});
