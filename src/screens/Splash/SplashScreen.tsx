import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useUIStore } from '../../state/uiStore';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

export default function SplashScreen() {
  const navigation = useNavigation<NavigationProp>();
  const showOnboarding = useUIStore(state => state.showOnboarding);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (showOnboarding) {
        navigation.replace('Onboarding');
      } else {
        navigation.replace('Gallery');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigation, showOnboarding]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>SwipeMosaic</Text>
      <Text style={styles.tagline}>Create Beautiful Collages</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  tagline: {
    fontSize: 18,
    color: '#E0E7FF',
  },
});
