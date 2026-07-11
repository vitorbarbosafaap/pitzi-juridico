import Anthropic from '@anthropic-ai/sdk';
import type { Message } from '@anthropic-ai/sdk/resources/messages';

export class ApiKeyNotConfiguredError extends Error {
  constructor() {
    super('ANTHROPIC_API_KEY não configurada no servidor.');
  }
}

let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new ApiKeyNotConfiguredError();
  if (!client) client = new Anthropic({ apiKey: key });
  return client;
}

export const CLAUDE_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5';

export function extractText(message: Message): string {
  return message.content
    .filter((block) => block.type === 'text')
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('\n');
}
