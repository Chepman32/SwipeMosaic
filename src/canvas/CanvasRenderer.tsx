import React from 'react';
import {
  Canvas,
  Rect,
  RoundedRect,
  Circle,
  Path,
  Image,
  useImage,
  Group,
  Paint,
  Skia,
} from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';
import { CollageProject, SlotSpec, LayerSpec } from '../types/project';

interface CanvasRendererProps {
  project: CollageProject;
  width: number;
  height: number;
  scale?: number;
  selectedSlotId?: string | null;
}

export default function CanvasRenderer({
  project,
  width,
  height,
  scale = 1,
  selectedSlotId = null,
}: CanvasRendererProps) {
  const { canvas, slots, layers } = project;

  // Calculate scale to fit canvas in viewport
  const scaleX = width / canvas.widthPx;
  const scaleY = height / canvas.heightPx;
  const canvasScale = Math.min(scaleX, scaleY) * scale;

  const scaledWidth = canvas.widthPx * canvasScale;
  const scaledHeight = canvas.heightPx * canvasScale;

  // Center canvas in viewport
  const offsetX = (width - scaledWidth) / 2;
  const offsetY = (height - scaledHeight) / 2;

  return (
    <View style={styles.container}>
      <Canvas style={{ width, height }}>
        <Group
          transform={[
            { translateX: offsetX },
            { translateY: offsetY },
            { scale: canvasScale },
          ]}
        >
          {/* Background */}
          <CanvasBackground canvas={canvas} />

          {/* Slots */}
          {slots.map(slot => (
            <SlotRenderer
              key={slot.id}
              slot={slot}
              canvas={canvas}
              isSelected={slot.id === selectedSlotId}
            />
          ))}

          {/* Layers */}
          {layers
            .sort((a, b) => a.z - b.z)
            .map(layer => (
              <LayerRenderer key={layer.id} layer={layer} />
            ))}
        </Group>
      </Canvas>
    </View>
  );
}

function CanvasBackground({ canvas }: { canvas: CollageProject['canvas'] }) {
  const { widthPx, heightPx, background } = canvas;

  if (background.type === 'color') {
    return (
      <Rect
        x={0}
        y={0}
        width={widthPx}
        height={heightPx}
        color={background.color}
      />
    );
  }

  // TODO: Implement gradient and image backgrounds
  return <Rect x={0} y={0} width={widthPx} height={heightPx} color="#FFFFFF" />;
}

function SlotRenderer({
  slot,
  isSelected,
}: {
  slot: SlotSpec;
  canvas: CollageProject['canvas'];
  isSelected: boolean;
}) {
  const { shape, transform, media, border, shadow, width: slotWidth, height: slotHeight } = slot;

  const x = transform.x;
  const y = transform.y;

  const image = useImage(normalizeImageSource(media?.path));

  // Build clip path for the slot shape
  const clipPath = React.useMemo(() => {
    const path = Skia.Path.Make();
    if (shape.type === 'circle') {
      path.addCircle(slotWidth / 2, slotHeight / 2, Math.min(slotWidth, slotHeight) / 2);
    } else if (shape.type === 'rect') {
      path.addRRect(Skia.RRectXY(Skia.XYWHRect(0, 0, slotWidth, slotHeight), shape.rx, shape.ry));
    } else {
      path.addRect(Skia.XYWHRect(0, 0, slotWidth, slotHeight));
    }
    return path;
  }, [shape, slotWidth, slotHeight]);

  return (
    <Group
      transform={[
        { translateX: x },
        { translateY: y },
        { scale: transform.scale },
        { rotate: (transform.rotationDeg * Math.PI) / 180 },
      ]}
    >
      {/* Shadow */}
      {shadow && (
        <RoundedRect
          x={shadow.dx}
          y={shadow.dy}
          width={slotWidth}
          height={slotHeight}
          r={shape.type === 'rect' ? shape.rx : 0}
          color={shadow.color}
        />
      )}

      {/* Clipped slot content */}
      <Group clip={clipPath}>
        {/* Background placeholder */}
        <Rect x={0} y={0} width={slotWidth} height={slotHeight} color="#F3F4F6" />

        {/* Media image */}
        {image && (
          <Image
            image={image}
            x={0}
            y={0}
            width={slotWidth}
            height={slotHeight}
            fit="cover"
          />
        )}
      </Group>

      {/* Border */}
      {border && shape.type === 'rect' && (
        <RoundedRect
          x={0}
          y={0}
          width={slotWidth}
          height={slotHeight}
          r={shape.rx}
          color={border.color}
          style="stroke"
          strokeWidth={border.widthPx}
        />
      )}

      {isSelected && shape.type === 'rect' && (
        <RoundedRect
          x={0}
          y={0}
          width={slotWidth}
          height={slotHeight}
          r={shape.rx}
          color="#3B82F6"
          style="stroke"
          strokeWidth={24}
        />
      )}

      {isSelected && shape.type === 'circle' && (
        <Circle
          cx={slotWidth / 2}
          cy={slotHeight / 2}
          r={Math.min(slotWidth, slotHeight) / 2}
          color="#3B82F6"
          style="stroke"
          strokeWidth={24}
        />
      )}
    </Group>
  );
}

function normalizeImageSource(path?: string): string | null {
  if (!path) return null;
  if (path.startsWith('file://') || path.startsWith('content://') || path.startsWith('ph://') || path.startsWith('assets-library://')) {
    return path;
  }
  if (path.startsWith('/')) {
    return `file://${path}`;
  }
  return path;
}

function LayerRenderer({ layer }: { layer: LayerSpec }) {
  const { kind, transform, opacity, payload } = layer;

  // TODO: Implement text, sticker, and shape layers
  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
