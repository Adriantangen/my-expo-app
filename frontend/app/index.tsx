/**
 * Index - Entry point for Mindary
 * Routes to setup, lock screen, or main app based on auth state
 */

import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useLocalAuth } from '../src/context/LocalAuthContext';

export default function Index() {
  const { isLoading, isSetupComplete, isAuthenticated } = useLocalAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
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
  }, [isLoading, isSetupComplete, isAuthenticated]);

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
