import { CollageProject, SlotSpec } from '../types/project';
import RNFS from 'react-native-fs';
import { MMKV } from 'react-native-mmkv';
import { generateUUID } from '../utils/uuid';

type StorageLike = {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
};

type ProjectMeta = {
  id: string;
  name: string;
  updatedAt: number;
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
  private directoriesReady: Promise<void>;

  private constructor() {
    this.projectsDir = `${RNFS.DocumentDirectoryPath}/projects`;
    this.directoriesReady = this.ensureDirectories();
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

  private async waitForDirectories(): Promise<void> {
    await this.directoriesReady;
  }

  private getProjectPath(projectId: string): string {
    return `${this.projectsDir}/${projectId}.json`;
  }

  private toProjectMeta(project: CollageProject): ProjectMeta {
    return {
      id: project.id,
      name: project.name,
      updatedAt: project.updatedAt,
    };
  }

  private setProjectIndex(index: ProjectMeta[]): void {
    try {
      storage.set(PROJECTS_KEY, JSON.stringify(index));
    } catch (error) {
      console.error('Error writing project index:', error);
    }
  }

  private async getProjectIdsFromDisk(): Promise<string[]> {
    await this.waitForDirectories();

    const entries = await RNFS.readDir(this.projectsDir);
    return entries
      .filter(entry => entry.isFile() && entry.name.endsWith('.json'))
      .map(entry => entry.name.replace(/\.json$/, ''));
  }

  async saveProject(project: CollageProject): Promise<boolean> {
    try {
      await this.waitForDirectories();
      const projectPath = this.getProjectPath(project.id);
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
      await this.waitForDirectories();
      const projectPath = this.getProjectPath(projectId);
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
      await this.waitForDirectories();
      const projectPath = this.getProjectPath(projectId);
      if (await RNFS.exists(projectPath)) {
        await RNFS.unlink(projectPath);
      }

      const thumbnailPath = `${RNFS.DocumentDirectoryPath}/thumbnails/${projectId}.jpg`;
      if (await RNFS.exists(thumbnailPath)) {
        await RNFS.unlink(thumbnailPath);
      }

      // Remove from index
      const index = this.getProjectIndex();
      const updatedIndex = index.filter(p => p.id !== projectId);
      this.setProjectIndex(updatedIndex);

      return true;
    } catch (error) {
      console.error('Error deleting project:', error);
      return false;
    }
  }

  async deleteAllProjects(): Promise<boolean> {
    try {
      await this.waitForDirectories();
      const projectIds = await this.getProjectIdsFromDisk();

      await Promise.all(
        projectIds.map(async projectId => {
          const projectPath = this.getProjectPath(projectId);
          const thumbnailPath = `${RNFS.DocumentDirectoryPath}/thumbnails/${projectId}.jpg`;

          if (await RNFS.exists(projectPath)) {
            await RNFS.unlink(projectPath);
          }

          if (await RNFS.exists(thumbnailPath)) {
            await RNFS.unlink(thumbnailPath);
          }
        }),
      );

      this.setProjectIndex([]);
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
      await this.waitForDirectories();
      const index = this.getProjectIndex();
      const idsFromIndex = index.map(meta => meta.id);
      const idsFromDisk = await this.getProjectIdsFromDisk();
      const projectIds = Array.from(new Set([...idsFromIndex, ...idsFromDisk]));
      const projects = await Promise.all(
        projectIds.map(projectId => this.loadProject(projectId)),
      );

      const hydratedProjects = projects
        .filter((project): project is CollageProject => Boolean(project))
        .sort((a, b) => b.updatedAt - a.updatedAt);

      this.setProjectIndex(hydratedProjects.map(project => this.toProjectMeta(project)));

      return hydratedProjects;
    } catch (error) {
      console.error('Error listing projects:', error);
      return [];
    }
  }

  private getProjectIndex(): ProjectMeta[] {
    try {
      const indexData = storage.getString(PROJECTS_KEY);
      if (!indexData) {
        return [];
      }

      const parsed = JSON.parse(indexData);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(
        (meta): meta is ProjectMeta =>
          typeof meta?.id === 'string' &&
          typeof meta?.name === 'string' &&
          typeof meta?.updatedAt === 'number',
      );
    } catch {
      return [];
    }
  }

  private async updateProjectIndex(project: CollageProject): Promise<void> {
    try {
      const index = this.getProjectIndex();
      const existingIndex = index.findIndex(p => p.id === project.id);
      const meta = this.toProjectMeta(project);

      if (existingIndex >= 0) {
        index[existingIndex] = meta;
      } else {
        index.push(meta);
      }

      this.setProjectIndex(index);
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

      // ── Creative templates ────────────────────────────────────

      case 'tilt-duo': {
        // Two overlapping Polaroids tossed on a table
        const border = { color: '#FFFFFF', widthPx: 36 };
        const shadow = { color: 'rgba(0,0,0,0.18)', blur: 40, dx: 8, dy: 12 };
        const rr = 40;
        return [
          { id: generateUUID(), width: 1800, height: 2200, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 200, y: 400, scale: 1, rotationDeg: -8 }, clipContent: true, border, shadow },
          { id: generateUUID(), width: 1800, height: 2200, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 1000, y: 400, scale: 1, rotationDeg: 6 }, clipContent: true, border, shadow },
        ];
      }

      case 'diagonal-split': {
        // Three cinematic horizontal bands tilted at -3°
        // Wider than canvas to avoid corner exposure from rotation
        const rr = 20;
        return [
          { id: generateUUID(), width: 3200, height: 920, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: -100, y: 60, scale: 1, rotationDeg: -3 }, clipContent: true },
          { id: generateUUID(), width: 3200, height: 920, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: -50, y: 1040, scale: 1, rotationDeg: -3 }, clipContent: true },
          { id: generateUUID(), width: 3200, height: 920, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 0, y: 2020, scale: 1, rotationDeg: -3 }, clipContent: true },
        ];
      }

      case 'spotlight': {
        // One large hero on the left, 3 smaller slots stacked on the right
        const gap = 24;
        const heroW = 2000;
        const sideW = W - heroW - gap * 3;
        const sideH = (H - gap * 4) / 3;
        return [
          { id: generateUUID(), width: heroW, height: H - gap * 2, shape: { type: 'rect', rx: 36, ry: 36 }, transform: { x: gap, y: gap, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: sideW, height: sideH, shape: { type: 'rect', rx: R, ry: R }, transform: { x: heroW + gap * 2, y: gap, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: sideW, height: sideH, shape: { type: 'rect', rx: R, ry: R }, transform: { x: heroW + gap * 2, y: gap * 2 + sideH, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: sideW, height: sideH, shape: { type: 'rect', rx: R, ry: R }, transform: { x: heroW + gap * 2, y: gap * 3 + sideH * 2, scale: 1, rotationDeg: 0 }, clipContent: true },
        ];
      }

      case 'scattered-polaroids': {
        // Five randomly scattered Polaroid frames
        const border = { color: '#FFFFFF', widthPx: 40 };
        const shadow = { color: 'rgba(0,0,0,0.15)', blur: 30, dx: 6, dy: 10 };
        const rr = 16;
        return [
          { id: generateUUID(), width: 1200, height: 1400, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 100, y: 150, scale: 1, rotationDeg: -12 }, clipContent: true, border, shadow },
          { id: generateUUID(), width: 1100, height: 1300, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 1550, y: 80, scale: 1, rotationDeg: 5 }, clipContent: true, border, shadow },
          { id: generateUUID(), width: 1300, height: 1100, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 200, y: 1500, scale: 1, rotationDeg: 8 }, clipContent: true, border, shadow },
          { id: generateUUID(), width: 1000, height: 1200, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 1600, y: 1350, scale: 1, rotationDeg: -6 }, clipContent: true, border, shadow },
          { id: generateUUID(), width: 1150, height: 1350, shape: { type: 'rect', rx: rr, ry: rr }, transform: { x: 850, y: 700, scale: 1, rotationDeg: -3 }, clipContent: true, border, shadow },
        ];
      }

      case 'diamond-grid': {
        // Four squares rotated 45° in a diamond pattern
        // Rotation pivots at top-left; visual center offset = (0, side * 0.707)
        const side = 1000;
        const offset = side * Math.SQRT2 / 2; // ~707
        const cx = W / 2;
        const cy = H / 2;
        const spread = offset + 30; // gap between diamonds
        return [
          { id: generateUUID(), width: side, height: side, shape: { type: 'rect', rx: 24, ry: 24 }, transform: { x: cx, y: cy - spread - offset, scale: 1, rotationDeg: 45 }, clipContent: true },
          { id: generateUUID(), width: side, height: side, shape: { type: 'rect', rx: 24, ry: 24 }, transform: { x: cx + spread, y: cy - offset, scale: 1, rotationDeg: 45 }, clipContent: true },
          { id: generateUUID(), width: side, height: side, shape: { type: 'rect', rx: 24, ry: 24 }, transform: { x: cx, y: cy + spread - offset, scale: 1, rotationDeg: 45 }, clipContent: true },
          { id: generateUUID(), width: side, height: side, shape: { type: 'rect', rx: 24, ry: 24 }, transform: { x: cx - spread, y: cy - offset, scale: 1, rotationDeg: 45 }, clipContent: true },
        ];
      }

      case 'mosaic-stack': {
        // Asymmetric masonry: 2 tall on left, 1 wide + 2 small + 1 wide on right
        const gap = 24;
        const colW = (W - gap * 3) / 2; // 1464
        const leftH = (H - gap * 3) / 2; // 1464
        const rightTopH = 900;
        const smallSize = (colW - gap) / 2; // 720
        const rightBotH = H - gap * 4 - rightTopH - smallSize; // 1332
        return [
          { id: generateUUID(), width: colW, height: leftH, shape: { type: 'rect', rx: R, ry: R }, transform: { x: gap, y: gap, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: colW, height: leftH, shape: { type: 'rect', rx: R, ry: R }, transform: { x: gap, y: gap * 2 + leftH, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: colW, height: rightTopH, shape: { type: 'rect', rx: R, ry: R }, transform: { x: gap * 2 + colW, y: gap, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: smallSize, height: smallSize, shape: { type: 'rect', rx: R, ry: R }, transform: { x: gap * 2 + colW, y: gap * 2 + rightTopH, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: smallSize, height: smallSize, shape: { type: 'rect', rx: R, ry: R }, transform: { x: gap * 3 + colW + smallSize, y: gap * 2 + rightTopH, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: colW, height: rightBotH, shape: { type: 'rect', rx: R, ry: R }, transform: { x: gap * 2 + colW, y: gap * 3 + rightTopH + smallSize, scale: 1, rotationDeg: 0 }, clipContent: true },
        ];
      }

      case 'peephole': {
        // Three asymmetric circles in triangular composition
        return [
          { id: generateUUID(), width: 1800, height: 1800, shape: { type: 'circle' }, transform: { x: 80, y: 100, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: 1300, height: 1300, shape: { type: 'circle' }, transform: { x: 1620, y: 200, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: 1100, height: 1100, shape: { type: 'circle' }, transform: { x: 950, y: 1800, scale: 1, rotationDeg: 0 }, clipContent: true },
        ];
      }

      case 'film-strip': {
        // Five tall narrow vertical frames with slight tilt
        const frameW = 540;
        const frameH = 2800;
        const totalW = frameW * 5;
        const gutter = (W - totalW) / 6; // ~50
        const rr = 20;
        return Array.from({ length: 5 }, (_, i) => ({
          id: generateUUID(),
          width: frameW,
          height: frameH,
          shape: { type: 'rect' as const, rx: rr, ry: rr },
          transform: { x: gutter + i * (frameW + gutter), y: 100, scale: 1, rotationDeg: -2 },
          clipContent: true,
        }));
      }

      case 'feature-wall': {
        // Hero banner top + 6 thumbnails in 3×2 grid below
        const gap = 24;
        const heroH = 1450;
        const thumbW = (W - gap * 4) / 3; // 976
        const thumbH = (H - heroH - gap * 4) / 2; // 727
        const slots: SlotSpec[] = [
          { id: generateUUID(), width: W - gap * 2, height: heroH, shape: { type: 'rect', rx: 36, ry: 36 }, transform: { x: gap, y: gap, scale: 1, rotationDeg: 0 }, clipContent: true },
        ];
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 3; col++) {
            slots.push({
              id: generateUUID(),
              width: thumbW,
              height: thumbH,
              shape: { type: 'rect', rx: R, ry: R },
              transform: {
                x: gap + col * (thumbW + gap),
                y: heroH + gap * 2 + row * (thumbH + gap),
                scale: 1,
                rotationDeg: 0,
              },
              clipContent: true,
            });
          }
        }
        return slots;
      }

      case 'cross': {
        // Plus/cross shape: center + 4 arms
        const gap = 24;
        const center = 1200;
        const armStart = (W - center) / 2; // 900
        const armEnd = armStart + center; // 2100
        const armThick = center;
        const armLen = armStart - gap * 2; // 852
        return [
          { id: generateUUID(), width: center, height: center, shape: { type: 'rect', rx: R, ry: R }, transform: { x: armStart, y: armStart, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: armThick, height: armLen, shape: { type: 'rect', rx: R, ry: R }, transform: { x: armStart, y: gap, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: armLen, height: armThick, shape: { type: 'rect', rx: R, ry: R }, transform: { x: armEnd + gap, y: armStart, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: armThick, height: armLen, shape: { type: 'rect', rx: R, ry: R }, transform: { x: armStart, y: armEnd + gap, scale: 1, rotationDeg: 0 }, clipContent: true },
          { id: generateUUID(), width: armLen, height: armThick, shape: { type: 'rect', rx: R, ry: R }, transform: { x: gap, y: armStart, scale: 1, rotationDeg: 0 }, clipContent: true },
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
        paddingPx: 0,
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
