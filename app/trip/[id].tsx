import { useRouter, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Image, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getTripById, updateTrip, updateNotes, addPhotoToTrip, subscribe, toggleFavorite, deleteTrip as deleteTripFromStore } from '@/app/lib/tripStore';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import { useTheme } from '@/app/lib/themeContext';

const { width: screenWidth } = Dimensions.get('window');

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams();
  const { colors } = useTheme();
  const [trip, setTrip] = useState(() => getTripById(String(id)));
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [locationInput, setLocationInput] = useState(trip?.location ?? '');
  const [noteInput, setNoteInput] = useState(trip?.notes ?? '');
  const [dateObj, setDateObj] = useState(trip ? new Date(trip.date) : new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  useEffect(() => {
    setTrip(getTripById(String(id)));
    const unsub = subscribe(() => setTrip(getTripById(String(id))));
    return () => unsub();
  }, [id]);

  useEffect(() => {
    if (trip) {
      setLocationInput(trip.location);
      setNoteInput(trip.notes ?? '');
      setDateObj(new Date(trip.date));
    }
  }, [trip]);

  if (!trip) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.subtext} />
          <Text style={[styles.errorText, { color: colors.subtext }]}>Trip not found</Text>
          <TouchableOpacity 
            style={[styles.backButton, { backgroundColor: colors.primary }]} 
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function formatIsoToMDY(iso: string) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  }

  function saveChanges() {
    if (!locationInput.trim()) {
      Alert.alert('Error', 'Location cannot be empty');
      return;
    }

    updateTrip(String(id), {
      location: locationInput.trim(),
      date: dateObj.toISOString(),
    });
    updateNotes(String(id), noteInput);
    setTrip(getTripById(String(id)));
    setEditing(false);
    Alert.alert('Success', 'Trip updated successfully!');
  }

  async function saveImageLocally(uri: string): Promise<string> {
    try {
      const filename = uri.split('/').pop() ?? `photo_${Date.now()}.jpg`;
      const newPath = `${FileSystem.documentDirectory}${filename}`;
      await FileSystem.copyAsync({ from: uri, to: newPath });
      return newPath;
    } catch (error) {
      console.error('Error saving image:', error);
      throw error;
    }
  }

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant photo library access to add photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsMultipleSelection: false,
    });

    if (!result.canceled) {
      const localUri = result.assets?.[0]?.uri;
      if (typeof localUri === 'string' && localUri.length > 0) {
        try {
          const savedUri = await saveImageLocally(localUri);
          addPhotoToTrip(String(id), savedUri);
          setTrip(getTripById(String(id)));
        } catch (error) {
          Alert.alert('Error', 'Failed to save photo');
        }
      }
    }
  }

  function deletePhoto(index: number) {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            if (!trip || !Array.isArray(trip.photos)) return;

            const updatedPhotos = trip.photos.filter((_, i) => i !== index);
            updateTrip(String(id), { photos: updatedPhotos });
            setTrip(getTripById(String(id)));
          },
        },
      ]
    );
  }

  function deleteTrip() {
    Alert.alert(
      'Delete Trip',
      'Are you sure you want to delete this trip? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTripFromStore(String(id));
            router.back();
          },
        },
      ]
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]} 
      contentContainerStyle={styles.content}
    >
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => {
              toggleFavorite(String(id));
              setTrip(getTripById(String(id)));
            }}
            style={styles.iconBtn}
          >
            <Ionicons
              name={trip.favorite ? 'heart' : 'heart-outline'}
              size={28}
              color={trip.favorite ? colors.danger : colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.iconBtn}>
            <Ionicons name={editing ? 'close' : 'create-outline'} size={26} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        {editing ? (
          <>
            <Text style={[styles.label, { color: colors.text }]}>Location</Text>
            <TextInput
              value={locationInput}
              onChangeText={setLocationInput}
              style={[styles.input, { 
                backgroundColor: colors.inputBg, 
                borderColor: colors.border,
                color: colors.text 
              }]}
              placeholder="Enter location"
              placeholderTextColor={colors.subtext}
            />

            <Text style={[styles.label, { color: colors.text }]}>Date</Text>
            <TouchableOpacity 
              onPress={() => setShowDatePicker(true)} 
              style={[styles.dateButton, { 
                backgroundColor: colors.inputBg, 
                borderColor: colors.border 
              }]}
            >
              <Ionicons name="calendar-outline" size={20} color={colors.subtext} />
              <Text style={[styles.dateButtonText, { color: colors.text }]}>
                {formatIsoToMDY(dateObj.toISOString())}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={dateObj}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) setDateObj(selectedDate);
                }}
              />
            )}

            <TouchableOpacity 
              style={[styles.saveBtn, { backgroundColor: colors.primary }]} 
              onPress={saveChanges}
            >
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={[styles.tripTitle, { color: colors.text }]}>{trip.location}</Text>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={18} color={colors.subtext} />
              <Text style={[styles.tripDate, { color: colors.subtext }]}>
                {formatIsoToMDY(trip.date)}
              </Text>
            </View>
          </>
        )}
      </View>
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes</Text>
        <TextInput
          placeholder="Add your travel notes here..."
          value={noteInput}
          onChangeText={setNoteInput}
          style={[styles.notesInput, { 
            backgroundColor: colors.inputBg, 
            borderColor: colors.border,
            color: colors.text 
          }]}
          multiline
          placeholderTextColor={colors.subtext}
          editable={editing}
        />
        {editing && (
          <Text style={[styles.hint, { color: colors.subtext }]}>
            Tip: Save your memories, recommendations, and highlights!
          </Text>
        )}
      </View>
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Photos</Text>
          <Text style={[styles.photoCount, { color: colors.subtext }]}>
            {trip.photos?.length || 0}
          </Text>
        </View>

        {(trip.photos?.length ?? 0) > 0 ? (
          <View style={styles.photoGrid}>
            {trip.photos?.map((photoUri, index) => (
              <View key={index} style={styles.photoContainer}>
                <TouchableOpacity onPress={() => setSelectedPhoto(photoUri)}>
                  <Image source={{ uri: photoUri }} style={styles.photo} />
                </TouchableOpacity>
                {editing && (
                  <TouchableOpacity
                    style={[styles.deletePhotoBtn, { backgroundColor: colors.danger }]}
                    onPress={() => deletePhoto(index)}
                  >
                    <Ionicons name="trash" size={18} color="#fff" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyPhotos}>
            <Ionicons name="images-outline" size={48} color={colors.subtext} />
            <Text style={[styles.emptyPhotosText, { color: colors.subtext }]}>No photos yet</Text>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.addPhotoBtn, { borderColor: colors.primary }]} 
          onPress={pickImage}
        >
          <Ionicons name="camera" size={20} color={colors.primary} />
          <Text style={[styles.addPhotoBtnText, { color: colors.primary }]}>Add Photo</Text>
        </TouchableOpacity>
      </View>
      {editing && (
        <View style={[styles.dangerZone, { backgroundColor: colors.card }]}>
          <TouchableOpacity 
            style={[styles.deleteBtn, { borderColor: colors.danger }]} 
            onPress={deleteTrip}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Text style={[styles.deleteBtnText, { color: colors.danger }]}>Delete Trip</Text>
          </TouchableOpacity>
        </View>
      )}
      <Modal visible={selectedPhoto !== null} transparent animationType="fade">
        <View style={styles.photoModal}>
          <TouchableOpacity
            style={styles.closePhotoBtn}
            onPress={() => setSelectedPhoto(null)}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
          {selectedPhoto && (
            <Image
              source={{ uri: selectedPhoto }}
              style={styles.fullPhoto}
              resizeMode="contain"
            />
          )}
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    padding: 4,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  iconBtn: {
    padding: 4,
  },
  section: {
    padding: 20,
    marginTop: 12,
  },
  tripTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tripDate: {
    fontSize: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  dateButtonText: {
    fontSize: 16,
  },
  saveBtn: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  photoCount: {
    fontSize: 16,
    fontWeight: '600',
  },
  notesInput: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    minHeight: 120,
    textAlignVertical: 'top',
    fontSize: 16,
  },
  hint: {
    fontSize: 13,
    marginTop: 8,
    fontStyle: 'italic',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  photoContainer: {
    width: (screenWidth - 56) / 3,
    height: (screenWidth - 56) / 3,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  deletePhotoBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    borderRadius: 16,
    padding: 6,
  },
  emptyPhotos: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyPhotosText: {
    fontSize: 16,
    marginTop: 12,
  },
  addPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    gap: 8,
  },
  addPhotoBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  dangerZone: {
    padding: 20,
    marginTop: 12,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  deleteBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
  photoModal: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closePhotoBtn: {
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
    height: '100%',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  backButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});