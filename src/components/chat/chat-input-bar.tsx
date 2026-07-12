import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { memo, useCallback, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

type ChatInputBarProps = {
  isStreaming: boolean;
  onSend: (text: string) => Promise<void>;
};

export const ChatInputBar = memo(function ChatInputBar({ isStreaming, onSend }: ChatInputBarProps) {
  const [input, setInput] = useState('');
  const palette = useTheme();
  const insets = useSafeAreaInsets();

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    await onSend(text);
    Keyboard.dismiss();
  }, [input, isStreaming, onSend]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: palette.background,
          borderTopColor: palette.backgroundElement,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}>
      <BottomSheetTextInput
        style={[styles.input, { color: palette.text, backgroundColor: palette.backgroundElement }]}
        placeholder="Ask about your trip…"
        placeholderTextColor={palette.textSecondary}
        value={input}
        onChangeText={setInput}
        onSubmitEditing={handleSend}
        returnKeyType="send"
        blurOnSubmit={false}
        editable={!isStreaming}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
    paddingHorizontal: 12,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
});
