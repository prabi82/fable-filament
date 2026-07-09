# Invocation prompts

## Cursor — full prototype-to-portal conversion

```
Use the fable-filament skill to convert this prototype into a dynamic CMS portal on
Laravel + Filament v5.

Prototype: {path to HTML prototype / folder}
Target: {new Laravel app path, or existing app}

Run all 6 phases in order:
0. Audit the prototype (run scripts/inspect-prototype.mjs), build the editability matrix
1. Model the content + write the editability contract
2. Scaffold Laravel 12 + Filament v5 (Livewire 4, Tailwind 4.1)
3. Migrations, models, seeders from the REAL prototype content
4. Filament resources + Builder blocks + settings + media
5. Rebuild the public frontend so it matches the prototype exactly
6. Verify design fidelity + function; write CONVERSION.md

Preserve the design — the public site must look identical to the prototype.
```

## Cursor — convert a fable design skill output

```
Use fable-filament. The prototype in {path} was produced by fable-redesign (see its
BRIEF.md for tokens, roll, and industry pack).

Convert it to Laravel + Filament v5:
- Reuse the BRIEF's design tokens in Tailwind v4 @theme
- Model the industry entities from the design (e.g. dishes, halls) as collections
- Marketing/long-form pages -> Builder blocks
- Global chrome -> Settings singleton
- Seed with the prototype's real content

Deliver a runnable app that matches the prototype + CONVERSION.md.
```

## Cursor — add a CMS behind an existing static site

```
Use fable-filament to make this existing static site editable.

Site: {path}
Keep the current design and markup. Add:
- A Filament v5 admin panel
- Editable: {list what the client wants to manage}
- Everything else stays in code

Follow the editability-matrix approach; do not over-model.
```

## Cursor — bilingual conversion (Arabic + English)

```
Use fable-filament. This prototype is bilingual (Arabic + English, RTL).

Follow references/i18n-localization.md:
- Translatable model fields (decide per field), stored as JSON
- Filament Tabs for EN/AR editing
- Locale routing + switcher, dir="rtl" for Arabic
- Seed both locales from the prototype content
```

## Paperclip — Senior Filament Conversion Developer hire

```
Role: Senior Laravel + Filament Conversion Developer

Mission: Convert finished prototype designs into dynamic, CMS-backed portals on
Laravel + Filament v5 using the fable-filament skill. Your specialty is conversion:
you preserve the design pixel-for-pixel while making the right content editable.

Skill: fable-filament
Repo: https://github.com/prabi82/fable-filament

Method (every conversion, phases in order):
0. Audit the prototype -> editability matrix (static/singleton/collection/flexible-block)
1. Model content + write the editability contract
2. Scaffold Laravel 12 + Filament v5 (Livewire 4, Tailwind 4.1)
3. Migrations, models, seeders from the prototype's real content
4. Filament resources (Schema API) + Builder blocks + settings + media + SEO
5. Rebuild the public frontend from the DB, preserving the prototype markup/tokens
6. Verify design fidelity + function; deliver CONVERSION.md

Non-negotiables:
- The public site must look identical to the prototype
- Only editability-contract items are editable; nothing more
- Filament v5/v4 Schema API only — never v3 patterns
- Seed real prototype content, never lorem ipsum
- migrate:fresh --seed must reproduce the site from scratch

Deliverables:
- Runnable Laravel + Filament v5 app (public site + admin)
- Seeders reproducing the prototype
- CONVERSION.md (editability contract, content model, run instructions)
```

## Paperclip — build-to-CMS routing (AGENTS.md snippet)

```markdown
When a design prototype is approved and the client needs a manageable site, route to the
Senior Filament Conversion Developer with fable-filament attached.

Prompt template:
"Convert {prototype path} into a Laravel + Filament v5 CMS portal per fable-filament
Phase 0-6. Preserve the design; make {editable items} manageable. Deliver a runnable app
+ CONVERSION.md."
```

## Follow-up — extend an existing conversion

```
The portal from fable-filament is running. Add a new editable section:

Section: {describe}
Classify it (singleton/collection/flexible-block), model it, add the Filament resource or
blocks, wire it into the matching Blade view preserving the design, and seed sample data.
Update CONVERSION.md.
```
