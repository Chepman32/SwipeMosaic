import { useMemo } from 'react';
import { useUIStore } from '../state/uiStore';
import { themes } from './tokens';

export function useAppTheme() {
  const themeName = useUIStore(state => state.theme);
  const theme = useMemo(() => themes[themeName], [themeName]);
  const isDark = themeName === 'dark';

  return { themeName, theme, isDark };
}

