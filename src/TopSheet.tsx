import React, { useImperativeHandle, forwardRef } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export type TopSheetRef = {
  expand: () => void;
  collapse: () => void;
  close: () => void;
};

type Props = {
  snapPoints: (string | number)[];
  children: React.ReactNode;
};

export const TopSheet = forwardRef<TopSheetRef, Props>(
  ({ snapPoints, children }, ref) => {
    const { height } = useWindowDimensions();

    const snapPointsNumbers = snapPoints.map(point => {
      if (typeof point === 'string' && point.endsWith('%')) {
        return (parseFloat(point) / 100) * height;
      }
      return typeof point === 'number' ? point : parseFloat(point);
    });

    useImperativeHandle(ref, () => ({
      expand: () => {
        translationY.value = withSpring(
          height - snapPointsNumbers[snapPointsNumbers.length - 1],
          {
            damping: 100,
            stiffness: 1000
          }
        );
      },
      collapse: () => {
        translationY.value = withSpring(height - snapPointsNumbers[0], {
          damping: 100,
          stiffness: 1000
        });
      },
      close: () => {
        translationY.value = withSpring(height, { damping: 100, stiffness: 400 });
      }
    }));

    const translationY = useSharedValue(height);
    const startY = useSharedValue(0);

    const gesture = Gesture.Pan()
      .onBegin(() => {
        startY.value = translationY.value;
      })
      .onUpdate(e => {
        const newPosition = startY.value - e.translationY;

        const maxExpanded = height - Math.max(...snapPointsNumbers);
        const minClosed = height;

        translationY.value = Math.max(maxExpanded, Math.min(minClosed, newPosition));
      })
      .onEnd(e => {
        const allPositions = [
          ...snapPointsNumbers.map(point => height - point),
          height
        ].sort((a, b) => a - b);

        const velocity = e.velocityY;
        const currentPosition = translationY.value;
        let targetPosition: number;

        if (Math.abs(velocity) > 500) {
          const currentIndex = allPositions.reduce(
            (closestIndex, pos, index) =>
              Math.abs(currentPosition - pos) <
              Math.abs(currentPosition - allPositions[closestIndex])
                ? index
                : closestIndex,
            0
          );

          if (velocity < -500) {
            targetPosition =
              allPositions[Math.min(currentIndex + 1, allPositions.length - 1)];
          } else {
            targetPosition = allPositions[Math.max(currentIndex - 1, 0)];
          }
        } else {
          const distances = allPositions.map(position =>
            Math.abs(currentPosition - position)
          );
          const minIndex = distances.indexOf(Math.min(...distances));
          targetPosition = allPositions[minIndex];
        }

        translationY.value = withSpring(targetPosition, {
          damping: 100,
          stiffness: 1000
        });
      });

    const containerStyle = useAnimatedStyle(() => {
      return {
        flex: 1,
        transform: [{ translateY: translationY.value }]
      };
    });
    return (
      <GestureDetector gesture={gesture}>
        <BottomSheet
          index={1}
          snapPoints={snapPoints}
          enableDynamicSizing={false}
          enableHandlePanningGesture={false}
          enablePanDownToClose={false}
          enableContentPanningGesture={false}
          style={containerStyle}
          containerStyle={{
            transform: [{ scaleY: -1 }]
          }}
        >
          <BottomSheetView style={styles.contentContainer}>{children}</BottomSheetView>
        </BottomSheet>
      </GestureDetector>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 200
  },
  contentContainer: {
    flex: 1,
    // height: 500,
    padding: 36,
    alignItems: 'center',
    transform: [{ scaleY: -1 }]
  }
});
