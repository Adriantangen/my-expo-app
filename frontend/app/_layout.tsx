import React, { useState, useEffect, useRef } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Text, Animated, Image, Easing } from 'react-native';
import { LocalAuthProvider } from '../src/context/LocalAuthContext';
import { LanguageProvider } from '../src/context/LanguageContext';
import { useFonts, Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import { AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import '../src/i18n';

// Custom Splash Screen Component with smooth animations
const CustomSplashScreen = ({ onFinish }: { onFinish: () => void }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const barOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Sequence of smooth entrance animations
    Animated.sequence([
      // 1. Logo fades in and scales up smoothly
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      // 2. Text fades in
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      // 3. Loading bar appears
      Animated.timing(barOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Progress bar animation (starts slightly delayed)
    setTimeout(() => {
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }).start(() => {
        // Smooth fade out everything
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }).start(onFinish);
      });
    }, 800);
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
      <View style={styles.splashContent}>
        {/* Mindary Book Logo with scale animation */}
        <Animated.Image
          source={require('../assets/images/splash-book.png')}
          style={[
            styles.splashIcon,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
          resizeMode="contain"
        />
        
        {/* App name with fade animation */}
        <Animated.Text style={[styles.splashTitle, { opacity: textOpacity }]}>
          M I N D A R Y
        </Animated.Text>
        
        {/* Tagline with fade animation */}
        <Animated.Text style={[styles.splashTagline, { opacity: textOpacity }]}>
          Let your thoughts flow
        </Animated.Text>
        
        {/* Loading bar with fade animation */}
        <Animated.View style={[styles.loadingBarContainer, { opacity: barOpacity }]}>
          <View style={styles.loadingBarBackground}>
            <Animated.View 
              style={[styles.loadingBarFill, { width: progressWidth as any }]} 
            />
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
};

// Wrapper component for smooth app content fade-in
const AppContent = ({ children }: { children: React.ReactNode }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 400,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
      {children}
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

  const [fontTimeout, setFontTimeout] = useState(false);
  
  useEffect(() => {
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
          <AppContent>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#1a1f2e' },
                animation: 'fade',
                animationDuration: 300,
            }}
          />
          </AppContent>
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
