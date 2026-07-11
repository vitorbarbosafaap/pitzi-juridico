import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { generateSampleData } from '../data/sampleData';
import { importSpreadsheet } from '../data/importSpreadsheet';
import { loadJson, loadRecords, saveJson, saveRecords } from '../data/persist';
import type { CaseTask, ContratoRecord, ProcessRecord, Status, SubsidioRecord } from '../types';

export const TODAY = new Date(2026, 6, 8);

const TASKS_KEY = 'pitzi-jur:tasks';
const SUBSIDIOS_KEY = 'pitzi-jur:subsidios';
const CONTRATOS_KEY = 'pitzi-jur:contratos';

type TasksByCase = Record<string, CaseTask[]>;

export interface ImportOutcome {
  kind: 'success' | 'warning' | 'error';
  text: string;
}

interface DataStoreValue {
  all: ProcessRecord[];
  updatedAt: string;
  importFile: (file: File) => Promise<ImportOutcome>;
  restoreSampleData: () => void;
  updateStatus: (id: number, status: Status) => void;
  tasksFor: (numero: string) => CaseTask[];
  setTasksFor: (numero: string, tasks: CaseTask[]) => void;
  subsidios: SubsidioRecord[];
  addSubsidio: (rec: SubsidioRecord) => void;
  contratos: ContratoRecord[];
  addContrato: (rec: ContratoRecord) => void;
}

const DataStoreContext = createContext<DataStoreValue | null>(null);

function initRecords(): { records: ProcessRecord[]; updatedAt: string } {
  const persisted = loadRecords();
  if (persisted) return { records: persisted.records, updatedAt: persisted.meta.updatedAt };
  const records = generateSampleData(TODAY);
  const updatedAt = TODAY.toLocaleDateString('pt-BR');
  saveRecords(records, updatedAt);
  return { records, updatedAt };
}

export function DataStoreProvider({ children }: { children: ReactNode }) {
  const [{ records: all, updatedAt: initialUpdatedAt }] = useState(initRecords);
  const [records, setRecords] = useState(all);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [tasks, setTasks] = useState<TasksByCase>(() => loadJson(TASKS_KEY, {}));
  const [subsidios, setSubsidios] = useState<SubsidioRecord[]>(() => loadJson(SUBSIDIOS_KEY, []));
  const [contratos, setContratos] = useState<ContratoRecord[]>(() => loadJson(CONTRATOS_KEY, []));

  const persist = useCallback((next: ProcessRecord[], when: string) => {
    setRecords(next);
    setUpdatedAt(when);
    saveRecords(next, when);
  }, []);

  const importFile = useCallback(
    async (file: File): Promise<ImportOutcome> => {
      try {
        const result = await importSpreadsheet(file, TODAY);
        if (result.errors.length && result.records.length === 0) {
          return { kind: 'error', text: result.errors[0] };
        }
        persist(result.records, new Date().toLocaleDateString('pt-BR'));
        const parts = [`${result.records.length} processos importados de "${file.name}".`];
        if (result.errors.length) parts.push(`${result.errors.length} linha(s) ignorada(s) por dados inválidos.`);
        if (result.warnings.length) parts.push(result.warnings[0]);
        return { kind: result.errors.length || result.warnings.length ? 'warning' : 'success', text: parts.join(' ') };
      } catch {
        return { kind: 'error', text: 'Não foi possível ler o arquivo. Verifique se é uma planilha .xlsx, .xls ou .csv válida.' };
      }
    },
    [persist],
  );

  const restoreSampleData = useCallback(() => {
    persist(generateSampleData(TODAY), TODAY.toLocaleDateString('pt-BR'));
  }, [persist]);

  const updateStatus = useCallback(
    (id: number, status: Status) => {
      setRecords((prev) => {
        const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
        saveRecords(next, updatedAt);
        return next;
      });
    },
    [updatedAt],
  );

  const tasksFor = useCallback((numero: string) => tasks[numero] || [], [tasks]);

  const setTasksFor = useCallback((numero: string, list: CaseTask[]) => {
    setTasks((prev) => {
      const next = { ...prev, [numero]: list };
      saveJson(TASKS_KEY, next);
      return next;
    });
  }, []);

  const addSubsidio = useCallback((rec: SubsidioRecord) => {
    setSubsidios((prev) => {
      const next = [rec, ...prev];
      saveJson(SUBSIDIOS_KEY, next);
      return next;
    });
  }, []);

  const addContrato = useCallback((rec: ContratoRecord) => {
    setContratos((prev) => {
      const next = [rec, ...prev];
      saveJson(CONTRATOS_KEY, next);
      return next;
    });
  }, []);

  const value = useMemo<DataStoreValue>(
    () => ({
      all: records,
      updatedAt,
      importFile,
      restoreSampleData,
      updateStatus,
      tasksFor,
      setTasksFor,
      subsidios,
      addSubsidio,
      contratos,
      addContrato,
    }),
    [records, updatedAt, importFile, restoreSampleData, updateStatus, tasksFor, setTasksFor, subsidios, addSubsidio, contratos, addContrato],
  );

  return <DataStoreContext.Provider value={value}>{children}</DataStoreContext.Provider>;
}

export function useDataStore(): DataStoreValue {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error('useDataStore precisa estar dentro de <DataStoreProvider>');
  return ctx;
}
