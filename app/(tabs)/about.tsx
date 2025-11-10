import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/app/lib/themeContext';

const logo = require('@/assets/images/navtp.png');
const lau = require('@/assets/images/lauprofile.jpg');
const gan = require('@/assets/images/ganprofile.jpg');
const ken = require('@/assets/images/kenprofile.jpg');
const pahad = require('@/assets/images/pahadprofile.jpg');
const isaiah = require('@/assets/images/isaiahprofile.jpg');

type TeamMember = {
  name: string;
  role: string;
  image: any;
  github?: string;
  linkedin?: string;
  email?: string;
};

const teamMembers: TeamMember[] = [
  {
    name: 'Laurence Hipolito',
    role: 'Lead Developer',
    image: lau,
    github: 'Lauofthesea',
    email: 'school.lauhipolito@gmail.com',
  },
  {
    name: 'Gandykhan Hadjula',
    role: 'Asst. Developer',
    image: gan,
    github: 'Gan-spec',
  },
  {
    name: 'Ken Sali',
    role: 'UI/UX Designer',
    image: ken,
    github: 'Kenl33',
  },
  {
    name: 'Alphahad Tajallih',
    role: 'QA Engineer',
    image: pahad,
    github: 'Tajallih',
  },
  {
    name: 'Isaiah Carpio',
    role: 'Business Analyst',
    image: isaiah,
    github: 'Ixayah14',
  },
];

export default function AboutScreen() {
  const { colors, theme, toggleTheme } = useTheme();
  const [logoTaps, setLogoTaps] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  function handleLogoPress() {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    const newTapCount = logoTaps + 1;
    setLogoTaps(newTapCount);
    if (newTapCount === 3) {
      toggleTheme();
      Alert.alert(
        theme === 'light' ? '🌙 Dark Mode On' : '☀️ Light Mode On',
        '',
        [{ text: 'OK', onPress: () => setLogoTaps(0) }]
      );
    }
    setTimeout(() => setLogoTaps(0), 2000);
  }

  function openLink(url: string) {
    Linking.openURL(url).catch((err) => console.error('Failed to open URL:', err));
  }

  function renderTeamMember(member: TeamMember, index: number) {
    return (
      <View key={index} style={[styles.memberCard, { backgroundColor: colors.inputBg }]}>
        <Image source={member.image} style={styles.memberPhoto} />
        <View style={styles.memberInfo}>
          <Text style={[styles.memberName, { color: colors.text }]}>{member.name}</Text>
          <Text style={[styles.memberRole, { color: colors.subtext }]}>{member.role}</Text>

          <View style={styles.socialLinks}>
            {member.github && (
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: colors.card }]}
                onPress={() => openLink(`https://github.com/${member.github}`)}
              >
                <Ionicons name="logo-github" size={20} color={colors.text} />
              </TouchableOpacity>
            )}
            {member.linkedin && (
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: colors.card }]}
                onPress={() => openLink(`https://linkedin.com/in/${member.linkedin}`)}
              >
                <Ionicons name="logo-linkedin" size={20} color="#0077B5" />
              </TouchableOpacity>
            )}
            {member.email && (
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: colors.card }]}
                onPress={() => openLink(`mailto:${member.email}`)}
              >
                <Ionicons name="mail" size={20} color={colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>About</Text>
        {theme === 'dark' && (
          <View style={styles.darkModeBadge}>
            <Ionicons name="moon" size={16} color="#0A84FF" />
          </View>
        )}
      </View>

      {/* App Info Card */}
      <View style={[styles.appCard, { backgroundColor: colors.card }]}>
        <TouchableOpacity activeOpacity={0.8} onPress={handleLogoPress}>
          <Animated.Image
            source={logo}
            style={[styles.appLogo, { transform: [{ scale: scaleAnim }] }]}
          />
        </TouchableOpacity>
        <Text style={[styles.appName, { color: colors.text }]}>Expo Navigator</Text>
        <Text style={[styles.appTagline, { color: colors.subtext }]}>created by CODEX</Text>
        <Text style={[styles.appDescription, { color: colors.subtext }]}>
          A travel journal buddy to document your adventures, capture great memories, and organize
          your trips all in one place.
        </Text>

        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              Create and organize trips
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              Upload and manage photos
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              Mark favorite destinations
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={20} color={colors.success} />
            <Text style={[styles.featureText, { color: colors.text }]}>
              Keep travel notes and memories
            </Text>
          </View>
        </View>
      </View>

      {/* Team Section */}
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <View style={styles.sectionHeader}>
          <Ionicons name="people" size={24} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>CODEX Team:</Text>
        </View>

        <View style={styles.teamGrid}>
          {teamMembers.map((member, index) => renderTeamMember(member, index))}
        </View>
      </View>

      {/* Tech Stack */}
      <View style={[styles.section, { backgroundColor: colors.card }]}>
        <View style={styles.sectionHeader}>
          <Ionicons name="code-slash" size={24} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Tech Stack</Text>
        </View>

        <View style={styles.techGrid}>
          <View style={[styles.techItem, { backgroundColor: colors.inputBg }]}>
            <Ionicons name="logo-react" size={32} color="#61DAFB" />
            <Text style={[styles.techName, { color: colors.text }]}>React Native</Text>
          </View>
          <View style={[styles.techItem, { backgroundColor: colors.inputBg }]}>
            <Ionicons name="logo-javascript" size={32} color="#F7DF1E" />
            <Text style={[styles.techName, { color: colors.text }]}>TypeScript</Text>
          </View>
          <View style={[styles.techItem, { backgroundColor: colors.inputBg }]}>
            <Ionicons name="phone-portrait" size={32} color={colors.text} />
            <Text style={[styles.techName, { color: colors.text }]}>Expo</Text>
          </View>
          <View style={[styles.techItem, { backgroundColor: colors.inputBg }]}>
            <Ionicons name="grid" size={32} color={colors.primary} />
            <Text style={[styles.techName, { color: colors.text }]}>Expo Router</Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerSubtext, { color: colors.subtext }]}>
          © CODEX 2025 All rights reserved.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  darkModeBadge: {
    backgroundColor: 'rgba(10, 132, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  appCard: {
    padding: 24,
    alignItems: 'center',
    marginTop: 12,
  },
  appLogo: {
    width: 100,
    height: 100,
    borderRadius: 22,
    marginBottom: 16,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  appTagline: {
    fontSize: 16,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  appDescription: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  featureList: {
    width: '100%',
    marginBottom: 24,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  featureText: {
    fontSize: 15,
    marginLeft: 12,
    fontWeight: '500',
  },
  section: {
    padding: 20,
    marginTop: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginLeft: 8,
  },
  teamGrid: {
    gap: 16,
  },
  memberCard: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  memberPhoto: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#e0e0e0',
    marginRight: 16,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  memberRole: {
    fontSize: 14,
    marginBottom: 8,
  },
  socialLinks: {
    flexDirection: 'row',
    gap: 8,
  },
  socialButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  techGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  techItem: {
    width: '47%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  techName: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
    marginTop: 12,
  },
  footerSubtext: {
    fontSize: 12,
    marginTop: 4,
  },
});