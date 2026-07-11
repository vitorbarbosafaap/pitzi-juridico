export type Tipo = 'Judicial' | 'PROCON' | 'Sinistro';
export type Escritorio = 'Viseu' | 'CGV' | 'Interno';
export type Seguradora = 'Kakau' | 'Generali' | 'N/A';
export type Status =
  | 'Ativo'
  | 'Aguardando'
  | 'Sentença'
  | 'Cumprimento de Sentença'
  | 'Recurso'
  | 'Encerrado';
export type Risco = 'Provável' | 'Possível' | 'Remota';
export type Tutela = 'Pendente de cumprimento' | 'Cumprida' | 'N/A';
export type Pagamento = 'Em dia' | 'Em atraso' | 'N/A';
export type StatusRegulacao =
  | 'Em análise'
  | 'Negativa enviada'
  | 'Resolução notificada'
  | 'Prazo em risco'
  | null;
export type ProconStatus = 'Dentro do prazo' | 'Vencido' | 'Respondido' | null;

export interface ProcessRecord {
  id: number;
  numero: string;
  tipo: Tipo;
  uf: string;
  portal: boolean;
  comarca: string;
  parte: string;
  escritorio: Escritorio;
  seguradora: Seguradora;
  status: Status;
  risco: Risco;
  valorCausa: number;
  valorProv: number;
  dataDist: Date;
  prazo: Date | null;
  descr: string;
  tutela: Tutela;
  pagamento: Pagamento;
  statusRegulacao: StatusRegulacao;
  proconStatus: ProconStatus;
}

/** UFs conhecidas e se possuem portal Proconsumidor registrado. */
export const UF_PORTAL: Record<string, boolean> = {
  SP: true,
  CE: true,
  MA: false,
  PR: true,
  RJ: true,
  MG: true,
  BA: false,
  RS: true,
  PE: false,
  GO: false,
};

export interface Filters {
  uf: string;
  tipo: string;
  escritorio: string;
  seguradora: string;
  status: string;
  risco: string;
}

export const UF_OPTIONS = ['SP', 'CE', 'MA', 'PR', 'RJ', 'MG', 'BA', 'RS', 'PE', 'GO'];
export const TIPO_OPTIONS: Tipo[] = ['Judicial', 'PROCON', 'Sinistro'];
export const ESCRITORIO_OPTIONS: Escritorio[] = ['Viseu', 'CGV', 'Interno'];
export const SEGURADORA_OPTIONS: Seguradora[] = ['Kakau', 'Generali', 'N/A'];
export const STATUS_OPTIONS: Status[] = [
  'Ativo',
  'Aguardando',
  'Sentença',
  'Cumprimento de Sentença',
  'Recurso',
  'Encerrado',
];
export const RISCO_OPTIONS: Risco[] = ['Provável', 'Possível', 'Remota'];

export interface CaseTask {
  id: string;
  text: string;
  done: boolean;
}

export type SubsidioTipo =
  | 'Contestação'
  | 'Réplica'
  | 'Recurso inominado'
  | 'Manifestação sobre laudo'
  | 'Notificação de resolução contratual'
  | 'Resposta ao PROCON'
  | 'Parecer de risco / contingência';

export const SUBSIDIO_TIPOS: SubsidioTipo[] = [
  'Contestação',
  'Réplica',
  'Recurso inominado',
  'Manifestação sobre laudo',
  'Notificação de resolução contratual',
  'Resposta ao PROCON',
  'Parecer de risco / contingência',
];

export interface SubsidioRecord {
  id: string;
  caseNumero: string | null;
  tipo: SubsidioTipo;
  instrucoes: string;
  texto: string;
  criadoEm: string;
}

export interface AnaliseContrato {
  resumo: string;
  clausulasChave: string[];
  riscos: Array<{ descricao: string; nivel: 'Alto' | 'Médio' | 'Baixo' }>;
  obrigacoes: string[];
  prazosIdentificados: string[];
}

export interface ContratoRecord {
  id: string;
  fileName: string;
  analise: AnaliseContrato;
  criadoEm: string;
}

