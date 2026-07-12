import type { BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import { BottomSheetFooter, BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { memo, useCallback, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type ChatInputFooterProps = BottomSheetFooterProps & {
  bottomInset: number;
  isStreaming: boolean;
  onSend: (text: string) => Promise<void>;
};

export const ChatInputFooter = memo(function ChatInputFooter({
  bottomInset,
  isStreaming,
  onSend,
  ...footerProps
}: ChatInputFooterProps) {
  const [input, setInput] = useState('');
  const palette = useTheme();

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput('');
    await onSend(text);
    Keyboard.dismiss();
  }, [input, isStreaming, onSend]);

  return (
    <BottomSheetFooter {...footerProps} bottomInset={bottomInset}>
      <View
        style={[
          styles.inputRow,
          { borderTopColor: palette.backgroundElement, backgroundColor: palette.background },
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
    </BottomSheetFooter>
  );
});

const styles = StyleSheet.create({
  inputRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
    padding: 12,
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
});
