/* /lib/themeContext.tsx - Dark Mode Context */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Theme = 'light' | 'dark';

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
  colors: {
    background: string;
    card: string;
    text: string;
    subtext: string;
    border: string;
    primary: string;
    tabBar: string;
    tabBarBorder: string;
    inputBg: string;
    danger: string;
    success: string;
  };
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'expo_navigator_theme';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    loadTheme();
  }, []);

  async function loadTheme() {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
      }
    } catch (e) {
      console.warn('Failed to load theme', e);
    }
  }

  async function toggleTheme() {
    const newTheme: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (e) {
      console.warn('Failed to save theme', e);
    }
  }

  const colors = theme === 'light' 
    ? {
        background: '#f8f9fa',
        card: '#ffffff',
        text: '#000000',
        subtext: '#888888',
        border: '#f0f0f0',
        primary: '#007AFF',
        tabBar: 'rgba(255, 255, 255, 0.95)',
        tabBarBorder: '#e0e0e0',
        inputBg: '#fafafa',
        danger: '#FF3B30',
        success: '#34C759',
      }
    : {
        background: '#000000',
        card: '#1c1c1e',
        text: '#ffffff',
        subtext: '#8e8e93',
        border: '#38383a',
        primary: '#0A84FF',
        tabBar: 'rgba(28, 28, 30, 0.95)',
        tabBarBorder: '#38383a',
        inputBg: '#2c2c2e',
        danger: '#FF453A',
        success: '#32D74B',
      };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}