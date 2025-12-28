import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import * as Linking from 'expo-linking';

export default function Index() {
  const { user, isLoading, loginWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Handle deep link session_id on web
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const hash = window.location.hash;
      if (hash && hash.includes('session_id=')) {
        handleGoogleCallback(hash.split('session_id=')[1]);
        return;
      }
    }

    // Handle deep link on mobile (cold start)
    Linking.getInitialURL().then((url) => {
      if (url) {
        const sessionId = extractSessionId(url);
        if (sessionId) {
          handleGoogleCallback(sessionId);
        }
      }
    });
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.replace('/(tabs)');
      } else {
        router.replace('/auth/login');
      }
    }
  }, [user, isLoading]);

  const extractSessionId = (url: string): string | null => {
    try {
      const urlObj = new URL(url);
      return urlObj.hash?.split('session_id=')[1] || urlObj.searchParams.get('session_id');
    } catch {
      return null;
    }
  };

  const handleGoogleCallback = async (sessionId: string) => {
    // This will be handled by AuthContext's loginWithGoogle flow
    // Clear the URL hash
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#7c9a92" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1f2e',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
