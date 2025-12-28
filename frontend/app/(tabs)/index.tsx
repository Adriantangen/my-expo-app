import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  created_at: string;
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, token } = useAuth();
  const { language } = useLanguage();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setEntries(data.slice(0, 5));
      }
    } catch (e) {
      console.log('Failed to fetch entries:', e);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchEntries();
    setIsRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'no' ? 'nb-NO' : language, {
      day: 'numeric',
      month: 'short',
    });
  };

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 
    ? t('goodMorning') 
    : currentHour < 18 
    ? t('goodAfternoon') 
    : t('goodEvening');

  const firstName = user?.name?.split(' ')[0] || '';

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.userName}>{firstName}</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => router.push('/(tabs)/settings')}
          >
            <Ionicons name="person-circle-outline" size={40} color={colors.accent.primary} />
          </TouchableOpacity>
        </View>

        {/* Main Action Card */}
        <TouchableOpacity
          style={styles.mainCard}
          onPress={() => router.push('/(tabs)/session')}
          activeOpacity={0.9}
        >
          <View style={styles.mainCardContent}>
            <View style={styles.mainCardIcon}>
              <Ionicons name="leaf" size={32} color={colors.accent.primary} />
            </View>
            <View style={styles.mainCardText}>
              <Text style={styles.mainCardTitle}>{t('howAreYouToday')}</Text>
              <Text style={styles.mainCardSubtitle}>{t('startReflection')}</Text>
            </View>
          </View>
          <View style={styles.mainCardArrow}>
            <Ionicons name="arrow-forward" size={20} color={colors.accent.primary} />
          </View>
        </TouchableOpacity>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{entries.length}</Text>
            <Text style={styles.statLabel}>{t('totalReflections')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {entries.filter(e => {
                const date = new Date(e.created_at);
                const today = new Date();
                return date.toDateString() === today.toDateString();
              }).length}
            </Text>
            <Text style={styles.statLabel}>{t('today')}</Text>
          </View>
        </View>

        {/* Today's Encouragement */}
        <View style={styles.encouragementCard}>
          <Ionicons name="sparkles" size={20} color={colors.accent.warm} />
          <Text style={styles.encouragementText}>
            {t('dailyEncouragement')}
          </Text>
        </View>

        {/* Recent Entries */}
        {entries.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{t('recentReflections')}</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/notes')}>
                <Text style={styles.seeAllText}>{t('seeAll')}</Text>
              </TouchableOpacity>
            </View>
            
            {entries.slice(0, 3).map((entry) => (
              <TouchableOpacity
                key={entry.entry_id}
                style={styles.entryCard}
                onPress={() => router.push(`/entry/${entry.entry_id}`)}
              >
                <View style={styles.entryHeader}>
                  <Text style={styles.entryDate}>{formatDate(entry.created_at)}</Text>
                  <View style={styles.feelingDots}>
                    {entry.feelings.slice(0, 3).map((feeling, index) => (
                      <View
                        key={index}
                        style={[
                          styles.feelingDot,
                          { backgroundColor: colors.feelings[feeling as keyof typeof colors.feelings] || colors.accent.secondary }
                        ]}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.entrySituation} numberOfLines={2}>
                  {entry.situation}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Empty State */}
        {entries.length === 0 && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="journal-outline" size={48} color={colors.text.tertiary} />
            </View>
            <Text style={styles.emptyTitle}>{t('noReflectionsYet')}</Text>
            <Text style={styles.emptySubtitle}>{t('startFirstReflection')}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },
  userName: {
    fontSize: typography.sizes['3xl'],
    color: colors.text.primary,
    fontWeight: typography.weights.bold,
  },
  profileButton: {
    padding: spacing.xs,
  },
  mainCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    ...shadows.lg,
  },
  mainCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  mainCardIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.accent.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  mainCardText: {
    flex: 1,
  },
  mainCardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  mainCardSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  mainCardArrow: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: colors.accent.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  statNumber: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.accent.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  encouragementCard: {
    backgroundColor: colors.accent.warmLight,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  encouragementText: {
    flex: 1,
    marginLeft: spacing.md,
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  seeAllText: {
    fontSize: typography.sizes.sm,
    color: colors.text.accent,
    fontWeight: typography.weights.medium,
  },
  entryCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  entryDate: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    fontWeight: typography.weights.medium,
  },
  feelingDots: {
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
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
