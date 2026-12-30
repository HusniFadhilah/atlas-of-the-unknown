# Scientific methodology

The same material appears in the app under **Scientific methodology**.

## Who wrote the content

An AI model (Claude, made by Anthropic) drafted and curated it on 2026-12-31. No domain expert has reviewed it.

## Two depths of entry

- **Full (15):** formulation, plain explanation, findings, gaps, hypotheses, supporting and conflicting evidence, barriers, ways forward, references, review date.
- **Candidate (85):** formulation and first-pass tags only. Shown as unreviewed. Some had their status checked.

## Status labels

A question may carry several labels, each set with a rationale, scope, date and references where reviewed. History is appended, not overwritten. Announced but not yet accepted proofs are labelled **Resolution claimed**, not solved. The atlas gives no percentage of knowledge and no confidence score.

## Evidence classes

A to E, defined in `src/i18n/index.tsx` (`CLASS_INFO`) and shown with their rationale in the app.

## Relationships

Directed edges written by the curator, each with type, explanation, references and an evidence state (documented, plausible, speculative). Degree, betweenness, Louvain communities, components and shortest paths are computed on the undirected simple graph. Centrality is not importance.

## Discovery domino

A traversal that visits each question once, so cycles end. A chain takes the label of its weakest link. It never states that a downstream question would be solved.

## Research gap finder

Fixed rules: shared keywords without a recorded cross-domain link, missing datasets, theory-only method lists. Results are leads for a person to check. There is no novelty score.

## Simulators

Toy models with stated assumptions and limits. They illustrate mechanisms and are not evidence.

## Time

Dated facts (for example, survey coverage or planet counts) are true as of the date printed with them and will age.
