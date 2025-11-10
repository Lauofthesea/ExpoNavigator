import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Dimensions,
  RefreshControl,
  FlatList,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTrips, subscribe, Trip } from '@/app/lib/tripStore';
import { useTheme } from '@/app/lib/themeContext';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

type PhotoWithMetadata = {
  uri: string;
  tripId: string;
  location: string;
  date: string;
  isFavorite: boolean;
};

export default function GalleryScreen() {
  const { colors } = useTheme();
  const [sortBy, setSortBy] = useState<'date' | 'location' | 'favorite'>('date');
  const [photos, setPhotos] = useState<PhotoWithMetadata[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoWithMetadata | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPhotos();
    const unsub = subscribe(() => loadPhotos());
    return () => unsub();
  }, []);

  function loadPhotos() {
    const trips = getTrips();
    const allPhotos: PhotoWithMetadata[] = [];

    trips.forEach((trip) => {
      if (trip.photos && trip.photos.length > 0) {
        trip.photos.forEach((photoUri) => {
          allPhotos.push({
            uri: photoUri,
            tripId: trip.id,
            location: trip.location,
            date: trip.date,
            isFavorite: trip.favorite || false,
          });
        });
      }
    });

    setPhotos(allPhotos);
  }

  function onRefresh() {
    setRefreshing(true);
    loadPhotos();
    setTimeout(() => setRefreshing(false), 500);
  }

  function getSortedPhotos() {
    let sorted = [...photos];

    if (sortBy === 'favorite') {
      sorted = sorted.filter((p) => p.isFavorite);
    }

    if (sortBy === 'date') {
      sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else if (sortBy === 'location') {
      sorted.sort((a, b) => a.location.localeCompare(b.location));
    }

    return sorted;
  }

  function formatDate(isoDate: string) {
    const d = new Date(isoDate);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  }

  function openPhoto(photo: PhotoWithMetadata, index: number) {
    setSelectedPhoto(photo);
    setSelectedIndex(index);
  }

  function closePhoto() {
    setSelectedPhoto(null);
  }

  function navigatePhoto(direction: 'prev' | 'next') {
    const sortedPhotos = getSortedPhotos();
    let newIndex = selectedIndex;

    if (direction === 'next') {
      newIndex = (selectedIndex + 1) % sortedPhotos.length;
    } else {
      newIndex = (selectedIndex - 1 + sortedPhotos.length) % sortedPhotos.length;
    }

    setSelectedIndex(newIndex);
    setSelectedPhoto(sortedPhotos[newIndex]);
  }

  const sortedPhotos = getSortedPhotos();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
   
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Gallery</Text>
          <Text style={[styles.subtitle, { color: colors.subtext }]}>{sortedPhotos.length} photos</Text>
        </View>
      </View>
      <View style={[styles.sortRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {(['date', 'location', 'favorite'] as const).map((key) => (
          <TouchableOpacity
            key={key}
            onPress={() => setSortBy(key)}
            style={[
              styles.sortButton,
              { backgroundColor: colors.inputBg },
              sortBy === key && { backgroundColor: colors.primary },
            ]}
          >
            {key === 'favorite' && (
              <Ionicons 
                name="heart" 
                size={16} 
                color={sortBy === 'favorite' ? '#fff' : colors.subtext} 
              />
            )}
            <Text
              style={[
                styles.sortText,
                { color: colors.subtext },
                sortBy === key && styles.sortTextActive,
              ]}
            >
              {key === 'favorite' ? 'Favorites' : key.charAt(0).toUpperCase() + key.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={sortedPhotos}
        numColumns={3}
        keyExtractor={(item, index) => `${item.uri}-${index}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.photoContainer}
            onPress={() => openPhoto(item, index)}
            activeOpacity={0.8}
          >
            <Image
              source={{ uri: item.uri }}
              style={styles.photo}
              resizeMode="cover"
            />
            {item.isFavorite && (
              <View style={styles.favoriteBadge}>
                <Ionicons name="heart" size={12} color={colors.danger} />
              </View>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={64} color={colors.subtext} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>No photos yet</Text>
            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>
              {sortBy === 'favorite' 
                ? 'Add photos to your favorite trips to see them here'
                : 'Add photos to your trips to see them here'}
            </Text>
          </View>
        }
        contentContainerStyle={sortedPhotos.length === 0 ? styles.emptyList : styles.list}
      />
      <Modal
        visible={selectedPhoto !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={closePhoto}
      >
        <View style={styles.modalContainer}>
          <StatusBar hidden />
          <TouchableOpacity style={styles.closeButton} onPress={closePhoto}>
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
          {selectedPhoto && (
            <>
              <Image
                source={{ uri: selectedPhoto.uri }}
                style={styles.fullPhoto}
                resizeMode="contain"
              />
              <View style={styles.photoInfo}>
                <View style={styles.infoRow}>
                  <Ionicons name="location" size={16} color="#fff" />
                  <Text style={styles.infoText}>{selectedPhoto.location}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons name="calendar" size={16} color="#fff" />
                  <Text style={styles.infoText}>{formatDate(selectedPhoto.date)}</Text>
                </View>
                {selectedPhoto.isFavorite && (
                  <View style={styles.infoRow}>
                    <Ionicons name="heart" size={16} color={colors.danger} />
                    <Text style={styles.infoText}>Favorite Trip</Text>
                  </View>
                )}
              </View>
              {sortedPhotos.length > 1 && (
                <>
                  <TouchableOpacity
                    style={[styles.navButton, styles.navButtonLeft]}
                    onPress={() => navigatePhoto('prev')}
                  >
                    <Ionicons name="chevron-back" size={32} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.navButton, styles.navButtonRight]}
                    onPress={() => navigatePhoto('next')}
                  >
                    <Ionicons name="chevron-forward" size={32} color="#fff" />
                  </TouchableOpacity>
                </>
              )}
              <View style={styles.photoCounter}>
                <Text style={styles.counterText}>
                  {selectedIndex + 1} / {sortedPhotos.length}
                </Text>
              </View>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  sortRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 6,
  },
  sortText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sortTextActive: {
    color: '#fff',
  },
  list: {
    padding: 2,
    paddingBottom: 100,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoContainer: {
    width: (screenWidth - 6) / 3,
    height: (screenWidth - 6) / 3,
    margin: 1,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  favoriteBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
  },
  fullPhoto: {
    width: screenWidth,
    height: screenHeight,
  },
  photoInfo: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 16,
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  infoText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -24,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 12,
    borderRadius: 24,
    zIndex: 10,
  },
  navButtonLeft: {
    left: 20,
  },
  navButtonRight: {
    right: 20,
  },
  photoCounter: {
    position: 'absolute',
    top: 60,
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  counterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});