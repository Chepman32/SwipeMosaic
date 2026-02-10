# Design Document

## Overview

SwipeMosaic is an offline-first iOS collage editor built on React Native with the New Architecture (Fabric). The design emphasizes gesture-driven interactions, high-performance canvas rendering via Skia, and a privacy-first approach with zero network dependencies. The application architecture separates concerns into distinct layers: UI/Navigation, State Management, Canvas Rendering, File System, and Native Integrations.

### Core Design Principles

1. **Offline-First**: All functionality operates without network connectivity
2. **Gesture-Centric UX**: Multi-touch gestures as primary interaction method
3. **Performance**: 60fps rendering with intelligent caching and downscaling
4. **Privacy**: No telemetry, analytics, or external data transmission
5. **Deterministic**: Reproducible renders and predictable state transitions

### Technology Stack

- **Framework**: React Native 0.76+ (New Architecture/Fabric)
- **Language**: TypeScript 5.0+
- **Animation**: react-native-reanimated 3.x (worklets, shared values)
- **Gestures**: react-native-gesture-handler 2.x
- **Graphics**: @shopify/react-native-skia 1.x
- **State**: Zustand 4.x with MMKV persistence
- **Navigation**: @react-navigation/native 6.x (native stack)
- **Storage**: react-native-mmkv 2.x, react-native-fs 2.x
- **Media**: @react-native-camera-roll/camera-roll, react-native-image-picker
- **IAP**: react-native-iap 12.x (StoreKit 2)

## Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "UI Layer"
        A[Screens] --> B[Components]
        B --> C[Gesture Handlers]
        C --> D[Reanimated Worklets]
    end

    subgraph "State Layer"
        E[Zustand Stores]
        F[MMKV Persistence]
        E --> F
    end

    subgraph "Canvas Layer"
        G[Skia Canvas]
        H[Renderers]
        I[Effects Engine]
        G --> H
        H --> I
    end

    subgraph "Services Layer"
        J[File System]
        K[Photo Library]
        L[IAP Manager]
        M[Haptics]
    end

    A --> E
    D --> E
    B --> G
    E --> J
    E --> K
    E --> L
    C --> M
```

````

### Layer Responsibilities

**UI Layer**: React components, navigation, gesture detection, animation orchestration
**State Layer**: Application state, project data, settings, undo/redo history
**Canvas Layer**: Skia rendering, image processing, effects, export pipeline
**Services Layer**: File I/O, photo access, purchases, system integrations

## Components and Interfaces

### 1. Navigation Structure

```typescript
// Navigation types
type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Gallery: undefined;
  Templates: { quickStart?: boolean };
  Editor: { projectId: string };
  Export: { projectId: string };
  Settings: undefined;
  Paywall: { source: 'export' | 'templates' | 'settings' };
};

// Navigation flow
// Splash → Onboarding (first launch) → Gallery ↔ Templates ↔ Editor ↔ Export
//                                      ↓
//                                   Settings ↔ Paywall
````

### 2. State Management Architecture

```typescript
// Editor Store (Zustand)
interface EditorStore {
  // Current project
  project: CollageProject | null;

  // Selection state
  selectedSlotId: UUID | null;
  selectedLayerId: UUID | null;

  // Editor modes
  mode: 'select' | 'crop' | 'text-edit' | 'pan-zoom';

  // Viewport
  viewport: {
    scale: number;
    offsetX: number;
    offsetY: number;
  };

  // History
  history: HistoryEntry[];
  historyIndex: number;

  // Actions
  loadProject: (id: UUID) => Promise<void>;
  saveProject: () => Promise<void>;
  updateSlot: (id: UUID, updates: Partial<SlotSpec>) => void;
  addLayer: (layer: LayerSpec) => void;
  undo: () => void;
  redo: () => void;
  setMode: (mode: EditorStore['mode']) => void;
}

// UI Store (Zustand)
interface UIStore {
  theme: 'light' | 'dark' | 'solar' | 'mono';
  locale: string;
  bottomSheetState: 'collapsed' | 'half' | 'expanded';
  activeTab:
    | 'photos'
    | 'layers'
    | 'effects'
    | 'text'
    | 'stickers'
    | 'background';

  // Settings
  gesturesEnabled: {
    edgeSwipeUndo: boolean;
    hapticFeedback: boolean;
  };
  gestureSensitivity: number; // 0.5 - 1.5

  // Pro status
  isPro: boolean;

  setTheme: (theme: UIStore['theme']) => void;
  setBottomSheet: (state: UIStore['bottomSheetState']) => void;
}

// Gallery Store (Zustand)
interface GalleryStore {
  projects: ProjectMetadata[];
  sortBy: 'date' | 'name';
  searchQuery: string;

  loadProjects: () => Promise<void>;
  createProject: (templateId?: string) => Promise<UUID>;
  deleteProject: (id: UUID) => Promise<void>;
  duplicateProject: (id: UUID) => Promise<UUID>;
}
```

### 3. Canvas Rendering System

```typescript
// Skia Canvas Component Architecture
interface CanvasRendererProps {
  project: CollageProject;
  viewport: Viewport;
  selectedSlotId?: UUID;
  selectedLayerId?: UUID;
  mode: EditorMode;
  onSlotPress: (id: UUID) => void;
  onLayerPress: (id: UUID) => void;
}

// Rendering pipeline
class CanvasRenderer {
  // 1. Background rendering
  private renderBackground(canvas: SkCanvas, spec: BackgroundSpec): void;

  // 2. Slot rendering with clipping
  private renderSlot(canvas: SkCanvas, slot: SlotSpec): void;

  // 3. Layer rendering
  private renderLayer(canvas: SkCanvas, layer: LayerSpec): void;

  // 4. Overlay rendering (guides, selection)
  private renderOverlays(canvas: SkCanvas): void;

  // Main render method
  render(canvas: SkCanvas): void {
    this.renderBackground(canvas, this.project.canvas.background);

    // Render slots
    this.project.slots.forEach(slot => {
      canvas.save();
      this.applyTransform(canvas, slot.transform);
      this.renderSlot(canvas, slot);
      canvas.restore();
    });

    // Render layers sorted by z-index
    const sortedLayers = [...this.project.layers].sort((a, b) => a.z - b.z);
    sortedLayers.forEach(layer => {
      canvas.save();
      this.applyTransform(canvas, layer.transform);
      this.renderLayer(canvas, layer);
      canvas.restore();
    });

    // Render UI overlays
    this.renderOverlays(canvas);
  }
}
```

### 4. Effects Engine

```typescript
// Color matrix presets
const EFFECT_PRESETS: Record<string, ImageEffects> = {
  bw: {
    matrix: [
      0.2126, 0.2126, 0.2126, 0, 0, 0.7152, 0.7152, 0.7152, 0, 0, 0.0722,
      0.0722, 0.0722, 0, 0, 0, 0, 0, 1, 0,
    ],
  },
  sepia: {
    matrix: [
      0.393, 0.769, 0.189, 0, 0, 0.349, 0.686, 0.168, 0, 0, 0.272, 0.534, 0.131,
      0, 0, 0, 0, 0, 1, 0,
    ],
  },
  // Additional presets: vintage, warm, cool, clarendon, etc.
};

// Effects application
class EffectsEngine {
  applyEffects(image: SkImage, effects: ImageEffects): SkImage {
    let result = image;

    // Apply color matrix
    if (effects.matrix || effects.brightness || effects.contrast) {
      const matrix = this.buildColorMatrix(effects);
      result = this.applyColorMatrix(result, matrix);
    }

    // Apply blur
    if (effects.blurPx && effects.blurPx > 0) {
      result = this.applyBlur(result, effects.blurPx);
    }

    // Apply vignette
    if (effects.vignette && effects.vignette > 0) {
      result = this.applyVignette(result, effects.vignette);
    }

    return result;
  }

  private buildColorMatrix(effects: ImageEffects): number[] {
    // Combine brightness, contrast, saturation, temperature into matrix
    // ...implementation
  }
}
```

## Data Models

### Core Data Structures

```typescript
// Project structure (persisted as JSON)
interface CollageProject {
  id: UUID;
  name: string;
  createdAt: number;
  updatedAt: number;
  version: number; // For migrations

  canvas: CanvasSpec;
  slots: SlotSpec[];
  layers: LayerSpec[];

  history: HistoryEntry[];
  thumbnailPath?: string;
  watermark: boolean; // Free tier flag
}

// Canvas configuration
interface CanvasSpec {
  widthPx: number;
  heightPx: number;
  background: BackgroundSpec;
  spacingPx: number;
  cornerRadiusPx: number;
  border?: BorderSpec;
  dpi: number; // For export
}

// Slot (image container)
interface SlotSpec {
  id: UUID;
  shape: ShapeSpec;
  transform: Transform2D;
  media?: MediaRef;
  crop?: CropRect;
  effects?: ImageEffects;
  border?: BorderSpec;
  shadow?: ShadowSpec;
  clipContent: boolean;
}

// Layer (overlay element)
interface LayerSpec {
  id: UUID;
  kind: 'text' | 'sticker' | 'shape';
  z: number;
  transform: Transform2D;
  opacity: number;
  blendMode?: SkBlendMode;
  payload: TextPayload | StickerPayload | ShapePayload;
  shadow?: ShadowSpec;
}

// Transform
interface Transform2D {
  x: number; // Canvas coordinates
  y: number;
  scale: number;
  rotationDeg: number;
}

// Media reference
interface MediaRef {
  path: string; // Local file path
  width: number;
  height: number;
  hash: string; // SHA-1 for deduplication
}

// Crop rectangle (normalized 0-1)
interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number; // Additional zoom
}
```

### File System Structure

```
~/Library/Application Support/SwipeMosaic/
  projects/
    <project-id>/
      project.json          # CollageProject data
      thumb.jpg             # 400x400 thumbnail
      assets/
        <sha1-hash>.jpg     # Imported images (deduplicated)

  templates/
    builtin/
      3x3-rounded.json
      polaroid-set.json
      ...

  stickers/
    classic/
      tape-01.svg
      frame-01.png
      ...

~/Library/Caches/SwipeMosaic/
  image-cache/              # LRU cache for decoded images
  preview-cache/            # Downscaled previews
```

## Error Handling

### Error Categories and Strategies

```typescript
// Error types
enum ErrorCategory {
  FileSystem = 'filesystem',
  Rendering = 'rendering',
  IAP = 'iap',
  PhotoLibrary = 'photo_library',
  Validation = 'validation',
}

// Error handling strategy
class ErrorHandler {
  handle(error: Error, category: ErrorCategory): void {
    switch (category) {
      case ErrorCategory.FileSystem:
        // Retry with exponential backoff
        this.retryWithBackoff(error, 3);
        break;

      case ErrorCategory.Rendering:
        // Log and fallback to safe render
        this.logError(error);
        this.useFallbackRenderer();
        break;

      case ErrorCategory.IAP:
        // Show user-friendly message, allow retry
        this.showIAPError(error);
        break;

      case ErrorCategory.PhotoLibrary:
        // Request permissions or show limited access
        this.handlePhotoLibraryError(error);
        break;

      case ErrorCategory.Validation:
        // Attempt migration or show corruption message
        this.attemptMigration(error);
        break;
    }
  }
}

// Transactional saves
class ProjectPersistence {
  async saveProject(project: CollageProject): Promise<void> {
    const tempPath = `${project.id}/project.tmp.json`;
    const finalPath = `${project.id}/project.json`;
    const backupPath = `${project.id}/project.backup.json`;

    try {
      // Write to temp file
      await RNFS.writeFile(tempPath, JSON.stringify(project));

      // Backup existing
      if (await RNFS.exists(finalPath)) {
        await RNFS.moveFile(finalPath, backupPath);
      }

      // Atomic rename
      await RNFS.moveFile(tempPath, finalPath);

      // Clean up backup after success
      await RNFS.unlink(backupPath);
    } catch (error) {
      // Restore from backup
      if (await RNFS.exists(backupPath)) {
        await RNFS.moveFile(backupPath, finalPath);
      }
      throw error;
    }
  }
}
```

## Testing Strategy

### Unit Tests

```typescript
// Geometry and transforms
describe('Transform2D', () => {
  test('applies rotation correctly', () => {
    const transform = { x: 100, y: 100, scale: 1, rotationDeg: 90 };
    const point = applyTransform({ x: 10, y: 0 }, transform);
    expect(point).toBeCloseTo({ x: 100, y: 110 });
  });
});

// Color matrix operations
describe('EffectsEngine', () => {
  test('applies brightness adjustment', () => {
    const effects = { brightness: 0.5 };
    const matrix = buildColorMatrix(effects);
    expect(matrix[4]).toBe(0.5 * 255); // Red offset
  });
});

// History management
describe('HistoryManager', () => {
  test('undo reverts last action', () => {
    const manager = new HistoryManager();
    manager.record({ action: 'updateSlot', payload: {...} });
    manager.undo();
    expect(manager.canRedo()).toBe(true);
  });
});

// Project serialization
describe('ProjectPersistence', () => {
  test('serializes and deserializes project', async () => {
    const project = createMockProject();
    await persistence.saveProject(project);
    const loaded = await persistence.loadProject(project.id);
    expect(loaded).toEqual(project);
  });
});
```

### Integration Tests

```typescript
// Template instantiation
describe('Template System', () => {
  test('creates project from template', async () => {
    const template = await loadTemplate('3x3-rounded');
    const project = await createProjectFromTemplate(template);
    expect(project.slots).toHaveLength(9);
  });
});

// Smart fill algorithm
describe('Smart Fill', () => {
  test('matches photos to slots by aspect ratio', async () => {
    const photos = await getRecentPhotos(9);
    const slots = createGridSlots(3, 3);
    const assignments = smartFill(photos, slots);
    expect(assignments).toHaveLength(9);
  });
});

// Effects pipeline
describe('Effects Pipeline', () => {
  test('applies multiple effects in order', () => {
    const image = loadTestImage();
    const effects = { brightness: 0.2, blurPx: 5, vignette: 0.3 };
    const result = applyEffects(image, effects);
    expect(result).toBeDefined();
  });
});
```

### Visual Regression Tests

```typescript
// Canvas rendering
describe('Canvas Rendering', () => {
  test('renders 3x3 template consistently', async () => {
    const project = await loadFixtureProject('3x3-sample');
    const snapshot = await renderToSnapshot(project);
    expect(snapshot).toMatchImageSnapshot({
      failureThreshold: 0.01,
      failureThresholdType: 'percent',
    });
  });
});
```

### E2E Tests (Detox)

```typescript
describe('Project Creation Flow', () => {
  it('should create project from template', async () => {
    await element(by.id('gallery-screen')).tap();
    await element(by.id('templates-tab')).tap();
    await element(by.id('template-3x3')).tap();
    await expect(element(by.id('editor-screen'))).toBeVisible();
  });

  it('should import photo and apply effect', async () => {
    await element(by.id('photos-tab')).tap();
    await element(by.id('photo-0')).longPress();
    await element(by.id('slot-0')).tap();
    await element(by.id('effects-tab')).tap();
    await element(by.id('preset-bw')).tap();
    await expect(element(by.id('slot-0-image'))).toBeVisible();
  });
});
```

## Performance Optimizations

### 1. Image Pipeline

```typescript
class ImagePipeline {
  // Downscale on import
  async importImage(uri: string, targetSize: number): Promise<MediaRef> {
    const { width, height } = await getImageDimensions(uri);
    const scale = Math.min(1, targetSize / Math.max(width, height));

    if (scale < 1) {
      // Downscale before storing
      const resized = await ImageResizer.createResizedImage(
        uri,
        width * scale,
        height * scale,
        'JPEG',
        85,
      );
      uri = resized.uri;
    }

    // Calculate hash for deduplication
    const hash = await this.calculateHash(uri);
    const existingPath = await this.findByHash(hash);

    if (existingPath) {
      return { path: existingPath, width, height, hash };
    }

    // Copy to app storage
    const destPath = `assets/${hash}.jpg`;
    await RNFS.copyFile(uri, destPath);

    return { path: destPath, width, height, hash };
  }

  // LRU cache for decoded images
  private imageCache = new LRUCache<string, SkImage>({
    max: 50,
    maxSize: 200 * 1024 * 1024, // 200MB
    sizeCalculation: img => img.width() * img.height() * 4,
  });

  async loadImage(path: string): Promise<SkImage> {
    if (this.imageCache.has(path)) {
      return this.imageCache.get(path)!;
    }

    const image = await Skia.Image.MakeImageFromEncoded(
      await RNFS.readFile(path, 'base64'),
    );

    this.imageCache.set(path, image);
    return image;
  }
}
```

### 2. Render Optimizations

```typescript
class OptimizedRenderer {
  // Dirty region tracking
  private dirtyRegions: Set<UUID> = new Set();

  markDirty(id: UUID): void {
    this.dirtyRegions.add(id);
  }

  // Offscreen rendering for complex effects
  renderSlotOffscreen(slot: SlotSpec): SkImage {
    const surface = Skia.Surface.Make(slot.width, slot.height);
    const canvas = surface.getCanvas();

    // Render slot content
    this.renderSlotContent(canvas, slot);

    // Apply effects
    if (slot.effects) {
      return this.effectsEngine.applyEffects(
        surface.makeImageSnapshot(),
        slot.effects,
      );
    }

    return surface.makeImageSnapshot();
  }

  // Disable expensive effects during interaction
  shouldRenderShadows(): boolean {
    return this.viewport.scale > 0.5 && !this.isInteracting;
  }

  shouldRenderBlur(): boolean {
    return this.viewport.scale > 0.75 && !this.isInteracting;
  }
}
```

### 3. Memory Management

```typescript
class MemoryManager {
  private memoryWarningListener: EmitterSubscription;

  constructor() {
    this.memoryWarningListener = AppState.addEventListener(
      'memoryWarning',
      this.handleMemoryWarning,
    );
  }

  handleMemoryWarning = (): void => {
    // Clear caches
    imagePipeline.clearCache();

    // Reduce preview quality
    this.previewQuality = 'low';

    // Force garbage collection of unused images
    this.releaseUnusedResources();

    // Notify user if critical
    if (this.getMemoryUsage() > 0.9) {
      Alert.alert(
        'Memory Warning',
        'The app is using a lot of memory. Consider closing other apps.',
      );
    }
  };
}
```

## Security Considerations

### 1. Data Isolation

- All project data stored in app sandbox
- No network requests (zero attack surface)
- Photo Library access scoped to minimum required

### 2. Input Validation

```typescript
class ProjectValidator {
  validate(data: unknown): CollageProject {
    // Schema validation
    const result = CollageProjectSchema.safeParse(data);

    if (!result.success) {
      throw new ValidationError('Invalid project data', result.error);
    }

    // Sanitize file paths
    result.data.slots.forEach(slot => {
      if (slot.media) {
        slot.media.path = this.sanitizePath(slot.media.path);
      }
    });

    return result.data;
  }

  private sanitizePath(path: string): string {
    // Prevent directory traversal
    return path.replace(/\.\./g, '').replace(/^\//, '');
  }
}
```

### 3. IAP Security

```typescript
class IAPManager {
  async purchasePro(): Promise<boolean> {
    try {
      const purchase = await RNIap.requestPurchase({
        sku: 'com.swipemosaic.pro',
      });

      // Verify receipt with StoreKit
      const receipt = await RNIap.getReceiptIOS();
      const isValid = await this.verifyReceipt(receipt);

      if (isValid) {
        await this.unlockPro();
        return true;
      }

      return false;
    } catch (error) {
      this.handlePurchaseError(error);
      return false;
    }
  }

  private async verifyReceipt(receipt: string): Promise<boolean> {
    // Local receipt validation (no server)
    // StoreKit 2 provides cryptographic validation
    return await RNIap.validateReceiptIos({
      receiptBody: receipt,
      isTest: __DEV__,
    });
  }
}
```

## Accessibility Implementation

### 1. VoiceOver Support

```typescript
// Accessible canvas elements
<Canvas style={styles.canvas}>
  {project.slots.map(slot => (
    <Group
      key={slot.id}
      accessible={true}
      accessibilityLabel={`Photo slot ${slot.id}`}
      accessibilityHint="Double tap to select and edit"
      accessibilityRole="image"
    >
      {renderSlot(slot)}
    </Group>
  ))}
</Canvas>

// Accessible controls
<TouchableOpacity
  accessible={true}
  accessibilityLabel="Undo last action"
  accessibilityRole="button"
  onPress={handleUndo}
>
  <Icon name="undo" />
</TouchableOpacity>
```

### 2. Dynamic Type

```typescript
const useScaledFontSize = (baseSize: number): number => {
  const fontScale = PixelRatio.getFontScale();
  return baseSize * fontScale;
};

// In components
const styles = StyleSheet.create({
  title: {
    fontSize: useScaledFontSize(24),
  },
});
```

### 3. Reduce Motion

```typescript
const useReducedMotion = (): boolean => {
  const [isReduceMotionEnabled, setIsReduceMotionEnabled] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setIsReduceMotionEnabled);
  }, []);

  return isReduceMotionEnabled;
};

// Conditional animations
const animationConfig = useReducedMotion()
  ? { duration: 0 }
  : { duration: 300, easing: Easing.bezier(0.25, 0.1, 0.25, 1) };
```

## Internationalization

### 1. Translation System

```typescript
// i18n/index.ts
import en from './locales/en.json';
import ru from './locales/ru.json';
// ... other locales

const translations = { en, ru, es, de, fr, pt, ja, zh, ko, uk };

class I18n {
  private locale: string;

  constructor() {
    this.locale = this.detectLocale();
  }

  t(key: string, params?: Record<string, string>): string {
    const translation = this.getTranslation(key);

    if (!params) return translation;

    return Object.entries(params).reduce(
      (str, [key, value]) => str.replace(`{{${key}}}`, value),
      translation,
    );
  }

  private detectLocale(): string {
    const systemLocale =
      NativeModules.SettingsManager.settings.AppleLocale ||
      NativeModules.SettingsManager.settings.AppleLanguages[0];
    const language = systemLocale.split('_')[0];
    return translations[language] ? language : 'en';
  }
}

export const i18n = new I18n();
```

### 2. Locale-Specific Formatting

```typescript
// Number formatting
const formatNumber = (value: number, locale: string): string => {
  return new Intl.NumberFormat(locale).format(value);
};

// Date formatting
const formatDate = (date: Date, locale: string): string => {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};
```

## Design Decisions and Rationales

### 1. Why Skia over Native Canvas?

- **Cross-platform consistency**: Identical rendering on iOS/Android
- **Advanced effects**: Built-in support for color matrices, shaders, filters
- **Performance**: GPU-accelerated, efficient for complex compositions
- **Export quality**: Direct image snapshot without quality loss

### 2. Why Zustand over Redux?

- **Simplicity**: Less boilerplate, easier to understand
- **Performance**: Selective subscriptions, no unnecessary re-renders
- **TypeScript**: Excellent type inference
- **Size**: Smaller bundle size (~1KB vs ~10KB)

### 3. Why MMKV over AsyncStorage?

- **Speed**: 10-30x faster than AsyncStorage
- **Synchronous**: No async overhead for simple reads
- **Encryption**: Built-in encryption support
- **Size**: No size limitations

### 4. Why Reanimated over Animated?

- **Performance**: Runs on UI thread, 60fps guaranteed
- **Gestures**: Seamless integration with gesture-handler
- **Worklets**: JavaScript on UI thread for complex animations
- **Modern API**: Shared values, derived values, better DX

## Migration Strategy

### Version Migration System

```typescript
interface Migration {
  from: number;
  to: number;
  migrate: (data: any) => any;
}

const migrations: Migration[] = [
  {
    from: 1,
    to: 2,
    migrate: data => ({
      ...data,
      canvas: {
        ...data.canvas,
        dpi: 300, // Add DPI field
      },
    }),
  },
  // Future migrations...
];

class MigrationManager {
  migrate(data: any, currentVersion: number): CollageProject {
    let migrated = data;

    for (const migration of migrations) {
      if (migration.from >= currentVersion) {
        migrated = migration.migrate(migrated);
      }
    }

    migrated.version = CURRENT_VERSION;
    return migrated;
  }
}
```

This design provides a comprehensive blueprint for implementing SwipeMosaic with clear architectural boundaries, performance considerations, and extensibility for future features.
