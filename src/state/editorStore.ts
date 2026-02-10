import { create } from 'zustand';
import { CollageProject, SlotSpec, LayerSpec, HistoryEntry } from '../types/project';

interface EditorState {
  currentProject: CollageProject | null;
  selectedSlotId: string | null;
  selectedLayerId: string | null;
  historyIndex: number;
  
  setProject: (project: CollageProject) => void;
  selectSlot: (id: string | null) => void;
  selectLayer: (id: string | null) => void;
  updateSlot: (id: string, updates: Partial<SlotSpec>) => void;
  updateLayer: (id: string, updates: Partial<LayerSpec>) => void;
  addLayer: (layer: LayerSpec) => void;
  removeLayer: (id: string) => void;
  updateCanvasBackground: (color: string) => void;
  updateCanvasRatio: (widthPx: number, heightPx: number) => void;
  updateCanvasBorderWidth: (widthPx: number) => void;
  updateCanvasCornerRadius: (radiusPx: number) => void;
  updateCanvasPadding: (paddingPx: number) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: (action: string, payload: any) => void;
}

const createSnapshot = (project: CollageProject): Partial<CollageProject> => ({
  name: project.name,
  canvas: project.canvas,
  slots: project.slots,
  layers: project.layers,
  updatedAt: project.updatedAt,
  watermark: project.watermark,
});

const buildHistoryEntry = (
  action: string,
  payload: any,
  snapshot: Partial<CollageProject>,
): HistoryEntry => ({
  id: Date.now().toString(),
  action,
  payload,
  snapshot,
});

export const useEditorStore = create<EditorState>((set, get) => ({
  currentProject: null,
  selectedSlotId: null,
  selectedLayerId: null,
  historyIndex: -1,

  setProject: (project) => {
    const initialSnapshot = createSnapshot(project);
    const history =
      project.history.length > 0
        ? project.history
        : [buildHistoryEntry('init', null, initialSnapshot)];

    set({
      currentProject: {
        ...project,
        history,
      },
      historyIndex: history.length - 1,
      selectedSlotId: null,
      selectedLayerId: null,
    });
  },

  selectSlot: (id) => set({ selectedSlotId: id, selectedLayerId: null }),

  selectLayer: (id) => set({ selectedLayerId: id, selectedSlotId: null }),

  updateSlot: (id, updates) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const slots = currentProject.slots.map(slot =>
      slot.id === id ? { ...slot, ...updates } : slot
    );

    const nextProject = {
      ...currentProject,
      slots,
      updatedAt: Date.now(),
    };
    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry('updateSlot', { id, updates }, createSnapshot(nextProject)),
    ];

    set({
      currentProject: {
        ...nextProject,
        history: newHistory,
      },
      historyIndex: newHistory.length - 1,
    });
  },

  updateLayer: (id, updates) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const layers = currentProject.layers.map(layer =>
      layer.id === id ? { ...layer, ...updates } : layer
    );

    const nextProject = {
      ...currentProject,
      layers,
      updatedAt: Date.now(),
    };
    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry('updateLayer', { id, updates }, createSnapshot(nextProject)),
    ];

    set({
      currentProject: {
        ...nextProject,
        history: newHistory,
      },
      historyIndex: newHistory.length - 1,
    });
  },

  addLayer: (layer) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const nextProject = {
      ...currentProject,
      layers: [...currentProject.layers, layer],
      updatedAt: Date.now(),
    };
    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry('addLayer', { layerId: layer.id }, createSnapshot(nextProject)),
    ];

    set({
      currentProject: {
        ...nextProject,
        history: newHistory,
      },
      historyIndex: newHistory.length - 1,
    });
  },

  removeLayer: (id) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const nextProject = {
      ...currentProject,
      layers: currentProject.layers.filter(l => l.id !== id),
      updatedAt: Date.now(),
    };
    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry('removeLayer', { id }, createSnapshot(nextProject)),
    ];

    set({
      currentProject: {
        ...nextProject,
        history: newHistory,
      },
      historyIndex: newHistory.length - 1,
    });
  },

  updateCanvasBackground: (color) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;
    if (currentProject.canvas.background.type === 'color' && currentProject.canvas.background.color === color) {
      return;
    }

    const nextProject = {
      ...currentProject,
      canvas: {
        ...currentProject.canvas,
        background: { type: 'color' as const, color },
      },
      updatedAt: Date.now(),
    };
    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry('updateCanvasBackground', { color }, createSnapshot(nextProject)),
    ];

    set({
      currentProject: {
        ...nextProject,
        history: newHistory,
      },
      historyIndex: newHistory.length - 1,
    });
  },

  updateCanvasRatio: (widthPx, heightPx) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;
    const { canvas, slots } = currentProject;
    if (canvas.widthPx === widthPx && canvas.heightPx === heightPx) return;

    const scaleX = widthPx / canvas.widthPx;
    const scaleY = heightPx / canvas.heightPx;

    const rescaledSlots = slots.map(slot => ({
      ...slot,
      width: slot.width * scaleX,
      height: slot.height * scaleY,
      transform: {
        ...slot.transform,
        x: slot.transform.x * scaleX,
        y: slot.transform.y * scaleY,
      },
    }));

    const nextProject = {
      ...currentProject,
      canvas: { ...canvas, widthPx, heightPx },
      slots: rescaledSlots,
      updatedAt: Date.now(),
    };
    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry('updateCanvasRatio', { widthPx, heightPx }, createSnapshot(nextProject)),
    ];

    set({
      currentProject: { ...nextProject, history: newHistory },
      historyIndex: newHistory.length - 1,
    });
  },

  updateCanvasBorderWidth: (widthPx) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const normalizedWidth = Math.max(0, Math.round(widthPx));
    const currentWidth = currentProject.canvas.border?.widthPx ?? 0;
    if (currentWidth === normalizedWidth) return;
    const borderColor = currentProject.canvas.border?.color ?? '#FFFFFF';

    const nextProject = {
      ...currentProject,
      canvas: {
        ...currentProject.canvas,
        border: normalizedWidth > 0
          ? {
              color: borderColor,
              widthPx: normalizedWidth,
            }
          : undefined,
      },
      slots: currentProject.slots.map(slot => ({
        ...slot,
        border: normalizedWidth > 0
          ? {
              color: borderColor,
              widthPx: normalizedWidth,
            }
          : undefined,
      })),
      updatedAt: Date.now(),
    };

    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry(
        'updateCanvasBorderWidth',
        { widthPx: normalizedWidth },
        createSnapshot(nextProject),
      ),
    ];

    set({
      currentProject: { ...nextProject, history: newHistory },
      historyIndex: newHistory.length - 1,
    });
  },

  updateCanvasCornerRadius: (radiusPx) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const normalizedRadius = Math.max(0, Math.round(radiusPx));
    if (currentProject.canvas.cornerRadiusPx === normalizedRadius) return;

    const nextProject = {
      ...currentProject,
      canvas: {
        ...currentProject.canvas,
        cornerRadiusPx: normalizedRadius,
      },
      slots: currentProject.slots.map(slot => {
        if (slot.shape.type !== 'rect') return slot;
        return {
          ...slot,
          shape: {
            ...slot.shape,
            rx: normalizedRadius,
            ry: normalizedRadius,
          },
        };
      }),
      updatedAt: Date.now(),
    };

    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry(
        'updateCanvasCornerRadius',
        { radiusPx: normalizedRadius },
        createSnapshot(nextProject),
      ),
    ];

    set({
      currentProject: { ...nextProject, history: newHistory },
      historyIndex: newHistory.length - 1,
    });
  },

  updateCanvasPadding: (paddingPx) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const maxPadding = Math.floor(Math.min(currentProject.canvas.widthPx, currentProject.canvas.heightPx) * 0.35);
    const normalizedPadding = Math.max(0, Math.min(maxPadding, Math.round(paddingPx)));
    const currentPadding = currentProject.canvas.paddingPx ?? 0;
    if (currentPadding === normalizedPadding) return;

    const nextProject = {
      ...currentProject,
      canvas: {
        ...currentProject.canvas,
        paddingPx: normalizedPadding,
      },
      updatedAt: Date.now(),
    };

    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      buildHistoryEntry(
        'updateCanvasPadding',
        { paddingPx: normalizedPadding },
        createSnapshot(nextProject),
      ),
    ];

    set({
      currentProject: { ...nextProject, history: newHistory },
      historyIndex: newHistory.length - 1,
    });
  },

  pushHistory: (action, payload) => {
    const { currentProject, historyIndex } = get();
    if (!currentProject) return;

    const entry = buildHistoryEntry(action, payload, createSnapshot(currentProject));

    const newHistory = [
      ...currentProject.history.slice(0, historyIndex + 1),
      entry,
    ];

    set({
      currentProject: {
        ...currentProject,
        history: newHistory,
      },
      historyIndex: newHistory.length - 1,
    });
  },

  undo: () => {
    const { historyIndex, currentProject } = get();
    if (historyIndex <= 0 || !currentProject) return;

    const prevEntry = currentProject.history[historyIndex - 1];
    if (prevEntry.snapshot) {
      set({
        currentProject: {
          ...currentProject,
          ...prevEntry.snapshot,
        },
        historyIndex: historyIndex - 1,
      });
    }
  },

  redo: () => {
    const { historyIndex, currentProject } = get();
    if (!currentProject || historyIndex >= currentProject.history.length - 1) return;

    const nextEntry = currentProject.history[historyIndex + 1];
    if (nextEntry.snapshot) {
      set({
        currentProject: {
          ...currentProject,
          ...nextEntry.snapshot,
        },
        historyIndex: historyIndex + 1,
      });
    }
  },
}));
