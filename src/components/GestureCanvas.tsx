import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';

interface GestureCanvasProps {
  children: React.ReactNode;
  onPan?: (x: number, y: number) => void;
  onPinch?: (scale: number) => void;
  onRotate?: (rotation: number) => void;
  onTap?: (x: number, y: number) => void;
  onDoubleTap?: () => void;
  onLongPress?: (x: number, y: number) => void;
  onSlotDragStart?: (x: number, y: number) => void;
  onSlotDragMove?: (x: number, y: number) => void;
  onSlotDragEnd?: (x: number, y: number) => void;
  onSlotPanStart?: (x: number, y: number) => void;
  onSlotPan?: (translationX: number, translationY: number) => void;
  onSlotPanEnd?: (translationX: number, translationY: number) => void;
}

export default function GestureCanvas({
  children,
  onPan,
  onPinch,
  onRotate,
  onTap,
  onDoubleTap,
  onLongPress,
  onSlotDragStart,
  onSlotDragMove,
  onSlotDragEnd,
  onSlotPanStart,
  onSlotPan,
  onSlotPanEnd,
}: GestureCanvasProps) {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);
  const savedScale = useSharedValue(1);
  const savedRotation = useSharedValue(0);

  // Pan gesture (2 fingers for canvas, 1 finger handled by slots)
  const panGesture = Gesture.Pan()
    .minPointers(2)
    .onUpdate(e => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;

      if (onPan) {
        runOnJS(onPan)(translateX.value, translateY.value);
      }
    });

  // Pinch gesture
  const pinchGesture = Gesture.Pinch()
    .onUpdate(e => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      // Clamp scale between 0.5 and 3
      scale.value = Math.max(0.5, Math.min(3, scale.value));
      savedScale.value = scale.value;

      if (onPinch) {
        runOnJS(onPinch)(scale.value);
      }
    });

  // Rotation gesture
  const rotationGesture = Gesture.Rotation()
    .onUpdate(e => {
      rotation.value = savedRotation.value + e.rotation;
    })
    .onEnd(() => {
      savedRotation.value = rotation.value;

      if (onRotate) {
        runOnJS(onRotate)(rotation.value);
      }
    });

  // Double tap gesture
  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      // Reset to fit view
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
      scale.value = withSpring(1);
      rotation.value = withSpring(0);

      savedTranslateX.value = 0;
      savedTranslateY.value = 0;
      savedScale.value = 1;
      savedRotation.value = 0;

      if (onDoubleTap) {
        runOnJS(onDoubleTap)();
      }
    });

  const singleTapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .onEnd(e => {
      if (onTap) {
        runOnJS(onTap)(e.x, e.y);
      }
    });

  // Shared flags to coordinate long-press-to-drag vs immediate pan
  const isDragMode = useSharedValue(false);
  const isPanStarted = useSharedValue(false);

  // Long press triggers drag-swap mode (hold 300ms without moving > 25px)
  const longPressTrigger = Gesture.LongPress()
    .minDuration(300)
    .maxDistance(25)
    .onStart(e => {
      // Only enter drag mode if the pan hasn't already started
      if (!isPanStarted.value) {
        isDragMode.value = true;
        if (onSlotDragStart) {
          runOnJS(onSlotDragStart)(e.x, e.y);
        }
      }
    });

  // Single-finger pan handles both image repositioning and drag-swap
  const singleFingerPan = Gesture.Pan()
    .maxPointers(1)
    .activeOffsetX([-10, 10])
    .activeOffsetY([-10, 10])
    .onStart(e => {
      if (isDragMode.value) {
        // Already in drag mode (long press fired) — skip pan start
      } else {
        isPanStarted.value = true;
        if (onSlotPanStart) {
          runOnJS(onSlotPanStart)(e.x, e.y);
        }
      }
    })
    .onUpdate(e => {
      if (isDragMode.value) {
        if (onSlotDragMove) {
          runOnJS(onSlotDragMove)(e.x, e.y);
        }
      } else {
        if (onSlotPan) {
          runOnJS(onSlotPan)(e.translationX, e.translationY);
        }
      }
    })
    .onEnd(e => {
      if (isDragMode.value) {
        if (onSlotDragEnd) {
          runOnJS(onSlotDragEnd)(e.x, e.y);
        }
      } else {
        if (onSlotPanEnd) {
          runOnJS(onSlotPanEnd)(e.translationX, e.translationY);
        }
      }
    })
    .onFinalize(e => {
      // Clean up drag mode if long press fired but pan never activated
      if (isDragMode.value && !isPanStarted.value) {
        if (onSlotDragEnd) {
          runOnJS(onSlotDragEnd)(e.x, e.y);
        }
      }
      isDragMode.value = false;
      isPanStarted.value = false;
    });

  // Long press + pan run simultaneously so LongPress can set the flag before pan moves
  const dragAndPan = Gesture.Simultaneous(longPressTrigger, singleFingerPan);

  // Compose gestures — dragAndPan races with taps: movement wins, lift wins tap
  const tapGesture = Gesture.Exclusive(doubleTapGesture, singleTapGesture);
  const fingerGesture = Gesture.Race(dragAndPan, tapGesture);
  const composedGesture = Gesture.Simultaneous(
    panGesture,
    Gesture.Simultaneous(pinchGesture, rotationGesture),
    fingerGesture,
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotation.value}rad` },
    ],
  }));

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={[styles.container, animatedStyle]}>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
