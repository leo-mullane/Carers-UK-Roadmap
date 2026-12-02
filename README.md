# Carers UK: website improvement prototypes

Five clickable prototypes and 17 quick wins for carersuk.org, built around two aims: helping people
recognise sooner that they're a carer, and supporting campaigns. The Carers UK design layer (colours,
Source Sans, pill buttons, imagery treatment) lives entirely in `src/css/theme.css`; remove that file
to get the greyscale prototypes back.

Photography is Carers UK's own, loaded directly from carersuk.org by `src/js/photos.js` (the mapping
of images to sections lives there). Where the images can't load, illustrated placeholders in the brand
palette show instead. Photos of named carers are only used beside their own stories.
Photography © Carers UK; the repository and site are public, so treat them accordingly.

## View
Live: https://hrhlescargotleo.github.io/Carers-UK-Roadmap/

Or open `docs/index.html` in a browser. No server or install needed.

GitHub Pages publishes from the `docs/` folder on `main`
(Settings → Pages → Deploy from a branch → `main` / `/docs`).

## Prototypes
1. Am I a carer? — `pages/am-i-a-carer.html` (accepts `?who=`, `?why=`, `?life=`, `?for=them`)
2. Start where you are — `pages/home.html`, `pages/situation.html?s=<id>`, `pages/search.html`,
   `pages/search-config.html`
3. Help someone recognise they're a carer — `pages/spot-a-carer.html`
4. Campaign action centre — `pages/campaigns.html`, `pages/campaign.html` (Health Bill)
5. Campaign moments — `pages/carers-rights-day.html`

### Search
`src/js/search.js` follows ClerksWell's search prototype standard: one index, tiered ranking,
field weights, synonyms that say when they were used, spelling correction, facets with live counts,
category tabs, URL state, typeahead (topics first), a best bet, PDF page matching, an advanced
builder and a configuration page. Settings live in `CONFIG` in `src/js/data.js`.
Later phase, not built: analytics, saved searches, Office documents, forum search.

### Quick wins
`pages/qw-01.html` to `qw-17.html`, each a single change with a Today / Proposed comparison where it
helps. They are written in `tools/quick_wins.py`, which generates the pages, the overview
(`quick-wins.html`) and the navigator list; edit that file and run it rather than editing the
generated pages. Behaviour is in `src/js/quickwins.js`.

## Data
Page titles, campaign names, report findings and carers' first names are from carersuk.org.
Counts, constituencies, organisations, activities and anything in [square brackets] are sample
content. MP names are placeholders. Rights shown by the check need confirming by the advice team.

## Build
```
python3 tools/quick_wins.py && node build-includes.js && node validate.js
```
Edit files in `src/`; `docs/` is generated (commit it, as GitHub Pages serves it).
Requirements: `requirements/requirements.md`.
