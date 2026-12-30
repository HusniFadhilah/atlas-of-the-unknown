/* Real counts from the OpenAlex API (title_and_abstract.search, grouped by publication year), retrieved 2026-12-31.
   The 2025 jump across almost all series is likely an index change, so views can exclude it. */
export const TREND_YEARS = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
export const TREND_META = { source: 'OpenAlex', retrieved: '2026-12-31', field: 'title_and_abstract.search' };

export interface Trend { query: string; question: string; counts: number[] }
const T = (query: string, question: string, counts: string): Trend => ({ query, question, counts: counts.split(' ').map(Number) });

export const topicTrends: Trend[] = [
  T('dark matter', 'dark-matter', '3831 3902 3820 4085 3881 4005 3719 4117 4526 7415'),
  T('dark energy', 'dark-energy', '1339 1247 1301 1444 1356 1255 1200 1523 1780 3895'),
  T('quantum gravity', 'quantum-gravity', '666 814 752 790 804 818 786 947 1012 2445'),
  T('origin of life', 'origin-of-life', '301 320 343 358 359 348 363 383 392 568'),
  T('neural correlates of consciousness', 'consciousness', '29 33 29 34 44 48 36 32 61 61'),
  T('deep-sea biodiversity', 'deep-ocean-life', '12 12 14 17 16 22 18 9 17 52'),
  T('black hole information', 'bh-information', '36 39 43 35 43 49 46 57 38 314'),
  T('baryon asymmetry', 'baryon-asymmetry', '104 128 118 125 115 135 138 129 160 276'),
  T('turbulence modeling', 'turbulence', '2317 2366 2481 2670 2578 2831 2777 2855 3009 3644'),
  T('Riemann hypothesis', 'riemann', '181 162 192 188 261 229 204 238 261 893'),
  T('P versus NP', 'p-vs-np', '12 11 14 15 17 10 10 10 37 61'),
  T('mechanistic interpretability', 'interpretability', '13 4 12 13 13 15 16 53 116 470'),
  T('distribution shift', 'distribution-shift', '136 182 184 243 315 540 887 1328 1612 3231'),
  T('hallmarks of aging', 'aging', '35 47 40 76 98 118 142 134 196 200'),
  T('habitable zone', 'habitability', '204 216 247 264 253 205 201 176 223 302'),
];

export const crossTrends: { a: string; b: string; domains: [string, string]; counts: number[] }[] = [
  { a: 'oceanography', b: 'machine learning', domains: ['ocean', 'ai'], counts: [7, 12, 18, 18, 44, 56, 52, 85, 105, 188] },
  { a: 'archaeology', b: 'remote sensing', domains: ['past', 'earth'], counts: [162, 169, 173, 174, 212, 176, 155, 204, 223, 303] },
  { a: 'neuroscience', b: 'information theory', domains: ['mind', 'math'], counts: [16, 26, 22, 26, 18, 34, 33, 27, 43, 124] },
  { a: 'climate', b: 'graph neural network', domains: ['earth', 'ai'], counts: [0, 0, 0, 0, 2, 6, 24, 38, 71, 187] },
  { a: 'soil', b: 'uncertainty quantification', domains: ['earth', 'math'], counts: [17, 11, 18, 25, 29, 35, 34, 41, 53, 150] },
  { a: 'mathematics', b: 'automated theorem proving', domains: ['math', 'ai'], counts: [15, 14, 12, 16, 16, 14, 7, 18, 19, 48] },
];
