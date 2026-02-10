import {
  launchImageLibrary,
  ImagePickerResponse,
  Asset,
} from 'react-native-image-picker';
import ImageCropPicker from 'react-native-image-crop-picker';
import { PermissionsAndroid, Platform, Alert } from 'react-native';
import RNFS from 'react-native-fs';
import { MediaRef } from '../types/project';
import { generateUUID } from '../utils/uuid';

export class PhotoService {
  private static instance: PhotoService;
  private cache: Map<string, string> = new Map();

  static getInstance(): PhotoService {
    if (!PhotoService.instance) {
      PhotoService.instance = new PhotoService();
    }
    return PhotoService.instance;
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'ios') {
      // iOS permissions are handled by Info.plist
      return true;
    }

    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: 'Photo Library Permission',
            message:
              'SwipeMosaic needs access to your photos to create collages',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }

    return false;
  }

  async pickPhotos(maxPhotos: number = 10): Promise<MediaRef[]> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      Alert.alert(
        'Permission Required',
        'Please grant photo library access in Settings',
      );
      return [];
    }

    return new Promise(resolve => {
      launchImageLibrary(
        {
          mediaType: 'photo',
          selectionLimit: maxPhotos,
          quality: 0.8,
        },
        async (response: ImagePickerResponse) => {
          if (response.didCancel) {
            resolve([]);
            return;
          }

          if (response.errorCode) {
            Alert.alert(
              'Error',
              response.errorMessage || 'Failed to pick photos',
            );
            resolve([]);
            return;
          }

          if (response.assets) {
            const mediaRefs = await Promise.all(
              response.assets.map(asset => this.processAsset(asset)),
            );
            resolve(mediaRefs.filter(Boolean) as MediaRef[]);
          } else {
            resolve([]);
          }
        },
      );
    });
  }

  async pickPhotoForCrop(): Promise<MediaRef | null> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      Alert.alert(
        'Permission Required',
        'Please grant photo library access in Settings',
      );
      return null;
    }

    if (Platform.OS !== 'ios') {
      Alert.alert(
        'Not Available',
        'Native crop is currently available on iOS only.',
      );
      return null;
    }

    try {
      const response = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
        quality: 1,
        presentationStyle: 'fullScreen',
        // The native iOS picker supports this key in legacy mode.
        allowsEditing: true,
      } as any);

      if (response.didCancel) {
        return null;
      }

      if (response.errorCode) {
        Alert.alert(
          'Error',
          response.errorMessage || 'Failed to crop photo',
        );
        return null;
      }

      const asset = response.assets?.[0];
      if (!asset) {
        return null;
      }

      return this.processAsset(asset);
    } catch (error) {
      console.error('Error cropping photo:', error);
      return null;
    }
  }

  async cropExistingPhoto(
    sourcePath: string,
    sourceWidth: number,
    sourceHeight: number,
  ): Promise<MediaRef | null> {
    if (Platform.OS !== 'ios') {
      Alert.alert('Not Available', 'Native crop is currently available on iOS only.');
      return null;
    }

    const fileUri = sourcePath.startsWith('file://')
      ? sourcePath
      : `file://${sourcePath}`;

    try {
      const result = await ImageCropPicker.openCropper({
        mediaType: 'photo',
        path: fileUri,
        width: sourceWidth,
        height: sourceHeight,
        cropping: true,
        freeStyleCropEnabled: true,
        includeBase64: false,
        compressImageQuality: 1,
      });

      const plainPath = result.path.startsWith('file://')
        ? result.path.replace('file://', '')
        : result.path;

      const copiedPath = await this.copyToAppStorage(plainPath);
      const finalPath = copiedPath ?? plainPath;
      const hash = await this.calculateHash(finalPath);

      return {
        path: finalPath,
        width: result.width,
        height: result.height,
        hash,
      };
    } catch (error: any) {
      if (error?.code === 'E_PICKER_CANCELLED' || error?.message?.includes('cancelled')) {
        return null;
      }
      console.error('Error in cropExistingPhoto:', error);
      Alert.alert('Error', 'Failed to crop photo. Please try again.');
      return null;
    }
  }

  private async processAsset(asset: Asset): Promise<MediaRef | null> {
    if (!asset.uri || !asset.width || !asset.height) {
      return null;
    }

    try {
      const originalPath = (asset as Asset & { originalPath?: string }).originalPath;
      const sourceCandidates = [asset.uri, originalPath].filter(
        (value): value is string => Boolean(value),
      );

      let copiedPath: string | null = null;
      let fallbackPath = asset.uri;
      for (const source of sourceCandidates) {
        fallbackPath = source;
        copiedPath = await this.copyToAppStorage(source, asset.width, asset.height);
        if (copiedPath) {
          break;
        }
      }

      const path = copiedPath ?? fallbackPath;
      const hash = await this.calculateHash(path);

      return {
        path,
        width: asset.width,
        height: asset.height,
        hash,
      };
    } catch (error) {
      console.error('Error processing asset:', error);
      return null;
    }
  }

  private async copyToAppStorage(
    sourcePath: string,
    sourceWidth?: number,
    sourceHeight?: number,
  ): Promise<string | null> {
    try {
      const fileName = `${generateUUID()}.jpg`;
      const destPath = `${RNFS.DocumentDirectoryPath}/media/${fileName}`;
      await RNFS.mkdir(`${RNFS.DocumentDirectoryPath}/media`);

      if (
        Platform.OS === 'ios' &&
        (sourcePath.startsWith('ph://') || sourcePath.startsWith('assets-library://')) &&
        sourceWidth &&
        sourceHeight
      ) {
        await RNFS.copyAssetsFileIOS(
          sourcePath,
          destPath,
          sourceWidth,
          sourceHeight,
          1,
          1,
          'contain',
        );
        return destPath;
      }

      const normalizedSource = sourcePath.startsWith('file://')
        ? sourcePath.replace('file://', '')
        : sourcePath;

      try {
        await RNFS.copyFile(normalizedSource, destPath);
        return destPath;
      } catch {
        await RNFS.copyFile(sourcePath, destPath);
        return destPath;
      }
    } catch (error) {
      console.warn('Failed to copy picked asset to app storage:', error);
      return null;
    }
  }

  private async calculateHash(filePath: string): Promise<string> {
    try {
      if (
        filePath.startsWith('content://') ||
        filePath.startsWith('ph://') ||
        filePath.startsWith('assets-library://')
      ) {
        return `${filePath}-${Date.now()}`;
      }

      const normalizedPath = filePath.startsWith('file://')
        ? filePath.replace('file://', '')
        : filePath;

      // Simple hash based on file stats
      const stats = await RNFS.stat(normalizedPath);
      return `${stats.size}-${stats.mtime}`;
    } catch (error) {
      return generateUUID();
    }
  }

  async downscaleImage(
    sourcePath: string,
    maxWidth: number,
    maxHeight: number,
  ): Promise<string> {
    // Check cache
    const cacheKey = `${sourcePath}-${maxWidth}x${maxHeight}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    // TODO: Implement actual image downscaling
    // For now, return original path
    this.cache.set(cacheKey, sourcePath);
    return sourcePath;
  }

  clearCache(): void {
    this.cache.clear();
  }

  async getRecentPhotos(limit: number = 20): Promise<MediaRef[]> {
    // TODO: Implement using @react-native-community/cameraroll
    // For now, return empty array
    return [];
  }
}

export default PhotoService.getInstance();
