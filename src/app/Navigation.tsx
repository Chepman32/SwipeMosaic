import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/Splash/SplashScreen';
import OnboardingScreen from '../screens/Onboarding/OnboardingScreen';
import GalleryScreen from '../screens/Gallery/GalleryScreen';
import TemplatesScreen from '../screens/Templates/TemplatesScreen';
import ExportScreen from '../screens/Export/ExportScreen';
import SettingsScreen from '../screens/Settings/SettingsScreen';
import PaywallScreen from '../screens/Paywall/PaywallScreen';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Gallery: undefined;
  Templates: undefined;
  Editor: { projectId?: string; templateId?: string };
  Export: { projectId: string };
  Settings: undefined;
  Paywall: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Gallery" component={GalleryScreen} />
        <Stack.Screen name="Templates" component={TemplatesScreen} />
        <Stack.Screen
          name="Editor"
          getComponent={() => require('../screens/Editor/EditorScreen').default}
        />
        <Stack.Screen name="Export" component={ExportScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen
          name="Paywall"
          component={PaywallScreen}
          options={{ presentation: 'modal' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
