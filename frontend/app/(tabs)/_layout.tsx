import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../../src/theme';

// Tab bar background - soft sage green for contrast
const TAB_BAR_BG = '#E8F0EB';

// Tab icon colors - harmonized with the new background
const TAB_COLORS = {
  home: '#4A7C59',
  chat: '#7B9E87',
  temple: '#9B7BB8', // Purple for temple
  goals: '#D47F4A',
  diary: '#5E9EB5',
  understanding: '#4A7C59',
};

export default function TabLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: TAB_BAR_BG,
          borderTopColor: '#D4E4D9',
          borderTopWidth: 1,
          height: 95,
          paddingBottom: 32,
          paddingTop: 8,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarActiveTintColor: colors.text.primary,
        tabBarInactiveTintColor: '#6B8A73',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: typography.weights.semibold,
          marginTop: 2,
          maxWidth: 60,
          textAlign: 'center',
        },
      }}
    >
      {/* 1. Hjem */}
      <Tabs.Screen
        name="index"
        options={{
          title: t('home'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && styles.iconWrapperActive]}>
              <Ionicons name={focused ? "home" : "home-outline"} size={24} color={focused ? '#FFFFFF' : TAB_COLORS.home} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.home,
        }}
      />
      {/* 2. Chat */}
      <Tabs.Screen
        name="chat"
        options={{
          title: t('chat') || 'Chat',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { ...styles.iconWrapperActive, backgroundColor: TAB_COLORS.chat }]}>
              <Ionicons name={focused ? "chatbubble-ellipses" : "chatbubble-ellipses-outline"} size={24} color={focused ? '#FFFFFF' : TAB_COLORS.chat} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.chat,
        }}
      />
      {/* 3. Mitt Tempel */}
      <Tabs.Screen
        name="temple"
        options={{
          title: t('temple') || 'Tempel',
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { ...styles.iconWrapperActive, backgroundColor: TAB_COLORS.temple }]}>
              <Ionicons name={focused ? "sparkles" : "sparkles-outline"} size={24} color={focused ? '#FFFFFF' : TAB_COLORS.temple} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.temple,
        }}
      />
      {/* 4. Mål */}
      <Tabs.Screen
        name="goals"
        options={{
          title: t('goals'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { ...styles.iconWrapperActive, backgroundColor: TAB_COLORS.goals }]}>
              <Ionicons name={focused ? "flag" : "flag-outline"} size={24} color={focused ? '#FFFFFF' : TAB_COLORS.goals} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.goals,
        }}
      />
      {/* 5. Dagbok */}
      <Tabs.Screen
        name="diary"
        options={{
          title: t('diary'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { ...styles.iconWrapperActive, backgroundColor: TAB_COLORS.diary }]}>
              <Ionicons name={focused ? "journal" : "journal-outline"} size={24} color={focused ? '#FFFFFF' : TAB_COLORS.diary} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.diary,
        }}
      />
      {/* 6. Forståelse - using shorter label */}
      <Tabs.Screen
        name="understanding"
        options={{
          title: t('learnShort'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { ...styles.iconWrapperActive, backgroundColor: TAB_COLORS.understanding }]}>
              <Ionicons name={focused ? "book" : "book-outline"} size={24} color={focused ? '#FFFFFF' : TAB_COLORS.understanding} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.understanding,
        }}
      />
      {/* Hidden screens - accessible via navigation but not in tab bar */}
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="session" options={{ href: null }} />
      <Tabs.Screen name="notes" options={{ href: null }} />
      <Tabs.Screen name="today" options={{ href: null }} />
      <Tabs.Screen name="life" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrapper: {
    width: 44,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperActive: {
    backgroundColor: '#4A7C59',
  },
});
