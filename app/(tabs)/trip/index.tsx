import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getTrips, addTrip, toggleFavorite, Trip, subscribe } from '@/app/lib/tripStore';
import { useTheme } from '@/app/lib/themeContext';

const placeholder = require('@/assets/images/navtp.png');

export default function TripsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [location, setLocation] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [dateObj, setDateObj] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');

  useEffect(() => {
    setTrips(getTrips());
    const unsub = subscribe(() => setTrips(getTrips()));
    return () => unsub();
  }, []);

  function formatIsoToMDY(iso: string) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${mm}/${dd}/${yyyy}`;
  }

  function handleAdd() {
    if (!location.trim()) {
      Alert.alert('Error Details', 'Please enter a location');
      return;
    }
    
    const newTrip = addTrip({
      location: location.trim(),
      date: dateObj.toISOString(),
      notes: '',
      photos: [],
      favorite: false,
    });
    setTrips(getTrips());
    setLocation('');
    setDateObj(new Date());
    setShowAdd(false);
    router.push(`/trip/${newTrip.id}`);
  }

  function openAdd() {
    setShowAdd(true);
  }

  function closeAdd() {
    setShowAdd(false);
    setLocation('');
    setDateObj(new Date());
  }

  function handleToggleFavorite(id: string) {
    toggleFavorite(id);
    setTrips(getTrips());
  }

  const filteredTrips = filter === 'favorites' 
    ? trips.filter(t => t.favorite) 
    : trips;

  function renderItem({ item }: { item: Trip }) {
    const formatted = formatIsoToMDY(item.date);
    const photoCount = item.photos?.length || 0;
    
    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card }]}
        onPress={() => router.push(`/trip/${item.id}`)}
        activeOpacity={0.7}
      >
        <Image 
          source={item.photos?.[0] ? { uri: item.photos[0] } : placeholder} 
          style={styles.cardImage} 
        />
        
        {photoCount > 0 && (
          <View style={styles.photoBadge}>
            <Ionicons name="images" size={12} color="#fff" />
            <Text style={styles.photoBadgeText}>{photoCount}</Text>
          </View>
        )}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={styles.cardInfo}>
              <Text style={[styles.cardLocation, { color: colors.text }]} numberOfLines={1}>
                {item.location}
              </Text>
              <View style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={14} color={colors.subtext} />
                <Text style={[styles.cardDate, { color: colors.subtext }]}>{formatted}</Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={(e) => {
                e.stopPropagation();
                handleToggleFavorite(item.id);
              }} 
              style={styles.favoriteBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons 
                name={item.favorite ? 'heart' : 'heart-outline'} 
                size={24} 
                color={item.favorite ? colors.danger : colors.subtext} 
              />
            </TouchableOpacity>
          </View>
          {item.notes && (
            <Text style={[styles.notesPreview, { color: colors.subtext }]} numberOfLines={2}>
              {item.notes}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
    
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>My Trips</Text>
          <Text style={[styles.subtitle, { color: colors.subtext }]}>
            {filteredTrips.length} {filteredTrips.length === 1 ? 'trip' : 'trips'}
          </Text>
        </View>
      </View>
      <View style={[styles.filterRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.filterTab, 
            { backgroundColor: colors.inputBg },
            filter === 'all' && { backgroundColor: colors.primary }
          ]}
          onPress={() => setFilter('all')}
        >
          <Text style={[
            styles.filterText, 
            { color: colors.subtext },
            filter === 'all' && styles.filterTextActive
          ]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterTab,
            { backgroundColor: colors.inputBg },
            filter === 'favorites' && { backgroundColor: colors.primary }
          ]}
          onPress={() => setFilter('favorites')}
        >
          <Ionicons 
            name="heart" 
            size={16} 
            color={filter === 'favorites' ? '#fff' : colors.subtext} 
          />
          <Text style={[
            styles.filterText,
            { color: colors.subtext },
            filter === 'favorites' && styles.filterTextActive
          ]}>
            Favorites
          </Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={filteredTrips}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="airplane-outline" size={64} color={colors.subtext} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>
              {filter === 'favorites' ? 'No favorite trips yet' : 'No trips yet'}
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>
              {filter === 'favorites' 
                ? 'Mark trips as favorites to see them here' 
                : 'Start planning your next adventure!'}
            </Text>
          </View>
        }
      />

      <Modal visible={showAdd} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>New Trip</Text>
              <TouchableOpacity onPress={closeAdd} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Location</Text>
                <TextInput
                  placeholder="e.g. Paris, France"
                  value={location}
                  onChangeText={setLocation}
                  style={[styles.input, { 
                    backgroundColor: colors.inputBg, 
                    borderColor: colors.border,
                    color: colors.text 
                  }]}
                  returnKeyType="next"
                  placeholderTextColor={colors.subtext}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Date</Text>
                <TouchableOpacity 
                  onPress={() => setShowDatePicker(true)} 
                  style={[styles.dateInput, { 
                    backgroundColor: colors.inputBg, 
                    borderColor: colors.border 
                  }]}
                >
                  <Ionicons name="calendar-outline" size={20} color={colors.subtext} />
                  <Text style={[styles.dateInputText, { color: colors.text }]}>
                    {formatIsoToMDY(dateObj.toISOString())}
                  </Text>
                </TouchableOpacity>
              </View>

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
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                onPress={closeAdd} 
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: colors.inputBg }]}
              >
                <Text style={[styles.cancelButtonText, { color: colors.subtext }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={handleAdd} 
                style={[styles.modalButton, styles.addButton, { backgroundColor: colors.primary }]}
              >
                <Text style={styles.addButtonText}>Add Trip</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: colors.primary }]} 
        onPress={openAdd} 
        accessibilityLabel="Add trip"
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 6,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 180,
    backgroundColor: '#f0f0f0',
  },
  photoBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  photoBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardInfo: {
    flex: 1,
    marginRight: 12,
  },
  cardLocation: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardDate: {
    fontSize: 14,
  },
  favoriteBtn: {
    padding: 4,
  },
  notesPreview: {
    fontSize: 14,
    marginTop: 12,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingBottom: 40,
    minHeight: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  modalBody: {
    paddingHorizontal: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    gap: 10,
  },
  dateInputText: {
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginTop: 24,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {},
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {},
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});