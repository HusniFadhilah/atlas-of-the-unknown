import { z } from 'zod';

export const L = z.object({ en: z.string().min(1), id: z.string().min(1) });
export type L = z.infer<typeof L>;

export const DOMAINS = ['cosmos', 'physics', 'earth', 'ocean', 'life', 'mind', 'math', 'ai', 'past', 'complex'] as const;
export const STATUSES = ['open', 'partially_resolved', 'competing_explanations', 'evidence_limited', 'observationally_inaccessible',
  'technologically_constrained', 'theoretically_unresolved', 'under_investigation', 'historically_resolved', 'ill_posed',
  'claimed_resolution', 'unreviewed'] as const;
export const UNKNOWN_KINDS = ['observational', 'experimental', 'theoretical', 'computational', 'measurement', 'data', 'conceptual'] as const;
export const BARRIERS = ['observability', 'energy', 'timescale', 'complexity', 'data_scarcity', 'theory_gap', 'technology',
  'access_ethics', 'precision', 'definition'] as const;
export const METHODS = ['observation', 'experiment', 'simulation', 'theory', 'statistics', 'ml', 'proof', 'field_survey',
  'genomics', 'imaging', 'spectroscopy', 'interferometry', 'sampling', 'network', 'remote_sensing', 'chemistry'] as const;
export const EDGE_TYPES = ['requires', 'shares_method', 'depends_on_observation', 'requires_technology', 'evidence_for',
  'same_framework', 'competing', 'interdisciplinary'] as const;
/** A: replicated/established. B: strong but with open interpretation. C: limited or single-line. D: theoretical/model-based. E: speculative. */
export const CLASSES = ['A', 'B', 'C', 'D', 'E'] as const;

export type Domain = (typeof DOMAINS)[number];
export type Status = (typeof STATUSES)[number];
export type UnknownKind = (typeof UNKNOWN_KINDS)[number];
export type Barrier = (typeof BARRIERS)[number];
export type Method = (typeof METHODS)[number];
export type EdgeType = (typeof EDGE_TYPES)[number];
export type EvClass = (typeof CLASSES)[number];

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const Publication = z.object({
  id: z.string(), authors: z.string(), year: z.number().int(), title: z.string(), venue: z.string(),
  doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).optional(),
  url: z.string().url().optional(),
  type: z.enum(['article', 'review', 'preprint', 'web']),
  citedBy: z.number().int().optional(),
  notices: z.array(z.object({ type: z.string(), date: date, doi: z.string().optional() })).default([]),
  /** How existence and title were checked. */
  provider: z.enum(['crossref', 'web_page', 'not_machine_checked']),
  retrieved: date,
}).refine(p => p.doi || p.url, 'publication needs a DOI or a URL');
export type Publication = z.infer<typeof Publication>;

export const Claim = z.object({ text: L, cls: z.enum(CLASSES), refs: z.array(z.string()) });
export const Evidence = Claim.extend({
  relation: z.enum(['supports', 'challenges', 'replicates', 'extends', 'context']),
  hyp: z.number().int().nullable(),
  kind: z.enum(['observation', 'experiment', 'model', 'review', 'proof', 'claim']),
});
export type Evidence = z.infer<typeof Evidence>;

export const Question = z.object({
  id: z.string(), n: z.number().int().min(1), slug: z.string().regex(/^[a-z0-9-]+$/),
  domain: z.enum(DOMAINS), alsoDomains: z.array(z.enum(DOMAINS)).default([]),
  tier: z.enum(['flagship', 'candidate']),
  title: L, formulation: L,
  statuses: z.array(z.enum(STATUSES)).min(1),
  statusNote: L, statusScope: L, statusRefs: z.array(z.string()).default([]),
  reviewed: date.nullable(),
  history: z.array(z.object({ date: date, statuses: z.array(z.enum(STATUSES)), note: L })).default([]),
  plain: L.optional(), matters: L.optional(),
  known: z.array(Claim).default([]),
  unknown: z.array(z.object({ text: L, kind: z.enum(UNKNOWN_KINDS) })).default([]),
  hypotheses: z.array(z.object({ name: L, text: L, cls: z.enum(CLASSES), refs: z.array(z.string()) })).default([]),
  evidence: z.array(Evidence).default([]),
  barriers: z.array(z.object({ type: z.enum(BARRIERS), text: L })).default([]),
  resolve: z.array(L).default([]),
  opportunities: z.array(L).default([]),
  limitations: L.optional(),
  unknownKinds: z.array(z.enum(UNKNOWN_KINDS)),
  barrierTypes: z.array(z.enum(BARRIERS)),
  methods: z.array(z.enum(METHODS)),
  keywords: z.array(z.string()),
  datasets: z.array(z.string()).default([]),
  viz: z.string().optional(),
});
export type Question = z.infer<typeof Question>;

export const Edge = z.object({
  source: z.string(), target: z.string(), type: z.enum(EDGE_TYPES),
  explanation: L, refs: z.array(z.string()).default([]),
  status: z.enum(['documented', 'plausible', 'speculative']),
});
export type Edge = z.infer<typeof Edge>;

export const Dataset = z.object({
  id: z.string(), name: z.string(), url: z.string().url(), description: L, source: z.string(), license: L,
  coverage: L, temporal: L, format: z.string(), access: L, limitations: L, applications: L,
  checked: z.object({ date: date, how: z.enum(['landing_page', 'repository', 'api']) }),
});
export type Dataset = z.infer<typeof Dataset>;
