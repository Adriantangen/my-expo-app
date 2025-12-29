import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography } from '../../src/theme';

// Tab icon colors - more vibrant
const TAB_COLORS = {
  home: '#4A7C59',
  goals: '#D47F4A',
  diary: '#5E9EB5',
  chat: '#9B8AC4',
  life: '#E07B67',
  understanding: '#7CC68E',
  settings: '#7A7A8A',
};

export default function TabLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background.card,
          borderTopColor: colors.ui.border,
          borderTopWidth: 1,
          height: 84,
          paddingBottom: 24,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: colors.text.primary,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: typography.weights.medium,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('home'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.home}20` }]}>
              <Ionicons name={focused ? "home" : "home-outline"} size={22} color={TAB_COLORS.home} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.home,
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: t('goals'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.goals}20` }]}>
              <Ionicons name={focused ? "flag" : "flag-outline"} size={22} color={TAB_COLORS.goals} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.goals,
        }}
      />
      <Tabs.Screen
        name="diary"
        options={{
          title: t('diary'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.diary}20` }]}>
              <Ionicons name={focused ? "journal" : "journal-outline"} size={22} color={TAB_COLORS.diary} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.diary,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: t('chat'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.chat}20` }]}>
              <Ionicons name={focused ? "chatbubbles" : "chatbubbles-outline"} size={22} color={TAB_COLORS.chat} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.chat,
        }}
      />
      <Tabs.Screen
        name="life"
        options={{
          title: t('life'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.life}20` }]}>
              <Ionicons name={focused ? "heart" : "heart-outline"} size={22} color={TAB_COLORS.life} />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.life,
        }}
      />
      <Tabs.Screen
        name="understanding"
        options={{
          title: t('understanding'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.understanding}20` }]}>
              <Ionicons name={focused ? "book" : "book-outline"} size={22} color={TAB_COLORS.understanding} />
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
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrapper: {
    width: 40,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
