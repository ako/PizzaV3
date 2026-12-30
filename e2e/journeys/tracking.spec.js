const { test, expect, sql, signOut, GUEST } = require('../support/shop');

const badge = page => page.locator('.g-trk-head .g-badge');
const changes = (order, status) => sql(`select count(*) from ordering$statuschange s join ordering$customerorder o on o.id = s.ordering$statuschange_customerorder where o.ordernumber = ${order.slice(3)} and s.tostatus = '${status}'`);

test('US-121 to US-128 US-137 delivery from oven to door', async ({ page, shop }) => {
    test.setTimeout(240000); // all four couriers may be on the road
    const order = await shop.order({ card: '4242' });
    await shop.confirmed();
    await shop.track(order);
    await expect(page.locator('.g-trk-head')).toContainText(/ORDER: MX-\d+ \| COMMIT: #[0-9a-f]{7} \| PLACED: \d{4}-\d\d-\d\d \d\d:\d\d \| DELIVERY/);
    await expect(badge(page)).toContainText('BAKING', { timeout: 60000 });
    await expect(page.locator('.g-stage-detail')).toContainText(/Baking in OVEN_0\d::CORE · \d+%|Coming out of the oven/);
    await expect(page.locator('.g-trk')).toContainText('ROLLBACK REJECTED — your order is already in the oven.');
    await expect(page.locator('.g-map-pin')).toHaveCount(2);
    await expect(badge(page)).toContainText('IN_TRANSIT', { timeout: 150000 });
    await expect(page.locator('.g-map-pin')).toHaveCount(3);
    await expect(page.locator('.g-eta')).toHaveText(/\d\d:\d\d/);
    await expect(badge(page)).toContainText('DEPLOYED', { timeout: 40000 });
    await expect(page.locator('main .g-notice')).toContainText(/DEPLOYED \/\/ Delivered at \d\d:\d\d\. Enjoy your build!/);
    await expect(page.locator('.g-pipe-step.g-done')).toHaveCount(5);
    await expect(page.locator('.g-logbox')).toContainText('Delivered. Enjoy your build!');
    await expect(page.getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
});

test('US-132 US-272 pickup shows the counter and completes by itself', async ({ page, shop }) => {
    const order = await shop.order({ type: 'PICKUP', method: 'Apple Pay' });
    await shop.confirmed();
    await shop.track(order);
    await expect(badge(page)).toContainText('READY_TO_PULL', { timeout: 80000 });
    await expect(page.locator('.g-stage-detail')).toContainText('Ready at the counter: 2140 Folsom Street');
    await expect(page.locator('main .g-notice')).toContainText(/PULLED \/\/ Picked up at \d\d:\d\d\. Enjoy your build!/, { timeout: 25000 });
    await expect(page.locator('.g-map-well')).toHaveCount(0);
});

test('US-113 unpaid order can be retried or cancelled from tracking', async ({ page, shop }) => {
    const order = await shop.order({ card: '0002' });
    await page.getByRole('heading', { name: /PAYMENT_FAILED/ }).waitFor();
    await shop.track(order);
    await expect(page.locator('main .g-notice')).toContainText('Card declined by issuer. Retry the payment or cancel the order.');
    await page.locator('main .g-notice').getByText('Cancel order').click();
    await expect(shop.dialog).toContainText('Nothing has been charged.');
    await shop.dialog.locator('.g-btn-danger-strong').dblclick();
    await expect(page.locator('main .g-notice')).toContainText('You cancelled it.');
    expect(changes(order, 'CANCELLED')).toBe('1');
});

test('US-133 lookup: required, unknown, mismatch and a forgiving match', async ({ page, shop }) => {
    await shop.lookUp('', '');
    await expect(page.locator('.g-lookup')).toContainText('ORDER_NUMBER is required');
    await expect(page.locator('.g-lookup')).toContainText('CONTACT_EMAIL is required');
    const email = `mismatch.${Date.now()}@example.com`;
    await shop.lookUp('MX-1999', email);
    const unknown = await page.locator('.g-lookup .g-notice').innerText();
    await shop.lookUp('MX-1014', email);
    await expect(page.locator('.g-lookup .g-notice')).toHaveText(unknown.replace(/\s+/g, ' '));
    await shop.lookUp(' 1014 ', 'JORDAN.LEE@example.com ');
    await expect(page).toHaveURL(/\/track\/MX-1014$/);
    await expect(badge(page)).toContainText('DEPLOYED');
});

test('US-136 five wrong lookups pause the search', async ({ page, shop }) => {
    const email = `nobody.${Date.now()}@example.com`; // failures also count per address, so every run needs its own
    await page.goto('/p/track');
    for (let i = 0; i < 6; i++) {
        await shop.fill({ ORDER_NUMBER: 'MX-90' + i, CONTACT_EMAIL: email });
        await page.getByRole('button', { name: 'Find order' }).click();
        await expect(page.locator('.g-lookup .g-notice')).toContainText(i < 5 ? 'No order matches' : 'Too many attempts. Try again in 10 minutes.');
        await page.waitForTimeout(300);
    }
});

test('US-136 a new session does not give new attempts on the same order', async ({ page, shop, context }) => {
    const order = await shop.order({ type: 'PICKUP' });
    await shop.confirmed();
    for (let i = 0; i < 5; i++) {
        await shop.lookUp(order, `guess.${Date.now()}@example.com`);
        await expect(page.locator('.g-lookup .g-notice')).toContainText('No order matches');
    }
    // The first session ends before the second starts: the trial licence allows only six at a time.
    await signOut(page);
    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await context.clearCookies();
    await shop.lookUp(order, GUEST.CONTACT_EMAIL);
    await expect(page.locator('.g-lookup .g-notice')).toContainText('Too many attempts. Try again in 10 minutes.');
});

test('US-134 US-128 tracking link opens the order in another browser; an altered link does not', async ({ page, shop, browser }) => {
    const order = await shop.order({ type: 'PICKUP' });
    await shop.confirmed();
    const link = await page.locator('.g-linkbox').innerText();
    const elsewhere = await browser.newContext();
    const visitor = await elsewhere.newPage();
    await visitor.goto(link);
    await expect(visitor).toHaveURL(new RegExp('/track/' + order));
    await visitor.getByText('View receipt').click();
    await expect(visitor.locator('main')).toContainText('(' + order + ')');
    await visitor.goto(link.slice(0, -4) + 'zzzz');
    await expect(visitor.locator('main')).toContainText('ERROR 404 // DEPLOYMENT_NOT_FOUND');
    await signOut(visitor);
    await elsewhere.close();
});

test('US-166 US-167 receipt: snapshot, history, refund and print layout', async ({ page, shop }) => {
    await shop.lookUp('MX-1014');
    await page.getByText('View receipt').click();
    const receipt = page.locator('main');
    for (const text of ['commit e0ed6e6', 'Inferno Payload', 'CRUST: Neapolitan Core (default)', '$0.00 (free from $40.00)', 'SALES_TAX (8.625%)', 'COURIER_TIP (15%)', '$68.62', 'Visa •••• 4242', 'txn_sim_e0ed6e6e0ed6', '500 Howard Street']) await expect(receipt).toContainText(text);
    await expect(receipt.locator('.g-hist .g-badge')).toHaveCount(7);
    await expect(receipt.getByText(/re-?order/i)).toHaveCount(0);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.g-app-header')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Print receipt' })).toBeHidden();
    await expect(page.getByText('No real payment was taken. Not a tax invoice.')).toBeVisible();
    await page.emulateMedia({ media: 'screen' });
    await shop.lookUp('MX-1009');
    await page.getByText('View receipt').click();
    await expect(receipt).toContainText(/Refund of \$[\d.]+ issued to .* \(simulated\)/);
    await expect(receipt).toContainText('rfd_sim_');
});

test('US-286 a lost cart is announced in the new session', async ({ page, shop }) => {
    await shop.add('Quad-Core');
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('gp-visit')).count)).toBe(1);
    await signOut(page);
    await page.unrouteAll();
    await page.goto('/');
    await expect(shop.toasts.first()).toContainText('Your session expired and the cart was cleared.');
});
