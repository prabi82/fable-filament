# Pitfalls checklist

Concrete gotchas that break conversions. Scan before and during Phases 2-6.

## Filament v5 / v4 API (do not mix v3)

- `form(Schema $schema)` with `->components([...])` — **not** v3's `form(Form $form)->schema([...])`.
- Table actions: `->recordActions([...])` and `->toolbarActions([...])` — not v3's
  `->actions()` / `->bulkActions()`.
- Property typings: `protected static string|BackedEnum|null $navigationIcon`,
  `protected static string|\UnitEnum|null $navigationGroup`; custom page views are
  `protected string $view` (non-static).
- Icons come from the `Filament\Support\Icons\Heroicon` enum
  (e.g. `Heroicon::OutlinedDocumentText`).
- Only ONE panel may call `->default()`; every provider must be in `bootstrap/providers.php`.

## Filament v5 specifics

- v5 exists for **Livewire v4** support — no new Filament APIs vs v4, so v4 docs/snippets
  apply directly.
- Requires **Tailwind CSS v4.1+**. A conversion on Tailwind v3 must upgrade Tailwind first
  or the public build and panel styles will diverge.
- If you have custom Livewire components (custom pages, public Livewire widgets), follow
  the Livewire v4 upgrade notes: `wire:model` no longer responds to child event bubbling
  (add `.deep` if relied on); component tags must be self-closed; config key `layout` ->
  `component_layout`.
- v5 async requests run in parallel by default — generally a win; just don't assume
  sequential request ordering in custom JS.

## Auth / access

- Missing `canAccessPanel` on `User` = every authenticated user reaches every panel in
  production. Always implement `FilamentUser`.
- Seed at least one admin idempotently or you cannot log in after `migrate:fresh`.

## Media

- Forgetting `php artisan storage:link` -> every uploaded image 404s. Do it in Phase 2.
- `FileUpload` without `->disk('public')` may write to the wrong disk; be explicit.
- In Docker, the storage volume must be writable by `www-data`.
- Multiple-image fields need an `array` cast on the column or values won't persist.

## Data / fidelity

- **Lorem ipsum in seeders** — the prototype's real content must be seeded so the site
  looks like the mockup on first run. This is a fidelity failure if skipped.
- JSON columns (blocks, repeaters, gallery) MUST have an `array` cast or reads return raw
  strings and Blade loops break.
- Route order: a catch-all `/{page:slug}` must be registered **after** specific routes or
  it swallows `/dishes` etc.
- Unpublished content leaking: always scope public queries with `is_published` and
  `abort_unless($model->is_published, 404)` on show pages.

## Frontend fidelity

- Restyling the public site with default Filament/Blade components instead of the
  prototype markup — the #1 conversion failure. Port the prototype's HTML/CSS; only swap
  the content.
- Dropping the prototype's fonts/animations. Load the same font files; port the JS.
- RTL: physical CSS properties (`margin-left`) don't mirror — use logical properties or
  add `[dir="rtl"]` overrides.
- Tailwind v4 `@theme` tokens missing -> colors/spacing drift from the prototype.

## Operational

- A PHP parse error in a provider/middleware surfaces as a generic 500 (or nginx 502/504
  behind FPM), not a helpful trace. Check `storage/logs/laravel.log` and `php artisan about`
  first when the whole site dies.
- Filament login inputs have ids like `data.email` and no `name` attribute — for Playwright
  E2E, select `input[type="email"]` / `input[type="password"]` / `button[type="submit"]`,
  and after submit wait for a URL on the panel path that is **not** `/login` (a bare
  `**/admin**` glob matches the login page and passes falsely).
- Don't commit `.env`. Ship `.env.example` with placeholders.
