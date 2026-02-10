import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Image,
} from 'react-native';
import Slider from '@react-native-community/slider';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from 'react-native-reanimated';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../app/Navigation';
import { useEditorStore } from '../../state/editorStore';
import { useUIStore } from '../../state/uiStore';
import ProjectService from '../../services/ProjectService';
import PhotoService from '../../services/PhotoService';
import CanvasRenderer from '../../canvas/CanvasRenderer';
import GestureCanvas from '../../components/GestureCanvas';
import { CollageProject, SlotSpec } from '../../types/project';
import { useAppTheme } from '../../theme/useAppTheme';
import { triggerLightHaptic } from '../../utils/haptics';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Editor'>;
type EditorRouteProp = RouteProp<RootStackParamList, 'Editor'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CANVAS_HEIGHT = SCREEN_HEIGHT * 0.6;
const AUTOSAVE_DEBOUNCE_MS = 500;
const RATIO_TOOL_ICON = require('../../assets/icons/aspect-ratio-3d-icon.png');
const SHUFFLE_TOOL_ICON = require('../../assets/icons/shuffle.png');
const BACKGROUND_TOOL_ICON = require('../../assets/icons/bg.png');
const PROJECT_SETUP_TOOL_ICON = require('../../assets/icons/setup.png');

export default function EditorScreen() {
  const { theme } = useAppTheme();
  const hapticsEnabled = useUIStore(state => state.hapticsEnabled);
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<EditorRouteProp>();
  const {
    currentProject,
    selectedSlotId,
    setProject,
    selectSlot,
    updateSlot,
    updateCanvasBackground,
    updateCanvasRatio,
    updateCanvasBorderWidth,
    updateCanvasCornerRadius,
    updateCanvasPadding,
    undo,
    redo,
  } = useEditorStore();
  const [loading, setLoading] = useState(true);
  const [swapSourceSlotId, setSwapSourceSlotId] = useState<string | null>(null);
  const [panDelta, setPanDelta] = useState<{ x: number; y: number } | null>(null);
  const [isBackgroundPickerVisible, setIsBackgroundPickerVisible] = useState(false);
  const [isRatioPickerVisible, setIsRatioPickerVisible] = useState(false);
  const [isProjectSetupVisible, setIsProjectSetupVisible] = useState(false);
  const [projectSetupTab, setProjectSetupTab] = useState<'border' | 'corners' | 'padding'>('border');
  const RATIO_OPTIONS = [
    { label: '1:1', width: 3000, height: 3000 },
    { label: '4:5', width: 2400, height: 3000 },
    { label: '9:16', width: 1688, height: 3000 },
    { label: '16:9', width: 3000, height: 1688 },
  ];
  const hasRequestedInitialPhotos = useRef(false);
  const isSlotPanActive = useRef(false);
  const activePanSlotId = useRef<string | null>(null);
  const dragSwapSourceSlotId = useRef<string | null>(null);
  const autosaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestProjectRef = useRef<CollageProject | null>(null);
  const BACKGROUND_COLORS = [
    '#FFFFFF',
    '#F3F4F6',
    '#E2E8F0',
    '#FEE2E2',
    '#FFE4E6',
    '#FEF3C7',
    '#ECFCCB',
    '#DCFCE7',
    '#DBEAFE',
    '#E0E7FF',
    '#F3E8FF',
    '#111827',
  ];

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

  useEffect(() => {
    if (!selectedSlotId) {
      setSwapSourceSlotId(null);
    }
  }, [selectedSlotId]);

  useEffect(() => {
    if (selectedSlotId) {
      setIsProjectSetupVisible(false);
    }
  }, [selectedSlotId]);

  useEffect(() => {
    latestProjectRef.current = currentProject;
  }, [currentProject]);

  useEffect(() => {
    if (loading || !currentProject) {
      return;
    }

    if (autosaveTimeoutRef.current) {
      clearTimeout(autosaveTimeoutRef.current);
    }

    autosaveTimeoutRef.current = setTimeout(() => {
      const projectToSave = latestProjectRef.current;
      if (projectToSave) {
        ProjectService.autoSave(projectToSave).catch(error => {
          console.error('Auto-save failed:', error);
        });
      }
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (autosaveTimeoutRef.current) {
        clearTimeout(autosaveTimeoutRef.current);
      }
    };
  }, [loading, currentProject]);

  useEffect(() => {
    return () => {
      if (autosaveTimeoutRef.current) {
        clearTimeout(autosaveTimeoutRef.current);
      }

      const projectToSave = latestProjectRef.current;
      if (projectToSave) {
        ProjectService.saveProject(projectToSave).catch(error => {
          console.error('Failed to persist project on exit:', error);
        });
      }
    };
  }, []);

  const handleExport = () => {
    if (currentProject) {
      navigation.navigate('Export', { projectId: currentProject.id });
    }
  };

  const handleBackPress = () => {
    const hasAnyMedia = currentProject?.slots.some(slot => Boolean(slot.media));

    if (isNewProject && hasAnyMedia) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Gallery' }],
      });
      return;
    }

    navigation.goBack();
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

  const handleShuffle = () => {
    if (!currentProject) return;

    const filledSlots = currentProject.slots.filter(slot => slot.media);
    if (filledSlots.length < 2) return;

    const slotPayloads = filledSlots.map(slot => ({
      media: slot.media,
      crop: slot.crop,
      mediaOffset: slot.mediaOffset,
    }));

    const shuffled = [...slotPayloads];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    filledSlots.forEach((slot, index) => {
      updateSlot(slot.id, {
        media: shuffled[index].media,
        crop: shuffled[index].crop,
        mediaOffset: shuffled[index].mediaOffset,
      });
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

  const selectedSlot =
    currentProject?.slots.find(slot => slot.id === selectedSlotId) ?? null;
  const isSwapMode = swapSourceSlotId !== null;

  const swapSlotsMedia = useCallback((sourceId: string, targetId: string) => {
    if (!currentProject || sourceId === targetId) return;

    const sourceSlot = currentProject.slots.find(slot => slot.id === sourceId);
    const targetSlot = currentProject.slots.find(slot => slot.id === targetId);
    if (!sourceSlot || !targetSlot) return;

    const sourcePayload = {
      media: sourceSlot.media,
      crop: sourceSlot.crop,
      mediaOffset: sourceSlot.mediaOffset,
    };
    const targetPayload = {
      media: targetSlot.media,
      crop: targetSlot.crop,
      mediaOffset: targetSlot.mediaOffset,
    };

    updateSlot(sourceSlot.id, targetPayload);
    updateSlot(targetSlot.id, sourcePayload);
    selectSlot(targetSlot.id);
  }, [currentProject, updateSlot, selectSlot]);

  const handleCanvasTap = async (x: number, y: number) => {
    if (!currentProject) return;

    const tappedSlot = findSlotAtPoint(currentProject, x, y);

    if (!tappedSlot) {
      selectSlot(null);
      setSwapSourceSlotId(null);
      return;
    }

    if (swapSourceSlotId) {
      if (tappedSlot.id !== swapSourceSlotId) {
        swapSlotsMedia(swapSourceSlotId, tappedSlot.id);
      }
      setSwapSourceSlotId(null);
      return;
    }

    if (!tappedSlot.media) {
      const photos = await PhotoService.pickPhotos(1);
      if (photos.length > 0) {
        updateSlot(tappedSlot.id, { media: photos[0] });
      }
      return;
    }

    selectSlot(tappedSlot.id);
  };

  const handleSlotDragStart = useCallback((x: number, y: number) => {
    if (!currentProject) return;

    const sourceSlot = findSlotAtPoint(currentProject, x, y);
    if (!sourceSlot?.media) return;

    dragSwapSourceSlotId.current = sourceSlot.id;
    setSwapSourceSlotId(sourceSlot.id);
    selectSlot(sourceSlot.id);
  }, [currentProject, selectSlot]);

  const handleSlotDragMove = useCallback((x: number, y: number) => {
    if (!currentProject) return;
    const sourceSlotId = dragSwapSourceSlotId.current;
    if (!sourceSlotId) return;

    const hoveredSlot = findSlotAtPoint(currentProject, x, y);
    if (hoveredSlot && hoveredSlot.id !== sourceSlotId) {
      selectSlot(hoveredSlot.id);
      return;
    }

    selectSlot(sourceSlotId);
  }, [currentProject, selectSlot]);

  const handleSlotDragEnd = useCallback((x: number, y: number) => {
    if (!currentProject) return;

    const sourceSlotId = dragSwapSourceSlotId.current;
    dragSwapSourceSlotId.current = null;
    setSwapSourceSlotId(null);
    if (!sourceSlotId) return;

    const targetSlot = findSlotAtPoint(currentProject, x, y);
    if (!targetSlot || targetSlot.id === sourceSlotId) {
      selectSlot(sourceSlotId);
      return;
    }

    swapSlotsMedia(sourceSlotId, targetSlot.id);
  }, [currentProject, selectSlot, swapSlotsMedia]);

  const handleSwap = () => {
    if (!selectedSlotId) return;
    if (swapSourceSlotId) {
      setSwapSourceSlotId(null);
      return;
    }
    setSwapSourceSlotId(selectedSlotId);
  };

  const handleReplace = async () => {
    if (!selectedSlotId) return;
    const photos = await PhotoService.pickPhotos(1);
    if (photos.length > 0) {
      updateSlot(selectedSlotId, { media: photos[0] });
    }
    setSwapSourceSlotId(null);
  };

  const handleCrop = async () => {
    if (!selectedSlotId) return;

    const slot = currentProject?.slots.find(s => s.id === selectedSlotId);

    if (!slot?.media) {
      const photos = await PhotoService.pickPhotos(1);
      if (photos.length > 0) {
        updateSlot(selectedSlotId, { media: photos[0] });
      }
      setSwapSourceSlotId(null);
      return;
    }

    const croppedPhoto = await PhotoService.cropExistingPhoto(
      slot.media.path,
      slot.media.width,
      slot.media.height,
    );

    if (croppedPhoto) {
      updateSlot(selectedSlotId, { media: croppedPhoto, crop: undefined });
      triggerLightHaptic(hapticsEnabled);
    }
    setSwapSourceSlotId(null);
  };

  const handleRemove = () => {
    if (!selectedSlotId) return;
    updateSlot(selectedSlotId, { media: undefined, crop: undefined });
    selectSlot(null);
    setSwapSourceSlotId(null);
    triggerLightHaptic(hapticsEnabled);
  };

  const handleBackgroundPress = () => {
    setIsBackgroundPickerVisible(true);
  };

  const handleSelectBackgroundColor = (color: string) => {
    updateCanvasBackground(color);
    setIsBackgroundPickerVisible(false);
  };

  const handleRatioPress = () => {
    setIsRatioPickerVisible(true);
  };

  const handleSelectRatio = (width: number, height: number) => {
    updateCanvasRatio(width, height);
    setIsRatioPickerVisible(false);
  };

  const handleProjectSetupPress = () => {
    setIsProjectSetupVisible(prev => !prev);
  };

  const borderWidthValue = currentProject?.canvas.border?.widthPx ?? 0;
  const cornerRadiusValue = currentProject?.canvas.cornerRadiusPx ?? 0;
  const paddingValue = currentProject?.canvas.paddingPx ?? 0;

  const getCanvasScale = useCallback(() => {
    if (!currentProject) return 1;
    const scaleX = SCREEN_WIDTH / currentProject.canvas.widthPx;
    const scaleY = CANVAS_HEIGHT / currentProject.canvas.heightPx;
    return Math.min(scaleX, scaleY);
  }, [currentProject]);

  const getCompositionScale = useCallback(() => {
    if (!currentProject) return 1;
    const padding = Math.max(0, currentProject.canvas.paddingPx ?? 0);
    const scaleX = Math.max(
      0.01,
      (currentProject.canvas.widthPx - padding * 2) / currentProject.canvas.widthPx,
    );
    const scaleY = Math.max(
      0.01,
      (currentProject.canvas.heightPx - padding * 2) / currentProject.canvas.heightPx,
    );
    return Math.min(scaleX, scaleY);
  }, [currentProject]);

  const handleSlotPanStart = useCallback((x: number, y: number) => {
    if (!currentProject) {
      isSlotPanActive.current = false;
      activePanSlotId.current = null;
      setPanDelta(null);
      return;
    }

    const touchedSlot = findSlotAtPoint(currentProject, x, y);
    if (!touchedSlot || !touchedSlot.media) {
      isSlotPanActive.current = false;
      activePanSlotId.current = null;
      setPanDelta(null);
      return;
    }

    isSlotPanActive.current = true;
    activePanSlotId.current = touchedSlot.id;
    if (selectedSlotId !== touchedSlot.id) {
      selectSlot(touchedSlot.id);
    }
  }, [currentProject, selectedSlotId, selectSlot]);

  const handleSlotPan = useCallback((translationX: number, translationY: number) => {
    if (!isSlotPanActive.current) return;
    const targetSlotId = activePanSlotId.current;
    if (!targetSlotId || !currentProject) return;
    const slot = currentProject.slots.find(s => s.id === targetSlotId);
    if (!slot?.media) return;

    const totalScale = getCanvasScale() * getCompositionScale() * (slot.transform.scale || 1);
    setPanDelta({
      x: translationX / totalScale,
      y: translationY / totalScale,
    });
  }, [currentProject, getCanvasScale, getCompositionScale]);

  const handleSlotPanEnd = useCallback((translationX: number, translationY: number) => {
    if (!isSlotPanActive.current) return;
    isSlotPanActive.current = false;
    const targetSlotId = activePanSlotId.current;
    activePanSlotId.current = null;
    if (!targetSlotId || !currentProject) {
      setPanDelta(null);
      return;
    }
    const slot = currentProject.slots.find(s => s.id === targetSlotId);
    if (!slot?.media) {
      setPanDelta(null);
      return;
    }

    const totalScale = getCanvasScale() * getCompositionScale() * (slot.transform.scale || 1);
    const dx = translationX / totalScale;
    const dy = translationY / totalScale;

    const currentOffset = slot.mediaOffset ?? { x: 0, y: 0 };
    const coverScale = Math.max(slot.width / slot.media.width, slot.height / slot.media.height);
    const scaledW = slot.media.width * coverScale;
    const scaledH = slot.media.height * coverScale;
    const maxPanX = (scaledW - slot.width) / 2;
    const maxPanY = (scaledH - slot.height) / 2;

    const newOffset = {
      x: Math.max(-maxPanX, Math.min(maxPanX, currentOffset.x + dx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, currentOffset.y + dy)),
    };

    updateSlot(targetSlotId, { mediaOffset: newOffset });
    setPanDelta(null);
  }, [currentProject, getCanvasScale, getCompositionScale, updateSlot]);

  if (loading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: theme.colors.surface }]}
      >
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.textMuted }]}>
            Loading...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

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
        <TouchableOpacity onPress={handleBackPress}>
          <Text style={[styles.headerButton, { color: theme.colors.primary }]}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <TouchableOpacity onPress={undo}>
            <Text style={[styles.headerButton, { color: theme.colors.primary }]}>↶</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={redo} style={styles.headerButtonSpaced}>
            <Text style={[styles.headerButton, { color: theme.colors.primary }]}>↷</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleExport}>
          <Text style={[styles.exportButton, { color: theme.colors.primary }]}>
            Export
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.canvas}>
        {currentProject ? (
          <>
            <GestureCanvas
              onTap={handleCanvasTap}
              onDoubleTap={() => console.log('Double tap - fit to view')}
              onSlotDragStart={handleSlotDragStart}
              onSlotDragMove={handleSlotDragMove}
              onSlotDragEnd={handleSlotDragEnd}
              onSlotPanStart={handleSlotPanStart}
              onSlotPan={handleSlotPan}
              onSlotPanEnd={handleSlotPanEnd}
            >
              <CanvasRenderer
                project={currentProject}
                width={SCREEN_WIDTH}
                height={CANVAS_HEIGHT}
                selectedSlotId={selectedSlotId}
                panningSlotId={panDelta ? activePanSlotId.current : null}
                panDelta={panDelta}
              />
            </GestureCanvas>
            {!selectedSlot && isProjectSetupVisible && (
              <Pressable
                style={styles.projectSetupDismissOverlay}
                onPress={() => setIsProjectSetupVisible(false)}
              />
            )}
          </>
        ) : (
          <View
            style={[
              styles.canvasPlaceholder,
              {
                backgroundColor: theme.colors.bg,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Text style={[styles.canvasText, { color: theme.colors.textMuted }]}>
              No Project Loaded
            </Text>
          </View>
        )}
      </View>

      <View
        style={[
          styles.bottomPanel,
          {
            backgroundColor: theme.colors.bg,
            borderTopColor: theme.colors.border,
          },
        ]}
      >
        {!selectedSlot && isProjectSetupVisible && (
          <Animated.View
            entering={SlideInDown.duration(220)}
            exiting={SlideOutDown.duration(180)}
            style={[
              styles.projectSetupPanel,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.projectSetupTabs}>
              <TouchableOpacity
                style={[
                  styles.projectSetupTab,
                  projectSetupTab === 'border' && {
                    backgroundColor: theme.colors.primary,
                  },
                ]}
                onPress={() => setProjectSetupTab('border')}
              >
                <Text
                  style={[
                    styles.projectSetupTabText,
                    { color: projectSetupTab === 'border' ? theme.colors.bg : theme.colors.textMuted },
                  ]}
                >
                  Border
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.projectSetupTab,
                  projectSetupTab === 'corners' && {
                    backgroundColor: theme.colors.primary,
                  },
                ]}
                onPress={() => setProjectSetupTab('corners')}
              >
                <Text
                  style={[
                    styles.projectSetupTabText,
                    { color: projectSetupTab === 'corners' ? theme.colors.bg : theme.colors.textMuted },
                  ]}
                >
                  Rounded Corners
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.projectSetupTab,
                  projectSetupTab === 'padding' && {
                    backgroundColor: theme.colors.primary,
                  },
                ]}
                onPress={() => setProjectSetupTab('padding')}
              >
                <Text
                  style={[
                    styles.projectSetupTabText,
                    { color: projectSetupTab === 'padding' ? theme.colors.bg : theme.colors.textMuted },
                  ]}
                >
                  Padding
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.projectSetupSliderRow}>
              <Text style={[styles.projectSetupSliderValue, { color: theme.colors.textMuted }]}>
                {projectSetupTab === 'border'
                  ? `${Math.round(borderWidthValue)} px`
                  : projectSetupTab === 'corners'
                    ? `${Math.round(cornerRadiusValue)} px`
                    : `${Math.round(paddingValue)} px`}
              </Text>
              <Slider
                style={styles.projectSetupSlider}
                minimumValue={0}
                maximumValue={projectSetupTab === 'padding' ? 300 : projectSetupTab === 'corners' ? 160 : 64}
                step={1}
                value={
                  projectSetupTab === 'border'
                    ? borderWidthValue
                    : projectSetupTab === 'corners'
                      ? cornerRadiusValue
                      : paddingValue
                }
                minimumTrackTintColor={theme.colors.primary}
                maximumTrackTintColor={theme.colors.border}
                thumbTintColor={theme.colors.primary}
                onValueChange={value => {
                  if (projectSetupTab === 'border') {
                    updateCanvasBorderWidth(value);
                    return;
                  }
                  if (projectSetupTab === 'corners') {
                    updateCanvasCornerRadius(value);
                    return;
                  }
                  updateCanvasPadding(value);
                }}
              />
            </View>
          </Animated.View>
        )}

        {isSwapMode && (
          <Text style={[styles.panelTitle, { color: theme.colors.textMuted }]}>
            Tap another tile to swap
          </Text>
        )}
        {selectedSlot ? (
          <Animated.View
            key="selected-tools"
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(120)}
            style={styles.toolsRow}
          >
            <>
              <TouchableOpacity
                style={[styles.toolButton, isSwapMode && styles.toolButtonActive]}
                onPress={handleSwap}
              >
                <Text style={styles.toolIcon}>🔁</Text>
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Swap
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={handleCrop}>
                <Text style={styles.toolIcon}>✂️</Text>
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Crop
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={handleReplace}>
                <Text style={styles.toolIcon}>🖼️</Text>
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Replace
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={handleRemove}>
                <Text style={styles.toolIcon}>🗑️</Text>
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Remove
                </Text>
              </TouchableOpacity>
            </>
          </Animated.View>
        ) : (
          <Animated.View
            key="main-tools"
            entering={FadeIn.duration(180)}
            exiting={FadeOut.duration(120)}
            style={styles.toolsRow}
          >
            <>
              <TouchableOpacity style={styles.toolButton} onPress={handleRatioPress}>
                <Image source={RATIO_TOOL_ICON} style={styles.toolIconImage} resizeMode="contain" />
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Ratio
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={handleShuffle}>
                <Image source={SHUFFLE_TOOL_ICON} style={styles.toolIconImage} resizeMode="contain" />
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Shuffle
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={handleBackgroundPress}>
                <Image source={BACKGROUND_TOOL_ICON} style={styles.toolIconImage} resizeMode="contain" />
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Background
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={handleProjectSetupPress}>
                <Image source={PROJECT_SETUP_TOOL_ICON} style={styles.toolIconImage} resizeMode="contain" />
                <Text style={[styles.toolLabel, { color: theme.colors.textMuted }]}>
                  Project Setup
                </Text>
              </TouchableOpacity>
            </>
          </Animated.View>
        )}
      </View>

      <Modal
        visible={isBackgroundPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsBackgroundPickerVisible(false)}
      >
        <Pressable
          style={[styles.backgroundModalOverlay, { backgroundColor: theme.colors.overlay }]}
          onPress={() => setIsBackgroundPickerVisible(false)}
        >
          <Pressable
            style={[
              styles.backgroundCarouselContainer,
              {
                backgroundColor: theme.colors.bg,
                borderTopColor: theme.colors.border,
              },
            ]}
            onPress={() => {}}
          >
            <Animated.View entering={SlideInDown.duration(220)}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.backgroundCarousel}
              >
                {BACKGROUND_COLORS.map(color => {
                  const isSelected =
                    currentProject?.canvas.background.type === 'color' &&
                    currentProject.canvas.background.color.toLowerCase() === color.toLowerCase();

                  return (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.backgroundColorSwatch,
                        { backgroundColor: color },
                        { borderColor: theme.colors.border },
                        isSelected && [styles.backgroundColorSwatchSelected, { borderColor: theme.colors.primary }],
                      ]}
                      onPress={() => handleSelectBackgroundColor(color)}
                    />
                  );
                })}
              </ScrollView>
            </Animated.View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={isRatioPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsRatioPickerVisible(false)}
      >
        <Pressable
          style={[styles.backgroundModalOverlay, { backgroundColor: theme.colors.overlay }]}
          onPress={() => setIsRatioPickerVisible(false)}
        >
          <Pressable
            style={[
              styles.backgroundCarouselContainer,
              {
                backgroundColor: theme.colors.bg,
                borderTopColor: theme.colors.border,
              },
            ]}
            onPress={() => {}}
          >
            <Animated.View entering={SlideInDown.duration(220)}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.ratioCarousel}
              >
                {RATIO_OPTIONS.map(option => {
                  const isActive =
                    currentProject?.canvas.widthPx === option.width &&
                    currentProject?.canvas.heightPx === option.height;

                  return (
                    <TouchableOpacity
                      key={option.label}
                      style={[
                        styles.ratioOption,
                        { borderColor: theme.colors.border },
                        isActive && [styles.ratioOptionActive, { borderColor: theme.colors.primary }],
                      ]}
                      onPress={() => handleSelectRatio(option.width, option.height)}
                    >
                      <View
                        style={[
                          styles.ratioPreview,
                          {
                            aspectRatio: option.width / option.height,
                            backgroundColor: isActive ? theme.colors.primary : theme.colors.border,
                          },
                        ]}
                      />
                      <Text
                        style={[
                          styles.ratioLabel,
                          { color: isActive ? theme.colors.primary : theme.colors.textMuted },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </Animated.View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function findSlotAtPoint(
  project: CollageProject,
  tapX: number,
  tapY: number,
): SlotSpec | null {
  const { canvas, slots } = project;

  const scaleX = SCREEN_WIDTH / canvas.widthPx;
  const scaleY = CANVAS_HEIGHT / canvas.heightPx;
  const canvasScale = Math.min(scaleX, scaleY);

  const scaledWidth = canvas.widthPx * canvasScale;
  const scaledHeight = canvas.heightPx * canvasScale;

  const offsetX = (SCREEN_WIDTH - scaledWidth) / 2;
  const offsetY = (CANVAS_HEIGHT - scaledHeight) / 2;

  const canvasX = (tapX - offsetX) / canvasScale;
  const canvasY = (tapY - offsetY) / canvasScale;

  const paddingPx = Math.max(0, canvas.paddingPx ?? 0);
  const contentScaleX = Math.max(0.01, (canvas.widthPx - paddingPx * 2) / canvas.widthPx);
  const contentScaleY = Math.max(0.01, (canvas.heightPx - paddingPx * 2) / canvas.heightPx);
  const contentX = (canvasX - paddingPx) / contentScaleX;
  const contentY = (canvasY - paddingPx) / contentScaleY;

  if (
    contentX < 0 ||
    contentY < 0 ||
    contentX > canvas.widthPx ||
    contentY > canvas.heightPx
  ) {
    return null;
  }

  for (let i = slots.length - 1; i >= 0; i--) {
    if (isPointInsideSlot(slots[i], contentX, contentY)) {
      return slots[i];
    }
  }

  return null;
}

function isPointInsideSlot(slot: SlotSpec, x: number, y: number): boolean {
  const { transform, width, height, shape } = slot;
  const scale = transform.scale || 1;
  const rotation = (transform.rotationDeg * Math.PI) / 180;

  const translatedX = x - transform.x;
  const translatedY = y - transform.y;

  const cos = Math.cos(-rotation);
  const sin = Math.sin(-rotation);

  const localX = (translatedX * cos - translatedY * sin) / scale;
  const localY = (translatedX * sin + translatedY * cos) / scale;

  if (shape.type === 'circle') {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) / 2;
    const dx = localX - cx;
    const dy = localY - cy;
    return dx * dx + dy * dy <= radius * radius;
  }

  return localX >= 0 && localY >= 0 && localX <= width && localY <= height;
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
    paddingVertical: 16,
  },
  projectSetupDismissOverlay: {
    ...StyleSheet.absoluteFillObject,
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
  projectSetupPanel: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  projectSetupTabs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  projectSetupTab: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  projectSetupTabText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  projectSetupSliderRow: {
    width: '100%',
  },
  projectSetupSliderValue: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 4,
  },
  projectSetupSlider: {
    width: '100%',
    height: 36,
  },
  toolsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  toolButton: {
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  toolButtonActive: {
    backgroundColor: '#DBEAFE',
  },
  toolIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  toolIconImage: {
    width: 36,
    height: 36,
    marginBottom: 4,
  },
  toolLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  backgroundModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'flex-end',
  },
  backgroundCarouselContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  backgroundCarouselTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 12,
  },
  backgroundCarousel: {
    paddingRight: 12,
  },
  backgroundColorSwatch: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  backgroundColorSwatchSelected: {
    borderColor: '#3B82F6',
    borderWidth: 3,
  },
  ratioCarousel: {
    paddingRight: 12,
    alignItems: 'center',
  },
  ratioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    height: 56,
    paddingVertical: 0,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  ratioOptionActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  ratioPreview: {
    width: 24,
    maxHeight: 30,
    borderRadius: 4,
    marginBottom: 0,
    marginRight: 8,
  },
  ratioLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
});
