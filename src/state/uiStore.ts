import { create } from 'zustand';
import { ThemeName } from '../theme/tokens';

export type ExportFormat = 'jpeg' | 'png' | 'heic';

interface UIState {
  theme: ThemeName;
  language: string;
  isPro: boolean;
  showOnboarding: boolean;
  exportFormat: ExportFormat;
  hapticsEnabled: boolean;

  setTheme: (theme: ThemeName) => void;
  setLanguage: (lang: string) => void;
  setPro: (isPro: boolean) => void;
  setExportFormat: (format: ExportFormat) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  completeOnboarding: () => void;
}

export const useUIStore = create<UIState>(set => ({
  theme: 'light',
  language: 'en',
  isPro: false,
  showOnboarding: true,
  exportFormat: 'jpeg',
  hapticsEnabled: true,

  setTheme: theme => set({ theme }),
  setLanguage: lang => set({ language: lang }),
  setPro: isPro => set({ isPro }),
  setExportFormat: exportFormat => set({ exportFormat }),
  setHapticsEnabled: hapticsEnabled => set({ hapticsEnabled }),
  completeOnboarding: () => set({ showOnboarding: false }),
}));
