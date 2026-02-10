import { CollageProject, SlotSpec } from '../types/project';
import RNFS from 'react-native-fs';
import { MMKV } from 'react-native-mmkv';
import { generateUUID } from '../utils/uuid';

type StorageLike = {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
};

function createStorage(): StorageLike {
  try {
    return new MMKV();
  } catch (error) {
    console.warn('MMKV unavailable, falling back to in-memory storage:', error);
    const memory = new Map<string, string>();
    return {
      getString: key => memory.get(key),
      set: (key, value) => {
        memory.set(key, value);
      },
    };
  }
}

const storage = createStorage();
const PROJECTS_KEY = 'projects_index';

export class ProjectService {
  private static instance: ProjectService;
  private projectsDir: string;

  private constructor() {
    this.projectsDir = `${RNFS.DocumentDirectoryPath}/projects`;
    this.ensureDirectories();
  }

  static getInstance(): ProjectService {
    if (!ProjectService.instance) {
      ProjectService.instance = new ProjectService();
    }
    return ProjectService.instance;
  }

  private async ensureDirectories(): Promise<void> {
    try {
      await RNFS.mkdir(this.projectsDir);
      await RNFS.mkdir(`${RNFS.DocumentDirectoryPath}/media`);
      await RNFS.mkdir(`${RNFS.DocumentDirectoryPath}/thumbnails`);
    } catch (error) {
      console.error('Error creating directories:', error);
    }
  }

  async saveProject(project: CollageProject): Promise<boolean> {
    try {
      const projectPath = `${this.projectsDir}/${project.id}.json`;
      const projectData = JSON.stringify(project, null, 2);

      await RNFS.writeFile(projectPath, projectData, 'utf8');

      // Update index
      await this.updateProjectIndex(project);

      return true;
    } catch (error) {
      console.error('Error saving project:', error);
      return false;
    }
  }

  async loadProject(projectId: string): Promise<CollageProject | null> {
    try {
      const projectPath = `${this.projectsDir}/${projectId}.json`;
      const exists = await RNFS.exists(projectPath);

      if (!exists) {
        return null;
      }

      const projectData = await RNFS.readFile(projectPath, 'utf8');
      const project: CollageProject = JSON.parse(projectData);

      return project;
    } catch (error) {
      console.error('Error loading project:', error);
      return null;
    }
  }

  async deleteProject(projectId: string): Promise<boolean> {
    try {
      const projectPath = `${this.projectsDir}/${projectId}.json`;
      await RNFS.unlink(projectPath);

      // Remove from index
      const index = this.getProjectIndex();
      const updatedIndex = index.filter(p => p.id !== projectId);
      storage.set(PROJECTS_KEY, JSON.stringify(updatedIndex));

      return true;
    } catch (error) {
      console.error('Error deleting project:', error);
      return false;
    }
  }

  async deleteAllProjects(): Promise<boolean> {
    try {
      const index = this.getProjectIndex();

      await Promise.all(
        index.map(async project => {
          const projectPath = `${this.projectsDir}/${project.id}.json`;
          const thumbnailPath = `${RNFS.DocumentDirectoryPath}/thumbnails/${project.id}.jpg`;

          if (await RNFS.exists(projectPath)) {
            await RNFS.unlink(projectPath);
          }

          if (await RNFS.exists(thumbnailPath)) {
            await RNFS.unlink(thumbnailPath);
          }
        }),
      );

      storage.set(PROJECTS_KEY, JSON.stringify([]));
      return true;
    } catch (error) {
      console.error('Error deleting all projects:', error);
      return false;
    }
  }

  async duplicateProject(projectId: string): Promise<CollageProject | null> {
    try {
      const original = await this.loadProject(projectId);
      if (!original) {
        return null;
      }

      const duplicate: CollageProject = {
        ...original,
        id: generateUUID(),
        name: `${original.name} (Copy)`,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await this.saveProject(duplicate);
      return duplicate;
    } catch (error) {
      console.error('Error duplicating project:', error);
      return null;
    }
  }

  async listProjects(): Promise<CollageProject[]> {
    try {
      const index = this.getProjectIndex();
      const projects = await Promise.all(
        index.map(meta => this.loadProject(meta.id)),
      );

      return projects
        .filter(Boolean)
        .sort((a, b) => b!.updatedAt - a!.updatedAt) as CollageProject[];
    } catch (error) {
      console.error('Error listing projects:', error);
      return [];
    }
  }

  private getProjectIndex(): Array<{
    id: string;
    name: string;
    updatedAt: number;
  }> {
    try {
      const indexData = storage.getString(PROJECTS_KEY);
      return indexData ? JSON.parse(indexData) : [];
    } catch (error) {
      return [];
    }
  }

  private async updateProjectIndex(project: CollageProject): Promise<void> {
    try {
      const index = this.getProjectIndex();
      const existingIndex = index.findIndex(p => p.id === project.id);

      const meta = {
        id: project.id,
        name: project.name,
        updatedAt: project.updatedAt,
      };

      if (existingIndex >= 0) {
        index[existingIndex] = meta;
      } else {
        index.push(meta);
      }

      storage.set(PROJECTS_KEY, JSON.stringify(index));
    } catch (error) {
      console.error('Error updating project index:', error);
    }
  }

  private buildGridSlots(
    cols: number,
    rows: number,
    canvasW: number,
    canvasH: number,
    spacing: number,
    cornerRadius: number,
  ): SlotSpec[] {
    const slotW = (canvasW - spacing * (cols + 1)) / cols;
    const slotH = (canvasH - spacing * (rows + 1)) / rows;
    const slots: SlotSpec[] = [];

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        slots.push({
          id: generateUUID(),
          width: slotW,
          height: slotH,
          shape: { type: 'rect', rx: cornerRadius, ry: cornerRadius },
          transform: {
            x: spacing + col * (slotW + spacing),
            y: spacing + row * (slotH + spacing),
            scale: 1,
            rotationDeg: 0,
          },
          clipContent: true,
        });
      }
    }
    return slots;
  }

  private buildTemplateSlots(templateId: string): SlotSpec[] {
    const W = 3000;
    const H = 3000;
    const S = 24;
    const R = 28;

    switch (templateId) {
      case '2x2':
        return this.buildGridSlots(2, 2, W, H, S, R);
      case '3x3':
        return this.buildGridSlots(3, 3, W, H, S, R);
      case '1x2':
        return this.buildGridSlots(1, 2, W, H, S, R);
      case '2x3':
        return this.buildGridSlots(2, 3, W, H, S, R);
      case 'heart': {
        // Heart-like arrangement: 2 circles on top, 3 rects forming the body
        const topR = 600;
        return [
          { id: generateUUID(), width: topR * 2, height: topR * 2, shape: { type: 'circle' }, transform: { x: W / 2 - topR * 2 - S / 2, y: S, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: topR * 2, height: topR * 2, shape: { type: 'circle' }, transform: { x: W / 2 + S / 2, y: S, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: W - S * 2, height: 800, shape: { type: 'rect', rx: R, ry: R }, transform: { x: S, y: topR * 2 - 200, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: W * 0.7, height: 700, shape: { type: 'rect', rx: R, ry: R }, transform: { x: W * 0.15, y: topR * 2 + 560, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: W * 0.35, height: 600, shape: { type: 'rect', rx: R, ry: R }, transform: { x: W * 0.325, y: topR * 2 + 1220, scale: 1, rotationDeg: 0 }, clipContent: true },
        ];
      }
      case 'circle': {
        // Large center circle + 4 smaller circles around it
        const bigR = 800;
        const smallR = 500;
        return [
          { id: generateUUID(), width: bigR * 2, height: bigR * 2, shape: { type: 'circle' }, transform: { x: W / 2 - bigR, y: H / 2 - bigR, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: smallR * 2, height: smallR * 2, shape: { type: 'circle' }, transform: { x: S, y: S, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: smallR * 2, height: smallR * 2, shape: { type: 'circle' }, transform: { x: W - smallR * 2 - S, y: S, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: smallR * 2, height: smallR * 2, shape: { type: 'circle' }, transform: { x: S, y: H - smallR * 2 - S, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: smallR * 2, height: smallR * 2, shape: { type: 'circle' }, transform: { x: W - smallR * 2 - S, y: H - smallR * 2 - S, scale: 1, rotationDeg: 0 }, clipContent: true },
        ];
      }
      default:
        return this.buildGridSlots(2, 2, W, H, S, R);
    }
  }

  async createProjectFromTemplate(
    templateId: string,
    name: string = 'Untitled Collage',
  ): Promise<CollageProject> {
    const project: CollageProject = {
      id: generateUUID(),
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      canvas: {
        widthPx: 3000,
        heightPx: 3000,
        background: { type: 'color', color: '#ffffff' },
        spacingPx: 24,
        cornerRadiusPx: 28,
      },
      slots: this.buildTemplateSlots(templateId),
      layers: [],
      history: [],
      version: 1,
    };

    await this.saveProject(project);
    return project;
  }

  async autoSave(project: CollageProject): Promise<void> {
    // Debounced auto-save
    await this.saveProject(project);
  }
}

export default ProjectService.getInstance();
