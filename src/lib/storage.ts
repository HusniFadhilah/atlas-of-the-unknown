import type { Concept } from './builder';

export interface Library { saved: string[]; concepts: Concept[]; notes: Record<string, string> }
export const emptyLibrary = (): Library => ({ saved: [], concepts: [], notes: {} });
const DB = 'atlas-of-the-unknown', STORE = 'kv', KEY = 'library';
let memory: Library | null = null;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function request<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(db => new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const r = fn(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(r.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  }));
}

export async function loadLibrary(): Promise<{ library: Library; persistent: boolean }> {
  try {
    const v = await request<Library | undefined>('readonly', s => s.get(KEY));
    return { library: { ...emptyLibrary(), ...v }, persistent: true };
  } catch {
    return { library: memory ?? emptyLibrary(), persistent: false };
  }
}

export async function saveLibrary(library: Library): Promise<boolean> {
  memory = library;
  try { await request('readwrite', s => s.put(library, KEY)); return true; } catch { return false; }
}

/** Accepts an exported collection file; returns null if it is not one. */
export function parseLibrary(text: string): Library | null {
  try {
    const v = JSON.parse(text);
    if (!v || !Array.isArray(v.saved) || !Array.isArray(v.concepts) || typeof v.notes !== 'object' || v.notes === null) return null;
    return {
      saved: v.saved.filter((s: unknown) => typeof s === 'string'),
      concepts: v.concepts.filter((c: Concept) => c && typeof c.id === 'string' && typeof c.title === 'string'),
      notes: Object.fromEntries(Object.entries(v.notes).filter(([, n]) => typeof n === 'string')) as Record<string, string>,
    };
  } catch { return null; }
}

export const mergeLibrary = (a: Library, b: Library): Library => ({
  saved: [...new Set([...a.saved, ...b.saved])],
  concepts: [...new Map([...a.concepts, ...b.concepts].map(c => [c.id, c])).values()],
  notes: { ...a.notes, ...b.notes },
});
