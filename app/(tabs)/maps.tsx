import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, G } from 'react-native-svg';
import { useTheme } from '@/app/lib/themeContext';

type TouristSpot = {
  name: string;
  description: string;
  icon: string;
};

type Country = {
  name: string;
  spots: TouristSpot[];
  flag: string;
};

const touristData: Record<string, Country> = {
  philippines: {
    name: 'Philippines',
    flag: '🇵🇭',
    spots: [
      {
        name: 'Boracay Island',
        description: 'Famous for its white sand beaches and crystal-clear waters',
        icon: 'beach-outline',
      },
      {
        name: 'Chocolate Hills',
        description: 'Unique geological formations in Bohol with over 1,200 hills',
        icon: 'earth-outline',
      },
    ],
  },
  indonesia: {
    name: 'Indonesia',
    flag: '🇮🇩',
    spots: [
      {
        name: 'Bali Temples',
        description: 'Sacred temples with stunning architecture and ocean views',
        icon: 'business-outline',
      },
      {
        name: 'Komodo Island',
        description: 'Home to the famous Komodo dragons and pristine beaches',
        icon: 'paw-outline',
      },
    ],
  },
  europe: {
    name: 'Europe',
    flag: '🇪🇺',
    spots: [
      {
        name: 'Eiffel Tower',
        description: 'Iconic iron lattice tower in Paris, France',
        icon: 'radio-outline',
      },
      {
        name: 'Colosseum',
        description: 'Ancient amphitheater in Rome, Italy',
        icon: 'planet-outline',
      },
    ],
  },
  uk: {
    name: 'United Kingdom',
    flag: '🇬🇧',
    spots: [
      {
        name: 'Big Ben',
        description: 'Iconic clock tower at Westminster Palace in London',
        icon: 'time-outline',
      },
      {
        name: 'Stonehenge',
        description: 'Prehistoric monument in Wiltshire, England',
        icon: 'ellipse-outline',
      },
    ],
  },
  japan: {
    name: 'Japan',
    flag: '🇯🇵',
    spots: [
      {
        name: 'Mount Fuji',
        description: 'Iconic volcano and highest mountain in Japan',
        icon: 'triangle-outline',
      },
      {
        name: 'Tokyo Tower',
        description: 'Communications and observation tower in Tokyo',
        icon: 'business-outline',
      },
    ],
  },
};

export default function MapsScreen() {
  const { colors } = useTheme();
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  function handleCountryPress(countryKey: string) {
    setSelectedCountry(countryKey);
    setModalVisible(true);
  }

  function closeModal() {
    setModalVisible(false);
    setSelectedCountry(null);
  }

  const currentCountry = selectedCountry ? touristData[selectedCountry] : null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Discover</Text>
          <Text style={[styles.subtitle, { color: colors.subtext }]}>Tap a country to explore</Text>
        </View>
        <Ionicons name="map" size={28} color={colors.primary} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.mapContainer, { backgroundColor: colors.card }]}>
          <Svg height="400" width="100%" viewBox="0 0 800 400">
            <G onPress={() => handleCountryPress('philippines')}>
              <Path
                d="M 680 200 L 690 190 L 695 195 L 700 190 L 705 195 L 700 205 L 695 210 L 685 215 L 680 210 Z"
                fill={colors.primary}
                opacity={0.7}
              />
            </G>

            <G onPress={() => handleCountryPress('indonesia')}>
              <Path
                d="M 620 230 L 660 230 L 670 235 L 680 235 L 680 245 L 670 250 L 650 250 L 630 245 L 620 240 Z"
                fill={colors.primary}
                opacity={0.7}
              />
            </G>

            <G onPress={() => handleCountryPress('europe')}>
              <Path
                d="M 380 120 L 420 115 L 440 120 L 445 130 L 440 145 L 420 150 L 400 145 L 385 135 Z"
                fill={colors.primary}
                opacity={0.7}
              />
            </G>

            <G onPress={() => handleCountryPress('uk')}>
              <Path
                d="M 350 100 L 365 95 L 375 100 L 375 115 L 365 120 L 355 115 Z"
                fill={colors.primary}
                opacity={0.7}
              />
            </G>

            <G onPress={() => handleCountryPress('japan')}>
              <Path
                d="M 720 150 L 735 145 L 745 150 L 750 160 L 745 175 L 735 180 L 725 175 L 720 165 Z"
                fill={colors.primary}
                opacity={0.7}
              />
            </G>

            <Path
              d="M 100 150 L 250 140 L 280 160 L 290 200 L 270 240 L 200 260 L 150 250 L 120 220 Z"
              fill={colors.subtext}
              opacity={0.2}
            />
            <Path
              d="M 500 180 L 580 175 L 600 190 L 590 220 L 560 235 L 520 230 Z"
              fill={colors.subtext}
              opacity={0.2}
            />
          </Svg>

          <View style={styles.mapLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.legendText, { color: colors.text }]}>Active Destinations</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.subtext, opacity: 0.3 }]} />
              <Text style={[styles.legendText, { color: colors.subtext }]}>Coming Soon</Text>
            </View>
          </View>
        </View>

        <View style={styles.quickAccess}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Access</Text>
          <View style={styles.countryGrid}>
            {Object.entries(touristData).map(([key, country]) => (
              <TouchableOpacity
                key={key}
                style={[styles.countryCard, { backgroundColor: colors.inputBg }]}
                onPress={() => handleCountryPress(key)}
                activeOpacity={0.7}
              >
                <Text style={styles.countryFlag}>{country.flag}</Text>
                <Text style={[styles.countryName, { color: colors.text }]}>{country.name}</Text>
                <Text style={[styles.spotCount, { color: colors.subtext }]}>
                  {country.spots.length} spots
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Text style={styles.countryFlagLarge}>{currentCountry?.flag}</Text>
                <Text style={[styles.modalTitle, { color: colors.text }]}>
                  {currentCountry?.name}
                </Text>
              </View>
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={28} color={colors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalSubtitle, { color: colors.subtext }]}>
                Popular Tourist Spots
              </Text>

              {currentCountry?.spots.map((spot, index) => (
                <View
                  key={index}
                  style={[styles.spotCard, { backgroundColor: colors.inputBg }]}
                >
                  <View style={[styles.spotIconContainer, { backgroundColor: colors.primary }]}>
                    <Ionicons name={spot.icon as any} size={24} color="#fff" />
                  </View>
                  <View style={styles.spotInfo}>
                    <Text style={[styles.spotName, { color: colors.text }]}>{spot.name}</Text>
                    <Text style={[styles.spotDescription, { color: colors.subtext }]}>
                      {spot.description}
                    </Text>
                  </View>
                </View>
              ))}

              <View style={[styles.comingSoonCard, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
                <Ionicons name="time-outline" size={32} color={colors.subtext} />
                <Text style={[styles.comingSoonText, { color: colors.subtext }]}>
                  More destinations coming soon!
                </Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[styles.closeButton, { backgroundColor: colors.primary }]}
              onPress={closeModal}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  title: { fontSize: 32, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 4 },
  content: { padding: 16, paddingBottom: 100 },
  mapContainer: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
  },
  mapLegend: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 6 },
  legendText: { fontSize: 12, fontWeight: '500' },
  quickAccess: { marginTop: 8 },
  sectionTitle: { fontSize: 22, fontWeight: '700', marginBottom: 16 },
  countryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  countryCard: {
    width: '47%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  countryFlag: { fontSize: 48, marginBottom: 8 },
  countryName: { fontSize: 16, fontWeight: '600', marginBottom: 4, textAlign: 'center' },
  spotCount: { fontSize: 12 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  modalTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  countryFlagLarge: { fontSize: 36 },
  modalTitle: { fontSize: 28, fontWeight: '700' },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  modalBody: { paddingHorizontal: 24, paddingTop: 16 },
  spotCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  spotIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  spotInfo: { flex: 1 },
  spotName: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  spotDescription: { fontSize: 14, lineHeight: 20 },
  comingSoonCard: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  comingSoonText: { fontSize: 14, marginTop: 8, textAlign: 'center' },
  closeButton: { marginHorizontal: 24, marginTop: 16, padding: 16, borderRadius: 12, alignItems: 'center' },
  closeButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});