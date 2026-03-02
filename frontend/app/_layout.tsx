import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet, Text, Platform } from 'react-native';
import { LocalAuthProvider } from '../src/context/LocalAuthContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import { useFonts, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import { AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import { NavigationContainer } from '@react-navigation/native';
import '../src/i18n';

// Web-specific linking configuration
const linking = {
  prefixes: ['http://localhost:3000', 'https://mental-health-ui-5.preview.emergentagent.com'],
  config: {
    screens: {
      index: '',
    },
  },
};

function AppContent() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#1a1f2e' },
          animation: 'slide_from_right',
        }}
      />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    DancingScript_700Bold,
    AmaticSC_700Bold,
  });

  // Allow app to continue even if fonts fail to load after timeout
  const [fontTimeout, setFontTimeout] = React.useState(false);
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (!fontsLoaded) {
        console.log('Font loading timeout - continuing without custom fonts');
        setFontTimeout(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  if (!fontsLoaded && !fontError && !fontTimeout) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A7C59" />
        <Text style={{ marginTop: 10, color: '#666' }}>Laster...</Text>
      </View>
    );
  }

  // On web, wrap with NavigationContainer for linking support
  if (Platform.OS === 'web') {
    return (
      <NavigationContainer linking={linking} documentTitle={{ enabled: false }}>
        <LocalAuthProvider>
          <LanguageProvider>
            <AppContent />
          </LanguageProvider>
        </LocalAuthProvider>
      </NavigationContainer>
    );
  }

  return (
    <LocalAuthProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </LocalAuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F0',
  },
});
