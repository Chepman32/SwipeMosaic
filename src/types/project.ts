export type UUID = string;

export interface CollageProject {
  id: UUID;
  name: string;
  createdAt: number;
  updatedAt: number;
  canvas: CanvasSpec;
  slots: SlotSpec[];
  layers: LayerSpec[];
  history: HistoryEntry[];
  thumbnailPath?: string;
  version: number;
  watermark?: boolean;
}

export interface CanvasSpec {
  widthPx: number;
  heightPx: number;
  background: BackgroundSpec;
  grid?: GridOverlay;
  border?: BorderSpec;
  paddingPx?: number;
  spacingPx: number;
  cornerRadiusPx: number;
  dpi?: number;
}

export type BackgroundSpec =
  | { type: 'color'; color: string }
  | { type: 'gradient'; colors: string[]; angleDeg: number }
  | { type: 'image'; path: string; mode: 'cover' | 'contain' | 'tile' };

export interface SlotSpec {
  id: UUID;
  width: number;
  height: number;
  shape: ShapeSpec;
  transform: Transform2D;
  media?: MediaRef;
  crop?: CropRect;
  mediaOffset?: { x: number; y: number };
  effects?: ImageEffects;
  border?: BorderSpec;
  shadow?: ShadowSpec;
  clipContent: boolean;
}

export type ShapeSpec =
  | { type: 'rect'; rx: number; ry: number }
  | { type: 'circle' }
  | { type: 'path'; d: string };

export interface MediaRef {
  path: string;
  width: number;
  height: number;
  hash: string;
}

export interface Transform2D {
  x: number;
  y: number;
  scale: number;
  rotationDeg: number;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ImageEffects {
  brightness?: number;
  contrast?: number;
  saturation?: number;
  temperature?: number;
  vignette?: number;
  blurPx?: number;
  matrix?: number[];
  preset?: string;
}

export interface LayerSpec {
  id: UUID;
  kind: 'text' | 'sticker' | 'shape';
  z: number;
  transform: Transform2D;
  opacity: number;
  blendMode?: BlendMode;
  payload: TextPayload | StickerPayload | ShapePayload;
  shadow?: ShadowSpec;
}

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay';

export interface TextPayload {
  text: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  align: 'left' | 'center' | 'right';
  style?: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    letterSpacing?: number;
  };
}

export interface StickerPayload {
  assetId: string;
  tint?: string;
}

export interface ShapePayload {
  shape: ShapeSpec;
  fill: string;
  stroke?: BorderSpec;
}

export interface BorderSpec {
  color: string;
  widthPx: number;
}

export interface ShadowSpec {
  color: string;
  blur: number;
  dx: number;
  dy: number;
}

export interface GridOverlay {
  show: boolean;
  type: 'ruleOfThirds' | 'golden' | 'custom';
}

export interface HistoryEntry {
  id: UUID;
  action: string;
  payload: any;
  snapshot?: Partial<CollageProject>;
}
