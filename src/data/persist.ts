import type { ProcessRecord } from '../types';

const RECORDS_KEY = 'pitzi-jur:records';
const RECORDS_META_KEY = 'pitzi-jur:records-meta';

interface RecordsMeta {
  updatedAt: string;
}

export function loadRecords(): { records: ProcessRecord[]; meta: RecordsMeta } | null {
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    const rawMeta = localStorage.getItem(RECORDS_META_KEY);
    if (!raw || !rawMeta) return null;
    const parsed = JSON.parse(raw) as Array<Omit<ProcessRecord, 'dataDist' | 'prazo'> & { dataDist: string; prazo: string | null }>;
    const records: ProcessRecord[] = parsed.map((r) => ({
      ...r,
      dataDist: new Date(r.dataDist),
      prazo: r.prazo ? new Date(r.prazo) : null,
    }));
    const meta = JSON.parse(rawMeta) as RecordsMeta;
    return { records, meta };
  } catch {
    return null;
  }
}

export function saveRecords(records: ProcessRecord[], updatedAt: string): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    localStorage.setItem(RECORDS_META_KEY, JSON.stringify({ updatedAt }));
  } catch {
    // localStorage indisponível (ex.: modo privado) — segue apenas em memória.
  }
}

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignorar
  }
}
