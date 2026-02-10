import { ShadowSpec } from '../types/project';

export interface Theme {
  colors: {
    bg: string;
    surface: string;
    surfaceAlt: string;
    text: string;
    textMuted: string;
    primary: string;
    primaryAlt: string;
    success: string;
    warning: string;
    danger: string;
    border: string;
    overlay: string;
  };
  radius: { xs: number; sm: number; md: number; lg: number; xl: number };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number };
  shadow: { sm: ShadowSpec; md: ShadowSpec; lg: ShadowSpec };
  typography: { h1: number; h2: number; body: number; caption: number };
}

export const lightTheme: Theme = {
  colors: {
    bg: '#FFFFFF',
    surface: '#F9FAFB',
    surfaceAlt: '#F3F4F6',
    text: '#111827',
    textMuted: '#6B7280',
    primary: '#3B82F6',
    primaryAlt: '#2563EB',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    border: '#E5E7EB',
    overlay: 'rgba(0,0,0,0.5)',
  },
  radius: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  shadow: {
    sm: { color: 'rgba(0,0,0,0.1)', blur: 4, dx: 0, dy: 2 },
    md: { color: 'rgba(0,0,0,0.15)', blur: 8, dx: 0, dy: 4 },
    lg: { color: 'rgba(0,0,0,0.2)', blur: 16, dx: 0, dy: 8 },
  },
  typography: { h1: 32, h2: 24, body: 16, caption: 12 },
};

export const darkTheme: Theme = {
  ...lightTheme,
  colors: {
    bg: '#111827',
    surface: '#1F2937',
    surfaceAlt: '#374151',
    text: '#F9FAFB',
    textMuted: '#9CA3AF',
    primary: '#60A5FA',
    primaryAlt: '#3B82F6',
    success: '#34D399',
    warning: '#FBBF24',
    danger: '#F87171',
    border: '#4B5563',
    overlay: 'rgba(0,0,0,0.7)',
  },
};

export const solarTheme: Theme = {
  ...lightTheme,
  colors: {
    bg: '#FEF3C7',
    surface: '#FDE68A',
    surfaceAlt: '#FCD34D',
    text: '#78350F',
    textMuted: '#92400E',
    primary: '#F59E0B',
    primaryAlt: '#D97706',
    success: '#10B981',
    warning: '#EF4444',
    danger: '#DC2626',
    border: '#FCA5A5',
    overlay: 'rgba(120,53,15,0.5)',
  },
};

export const monoTheme: Theme = {
  ...lightTheme,
  colors: {
    bg: '#FAFAFA',
    surface: '#F5F5F5',
    surfaceAlt: '#E5E5E5',
    text: '#171717',
    textMuted: '#737373',
    primary: '#9CA3AF',
    primaryAlt: '#6B7280',
    success: '#525252',
    warning: '#404040',
    danger: '#262626',
    border: '#D4D4D4',
    overlay: 'rgba(0,0,0,0.5)',
  },
};

export type ThemeName = 'light' | 'dark' | 'solar' | 'mono';

export const themes: Record<ThemeName, Theme> = {
  light: lightTheme,
  dark: darkTheme,
  solar: solarTheme,
  mono: monoTheme,
};
