const { test, expect } = require('../shop');

const PIZZAS = /pizzas/, SIDES = /sides/, DRINKS = /drinks/;
// The worked examples of the stories: A is $55.50, B is $21.49, D is $18.74.
const A = {
    'Binary BBQ': { size: 'large', price: '$24.00' },
    'Inferno Payload': { size: 'large', price: '$22.50' },
    'Mate Compiler Tonic': { category: DRINKS, times: 2 }
};
const B = { 'The Root Pizza': { category: PIZZAS }, 'Garlic Knot Loop': { category: SIDES } };
const D = { 'Quad-Core Formaggi': { size: 'small', price: '$13.99' }, 'Cold Brew Commit': { category: DRINKS } };
const ROOT = { 'The Root Pizza': { category: PIZZAS } };

test.describe('US-063 Change the quantity of a line', () => {
    test('from 2 to 3 updates the line and the subtotal', async ({ shop }) => {
        await shop.fill(A);
        await shop.cart();
        await shop.sees(/subtotal \$55\.50/i, shop.dialog);
        await shop.plus('Mate Compiler Tonic').click();
        await shop.sees([/\$13\.50/, /subtotal \$60\.00/i], shop.dialog);
    });
    test('minus is disabled at 1', async ({ shop }) => {
        await shop.fill(ROOT);
        await shop.cart();
        await expect(shop.minus('The Root Pizza')).toBeDisabled();
    });
    test('plus is disabled at 10, with a hint', async ({ shop }) => {
        await shop.fill(ROOT);
        await shop.cart();
        await shop.quantity('The Root Pizza', 10);
        await expect(shop.plus('The Root Pizza')).toBeDisabled();
        const button = shop.plus('The Root Pizza');
        const hint = `${await shop.read(shop.dialog)} ${await button.getAttribute('title')} ${await button.getAttribute('aria-label')}`;
        expect(hint).toMatch(/max(imum)?\b[^.]*\b10\b/i);
    });
    test('a cart with 30 items accepts no more', async ({ shop }) => {
        await shop.fill({ 'The Root Pizza': { category: PIZZAS, times: 10 }, 'Cola Cache': { category: DRINKS, times: 10 }, 'Mate Compiler Tonic': { category: DRINKS, times: 10 } });
        await shop.menu(SIDES);
        const add = shop.importButton('Garlic Knot Loop').first();
        if (await add.isEnabled()) await add.click();
        await shop.sees(/\b30\b (items|instances|dependencies|modules)|(items|max(imum)?)\b[^.]*\b30\b/i);
        await shop.cart();
        await expect(shop.stepper('Garlic Knot Loop')).toHaveCount(0);
    });
    test('the coupon is checked again after a decrease', async ({ shop }) => {
        await shop.fill({ 'The Root Pizza': { category: PIZZAS, times: 2 } });
        await shop.cart();
        await shop.coupon('GITHUB_STUDENT');
        await shop.sees(/-\$4\.50/, shop.dialog);
        await shop.quantity('The Root Pizza', 1);
        await shop.sees(/add \$5\.01 more to use GITHUB_STUDENT/i, shop.dialog);
        await shop.seesNot(/-\$\d/, shop.dialog);
    });
});

test.describe('US-067 Coupon validation messages', () => {
    for (const [code, message] of [['PIZZA50', /coupon not found: PIZZA50/i], ['HOTFIX10', /coupon HOTFIX10 has expired/i], ['GITHUB_STUDENT', /add \$5\.01 more to use GITHUB_STUDENT/i]])
        test(`${code} on a cart of $14.99 is explained`, async ({ shop }) => {
            await shop.fill(ROOT);
            await shop.cart();
            await shop.coupon(code);
            await shop.sees(message, shop.dialog);
            await shop.seesNot(/-\$\d/, shop.dialog);
        });
    test('a coupon that does not apply never blocks the order', async ({ shop }) => {
        await shop.fill(ROOT);
        await shop.cart();
        await shop.coupon('GITHUB_STUDENT');
        await shop.sees(/more to use GITHUB_STUDENT/i, shop.dialog);
        await shop.closeCart();
        await shop.checkout();
        await shop.details({ pickup: true });
        await shop.place();
        await shop.sees([/deployment successful/i, /\$16\.28/], undefined, 15000);
    });
});

test.describe('US-083 Delivery-zone check', () => {
    for (const [zip, zone] of [['94105', /Rincon Hill \/ Financial District · 2\.8 mi/i], ['94110', /Mission · 0\.8 mi/i]])
        test(`${zip} is served`, async ({ shop }) => {
            await shop.fill(B);
            await shop.checkout();
            await shop.enter({ ZIP_CODE: zip });
            await shop.sees(zone, shop.main);
            await shop.quotes(/ZONE_OK/, shop.main);
        });
    test('94121 is refused, with the served ZIP codes, and blocks the order', async ({ shop }) => {
        await shop.fill(B);
        await shop.checkout();
        await shop.details({ zip: '94121' });
        await shop.sees(/94121 is outside/i, shop.main);
        for (const zip of ['94102', '94103', '94105', '94107', '94110', '94114', '94117', '94158']) await shop.sees(new RegExp(zip), shop.main);
        await shop.cannotOrder();
    });
    test('Switch to pickup solves it', async ({ shop }) => {
        await shop.fill(B);
        await shop.checkout();
        await shop.enter({ ZIP_CODE: '94121' });
        await shop.button(/switch to pickup/i).click();
        await expect(shop.page.getByRole('radio', { name: /^pickup/i })).toBeChecked();
        await shop.seesNot(/94121 is outside/i, shop.main);
    });
});

test.describe('US-087 Order summary and total', () => {
    test('example A: delivery with 15% tip is $68.62', async ({ shop }) => {
        await shop.fill(A);
        await shop.checkout();
        await shop.details(); await shop.pick(/^(tip )?15/i);
        await shop.sees([/subtotal_payload \$55\.50/i, /transit[_ ]fee[^$]*\$0\.00/i, /sales_tax[^$]*\$4\.79/i, /courier[_ ]tip \(?15%\)? \$8\.33/i, /exec_total \$68\.62/i], shop.main);
    });
    test('example B: with a coupon the total is $26.58', async ({ shop }) => {
        await shop.fill(B);
        await shop.cart(); await shop.coupon('GITHUB_STUDENT'); await shop.sees(/-\$3\.22/, shop.dialog); await shop.closeCart();
        await shop.checkout();
        await shop.details(); await shop.pick(/^(tip )?15/i);
        await shop.sees([/\$21\.49/, /discount \(?GITHUB_STUDENT\)? -\$3\.22/i, /transit[_ ]fee[^$]*\$3\.99/i, /sales_tax[^$]*\$1\.58/i, /courier[_ ]tip \(?15%\)? \$2\.74/i, /exec_total \$26\.58/i], shop.main);
    });
    test('example D: pickup without a coupon is $20.36', async ({ shop }) => {
        await shop.fill(D);
        await shop.checkout();
        await shop.pick(/^pickup/i);
        await shop.sees([/subtotal_payload \$18\.74/i, /sales_tax[^$]*\$1\.62/i, /exec_total \$20\.36/i], shop.main);
        await shop.seesNot(/\$3\.99 |discount/i, shop.main);
    });
    test('another tip changes the total at once', async ({ shop }) => {
        await shop.fill(B);
        await shop.checkout();
        await shop.pick(/^(tip )?0 ?(%|percent)/i);
        await shop.sees(/exec_total \$27\.33/i, shop.main);
        await shop.pick(/^(tip )?20/i);
        await shop.sees([/courier[_ ]tip \(?20%\)? \$4\.30/i, /exec_total \$31\.63/i], shop.main);
    });
});

test.describe('US-089 Minimum delivery order', () => {
    test('delivery of $14.99 is refused and says what is missing', async ({ shop }) => {
        await shop.fill(ROOT);
        await shop.checkout();
        await shop.details();
        await shop.sees([/\$15\.00/, /\$0\.01/], shop.main);
        await shop.cannotOrder();
    });
    test('pickup of the same cart can be ordered for $16.28', async ({ shop }) => {
        await shop.fill(ROOT);
        await shop.checkout();
        await shop.details({ pickup: true });
        await shop.sees([/sales_tax[^$]*\$1\.29/i, /exec_total \$16\.28/i], shop.main);
        await shop.place();
        await shop.sees([/deployment successful/i, /\$16\.28/], undefined, 15000);
    });
    test('the minimum counts before the discount', async ({ shop }) => {
        await shop.fill({ 'The Root Pizza': { category: PIZZAS }, 'Garlic Knot Loop': { category: SIDES } });
        await shop.cart(); await shop.coupon('GITHUB_STUDENT'); await shop.sees(/-\$3\.22/, shop.dialog); await shop.closeCart();
        await shop.checkout();
        await shop.details();
        await shop.place();
        await shop.sees(/deployment successful/i, undefined, 15000);
    });
});
