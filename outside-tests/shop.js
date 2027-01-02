// What a visitor can do in the shop, expressed in the labels that the stories and the prototype prescribe.
// Nothing here may depend on how an app was built: no class names, widget names, addresses, database or Mendix calls,
// except leave(), which ends the session so that the trial licence does not run out.
const base = require('playwright/test');
const { expect } = base;

/** Layout differences that no story prescribes must not decide a test: spaces, kinds of dashes, '8.625 %', '- $3.22'. */
const plain = text => text.replace(/[\u2212\u2013\u2014]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ').replace(/ %/g, '%').replace(/- \$/g, '-$').trim();
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class Shop {
    /** On a phone the bottom tabs Source, Deploy and Trace replace the links of the header (US-003). */
    constructor(page, { phone = false } = {}) { this.page = page; this.phone = phone; }

    // --- reading

    async read(where = this.page.locator('body')) {
        const parts = await where.filter({ visible: true }).allInnerTexts().catch(() => []);
        return plain(parts.join(' '));
    }
    /** Waits until the visible text matches; every pattern has to match at the same moment. */
    async sees(patterns, where, timeout = 8000) {
        for (const pattern of [patterns].flat()) await expect.poll(() => this.read(where), { timeout }).toMatch(pattern);
    }
    /** For texts that a story quotes: another wording is reported as such, and does not fail the criterion. Check the behaviour separately. */
    async quotes(patterns, where) {
        for (const pattern of [patterns].flat())
            await this.sees(pattern, where, 3000).catch(() => test.info().annotations.push({ type: 'wording', description: String(pattern) }));
    }
    async seesNot(pattern, where, timeout = 8000) { await expect.poll(() => this.read(where), { timeout }).not.toMatch(pattern); }
    get main() { return this.page.getByRole('main'); }
    get dialog() { return this.page.locator('[role=dialog], [role=alertdialog], dialog[open]').filter({ visible: true }).last(); }
    button(name, where = this.page) { return where.getByRole('button', { name }).or(where.getByRole('link', { name })).filter({ visible: true }).first(); }

    // --- getting around

    async open() {
        await this.page.goto('');
        await this.page.getByText(this.phone ? 'Source' : './menu.ts').filter({ visible: true }).first().waitFor({ timeout: 20000 });
        await this.page.waitForTimeout(1000); // nobody clicks sooner
    }
    async navigate(label) {
        if (this.phone && label === './checkout.yml') { await this.cart(); return this.button(/go to checkout|proceed to/i).click(); }
        if (this.phone) return this.tab({ './menu.ts': 'Source', './track.log': 'Trace' }[label]).click();
        await this.page.getByText(label, { exact: true }).filter({ visible: true }).first().click();
    }
    /** A tab at the bottom of the phone screen; an icon may precede its label. */
    tab(label) { return this.page.locator('a, button, [role=tab]').filter({ hasText: new RegExp(`^[^&]*${label}(?![a-z])`), visible: true }).last(); }
    async menu(category) {
        await this.navigate('./menu.ts');
        await this.importButton().first().waitFor();
        if (category) await this.main.getByRole('tab', { name: category }).click();
    }
    async search(text) {
        const box = this.page.getByPlaceholder(/grep --pizza/).filter({ visible: true }).first();
        await box.fill(text);
        await box.press('Enter');
    }
    importButton(product = '') { return this.page.getByRole('button', { name: new RegExp(`^(add|\\+? ?import)\\b.*${escape(product)}`, 'i') }).filter({ visible: true }); }
    /** The names of the products that are listed now. */
    async products() { return (await this.main.getByRole('heading', { level: 3 }).filter({ visible: true }).allInnerTexts()).map(plain); }

    // --- configurator

    async configure(product) {
        await this.menu(/pizzas/);
        await this.button(new RegExp(`(configure|customi[sz]e).*${escape(product)}`, 'i')).click();
        await this.deploy.waitFor();
    }
    get deploy() { return this.button(/add to cart|build & deploy/i, this.main); }
    /** Options are found by their dev key, such as cheese_stuffed_v2, or a size. */
    async choose(key) { await this.main.getByRole('radio', { name: new RegExp(`\\b${key}\\b`, 'i') }).first().click(); }
    async extra(key) { await this.main.getByRole('checkbox', { name: new RegExp(`\\b${key}\\b`, 'i') }).first().click(); }
    /** The price next to the button that adds the pizza to the cart. */
    async price(amount) {
        await expect.poll(() => this.deploy.evaluate(element => {
            while (element && !/\$\d/.test(element.innerText)) element = element.parentElement;
            return element ? element.innerText.match(/\$[\d.]+/)[0] : '';
        })).toBe(amount);
    }
    /** The allergens in the line that is recalculated with every change. */
    async allergens() {
        const names = ['Cereals containing gluten', 'Crustaceans', 'Eggs', 'Fish', 'Peanuts', 'Soybeans', 'Milk', 'Tree nuts', 'Celery', 'Mustard', 'Sesame', 'Sulphites', 'Lupin', 'Molluscs'];
        const text = (await this.read(this.main)).replace(/\{.*?\}/, ''); // not the JSON preview
        const list = text.match(new RegExp(`(?:${names.join('|')})(?:, (?:${names.join('|')}))*`, 'g')) || [];
        return list.at(-1) || 'none';
    }

    // --- cart

    /** Adds products and pizzas in a size, and waits for each price first, as a visitor would. */
    async fill(lines) {
        for (const [product, { size, price, category, times = 1 }] of Object.entries(lines)) {
            if (size) {
                await this.configure(product);
                await this.choose(size);
                await this.price(price);
                await this.deploy.click();
                await this.count(product);
            } else {
                await this.menu(category);
                await this.importButton(product).first().click();
                await this.count(product);
            }
            if (times > 1) { await this.cart(); await this.quantity(product, times); await this.closeCart(); }
        }
    }
    /** A product has arrived when a message says so; the message is a criterion of its own (US-010). */
    async count(product) { const name = escape(product), done = '(added|imported)'; await this.sees(new RegExp(`${name}[^.]*${done}|${done}[^.]*${name}|built ${name}|${name} is already in`, 'i')); }
    async cart() {
        if (this.phone) { await this.tab('Deploy').click(); return this.sees(/manifest\.lock/i); }
        if (!/manifest\.lock/i.test(await this.read(this.dialog)))
            await this.page.getByRole('banner').first().locator('a, button, [role=button]').and(this.page.locator('[aria-label*="cart" i]')).first().click();
        await this.sees(/manifest\.lock/i, this.dialog);
    }
    async closeCart() {
        await this.button(/close cart/i, this.dialog).click();
        await expect(this.page.getByRole('group', { name: /^quantity of/i }).first()).toBeHidden();
    }
    stepper(product) { return this.dialog.getByRole('group', { name: new RegExp(`quantity of ${escape(product)}`, 'i') }); }
    plus(product) { return this.stepper(product).getByRole('button', { name: /increase|\+|more/i }); }
    minus(product) { return this.stepper(product).getByRole('button', { name: /decrease|-|less/i }); }
    async quantity(product, wanted) {
        const now = async () => Number((await this.read(this.stepper(product))).match(/\d+/)?.[0] || 0);
        await expect.poll(now).toBeGreaterThan(0);
        for (let count = await now(); count !== wanted;) {
            const next = count + Math.sign(wanted - count);
            await (wanted > count ? this.plus(product) : this.minus(product)).click();
            await expect.poll(now).toBe(next);
            count = next;
        }
    }
    async coupon(code) {
        await this.dialog.getByRole('textbox').first().fill(code);
        await this.button(/apply/i, this.dialog).click();
    }

    // --- checkout

    async checkout() {
        await this.navigate('./checkout.yml');
        await this.execute.waitFor({ timeout: 4000 }).catch(async () => {
            test.info().annotations.push({ type: 'lost click', description: './checkout.yml' });
            await this.navigate('./checkout.yml');
            await this.execute.waitFor();
        });
        await this.page.waitForTimeout(1000);
    }
    get execute() { return this.button(/place order and pay|execute order/i); }
    field(name) { return this.page.getByRole('textbox', { name: new RegExp(`^${name}\\b`) }); }
    async enter(values) {
        for (const [name, value] of Object.entries(values)) { await this.field(name).fill(value); await this.field(name).press('Tab'); }
    }
    /** Chooses an option and looks whether it is really chosen. A visitor would press again when it is not; that is reported. */
    async pick(name) {
        const option = this.page.getByRole('radio', { name }).filter({ visible: true }).first();
        for (let attempt = 1; ; attempt++) {
            await option.click();
            try { await expect(option).toBeChecked({ timeout: 3000 }); await this.page.waitForTimeout(400); await expect(option).toBeChecked({ timeout: 100 }); return; }
            catch (error) { if (attempt === 3) throw error; test.info().annotations.push({ type: 'lost click', description: String(name) }); }
        }
    }
    /** A complete and valid checkout; each visitor has an email address of their own. */
    async details({ pickup = false, zip = '94105', card = /4242/ } = {}) {
        this.email = `visitor-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
        await this.pick(pickup ? /^pickup/i : /^delivery/i);
        if (!pickup) await this.enter({ ADDRESS_LINE_1: '2290 Mission Street', ZIP_CODE: zip });
        await this.enter({ CONTACT_NAME: 'Robin Visitor', CONTACT_EMAIL: this.email, CONTACT_PHONE: '4155550199' });
        await this.pick(card);
    }
    /** Checks that pressing the button, if that is possible at all, does not lead to a payment. */
    async cannotOrder() {
        await this.page.waitForTimeout(1500);
        if (await this.execute.isEnabled()) await this.execute.click({ timeout: 3000 }).catch(() => {});
        await this.page.waitForTimeout(3000);
        expect(await this.read()).not.toMatch(/handshake with payment gateway|processing payment|deployment successful/i);
    }
    /** Presses the button and returns the order number. */
    async place() {
        await this.execute.click();
        await this.sees(/MX-\d+/, this.dialog, 12000);
        return (await this.read(this.dialog)).match(/MX-\d+/)[0];
    }
    /** A paid pickup order of one pizza, with its confirmation on the screen. */
    async order(options = { pickup: true }) {
        await this.fill({ 'The Root Pizza': { category: /pizzas/ } });
        await this.checkout();
        await this.details(options);
        const number = await this.place();
        await this.sees(/deployment successful/i, undefined, 15000);
        return number;
    }
    /** The personal link, as the copy button gives it. */
    async trackingLink() {
        await this.button(/copy tracking link/i, this.dialog).click();
        await expect.poll(() => this.page.evaluate(() => navigator.clipboard.readText())).toMatch(/^http/);
        return this.page.evaluate(() => navigator.clipboard.readText());
    }
    /** Every request to the server takes this much longer. */
    async slow(milliseconds) {
        await this.page.route('**/xas/**', async route => { await new Promise(done => setTimeout(done, milliseconds)); await route.continue().catch(() => {}); });
    }
    async track() {
        await this.button(/monitor pipeline|^track this order/i).click();
        await this.sees(/deployment_status/i, this.main);
    }
    async lookup(number, email) {
        await this.navigate('./track.log');
        const fields = this.main.getByRole('textbox');
        await expect(fields).toHaveCount(2);
        await fields.nth(0).fill(number);
        await fields.nth(1).fill(email);
        await fields.nth(1).press('Tab');
        await this.main.getByRole('button').filter({ visible: true }).last().click();
    }

    /** Ends the session of this visitor; sessions that stay open count for the licence. */
    /** Closes the dialog on top: with its close button if a mouse can reach one, otherwise with Escape. */
    async closeDialog() {
        const close = this.button(/close/i, this.dialog);
        const clicked = (await close.count()) > 0 && (await close.click({ timeout: 2000 }).then(() => true, () => false));
        if (!clicked) await this.page.keyboard.press('Escape');
    }
    async leave() {
        const page = this.page;
        await page.context().setOffline(false);
        for (const attempt of [1, 2]) {
            try {
                // A page that lost its connection cannot sign out any more: then do it from a fresh one.
                if (attempt === 2) { await page.unrouteAll({ behavior: 'ignoreErrors' }); await page.goto('/'); await page.waitForTimeout(3000); }
                await page.route('**/*', route => (/"logout"/.test(route.request().postData() || '') ? route.continue() : route.abort()));
                await page.waitForTimeout(400);
                await Promise.all([
                    page.waitForResponse(answer => /logout/.test(answer.request().postData() || ''), { timeout: 4000 }),
                    page.evaluate(() => { (window.mx.session.logout || window.mx.logout).call(window.mx.session); })
                ]);
                return;
            } catch (error) { if (attempt === 2) console.log(`session not ended: ${error.message.split('\n')[0]}`); }
        }
    }
}

const test = base.test.extend({
    phone: async ({ browser, baseURL }, use) => {
        const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] });
        const shop = new Shop(await context.newPage(), { phone: true });
        try { await shop.open(); await use(shop); } finally { await shop.leave(); } await context.close();
    },
    shop: async ({ page }, use) => { const shop = new Shop(page); try { await shop.open(); await use(shop); } finally { await shop.leave(); } },
    /** Lets other people, each on a computer of their own, do something; one after the other, because of the licence. */
    stranger: async ({ browser, baseURL }, use) => {
        await use(async action => {
            const context = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 } });
            const shop = new Shop(await context.newPage());
            try { await shop.open(); return await action(shop); } finally { await shop.leave(); await context.close(); }
        });
    }
});

module.exports = { test, expect, Shop, plain };
