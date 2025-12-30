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
const DAILY_QUOTES = [
  "Hver dag er en ny mulighet til å ta vare på deg selv.",
  "Du er sterkere enn du tror, og du fortjener omsorg.",
  "Små skritt fremover er fortsatt fremgang.",
  "Det er modig å være sårbar og å be om hjelp.",
  "Dine følelser er gyldige, og det er ok å kjenne på dem.",
  "Ta deg tid til å puste. Du gjør det bra.",
  "Vær like snill mot deg selv som du ville vært mot en god venn.",
  "Hver refleksjon er et skritt mot selvforståelse.",
  "Det er styrke i å anerkjenne hvordan du egentlig har det.",
  "Du trenger ikke å ha alle svarene i dag.",
  "Gi deg selv tillatelse til å ta en pause når du trenger det.",
  "Ditt mentale helse er like viktig som din fysiske helse.",
  "Det er ingen skam i å slite. Det er menneskelig.",
  "Dagen i dag handler om å gjøre ditt beste, uansett hva det er.",
  "Du er verdig kjærlighet og omsorg, inkludert fra deg selv.",
  "Små øyeblikk av glede teller også.",
  "La tankene komme og gå som skyer på himmelen.",
  "Du er på din egen reise, og det er helt ok.",
  "Husk at vanskelige følelser er midlertidige.",
  "Å ta vare på seg selv er ikke egoistisk, det er nødvendig.",
  "Hver dag du reflekterer, lærer du noe nytt om deg selv.",
  "Det er ok å ikke være ok noen ganger.",
  "Din innsats for å forstå deg selv er beundringsverdig.",
  "Feir de små seirene i dag.",
  "Du fortjener ro og fred i sinnet.",
  "Gi deg selv kreditt for å komme så langt.",
  "Selvmedfølelse er en gave du kan gi deg selv hver dag.",
  "Det finnes lys selv på de mørkeste dagene.",
  "Din verdi er ikke basert på produktivitet eller prestasjoner.",
  "Ta én ting av gangen. Det er nok.",
  "Du gjør en fantastisk jobb bare ved å prøve.",
];

// Friendly greetings based on time of day
const getGreeting = (name: string): { main: string; sub: string; color: string } => {
  const hour = new Date().getHours();
  const firstName = name?.split(' ')[0] || '';
  
  if (hour >= 5 && hour < 12) {
    const mornings = [
      { main: `God morgen, ${firstName}!`, sub: "Håper du får en fin start på dagen", color: "#F5B041" },
      { main: `Hei, ${firstName}!`, sub: "Klar for en ny dag?", color: "#E59866" },
      { main: `God morgen!`, sub: `Så fint å se deg, ${firstName}`, color: "#F4D03F" },
    ];
    return mornings[Math.floor(Math.random() * mornings.length)];
  } else if (hour >= 12 && hour < 17) {
    const afternoons = [
      { main: `Hei, ${firstName}!`, sub: "Hvordan går dagen din?", color: "#5DADE2" },
      { main: `God ettermiddag!`, sub: `Fint å se deg, ${firstName}`, color: "#AF7AC5" },
      { main: `Hei der, ${firstName}!`, sub: "Håper dagen har vært god", color: "#F1948A" },
    ];
    return afternoons[Math.floor(Math.random() * afternoons.length)];
  } else if (hour >= 17 && hour < 21) {
    const evenings = [
      { main: `God kveld, ${firstName}!`, sub: "Tid for å lande litt?", color: "#85C1E9" },
      { main: `Hei, ${firstName}!`, sub: "Hvordan har dagen vært?", color: "#E59866" },
      { main: `God kveld!`, sub: `Godt å se deg, ${firstName}`, color: "#D7BDE2" },
    ];
    return evenings[Math.floor(Math.random() * evenings.length)];
  } else {
    const nights = [
      { main: `God kveld, ${firstName}!`, sub: "Tid for litt ro og refleksjon?", color: "#7FB3D5" },
      { main: `Hei, ${firstName}!`, sub: "Slapper du av litt?", color: "#BB8FCE" },
      { main: `God natt snart!`, sub: `Fint at du tar deg tid, ${firstName}`, color: "#F9E79F" },
    ];
    return nights[Math.floor(Math.random() * nights.length)];
  }
};

const getDailyQuote = (): string => {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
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
  const [dailyQuote] = useState(getDailyQuote());
  const [greeting] = useState(() => getGreeting(user?.name || ''));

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
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.greetingContainer}>
            <Text style={[styles.greeting, { color: greeting.color }]}>{greeting.main}</Text>
            <Text style={styles.greetingSub}>{greeting.sub}</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => router.push('/(tabs)/settings')}
          >
            <View style={[styles.profileAvatar, { borderColor: greeting.color }]}>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.profileAvatarImage} />
              ) : (
                <Text style={[styles.profileAvatarText, { color: greeting.color }]}>
                  {user?.name?.charAt(0).toUpperCase() || '👤'}
                </Text>
              )}
            </View>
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

        {/* Streak Card */}
        <View style={styles.streakCard}>
          <View style={styles.streakLeft}>
            <View style={styles.streakIcon}>
              <Ionicons name="flame" size={28} color="#FF6B35" />
            </View>
            <View>
              <Text style={styles.streakNumber}>
                {journalStats.currentStreak} {journalStats.currentStreak === 1 ? t('day') : t('days')}
              </Text>
              <Text style={styles.streakLabel}>{t('currentStreak')}</Text>
            </View>
          </View>
          <View style={styles.streakRight}>
            {journalStats.currentStreak > 0 ? (
              <Text style={styles.streakMotivation}>🔥 {t('keepItUp')}</Text>
            ) : (
              <Text style={styles.streakHint}>{t('startStreak')}</Text>
            )}
            {journalStats.longestStreak > 0 && (
              <Text style={styles.longestStreak}>
                {t('longestStreak')}: {journalStats.longestStreak} {t('days')}
              </Text>
            )}
          </View>
        </View>

        {/* Today's Encouragement */}
        <View style={styles.encouragementCard}>
          <Ionicons name="sparkles" size={20} color={colors.accent.warm} />
          <Text style={styles.encouragementText}>
            {dailyQuote}
          </Text>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
    backgroundColor: colors.background.card,
    marginHorizontal: -spacing.lg,
    marginTop: -spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    paddingTop: spacing.sm,
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
  },
  greetingSub: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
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
  streakCard: {
    backgroundColor: '#FFF5F0',
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#FFE4D6',
  },
  streakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: '#FFE4D6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  streakNumber: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: '#FF6B35',
  },
  streakLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  streakRight: {
    alignItems: 'flex-end',
  },
  streakMotivation: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: '#FF6B35',
  },
  streakHint: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    maxWidth: 120,
    textAlign: 'right',
  },
  longestStreak: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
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
