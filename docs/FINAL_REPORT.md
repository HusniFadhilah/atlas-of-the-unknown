# Implementation report (2026-12-31)

## Completed

- All 20 specified routes, plus individual question pages; English and Bahasa Indonesia.
- Knowledge galaxy (3D, 2D, list, network analysis), shortest paths, components, degree, betweenness, communities.
- Question pages with status, evidence classes, evidence map, barriers, relationships, datasets, references and history.
- Unknown map, domino, crossroads, gap finder, dataset discovery, concept builder with templates, local collections.
- Geographic, ocean, cosmic and mathematical pages; 8 toy simulators; 6 historical timelines.
- Exports: Markdown, JSON, BibTeX, CSV, SVG network snapshot, PNG share cards (1080×1920, 1080×1080, 1920×1080).

## Source coverage

- 100 questions: 15 full entries, 85 candidates (5 of which had their status checked).
- 111 curator-written relationships, 49 of them with references.
- 113 literature records: 100 checked against Crossref metadata, 8 read as web pages, 5 preprints not machine-checked.
- 20 datasets, linked and not copied.

## Full entries

Dark matter; accelerating expansion; habitable worlds; quantum gravity; black-hole information; matter–antimatter asymmetry; turbulence; deep-ocean life; origin of life; biological aging; consciousness; Riemann hypothesis (**resolution claimed**); P versus NP; neural-network interpretability; distribution shift.

"Reviewed" here means AI-assisted checking. No domain expert has reviewed any entry.

## Test results

- Vitest: 40 of 40 passed (data integrity, graph and domino, research analysis, storage and export, interface).
- Playwright: 6 of 6 passed (3 journeys on desktop and phone viewports, Chromium).
- pytest: 3 of 3 passed (exoplanet data script).
- TypeScript check and production build passed, including from a clean install of the source archive.
- Not tested: Safari, Firefox, physical devices, screen readers.

## Data service limitations

- No live OpenAlex search; live search is Crossref only and is off in sandboxed previews.
- Trends are stored keyword counts retrieved once. The 2025 rise partly reflects index changes.
- No abstract-availability field and no citation network. Retraction and correction notices are those recorded at curation time and do not refresh.
- Exoplanet plot uses a snapshot ending October 2023.
- No seafloor coverage grid. InterRidge records are not redistributed (non-commercial licence).

## Scientific limitations

- Content may contain errors. Matching a reference to a sentence needs a human reader.
- Candidate entries have no findings or evidence.
- Status of announced mathematical results can change with peer review.
- Simulators are illustrations, not research models.
- Geographic markers are a short hand-entered list, not coverage data.

## Differences from the specification

- Vite instead of Next.js; custom SVG components instead of Sigma, D3, MapLibre and ECharts.
- No Supabase. No built-in AI assistant; the question page offers a prompt to copy.
- No research-area subclusters inside domains, and no level-of-detail rendering (not needed at 100 nodes).
- Gap finder has no citation analysis and no text clustering; topic clusters come from the relationship graph.
- No Python research pipeline beyond the data script.

## Remaining priorities

1. Expert review of the 15 full entries, starting with the mathematics claims.
2. Promote more candidates to full entries.
3. Real seafloor-coverage and research-station datasets.
4. Screen-reader audit and testing on real devices and other browsers.
5. Proofreading of the Indonesian text.
6. Split the large JavaScript bundles.

## Second check before deployment

The mathematics status claims were re-checked against the Clay Mathematics Institute pages, the Lean community statement and the OpenAI announcement. The Riemann entry was corrected to include the Lean certification and the use of Claude. This was not an expert review, and the other full entries were not re-read.
