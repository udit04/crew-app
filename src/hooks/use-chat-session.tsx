import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { streamChatReply } from '@/services/chatService';
import type { ChatMessage } from '@/types/chat';
import { createId } from '@/utils/delay';

type ChatSessionContextValue = {
  messages: ChatMessage[];
  isStreaming: boolean;
  sendMessage: (text: string) => Promise<void>;
};

const ChatSessionContext = createContext<ChatSessionContextValue | null>(null);

export function ChatSessionProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const isStreamingRef = useRef(false);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreamingRef.current) return;

    isStreamingRef.current = true;
    setIsStreaming(true);

    const userMessage: ChatMessage = {
      id: createId('user'),
      role: 'user',
      content: trimmed,
      createdAt: Date.now(),
    };

    const assistantId = createId('assistant');
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
    };

    let historyForRequest: ChatMessage[] = [];

    setMessages((prev) => {
      historyForRequest = [...prev, userMessage];
      return [...prev, userMessage, assistantPlaceholder];
    });

    try {
      for await (const partial of streamChatReply(historyForRequest)) {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: partial } : m)),
        );
      }
    } finally {
      isStreamingRef.current = false;
      setIsStreaming(false);
    }
  }, []);

  const value = useMemo(
    () => ({ messages, isStreaming, sendMessage }),
    [messages, isStreaming, sendMessage],
  );

  return <ChatSessionContext.Provider value={value}>{children}</ChatSessionContext.Provider>;
}

export function useChatSession(): ChatSessionContextValue {
  const ctx = useContext(ChatSessionContext);
  if (!ctx) {
    throw new Error('useChatSession must be used within ChatSessionProvider');
  }
  return ctx;
}
