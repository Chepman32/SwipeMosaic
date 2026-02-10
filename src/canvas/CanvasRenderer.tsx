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
} from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';
import { CollageProject, SlotSpec, LayerSpec } from '../types/project';

interface CanvasRendererProps {
  project: CollageProject;
  width: number;
  height: number;
  scale?: number;
}

export default function CanvasRenderer({
  project,
  width,
  height,
  scale = 1,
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
            <SlotRenderer key={slot.id} slot={slot} canvas={canvas} />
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
  canvas,
}: {
  slot: SlotSpec;
  canvas: CollageProject['canvas'];
}) {
  const { widthPx, heightPx, spacingPx } = canvas;
  const { shape, transform, media, border, shadow, clipContent } = slot;

  // Calculate slot dimensions based on canvas and spacing
  const slotWidth = (widthPx - spacingPx * 3) / 3; // Assuming 3x3 grid for now
  const slotHeight = (heightPx - spacingPx * 3) / 3;

  // Calculate position from normalized coordinates
  const x = transform.x * widthPx + spacingPx;
  const y = transform.y * heightPx + spacingPx;

  const image = useImage(media?.path);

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
        >
          <Paint style="fill" />
        </RoundedRect>
      )}

      {/* Slot shape with media */}
      {shape.type === 'rect' && (
        <>
          {media && image && (
            <RoundedRect
              x={0}
              y={0}
              width={slotWidth}
              height={slotHeight}
              r={shape.rx}
            >
              <Image
                image={image}
                x={0}
                y={0}
                width={slotWidth}
                height={slotHeight}
                fit="cover"
              />
            </RoundedRect>
          )}
          {!media && (
            <RoundedRect
              x={0}
              y={0}
              width={slotWidth}
              height={slotHeight}
              r={shape.rx}
              color="#F3F4F6"
            />
          )}
        </>
      )}

      {shape.type === 'circle' && (
        <>
          {media && image ? (
            <Circle cx={slotWidth / 2} cy={slotHeight / 2} r={slotWidth / 2}>
              <Image
                image={image}
                x={0}
                y={0}
                width={slotWidth}
                height={slotHeight}
                fit="cover"
              />
            </Circle>
          ) : (
            <Circle
              cx={slotWidth / 2}
              cy={slotHeight / 2}
              r={slotWidth / 2}
              color="#F3F4F6"
            />
          )}
        </>
      )}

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
    </Group>
  );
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
