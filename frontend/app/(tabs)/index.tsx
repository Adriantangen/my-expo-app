import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Platform,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts, AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import { LinearGradient } from 'expo-linear-gradient';
import AmbientSoundPlayer from '../../src/components/AmbientSoundPlayer';
import * as LocalStorage from '../../src/storage/LocalStorage';
import { getDailyAffirmation } from '../../src/data/dailyAffirmations';

// Zen nature background - Beautiful calm nature
const ZEN_BACKGROUND = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80';

// Background options - high quality nature images without people
const SEASONAL_BACKGROUNDS = {
  summer: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80', // Beach/ocean - DEFAULT
  spring: 'https://images.unsplash.com/photo-1617836250803-24873f080562?w=800&q=80', // Pink cherry blossoms
  autumn: 'https://images.pexels.com/photos/34341456/pexels-photo-34341456.jpeg?w=800', // Autumn landscape with mountains and fall foliage
  winter: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80', // Zen mountain landscape (original)
  mountains: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80', // Majestic mountains
  forest: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80', // Green forest
  ocean: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80', // Calm ocean waves
  sunset: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&q=80', // Beautiful sunset
  night: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?w=800&q=80', // Starry night sky
  meadow: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', // Green meadow
  lake: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80', // Calm lake reflection
  clouds: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=800&q=80', // Soft clouds
};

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

// Friendly greetings based on time of day - now uses translation keys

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
  const { user } = useLocalAuth();
  const { language } = useLanguage();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [dailyReflections, setDailyReflections] = useState<any[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<string>('summer');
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
  
  // Hent dagens oppmuntring (365 unike) - basert på språk
  const dailyQuote = getDailyAffirmation(language);
  const greeting = getGreeting(user?.name || '', t);

  // Load background preference when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadBackgroundPreference = async () => {
        try {
          const saved = await AsyncStorage.getItem('backgroundSeason');
          if (saved) {
            setSelectedSeason(saved);
          }
        } catch (error) {
          console.log('Error loading background preference');
        }
      };
      loadBackgroundPreference();
    }, [])
  );

  // Get current background URL
  const currentBackground = SEASONAL_BACKGROUNDS[selectedSeason as keyof typeof SEASONAL_BACKGROUNDS] || SEASONAL_BACKGROUNDS.summer;

  // Load Amatic SC font (handwritten style)
  const [fontsLoaded] = useFonts({
    AmaticSC_700Bold,
  });

  useEffect(() => {
    fetchEntries();
    fetchJournalStats();
    loadAvatar();
  }, [user]);

  // Reload avatar when screen comes into focus (e.g., after changing avatar in settings)
  useFocusEffect(
    useCallback(() => {
      loadAvatar();
    }, [user?.id])
  );

  const loadAvatar = async () => {
    if (!user?.id) return;
    try {
      // First check AsyncStorage (most up-to-date after selection)
      const savedAvatarUrl = await AsyncStorage.getItem(`avatar_url_${user.id}`);
      
      if (savedAvatarUrl) {
        setAvatarUrl(savedAvatarUrl);
      } else if (user.avatar) {
        // Fallback to user avatar
        setAvatarUrl(user.avatar);
      }
    } catch (e) {
      console.log('Failed to load avatar:', e);
    }
  };

  const fetchEntries = async () => {
    try {
      // Use local storage instead of backend
      const data = await LocalStorage.getDiaryEntries();
      setEntries(data.slice(0, 5));
      
      // Get daily reflections as well
      const dailyReflectionsData = await LocalStorage.getDailyReflections();
      setDailyReflections(dailyReflectionsData);
      
      // Calculate total reflections (diary entries + daily reflections)
      const totalReflections = data.length + dailyReflectionsData.length;
      
      // Count daily reflections for the "Daglige refleksjoner" card
      const dailyReflectionsCount = dailyReflectionsData.length;
      
      // Calculate streak
      const { currentStreak, longestStreak } = calculateStreak(data);
      
      setJournalStats(prev => ({
        ...prev,
        totalReflections: totalReflections,
        thisWeekReflections: dailyReflectionsCount,
        currentStreak,
        longestStreak,
      }));
    } catch (e) {
      console.log('Failed to fetch entries:', e);
    }
  };
  
  const calculateStreak = (entries: LocalStorage.LocalDiaryEntry[]): { currentStreak: number; longestStreak: number } => {
    if (entries.length === 0) return { currentStreak: 0, longestStreak: 0 };
    
    // Sort entries by date (newest first)
    const sortedEntries = [...entries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    // Get unique days with entries
    const uniqueDays = new Set<string>();
    sortedEntries.forEach(entry => {
      const date = new Date(entry.createdAt).toDateString();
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
      // Fetch goals from local storage
      const goals = await LocalStorage.getGoals();
      setJournalStats(prev => ({
        ...prev,
        totalGoals: goals.length,
        completedGoals: goals.filter((g) => g.completed).length,
      }));

      // Fetch life entries from local storage
      const lifeEntries = await LocalStorage.getLifeEvents();
      setJournalStats(prev => ({
        ...prev,
        totalLifeEntries: lifeEntries.length,
      }));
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
    <View style={styles.container}>
      {currentBackground ? (
        <ImageBackground 
          source={{ uri: currentBackground }} 
          style={styles.backgroundImage}
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.2)', 'rgba(255,255,255,0.6)']}
            locations={[0, 0.6, 1]}
            style={styles.gradientOverlay}
          >
            <SafeAreaView style={styles.safeArea}>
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
        {/* Header with centered greeting and profile in corner */}
        <View style={styles.header}>
          {/* Sound Player Button - Left Side */}
          <AmbientSoundPlayer />
          <View style={styles.headerSpacer} />
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => router.push('/(tabs)/settings')}
          >
            <View style={[styles.profileAvatar, { borderColor: '#A67C52' }]}>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.profileAvatarImage} />
              ) : (
                <Text style={[styles.profileAvatarText, { color: '#A67C52' }]}>
                  {user?.name?.charAt(0).toUpperCase() || '👤'}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </View>
        
        {/* Centered greeting */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>{greeting.main}</Text>
        </View>

        {/* Main Action Card - "Hvordan har du det i dag?" */}
        <TouchableOpacity
          style={styles.mainCard}
          onPress={() => router.push('/(tabs)/session')}
          activeOpacity={0.9}
        >
          <View style={styles.mainCardContent}>
            <View style={styles.mainCardIcon}>
              <Ionicons name="leaf" size={28} color={colors.accent.primary} />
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

        {/* Dagens oppmuntring - title with daily quote below */}
        <View style={styles.encouragementCard}>
          <Text style={styles.encouragementTitle}>{t('dailyEncouragement') || 'Dagens oppmuntring'}</Text>
          <Text style={styles.encouragementQuote}>{dailyQuote}</Text>
        </View>

        {/* Din reise starter her */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeIconRow}>
            <Text style={styles.welcomeEmoji}>🌱</Text>
            <Text style={styles.welcomeEmoji}>✨</Text>
            <Text style={styles.welcomeEmoji}>💚</Text>
          </View>
          <Text style={styles.welcomeTitle}>{t('welcomeMessage') || 'Din reise starter her'}</Text>
          <Text style={styles.welcomeSubtext}>
            {t('welcomeSubtext') || 'Husk at hver dag er en ny mulighet til å ta vare på deg selv. Du gjør en fantastisk jobb ved å reflektere over dine tanker og følelser.'}
          </Text>
        </View>

        {/* Daglige refleksjoner - clickable card */}
        <TouchableOpacity 
          style={styles.dailyReflectionsCard}
          onPress={() => router.push('/reflections')}
          activeOpacity={0.8}
        >
          <View style={[styles.statIconContainer, { backgroundColor: '#F0E6FE' }]}>
            <Ionicons name="journal-outline" size={24} color="#9B7EBD" />
          </View>
          <View style={styles.dailyReflectionsText}>
            <Text style={styles.dailyReflectionsTitle}>{t('homeDailyReflections') || 'Daily reflections'}</Text>
            <Text style={styles.dailyReflectionsCount}>{journalStats.thisWeekReflections} {t('reflections') || 'reflections'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
        </TouchableOpacity>

        {/* Journal Summary */}
        <View style={styles.journalSummary}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('journalSummary')}</Text>
          </View>
          <View style={styles.journalGrid}>
            <TouchableOpacity 
              style={styles.journalItem}
              onPress={async () => {
                await AsyncStorage.setItem('diary_direct_to_entries', 'true');
                router.push('/(tabs)/diary');
              }}
            >
              <View style={[styles.journalItemIcon, { backgroundColor: '#E3F0E8' }]}>
                <Ionicons name="journal" size={20} color={colors.accent.primary} />
              </View>
              <Text style={styles.journalItemNumber}>{journalStats.totalReflections}</Text>
              <Text style={styles.journalItemLabel}>{t('diaryEntries') || 'Dagbokinnlegg'}</Text>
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
              onPress={() => router.push('/chat')}
            >
              <View style={[styles.journalItemIcon, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="chatbubble-ellipses" size={20} color="#4A7C59" />
              </View>
              <Text style={styles.journalItemLabel}>{t('reflectionChat') || 'Chat'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: spacing.xl }} />

        {/* Daily Reflections Log */}
        {dailyReflections.length > 0 ? (
          <View style={styles.reflectionsLogSection}>
            <Text style={styles.reflectionsLogTitle}>
              {t('recentReflections') || 'Siste refleksjoner'}
            </Text>
            {dailyReflections.slice(0, 5).map((reflection, index) => {
              const date = new Date(reflection.date);
              const formattedDate = date.toLocaleDateString(language === 'no' ? 'nb-NO' : 'en-US', {
                weekday: 'short',
                day: 'numeric',
                month: 'short'
              });
              const feelings = reflection.feelings?.slice(0, 3).map((f: string) => t(f) || f).join(', ') || '';
              
              return (
                <TouchableOpacity 
                  key={reflection.id || index}
                  style={styles.reflectionLogItem}
                  onPress={() => router.push('/reflections')}
                >
                  <View style={styles.reflectionLogMood}>
                    <Text style={styles.reflectionLogMoodText}>
                      {reflection.moodRating <= 3 ? '😔' : 
                       reflection.moodRating <= 5 ? '😐' : 
                       reflection.moodRating <= 7 ? '🙂' : '😊'}
                    </Text>
                    <Text style={styles.reflectionLogMoodNumber}>{reflection.moodRating}/10</Text>
                  </View>
                  <View style={styles.reflectionLogContent}>
                    <Text style={styles.reflectionLogDate}>{formattedDate}</Text>
                    {feelings && (
                      <Text style={styles.reflectionLogFeelings} numberOfLines={1}>
                        {feelings}
                      </Text>
                    )}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
                </TouchableOpacity>
              );
            })}
            {dailyReflections.length > 5 && (
              <TouchableOpacity 
                style={styles.seeAllButton}
                onPress={() => router.push('/reflections')}
              >
                <Text style={styles.seeAllButtonText}>
                  {t('seeAll') || 'Se alle'} ({dailyReflections.length})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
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
        </LinearGradient>
      </ImageBackground>
      ) : (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.primary }]}>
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
            {/* Same content without background */}
          </ScrollView>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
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
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  headerSpacer: {
    flex: 1,
  },
  greetingContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: {
    fontSize: 46,
    fontFamily: 'AmaticSC_700Bold',
    color: '#8B5A2B',
    textAlign: 'center',
    letterSpacing: 2,
    textShadowColor: '#8B5A2B',
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 1,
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
  statArrow: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  // Daglige refleksjoner card
  dailyReflectionsCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.sm,
  },
  dailyReflectionsText: {
    flex: 1,
    marginLeft: spacing.md,
  },
  dailyReflectionsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  dailyReflectionsCount: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  // Dagens oppmuntring - title with quote
  encouragementCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  encouragementTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  encouragementQuote: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
    textAlign: 'center',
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
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  welcomeSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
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
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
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
  reflectionsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(155, 126, 189, 0.3)',
  },
  reflectionsIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: 'rgba(155, 126, 189, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  reflectionsText: {
    flex: 1,
  },
  reflectionsTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: 2,
  },
  reflectionsSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  // Daily Reflections Log styles
  reflectionsLogSection: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  reflectionsLogTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  reflectionLogItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  reflectionLogMood: {
    alignItems: 'center',
    marginRight: spacing.md,
    width: 50,
  },
  reflectionLogMoodText: {
    fontSize: 24,
  },
  reflectionLogMoodNumber: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  reflectionLogContent: {
    flex: 1,
  },
  reflectionLogDate: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium as any,
    color: colors.text.primary,
  },
  reflectionLogFeelings: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  seeAllButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  seeAllButtonText: {
    fontSize: typography.sizes.sm,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium as any,
  },
});
