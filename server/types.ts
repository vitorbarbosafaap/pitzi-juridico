export interface GerarSubsidioRequest {
  tipo: string;
  instrucoes: string;
  caso: {
    numero: string;
    tipo: string;
    uf: string;
    comarca: string;
    parte: string;
    escritorio: string;
    seguradora: string;
    status: string;
    risco: string;
    valorCausa: string;
    valorProv: string;
    descrPrazo: string;
  } | null;
}

export interface GerarSubsidioResponse {
  texto: string;
}

export interface AnalisarContratoRequest {
  fileName: string;
  mimeType: string;
  base64: string;
}

export interface AnaliseContratoResult {
  resumo: string;
  clausulasChave: string[];
  riscos: Array<{ descricao: string; nivel: 'Alto' | 'Médio' | 'Baixo' }>;
  obrigacoes: string[];
  prazosIdentificados: string[];
}
