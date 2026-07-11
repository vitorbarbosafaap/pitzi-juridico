import { CLAUDE_MODEL, extractText as extractResponseText, getAnthropicClient } from './anthropicClient.js';
import type { AnaliseContratoResult, AnalisarContratoRequest } from './types.js';

const MAX_CHARS = 60000;

async function extractFileText(req: AnalisarContratoRequest): Promise<string> {
  const buffer = Buffer.from(req.base64, 'base64');
  const name = req.fileName.toLowerCase();

  if (req.mimeType === 'application/pdf' || name.endsWith('.pdf')) {
    const { PDFParse } = await import('pdf-parse');
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }
  if (name.endsWith('.docx') || req.mimeType.includes('officedocument.wordprocessingml')) {
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  return buffer.toString('utf-8');
}

function buildAnalysisPrompt(texto: string): string {
  const truncado = texto.length > MAX_CHARS;
  const corpo = truncado ? texto.slice(0, MAX_CHARS) : texto;
  return `Você é um advogado especialista em análise de contratos no Brasil, atuando para uma empresa de proteção de dispositivos eletrônicos (contratos com seguradoras, prestadores de assistência técnica, parceiros de varejo, etc.).

Analise o contrato abaixo${truncado ? ' (texto truncado por limite de tamanho — analise o que foi fornecido)' : ''} e responda ESTRITAMENTE com um único objeto JSON válido, sem markdown, sem texto antes ou depois, no seguinte formato:

{
  "resumo": "resumo objetivo do contrato em até 4 frases",
  "clausulasChave": ["cláusula relevante 1", "cláusula relevante 2"],
  "riscos": [{"descricao": "risco identificado", "nivel": "Alto" | "Médio" | "Baixo"}],
  "obrigacoes": ["obrigação da empresa 1", "obrigação da contraparte 2"],
  "prazosIdentificados": ["prazo ou vigência identificado, em texto livre"]
}

Contrato:
"""
${corpo}
"""`;
}

function parseJsonResponse(raw: string): AnaliseContratoResult {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('A IA não retornou um JSON reconhecível.');
  const parsed = JSON.parse(raw.slice(start, end + 1));
  return {
    resumo: String(parsed.resumo ?? ''),
    clausulasChave: Array.isArray(parsed.clausulasChave) ? parsed.clausulasChave.map(String) : [],
    riscos: Array.isArray(parsed.riscos)
      ? parsed.riscos.map((r: { descricao?: unknown; nivel?: unknown }) => ({
          descricao: String(r?.descricao ?? ''),
          nivel: (['Alto', 'Médio', 'Baixo'] as const).includes(r?.nivel as never) ? (r.nivel as 'Alto' | 'Médio' | 'Baixo') : 'Médio',
        }))
      : [],
    obrigacoes: Array.isArray(parsed.obrigacoes) ? parsed.obrigacoes.map(String) : [],
    prazosIdentificados: Array.isArray(parsed.prazosIdentificados) ? parsed.prazosIdentificados.map(String) : [],
  };
}

export async function analisarContrato(req: AnalisarContratoRequest): Promise<AnaliseContratoResult> {
  const texto = await extractFileText(req);
  if (!texto.trim()) throw new Error('Não foi possível extrair texto do arquivo enviado.');

  const client = getAnthropicClient();
  const message = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    messages: [{ role: 'user', content: buildAnalysisPrompt(texto) }],
  });
  return parseJsonResponse(extractResponseText(message));
}
