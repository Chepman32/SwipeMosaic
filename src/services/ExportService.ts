import { CollageProject } from '../types/project';
import RNFS from 'react-native-fs';
import CameraRoll from '@react-native-community/cameraroll';
import { Platform, Alert } from 'react-native';

export interface ExportOptions {
  format: 'jpeg' | 'png' | 'heic';
  quality: number; // 0-100
  width?: number;
  height?: number;
  includeWatermark?: boolean;
}

export class ExportService {
  private static instance: ExportService;

  static getInstance(): ExportService {
    if (!ExportService.instance) {
      ExportService.instance = new ExportService();
    }
    return ExportService.instance;
  }

  async exportProject(
    project: CollageProject,
    options: ExportOptions,
  ): Promise<string | null> {
    try {
      // Render project to image using Skia
      const imagePath = await this.renderToImage(project, options);

      if (!imagePath) {
        throw new Error('Failed to render image');
      }

      // Save to Photos
      const savedPath = await this.saveToPhotos(imagePath);

      // Clean up temp file
      await RNFS.unlink(imagePath);

      return savedPath;
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Export Failed', 'Could not save collage to Photos');
      return null;
    }
  }

  private async renderToImage(
    project: CollageProject,
    options: ExportOptions,
  ): Promise<string | null> {
    // TODO: Implement Skia rendering
    // This will use makeImageSnapshot() from Skia Canvas

    const { canvas } = project;
    const width = options.width || canvas.widthPx;
    const height = options.height || canvas.heightPx;

    // For now, return a placeholder path
    const tempPath = `${RNFS.CachesDirectoryPath}/export_${Date.now()}.${
      options.format
    }`;

    // Actual implementation will:
    // 1. Create Skia Surface with dimensions
    // 2. Render background
    // 3. Render all slots with images and effects
    // 4. Render all layers
    // 5. Add watermark if needed
    // 6. Take snapshot and save to file

    return tempPath;
  }

  private async saveToPhotos(imagePath: string): Promise<string> {
    try {
      const result = await CameraRoll.save(imagePath, {
        type: 'photo',
        album: 'SwipeMosaic',
      });
      return result;
    } catch (error) {
      console.error('Save to photos error:', error);
      throw error;
    }
  }

  async generateThumbnail(
    project: CollageProject,
    size: number = 300,
  ): Promise<string | null> {
    try {
      const thumbnailPath = `${RNFS.DocumentDirectoryPath}/thumbnails/${project.id}.jpg`;

      // Ensure directory exists
      await RNFS.mkdir(`${RNFS.DocumentDirectoryPath}/thumbnails`);

      // TODO: Render thumbnail using Skia at smaller size
      // For now, return placeholder

      return thumbnailPath;
    } catch (error) {
      console.error('Thumbnail generation error:', error);
      return null;
    }
  }

  async addWatermark(imagePath: string): Promise<string> {
    // TODO: Implement watermark overlay using Skia
    // Add "SwipeMosaic" text in corner with semi-transparent background
    return imagePath;
  }
}

export default ExportService.getInstance();
