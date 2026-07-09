# Verification (Phase 6)

Do not declare the conversion done without this. Two passes: design fidelity and function.

## A. Design-fidelity pass

Compare the running site against the prototype side by side.

- [ ] **Desktop** (≥1280px): every converted page matches the prototype section by section
- [ ] **Mobile** (375-430px): layout matches; nothing collapses or overflows differently
- [ ] **Fonts**: network tab shows the prototype's font files loading; headings/body match
- [ ] **Colors/tokens**: brand color, surfaces, spacing, radii identical (spot-check with
      devtools computed styles)
- [ ] **Cards/grids**: repeated components render with the prototype's exact markup/classes
- [ ] **Images**: content images (admin-uploaded) render with correct aspect/crop; design
      images intact
- [ ] **Motion**: scroll/hover animations from the prototype are present
- [ ] **RTL** (if bilingual): Arabic mirrors correctly; font matches design weight

Capture before/after screenshots at both widths for the handover.

## B. Functional pass

- [ ] `php artisan migrate:fresh --seed` runs clean with no errors
- [ ] Seeded content reproduces the prototype (no lorem ipsum, real dishes/halls/copy)
- [ ] Log in to each panel with each seeded role
- [ ] Cross-panel access denied: non-admin -> `/admin` returns 403
- [ ] Create / edit / delete one record in **every** resource
- [ ] Reorder a sortable collection; order reflects on the public site
- [ ] Publish toggle works: unpublished record is 404 on public URL, hidden from lists
- [ ] Create a flexible Page, add each Builder block type, confirm each renders on the
      public URL via its partial
- [ ] Edit a Settings singleton (e.g. phone, hero title); change shows on the public site
- [ ] Upload an image in a resource; it renders on the public site (storage:link works)
- [ ] Submit the public form (booking/contact); record appears in the admin resource
- [ ] SEO: view source of a public page shows correct title/meta/og:image

## C. Editability-contract audit

Cross-check against the contract written in Phase 1:

- [ ] Every item marked EDITABLE is editable in the admin
- [ ] Nothing marked NOT-EDITABLE is exposed as a CMS field
- [ ] No orphan resources/fields that don't map to a matrix row

## D. Quality gates

- [ ] No console errors on public pages
- [ ] No N+1 explosions on list pages (eager-load relationships used in cards)
- [ ] `.env` not committed; `.env.example` present
- [ ] `CONVERSION.md` present: editability contract, content model, model-to-frontend map,
      how to run (`migrate:fresh --seed`, credentials, npm build)

## Deliverable sign-off

The conversion is done when:

1. The public site is visually indistinguishable from the prototype at desktop and mobile.
2. Every editability-contract item is manageable in the admin and nothing else is.
3. `migrate:fresh --seed` produces the demo-ready site from scratch.
4. `CONVERSION.md` lets a new developer run and understand it.
