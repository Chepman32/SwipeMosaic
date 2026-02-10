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

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Export'>;
type ExportRouteProp = RouteProp<RootStackParamList, 'Export'>;

export default function ExportScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ExportRouteProp>();
  const [format, setFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [quality, setQuality] = useState(90);

  const handleExport = async () => {
    // Export logic will be implemented with Skia
    Alert.alert('Success', 'Collage saved to Photos!', [
      { text: 'OK', onPress: () => navigation.navigate('Gallery') },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Export</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.preview}>
        <View style={styles.previewBox}>
          <Text style={styles.previewText}>Preview</Text>
        </View>
      </View>

      <View style={styles.options}>
        <Text style={styles.sectionTitle}>Format</Text>
        <View style={styles.formatRow}>
          <TouchableOpacity
            style={[
              styles.formatButton,
              format === 'jpeg' && styles.formatButtonActive,
            ]}
            onPress={() => setFormat('jpeg')}
          >
            <Text
              style={[
                styles.formatText,
                format === 'jpeg' && styles.formatTextActive,
              ]}
            >
              JPEG
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.formatButton,
              format === 'png' && styles.formatButtonActive,
            ]}
            onPress={() => setFormat('png')}
          >
            <Text
              style={[
                styles.formatText,
                format === 'png' && styles.formatTextActive,
              ]}
            >
              PNG
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Quality: {quality}%</Text>
        <View style={styles.qualityInfo}>
          <Text style={styles.qualityText}>Size: 3000 × 3000 px</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.exportButton} onPress={handleExport}>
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
