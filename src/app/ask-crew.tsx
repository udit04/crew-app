import { StyleSheet, View } from 'react-native';

import { AskCrewSheet } from '@/components/chat/ask-crew-sheet';

export default function AskCrewRoute() {
  return (
    <View style={styles.container}>
      <AskCrewSheet />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
