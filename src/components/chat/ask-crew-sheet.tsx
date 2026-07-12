import type { BottomSheetBackdropProps, BottomSheetFooterProps } from '@gorhom/bottom-sheet';
import BottomSheet, { BottomSheetBackdrop, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import {
  BackHandler,
  Keyboard,
  ListRenderItem,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatInputFooter } from '@/components/chat/chat-input-footer';
import { ChatLoadingBubble, ChatMessageBubble } from '@/components/chat/chat-message-bubble';
import { SHEET_SNAP_POINTS } from '@/constants/performance';
import { useTheme } from '@/hooks/use-theme';
import { useChatSession } from '@/hooks/use-chat-session';
import type { ChatMessage } from '@/types/chat';

const SHEET_CORNER_RADIUS = 20;

export type AskCrewSheetHandle = {
  open: () => void;
  close: () => void;
};

type AskCrewSheetProps = {
  onChange?: (index: number) => void;
};

export const AskCrewSheet = forwardRef<AskCrewSheetHandle, AskCrewSheetProps>(function AskCrewSheet(
  { onChange },
  ref,
) {
  const sheetRef = useRef<BottomSheet>(null);
  const listRef = useRef<React.ComponentRef<typeof BottomSheetFlatList>>(null);
  const isOpenRef = useRef(false);
  const { messages, isStreaming, sendMessage } = useChatSession();
  const palette = useTheme();
  const insets = useSafeAreaInsets();

  const snapPoints = useMemo(() => [...SHEET_SNAP_POINTS], []);

  useImperativeHandle(
    ref,
    () => ({
      open: () => sheetRef.current?.snapToIndex(0),
      close: () => sheetRef.current?.close(),
    }),
    [],
  );

  const handleSheetChange = useCallback(
    (index: number) => {
      isOpenRef.current = index >= 0;
      onChange?.(index);
      if (index >= 0 && messages.length > 0) {
        setTimeout(() => listRef.current?.scrollToEnd({ animated: false }), 120);
      }
    },
    [messages.length, onChange],
  );

  useEffect(() => {
    const onBackPress = () => {
      if (!isOpenRef.current) return false;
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
        disappearsOnIndex={0}
        appearsOnIndex={1}
        opacity={0.45}
        pressBehavior="close"
        enableTouchThrough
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

  const listFooter = showLoading ? <ChatLoadingBubble /> : null;

  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) => (
      <ChatInputFooter isStreaming={isStreaming} onSend={sendMessage} {...props} />
    ),
    [isStreaming, sendMessage],
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enableDynamicSizing={false}
      enablePanDownToClose
      enableContentPanningGesture={true}
      enableHandlePanningGesture
      onChange={handleSheetChange}
      keyboardBehavior="extend"
      keyboardBlurBehavior="none"
      android_keyboardInputMode="adjustPan"
      topInset={insets.top}
      backdropComponent={renderBackdrop}
      footerComponent={renderFooter}
      backgroundStyle={[styles.sheetBackground, { backgroundColor: palette.background }]}
      handleIndicatorStyle={{ backgroundColor: palette.textSecondary }}>
      <View style={styles.shell}>
        <View style={[styles.header, { backgroundColor: palette.background }]}>
          <Text style={[styles.title, { color: palette.text }]}>Ask Crew</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            Your AI travel assistant
          </Text>
        </View>

        <BottomSheetFlatList
          ref={listRef}
          style={styles.list}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListFooterComponent={listFooter}
          contentContainerStyle={styles.listContent}
          enableFooterMarginAdjustment
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
        />
      </View>
    </BottomSheet>
  );
});

const styles = StyleSheet.create({
  sheetBackground: {
    borderTopLeftRadius: SHEET_CORNER_RADIUS,
    borderTopRightRadius: SHEET_CORNER_RADIUS,
    overflow: 'hidden',
    borderColor: 'grey',
    borderWidth: 1,
  },
  shell: {
    flex: 1,
    minHeight: 0,
  },
  header: {
    paddingTop: 4,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.08)',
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
  list: {
    flex: 1,
    minHeight: 0,
  },
  listContent: {
    paddingTop: 8,
    paddingBottom: 8,
  },
});
