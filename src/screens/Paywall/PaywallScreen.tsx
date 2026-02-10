import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useUIStore } from '../../state/uiStore';
import { useAppTheme } from '../../theme/useAppTheme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Paywall'>;

const FEATURES = [
  {
    icon: '✨',
    title: 'No Watermark',
    description: 'Export clean, professional collages',
  },
  {
    icon: '🎨',
    title: 'All Templates',
    description: 'Access to 50+ premium templates',
  },
  {
    icon: '🔤',
    title: 'Premium Fonts',
    description: 'Beautiful typography options',
  },
  {
    icon: '📐',
    title: '8K Export',
    description: 'Ultra high-resolution exports',
  },
  {
    icon: '🎭',
    title: 'Advanced Effects',
    description: 'Professional filters and presets',
  },
  {
    icon: '⭐',
    title: 'Exclusive Stickers',
    description: 'Premium sticker packs',
  },
];

export default function PaywallScreen() {
  const navigation = useNavigation<NavigationProp>();
  const setPro = useUIStore(state => state.setPro);
  const { theme } = useAppTheme();

  const handlePurchase = async () => {
    // IAP logic will be implemented
    setPro(true);
    navigation.goBack();
  };

  const handleRestore = async () => {
    // Restore purchases logic
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.bg }]}
    >
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={[styles.closeText, { color: theme.colors.textMuted }]}>✕</Text>
      </TouchableOpacity>

      <ScrollView style={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.heroIcon}>✨</Text>
          <Text style={[styles.heroTitle, { color: theme.colors.text }]}>Unlock Pro</Text>
          <Text style={[styles.heroSubtitle, { color: theme.colors.textMuted }]}>
            Get the complete SwipeMosaic experience
          </Text>
        </View>

        <View style={styles.features}>
          {FEATURES.map((feature, index) => (
            <View
              key={index}
              style={[styles.featureRow, { borderBottomColor: theme.colors.surfaceAlt }]}
            >
              <Text style={styles.featureIcon}>{feature.icon}</Text>
              <View style={styles.featureText}>
                <Text style={[styles.featureTitle, { color: theme.colors.text }]}>
                  {feature.title}
                </Text>
                <Text style={[styles.featureDescription, { color: theme.colors.textMuted }]}>
                  {feature.description}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.pricing}>
          <View style={[styles.priceCard, { backgroundColor: theme.colors.surfaceAlt }]}>
            <Text style={[styles.priceAmount, { color: theme.colors.primary }]}>$9.99</Text>
            <Text style={[styles.priceLabel, { color: theme.colors.text }]}>
              One-time purchase
            </Text>
            <Text style={[styles.priceSubtext, { color: theme.colors.textMuted }]}>
              Lifetime access • No subscription
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
        <TouchableOpacity
          style={[styles.purchaseButton, { backgroundColor: theme.colors.primary }]}
          onPress={handlePurchase}
        >
          <Text style={styles.purchaseText}>Get Pro Now</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.restoreButton} onPress={handleRestore}>
          <Text style={[styles.restoreText, { color: theme.colors.textMuted }]}>
            Restore Purchases
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 24,
    zIndex: 10,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 24,
    color: '#6B7280',
  },
  content: {
    flex: 1,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
  },
  heroIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },
  features: {
    paddingHorizontal: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  featureIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  pricing: {
    padding: 24,
    marginTop: 24,
  },
  priceCard: {
    backgroundColor: '#EFF6FF',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
  },
  priceAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#3B82F6',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  priceSubtext: {
    fontSize: 14,
    color: '#6B7280',
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  purchaseButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  purchaseText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  restoreButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  restoreText: {
    fontSize: 14,
    color: '#6B7280',
  },
});
