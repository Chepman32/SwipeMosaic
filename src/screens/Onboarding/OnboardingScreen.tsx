import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useUIStore } from '../../state/uiStore';
import { useAppTheme } from '../../theme/useAppTheme';
import { triggerLightHaptic } from '../../utils/haptics';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Onboarding'
>;

const { width } = Dimensions.get('window');

const STEPS = [
  {
    title: 'Create Stunning Collages',
    description:
      'Choose from beautiful templates and customize them with your photos',
  },
  {
    title: 'Gesture-Based Editing',
    description: 'Swipe, pinch, and drag to create your perfect layout',
  },
  {
    title: '100% Offline & Private',
    description: 'All your photos stay on your device. No cloud, no tracking.',
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const completeOnboarding = useUIStore(state => state.completeOnboarding);
  const hapticsEnabled = useUIStore(state => state.hapticsEnabled);
  const { theme } = useAppTheme();
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    triggerLightHaptic(hapticsEnabled);
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
      navigation.replace('Gallery');
    }
  };

  const handleSkip = () => {
    triggerLightHaptic(hapticsEnabled);
    completeOnboarding();
    navigation.replace('Gallery');
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
      <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
        <Text style={[styles.skipText, { color: theme.colors.textMuted }]}>Skip</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <View
          style={[styles.illustration, { backgroundColor: theme.colors.surfaceAlt }]}
        >
          <Text style={styles.illustrationText}>📸</Text>
        </View>

        <Text style={[styles.title, { color: theme.colors.text }]}>
          {STEPS[currentStep].title}
        </Text>
        <Text style={[styles.description, { color: theme.colors.textMuted }]}>
          {STEPS[currentStep].description}
        </Text>

        <View style={styles.pagination}>
          {STEPS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                { backgroundColor: theme.colors.border },
                index === currentStep && [
                  styles.dotActive,
                  { backgroundColor: theme.colors.primary },
                ],
              ]}
            />
          ))}
        </View>
      </View>

      <TouchableOpacity
        style={[styles.nextButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleNext}
      >
        <Text style={styles.nextText}>
          {currentStep === STEPS.length - 1 ? 'Get Started' : 'Next'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
  },
  skipText: {
    fontSize: 16,
    color: '#6B7280',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  illustration: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 48,
  },
  illustrationText: {
    fontSize: 80,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  pagination: {
    flexDirection: 'row',
    marginTop: 48,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#3B82F6',
    width: 24,
  },
  nextButton: {
    margin: 24,
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
