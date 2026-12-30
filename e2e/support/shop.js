const base = require('playwright/test');
const { execFileSync } = require('child_process');
const { appendFileSync } = require('fs');

const GUEST = { CONTACT_NAME: 'Taylor Brooks', CONTACT_EMAIL: 'taylor.brooks@example.com', CONTACT_PHONE: '4155550199' };
const ADDRESS = { ADDRESS_LINE_1: '2290 Mission Street', ZIP_CODE: '94105' };

/** Signs out for real; mx.session.destroySession does nothing in the React client and would leave the session occupied. */
async function signOut(page) {
    try {
        await page.context().setOffline(false);
        await page.unrouteAll({ behavior: 'ignoreErrors' });
        await page.route('**/*', route => (/"logout"/.test(route.request().postData() || '') ? route.continue() : route.abort()));
        // No new requests from here on. One that is still under way would store the session again after the logout,
        // which then stays open and counts for the six that the trial licence allows.
        await page.waitForTimeout(500);
        await Promise.all([
            page.waitForResponse(answer => /logout/.test(answer.request().postData() || ''), { timeout: 4000 }),
            page.evaluate(() => { (window.mx.session.logout || window.mx.logout).call(window.mx.session); })
        ]);
    } catch (error) { console.log(`session not signed out: ${error.message.split("\n")[0]} at ${page.url()}`); }
}

class Shop {
    constructor(page) { this.page = page; }
    get toasts() { return this.page.locator('.g-toast'); }
    get cartButton() { return this.page.locator('.g-app-header [aria-label*="cart" i]').first(); }
    get drawer() { return this.page.locator('.g-drawer'); }
    get total() { return this.page.locator('.g-sum-total .g-t-price-lg'); }
    get execute() { return this.page.locator('.g-co-right .g-btn-primary'); }
    get dialog() { return this.page.locator('.g-dialog'); }

    async menu(category = 'pizzas') { await this.page.goto('/p/menu/' + category); await this.page.locator('.g-pcard').first().waitFor(); }
    card(name) { return this.page.locator('.g-pcard', { hasText: name }); }
    /** Adds items from the menu; an item can be given as [name, category]. */
    async add(...items) {
        for (const item of items) {
            const [name, category] = Array.isArray(item) ? item : [item, 'pizzas'];
            if (!this.page.url().endsWith('/menu/' + category)) await this.menu(category);
            await this.card(name).locator('.g-btn-primary').click();
            await this.toasts.filter({ hasText: name }).last().waitFor();
        }
    }
    async openCart() { await this.cartButton.click(); await this.drawer.waitFor(); }
    async coupon(code) { await this.drawer.locator('.g-coupon input').fill(code); await this.page.getByRole('button', { name: 'Apply coupon' }).click(); }

    async checkout() { await this.page.goto('/p/checkout'); await this.page.locator('.g-co').waitFor(); }
    field(label) { return this.page.locator(`.g-field:has(.g-field-label:has-text("${label}"))`).first(); }
    async fill(values) {
        for (const [label, value] of Object.entries(values)) {
            const input = this.field(label).locator('input, textarea').first();
            await input.fill(value);
            await input.blur();
        }
    }
    option(text) { return this.page.locator('.g-co .g-opt, .g-conf .g-opt').filter({ hasText: text }).first(); }
    async choose(text) { await this.option(text).click(); await base.expect(this.option(text)).toHaveAttribute('aria-checked', 'true'); }

    /** Orders one pizza and returns the order number; the payment sheet is open afterwards. */
    async order({ type = 'DELIVERY', card, method, items = ['Quad-Core'] } = {}) {
        await this.add(...items);
        await this.checkout();
        await this.choose(type);
        await this.fill(type === 'DELIVERY' ? { ...ADDRESS, ...GUEST } : GUEST);
        if (method) await this.choose(method);
        if (card) await this.choose(card);
        await this.execute.click();
        const sheet = this.page.locator('.g-modal');
        await base.expect(sheet).toContainText(/MX-\d+/);
        return (await sheet.innerText()).match(/MX-\d+/)[0];
    }
    async confirmed() { await this.page.locator('.g-hashbox').waitFor({ timeout: 15000 }); }
    async track(order) { await this.page.goto('/p/track/' + order); await this.page.locator('.g-trk').waitFor(); }
    async lookUp(number, email = 'jordan.lee@example.com') {
        await this.page.goto('/p/track');
        await this.page.locator('.g-lookup').waitFor();
        await this.fill({ ORDER_NUMBER: number, CONTACT_EMAIL: email });
        await this.page.getByRole('button', { name: 'Find order' }).click();
    }
}

/** Fails a test on script errors in the page and gives the session back at the end. */
const test = base.test.extend({
    shop: async ({ page }, use, info) => {
        const problems = [];
        const start = new Date().toISOString();
        page.on('pageerror', error => problems.push(String(error)));
        try {
            await use(new Shop(page));
        } finally {
            // For 'mxcli report tests' and 'mxcli report performance', which match server spans with the time a journey took.
            if (process.env.MXCLI_JOURNEY_LOG) {
                appendFileSync(process.env.MXCLI_JOURNEY_LOG, JSON.stringify({ journey: info.title, step: 'journey', start, end: new Date().toISOString(), status: info.status === info.expectedStatus ? 'passed' : 'failed' }) + '\n');
            }
            await signOut(page);
        }
        base.expect(problems, 'script errors in the page').toEqual([]);
    }
});

/** Reads or changes the database of the test app; only for facts that no screen may show or trigger. */
function sql(query) {
    return execFileSync('psql', ['-h', process.env.PGHOST || '127.0.0.1', '-U', process.env.PGUSER || 'mendix', '-d', process.env.PGDATABASE || 'pizzav3', '-Atc', query],
        { env: { PGPASSWORD: 'mendix', ...process.env } }).toString().trim();
}

module.exports = { test, expect: base.expect, sql, signOut, Shop, GUEST, ADDRESS };
