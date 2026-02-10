import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useEditorStore } from '../../state/editorStore';
import ProjectService from '../../services/ProjectService';
import PhotoService from '../../services/PhotoService';
import CanvasRenderer from '../../canvas/CanvasRenderer';
import GestureCanvas from '../../components/GestureCanvas';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Editor'>;
type EditorRouteProp = RouteProp<RootStackParamList, 'Editor'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CANVAS_HEIGHT = SCREEN_HEIGHT * 0.6;

export default function EditorScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<EditorRouteProp>();
  const { currentProject, setProject, updateSlot, undo, redo } = useEditorStore();
  const [loading, setLoading] = useState(true);
  const hasRequestedInitialPhotos = useRef(false);

  const isNewProject = !route.params?.projectId;

  useEffect(() => {
    loadProject();
  }, [route.params?.projectId]);

  const loadProject = async () => {
    try {
      if (route.params?.projectId) {
        const project = await ProjectService.loadProject(route.params.projectId);
        if (project) {
          setProject(project);
        }
      } else {
        const templateId = route.params?.templateId ?? '2x2';
        const newProject = await ProjectService.createProjectFromTemplate(templateId, 'Untitled Collage');
        setProject(newProject);
      }
    } catch (error) {
      console.error('Error loading project:', error);
      Alert.alert('Error', 'Failed to load project');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading || !isNewProject || !currentProject || hasRequestedInitialPhotos.current) {
      return;
    }

    hasRequestedInitialPhotos.current = true;
    handleAddPhotos();
  }, [loading, isNewProject, currentProject]);

  const handleExport = () => {
    if (currentProject) {
      navigation.navigate('Export', { projectId: currentProject.id });
    }
  };

  const handleAddPhotos = async () => {
    const emptySlots = currentProject?.slots.filter(s => !s.media) ?? [];
    if (emptySlots.length === 0) return;

    const photos = await PhotoService.pickPhotos(emptySlots.length);
    photos.forEach((photo, i) => {
      if (i < emptySlots.length) {
        updateSlot(emptySlots[i].id, { media: photo });
      }
    });
  };

  const handleSave = async () => {
    if (currentProject) {
      const success = await ProjectService.saveProject(currentProject);
      if (success) {
        Alert.alert('Saved', 'Project saved successfully');
      }
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.headerButton}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <TouchableOpacity onPress={undo}>
            <Text style={styles.headerButton}>↶</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={redo} style={styles.headerButtonSpaced}>
            <Text style={styles.headerButton}>↷</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleExport}>
          <Text style={styles.exportButton}>Export</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.canvas}>
        {currentProject ? (
          <GestureCanvas
            onDoubleTap={() => console.log('Double tap - fit to view')}
            onLongPress={(x, y) => console.log('Long press at', x, y)}
          >
            <CanvasRenderer
              project={currentProject}
              width={SCREEN_WIDTH - 32}
              height={CANVAS_HEIGHT}
            />
          </GestureCanvas>
        ) : (
          <View style={styles.canvasPlaceholder}>
            <Text style={styles.canvasText}>No Project Loaded</Text>
          </View>
        )}
      </View>

      <View style={styles.bottomPanel}>
        <Text style={styles.panelTitle}>Tools</Text>
        <View style={styles.toolsRow}>
          <TouchableOpacity style={styles.toolButton} onPress={handleAddPhotos}>
            <Text style={styles.toolIcon}>📷</Text>
            <Text style={styles.toolLabel}>Photos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolButton}>
            <Text style={styles.toolIcon}>🎨</Text>
            <Text style={styles.toolLabel}>Effects</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolButton}>
            <Text style={styles.toolIcon}>📝</Text>
            <Text style={styles.toolLabel}>Text</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.toolButton} onPress={handleSave}>
            <Text style={styles.toolIcon}>💾</Text>
            <Text style={styles.toolLabel}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerButton: {
    fontSize: 24,
    color: '#3B82F6',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButtonSpaced: {
    marginLeft: 24,
  },
  exportButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3B82F6',
  },
  canvas: {
    flex: 1,
    padding: 16,
  },
  canvasPlaceholder: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
  },
  canvasText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  bottomPanel: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  panelTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 12,
  },
  toolsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  toolButton: {
    alignItems: 'center',
  },
  toolIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  toolLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
});
