import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography, spacing } from '../../src/theme';

// Custom tab bar icon with color
const TabIcon = ({ 
  name, 
  color, 
  focused, 
  activeColor 
}: { 
  name: string; 
  color: string; 
  focused: boolean;
  activeColor: string;
}) => (
  <View style={[styles.iconContainer, focused && { backgroundColor: `${activeColor}15` }]}>
    <Ionicons 
      name={focused ? name : `${name}-outline` as any} 
      size={22} 
      color={focused ? activeColor : color} 
    />
  </View>
);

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
        tabBarActiveTintColor: colors.accent.primary,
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
            <TabIcon 
              name="home" 
              color={colors.text.tertiary} 
              focused={focused}
              activeColor={colors.accent.primary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="today"
        options={{
          title: t('today'),
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="sunny" 
              color={colors.text.tertiary} 
              focused={focused}
              activeColor="#F5D69E"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: t('chat'),
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="chatbubbles" 
              color={colors.text.tertiary} 
              focused={focused}
              activeColor="#8BA8B9"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="life"
        options={{
          title: t('life'),
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="heart" 
              color={colors.text.tertiary} 
              focused={focused}
              activeColor="#D4A5A5"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('settings'),
          tabBarIcon: ({ focused }) => (
            <TabIcon 
              name="settings" 
              color={colors.text.tertiary} 
              focused={focused}
              activeColor={colors.text.secondary}
            />
          ),
        }}
      />
      {/* Hidden screens */}
      <Tabs.Screen name="session" options={{ href: null }} />
      <Tabs.Screen name="notes" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 40,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
