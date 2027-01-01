// Criteria that are easy to miss: phones, slow or broken connections, two tabs, and the less common rules.
const { test, expect, Shop } = require('../shop');

const PIZZAS = /pizzas/, SIDES = /sides/;
const ROOT = { 'The Root Pizza': { category: PIZZAS } };
const B = { ...ROOT, 'Garlic Knot Loop': { category: SIDES } };
const pay = async (shop, card) => { await shop.fill(ROOT); await shop.checkout(); await shop.details({ pickup: true, card }); return shop.place(); };
const retry = async (shop, card) => { await shop.dialog.getByRole('radio', { name: card }).click(); await shop.button(/retry/i, shop.dialog).click(); };
/** The same visitor opens this page in a second tab. */
const secondTab = async shop => { const page = await shop.page.context().newPage(); await page.goto(shop.page.url()); return new Shop(page); };

test.describe('US-011 Responsive layout', () => {
    test('a pizza can be ordered and tracked on a phone', async ({ phone }) => {
        const number = await phone.order();
        await phone.track();
        await phone.sees(new RegExp(number), phone.main);
    });
    test('no page scrolls sideways at a width of 320 pixels', async ({ phone }) => {
        await phone.page.setViewportSize({ width: 320, height: 700 });
        const wide = [];
        const look = async name => {
            await phone.page.waitForTimeout(1000);
            const extra = await phone.page.evaluate(() => { scrollTo(200, 0); const moved = scrollX; scrollTo(0, 0); return moved; });
            if (extra > 0) wide.push(`${name}: ${extra} px`);
        };
        await look('home');
        await phone.configure('The Root Pizza'); await look('configurator');
        await phone.menu(); await look('menu');
        await phone.importButton('The Root Pizza').first().click(); await phone.count('The Root Pizza');
        await phone.cart(); await look('cart');
        await phone.button(/go to checkout|proceed to/i).click(); await phone.execute.waitFor(); await look('checkout');
        expect(wide).toEqual([]);
    });
    test('making the window narrower keeps what was entered', async ({ shop }) => {
        await shop.fill(B);
        await shop.checkout();
        await shop.enter({ ADDRESS_LINE_1: '2290 Mission Street', CONTACT_NAME: 'Robin Visitor' });
        for (const width of [900, 390, 1440]) { await shop.page.setViewportSize({ width, height: 900 }); await shop.page.waitForTimeout(800); }
        await expect(shop.field('ADDRESS_LINE_1')).toHaveValue('2290 Mission Street');
        await expect(shop.field('CONTACT_NAME')).toHaveValue('Robin Visitor');
    });
});

test.describe('US-053 Phone layout with sticky price bar', () => {
    test('the button and the right price stay in view while options change', async ({ phone }) => {
        await phone.configure('The Root Pizza');
        await expect(phone.deploy).toBeInViewport();
        await phone.extra('extra_cheese');
        await phone.price('$16.99');
        await expect(phone.deploy).toBeInViewport();
    });
});

test.describe('US-048 Live manifest.json preview', () => {
    test('quick changes on a slow connection end with the last choice everywhere', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        await shop.slow(700);
        for (const size of ['large', 'small', 'large', 'small']) { await shop.choose(size); await shop.page.waitForTimeout(150); }
        await shop.page.waitForTimeout(6000);
        await expect(shop.main.getByRole('radio', { name: /^small/i })).toBeChecked();
        await shop.price('$11.99');
        await shop.sees([/"size": "SMALL"/, /"unit_price": 11\.99/], shop.main);
    });
});

test.describe('US-288 Double-submit protection, slow connection', () => {
    test('a double click creates one order when the server answers late', async ({ shop, stranger }) => {
        await shop.fill(ROOT);
        await shop.checkout();
        await shop.details({ pickup: true });
        await shop.slow(1000);
        await shop.execute.dblclick();
        await shop.sees(/deployment successful.*MX-\d/i, undefined, 30000);
        const own = Number((await shop.read(shop.dialog)).match(/MX-(\d+)/)[1]);
        await stranger(async other => {
            for (const number of [own - 2, own - 1, own + 1, own + 2]) {
                await other.open();
                await other.lookup(`MX-${number}`, shop.email);
                await other.sees(/no (order|deployment)s? match/i, other.main);
            }
        });
    });
});

test.describe('US-289 No technical details exposed', () => {
    test('no standard error box when the connection drops while a page loads', async ({ shop }) => {
        await shop.navigate('./menu.ts');
        await shop.page.context().setOffline(true);
        await shop.page.waitForTimeout(5000);
        expect(await shop.read()).not.toMatch(/connection error occurred|an error occurred|contact your system administrator/i);
    });
});

test.describe('US-285 Conflicting change in another tab', () => {
    test('a rollback confirmed in two tabs refunds once', async ({ shop }) => {
        await shop.order(); await shop.track();
        const tabs = [shop, await secondTab(shop)];
        const confirm = tab => tab.dialog.getByRole('button', { name: /roll ?back|cancel order|confirm|yes/i }).filter({ visible: true }).last();
        for (const tab of tabs) { await tab.button(/cancel order|rollback order/i, tab.main).click(); await tab.sees(/refund/i, tab.dialog); }
        await Promise.all(tabs.map(tab => confirm(tab).click()));
        for (const tab of tabs) await tab.sees(/Refund issued/i, tab.main, 15000);
        await shop.page.waitForTimeout(2000);
        expect((await shop.read(shop.main)).match(/Refund issued/gi)).toHaveLength(1);
    });
    test('a retry in two tabs makes one attempt', async ({ shop }) => {
        await pay(shop, /0002/);
        await shop.sees(/PAYMENT_FAILED/i, shop.dialog, 12000);
        const close = shop.button(/close/i, shop.dialog);
        if (await close.count()) await close.click(); else await shop.page.keyboard.press('Escape');
        await expect(shop.dialog).toBeHidden();
        await shop.navigate('./track.log');
        await shop.sees(/PAYMENT_FAILED/i, shop.main);
        const tabs = [shop, await secondTab(shop)];
        for (const tab of tabs) { await tab.button(/retry payment/i, tab.main).click(); await tab.sees(/attempt 1 of 3/i, tab.dialog); await tab.dialog.getByRole('radio', { name: /4242/ }).click(); }
        await Promise.all(tabs.map(tab => tab.button(/retry/i, tab.dialog).click()));
        await shop.page.waitForTimeout(8000);
        await shop.open(); await shop.navigate('./track.log');
        await shop.sees([/attempt 2 of 3/i, /Payment confirmed/i], shop.main, 12000);
        const log = await shop.read(shop.main);
        expect(log.match(/Retrying payment/gi)).toHaveLength(1);
        expect(log.match(/Payment confirmed/gi)).toHaveLength(1);
    });
});

test.describe('US-121 and US-134 Tracking link', () => {
    test('it opens the order on another computer', async ({ shop, stranger }) => {
        const number = await shop.order();
        const link = await shop.trackingLink();
        await stranger(async other => { await other.page.goto(link); await other.sees([/deployment_status/i, new RegExp(number)], other.main, 15000); });
    });
    test('an altered link shows no order data', async ({ shop, stranger }) => {
        const number = await shop.order();
        const link = await shop.trackingLink();
        // Only the path, so that a mistake in the rest of the link is counted once: by the test above.
        const altered = link.replace(/^https?:\/\/[^/]+\//, '').replace(/.$/, last => (last === 'a' ? 'b' : 'a'));
        await stranger(async other => {
            await other.page.goto(altered);
            await other.sees([/ERROR 404 \/\/ DEPLOYMENT_NOT_FOUND/i, /git log --grep/i, /RETURN_TO_MAIN/i], other.main, 15000);
            expect(await other.read()).not.toMatch(new RegExp(`${number}|Root Pizza|Visa`));
        });
    });
});

test.describe('US-105 and US-107 Failing payments', () => {
    test('the gateway timeout is explained after ten seconds', async ({ shop }) => {
        await pay(shop, /0005/);
        await shop.page.waitForTimeout(5000);
        expect(await shop.read(shop.dialog)).not.toMatch(/PAYMENT_FAILED/i);
        await shop.sees([/PAYMENT_FAILED/i, /gateway timed out/i], shop.dialog, 12000);
    });
    test('the third failure rolls the order back, and the cart is kept', async ({ shop }) => {
        await pay(shop, /0002/);
        for (const attempt of [1, 2]) { await shop.sees(new RegExp(`attempt ${attempt} of 3 failed`, 'i'), shop.dialog, 12000); await retry(shop, /9995/); }
        await shop.sees(/rolled[_ ]back/i, shop.dialog, 12000);
        await expect(shop.dialog.getByRole('button', { name: /retry/i }).filter({ visible: true })).toHaveCount(0);
        await shop.open(); await shop.cart();
        await shop.sees(/The Root Pizza/, shop.dialog);
    });
});

test.describe('US-068 and US-094 Coupon rules', () => {
    test('an invalid code never removes a valid coupon', async ({ shop }) => {
        await shop.fill(B);
        await shop.cart();
        await shop.coupon('FREE_DISPATCH');
        await shop.sees(/free delivery on this order/i, shop.dialog);
        const box = shop.dialog.getByRole('textbox').first();
        if (!(await box.count())) await shop.button(/replace|change|edit coupon/i, shop.dialog).click();
        await shop.coupon('PIZZA50');
        await shop.sees([/coupon not found: PIZZA50/i, /free delivery on this order/i], shop.dialog);
    });
    test('FREE_DISPATCH pauses for pickup and returns for delivery', async ({ shop }) => {
        await shop.fill(B);
        await shop.cart(); await shop.coupon('FREE_DISPATCH'); await shop.sees(/free delivery on this order/i, shop.dialog); await shop.closeCart();
        await shop.checkout();
        await shop.sees(/transit[_ ]fee[^$]*\$0\.00/i, shop.main);
        await shop.pick(/^pickup/i);
        await shop.sees(/FREE_DISPATCH is valid for delivery orders only/i, shop.main);
        await shop.pick(/^delivery/i);
        await shop.sees(/transit[_ ]fee[^$]*\$0\.00/i, shop.main);
        await shop.seesNot(/valid for delivery orders only/i, shop.main);
    });
});

test.describe('US-081 Choose delivery or pickup', () => {
    test('pickup costs $19.85 with the coupon, and switching back keeps address and tip', async ({ shop }) => {
        await shop.fill(B);
        await shop.cart(); await shop.coupon('GITHUB_STUDENT'); await shop.sees(/-\$3\.22/, shop.dialog); await shop.closeCart();
        await shop.checkout();
        await shop.enter({ ADDRESS_LINE_1: '2290 Mission Street', ZIP_CODE: '94105' });
        await shop.pick(/^20/);
        await shop.pick(/^pickup/i);
        await shop.sees(/exec_total \$19\.85/i, shop.main);
        await expect(shop.field('ADDRESS_LINE_1')).toBeHidden();
        await shop.pick(/^delivery/i);
        await expect(shop.field('ADDRESS_LINE_1')).toHaveValue('2290 Mission Street');
        await expect(shop.page.getByRole('radio', { name: /^20/ })).toBeChecked();
    });
});

test.describe('US-045 and US-050 Configurator rules', () => {
    test('a sixth extra is impossible until one is removed', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        const extras = ['extra_cheese', 'mushrooms', 'red_onion', 'olives', 'pineapple'];
        let price = 14.99;
        for (const extra of extras) { await shop.extra(extra); price += 2; await shop.price(`$${price.toFixed(2)}`); }
        const sixth = shop.main.getByRole('checkbox', { name: /\barugula\b/i });
        await expect(sixth).toBeDisabled();
        await shop.sees([/5 ?\/ ?5/, /max(imum)?\b[^.]*\b5\b/i], shop.main);
        await shop.extra('pineapple');
        await expect(sixth).toBeEnabled();
    });
    test('an edited line that equals another line is merged with it', async ({ shop }) => {
        await shop.fill({ 'The Root Pizza': { size: 'small', price: '$11.99' } });
        await shop.menu(PIZZAS);
        await shop.importButton('The Root Pizza').first().click();
        await shop.cart();
        await shop.sees(/subtotal \$26\.98/i, shop.dialog);
        await expect(shop.stepper('The Root Pizza')).toHaveCount(2);
        await shop.button(/edit The Root Pizza/i, shop.dialog).click();
        const commit = shop.button(/commit to manifest|save changes|update/i, shop.main);
        await commit.waitFor();
        await expect(shop.main.getByRole('radio', { name: /^small/i })).toBeChecked();
        await shop.choose('medium');
        await shop.sees(/"unit_price": 14\.99/, shop.main);
        await commit.click();
        await expect(commit).toBeHidden();
        await shop.page.waitForTimeout(1000);
        await shop.cart();
        await shop.sees(/subtotal \$29\.98/i, shop.dialog);
        await expect(shop.stepper('The Root Pizza')).toHaveCount(1);
    });
});

test.describe('US-082 and US-284 Checkout errors', () => {
    test('spaces, a short ZIP code and a wrong state are refused at the field', async ({ shop }) => {
        await shop.fill(B);
        await shop.checkout();
        await shop.details();
        await shop.enter({ ADDRESS_LINE_1: '   ', STATE: 'C1', ZIP_CODE: '9410' });
        await shop.cannotOrder();
        await shop.sees([/ADDRESS_LINE_1 is required/i, /(zip|ZIP_CODE)[^.]*5[ -]digits?/i, /STATE[^.]*(two|2)[ -]letters?|STATE[^.]*(valid|format)/i], shop.main);
        await shop.enter({ ADDRESS_LINE_1: '2290 Mission Street' });
        await shop.seesNot(/ADDRESS_LINE_1 is required/i, shop.main);
    });
    test('a screen reader hears the message at its field, and focus moves to the first error', async ({ shop }) => {
        await shop.fill(B);
        await shop.checkout();
        await shop.details();
        await shop.enter({ ADDRESS_LINE_1: '', CONTACT_NAME: '' });
        if (await shop.execute.isEnabled()) await shop.execute.click();
        await shop.sees(/ADDRESS_LINE_1 is required/i, shop.main);
        await expect(shop.field('ADDRESS_LINE_1')).toBeFocused();
        for (const name of ['ADDRESS_LINE_1', 'CONTACT_NAME'])
            expect(await shop.field(name).evaluate(field => ['aria-describedby', 'aria-errormessage']
                .flatMap(link => (field.getAttribute(link) || '').split(' ')).map(id => document.getElementById(id)?.innerText || '').join(' '))).toMatch(/required/i);
    });
});

test.describe('US-092 and US-103 After the order', () => {
    test('the back button cannot order the paid cart again', async ({ shop }) => {
        await shop.order(); await shop.track();
        for (let step = 0; step < 3; step++) {
            await shop.page.goBack().catch(() => {});
            await shop.page.waitForTimeout(1500);
            expect(await shop.execute.count() && await shop.execute.isEnabled()).toBeFalsy();
        }
    });
});

test.describe('US-136 Lookup abuse protection', () => {
    test('the sixth wrong lookup is refused', async ({ shop }) => {
        const email = `nobody-${Date.now()}@example.com`;
        for (let attempt = 1; attempt <= 5; attempt++) {
            await shop.open();
            await shop.lookup(`MX-${900000 + attempt}`, email);
            await shop.sees(/no (order|deployment)s? match/i, shop.main);
        }
        await shop.open();
        await shop.lookup('MX-900006', email);
        await shop.sees(/too many attempts/i);
    });
});
