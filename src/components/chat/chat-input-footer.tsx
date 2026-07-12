import type { BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import { BottomSheetFooter } from '@gorhom/bottom-sheet';
import { memo } from 'react';

import { ChatInputBar } from '@/components/chat/chat-input-bar';
import { useTheme } from '@/hooks/use-theme';

type ChatInputFooterProps = BottomSheetFooterProps & {
  isStreaming: boolean;
  onSend: (text: string) => Promise<void>;
};

export const ChatInputFooter = memo(function ChatInputFooter({
  isStreaming,
  onSend,
  ...footerProps
}: ChatInputFooterProps) {
  const palette = useTheme();

  return (
    <BottomSheetFooter
      {...footerProps}
      style={{ ...styles.footer, backgroundColor: palette.background }}>
      <ChatInputBar isStreaming={isStreaming} onSend={onSend} />
    </BottomSheetFooter>
  );
});

const styles = {
  footer: {
    width: '100%' as const,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
};
