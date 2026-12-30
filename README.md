# Atlas of the Unknown

*Mapping the boundaries of human knowledge.*

A bilingual (English, Bahasa Indonesia) web app for exploring open scientific questions: what is established, what is not, how questions connect, and what could be tried next.

**Content status.** The text was drafted and curated with AI assistance and has not been reviewed by domain experts. 15 questions have full entries; 85 are candidates, labelled as unreviewed. See `docs/METHODOLOGY.md` and `docs/CONTENT_REVIEW.md`.

## Run it

Requires Node 22 or newer.

```bash
npm ci
npm run dev        # development server
npm run build      # type check and production build into dist/
npm run preview    # serve the production build
```

No server, database, account or API key is needed.

## Test it

```bash
npm test                                  # unit, data-integrity and interface tests
npx playwright install chromium           # once
npm run build && npm run e2e              # browser journeys, desktop and phone
python3 -m pytest scripts                 # data script
```

Set `CHROME=/path/to/chrome` to use an existing browser for the browser tests.

## What is in it

| Area | Pages |
|---|---|
| Explore | Home, Knowledge galaxy (3D, 2D, list, network analysis), Domains, Question explorer, question pages, Unknown map, From unknown to known |
| Frontiers | Geographic, Ocean, Cosmic, Mathematical, Discovery simulator (8 toy models) |
| Research tools | Discovery domino, Knowledge crossroads, Research gap finder, Dataset discovery, Opportunity builder |
| Library | My research collections, Scientific methodology, Sources, About |

Saved questions, notes and concepts stay in the visitor's browser (IndexedDB).

## Layout

```
src/data        questions, publications, relationships, datasets, trends, geodata
src/lib         graph analysis, domino, gap rules, concept builder, export, storage, simulators
src/components  maps, galaxy, charts, evidence graph, share card
src/pages       one module per route group
tests, e2e      Vitest and Playwright
scripts         data preparation, manifest, browser inspection
docs            methodology, sources, review guide, deployment
```

## Choices that differ from the original specification

- **Vite, not Next.js.** Everything is static, so one build runs on any static host.
- **No Sigma, MapLibre, ECharts or D3 charting.** Small SVG components cover the 2D graph, maps and charts with fewer dependencies.
- **No Supabase and no built-in AI assistant.** Both are optional in the specification. The question page offers a prompt to copy into an assistant of your choice.
- **Hash routing** (`#/q/dark-matter`), so no server rewrite rules are needed.

## Known limits

- No expert review. Candidate entries carry no findings.
- Seafloor mapping coverage is not included as a grid; the app says "data unavailable" and cites the Seabed 2030 headline figure.
- Live literature search uses Crossref only, and is off inside sandboxed previews that block network calls. There is no live OpenAlex search.
- Publication trends are keyword counts, not a bibliometric study; no citation-network analysis of the wider literature.
- Geographic markers are a short hand-entered list.
- Indonesian text has not been proofread by a second person.
- Accessibility was designed for and partly tested; it has not been audited with a screen reader.

The implementation report is in `docs/FINAL_REPORT.md`.
