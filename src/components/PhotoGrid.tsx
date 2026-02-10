import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Text,
  Dimensions,
} from 'react-native';
import PhotoService from '../services/PhotoService';
import { MediaRef } from '../types/project';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_SIZE = (SCREEN_WIDTH - 60) / 3; // 3 columns with padding

interface PhotoGridProps {
  onSelectPhoto: (photo: MediaRef) => void;
  maxPhotos?: number;
}

export default function PhotoGrid({
  onSelectPhoto,
  maxPhotos = 50,
}: PhotoGridProps) {
  const [photos, setPhotos] = useState<MediaRef[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    try {
      const recentPhotos = await PhotoService.getRecentPhotos(maxPhotos);
      setPhotos(recentPhotos);
    } catch (error) {
      console.error('Error loading photos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMore = async () => {
    const newPhotos = await PhotoService.pickPhotos(10);
    if (newPhotos.length > 0) {
      setPhotos([...newPhotos, ...photos]);
    }
  };

  const renderPhoto = ({ item }: { item: MediaRef }) => (
    <TouchableOpacity
      style={styles.photoItem}
      onPress={() => onSelectPhoto(item)}
    >
      <Image
        source={{ uri: `file://${item.path}` }}
        style={styles.photoImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <TouchableOpacity style={styles.addButton} onPress={handleAddMore}>
      <Text style={styles.addIcon}>+</Text>
      <Text style={styles.addText}>Add Photos</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading photos...</Text>
      </View>
    );
  }

  if (photos.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📷</Text>
        <Text style={styles.emptyText}>No photos yet</Text>
        <TouchableOpacity style={styles.emptyButton} onPress={handleAddMore}>
          <Text style={styles.emptyButtonText}>Add Photos</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      data={photos}
      renderItem={renderPhoto}
      keyExtractor={item => item.hash}
      numColumns={3}
      ListHeaderComponent={renderHeader}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 20,
  },
  addButton: {
    height: ITEM_SIZE,
    margin: 4,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  addIcon: {
    fontSize: 32,
    color: '#3B82F6',
    marginBottom: 4,
  },
  addText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  photoItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    margin: 4,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#6B7280',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
