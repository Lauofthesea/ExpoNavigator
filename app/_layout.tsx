
import { Stack } from 'expo-router';
import { ThemeProvider } from './lib/themeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="trip/[id]" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}