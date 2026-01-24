import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { LocalAuthProvider } from '../src/context/LocalAuthContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import { useFonts, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import { AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import '../src/i18n';

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    DancingScript_700Bold,
    AmaticSC_700Bold,
  });

  console.log('RootLayout - fontsLoaded:', fontsLoaded, 'fontError:', fontError);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A7C59" />
        <Text style={{ marginTop: 10 }}>Laster skrifter...</Text>
      </View>
    );
  }

  if (fontError) {
    console.error('Font loading error:', fontError);
  }

  return (
    <LocalAuthProvider>
      <LanguageProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#1a1f2e' },
            animation: 'slide_from_right',
          }}
        />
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
