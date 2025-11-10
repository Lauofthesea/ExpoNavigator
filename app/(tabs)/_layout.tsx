import React from 'react';
import { Tabs, useSegments } from 'expo-router';
import { HapticTab } from '@/components/haptic-tab';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { StatusBar, StyleSheet } from 'react-native';
import { useTheme } from '@/app/lib/themeContext';

export default function TabLayout() {
  const { colors, theme } = useTheme();
  const segments = useSegments();
  
  const currentTab = (segments[0] ?? 'index') as string;
  const useTransparentTabBar = currentTab === 'index';

  const styles = StyleSheet.create({
    topNotch: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: StatusBar.currentHeight,
      zIndex: 10,
    },
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <BlurView 
        intensity={100} 
        tint={theme === 'dark' ? 'dark' : 'dark'} 
        style={styles.topNotch} 
      />

      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.subtext,
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarStyle: {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 80,
            backgroundColor: useTransparentTabBar 
              ? 'rgba(0, 0, 0, 0.4)' 
              : colors.tabBar,
            borderTopWidth: useTransparentTabBar ? 0 : 1,
            borderTopColor: useTransparentTabBar ? 'transparent' : colors.tabBarBorder,
            elevation: 0,
            paddingBottom: 10,
            paddingTop: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: useTransparentTabBar ? 0.3 : 0.1,
            shadowRadius: 6,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="trip/index"
          options={{
            title: 'Trips',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="airplane-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="maps"
          options={{
            title: 'Maps',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="map-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="gallery"
          options={{
            title: 'Gallery',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="images-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="about"
          options={{
            title: 'About',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="information-circle-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
}