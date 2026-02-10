import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  Modal,
  Pressable,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useUIStore } from '../../state/uiStore';
import { ThemeName } from '../../theme/tokens';
import { useAppTheme } from '../../theme/useAppTheme';
import { triggerLightHaptic } from '../../utils/haptics';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

export default function SettingsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const {
    theme,
    setTheme,
    isPro,
    exportFormat,
    setExportFormat,
    hapticsEnabled,
    setHapticsEnabled,
  } = useUIStore();
  const { theme: appTheme } = useAppTheme();
  const [isFormatModalVisible, setIsFormatModalVisible] = useState(false);

  const themes: ThemeName[] = ['light', 'dark', 'solar', 'mono'];

  const handleRemoveAllProjects = () => {
    triggerLightHaptic(hapticsEnabled);
    Alert.alert(
      'Remove all projects?',
      'This will permanently delete all your collages.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove all',
          style: 'destructive',
          onPress: async () => {
            try {
              const ProjectService = (await import('../../services/ProjectService')).default;
              const success = await ProjectService.deleteAllProjects();
              if (success) {
                Alert.alert('Done', 'All projects were removed.');
                navigation.goBack();
              } else {
                Alert.alert('Error', 'Failed to remove all projects.');
              }
            } catch (error) {
              console.error('Remove all projects failed:', error);
              Alert.alert('Error', 'Failed to remove all projects.');
            }
          },
        },
      ],
    );
  };

  const handleSelectFormat = () => {
    triggerLightHaptic(hapticsEnabled);
    setIsFormatModalVisible(true);
  };

  const handlePickFormat = (format: 'jpeg' | 'png' | 'heic') => {
    triggerLightHaptic(hapticsEnabled);
    setExportFormat(format);
    setIsFormatModalVisible(false);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: appTheme.colors.surface }]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: appTheme.colors.bg,
            borderBottomColor: appTheme.colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            triggerLightHaptic(hapticsEnabled);
            navigation.goBack();
          }}
        >
          <Text style={[styles.backButton, { color: appTheme.colors.primary }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: appTheme.colors.text }]}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <View style={[styles.section, { backgroundColor: appTheme.colors.bg }]}>
          <Text style={[styles.sectionTitle, { color: appTheme.colors.text }]}>
            Appearance
          </Text>

          <View style={styles.themeGrid}>
            {themes.map(t => (
              <TouchableOpacity
                key={t}
                style={[
                  styles.themeButton,
                  { backgroundColor: appTheme.colors.surfaceAlt },
                  theme === t && [
                    styles.themeButtonActive,
                    { backgroundColor: appTheme.colors.primary },
                  ],
                ]}
                onPress={() => {
                  triggerLightHaptic(hapticsEnabled);
                  setTheme(t);
                }}
              >
                <Text
                  style={[
                    styles.themeText,
                    { color: theme === t ? appTheme.colors.bg : appTheme.colors.textMuted },
                  ]}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.settingRow, { borderBottomColor: appTheme.colors.surfaceAlt }]}>
            <Text style={[styles.settingLabel, { color: appTheme.colors.text }]}>
              Haptics
            </Text>
            <Switch
              value={hapticsEnabled}
              onValueChange={value => {
                setHapticsEnabled(value);
                triggerLightHaptic(value);
              }}
              trackColor={{
                false: appTheme.colors.border,
                true: appTheme.colors.primaryAlt,
              }}
              thumbColor={hapticsEnabled ? appTheme.colors.primary : appTheme.colors.bg}
            />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: appTheme.colors.bg }]}>
          <Text style={[styles.sectionTitle, { color: appTheme.colors.text }]}>Export</Text>
          <TouchableOpacity
            style={[styles.settingRow, { borderBottomColor: appTheme.colors.surfaceAlt }]}
            onPress={handleSelectFormat}
          >
            <Text style={[styles.settingLabel, { color: appTheme.colors.text }]}>
              Default Format
            </Text>
            <Text style={[styles.settingValue, { color: appTheme.colors.textMuted }]}>
              {exportFormat.toUpperCase()}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: appTheme.colors.bg }]}>
          <Text style={[styles.sectionTitle, { color: appTheme.colors.text }]}>Pro Features</Text>
          <View style={[styles.proCard, { backgroundColor: appTheme.colors.surfaceAlt }]}>
            <Text style={[styles.proStatus, { color: appTheme.colors.primary }]}>
              {isPro ? '✓ Pro Active' : 'Free Version'}
            </Text>
            {!isPro && (
              <TouchableOpacity
                style={[
                  styles.upgradeButton,
                  { backgroundColor: appTheme.colors.primary },
                ]}
                onPress={() => {
                  triggerLightHaptic(hapticsEnabled);
                  navigation.navigate('Paywall');
                }}
              >
                <Text style={styles.upgradeText}>Upgrade to Pro</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: appTheme.colors.bg }]}>
          <Text style={[styles.sectionTitle, { color: appTheme.colors.text }]}>About</Text>
          <View style={[styles.settingRow, { borderBottomColor: appTheme.colors.surfaceAlt }]}>
            <Text style={[styles.settingLabel, { color: appTheme.colors.text }]}>Version</Text>
            <Text style={[styles.settingValue, { color: appTheme.colors.textMuted }]}>1.0.0</Text>
          </View>
          <TouchableOpacity
            style={[styles.settingRow, { borderBottomColor: appTheme.colors.surfaceAlt }]}
          >
            <Text style={[styles.settingLabel, { color: appTheme.colors.text }]}>
              Privacy Policy
            </Text>
            <Text style={[styles.settingValue, { color: appTheme.colors.textMuted }]}>→</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: appTheme.colors.bg }]}>
          <Text style={[styles.sectionTitle, { color: appTheme.colors.text }]}>Data</Text>
          <TouchableOpacity
            style={[
              styles.removeAllButton,
              {
                backgroundColor: appTheme.colors.danger,
              },
            ]}
            onPress={handleRemoveAllProjects}
          >
            <Text style={[styles.removeAllButtonText, { color: appTheme.colors.bg }]}>
              Remove all projects
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={isFormatModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsFormatModalVisible(false)}
      >
        <Pressable
          style={[styles.formatModalOverlay, { backgroundColor: appTheme.colors.overlay }]}
          onPress={() => {
            triggerLightHaptic(hapticsEnabled);
            setIsFormatModalVisible(false);
          }}
        >
          <Pressable
            style={[
              styles.formatModalCard,
              {
                backgroundColor: appTheme.colors.bg,
                borderColor: appTheme.colors.border,
              },
            ]}
            onPress={() => {}}
          >
            <Text style={[styles.formatModalTitle, { color: appTheme.colors.text }]}>
              Default Format
            </Text>
            <Text style={[styles.formatModalSubtitle, { color: appTheme.colors.textMuted }]}>
              Select export format
            </Text>

            <View style={[styles.formatOptions, { borderTopColor: appTheme.colors.border }]}>
              {(['jpeg', 'png', 'heic'] as const).map(format => {
                const isSelected = exportFormat === format;
                return (
                  <TouchableOpacity
                    key={format}
                    style={[styles.formatOption, { borderBottomColor: appTheme.colors.border }]}
                    onPress={() => handlePickFormat(format)}
                  >
                    <Text
                      style={[
                        styles.formatOptionText,
                        { color: isSelected ? appTheme.colors.primary : appTheme.colors.text },
                      ]}
                    >
                      {format.toUpperCase()}
                    </Text>
                    {isSelected ? (
                      <Text style={[styles.formatOptionCheck, { color: appTheme.colors.primary }]}>
                        ✓
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.formatCancelButton, { borderTopColor: appTheme.colors.border }]}
              onPress={() => {
                triggerLightHaptic(hapticsEnabled);
                setIsFormatModalVisible(false);
              }}
            >
              <Text style={[styles.formatCancelText, { color: appTheme.colors.textMuted }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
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
  content: {
    flex: 1,
  },
  section: {
    padding: 24,
    backgroundColor: '#FFFFFF',
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  themeButton: {
    flex: 1,
    minWidth: '45%',
    margin: 4,
    paddingVertical: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    alignItems: 'center',
  },
  themeButtonActive: {
    backgroundColor: '#3B82F6',
  },
  themeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingLabel: {
    fontSize: 16,
    color: '#111827',
  },
  settingValue: {
    fontSize: 16,
    color: '#6B7280',
  },
  proCard: {
    padding: 16,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    alignItems: 'center',
  },
  proStatus: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
    marginBottom: 12,
  },
  upgradeButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  upgradeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  removeAllButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  removeAllButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B91C1C',
  },
  formatModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  formatModalCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  formatModalTitle: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    paddingTop: 24,
  },
  formatModalSubtitle: {
    fontSize: 18,
    textAlign: 'center',
    paddingTop: 6,
    paddingBottom: 20,
  },
  formatOptions: {
    borderTopWidth: 1,
  },
  formatOption: {
    minHeight: 64,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 8,
  },
  formatOptionText: {
    fontSize: 24,
    fontWeight: '500',
  },
  formatOptionCheck: {
    fontSize: 22,
    fontWeight: '700',
  },
  formatCancelButton: {
    minHeight: 64,
    justifyContent: 'center',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  formatCancelText: {
    fontSize: 22,
    fontWeight: '600',
  },
});
