# fable-filament

Agent skill bundle for a **senior Filament conversion developer** — turns a static
prototype design into a dynamic, CMS-backed portal on **Laravel + Filament v5** while
preserving the design pixel-for-pixel.

Fifth member of the fable family — the "make it real" step after the design skills:

| Skill | Surface |
|-------|---------|
| [fable-redesign](https://github.com/prabi82/fable-redesign) | Marketing websites |
| [fable-dashboard](https://github.com/prabi82/fable-dashboard) | Admin logins + dashboards |
| [fable-mobile](https://github.com/prabi82/fable-mobile) | Mobile app UX/UI |
| [fable-securityaudit](https://github.com/prabi82/fable-securityaudit) | Production security audits |
| **fable-filament** | Prototype -> dynamic Laravel + Filament CMS |

## What it does

- **Conversion-first:** audits an existing prototype (including fable design-skill output),
  builds an editability matrix, and turns it into a real portal
- **Design-faithful:** ports the prototype's markup, tokens, and assets — the public site
  looks identical, not "rebuilt in default Filament styling"
- **Right editability:** a deliberate editability contract — collections, singletons, and
  flexible Builder blocks — so admins edit what matters and nothing more
- **Filament v5:** Schema-API resources, flexible content blocks, settings singletons,
  media + SEO, bilingual/RTL support
- **Demo-ready:** seeders reproduce the prototype's real content so `migrate:fresh --seed`
  yields the mockup from scratch

## Tech baseline

Filament **v5** (API-identical to v4; v5 adds Livewire v4 support). Requires PHP 8.2+,
Laravel 11.28+/12, Livewire v4, Tailwind CSS v4.1+.

## The 6-phase method

| Phase | What happens |
|-------|--------------|
| 0 Audit | Inventory the prototype; build the editability matrix; extract design tokens |
| 1 Model | Map sections to collections / singletons / flexible blocks; write the editability contract |
| 2 Scaffold | Laravel + Filament v5 install, panels, role gating, storage link |
| 3 Data | Migrations, models (array casts, relationships, translatable), seeders from real content |
| 4 Admin | Filament resources, Builder blocks, settings, media, SEO |
| 5 Frontend | Rebuild the public site from the DB, preserving markup and tokens |
| 6 Verify | Design-fidelity + functional QA; write CONVERSION.md |

## Repository structure

```
fable-filament/
├── SKILL.md                          # Lean phase router — start here
├── scripts/
│   └── inspect-prototype.mjs         # HTML section/asset/token inventory (Phase 0)
└── references/
    ├── prototype-audit.md            # Inventory + editability matrix
    ├── content-modeling.md           # Sections -> models; editability contract
    ├── filament-v5-setup.md          # Install, panels, roles, Tailwind v4
    ├── resources-cookbook.md         # Schema-API resources + field recipes
    ├── block-builder.md              # Flexible content blocks + Blade rendering
    ├── settings-singletons.md        # Global chrome, settings, menus
    ├── media-seo.md                  # Uploads, conversions, SEO, sitemap
    ├── frontend-integration.md       # Port HTML to Blade, keep the design
    ├── i18n-localization.md          # Bilingual/RTL content
    ├── pitfalls.md                   # v5/Livewire4/Tailwind4 + conversion gotchas
    ├── verification.md               # Phase 6 fidelity + functional QA
    └── prompts.md                    # Cursor / Paperclip invocation templates
```

## Install

### Cursor

```bash
git clone https://github.com/prabi82/fable-filament.git
# Copy SKILL.md + references/ + scripts/ into ~/.cursor/skills/ or a project .cursor/skills/
```

### Paperclip AI

1. Add this repo to your company skill library
2. Attach `fable-filament` to a **Senior Filament Conversion Developer** agent
3. Route approved prototypes to that agent — see `references/prompts.md` for the hire package

## Quick start

```
Use the fable-filament skill to convert {prototype path} into a Laravel + Filament v5
CMS portal. Run Phase 0-6. Preserve the design; make {editable items} manageable.
Deliver a runnable app + CONVERSION.md.
```

### Inspect a prototype (Phase 0)

```bash
node scripts/inspect-prototype.mjs ./prototype/index.html
node scripts/inspect-prototype.mjs ./prototype --json > prototype-audit.json
```

## Deliverables

| File / artifact | Description |
|-----------------|-------------|
| Runnable Laravel + Filament v5 app | Public site (matches prototype) + admin panel |
| Seeders | Reproduce the prototype's real content |
| `CONVERSION.md` | Editability contract, content model, run instructions |

## Deliberately not included

- No greenfield design generation (use the fable design skills)
- No security audit (use fable-securityaudit)
- No Filament v3 patterns

## License

Use freely within your agent workflows.
