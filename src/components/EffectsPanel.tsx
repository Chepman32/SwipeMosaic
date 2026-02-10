import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { ImageEffects } from '../types/project';
import { PRESETS } from '../utils/colorMatrices';

interface EffectsPanelProps {
  currentEffects?: ImageEffects;
  onEffectsChange: (effects: ImageEffects) => void;
}

const PRESET_LIST = [
  { id: 'none', name: 'Original' },
  { id: 'bw', name: 'B&W' },
  { id: 'sepia', name: 'Sepia' },
  { id: 'vintage', name: 'Vintage' },
  { id: 'cool', name: 'Cool' },
  { id: 'warm', name: 'Warm' },
  { id: 'clarendon', name: 'Clarendon' },
  { id: 'lark', name: 'Lark' },
  { id: 'ludwig', name: 'Ludwig' },
  { id: 'lofi', name: 'Lo-Fi' },
  { id: 'sierra', name: 'Sierra' },
  { id: 'inkwell', name: 'Inkwell' },
  { id: 'rise', name: 'Rise' },
];

export default function EffectsPanel({
  currentEffects = {},
  onEffectsChange,
}: EffectsPanelProps) {
  const [selectedPreset, setSelectedPreset] = useState<string>('none');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handlePresetSelect = (presetId: string) => {
    setSelectedPreset(presetId);
    if (presetId === 'none') {
      onEffectsChange({});
    } else {
      onEffectsChange({
        ...currentEffects,
        preset: presetId,
        matrix: PRESETS[presetId],
      });
    }
  };

  const handleSliderChange = (key: keyof ImageEffects, value: number) => {
    onEffectsChange({
      ...currentEffects,
      [key]: value,
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Presets</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.presetsScroll}
      >
        {PRESET_LIST.map(preset => (
          <TouchableOpacity
            key={preset.id}
            style={[
              styles.presetButton,
              selectedPreset === preset.id && styles.presetButtonActive,
            ]}
            onPress={() => handlePresetSelect(preset.id)}
          >
            <View style={styles.presetPreview}>
              <Text style={styles.presetIcon}>🎨</Text>
            </View>
            <Text
              style={[
                styles.presetName,
                selectedPreset === preset.id && styles.presetNameActive,
              ]}
            >
              {preset.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.advancedToggle}
        onPress={() => setShowAdvanced(!showAdvanced)}
      >
        <Text style={styles.advancedToggleText}>
          {showAdvanced ? '▼' : '▶'} Advanced Controls
        </Text>
      </TouchableOpacity>

      {showAdvanced && (
        <View style={styles.advancedControls}>
          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Brightness</Text>
            <Slider
              style={styles.slider}
              minimumValue={-1}
              maximumValue={1}
              value={currentEffects.brightness || 0}
              onValueChange={value => handleSliderChange('brightness', value)}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#E5E7EB"
            />
            <Text style={styles.sliderValue}>
              {((currentEffects.brightness || 0) * 100).toFixed(0)}
            </Text>
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Contrast</Text>
            <Slider
              style={styles.slider}
              minimumValue={-1}
              maximumValue={1}
              value={currentEffects.contrast || 0}
              onValueChange={value => handleSliderChange('contrast', value)}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#E5E7EB"
            />
            <Text style={styles.sliderValue}>
              {((currentEffects.contrast || 0) * 100).toFixed(0)}
            </Text>
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Saturation</Text>
            <Slider
              style={styles.slider}
              minimumValue={-1}
              maximumValue={1}
              value={currentEffects.saturation || 0}
              onValueChange={value => handleSliderChange('saturation', value)}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#E5E7EB"
            />
            <Text style={styles.sliderValue}>
              {((currentEffects.saturation || 0) * 100).toFixed(0)}
            </Text>
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Temperature</Text>
            <Slider
              style={styles.slider}
              minimumValue={-1}
              maximumValue={1}
              value={currentEffects.temperature || 0}
              onValueChange={value => handleSliderChange('temperature', value)}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#E5E7EB"
            />
            <Text style={styles.sliderValue}>
              {((currentEffects.temperature || 0) * 100).toFixed(0)}
            </Text>
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Vignette</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={1}
              value={currentEffects.vignette || 0}
              onValueChange={value => handleSliderChange('vignette', value)}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#E5E7EB"
            />
            <Text style={styles.sliderValue}>
              {((currentEffects.vignette || 0) * 100).toFixed(0)}
            </Text>
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.sliderLabel}>Blur</Text>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={20}
              value={currentEffects.blurPx || 0}
              onValueChange={value => handleSliderChange('blurPx', value)}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#E5E7EB"
            />
            <Text style={styles.sliderValue}>
              {(currentEffects.blurPx || 0).toFixed(0)}
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  presetsScroll: {
    marginBottom: 20,
  },
  presetButton: {
    alignItems: 'center',
    marginRight: 16,
  },
  presetButtonActive: {
    opacity: 1,
  },
  presetPreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetIcon: {
    fontSize: 24,
  },
  presetName: {
    fontSize: 12,
    color: '#6B7280',
  },
  presetNameActive: {
    color: '#3B82F6',
    fontWeight: '600',
  },
  advancedToggle: {
    paddingVertical: 12,
    marginBottom: 12,
  },
  advancedToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  advancedControls: {
    marginTop: 8,
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sliderLabel: {
    width: 100,
    fontSize: 14,
    color: '#111827',
  },
  slider: {
    flex: 1,
    marginHorizontal: 12,
  },
  sliderValue: {
    width: 40,
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'right',
  },
});
