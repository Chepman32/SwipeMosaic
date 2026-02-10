import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useAppTheme } from '../../theme/useAppTheme';
import { useUIStore } from '../../state/uiStore';
import { triggerLightHaptic } from '../../utils/haptics';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Export'>;
type ExportRouteProp = RouteProp<RootStackParamList, 'Export'>;

export default function ExportScreen() {
  const { theme } = useAppTheme();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ExportRouteProp>();
  const exportFormat = useUIStore(state => state.exportFormat);
  const hapticsEnabled = useUIStore(state => state.hapticsEnabled);
  const [format, setFormat] = useState<'jpeg' | 'png' | 'heic'>(exportFormat);
  const quality = 100;

  const handleExport = async () => {
    triggerLightHaptic(hapticsEnabled);
    // Export logic will be implemented with Skia
    Alert.alert('Success', 'Collage saved to Photos!', [
      { text: 'OK', onPress: () => navigation.navigate('Gallery') },
    ]);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.surface }]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.colors.bg,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backButton, { color: theme.colors.primary }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.colors.text }]}>Export</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.preview}>
        <View
          style={[
            styles.previewBox,
            {
              backgroundColor: theme.colors.bg,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.previewText, { color: theme.colors.textMuted }]}>
            Preview
          </Text>
        </View>
      </View>

      <View style={styles.options}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Format
        </Text>
        <View style={styles.formatRow}>
          <TouchableOpacity
            style={[
              styles.formatButton,
              { backgroundColor: theme.colors.surfaceAlt },
              format === 'jpeg' && [
                styles.formatButtonActive,
                { backgroundColor: theme.colors.primary },
              ],
            ]}
            onPress={() => setFormat('jpeg')}
          >
            <Text
              style={[
                styles.formatText,
                { color: theme.colors.textMuted },
                format === 'jpeg' && [styles.formatTextActive, { color: theme.colors.bg }],
              ]}
            >
              JPEG
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.formatButton,
              { backgroundColor: theme.colors.surfaceAlt },
              format === 'png' && [
                styles.formatButtonActive,
                { backgroundColor: theme.colors.primary },
              ],
            ]}
            onPress={() => setFormat('png')}
          >
            <Text
              style={[
                styles.formatText,
                { color: theme.colors.textMuted },
                format === 'png' && [styles.formatTextActive, { color: theme.colors.bg }],
              ]}
            >
              PNG
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.formatButton,
              { backgroundColor: theme.colors.surfaceAlt },
              format === 'heic' && [
                styles.formatButtonActive,
                { backgroundColor: theme.colors.primary },
              ],
            ]}
            onPress={() => setFormat('heic')}
          >
            <Text
              style={[
                styles.formatText,
                { color: theme.colors.textMuted },
                format === 'heic' && [styles.formatTextActive, { color: theme.colors.bg }],
              ]}
            >
              HEIC
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Quality: {quality}%
        </Text>
        <View style={[styles.qualityInfo, { backgroundColor: theme.colors.surfaceAlt }]}>
          <Text style={[styles.qualityText, { color: theme.colors.textMuted }]}>
            Size: 3000 × 3000 px
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.exportButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleExport}
      >
        <Text style={styles.exportButtonText}>Save to Photos</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    fontSize: 28,
    color: '#3B82F6',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  placeholder: {
    width: 28,
  },
  preview: {
    padding: 24,
  },
  previewBox: {
    aspectRatio: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  previewText: {
    fontSize: 18,
    color: '#6B7280',
  },
  options: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  formatRow: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  formatButton: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  formatButtonActive: {
    backgroundColor: '#3B82F6',
  },
  formatText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  formatTextActive: {
    color: '#FFFFFF',
  },
  qualityInfo: {
    padding: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  qualityText: {
    fontSize: 14,
    color: '#6B7280',
  },
  exportButton: {
    margin: 24,
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  exportButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
