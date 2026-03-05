import React, { useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Text, Animated, Image } from 'react-native';
import { LocalAuthProvider } from '../src/context/LocalAuthContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import { useFonts, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import { AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import '../src/i18n';

// Custom Splash Screen Component
const CustomSplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  const progressAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: false,
    }).start(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(onFinish);
    });
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
      <View style={styles.splashContent}>
        {/* Mindary Book Logo */}
        <Image
          source={require('../assets/images/splash-book.png')}
          style={styles.splashIcon}
          resizeMode="contain"
        />
        
        {/* App name */}
        <Text style={styles.splashTitle}>M I N D A R Y</Text>
        
        {/* Tagline */}
        <Text style={styles.splashTagline}>Let your thoughts flow</Text>
        
        {/* Loading bar */}
        <View style={styles.loadingBarContainer}>
          <View style={styles.loadingBarBackground}>
            <Animated.View 
              style={[styles.loadingBarFill, { width: progressWidth as any }]} 
            />
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);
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

  // Show splash screen while fonts load
  if (showSplash || (!fontsLoaded && !fontError && !fontTimeout)) {
    return (
      <CustomSplashScreen onFinish={() => setShowSplash(false)} />
    );
  }

  return (
    <View style={{ flex: 1 }} className="notranslate" translate="no">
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
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F0',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  splashIcon: {
    width: 200,
    height: 200,
    marginBottom: 24,
  },
  splashTitle: {
    fontSize: 36,
    fontWeight: '300',
    color: '#2D4A3E',
    letterSpacing: 8,
    marginBottom: 8,
  },
  splashTagline: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#4A6C51',
    marginBottom: 60,
  },
  loadingBarContainer: {
    position: 'absolute',
    bottom: 120,
    alignItems: 'center',
    width: '100%',
  },
  loadingBarBackground: {
    width: 200,
    height: 4,
    backgroundColor: 'rgba(74, 108, 81, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingBarFill: {
    height: '100%',
    backgroundColor: '#4A6C51',
    borderRadius: 2,
  },
});
