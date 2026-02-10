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
  panningSlotId?: string | null;
  panDelta?: { x: number; y: number } | null;
}

export default function CanvasRenderer({
  project,
  width,
  height,
  scale = 1,
  selectedSlotId = null,
  panningSlotId = null,
  panDelta = null,
}: CanvasRendererProps) {
  const { canvas, slots, layers } = project;

  // Calculate scale to fit canvas in viewport
  const scaleX = width / canvas.widthPx;
  const scaleY = height / canvas.heightPx;
  const canvasScale = Math.min(scaleX, scaleY) * scale;

  const scaledWidth = canvas.widthPx * canvasScale;
  const scaledHeight = canvas.heightPx * canvasScale;
  const paddingPx = Math.max(0, canvas.paddingPx ?? 0);
  const contentScaleX = Math.max(0.01, (canvas.widthPx - paddingPx * 2) / canvas.widthPx);
  const contentScaleY = Math.max(0.01, (canvas.heightPx - paddingPx * 2) / canvas.heightPx);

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

          <Group
            transform={[
              { translateX: paddingPx },
              { translateY: paddingPx },
              { scaleX: contentScaleX },
              { scaleY: contentScaleY },
            ]}
          >
            {/* Slots */}
            {slots.map(slot => (
              <SlotRenderer
                key={slot.id}
                slot={slot}
                canvas={canvas}
                isSelected={slot.id === selectedSlotId}
                panDelta={slot.id === panningSlotId ? panDelta : null}
              />
            ))}

            {/* Layers */}
            {layers
              .sort((a, b) => a.z - b.z)
              .map(layer => (
                <LayerRenderer key={layer.id} layer={layer} />
              ))}
          </Group>
        </Group>
      </Canvas>
    </View>
  );
}

function CanvasBackground({ canvas }: { canvas: CollageProject['canvas'] }) {
  const { widthPx, heightPx, background } = canvas;
  const borderWidth = canvas.border?.widthPx ?? 0;
  const borderColor = canvas.border?.color ?? '#FFFFFF';
  const cornerRadius = Math.max(0, canvas.cornerRadiusPx ?? 0);
  const paddingPx = Math.max(0, canvas.paddingPx ?? 0);
  const borderX = paddingPx + borderWidth / 2;
  const borderY = paddingPx + borderWidth / 2;
  const borderInnerWidth = Math.max(1, widthPx - paddingPx * 2 - borderWidth);
  const borderInnerHeight = Math.max(1, heightPx - paddingPx * 2 - borderWidth);

  if (background.type === 'color') {
    return (
      <>
        <Rect
          x={0}
          y={0}
          width={widthPx}
          height={heightPx}
          color={background.color}
        />
        {borderWidth > 0 && (
          <RoundedRect
            x={borderX}
            y={borderY}
            width={borderInnerWidth}
            height={borderInnerHeight}
            r={cornerRadius}
            color={borderColor}
            style="stroke"
            strokeWidth={borderWidth}
          />
        )}
      </>
    );
  }

  // TODO: Implement gradient and image backgrounds
  return <Rect x={0} y={0} width={widthPx} height={heightPx} color="#FFFFFF" />;
}

function SlotRenderer({
  slot,
  isSelected,
  panDelta,
}: {
  slot: SlotSpec;
  canvas: CollageProject['canvas'];
  isSelected: boolean;
  panDelta?: { x: number; y: number } | null;
}) {
  const { shape, transform, media, border, shadow, width: slotWidth, height: slotHeight } = slot;

  const x = transform.x;
  const y = transform.y;

  const image = useImage(normalizeImageSource(media?.path));

  // Compute manual cover-fit position with offset
  const imagePos = React.useMemo(() => {
    if (!image || !media) return null;
    const imgW = media.width;
    const imgH = media.height;
    const coverScale = Math.max(slotWidth / imgW, slotHeight / imgH);
    const scaledW = imgW * coverScale;
    const scaledH = imgH * coverScale;
    const baseX = (slotWidth - scaledW) / 2;
    const baseY = (slotHeight - scaledH) / 2;
    const offsetX = slot.mediaOffset?.x ?? 0;
    const offsetY = slot.mediaOffset?.y ?? 0;
    return { baseX, baseY, offsetX, offsetY, scaledW, scaledH };
  }, [image, media, slotWidth, slotHeight, slot.mediaOffset]);

  const clampedImagePos = React.useMemo(() => {
    if (!imagePos) return null;
    const { baseX, baseY, offsetX, offsetY, scaledW, scaledH } = imagePos;
    const dx = panDelta?.x ?? 0;
    const dy = panDelta?.y ?? 0;
    const rawX = baseX + offsetX + dx;
    const rawY = baseY + offsetY + dy;
    const clampedX = Math.max(slotWidth - scaledW, Math.min(0, rawX));
    const clampedY = Math.max(slotHeight - scaledH, Math.min(0, rawY));
    return { x: clampedX, y: clampedY, width: scaledW, height: scaledH };
  }, [imagePos, panDelta, slotWidth, slotHeight]);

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
        {image && clampedImagePos && (
          <Image
            image={image}
            x={clampedImagePos.x}
            y={clampedImagePos.y}
            width={clampedImagePos.width}
            height={clampedImagePos.height}
            fit="fill"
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

      {border && shape.type === 'circle' && (
        <Circle
          cx={slotWidth / 2}
          cy={slotHeight / 2}
          r={Math.min(slotWidth, slotHeight) / 2}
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
