import { CollageProject } from '../types/project';
import RNFS from 'react-native-fs';
import { MMKV } from 'react-native-mmkv';
import { generateUUID } from '../utils/uuid';

const storage = new MMKV();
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

  async createProjectFromTemplate(
    templateId: string,
    name: string = 'Untitled Collage',
  ): Promise<CollageProject> {
    // TODO: Load template from JSON files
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
      slots: [],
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
