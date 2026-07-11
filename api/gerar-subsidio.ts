import type { VercelRequest, VercelResponse } from '@vercel/node';
import { gerarSubsidio } from '../server/gerarSubsidio.js';
import { ApiKeyNotConfiguredError } from '../server/anthropicClient.js';
import type { GerarSubsidioRequest } from '../server/types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método não permitido.' });
    return;
  }
  try {
    const result = await gerarSubsidio(req.body as GerarSubsidioRequest);
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof ApiKeyNotConfiguredError) {
      res.status(503).json({ error: 'ANTHROPIC_API_KEY não configurada no servidor. Configure a variável de ambiente no seu provedor de deploy.' });
      return;
    }
    res.status(500).json({ error: err instanceof Error ? err.message : 'Erro desconhecido ao gerar o subsídio.' });
  }
}
