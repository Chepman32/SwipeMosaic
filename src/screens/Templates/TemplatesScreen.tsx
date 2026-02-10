import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  DimensionValue,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useAppTheme } from '../../theme/useAppTheme';

type NavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Templates'
>;

interface Template {
  id: string;
  name: string;
  gridSize: string;
}

const TEMPLATES: Template[] = [
  { id: '2x2', name: '2×2 Classic', gridSize: '2×2' },
  { id: '3x3', name: '3×3 Rounded', gridSize: '3×3' },
  { id: '1x2', name: '1×2 Vertical', gridSize: '1×2' },
  { id: '2x3', name: '2×3 Grid', gridSize: '2×3' },
  { id: 'heart', name: 'Heart Shape', gridSize: 'Special' },
  { id: 'circle', name: 'Circles', gridSize: 'Special' },
];

export default function TemplatesScreen() {
  const { theme } = useAppTheme();
  const navigation = useNavigation<NavigationProp>();

  const handleSelectTemplate = (templateId: string) => {
    navigation.navigate('Editor', { templateId });
  };

  const renderTemplate = ({ item }: { item: Template }) => (
    <TouchableOpacity
      style={[styles.templateCard, { backgroundColor: theme.colors.bg }]}
      onPress={() => handleSelectTemplate(item.id)}
    >
      <View
        style={[
          styles.templatePreview,
          { backgroundColor: theme.colors.surfaceAlt },
        ]}
      >
        <TemplatePreview templateId={item.id} />
      </View>
      <Text style={[styles.templateName, { color: theme.colors.text }]}>
        {item.name}
      </Text>
      <Text style={[styles.templateGrid, { color: theme.colors.textMuted }]}>
        {item.gridSize}
      </Text>
    </TouchableOpacity>
  );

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
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Choose Template
        </Text>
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

type PreviewShape = {
  key: string;
  left: DimensionValue;
  top: DimensionValue;
  width: DimensionValue;
  height: DimensionValue;
  radius?: number;
};

function gridPreview(rows: number, cols: number, radius: number = 8): PreviewShape[] {
  const outerPad = 8;
  const gap = 6;
  const full = 100 - outerPad * 2;
  const cellW = (full - gap * (cols - 1)) / cols;
  const cellH = (full - gap * (rows - 1)) / rows;
  const cells: PreviewShape[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      cells.push({
        key: `${row}-${col}`,
        left: `${outerPad + col * (cellW + gap)}%`,
        top: `${outerPad + row * (cellH + gap)}%`,
        width: `${cellW}%`,
        height: `${cellH}%`,
        radius,
      });
    }
  }

  return cells;
}

function getTemplatePreviewShapes(templateId: string): PreviewShape[] {
  switch (templateId) {
    case '2x2':
      return gridPreview(2, 2, 10);
    case '3x3':
      return gridPreview(3, 3, 7);
    case '1x2':
      return gridPreview(2, 1, 10);
    case '2x3':
      return gridPreview(3, 2, 8);
    case 'heart':
      return [
        { key: 'h1', left: '18%', top: '9%', width: '28%', height: '28%', radius: 999 },
        { key: 'h2', left: '54%', top: '9%', width: '28%', height: '28%', radius: 999 },
        { key: 'h3', left: '10%', top: '31%', width: '80%', height: '23%', radius: 9 },
        { key: 'h4', left: '21%', top: '54%', width: '58%', height: '21%', radius: 9 },
        { key: 'h5', left: '37%', top: '75%', width: '26%', height: '16%', radius: 9 },
      ];
    case 'circle':
      return [
        { key: 'c1', left: '29%', top: '29%', width: '42%', height: '42%', radius: 999 },
        { key: 'c2', left: '8%', top: '8%', width: '28%', height: '28%', radius: 999 },
        { key: 'c3', left: '64%', top: '8%', width: '28%', height: '28%', radius: 999 },
        { key: 'c4', left: '8%', top: '64%', width: '28%', height: '28%', radius: 999 },
        { key: 'c5', left: '64%', top: '64%', width: '28%', height: '28%', radius: 999 },
      ];
    default:
      return gridPreview(2, 2, 10);
  }
}

function TemplatePreview({ templateId }: { templateId: string }) {
  const { theme } = useAppTheme();
  const shapes = getTemplatePreviewShapes(templateId);

  return (
    <View
      style={[
        styles.previewCanvas,
        { backgroundColor: theme.colors.surface },
      ]}
    >
      {shapes.map(shape => (
        <View
          key={shape.key}
          style={[
            styles.previewCell,
            {
              left: shape.left,
              top: shape.top,
              width: shape.width,
              height: shape.height,
              borderRadius: shape.radius ?? 8,
              backgroundColor: theme.colors.border,
            },
          ]}
        />
      ))}
    </View>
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
    overflow: 'hidden',
    marginBottom: 12,
  },
  previewCanvas: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#F8FAFC',
  },
  previewCell: {
    position: 'absolute',
    backgroundColor: '#CBD5E1',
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
