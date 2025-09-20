import React, { useCallback, useRef, useMemo } from 'react';
import { StyleSheet, Text, Button, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import BottomSheet from '@gorhom/bottom-sheet';
import { TopSheet } from './TopSheet';

const App = () => {
  const sheetRef = useRef<BottomSheet>(null);

  const snapPoints = useMemo(() => ['20%', '50%', '80%'], []);

  const handleClosePress = useCallback(() => {
    sheetRef.current?.close();
  }, []);
  const handleCollapsePress = useCallback(() => {
    sheetRef.current?.collapse();
  }, []);
  const handleExpandPress = useCallback(() => {
    sheetRef.current?.expand();
  }, []);

  return (
    <GestureHandlerRootView style={styles.container}>
      <Button title="expand" onPress={() => handleExpandPress()} />
      <Button title="Collapse" onPress={() => handleCollapsePress()} />
      <Button title="Close" onPress={() => handleClosePress()} />
      <TopSheet ref={sheetRef} snapPoints={snapPoints}>
        <View>
          <Text>That's it boy!!</Text>
          <Text style={styles.awesomeText}>Awesome 🔥 Continue Up</Text>
        </View>
      </TopSheet>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 200,
    backgroundColor: '#f0e7e6',
    justifyContent: 'flex-end'
  },
  contentContainer: {
    flex: 1,
    padding: 36,
    alignItems: 'center'
  },
  awesomeText: {
    marginTop: 200
  }
});

export default App;
