import React, { useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Text, Animated, Image } from 'react-native';
import { LocalAuthProvider } from '../src/context/LocalAuthContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import { useFonts, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import { AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import { Asset } from 'expo-asset';
import '../src/i18n';

// Preload image
const splashImage = require('../assets/images/splash-book.png');

// Simple Splash Screen
const CustomSplashScreen = ({ onFinish, imageReady }: { onFinish: () => void, imageReady: boolean }) => {
  const progressAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(1)).current;
  const [started, setStarted] = useState(false);

  useEffect(() => {
    // Only start animation when image is ready
    if (imageReady && !started) {
      setStarted(true);
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: false,
      }).start(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }).start(onFinish);
      });
    }
  }, [imageReady, started]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // Show nothing until image is ready
  if (!imageReady) {
    return <View style={styles.splashContainer} />;
  }

  return (
    <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
      <View style={styles.splashContent}>
        <Image
          source={splashImage}
          style={styles.splashIcon}
          resizeMode="contain"
        />
        <Text style={styles.splashTitle}>M I N D A R Y</Text>
        <Text style={styles.splashTagline}>Let your thoughts flow</Text>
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
  const [assetsReady, setAssetsReady] = useState(false);
  
  const [fontsLoaded, fontError] = useFonts({
    Poppins_600SemiBold,
    Poppins_700Bold,
    DancingScript_700Bold,
    AmaticSC_700Bold,
  });

  const [fontTimeout, setFontTimeout] = React.useState(false);

  // Preload all assets
  useEffect(() => {
    const loadAssets = async () => {
      try {
        await Asset.loadAsync([splashImage]);
        setAssetsReady(true);
      } catch (e) {
        console.log('Asset preload error:', e);
        setAssetsReady(true); // Continue anyway
      }
    };
    loadAssets();
  }, []);
  
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (!fontsLoaded) {
        console.log('Font loading timeout - continuing without custom fonts');
        setFontTimeout(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  // Show splash until everything is ready
  if (showSplash || (!fontsLoaded && !fontError && !fontTimeout)) {
    return (
      <CustomSplashScreen 
        onFinish={() => setShowSplash(false)} 
        imageReady={assetsReady}
      />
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
              animation: 'fade_from_bottom',
              animationDuration: 250,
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
