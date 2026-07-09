# Prototype audit (Phase 0)

The audit is the foundation. A wrong audit produces a wrong content model that is
expensive to unwind after resources and Blade views exist. Spend the time here.

## Step 1 — Run the inspector

```bash
node scripts/inspect-prototype.mjs ./prototype/index.html
# or a whole folder, captured as JSON:
node scripts/inspect-prototype.mjs ./prototype --json > prototype-audit.json
```

It reports per file:

- **Sections** — every `<section|header|footer|nav|main|article|aside>` with id/class
- **Repeated components** — class tokens that recur (cards, tiles, items) -> likely collections
- **Images** — `<img src>` and CSS `background-image` URLs
- **Nav links** — internal anchors and routes (informs the menu/settings model)
- **Design tokens** — CSS custom properties to carry into Tailwind v4
- **Modeling suggestions** — a first-pass classification to refine by hand

The inspector is a starting point, not the answer. Confirm every classification against
the actual design intent.

## Step 2 — Extract the design system

Record the tokens that define the look — these must survive conversion unchanged:

| Token group | Where to find it | Carries into |
|-------------|------------------|--------------|
| Colors | `--color-*`, `--brand`, hex in CSS | Tailwind v4 `@theme` |
| Typography | `font-family`, `--font-*`, `@font-face`, CDN links | layout `<head>` + theme |
| Spacing/radius | `--space-*`, `--radius-*` | theme tokens |
| Shadows/effects | `box-shadow`, gradients | component classes |
| Breakpoints | media queries | keep as-is |

If the prototype came from a fable design skill, read its `BRIEF.md` — the tokens, roll,
and industry pack are already documented there.

## Step 3 — Build the editability matrix

The core deliverable of Phase 0. One row per section (or logical content group):

| Section / element | Page | Classification | Model target | Fields | Notes |
|-------------------|------|----------------|--------------|--------|-------|
| Top nav + logo | all | singleton | Settings | logo, nav items, phone | global chrome |
| Hero headline + bg | home | singleton | HomePage / Settings | title, subtitle, image, CTA | one instance |
| Dishes grid | home, /dishes | collection | Dish | name, image, price, desc, tags | repeated cards |
| Halls grid | /halls | collection | Hall | name, capacity, images, desc | repeated cards |
| About story | /about | flexible-block | Page(about) | builder blocks | freeform copy |
| Booking form | /booking | static + endpoint | (form action) | — | posts to controller |
| Hours strip | all | singleton | Settings | days, open/close | global |
| Footer | all | singleton | Settings | address, socials, copyright | global |

### Classification rules

- **static** — layout scaffolding, decorative markup, anything the client will never
  edit. Stays in Blade. Do not model it.
- **singleton** — exactly one editable instance on the site (hero, contact block, hours,
  homepage intro). Model as a Settings record or a single-row model. Never a collection.
- **collection** — the same shape repeated with different data (dishes, halls, posts,
  team, testimonials, FAQs). Model as an Eloquent model + Filament resource.
- **flexible-block** — long-form or marketing pages where the client wants to add/reorder
  content sections themselves. Model as a Page with a Builder blocks column.

### The "will the client edit this?" test

For each row ask: *in six months, who changes this and how often?*

- Never / developer only -> static
- Occasionally, one place -> singleton
- Regularly, many rows -> collection
- Client wants layout control -> flexible-block

Over-modeling (everything editable) creates a fragile admin no one understands.
Under-modeling (everything static) means a redeploy for every copy tweak. The matrix is
where you get this balance right.

## Step 4 — Record constraints

- **Locales / RTL** — is the prototype bilingual (e.g. Arabic + English)? Which fields
  are translatable? Flag for `references/i18n-localization.md`.
- **Forms** — booking, contact, reservation: note the fields and where they should send
  (DB table, email, both).
- **Third-party** — maps, embeds, analytics, payment — keep in code unless the client
  edits keys.
- **Assets** — which images are content (go to media library) vs. design (stay in
  `resources`/`public`).

## Output

A completed editability matrix + design-token list + constraints note. This is the input
to Phase 1 content modeling. Save it into `CONVERSION.md` as you go — it becomes part of
the deliverable.
