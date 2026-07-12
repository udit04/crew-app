import { CHAT_MOCK_RESPONSES, CHAT_MOCK_STREAM_CHUNK_MS } from '@/constants/app';
import type { ChatMessage } from '@/types/chat';
import { delay } from '@/utils/delay';

const ANTHROPIC_API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;

function pickMockResponse(messages: ChatMessage[]): string {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user');
  const seed = lastUser?.content.length ?? 0;
  return CHAT_MOCK_RESPONSES[seed % CHAT_MOCK_RESPONSES.length];
}

async function* streamMockReply(messages: ChatMessage[]): AsyncGenerator<string> {
  const fullText = pickMockResponse(messages);
  const words = fullText.split(' ');
  let accumulated = '';

  for (let i = 0; i < words.length; i++) {
    accumulated += (i === 0 ? '' : ' ') + words[i];
    await delay(CHAT_MOCK_STREAM_CHUNK_MS);
    yield accumulated;
  }
}

async function* streamAnthropicReply(messages: ChatMessage[]): AsyncGenerator<string> {
  if (!ANTHROPIC_API_KEY) {
    yield* streamMockReply(messages);
    return;
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 512,
        stream: true,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!response.ok || !response.body) {
      yield* streamMockReply(messages);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let accumulated = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const payload = line.slice(6).trim();
        if (payload === '[DONE]') continue;

        try {
          const parsed = JSON.parse(payload) as {
            type?: string;
            delta?: { type?: string; text?: string };
          };
          if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
            accumulated += parsed.delta.text;
            yield accumulated;
          }
        } catch {
          // skip malformed SSE chunks
        }
      }
    }

    if (!accumulated) {
      yield* streamMockReply(messages);
    }
  } catch {
    yield* streamMockReply(messages);
  }
}

export async function* streamChatReply(messages: ChatMessage[]): AsyncGenerator<string> {
  if (ANTHROPIC_API_KEY) {
    yield* streamAnthropicReply(messages);
    return;
  }
  yield* streamMockReply(messages);
}
