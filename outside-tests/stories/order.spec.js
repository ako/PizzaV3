const { test, expect, plain } = require('../shop');

const ROOT = { 'The Root Pizza': { category: /pizzas/ } };
const pay = async (shop, card) => { await shop.fill(ROOT); await shop.checkout(); await shop.details({ pickup: true, card }); return shop.place(); };

test.describe('US-104 Declined card or insufficient funds', () => {
    test('a declined card is explained, with the prescribed texts', async ({ shop }) => {
        await pay(shop, /0002/);
        await shop.sees([/ERROR 402 \/\/ PAYMENT_FAILED/i, /Card declined by issuer/i, /Attempt 1 of 3 failed/i, /\[PAYMENT\] ERROR 402: Card declined by issuer\. Attempt 1 of 3\./i], shop.dialog, 12000);
        await shop.quotes(/Card declined by issuer\. Attempt 1 of 3 failed\. Choose a payment method and retry, or cancel the order\. Your manifest is unchanged\./i, shop.dialog);
    });
    test('insufficient funds are named', async ({ shop }) => {
        await pay(shop, /9995/);
        await shop.sees([/ERROR 402 \/\/ PAYMENT_FAILED/i, /insufficient funds( \(Visa •••• 9995\))?\./i, /Attempt 1 of 3 failed/i], shop.dialog, 12000);
    });
    test('another card pays the same order', async ({ shop }) => {
        const number = await pay(shop, /0002/);
        await shop.sees(/PAYMENT_FAILED/i, shop.dialog, 12000);
        await shop.dialog.getByRole('radio', { name: /4242/ }).click();
        await shop.button(/retry/i, shop.dialog).click();
        await shop.sees([/deployment successful/i, new RegExp(number)], undefined, 15000);
    });
    test('the sheet can be closed and the cart still holds its lines', async ({ shop }) => {
        await pay(shop, /0002/);
        await shop.sees(/PAYMENT_FAILED/i, shop.dialog, 12000);
        const close = shop.button(/close/i, shop.dialog);
        if (await close.count()) await close.click(); else await shop.page.keyboard.press('Escape');
        await shop.seesNot(/PAYMENT_PROTOCOL · MX-/i);
        await shop.open();
        await shop.cart();
        await shop.sees([/The Root Pizza/, /\$14\.99/], shop.dialog);
    });
});

test.describe('US-110 Order confirmation', () => {
    test('title, hash, number, payment reference and remark on the oven', async ({ shop }) => {
        await shop.order();
        await shop.sees([/DEPLOYMENT SUCCESSFUL \/\/ 200 OK/i, /#[0-9a-f]{7}\b/, /MX-\d+/, /txn_sim_[0-9a-f]{12}/, /Visa •••• 4242/i, /Oven assigned when baking starts/i, /\d\/\d ovens online · thermal load \d+%/i], shop.dialog);
    });
    test('the hash can be copied', async ({ shop }) => {
        await shop.order();
        const hash = (await shop.read(shop.dialog)).match(/#([0-9a-f]{7})\b/)[1];
        await shop.button(/copy.*hash/i, shop.dialog).click();
        await shop.sees(/copied/i);
        expect(await shop.page.evaluate(() => navigator.clipboard.readText())).toContain(hash);
    });
    test('the time until a pickup of a fresh order is counted down', async ({ shop }) => {
        await shop.order();
        const left = async () => { const [, m, s] = (await shop.read(shop.dialog)).match(/ETA (\d\d):(\d\d)/i) || []; return Number(m) * 60 + Number(s); };
        const first = await left();
        expect(first).toBeGreaterThan(60);
        await shop.page.waitForTimeout(5000);
        const passed = first - await left();
        expect(passed).toBeGreaterThanOrEqual(3); expect(passed).toBeLessThanOrEqual(8);
    });
    test('the note says that no emails are sent', async ({ shop }) => {
        await shop.order();
        await shop.sees(/We use your email only to let you look up this order\. No emails are sent in this demo\./i, shop.dialog);
    });
    test('Monitor pipeline opens the tracking page, and a reload stays there', async ({ shop }) => {
        const number = await shop.order();
        await shop.track();
        await shop.sees(new RegExp(number), shop.main);
        await shop.page.reload();
        await shop.sees([/deployment_status/i, new RegExp(number)], shop.main, 15000);
        await shop.seesNot(/deployment successful/i);
    });
});

test.describe('US-129 Roll back a queued order', () => {
    const ask = async shop => { const number = await shop.order(); await shop.track(); await shop.button(/cancel order|rollback order/i, shop.main).click(); await shop.sees(/refund/i, shop.dialog); return number; };
    const confirm = shop => shop.dialog.getByRole('button', { name: /roll ?back|cancel order|confirm|yes/i }).filter({ visible: true }).last();

    test('the confirmation names the order and the refund', async ({ shop }) => {
        const number = await ask(shop);
        await shop.sees([new RegExp(number), /\$16\.28/, /Visa •••• 4242 \(simulated\)/i], shop.dialog);
    });
    test('dismissing it changes nothing', async ({ shop }) => {
        await ask(shop);
        await shop.page.keyboard.press('Escape');
        await expect(shop.dialog).toBeHidden();
        await shop.page.waitForTimeout(1500);
        await shop.seesNot(/rolled back by customer/i, shop.main);
        await expect(shop.button(/cancel order|rollback order/i, shop.main)).toBeEnabled();
    });
    test('confirming it cancels and refunds', async ({ shop }) => {
        await ask(shop);
        await confirm(shop).click();
        await shop.sees([/\[ROLLBACK\] Order rolled back by customer\. Refund issued\./i, /cancelled|rolled[_ ]back/i], shop.main, 12000);
    });
});

test.describe('US-133 Look up an order by number and email', () => {
    test('another computer finds it with each way to write the number', async ({ shop, stranger }) => {
        const number = await shop.order();
        for (const written of [number, number.toLowerCase(), ` ${number.slice(3)} `]) {
            await stranger(async other => {
                await other.lookup(written, shop.email);
                await other.sees([/deployment_status/i, new RegExp(number)], other.main, 12000);
            });
        }
    });
    test('a wrong email and an unknown number get the same answer, without order data', async ({ shop, stranger }) => {
        const number = await shop.order();
        const answers = [];
        for (const [written, email] of [[number, 'somebody.else@example.com'], ['MX-999999', shop.email]]) {
            const text = await stranger(async other => {
                await other.lookup(written, email);
                await other.sees(/no (order|deployment)s? match/i, other.main);
                return other.read(other.main);
            });
            expect(text).not.toMatch(/deployment_status|robin visitor/i);
            answers.push(text.match(/no (order|deployment)s? match[^.]*\./i)[0].replace(/MX-\d+/, 'MX'));
        }
        expect(answers[1]).toBe(answers[0]);
    });
    test('empty fields are asked for', async ({ shop }) => {
        await shop.lookup('', '');
        await shop.sees(/required/i, shop.main);
    });
});

test.describe('US-287 Connection lost or refresh failure', () => {
    test('a live screen says that the connection is lost, and recovers by itself', async ({ shop }) => {
        await shop.order();
        await shop.track();
        await shop.page.context().setOffline(true);
        await shop.sees(/CONNECTION_LOST \/\/ Live updates paused\. Reconnecting/i, undefined, 20000);
        await shop.page.context().setOffline(false);
        await shop.sees(/Connection restored\. Live updates resumed/i, undefined, 10000);
        await shop.seesNot(/CONNECTION_LOST/i);
        await shop.sees(/deployment_status/i, shop.main);
    });
    test('an action without a connection is reported, and not carried out twice', async ({ shop }) => {
        await shop.menu(/pizzas/);
        await shop.page.waitForTimeout(2000);
        await shop.page.context().setOffline(true);
        await shop.importButton('The Root Pizza').first().click();
        await shop.sees(/(could not|couldn't|cannot|not) (be )?(sen[dt]|added|reach)|no connection|offline/i, undefined, 12000);
        await shop.page.context().setOffline(false);
        await shop.page.waitForTimeout(8000);
        await shop.open();
        await shop.cart();
        const lines = await shop.stepper('The Root Pizza').count();
        expect(lines).toBeLessThanOrEqual(1);
        if (lines) await shop.sees(/\b1\b/, shop.stepper('The Root Pizza'));
    });
});

test.describe('US-288 Busy states and double-submit protection', () => {
    test('a double click on the order button creates one order', async ({ shop, stranger }) => {
        await shop.fill(ROOT);
        await shop.checkout();
        await shop.details({ pickup: true });
        await shop.execute.dblclick();
        await shop.sees(/deployment successful/i, undefined, 20000);
        const own = Number((await shop.read(shop.dialog)).match(/MX-(\d+)/)[1]);
        // Order numbers are handed out in sequence, so a second order would have a neighbouring number and the same email.
        await stranger(async other => {
            for (const number of [own - 2, own - 1, own + 1, own + 2]) {
                await other.open();
                await other.lookup(`MX-${number}`, shop.email);
                await other.sees(/no (order|deployment)s? match/i, other.main);
            }
        });
    });
    test('the order button cannot be pressed again while the order is under way', async ({ shop }) => {
        await shop.fill(ROOT);
        await shop.checkout();
        await shop.details({ pickup: true });
        await shop.execute.click();
        // Either the button is disabled, or the payment sheet covers it.
        await expect.poll(async () => (await shop.execute.count()) === 0 || (await shop.execute.isDisabled()) || /MX-\d+/.test(await shop.read(shop.dialog)), { timeout: 1000, intervals: [50] }).toBe(true);
    });
    test('a double click on the rollback confirmation refunds once', async ({ shop }) => {
        await shop.order(); await shop.track();
        await shop.button(/cancel order|rollback order/i, shop.main).click();
        await shop.sees(/refund/i, shop.dialog);
        await shop.dialog.getByRole('button', { name: /roll ?back|cancel order|confirm|yes/i }).filter({ visible: true }).last().dblclick();
        await shop.sees(/Refund issued/i, shop.main, 12000);
        await shop.page.waitForTimeout(3000);
        expect((await shop.read(shop.main)).match(/Refund issued/gi)).toHaveLength(1);
    });
});
