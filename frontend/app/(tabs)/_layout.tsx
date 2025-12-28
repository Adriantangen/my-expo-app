import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography, spacing } from '../../src/theme';

// Tab icon colors - each tab has its own color
const TAB_COLORS = {
  home: '#7B9E87',      // Sage green
  today: '#F5B041',     // Warm orange/yellow
  chat: '#5DADE2',      // Sky blue
  life: '#E57373',      // Soft red/pink
  settings: '#9E9E9E',  // Gray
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
          fontSize: typography.sizes.xs,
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
              <Ionicons 
                name={focused ? "home" : "home-outline"} 
                size={24} 
                color={TAB_COLORS.home} 
              />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.home,
        }}
      />
      <Tabs.Screen
        name="today"
        options={{
          title: t('today'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.today}20` }]}>
              <Ionicons 
                name={focused ? "sunny" : "sunny-outline"} 
                size={24} 
                color={TAB_COLORS.today} 
              />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.today,
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: t('chat'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.chat}20` }]}>
              <Ionicons 
                name={focused ? "chatbubbles" : "chatbubbles-outline"} 
                size={24} 
                color={TAB_COLORS.chat} 
              />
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
              <Ionicons 
                name={focused ? "heart" : "heart-outline"} 
                size={24} 
                color={TAB_COLORS.life} 
              />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.life,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('settings'),
          tabBarIcon: ({ focused }) => (
            <View style={[styles.iconWrapper, focused && { backgroundColor: `${TAB_COLORS.settings}20` }]}>
              <Ionicons 
                name={focused ? "settings" : "settings-outline"} 
                size={24} 
                color={TAB_COLORS.settings} 
              />
            </View>
          ),
          tabBarActiveTintColor: TAB_COLORS.settings,
        }}
      />
      {/* Hidden screens */}
      <Tabs.Screen name="session" options={{ href: null }} />
      <Tabs.Screen name="notes" options={{ href: null }} />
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
});
