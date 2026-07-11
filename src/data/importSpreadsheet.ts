import * as XLSX from 'xlsx';
import type {
  Escritorio,
  Pagamento,
  ProcessRecord,
  ProconStatus,
  Risco,
  Seguradora,
  Status,
  StatusRegulacao,
  Tipo,
  Tutela,
} from '../types';
import { RISCO_OPTIONS, STATUS_OPTIONS, UF_PORTAL } from '../types';

export interface ImportResult {
  records: ProcessRecord[];
  errors: string[];
  warnings: string[];
  totalRows: number;
}

type FieldKey =
  | 'numero'
  | 'tipo'
  | 'uf'
  | 'comarca'
  | 'parte'
  | 'escritorio'
  | 'seguradora'
  | 'status'
  | 'risco'
  | 'valorCausa'
  | 'valorProv'
  | 'dataDist'
  | 'prazo'
  | 'descr'
  | 'tutela'
  | 'pagamento'
  | 'statusRegulacao'
  | 'proconStatus';

function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/r\$/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Ordem importa: aliases mais específicos primeiro, para não confundir
// "descrição do prazo" com "próximo prazo" no matching por inclusão.
const HEADER_ALIASES: Array<[FieldKey, string[]]> = [
  ['numero', ['numero do processo', 'no do processo', 'numero processo', 'processo', 'numero cnj', 'cnj']],
  ['descr', ['descricao do prazo', 'descricao prazo', 'descricao']],
  ['prazo', ['proximo prazo', 'prazo', 'data do prazo']],
  ['tipo', ['tipo de demanda', 'tipo demanda', 'tipo']],
  ['uf', ['estado uf', 'estado', 'uf']],
  ['comarca', ['comarca']],
  ['parte', ['parte adversa', 'consumidor requerente', 'requerente', 'parte']],
  ['escritorio', ['escritorio ou responsavel', 'escritorio responsavel', 'escritorio', 'responsavel']],
  ['seguradora', ['seguradora envolvida', 'seguradora']],
  ['statusRegulacao', ['status de regulacao', 'situacao da regulacao', 'situacao regulacao']],
  ['proconStatus', ['status de resposta', 'situacao procon', 'situacao de resposta']],
  ['status', ['status']],
  ['risco', ['classificacao de contingencia risco', 'classificacao de risco', 'contingencia risco', 'risco', 'contingencia']],
  ['valorProv', ['valor de condenacao provisao', 'valor condenacao provisao', 'condenacao provisao', 'valor de provisao', 'provisao']],
  ['valorCausa', ['valor da causa', 'valor causa']],
  ['dataDist', ['data de distribuicao', 'data distribuicao']],
  ['tutela', ['tutela antecipada', 'tutela']],
  ['pagamento', ['pagamento de condenacao', 'pagamento condenacao', 'pagamento']],
];

function classifyHeader(rawHeader: string): FieldKey | null {
  const h = normalize(String(rawHeader));
  if (!h) return null;
  for (const [field, aliases] of HEADER_ALIASES) {
    if (aliases.includes(h)) return field;
  }
  for (const [field, aliases] of HEADER_ALIASES) {
    if (aliases.some((a) => h.includes(a))) return field;
  }
  return null;
}

const UF_NAME_TO_CODE: Record<string, string> = {
  acre: 'AC', alagoas: 'AL', amapa: 'AP', amazonas: 'AM', bahia: 'BA', ceara: 'CE',
  'distrito federal': 'DF', 'espirito santo': 'ES', goias: 'GO', maranhao: 'MA',
  'mato grosso': 'MT', 'mato grosso do sul': 'MS', 'minas gerais': 'MG', para: 'PA',
  paraiba: 'PB', parana: 'PR', pernambuco: 'PE', piaui: 'PI', 'rio de janeiro': 'RJ',
  'rio grande do norte': 'RN', 'rio grande do sul': 'RS', rondonia: 'RO', roraima: 'RR',
  'santa catarina': 'SC', 'sao paulo': 'SP', sergipe: 'SE', tocantins: 'TO',
};

function parseUf(raw: string): string {
  const trimmed = raw.trim();
  if (/^[A-Za-z]{2}$/.test(trimmed)) return trimmed.toUpperCase();
  const code = UF_NAME_TO_CODE[normalize(trimmed)];
  return code || trimmed.toUpperCase().slice(0, 2);
}

function parseCurrency(raw: unknown): number {
  if (typeof raw === 'number') return raw;
  if (raw == null) return 0;
  let s = String(raw).trim();
  if (!s) return 0;
  s = s.replace(/r\$\s?/i, '').replace(/\s/g, '');
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
}

const EXCEL_EPOCH_OFFSET_DAYS = 25569;

function parseDateBR(raw: unknown): Date | null {
  if (raw == null || raw === '') return null;
  if (raw instanceof Date) return raw;
  if (typeof raw === 'number') {
    return new Date(Math.round((raw - EXCEL_EPOCH_OFFSET_DAYS) * 86400 * 1000));
  }
  const s = String(raw).trim();
  if (!s) return null;
  const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (br) {
    let [, dd, mm, yyyy] = br;
    if (yyyy.length === 2) yyyy = `20${yyyy}`;
    return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  }
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    const [, yyyy, mm, dd] = iso;
    return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  }
  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function matchEnum<T extends string>(raw: unknown, options: readonly T[], fallback: T): T {
  const s = normalize(String(raw ?? ''));
  if (!s) return fallback;
  for (const opt of options) {
    if (normalize(opt) === s) return opt;
  }
  for (const opt of options) {
    if (s.includes(normalize(opt))) return opt;
  }
  return fallback;
}

function parseTipo(raw: unknown): Tipo {
  const s = normalize(String(raw ?? ''));
  if (s.includes('judic') || s.includes('jec') || s.includes('vara') || s.includes('tribunal')) return 'Judicial';
  if (s.includes('procon') || s.includes('senacon')) return 'PROCON';
  if (s.includes('sinistro') || s.includes('regula')) return 'Sinistro';
  return 'Judicial';
}

function parseEscritorio(raw: unknown): Escritorio {
  const s = normalize(String(raw ?? ''));
  if (s.includes('viseu')) return 'Viseu';
  if (s.includes('cgv')) return 'CGV';
  return 'Interno';
}

function parseSeguradora(raw: unknown): Seguradora {
  const s = normalize(String(raw ?? ''));
  if (s.includes('kakau')) return 'Kakau';
  if (s.includes('generali')) return 'Generali';
  return 'N/A';
}

function dUntil(d: Date, today: Date) {
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

function deriveProconStatus(status: Status, prazo: Date | null, today: Date): ProconStatus {
  if (status === 'Encerrado') return 'Respondido';
  if (prazo && dUntil(prazo, today) < 0) return 'Vencido';
  return 'Dentro do prazo';
}

function deriveStatusRegulacao(status: Status, prazo: Date | null, today: Date): StatusRegulacao {
  if (prazo && dUntil(prazo, today) <= 7 && status !== 'Encerrado') return 'Prazo em risco';
  if (status === 'Encerrado') return 'Resolução notificada';
  return 'Em análise';
}

function detectDelimiter(firstLine: string): ',' | ';' {
  const commas = (firstLine.match(/,/g) || []).length;
  const semis = (firstLine.match(/;/g) || []).length;
  return semis > commas ? ';' : ',';
}

// Parser de CSV próprio: o SheetJS tenta auto-detectar datas em texto assumindo
// mm/dd/aaaa (formato US), o que corrompe silenciosamente datas dd/mm/aaaa
// (ex.: "10/01/2026" virava 1º de outubro em vez de 10 de janeiro). Ao tratar
// CSV como texto puro aqui, a interpretação dd/mm/aaaa fica sob nosso controle.
function parseCsvText(text: string): string[][] {
  const delimiter = detectDelimiter(text.split(/\r?\n/, 1)[0] || '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') { inQuotes = true; continue; }
    if (ch === delimiter) { row.push(field); field = ''; continue; }
    if (ch === '\r') continue;
    if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; continue; }
    field += ch;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}

export async function importSpreadsheet(file: File, today: Date): Promise<ImportResult> {
  const isCsv = /\.csv$/i.test(file.name) || file.type === 'text/csv';
  const buf = await file.arrayBuffer();
  let rows: unknown[][];
  if (isCsv) {
    const text = new TextDecoder('utf-8').decode(buf).replace(/^﻿/, '');
    rows = parseCsvText(text);
  } else {
    const workbook = XLSX.read(buf, { type: 'array', cellDates: false });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: '' });
  }

  const errors: string[] = [];
  const warnings: string[] = [];

  if (rows.length === 0) {
    return { records: [], errors: ['A planilha está vazia.'], warnings, totalRows: 0 };
  }

  const headerRow = rows[0];
  const fieldByCol: Array<FieldKey | null> = headerRow.map((h) => classifyHeader(String(h)));

  const unmapped = headerRow.filter((_, i) => fieldByCol[i] === null && String(headerRow[i]).trim() !== '');
  if (unmapped.length) {
    warnings.push(`Colunas não reconhecidas e ignoradas: ${unmapped.join(', ')}.`);
  }
  if (!fieldByCol.includes('numero')) {
    errors.push('Não foi possível identificar a coluna "Nº do processo" — verifique o cabeçalho da planilha.');
    return { records: [], errors, warnings, totalRows: rows.length - 1 };
  }

  const dataRows = rows.slice(1).filter((r) => r.some((c) => String(c).trim() !== ''));
  const records: ProcessRecord[] = [];

  dataRows.forEach((row, idx) => {
    const get = (field: FieldKey): unknown => {
      const col = fieldByCol.indexOf(field);
      return col === -1 ? '' : row[col];
    };

    const numero = String(get('numero') ?? '').trim();
    if (!numero) {
      errors.push(`Linha ${idx + 2}: número do processo ausente — registro ignorado.`);
      return;
    }

    const tipo = parseTipo(get('tipo'));
    const uf = parseUf(String(get('uf') ?? ''));
    const status = matchEnum<Status>(get('status'), STATUS_OPTIONS, 'Ativo');
    const risco = matchEnum<Risco>(get('risco'), RISCO_OPTIONS, 'Possível');
    const valorCausa = parseCurrency(get('valorCausa'));
    const valorProv = parseCurrency(get('valorProv'));
    const dataDist = parseDateBR(get('dataDist')) ?? today;
    const prazo = status === 'Encerrado' ? null : parseDateBR(get('prazo'));
    const tutela = matchEnum<Tutela>(get('tutela'), ['Pendente de cumprimento', 'Cumprida', 'N/A'], 'N/A');
    const pagamento = matchEnum<Pagamento>(get('pagamento'), ['Em dia', 'Em atraso', 'N/A'], 'N/A');

    const statusRegulacaoRaw = get('statusRegulacao');
    const statusRegulacao =
      tipo !== 'Sinistro'
        ? null
        : statusRegulacaoRaw && String(statusRegulacaoRaw).trim()
          ? matchEnum<Exclude<StatusRegulacao, null>>(
              statusRegulacaoRaw,
              ['Em análise', 'Negativa enviada', 'Resolução notificada', 'Prazo em risco'],
              'Em análise',
            )
          : deriveStatusRegulacao(status, prazo, today);

    const proconStatusRaw = get('proconStatus');
    const proconStatus =
      tipo !== 'PROCON'
        ? null
        : proconStatusRaw && String(proconStatusRaw).trim()
          ? matchEnum<Exclude<ProconStatus, null>>(
              proconStatusRaw,
              ['Dentro do prazo', 'Vencido', 'Respondido'],
              'Dentro do prazo',
            )
          : deriveProconStatus(status, prazo, today);

    records.push({
      id: idx,
      numero,
      tipo,
      uf,
      portal: UF_PORTAL[uf] ?? false,
      comarca: String(get('comarca') ?? '').trim() || '—',
      parte: String(get('parte') ?? '').trim() || '—',
      escritorio: parseEscritorio(get('escritorio')),
      seguradora: parseSeguradora(get('seguradora')),
      status,
      risco,
      valorCausa,
      valorProv,
      dataDist,
      prazo,
      descr: String(get('descr') ?? '').trim() || '—',
      tutela,
      pagamento,
      statusRegulacao,
      proconStatus,
    });
  });

  return { records, errors, warnings, totalRows: dataRows.length };
}
