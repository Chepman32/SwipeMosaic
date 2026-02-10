import { Vibration } from 'react-native';

let hapticFeedbackModule: {
  trigger: (
    type: string,
    options?: { enableVibrateFallback?: boolean; ignoreAndroidSystemSettings?: boolean },
  ) => void;
} | null | undefined;

function getHapticModule() {
  if (hapticFeedbackModule !== undefined) {
    return hapticFeedbackModule;
  }

  try {
    // Optional dependency. If absent, we use vibration fallback.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    hapticFeedbackModule = require('react-native-haptic-feedback');
  } catch {
    hapticFeedbackModule = null;
  }

  return hapticFeedbackModule;
}

export function triggerLightHaptic(enabled: boolean) {
  if (!enabled) return;

  const haptic = getHapticModule();
  if (haptic) {
    haptic.trigger('impactLight', {
      enableVibrateFallback: true,
      ignoreAndroidSystemSettings: false,
    });
    return;
  }

  Vibration.vibrate(10);
}

