// Color matrix presets for image effects (4x5 matrix = 20 values)

export const BW_MATRIX: number[] = [
  0.2126, 0.2126, 0.2126, 0, 0, 0.7152, 0.7152, 0.7152, 0, 0, 0.0722, 0.0722,
  0.0722, 0, 0, 0, 0, 0, 1, 0,
];

export const SEPIA_MATRIX: number[] = [
  0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131, 0,
  0, 0, 0, 0, 1, 0,
];

export const VINTAGE_MATRIX: number[] = [
  0.6, 0.3, 0.1, 0, 20, 0.2, 0.5, 0.1, 0, 20, 0.2, 0.3, 0.4, 0, 20, 0, 0, 0, 1,
  0,
];

export const COOL_MATRIX: number[] = [
  0.9, 0, 0, 0, 0, 0, 0.95, 0, 0, 0, 0, 0, 1.1, 0, 0, 0, 0, 0, 1, 0,
];

export const WARM_MATRIX: number[] = [
  1.1, 0, 0, 0, 0, 0, 1.0, 0, 0, 0, 0, 0, 0.9, 0, 0, 0, 0, 0, 1, 0,
];

export const CLARENDON_MATRIX: number[] = [
  1.2, 0, 0, 0, -10, 0, 1.15, 0, 0, -10, 0, 0, 1.1, 0, -10, 0, 0, 0, 1, 0,
];

export const LARK_MATRIX: number[] = [
  1.0, 0, 0, 0, 5, 0, 1.05, 0, 0, 5, 0, 0, 1.1, 0, 10, 0, 0, 0, 1, 0,
];

export const LUDWIG_MATRIX: number[] = [
  1.05, 0, 0, 0, 10, 0, 1.0, 0, 0, 5, 0, 0, 0.95, 0, 0, 0, 0, 0, 1, 0,
];

export const LOFI_MATRIX: number[] = [
  1.5, 0, 0, 0, -20, 0, 1.3, 0, 0, -20, 0, 0, 1.2, 0, -20, 0, 0, 0, 1, 0,
];

export const SIERRA_MATRIX: number[] = [
  1.1, 0, 0, 0, 0, 0, 1.05, 0, 0, 0, 0, 0, 0.95, 0, 0, 0, 0, 0, 1, 0,
];

export const INKWELL_MATRIX = BW_MATRIX;

export const RISE_MATRIX: number[] = [
  1.05, 0, 0, 0, 15, 0, 1.05, 0, 0, 10, 0, 0, 1.0, 0, 5, 0, 0, 0, 1, 0,
];

export const PRESETS: Record<string, number[]> = {
  bw: BW_MATRIX,
  sepia: SEPIA_MATRIX,
  vintage: VINTAGE_MATRIX,
  cool: COOL_MATRIX,
  warm: WARM_MATRIX,
  clarendon: CLARENDON_MATRIX,
  lark: LARK_MATRIX,
  ludwig: LUDWIG_MATRIX,
  lofi: LOFI_MATRIX,
  sierra: SIERRA_MATRIX,
  inkwell: INKWELL_MATRIX,
  rise: RISE_MATRIX,
};
