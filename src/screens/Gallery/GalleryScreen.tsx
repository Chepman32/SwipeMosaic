import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Image,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { CollageProject } from '../../types/project';
import { useAppTheme } from '../../theme/useAppTheme';
const SETTINGS_ICON = require('../../assets/icons/settings.png');

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Gallery'>;

export default function GalleryScreen() {
  const { theme } = useAppTheme();
  const navigation = useNavigation<NavigationProp>();
  const [projects, setProjects] = useState<CollageProject[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadProjects();
    }, []),
  );

  const loadProjects = async () => {
    try {
      const ProjectService = (await import('../../services/ProjectService'))
        .default;
      const loadedProjects = await ProjectService.listProjects();
      setProjects(loadedProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    navigation.navigate('Templates');
  };

  const handleOpenProject = (projectId: string) => {
    navigation.navigate('Editor', { projectId });
  };

  const handleSettings = () => {
    navigation.navigate('Settings');
  };

  const renderProject = ({ item }: { item: CollageProject }) => (
    <TouchableOpacity
      style={[styles.projectCard, { backgroundColor: theme.colors.bg }]}
      onPress={() => handleOpenProject(item.id)}
    >
      <View
        style={[
          styles.projectThumbnail,
          { backgroundColor: theme.colors.surfaceAlt },
        ]}
      >
        <ProjectPreview project={item} />
      </View>
      <Text style={[styles.projectDate, { color: theme.colors.textMuted }]}>
        {new Date(item.updatedAt).toLocaleDateString()}
      </Text>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🎨</Text>
      <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
        No Projects Yet
      </Text>
      <Text style={[styles.emptyDescription, { color: theme.colors.textMuted }]}>
        Create your first collage to get started
      </Text>
      <TouchableOpacity
        style={[styles.createButton, { backgroundColor: theme.colors.primary }]}
        onPress={handleCreateNew}
      >
        <Text style={styles.createButtonText}>Create Collage</Text>
      </TouchableOpacity>
    </View>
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
        <Text style={[styles.title, { color: theme.colors.text }]}>My Collages</Text>
        <TouchableOpacity onPress={handleSettings}>
          <Image source={SETTINGS_ICON} style={styles.settingsIconImage} resizeMode="contain" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={projects}
        renderItem={renderProject}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.list}
        ListEmptyComponent={renderEmpty}
      />

      {projects.length > 0 && (
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: theme.colors.primary }]}
          onPress={handleCreateNew}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

function normalizeImageSource(path?: string): string | null {
  if (!path) return null;
  if (
    path.startsWith('file://') ||
    path.startsWith('content://') ||
    path.startsWith('ph://') ||
    path.startsWith('assets-library://')
  ) {
    return path;
  }
  if (path.startsWith('/')) {
    return `file://${path}`;
  }
  return path;
}

function ProjectPreview({
  project,
}: {
  project: CollageProject;
}) {
  const { theme } = useAppTheme();
  const [size, setSize] = useState(0);
  if (size <= 0) {
    return <View style={styles.previewCanvas} onLayout={e => setSize(e.nativeEvent.layout.width)} />;
  }

  const canvasScale = Math.min(
    size / project.canvas.widthPx,
    size / project.canvas.heightPx,
  );
  const scaledWidth = project.canvas.widthPx * canvasScale;
  const scaledHeight = project.canvas.heightPx * canvasScale;
  const offsetX = (size - scaledWidth) / 2;
  const offsetY = (size - scaledHeight) / 2;
  const paddingPx = Math.max(0, project.canvas.paddingPx ?? 0);
  const contentScaleX = Math.max(
    0.01,
    (project.canvas.widthPx - paddingPx * 2) / project.canvas.widthPx,
  );
  const contentScaleY = Math.max(
    0.01,
    (project.canvas.heightPx - paddingPx * 2) / project.canvas.heightPx,
  );
  const backgroundColor =
    project.canvas.background.type === 'color'
      ? project.canvas.background.color
      : '#FFFFFF';

  return (
    <View
      style={styles.previewCanvas}
      onLayout={e => {
        const nextSize = e.nativeEvent.layout.width;
        if (nextSize > 0 && Math.abs(nextSize - size) > 0.5) {
          setSize(nextSize);
        }
      }}
    >
      <View
        style={[
          styles.previewFrame,
          {
            width: scaledWidth,
            height: scaledHeight,
            left: offsetX,
            top: offsetY,
            backgroundColor,
          },
        ]}
      />

      {!!project.canvas.border?.widthPx && (
        <View
          style={[
            styles.previewFrame,
            {
              left: offsetX + paddingPx * canvasScale,
              top: offsetY + paddingPx * canvasScale,
              width: scaledWidth - paddingPx * 2 * canvasScale,
              height: scaledHeight - paddingPx * 2 * canvasScale,
              borderWidth: Math.max(1, project.canvas.border.widthPx * canvasScale),
              borderColor: project.canvas.border.color,
              borderRadius: project.canvas.cornerRadiusPx * canvasScale,
            },
          ]}
        />
      )}

      {project.slots.map(slot => {
        const slotScale = slot.transform.scale || 1;
        const slotWidth = slot.width * canvasScale * contentScaleX;
        const slotHeight = slot.height * canvasScale * contentScaleY;
        const baseX =
          offsetX + (paddingPx + slot.transform.x * contentScaleX) * canvasScale;
        const baseY =
          offsetY + (paddingPx + slot.transform.y * contentScaleY) * canvasScale;
        const rotationRad = (slot.transform.rotationDeg * Math.PI) / 180;
        const cos = Math.cos(rotationRad) * slotScale;
        const sin = Math.sin(rotationRad) * slotScale;
        const cx = slotWidth / 2;
        const cy = slotHeight / 2;
        const deltaX = cos * cx - sin * cy - cx;
        const deltaY = sin * cx + cos * cy - cy;
        const slotX = baseX + deltaX;
        const slotY = baseY + deltaY;
        const rotation = `${slot.transform.rotationDeg}deg`;
        const mediaUri = normalizeImageSource(slot.media?.path);

        return (
          <View
            key={slot.id}
            style={[
              styles.previewSlot,
              {
                left: slotX,
                top: slotY,
                width: slotWidth,
                height: slotHeight,
                borderRadius:
                  slot.shape.type === 'circle'
                    ? slotWidth / 2
                    : (slot.shape.type === 'rect' ? slot.shape.rx : 0) *
                      Math.min(canvasScale * contentScaleX, canvasScale * contentScaleY),
                borderWidth: slot.border ? Math.max(1, slot.border.widthPx * canvasScale) : 0,
                borderColor: slot.border?.color ?? 'transparent',
                transform: [{ scale: slotScale }, { rotate: rotation }],
                backgroundColor: theme.colors.border,
              },
            ]}
          >
            {mediaUri ? (
              <Image
                source={{ uri: mediaUri }}
                style={[
                  styles.previewImage,
                  {
                    transform: [
                      {
                        translateX:
                          (slot.mediaOffset?.x ?? 0) * canvasScale * contentScaleX,
                      },
                      {
                        translateY:
                          (slot.mediaOffset?.y ?? 0) * canvasScale * contentScaleY,
                      },
                    ],
                  },
                ]}
                resizeMode="cover"
              />
            ) : null}
          </View>
        );
      })}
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  settingsIcon: {
    fontSize: 24,
  },
  settingsIconImage: {
    width: 24,
    height: 24,
  },
  list: {
    padding: 16,
  },
  projectCard: {
    flex: 1,
    margin: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  projectThumbnail: {
    aspectRatio: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 8,
  },
  previewCanvas: {
    flex: 1,
    position: 'relative',
  },
  previewFrame: {
    position: 'absolute',
  },
  previewSlot: {
    position: 'absolute',
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  projectDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#FFFFFF',
    fontWeight: '300',
  },
});
