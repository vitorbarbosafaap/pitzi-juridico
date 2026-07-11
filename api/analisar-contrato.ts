import type { VercelRequest, VercelResponse } from '@vercel/node';
import { analisarContrato } from '../server/analisarContrato.js';
import { ApiKeyNotConfiguredError } from '../server/anthropicClient.js';
import type { AnalisarContratoRequest } from '../server/types.js';

export const config = {
  api: { bodyParser: { sizeLimit: '10mb' } },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }
  try {
    const result = await analisarContrato(req.body as AnalisarContratoRequest);
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof ApiKeyNotConfiguredError) {
      res.status(503).json({ error: 'ANTHROPIC_API_KEY não configurada no servidor. Configure a variável de ambiente no seu provedor de deploy.' });
      return;
    }
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro desconhecido ao analisar o contrato.' });
  }
}
