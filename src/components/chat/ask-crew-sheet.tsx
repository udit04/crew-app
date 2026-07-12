import type { BottomSheetBackdropProps, BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { BackHandler, Keyboard, ListRenderItem, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatInputFooter } from '@/components/chat/chat-input-footer';
import { ChatLoadingBubble, ChatMessageBubble } from '@/components/chat/chat-message-bubble';
import { SHEET_SNAP_POINTS } from '@/constants/performance';
import { useTheme } from '@/hooks/use-theme';
import { useChatSession } from '@/hooks/use-chat-session';
import type { ChatMessage } from '@/types/chat';

const SHEET_CORNER_RADIUS = 20;

export function AskCrewSheet() {
  const sheetRef = useRef<BottomSheet>(null);
  const isNavigatingAway = useRef(false);
  const { messages, isStreaming, sendMessage } = useChatSession();
  const palette = useTheme();
  const insets = useSafeAreaInsets();

  const snapPoints = useMemo(() => [...SHEET_SNAP_POINTS], []);

  const dismissRoute = useCallback(() => {
    if (isNavigatingAway.current) return;
    isNavigatingAway.current = true;
    if (router.canGoBack()) {
      router.back();
    }
  }, []);

  const handleSheetChange = useCallback(
    (index: number) => {
      if (index === -1) {
        dismissRoute();
      }
    },
    [dismissRoute],
  );

  useEffect(() => {
    const onBackPress = () => {
      Keyboard.dismiss();
      sheetRef.current?.close();
      return true;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, []);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.45}
        pressBehavior="close"
      />
    ),
    [],
  );

  const renderItem: ListRenderItem<ChatMessage> = useCallback(
    ({ item }) => <ChatMessageBubble message={item} />,
    [],
  );

  const showLoading =
    isStreaming && messages.length > 0 && messages[messages.length - 1]?.content === '';

  const listHeader = useMemo(
    () => (
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>Ask Crew</Text>
        <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
          Your AI travel assistant
        </Text>
      </View>
    ),
    [palette.text, palette.textSecondary],
  );

  const listFooter = showLoading ? <ChatLoadingBubble /> : null;

  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) => (
      <ChatInputFooter
        {...props}
        bottomInset={insets.bottom}
        isStreaming={isStreaming}
        onSend={sendMessage}
      />
    ),
    [insets.bottom, isStreaming, sendMessage],
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={0}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      enablePanDownToClose
      enableContentPanningGesture={false}
      enableHandlePanningGesture
      onChange={handleSheetChange}
      keyboardBehavior="extend"
      keyboardBlurBehavior="none"
      android_keyboardInputMode="adjustPan"
      topInset={insets.top}
      bottomInset={insets.bottom}
      backdropComponent={renderBackdrop}
      footerComponent={renderFooter}
      backgroundStyle={[
        styles.sheetBackground,
        { backgroundColor: palette.background },
      ]}
      handleIndicatorStyle={{ backgroundColor: palette.textSecondary }}>
      <BottomSheetFlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        contentContainerStyle={styles.listContent}
        enableFooterMarginAdjustment
        keyboardShouldPersistTaps="handled"
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    borderTopLeftRadius: SHEET_CORNER_RADIUS,
    borderTopRightRadius: SHEET_CORNER_RADIUS,
    overflow: 'hidden',
  },
  header: {
    paddingTop: 4,
    paddingBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    paddingHorizontal: 16,
  },
  subtitle: {
    fontSize: 13,
    paddingHorizontal: 16,
  },
  listContent: {
    paddingVertical: 8,
    paddingBottom: 16,
  },
});
