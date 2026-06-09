import React, { useEffect } from 'react';
import { Provider as PaperProvider, MD3DarkTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { LocationProvider } from './src/context/LocationContext';
import { DataProvider } from './src/context/DataContext';
import { colors } from './src/design/theme';

const theme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: colors.primaryAccent,
    secondary: colors.secondaryAccent,
    tertiary: colors.gold,
    background: colors.background,
    surface: colors.card,
    surfaceVariant: colors.secondaryBackground,
    onSurface: colors.text,
    onSurfaceVariant: colors.secondaryText,
    outline: colors.line
  }
};

function PresenceTracker() {
  const { user, touchPresence } = useAuth();

  useEffect(() => {
    if (!user?.id) return undefined;
    touchPresence().catch(() => {});
    const interval = setInterval(() => {
      touchPresence().catch(() => {});
    }, 60000);
    return () => clearInterval(interval);
  }, [user?.id]);

  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <AuthProvider>
          <PresenceTracker />
          <LocationProvider>
            <DataProvider>
              <StatusBar style="light" />
              <AppNavigator />
            </DataProvider>
          </LocationProvider>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
