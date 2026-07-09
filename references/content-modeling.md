# Content modeling (Phase 1)

Convert the editability matrix into an Eloquent data model and the **editability
contract**. Output feeds Phase 3 (migrations/models) and Phase 4 (Filament resources).

## The decision tree

```
For each matrix row:

Is it repeated with varying data?
  ├─ Yes -> COLLECTION: Eloquent model + Filament resource
  └─ No
     Is there exactly one editable instance?
       ├─ Yes -> SINGLETON: settings record or single-row model
       └─ No
          Does the client need to add/reorder content sections?
            ├─ Yes -> FLEXIBLE PAGE: Page model + Builder blocks column
            └─ No  -> STATIC: leave in Blade, do not model
```

## Common CMS entity catalog

Reach for these before inventing new shapes. Names/fields adjust per industry.

| Entity | Type | Typical fields |
|--------|------|----------------|
| `Page` | flexible | title, slug, blocks (json), seo_*, is_published |
| `Post` / `Article` | collection | title, slug, excerpt, body, cover, published_at, category |
| `Setting` | singleton | key/value or typed columns (see settings-singletons.md) |
| `MenuItem` | collection | label, url, sort, parent_id, locale |
| `Service` / `Offering` | collection | name, slug, summary, body, icon/image, price |
| `TeamMember` | collection | name, role, photo, bio, socials (json) |
| `Testimonial` | collection | author, role, quote, avatar, rating |
| `Faq` | collection | question, answer, sort, group |
| `Gallery` / `Media` | collection | title, image, alt, sort, album |
| `Location` / `Branch` | collection | name, address, map, phone, hours (json) |
| `Enquiry` / `Booking` | collection (form target) | name, email, phone, message, payload (json), status |

Industry-specific examples: restaurant -> `Dish`, `Hall`, `Reservation`; real estate ->
`Property`, `Agent`, `Enquiry`; clinic -> `Service`, `Doctor`, `Appointment`.

## Modeling rules

1. **Slugs on anything with a public URL.** Unique, route-model-bound (`{page:slug}`).
2. **`is_published` + `published_at`** on public content so drafts stay hidden.
3. **`sort` column** on anything the client orders (drag-reorder in Filament).
4. **JSON `array`-cast columns** for repeaters and Builder blocks — never many tiny tables
   for structures that always load together (itineraries, feature lists, block content).
5. **Relationships over duplication** — `Dish belongsTo Category`, `Hall hasMany Images`.
6. **Translatable fields** — decide per field, not per model. A price is not translated; a
   description is. See `references/i18n-localization.md`.
7. **Form submissions are data too** — booking/contact forms get a model + a Filament
   resource (read-mostly, with a status) so the client sees enquiries in the panel.

## The editability contract

Write this explicitly into `CONVERSION.md`. It is the spec Phase 4 implements and Phase 6
verifies. Example:

```markdown
## Editability contract

EDITABLE (admin panel):
- Site settings: logo, primary nav, phone, WhatsApp, hours, footer address, socials
- Dishes: full CRUD (name, image, price, description, category, is_published, sort)
- Halls: full CRUD (name, capacity, images gallery, description, sort)
- Home hero: title, subtitle, background image, CTA label + link (singleton)
- About page: freeform Builder blocks
- Reservations: read + status change only (created by public form)

NOT EDITABLE (code):
- Page layout, grid structure, animations, design tokens
- Booking form field set and validation
- Map embed, analytics
```

## Model-to-frontend map

For every model, note where it renders so Phase 5 has no guesswork:

| Model | Public route(s) | Blade view/partial |
|-------|-----------------|--------------------|
| Settings | all (layout) | `layouts/app`, `partials/header`, `partials/footer` |
| Dish | `/`, `/dishes`, `/dishes/{slug}` | `dishes/index`, `dishes/show`, `partials/dish-card` |
| Hall | `/halls`, `/halls/{slug}` | `halls/index`, `halls/show` |
| Page(about) | `/about` | `pages/show` (renders blocks) |
| Reservation | (form POST `/reserve`) | `partials/reservation-form` |

## Output

- Final entity list with fields, casts, relationships, translatable flags
- The editability contract (into `CONVERSION.md`)
- The model-to-frontend map

Proceed to Phase 2 setup only once this is written down.
