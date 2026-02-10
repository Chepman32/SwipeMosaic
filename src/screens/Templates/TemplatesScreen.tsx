import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Templates'
>;

interface Template {
  id: string;
  name: string;
  icon: string;
  gridSize: string;
}

const TEMPLATES: Template[] = [
  { id: '2x2', name: '2×2 Classic', icon: '▦', gridSize: '2×2' },
  { id: '3x3', name: '3×3 Rounded', icon: '▦', gridSize: '3×3' },
  { id: '1x2', name: '1×2 Vertical', icon: '▥', gridSize: '1×2' },
  { id: '2x3', name: '2×3 Grid', icon: '▦', gridSize: '2×3' },
  { id: 'heart', name: 'Heart Shape', icon: '♥', gridSize: 'Special' },
  { id: 'circle', name: 'Circles', icon: '●', gridSize: 'Special' },
];

export default function TemplatesScreen() {
  const navigation = useNavigation<NavigationProp>();

  const handleSelectTemplate = (templateId: string) => {
    // Create new project with template
    navigation.navigate('Editor', { projectId: undefined });
  };

  const renderTemplate = ({ item }: { item: Template }) => (
    <TouchableOpacity
      style={styles.templateCard}
      onPress={() => handleSelectTemplate(item.id)}
    >
      <View style={styles.templatePreview}>
        <Text style={styles.templateIcon}>{item.icon}</Text>
      </View>
      <Text style={styles.templateName}>{item.name}</Text>
      <Text style={styles.templateGrid}>{item.gridSize}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Choose Template</Text>
        <View style={styles.placeholder} />
      </View>

      <FlatList
        data={TEMPLATES}
        renderItem={renderTemplate}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
      />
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
  list: {
    padding: 16,
  },
  templateCard: {
    flex: 1,
    margin: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  templatePreview: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  templateIcon: {
    fontSize: 64,
    color: '#3B82F6',
  },
  templateName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
    textAlign: 'center',
  },
  templateGrid: {
    fontSize: 12,
    color: '#6B7280',
  },
});
