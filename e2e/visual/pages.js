/**
 * The regions that are compared pixel by pixel. One list serves both sides: capture-prototype.js photographs the
 * regions in the prototype, visual.spec.js photographs the same regions in the app. A selector is written with the
 * class names of the prototype; the app uses the same names with the prefix "g-".
 * What the stories ask for beyond the prototype is not in the list; README.md names those places.
 */
const WIDE = [1440], ALL = [1440, 834, 390];
const card = name => `.pcard:has-text("${name}")`;
// The incident code holds the date and a random part. A test that compares it would depend on the calendar, so the code of the
// app is replaced by the one in the reference picture of that width.
const INCIDENTS = { 1440: 'ERR-20261229-235731-4560', 834: 'ERR-20261229-235731-DA68', 390: 'ERR-20261229-235730-30DB' };
const sameIncident = async ({ page }) => {
    const code = page.locator('.g-err-head').getByText(/^ERR-\d{8}-\d{6}-[0-9A-F]{4}$/);
    await code.waitFor();
    await code.evaluate((element, text) => { element.textContent = text; }, INCIDENTS[page.viewportSize().width]);
};
// An address that a prepare function opens itself is left out (app: null): two openings in a row would start two sessions.
const lookUp = number => shop => shop.lookUp(number).then(() => shop.page.locator('.g-trk').waitFor());
const receipt = number => shop => lookUp(number)(shop).then(() => shop.page.goto('/p/receipt/' + number));

module.exports = [
    { name: 'home', proto: 'SCR-01-home.html', app: '/', regions: {
        'demo-banner': ['.demo-banner', ALL], sidebar: ['.sidebar', WIDE], footer: ['.app-footer', ALL], 'tab-bar': ['.bottom-nav', [390]],
        hero: ['.hero', ALL], steps: ['.pipe-strip', ALL], 'featured-head': ['.feat-head', ALL], 'featured-card': ['.carousel .pcard >> nth=0', [1440, 834]] } },
    { name: 'menu', proto: 'SCR-02-menu.html', app: '/p/menu/pizzas', regions: {
        tabs: ['.file-tabs', ALL], 'card-root': [card('Root Pizza'), ALL], 'card-inferno': [card('Inferno Payload'), ALL], 'card-garden': [card('Low-Mem Garden'), WIDE], 'card-calzone': [card('Calzone Container'), WIDE] } },
    { name: 'menu-desserts', proto: 'SCR-02-menu.html?cat=desserts', app: '/p/menu/desserts', regions: { 'card-sold-out': [card('Tiramisu Stack'), ALL], 'card-cannoli': [card('Cannoli Callback'), WIDE] } },
    { name: 'configurator', proto: 'SCR-03-pizza-configurator.html?p=PZ-05', app: '/p/configure/inferno-payload', regions: {
        size: ['.conf .opt:has-text("LARGE")', ALL], crust: ['.conf .opt:has-text("Cheese-Stuffed")', [1440, 390]], extra: ['.xopt >> nth=0', ALL] } },
    { name: 'item', proto: 'SCR-04-item-info.html?p=SD-01', app: '/p/menu/sides', prepare: async shop => { await shop.page.getByLabel(/^Details, allergens and nutrition of Garlic Knot Loop/).click(); }, regions: {
        photo: ['.modal .img-frame', ALL], facts: ['.modal .facts', ALL], stepper: ['.modal .stepper', ALL] } },
    { name: 'cart-empty', proto: 'SCR-05-cart.html?state=empty', app: '/p/menu/pizzas', prepare: shop => shop.openCart(), regions: { body: ['.drawer-body', ALL], foot: ['.drawer-foot', ALL] } },
    { name: 'checkout', proto: 'SCR-06-checkout.html?state=guest', app: null, prepare: async shop => { await shop.add('Quad-Core'); await shop.checkout(); }, regions: {
        delivery: ['.co .opt:has-text("DELIVERY")', ALL], pickup: ['.co .opt:has-text("PICKUP")', ALL], address: ['.co .field:has-text("ADDRESS_LINE_1")', ALL], name: ['.co .field:has-text("CONTACT_NAME")', ALL], card: ['.co .opt:has-text("4242")', ALL] } },
    { name: 'tracking', proto: 'SCR-09-order-tracking.html?id=MX-1014', app: null, prepare: lookUp('MX-1014'), regions: {
        head: ['.trk-head', [1440, 834]], 'stage-1': ['.pipe-step .node >> nth=0', ALL], detail: ['.stage-detail', ALL], cost: ['.sum-total', ALL] } },
    { name: 'lookup', proto: 'SCR-10-track-order-lookup.html', app: '/p/track', regions: { form: ['form.panel', ALL, '.g-lookup .g-panel'], title: ['h1', ALL, '.g-lookup h1'] } },
    { name: 'receipt', proto: 'SCR-13-order-detail-and-receipt.html?id=MX-1014', app: null, prepare: receipt('MX-1014'), regions: { lines: ['.tablewrap', ALL], address: ['.panel:has-text("Delivered to")', ALL], history: ['.panel:has-text("Status history")', ALL] } },
    { name: 'not-found', proto: 'SCR-40-not-found.html', app: '/p/not-found', regions: { head: ['.err-head', ALL], trace: ['.term', ALL], actions: ['.err-actions', ALL] } },
    { name: 'error', proto: 'SCR-41-unexpected-error.html', app: '/p/error', prepare: sameIncident, regions: { title: ['.err-head', ALL], trace: ['.term', ALL] } }
];
module.exports.appSelector = selector => selector.replace(/\.(?=[a-z])/g, '.g-').replace(/\.g-(is-|mx-)/g, '.$1');
module.exports.height = width => (width < 700 ? 844 : 900);
/** Puts a region on whole pixels, so that a fraction of a pixel in the flow above it does not blur every letter. */
module.exports.align = region => region.evaluate(element => {
    // Bars that float over the page would cover a part of a tall region.
    for (const other of document.body.querySelectorAll('*')) {
        if (/fixed|sticky/.test(getComputedStyle(other).position) && !other.contains(element) && !element.contains(other)) other.style.visibility = 'hidden';
    }
    element.style.visibility = 'visible';
    const dialog = element.closest('.modal, .g-modal'); // centred with a transform that ends on half a pixel
    if (dialog && innerWidth > 700) Object.assign(dialog.style, { transform: 'none', top: '10px', left: '10px', margin: '0' });
    if (getComputedStyle(element).position === 'static') element.style.position = 'relative';
    // Text snaps to whole pixels in the layout, so the position moves and not a transform. Content that arrives later
    // above the region shifts it again, so this goes on until the page closes.
    const snap = () => {
        const y = element.getBoundingClientRect().y + window.scrollY;
        const rest = Math.ceil(y - 0.01) - y;
        if (Math.abs(rest) > 0.01) element.style.top = `${(parseFloat(getComputedStyle(element).top) || 0) + rest}px`;
        requestAnimationFrame(snap);
    };
    snap();
    element.scrollIntoView({ block: 'nearest' });
});
