/**
 * Index - Entry point for Mindary
 * Routes to setup, lock screen, or main app based on auth state
 */

import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalAuth } from '../src/context/LocalAuthContext';

export default function Index() {
  const { isLoading, isSetupComplete, isAuthenticated, loginSilently } = useLocalAuth();
  const router = useRouter();
  const [checkingStayLoggedIn, setCheckingStayLoggedIn] = useState(true);

  useEffect(() => {
    const checkStayLoggedIn = async () => {
      if (!isLoading && isSetupComplete && !isAuthenticated) {
        // Check if user has "stay logged in" enabled
        const stayLoggedIn = await AsyncStorage.getItem('@stay_logged_in');
        if (stayLoggedIn === 'true') {
          // Auto-login without requiring PIN/biometric
          await loginSilently();
          router.replace('/(tabs)');
          return;
        }
      }
      setCheckingStayLoggedIn(false);
    };
    
    checkStayLoggedIn();
  }, [isLoading, isSetupComplete, isAuthenticated]);

  useEffect(() => {
    if (!isLoading && !checkingStayLoggedIn) {
      if (!isSetupComplete) {
        // First time user - show setup
        router.replace('/local-auth/setup');
      } else if (!isAuthenticated) {
        // App is set up but locked - show lock screen
        router.replace('/local-auth/lock');
      } else {
        // Authenticated - go to main app
        router.replace('/(tabs)');
      }
    }
  }, [isLoading, isSetupComplete, isAuthenticated, checkingStayLoggedIn]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#4A7C59" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
  },
});
