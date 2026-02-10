import { create } from 'zustand';
import { ThemeName } from '../theme/tokens';

interface UIState {
  theme: ThemeName;
  language: string;
  isPro: boolean;
  showOnboarding: boolean;

  setTheme: (theme: ThemeName) => void;
  setLanguage: (lang: string) => void;
  setPro: (isPro: boolean) => void;
  completeOnboarding: () => void;
}

export const useUIStore = create<UIState>(set => ({
  theme: 'light',
  language: 'en',
  isPro: false,
  showOnboarding: true,

  setTheme: theme => set({ theme }),
  setLanguage: lang => set({ language: lang }),
  setPro: isPro => set({ isPro }),
  completeOnboarding: () => set({ showOnboarding: false }),
}));
