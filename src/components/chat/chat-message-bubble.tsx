import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import type { ChatMessage } from '@/types/chat';

type ChatMessageBubbleProps = {
  message: ChatMessage;
};

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
  const palette = useTheme();
  const isUser = message.role === 'user';

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View
        style={[
          styles.bubble,
          isUser
            ? styles.bubbleUser
            : { backgroundColor: palette.backgroundElement },
        ]}>
        <Text style={[styles.text, { color: isUser ? '#fff' : palette.text }]}>
          {message.content || '…'}
        </Text>
      </View>
    </View>
  );
}

export function ChatLoadingBubble() {
  const palette = useTheme();

  return (
    <View style={[styles.row, styles.rowAssistant]}>
      <View style={[styles.bubble, { backgroundColor: palette.backgroundElement }]}>
        <Text style={[styles.text, { color: palette.textSecondary }]}>Crew is thinking…</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginVertical: 4,
    paddingHorizontal: 16,
  },
  rowUser: {
    alignItems: 'flex-end',
  },
  rowAssistant: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleUser: {
    backgroundColor: '#0B6E6E',
    borderBottomRightRadius: 4,
  },
  text: {
    fontSize: 15,
    lineHeight: 21,
  },
});
