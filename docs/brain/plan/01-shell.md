# Slice: 01-shell

<!-- mxcli-brain -->

Requirements for this slice. Anchors point FORWARD, at what the slice
will build — an anchor that does not resolve yet means not built, not
stale. `mxcli brain plan` counts them against the model.

## US-007 Storefront footer (Must)

Anchors: `@Storefront.Shell_Bottom` · id `28c4c3` · 2026-12-29

As a guest, I want a footer with the store's details and the allergen notice, so that I know who I am ordering from. 3 acceptance criteria: mxbench stories page, US-007.

## US-012 Dev labels with plain meaning (Must)

Anchors: `@Storefront.Status_Describe` · id `6571ec` · 2026-12-29

As a visitor who is not a developer, I want every developer label to also tell me its plain meaning, so that I can use the shop without knowing git or CI/CD. 4 acceptance criteria: mxbench stories page, US-012.

## US-003 Phone bottom tab bar (Must)

Anchors: `@Storefront.Shell_Bottom` · id `a3e1c0` · 2026-12-29

As a guest on a phone, I want a bottom tab bar, so that the main areas are reachable with my thumb. 7 acceptance criteria: mxbench stories page, US-003.

## US-006 Official brand and logo only (Must)

Anchors: `@Storefront.Shell_Top` · id `a65f2f` · 2026-12-29

As the owner, I want the app to use only the Git Pizza MxDev name and official logo, so that every contractor's result carries the same, correct brand. 5 acceptance criteria: mxbench stories page, US-006.

## US-001 Customer header and main navigation (Must)

Anchors: `@Storefront.Shell_Top` · id `ab974e` · 2026-12-29

As a guest, I want a persistent header with the main navigation, search and the cart button, so that I can reach every part of the shop from any page. 7 acceptance criteria: mxbench stories page, US-001.

## US-004 DEMO MODE banner (Must)

Anchors: `@Storefront.Shell_Banner` · id `d00e82` · 2026-12-29

As any visitor, I want to be told on every screen that this is a demo with simulated payment, kitchen and delivery, so that I never mistake it for a real shop. 4 acceptance criteria: mxbench stories page, US-004.

## US-002 Project Explorer sidebar (desktop) (Must)

Anchors: `@Storefront.Shell_Sidebar` · id `dd47eb` · 2026-12-29

As a guest on a desktop screen, I want an IDE-style file explorer on the left, so that I can jump to categories and my active order like files in a project. 7 acceptance criteria: mxbench stories page, US-002.

## US-010 Toast notifications (Must)

Anchors: `@Storefront.Toast_Show` · id `dd80db` · 2026-12-29

As any user, I want short confirmations and error notices that do not block my work, so that I know my action worked or why it did not. 5 acceptance criteria: mxbench stories page, US-010.

## US-011 Responsive layout switch (Must)

Anchors: `@Storefront.Shop_Layout` · id `dea001` · 2026-12-29

As any user, I want the app to work at phone, tablet and desktop widths, so that I can use it on any device. 5 acceptance criteria: mxbench stories page, US-011.
