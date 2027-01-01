const { test, expect } = require('../shop');

const PIZZAS = /pizzas/, DRINKS = /drinks/, DESSERTS = /desserts/;

test.describe('US-027 Menu search', () => {
    test('jalap finds exactly three products', async ({ shop }) => {
        await shop.search('jalap');
        await expect.poll(async () => (await shop.products()).sort()).toEqual(['Hawaiian Legacy Fix', 'Inferno Payload', 'Jalapeño Patch Dip']);
    });
    test('MARGHERITA finds The Root Pizza by its real name', async ({ shop }) => {
        await shop.search('MARGHERITA');
        await expect.poll(() => shop.products()).toEqual(['The Root Pizza']);
    });
    test('basil finds products by ingredient', async ({ shop }) => {
        await shop.search('basil');
        await expect.poll(() => shop.products()).toEqual(expect.arrayContaining(['The Root Pizza', 'Binary BBQ', 'The Clean Code', 'Calzone Container']));
    });
    test('xyz shows the no-results state, and Clear search brings the categories back', async ({ shop }) => {
        await shop.search('xyz');
        await shop.sees(/no .*'xyz'/i, shop.main);
        await shop.quotes(/grep: no modules match 'xyz'/i, shop.main);
        await shop.button(/clear search/i, shop.main).click();
        await expect(shop.main.getByRole('tab', { name: PIZZAS })).toBeVisible();
        await expect.poll(async () => (await shop.products()).length).toBeGreaterThan(5);
    });
    test('one character runs no search and shows a hint', async ({ shop }) => {
        await shop.search('j');
        await shop.sees(/type at least 2 characters to search/i);
    });
});

test.describe('US-028 Quick add', () => {
    test('The Root Pizza is added as Medium for $14.99, with a message', async ({ shop }) => {
        await shop.fill({ 'The Root Pizza': { category: PIZZAS } });
        await shop.cart();
        await shop.sees([/The Root Pizza/, /Medium 12"/, /\$14\.99/], shop.dialog);
    });
    test('adding it again makes the quantity 2 instead of a second line', async ({ shop }) => {
        await shop.fill({ 'The Root Pizza': { category: PIZZAS } });
        await shop.importButton('The Root Pizza').first().click();
        await shop.cart();
        await shop.sees(/\$29\.98/, shop.dialog);
        await expect(shop.stepper('The Root Pizza')).toHaveCount(1);
        await shop.sees(/\b2\b/, shop.stepper('The Root Pizza'));
    });
    test('Inferno Payload comes without the jalapeños that are out of stock, and the message says so', async ({ shop }) => {
        await shop.menu(PIZZAS);
        await shop.importButton('Inferno Payload').first().click();
        await shop.sees(/fresh jalapeños[^.]*unavailable|unavailable[^.]*fresh jalapeños/i);
        await shop.cart();
        await shop.sees([/Inferno Payload/, /\$18\.49/], shop.dialog);
    });
    test('the sold-out Tiramisu Stack cannot be added', async ({ shop }) => {
        await shop.menu(DESSERTS);
        await shop.sees(/Tiramisu Stack/, shop.main);
        const button = shop.main.getByRole('button', { name: /tiramisu stack/i }).filter({ hasText: /import|sold/i });
        expect(await button.count()).toBeGreaterThan(0);
        for (const one of await button.all()) await expect(one).toBeDisabled();
    });
    test('an eleventh piece is refused with a message', async ({ shop }) => {
        await shop.fill({ 'The Root Pizza': { category: PIZZAS, times: 10 } });
        await shop.importButton('The Root Pizza').first().click();
        await shop.sees(/max(imum)?\b[^.]*\b10\b/i);
        await shop.cart();
        await shop.sees(/\b10\b/, shop.stepper('The Root Pizza'));
    });
});

test.describe('US-042 Choose the size', () => {
    test('three sizes with their slices and prices', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        for (const size of [/small 10" · 6 slices.*\$11\.99/i, /medium 12" · 8 slices.*\$14\.99/i, /large 14" · 8 slices.*\$17\.99/i])
            await expect(shop.main.getByRole('radio', { name: size })).toBeVisible();
    });
    test('the price of an extra follows the size', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        await shop.extra('extra_cheese'); await shop.price('$16.99');
        await shop.choose('large'); await shop.price('$20.49');
        await shop.choose('small'); await shop.price('$13.49');
    });
    test('Small resets the cheese-stuffed crust, with a notice', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        await shop.choose('cheese_stuffed_v2'); await shop.price('$17.49');
        await shop.choose('small'); await shop.price('$11.99');
        await shop.sees(/Cheese-Stuffed v2 is (only|not) available/i);
        await expect(shop.main.getByRole('radio', { name: /neapolitan_core/ })).toBeChecked();
    });
    test('Large resets the gluten-free crust, with a notice', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        await shop.choose('small'); await shop.price('$11.99');
        await shop.choose('gluten_free_fork'); await shop.price('$14.99');
        await shop.choose('large'); await shop.price('$17.99');
        await shop.sees(/Gluten-Free Fork is (only|not) available/i);
    });
    test('Calzone Container has one size', async ({ shop }) => {
        await shop.configure('Calzone Container');
        await shop.price('$16.49');
        await shop.sees(/medium 12" · 1 piece/i, shop.main);
        for (const size of [/^small/i, /^large/i])
            for (const radio of await shop.main.getByRole('radio', { name: size }).all()) await expect(radio).toBeDisabled();
    });
});

test.describe('US-047 Live allergens and diet flags', () => {
    const line = (shop, expected) => expect.poll(() => shop.allergens()).toMatch(expected);
    const flag = (shop, expected) => shop.sees(expected, shop.main);

    test('Low-Mem Garden contains gluten and nuts, and is vegan', async ({ shop }) => {
        await shop.configure('Low-Mem Garden');
        await line(shop, /^Cereals containing gluten, Tree nuts$/);
        await shop.quotes(/Allergens: Cereals containing gluten, Tree nuts/, shop.main);
        await flag(shop, /<Vegan \/>/);
    });
    test('the cheese-stuffed crust adds Milk and makes it vegetarian', async ({ shop }) => {
        await shop.configure('Low-Mem Garden');
        await shop.choose('cheese_stuffed_v2');
        await line(shop, /Milk/);
        await flag(shop, /<Vegetarian \/>/);
        await shop.seesNot(/<Vegan \/>/, shop.main);
    });
    test('Small with the gluten-free crust leaves only Tree nuts, for $16.49', async ({ shop }) => {
        await shop.configure('Low-Mem Garden');
        await shop.choose('small'); await shop.choose('gluten_free_fork');
        await shop.price('$16.49');
        await line(shop, /^Tree nuts$/);
        await flag(shop, /<Vegan \/>/);
    });
    test('pepperoni removes the vegetarian flag', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        await flag(shop, /<Vegetarian \/>/);
        await shop.extra('spicy_pepperoni');
        await shop.seesNot(/<Vegetarian \/>/, shop.main);
    });
    test('without cheese The Root Pizza is vegan', async ({ shop }) => {
        await shop.configure('The Root Pizza');
        await shop.choose('no_cheese');
        await flag(shop, /<Vegan \/>/);
        await line(shop, /^Cereals containing gluten$/);
    });
    test('Mustard stays while the pulled pork contains it', async ({ shop }) => {
        await shop.configure('Binary BBQ');
        await shop.choose('san_marzano');
        await expect(shop.main.getByRole('radio', { name: /san_marzano/ })).toBeChecked();
        await shop.page.waitForTimeout(1000);
        await line(shop, /Mustard/);
    });
});
