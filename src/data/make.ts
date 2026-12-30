import type { Barrier, Domain, EvClass, Evidence, Method, Question, Status, UnknownKind, L } from './schema';

export const t = (en: string, id: string): L => ({ en, id });
const r = (s: string) => (s ? s.split(' ') : []);
export const K = (cls: EvClass, refs: string, en: string, id: string) => ({ cls, refs: r(refs), text: t(en, id) });
export const H = (cls: EvClass, refs: string, name: string, nameId: string, en: string, id: string) =>
  ({ cls, refs: r(refs), name: t(name, nameId), text: t(en, id) });
export const E = (relation: Evidence['relation'], hyp: number | null, kind: Evidence['kind'], cls: EvClass, refs: string, en: string, id: string): Evidence =>
  ({ relation, hyp, kind, cls, refs: r(refs), text: t(en, id) });
export const U = (kind: UnknownKind, en: string, id: string) => ({ kind, text: t(en, id) });
export const B = (type: Barrier, en: string, id: string) => ({ type, text: t(en, id) });

export const REVIEW = '2026-12-31';

type Full = Omit<Question, 'tier' | 'reviewed' | 'unknownKinds' | 'barrierTypes' | 'history' | 'alsoDomains' | 'keywords' | 'methods' | 'datasets' | 'statusRefs'> & {
  alsoDomains?: Domain[]; keywords: string; methods: string; datasets?: string; statusRefs?: string; statuses: Status[]; history?: Question['history'];
};

export const flag = (q: Full): Question => ({
  ...q,
  tier: 'flagship',
  reviewed: REVIEW,
  alsoDomains: q.alsoDomains ?? [],
  keywords: q.keywords.split(', '),
  methods: r(q.methods) as Method[],
  datasets: r(q.datasets ?? ''),
  statusRefs: r(q.statusRefs ?? ''),
  history: q.history ?? [{ date: REVIEW, statuses: q.statuses, note: t('First review recorded in this atlas.', 'Tinjauan pertama yang dicatat di atlas ini.') }],
  unknownKinds: [...new Set(q.unknown.map(u => u.kind))],
  barrierTypes: [...new Set(q.barriers.map(b => b.type))],
});
