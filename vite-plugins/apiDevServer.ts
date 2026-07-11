import type { Plugin } from 'vite';
import type { IncomingMessage, ServerResponse } from 'http';

async function readJsonBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

/**
 * Espelha as funções serverless de app/api em `npm run dev`, para que os
 * recursos de IA funcionem localmente sem precisar da CLI da Vercel.
 */
export function apiDevServer(): Plugin {
  return {
    name: 'pitzi-api-dev-server',
    configureServer(server) {
      server.middlewares.use('/api/gerar-subsidio', async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { error: 'Método não permitido.' });
        try {
          const { gerarSubsidio } = await import('../server/gerarSubsidio.js');
          const body = await readJsonBody(req);
          const result = await gerarSubsidio(body as never);
          sendJson(res, 200, result);
        } catch (err) {
          const { ApiKeyNotConfiguredError } = await import('../server/anthropicClient.js');
          if (err instanceof ApiKeyNotConfiguredError) {
            return sendJson(res, 503, { error: 'ANTHROPIC_API_KEY não configurada. Adicione sua chave no arquivo .env (veja .env.example) e reinicie o servidor.' });
          }
          sendJson(res, 500, { error: err instanceof Error ? err.message : 'Erro desconhecido ao gerar o subsídio.' });
        }
      });

      server.middlewares.use('/api/analisar-contrato', async (req, res) => {
        if (req.method !== 'POST') return sendJson(res, 405, { error: 'Método não permitido.' });
        try {
          const { analisarContrato } = await import('../server/analisarContrato.js');
          const body = await readJsonBody(req);
          const result = await analisarContrato(body as never);
          sendJson(res, 200, result);
        } catch (err) {
          const { ApiKeyNotConfiguredError } = await import('../server/anthropicClient.js');
          if (err instanceof ApiKeyNotConfiguredError) {
            return sendJson(res, 503, { error: 'ANTHROPIC_API_KEY não configurada. Adicione sua chave no arquivo .env (veja .env.example) e reinicie o servidor.' });
          }
          sendJson(res, 500, { error: err instanceof Error ? err.message : 'Erro desconhecido ao analisar o contrato.' });
        }
      });
    },
  };
}
