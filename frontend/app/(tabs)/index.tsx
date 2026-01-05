import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

// Daily inspirational quotes
// Friendly greetings based on time of day - now uses translation keys
const getGreeting = (name: string, t: (key: string) => string): { main: string; sub: string; color: string } => {
  const hour = new Date().getHours();
  const firstName = name?.split(' ')[0] || '';
  
  if (hour >= 5 && hour < 12) {
    return { main: `${t('hi')}, ${firstName}!`, sub: t('howIsYourDayGoing') || t('howAreYou'), color: "#F5B041" };
  } else if (hour >= 12 && hour < 17) {
    return { main: `${t('hi')}, ${firstName}!`, sub: t('howIsYourDayGoing') || t('howAreYou'), color: "#5DADE2" };
  } else if (hour >= 17 && hour < 21) {
    return { main: `${t('hi')}, ${firstName}!`, sub: t('howWasYourDay') || t('howAreYou'), color: "#85C1E9" };
  } else {
    return { main: `${t('hi')}, ${firstName}!`, sub: t('timeToRelax') || t('howAreYou'), color: "#7FB3D5" };
  }
};

const getDailyQuoteKey = (): string => {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  // Use quote index 1-10 for translation keys
  const quoteIndex = (dayOfYear % 10) + 1;
  return `dailyQuote${quoteIndex}`;
};

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  created_at: string;
}

interface JournalStats {
  totalReflections: number;
  totalChats: number;
  totalLifeEntries: number;
  totalGoals: number;
  completedGoals: number;
  thisWeekReflections: number;
  currentStreak: number;
  longestStreak: number;
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, token } = useAuth();
  const { language } = useLanguage();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [journalStats, setJournalStats] = useState<JournalStats>({
    totalReflections: 0,
    totalChats: 0,
    totalLifeEntries: 0,
    totalGoals: 0,
    completedGoals: 0,
    thisWeekReflections: 0,
    currentStreak: 0,
    longestStreak: 0,
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dailyQuoteKey = getDailyQuoteKey();
  const dailyQuote = t(dailyQuoteKey) || t('dailyQuote1');
  const greeting = getGreeting(user?.name || '', t);

  useEffect(() => {
    fetchEntries();
    fetchJournalStats();
    loadAvatar();
  }, [user]);

  const loadAvatar = async () => {
    if (!user?.user_id) return;
    try {
      // First check if user has avatar from backend (in user.picture)
      if (user.picture) {
        setAvatarUrl(user.picture);
      } else {
        // Fallback to local storage with user-specific key
        const savedAvatarUrl = await AsyncStorage.getItem(`avatar_url_${user.user_id}`);
        if (savedAvatarUrl) {
          setAvatarUrl(savedAvatarUrl);
        }
      }
    } catch (e) {
      console.log('Failed to load avatar:', e);
    }
  };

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
        
        // Calculate this week's reflections
        const now = new Date();
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const thisWeek = data.filter((e: DiaryEntry) => new Date(e.created_at) > weekAgo);
        
        // Calculate streak
        const { currentStreak, longestStreak } = calculateStreak(data);
        
        setJournalStats(prev => ({
          ...prev,
          totalReflections: data.length,
          thisWeekReflections: thisWeek.length,
          currentStreak,
          longestStreak,
        }));
      }
    } catch (e) {
      console.log('Failed to fetch entries:', e);
    }
  };
  
  const calculateStreak = (entries: DiaryEntry[]): { currentStreak: number; longestStreak: number } => {
    if (entries.length === 0) return { currentStreak: 0, longestStreak: 0 };
    
    // Sort entries by date (newest first)
    const sortedEntries = [...entries].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    
    // Get unique days with entries
    const uniqueDays = new Set<string>();
    sortedEntries.forEach(entry => {
      const date = new Date(entry.created_at).toDateString();
      uniqueDays.add(date);
    });
    
    const sortedDays = Array.from(uniqueDays)
      .map(d => new Date(d))
      .sort((a, b) => b.getTime() - a.getTime());
    
    // Calculate current streak
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Check if there's an entry today or yesterday to start the streak
    const firstDay = sortedDays[0];
    if (firstDay) {
      firstDay.setHours(0, 0, 0, 0);
      if (firstDay.getTime() === today.getTime() || firstDay.getTime() === yesterday.getTime()) {
        currentStreak = 1;
        let checkDate = new Date(firstDay);
        checkDate.setDate(checkDate.getDate() - 1);
        
        for (let i = 1; i < sortedDays.length; i++) {
          const entryDate = new Date(sortedDays[i]);
          entryDate.setHours(0, 0, 0, 0);
          
          if (entryDate.getTime() === checkDate.getTime()) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
        }
      }
    }
    
    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 1;
    
    for (let i = 0; i < sortedDays.length - 1; i++) {
      const currentDay = new Date(sortedDays[i]);
      const nextDay = new Date(sortedDays[i + 1]);
      currentDay.setHours(0, 0, 0, 0);
      nextDay.setHours(0, 0, 0, 0);
      
      const diffDays = Math.round((currentDay.getTime() - nextDay.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak, currentStreak);
    
    return { currentStreak, longestStreak };
  };

  const fetchJournalStats = async () => {
    try {
      // Fetch goals
      const goalsRes = await fetch(`${BACKEND_URL}/api/goals`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (goalsRes.ok) {
        const goals = await goalsRes.json();
        setJournalStats(prev => ({
          ...prev,
          totalGoals: goals.length,
          completedGoals: goals.filter((g: any) => g.completed).length,
        }));
      }

      // Fetch life entries
      const lifeRes = await fetch(`${BACKEND_URL}/api/life`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (lifeRes.ok) {
        const lifeEntries = await lifeRes.json();
        setJournalStats(prev => ({
          ...prev,
          totalLifeEntries: lifeEntries.length,
        }));
      }
    } catch (e) {
      console.log('Failed to fetch journal stats:', e);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchEntries(), fetchJournalStats()]);
    setIsRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'no' ? 'nb-NO' : language, {
      day: 'numeric',
      month: 'short',
    });
  };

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
        {/* Header - centered greeting */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.profileButtonLeft}
            onPress={() => router.push('/(tabs)/settings')}
          >
            <View style={[styles.profileAvatar, { borderColor: '#C4A77D' }]}>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.profileAvatarImage} />
              ) : (
                <Text style={[styles.profileAvatarText, { color: '#C4A77D' }]}>
                  {user?.name?.charAt(0).toUpperCase() || '👤'}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </View>
        
        {/* Centered Greeting */}
        <View style={styles.centeredGreeting}>
          <Text style={styles.greeting}>{greeting.main}</Text>
        </View>

        {/* Today's Encouragement - thought bubble style */}
        <View style={styles.thoughtBubbleContainer}>
          <View style={styles.thoughtBubble}>
            <Text style={styles.encouragementText}>
              {t('dailyEncouragement') || 'Dagens oppmuntring'}: {dailyQuote}
            </Text>
          </View>
          <View style={styles.thoughtBubbleTail} />
          <View style={styles.thoughtBubbleDot1} />
          <View style={styles.thoughtBubbleDot2} />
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

        {/* Welcome Card - More inviting (moved after main card) */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeIconRow}>
            <Text style={styles.welcomeEmoji}>🌱</Text>
            <Text style={styles.welcomeEmoji}>✨</Text>
            <Text style={styles.welcomeEmoji}>💚</Text>
          </View>
          <Text style={styles.welcomeTitle}>{t('welcomeMessage') || 'Din reise starter her'}</Text>
          <Text style={styles.welcomeText}>
            {t('welcomeSubtext') || 'Hver refleksjon er et skritt mot bedre selvinnsikt. Ta deg tid til å kjenne etter hvordan du har det.'}
          </Text>
        </View>

        {/* Quick Stats - Simplified */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statIconContainer}>
              <Ionicons name="book" size={20} color={colors.accent.primary} />
            </View>
            <Text style={styles.statNumber}>{entries.length}</Text>
            <Text style={styles.statLabel}>{t('totalReflections')}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: '#FEF0E6' }]}>
              <Ionicons name="sunny" size={20} color={colors.accent.warm} />
            </View>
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

        {/* Journal Summary */}
        <View style={styles.journalSummary}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('journalSummary')}</Text>
          </View>
          <View style={styles.journalGrid}>
            <TouchableOpacity 
              style={styles.journalItem}
              onPress={() => router.push('/(tabs)/diary')}
            >
              <View style={[styles.journalItemIcon, { backgroundColor: '#E3F0E8' }]}>
                <Ionicons name="journal" size={20} color={colors.accent.primary} />
              </View>
              <Text style={styles.journalItemNumber}>{journalStats.totalReflections}</Text>
              <Text style={styles.journalItemLabel}>{t('reflections')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.journalItem}
              onPress={() => router.push('/(tabs)/goals')}
            >
              <View style={[styles.journalItemIcon, { backgroundColor: '#FEF0E6' }]}>
                <Ionicons name="flag" size={20} color={colors.accent.warm} />
              </View>
              <Text style={styles.journalItemNumber}>
                {journalStats.completedGoals}/{journalStats.totalGoals}
              </Text>
              <Text style={styles.journalItemLabel}>{t('goalsCompleted')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.journalItem}
              onPress={() => router.push('/(tabs)/life')}
            >
              <View style={[styles.journalItemIcon, { backgroundColor: '#FFE8E8' }]}>
                <Ionicons name="heart" size={20} color="#E07B67" />
              </View>
              <Text style={styles.journalItemNumber}>{journalStats.totalLifeEntries}</Text>
              <Text style={styles.journalItemLabel}>{t('lifeAreas')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.journalItem}
              onPress={() => router.push('/(tabs)/chat')}
            >
              <View style={[styles.journalItemIcon, { backgroundColor: '#F0E8F5' }]}>
                <Ionicons name="chatbubbles" size={20} color="#9B8AC4" />
              </View>
              <Text style={styles.journalItemNumber}>{journalStats.thisWeekReflections}</Text>
              <Text style={styles.journalItemLabel}>{t('thisWeek')}</Text>
            </TouchableOpacity>
          </View>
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
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  profileButtonLeft: {
    padding: spacing.xs,
  },
  centeredGreeting: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  greeting: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    fontStyle: 'italic',
    color: '#C4A77D',
    textAlign: 'center',
  },
  profileButton: {
    padding: spacing.xs,
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    overflow: 'hidden',
  },
  profileAvatarImage: {
    width: '100%',
    height: '100%',
  },
  profileAvatarText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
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
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: '#E3F0E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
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
  welcomeCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.accent.tertiary,
  },
  welcomeIconRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  welcomeEmoji: {
    fontSize: 28,
  },
  welcomeTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  encouragementCard: {
    backgroundColor: colors.accent.warmLight,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.lg,
  },
  encouragementLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.accent.warm,
    marginBottom: spacing.xs,
  },
  encouragementText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
    fontStyle: 'italic',
  },
  // Thought bubble styles
  thoughtBubbleContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  thoughtBubble: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    maxWidth: '90%',
    ...shadows.sm,
  },
  thoughtBubbleTail: {
    width: 20,
    height: 20,
    backgroundColor: colors.background.card,
    borderRadius: 10,
    marginTop: -8,
    marginLeft: -40,
    alignSelf: 'flex-start',
  },
  thoughtBubbleDot1: {
    width: 12,
    height: 12,
    backgroundColor: colors.background.card,
    borderRadius: 6,
    marginTop: 4,
    marginLeft: -60,
    alignSelf: 'flex-start',
  },
  thoughtBubbleDot2: {
    width: 8,
    height: 8,
    backgroundColor: colors.background.card,
    borderRadius: 4,
    marginTop: 4,
    marginLeft: -75,
    alignSelf: 'flex-start',
  },
  journalSummary: {
    marginBottom: spacing.xl,
  },
  journalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  journalItem: {
    width: '47%',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  journalItemIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  journalItemNumber: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  journalItemLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    textAlign: 'center',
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
