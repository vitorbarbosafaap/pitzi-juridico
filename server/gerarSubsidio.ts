import { CLAUDE_MODEL, extractText, getAnthropicClient } from './anthropicClient.js';
import type { GerarSubsidioRequest, GerarSubsidioResponse } from './types.js';

function buildPrompt(req: GerarSubsidioRequest): string {
  const { tipo, instrucoes, caso } = req;
  const contexto = caso
    ? `Dados do processo:
- Nº do processo: ${caso.numero}
- Tipo de demanda: ${caso.tipo}
- Estado / Comarca: ${caso.uf} / ${caso.comarca}
- Parte adversa: ${caso.parte}
- Escritório responsável: ${caso.escritorio}
- Seguradora envolvida: ${caso.seguradora}
- Status atual: ${caso.status}
- Classificação de risco: ${caso.risco}
- Valor da causa: ${caso.valorCausa}
- Valor de condenação / provisão: ${caso.valorProv}
- Próximo prazo / pendência: ${caso.descrPrazo}`
    : 'Nenhum processo específico foi selecionado — use dados genéricos e plausíveis para o contexto de uma empresa de proteção de dispositivos eletrônicos, deixando claro onde o advogado deve inserir informações específicas do caso real (ex.: [inserir nome da parte]).';

  return `Você é um advogado especialista em contencioso de consumo e regulatório no Brasil, trabalhando para uma empresa de proteção de dispositivos eletrônicos.

Redija uma minuta de "${tipo}" em português do Brasil, em linguagem jurídica formal e tecnicamente correta, pronta para revisão por um advogado antes do protocolo.

${contexto}

${instrucoes ? `Instruções adicionais do usuário: ${instrucoes}` : ''}

Estruture a minuta com seções claras (ex.: qualificação das partes, dos fatos, do direito, dos pedidos, quando aplicável ao tipo de peça). Não invente jurisprudência ou números de processo/lei que não tenham sido informados — quando precisar de uma referência específica que não foi fornecida, use um marcador como [citar jurisprudência aplicável]. Responda apenas com o texto da minuta, sem comentários introdutórios.`;
}

export async function gerarSubsidio(req: GerarSubsidioRequest): Promise<GerarSubsidioResponse> {
  const client = getAnthropicClient();
  const message = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    messages: [{ role: 'user', content: buildPrompt(req) }],
  });
  return { texto: extractText(message) };
}
