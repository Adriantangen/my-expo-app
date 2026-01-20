import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  ai_reflection?: string;
  ai_exercise?: string;
  created_at: string;
}

export default function TodayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { token, user } = useAuth();
  
  const [todaysEntries, setTodaysEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTodaysEntries = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const entries: DiaryEntry[] = await response.json();
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todayEntries = entries.filter((entry) => {
          const entryDate = new Date(entry.created_at);
          entryDate.setHours(0, 0, 0, 0);
          return entryDate.getTime() === today.getTime();
        });
        
        setTodaysEntries(todayEntries);
      }
    } catch (error) {
      console.log('Failed to fetch entries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchTodaysEntries();
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchTodaysEntries();
  };

  const getMoodSummary = () => {
    if (todaysEntries.length === 0) return null;
    
    const allFeelings: string[] = [];
    todaysEntries.forEach((entry) => {
      allFeelings.push(...entry.feelings);
    });
    
    const feelingCounts: Record<string, number> = {};
    allFeelings.forEach((feeling) => {
      feelingCounts[feeling] = (feelingCounts[feeling] || 0) + 1;
    });
    
    const sortedFeelings = Object.entries(feelingCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    return sortedFeelings;
  };

  const moodSummary = getMoodSummary();
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? t('goodMorning') : currentHour < 18 ? t('goodAfternoon') : t('goodEvening');
  const firstName = user?.name?.split(' ')[0] || '';

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{greeting}, {firstName}!</Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('no-NO', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </Text>
        </View>

        {/* Quick Action */}
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => router.push('/(tabs)/session')}
          activeOpacity={0.9}
        >
          <View style={styles.quickActionContent}>
            <View style={styles.quickActionIcon}>
              <Ionicons name="add" size={28} color={colors.background.card} />
            </View>
            <View style={styles.quickActionText}>
              <Text style={styles.quickActionTitle}>{t('howAreYou')}</Text>
              <Text style={styles.quickActionSubtitle}>{t('startReflection')}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.text.tertiary} />
        </TouchableOpacity>

        {/* Mood Summary */}
        {moodSummary && moodSummary.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('todaysMood')}</Text>
            <View style={styles.moodCard}>
              <View style={styles.moodChips}>
                {moodSummary.map(([feeling, count]) => (
                  <View
                    key={feeling}
                    style={[
                      styles.moodChip,
                      { backgroundColor: colors.feelings[feeling as keyof typeof colors.feelings] || colors.accent.secondary },
                    ]}
                  >
                    <Text style={styles.moodChipText}>
                      {t(feeling)} {count > 1 ? `(${count})` : ''}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Today's Entries */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('todaysReflections')} ({todaysEntries.length})
          </Text>
          
          {todaysEntries.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="sunny-outline" size={40} color={colors.text.tertiary} />
              </View>
              <Text style={styles.emptyText}>{t('noReflectionsToday')}</Text>
              <TouchableOpacity
                style={styles.startButton}
                onPress={() => router.push('/(tabs)/session')}
              >
                <Text style={styles.startButtonText}>{t('startReflection')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            todaysEntries.map((entry) => (
              <TouchableOpacity
                key={entry.entry_id}
                style={styles.entryCard}
                onPress={() => router.push(`/entry/${entry.entry_id}`)}
              >
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTime}>
                    {new Date(entry.created_at).toLocaleTimeString('no-NO', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                  <View style={styles.entryFeelings}>
                    {entry.feelings.slice(0, 3).map((feeling, index) => (
                      <View
                        key={index}
                        style={[
                          styles.feelingDot,
                          { backgroundColor: colors.feelings[feeling as keyof typeof colors.feelings] || colors.accent.secondary },
                        ]}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.entrySituation} numberOfLines={2}>
                  {entry.situation}
                </Text>
                {entry.ai_reflection && (
                  <View style={styles.hasReflection}>
                    <Ionicons name="sparkles" size={14} color={colors.accent.warm} />
                    <Text style={styles.hasReflectionText}>AI-refleksjon</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  header: {
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  dateText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  quickAction: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  quickActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  quickActionText: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  quickActionSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  moodCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  moodChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  moodChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  moodChipText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing['2xl'],
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    ...shadows.sm,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  emptyText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  startButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  startButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  entryCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  entryTime: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
  },
  entryFeelings: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  feelingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  entrySituation: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
  },
  hasReflection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.ui.divider,
  },
  hasReflectionText: {
    fontSize: typography.sizes.xs,
    color: colors.accent.warm,
    marginLeft: spacing.xs,
    fontWeight: typography.weights.medium,
  },
});
