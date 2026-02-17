import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ImageBackground,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Background options - same as home screen
const SEASONAL_BACKGROUNDS: Record<string, string> = {
  summer: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  spring: 'https://images.unsplash.com/photo-1617836250803-24873f080562?w=800&q=80',
  autumn: 'https://images.pexels.com/photos/34341456/pexels-photo-34341456.jpeg?w=800',
  winter: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  mountains: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
  forest: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
  ocean: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80',
  sunset: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&q=80',
  night: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?w=800&q=80',
  meadow: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80',
  lake: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80',
  clouds: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=800&q=80',
};

// Goal categories matching Life areas with icons and colors
const GOAL_CATEGORIES = [
  { id: 'work', key: 'goalCatWork', icon: 'briefcase-outline', color: '#4A7C59' },
  { id: 'relationships', key: 'goalCatRelationships', icon: 'heart-outline', color: '#E07B67' },
  { id: 'health', key: 'goalCatHealth', icon: 'fitness-outline', color: '#7CB342' },
  { id: 'finances', key: 'goalCatFinances', icon: 'wallet-outline', color: '#D47F4A' },
  { id: 'social', key: 'goalCatSocial', icon: 'people-outline', color: '#9B8AC4' },
  { id: 'hobbies', key: 'goalCatHobbies', icon: 'game-controller-outline', color: '#5E9EB5' },
  { id: 'spirituality', key: 'goalCatSpirituality', icon: 'leaf-outline', color: '#66BB6A' },
  { id: 'personalGrowth', key: 'goalCatPersonalGrowth', icon: 'trending-up-outline', color: '#FF8FAB' },
];

// Suggested goals for each category - uses translation keys
const SUGGESTED_GOALS_KEYS: Record<string, string[]> = {
  work: ['goalSuggestWorkSkill', 'goalSuggestWorkProject', 'goalSuggestWorkBalance', 'goalSuggestWorkFeedback'],
  relationships: ['goalSuggestRelQuality', 'goalSuggestRelFamily', 'goalSuggestRelConflict', 'goalSuggestRelGratitude'],
  health: ['goalSuggestHealthExercise', 'goalSuggestHealthSleep', 'goalSuggestHealthWater', 'goalSuggestHealthSteps'],
  finances: ['goalSuggestFinSave', 'goalSuggestFinBudget', 'goalSuggestFinDebt', 'goalSuggestFinEmergency'],
  social: ['goalSuggestSocFriends', 'goalSuggestSocActivity', 'goalSuggestSocInitiate', 'goalSuggestSocMeet'],
  hobbies: ['goalSuggestHobInstrument', 'goalSuggestHobRead', 'goalSuggestHobCreative', 'goalSuggestHobNew'],
  spirituality: ['goalSuggestSpiMeditate', 'goalSuggestSpiNature', 'goalSuggestSpiGratitude', 'goalSuggestSpiValues'],
  personalGrowth: ['goalSuggestGrowCourse', 'goalSuggestGrowHabit', 'goalSuggestGrowDiscipline', 'goalSuggestGrowBoundaries'],
};

// Quick duration options for goals - uses translation keys
const QUICK_DURATION_OPTIONS = [
  { id: 'week', days: 7, labelKey: 'duration1Week' },
  { id: 'month', days: 30, labelKey: 'duration1Month' },
  { id: 'quarter', days: 90, labelKey: 'duration3Months' },
  { id: 'halfyear', days: 180, labelKey: 'duration6Months' },
];

// Celebratory messages when completing goals
// Celebratory messages when completing goals - uses translation keys
const CELEBRATION_MESSAGES_KEYS = [
  { emoji: '🎉', titleKey: 'celebrationFantastic', messageKey: 'celebrationFantasticMsg' },
  { emoji: '🌟', titleKey: 'celebrationBrilliant', messageKey: 'celebrationBrilliantMsg' },
  { emoji: '🏆', titleKey: 'celebrationWinner', messageKey: 'celebrationWinnerMsg' },
  { emoji: '💪', titleKey: 'celebrationImpressive', messageKey: 'celebrationImpressiveMsg' },
  { emoji: '🚀', titleKey: 'celebrationTakingOff', messageKey: 'celebrationTakingOffMsg' },
  { emoji: '✨', titleKey: 'celebrationMagical', messageKey: 'celebrationMagicalMsg' },
  { emoji: '🎯', titleKey: 'celebrationBullseye', messageKey: 'celebrationBullseyeMsg' },
  { emoji: '🌈', titleKey: 'celebrationBeautiful', messageKey: 'celebrationBeautifulMsg' },
];

// Category-specific celebration messages - uses translation keys
const CATEGORY_CELEBRATIONS_KEYS: Record<string, string[]> = {
  work: ['celebrationWorkMsg1', 'celebrationWorkMsg2'],
  relationships: ['celebrationRelMsg1', 'celebrationRelMsg2'],
  health: ['celebrationHealthMsg1', 'celebrationHealthMsg2'],
  finances: ['celebrationFinMsg1', 'celebrationFinMsg2'],
  social: ['celebrationSocialMsg1', 'celebrationSocialMsg2'],
  hobbies: ['celebrationHobbiesMsg1', 'celebrationHobbiesMsg2'],
  spirituality: ['celebrationSpiritMsg1', 'celebrationSpiritMsg2'],
  personalGrowth: ['celebrationGrowthMsg1', 'celebrationGrowthMsg2'],
};

interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  completed: boolean;
  createdAt: string;
  durationDays?: number;
  targetDate?: string;
  completedAt?: string;
}

export default function GoalsScreen() {
  const { t } = useTranslation();
  const { user } = useLocalAuth();
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<string>('summer');
  const [showCompletedView, setShowCompletedView] = useState(false);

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
  const currentBackground = SEASONAL_BACKGROUNDS[selectedSeason] || SEASONAL_BACKGROUNDS.summer;

  // Helper function to get random celebration with translations
  const getRandomCelebration = (category?: string): { emoji: string; title: string; message: string; categoryMessage?: string } => {
    const randomIndex = Math.floor(Math.random() * CELEBRATION_MESSAGES_KEYS.length);
    const celebrationKeys = CELEBRATION_MESSAGES_KEYS[randomIndex];
    
    const celebration = {
      emoji: celebrationKeys.emoji,
      title: t(celebrationKeys.titleKey),
      message: t(celebrationKeys.messageKey),
    };
    
    let categoryMessage: string | undefined;
    if (category && CATEGORY_CELEBRATIONS_KEYS[category]) {
      const categoryMessageKeys = CATEGORY_CELEBRATIONS_KEYS[category];
      const randomCatKey = categoryMessageKeys[Math.floor(Math.random() * categoryMessageKeys.length)];
      categoryMessage = t(randomCatKey);
    }
    
    return { ...celebration, categoryMessage };
  };
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDescription, setNewGoalDescription] = useState('');
  const [newGoalDuration, setNewGoalDuration] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchGoals();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchGoals();
  };

  const fetchGoals = async () => {
    setIsLoading(true);
    try {
      const localGoals = await LocalStorage.getGoals();
      setGoals(localGoals.map(g => ({
        id: g.id,
        title: g.title,
        description: g.description,
        category: g.category || 'personalGrowth',
        completed: g.completed,
        createdAt: g.createdAt,
        durationDays: g.targetDays,
        targetDate: g.targetDate,
        completedAt: g.completedAt,
      })));
    } catch (e) {
      console.log('Failed to fetch goals:', e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const createGoal = async () => {
    if (!newGoalTitle.trim() || !selectedCategory) return;
    
    // Dismiss keyboard first
    Keyboard.dismiss();
    
    try {
      const durationDays = newGoalDuration 
        ? QUICK_DURATION_OPTIONS.find(d => d.id === newGoalDuration)?.days 
        : undefined;
      
      const targetDate = durationDays 
        ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString()
        : undefined;
      
      const newGoal: LocalStorage.LocalGoal = {
        id: LocalStorage.generateId(),
        title: newGoalTitle.trim(),
        description: newGoalDescription.trim() || undefined,
        category: selectedCategory,
        completed: false,
        targetDays: durationDays,
        targetDate: targetDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await LocalStorage.saveGoal(newGoal);
      
      // Close modal immediately
      setShowAddModal(false);
      
      // Reset form
      resetForm();
      
      // Fetch updated goals
      fetchGoals();
      
    } catch (e) {
      console.log('Failed to create goal:', e);
      Alert.alert('Feil', 'Kunne ikke opprette mål');
    }
  };

  const toggleGoal = async (goalId: string) => {
    try {
      const goal = goals.find(g => g.id === goalId);
      if (!goal) return;
      
      const isCompleting = !goal.completed;
      
      const updatedGoal: LocalStorage.LocalGoal = {
        id: goal.id,
        title: goal.title,
        description: goal.description,
        category: goal.category,
        completed: isCompleting,
        targetDays: goal.durationDays,
        targetDate: goal.targetDate,
        completedAt: isCompleting ? new Date().toISOString() : undefined,
        createdAt: goal.createdAt,
        updatedAt: new Date().toISOString(),
        progress: isCompleting ? 100 : 0,
        milestones: [],
      };
      
      await LocalStorage.saveGoal(updatedGoal);
      
      // If uncompleting a goal from completed view, go back to main view
      if (!isCompleting && showCompletedView) {
        setShowCompletedView(false);
      }
      
      fetchGoals();
      
      if (isCompleting) {
        // Get personalized celebration
        const celebration = getRandomCelebration(goal.category);
        const cat = getCategoryInfo(goal.category);
        
        const fullMessage = celebration.categoryMessage 
          ? `${celebration.message}\n\n${celebration.categoryMessage}`
          : celebration.message;
        
        // Check and award trophies for goals
        await checkAndAwardGoalTrophies();
        
        if (Platform.OS === 'web') {
          window.alert(`${celebration.emoji} ${celebration.title}\n\n${fullMessage}`);
        } else {
          Alert.alert(
            `${celebration.emoji} ${celebration.title}`,
            fullMessage,
            [
              { 
                text: t('thanks') || 'Takk! 🙏', 
                style: 'default',
              }
            ]
          );
        }
      }
    } catch (e) {
      console.log('Failed to toggle goal:', e);
    }
  };

  // Check and award goal-related trophies
  const checkAndAwardGoalTrophies = async () => {
    try {
      const allGoals = await LocalStorage.getGoals();
      const completedGoals = allGoals.filter(g => g.completed);
      const completedCount = completedGoals.length;
      
      // Trophy IDs for goal milestones
      const trophyMilestones = [
        { count: 1, id: 'first_goal', title: '🏆 Første steg!', message: 'Du fullførte ditt første mål!' },
        { count: 5, id: 'five_goals', title: '🌟 Målbevisst!', message: 'Du har fullført 5 mål!' },
        { count: 10, id: 'ten_goals', title: '💪 Tidobbelt!', message: 'Du har fullført 10 mål!' },
        { count: 20, id: 'twenty_goals', title: '🏅 Mester!', message: 'Du har fullført 20 mål!' },
      ];
      
      for (const milestone of trophyMilestones) {
        if (completedCount >= milestone.count) {
          const existingTrophies = await LocalStorage.getTrophies();
          const alreadyHas = existingTrophies.some(t => t.id === milestone.id);
          
          if (!alreadyHas) {
            // Award the trophy
            await LocalStorage.saveTrophy({
              id: milestone.id,
              earnedAt: new Date().toISOString(),
            });
            
            // Show trophy notification
            setTimeout(() => {
              const checkTrophyMsg = t('checkYourTrophyCollection') || 'Sjekk trofé-samlingen din!';
              if (Platform.OS === 'web') {
                window.alert(`${milestone.title}\n\n${milestone.message}\n\n${checkTrophyMsg}`);
              } else {
                Alert.alert(milestone.title, `${milestone.message}\n\n${checkTrophyMsg} 🏆`);
              }
            }, 1500);
            
            break; // Only show one trophy at a time
          }
        }
      }
    } catch (e) {
      console.error('Failed to check trophies:', e);
    }
  };

  const deleteGoal = async (goalId: string) => {
    const confirmMsg = t('confirmDeleteGoal') || 'Er du sikker på at du vil slette dette målet?';
    if (Platform.OS === 'web') {
      if (window.confirm(confirmMsg)) {
        await LocalStorage.deleteGoal(goalId);
        fetchGoals();
      }
    } else {
      Alert.alert(
        t('deleteGoal') || 'Slett mål',
        confirmMsg,
        [
          { text: t('cancel') || 'Avbryt', style: 'cancel' },
          { 
            text: t('delete') || 'Slett', 
            style: 'destructive',
            onPress: async () => {
              await LocalStorage.deleteGoal(goalId);
              fetchGoals();
            }
          },
        ]
      );
    }
  };

  const resetForm = () => {
    setNewGoalTitle('');
    setNewGoalDescription('');
    setSelectedCategory(null);
    setNewGoalDuration(null);
    setShowSuggestions(false);
  };

  const getCategoryInfo = (categoryId: string) => {
    return GOAL_CATEGORIES.find(c => c.id === categoryId) || GOAL_CATEGORIES[7];
  };

  const filteredGoals = filter 
    ? goals.filter(g => g.category === filter)
    : goals;

  const activeGoals = filteredGoals.filter(g => !g.completed);
  const completedGoals = filteredGoals.filter(g => g.completed);

  const getDaysRemaining = (targetDate?: string) => {
    if (!targetDate) return null;
    const target = new Date(targetDate);
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (isLoading && goals.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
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
        <SafeAreaView style={styles.container} edges={['top']}>
          {/* COMPLETED GOALS VIEW */}
          {showCompletedView ? (
            <ScrollView 
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Completed View Header */}
              <View style={styles.header}>
                <View style={styles.headerTop}>
                  <TouchableOpacity 
                    style={styles.backButtonHeader}
                    onPress={() => setShowCompletedView(false)}
                  >
                    <Ionicons name="arrow-back" size={24} color={colors.accent.primary} />
                    <Text style={styles.backButtonHeaderText}>{t('back') || 'Tilbake'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.trophyButton}
                    onPress={() => router.push('/games/trophies')}
                  >
                    <Ionicons name="trophy" size={24} color="#F5B041" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.title}>{t('completedGoals') || 'Fullførte mål'}</Text>
                <Text style={styles.subtitle}>{completedGoals.length} {t('goalsCompleted') || 'mål fullført'}</Text>
              </View>

              {/* Completed Goals List */}
              {completedGoals.length > 0 ? (
                <View style={styles.section}>
                  {completedGoals.map((goal) => {
                    const cat = getCategoryInfo(goal.category);
                    return (
                      <View key={goal.id} style={[styles.goalCard, styles.goalCardCompleted]}>
                        <TouchableOpacity 
                          style={styles.goalCheckbox}
                          onPress={() => toggleGoal(goal.id)}
                        >
                          <View style={[styles.checkbox, styles.checkboxCompleted, { borderColor: cat.color, backgroundColor: cat.color }]}>
                            <Ionicons name="checkmark" size={18} color="#FFF" />
                          </View>
                        </TouchableOpacity>
                        <View style={styles.goalContent}>
                          <View style={[styles.categoryBadge, { backgroundColor: `${cat.color}20` }]}>
                            <Ionicons name={cat.icon as any} size={14} color={cat.color} />
                            <Text style={[styles.categoryBadgeText, { color: cat.color }]}>{t(cat.key)}</Text>
                          </View>
                          <Text style={[styles.goalTitle, styles.goalTitleCompleted]}>{goal.title}</Text>
                          {goal.completedAt && (
                            <Text style={styles.completedDate}>
                              {t('completedOn') || 'Fullført'} {new Date(goal.completedAt).toLocaleDateString('nb-NO')}
                            </Text>
                          )}
                        </View>
                        <TouchableOpacity 
                          style={styles.deleteButton}
                          onPress={() => deleteGoal(goal.id)}
                        >
                          <Ionicons name="trash-outline" size={18} color={colors.text.tertiary} />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons name="checkmark-done-outline" size={64} color={colors.text.tertiary} />
                  <Text style={styles.emptyStateTitle}>{t('noCompletedGoals') || 'Ingen fullførte mål ennå'}</Text>
                  <Text style={styles.emptyStateText}>
                    {t('completeGoalsToSeeHere') || 'Fullfør mål for å se dem her!'}
                  </Text>
                </View>
              )}
            </ScrollView>
          ) : (
            /* ACTIVE GOALS VIEW (Main View) */
            <ScrollView 
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent.primary} />
              }
            >
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.headerTop}>
                  <View>
                    <Text style={styles.title}>{t('myGoals') || 'Mine mål'}</Text>
                    <Text style={styles.subtitle}>{t('setAndTrackGoals') || 'Sett og spor målene dine'}</Text>
                  </View>
                  <TouchableOpacity 
                    style={styles.trophyButton}
                    onPress={() => router.push('/games/trophies')}
                  >
                    <Ionicons name="trophy" size={24} color="#F5B041" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Add New Goal Button - Always visible when goals exist */}
              {goals.length > 0 && (
                <TouchableOpacity 
                  style={styles.addNewGoalCard}
                  onPress={() => setShowAddModal(true)}
                >
                  <View style={styles.addNewGoalContent}>
                    <View style={styles.addNewGoalIcon}>
                      <Ionicons name="add-circle" size={32} color={colors.accent.primary} />
                    </View>
                    <View>
                      <Text style={styles.addNewGoalTitle}>{t('addNewGoal') || 'Legg til nytt mål'}</Text>
                      <Text style={styles.addNewGoalSubtitle}>{t('keepGrowing') || 'Fortsett å vokse!'}</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={colors.text.tertiary} />
                </TouchableOpacity>
              )}

              {/* Active Goals */}
              {activeGoals.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>{t('activeGoals') || 'Aktive mål'} ({activeGoals.length})</Text>
                  {activeGoals.map((goal) => {
                    const cat = getCategoryInfo(goal.category);
                    const daysRemaining = getDaysRemaining(goal.targetDate);
                    return (
                      <View key={goal.id} style={styles.goalCard}>
                        <TouchableOpacity 
                          style={styles.goalCheckbox}
                          onPress={() => toggleGoal(goal.id)}
                        >
                          <View style={[styles.checkbox, { borderColor: cat.color }]}>
                            {goal.completed && (
                              <Ionicons name="checkmark" size={18} color={cat.color} />
                            )}
                          </View>
                        </TouchableOpacity>
                        <View style={styles.goalContent}>
                          <View style={styles.goalHeader}>
                            <View style={[styles.categoryBadge, { backgroundColor: `${cat.color}20` }]}>
                              <Ionicons name={cat.icon as any} size={14} color={cat.color} />
                              <Text style={[styles.categoryBadgeText, { color: cat.color }]}>{t(cat.key)}</Text>
                            </View>
                            {daysRemaining !== null && (
                              <Text style={[
                                styles.daysRemaining,
                                daysRemaining < 0 && styles.overdue,
                                daysRemaining <= 7 && daysRemaining >= 0 && styles.soonDue
                              ]}>
                                {daysRemaining < 0 
                                  ? `${Math.abs(daysRemaining)} ${t('daysOver') || 'dager over'}`
                                  : daysRemaining === 0 
                                    ? t('today') || 'I dag!'
                                    : `${daysRemaining} ${t('daysLeft') || 'dager igjen'}`}
                              </Text>
                            )}
                          </View>
                          <Text style={styles.goalTitle}>{goal.title}</Text>
                          {goal.description && (
                            <Text style={styles.goalDescription}>{goal.description}</Text>
                          )}
                        </View>
                        <TouchableOpacity 
                          style={styles.deleteButton}
                          onPress={() => deleteGoal(goal.id)}
                        >
                          <Ionicons name="trash-outline" size={18} color={colors.status.error} />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* View Completed Goals Button */}
              {completedGoals.length > 0 && (
                <TouchableOpacity 
                  style={styles.viewCompletedButton}
                  onPress={() => setShowCompletedView(true)}
                >
                  <View style={styles.viewCompletedContent}>
                    <View style={styles.viewCompletedIcon}>
                      <Ionicons name="checkmark-done" size={24} color="#4CAF50" />
                    </View>
                    <View>
                      <Text style={styles.viewCompletedTitle}>{t('completedGoals') || 'Fullførte mål'}</Text>
                      <Text style={styles.viewCompletedSubtitle}>{completedGoals.length} {t('goalsCompleted') || 'mål fullført'}</Text>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={24} color={colors.text.tertiary} />
                </TouchableOpacity>
              )}

              {/* Empty State */}
              {goals.length === 0 && (
                <View style={styles.emptyState}>
                  <Ionicons name="flag-outline" size={64} color={colors.text.tertiary} />
                  <Text style={styles.emptyStateTitle}>{t('noGoalsYet') || 'Ingen mål ennå'}</Text>
                  <Text style={styles.emptyStateText}>
                    {t('startAddingGoals') || 'Begynn med å legge til ditt første mål!'}
                  </Text>
                  <TouchableOpacity 
                    style={styles.emptyStateButton}
                    onPress={() => setShowAddModal(true)}
                  >
                    <Text style={styles.emptyStateButtonText}>{t('addGoal') || 'Legg til mål'}</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Empty Active Goals State (but has completed) */}
              {activeGoals.length === 0 && completedGoals.length > 0 && (
                <View style={styles.emptyActiveState}>
                  <Ionicons name="sparkles" size={48} color={colors.accent.primary} />
                  <Text style={styles.emptyActiveTitle}>{t('allGoalsCompleted') || 'Alle mål fullført!'}</Text>
                  <Text style={styles.emptyActiveText}>
                    {t('greatJobAddMore') || 'Fantastisk! Legg til nye mål for å fortsette fremgangen.'}
                  </Text>
                </View>
              )}
            </ScrollView>
          )}

      {/* Add Goal Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => {
          resetForm();
          setShowAddModal(false);
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => {
                  Keyboard.dismiss();
                  resetForm();
                  setShowAddModal(false);
                }}
              >
                <Ionicons name="arrow-back" size={20} color={colors.accent.primary} />
                <Text style={styles.backButtonText}>Tilbake</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('newGoal') || 'Nytt mål'}</Text>
              <TouchableOpacity 
                onPress={createGoal}
                disabled={!newGoalTitle.trim() || !selectedCategory}
              >
                <Text style={[
                  styles.saveText,
                  (!newGoalTitle.trim() || !selectedCategory) && styles.saveTextDisabled
                ]}>
                  Lagre
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Category Selection */}
              <Text style={styles.inputLabel}>{t('selectCategory') || 'Velg kategori'}</Text>
              <View style={styles.categoryGrid}>
                {GOAL_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryOption,
                      selectedCategory === cat.id && { 
                        borderColor: cat.color,
                        backgroundColor: `${cat.color}15`
                      }
                    ]}
                    onPress={() => {
                      setSelectedCategory(cat.id);
                      setShowSuggestions(true);
                    }}
                  >
                    <View style={[styles.categoryIconCircle, { backgroundColor: `${cat.color}20` }]}>
                      <Ionicons name={cat.icon as any} size={24} color={cat.color} />
                    </View>
                    <Text style={[
                      styles.categoryOptionText,
                      selectedCategory === cat.id && { color: cat.color, fontWeight: '600' }
                    ]}>
                      {t(cat.key)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Suggestions */}
              {showSuggestions && selectedCategory && (
                <View style={styles.suggestionsSection}>
                  <Text style={styles.inputLabel}>{t('suggestions') || 'Forslag'}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {SUGGESTED_GOALS_KEYS[selectedCategory]?.map((suggestionKey, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={styles.suggestionChip}
                        onPress={() => setNewGoalTitle(t(suggestionKey))}
                      >
                        <Text style={styles.suggestionText}>{t(suggestionKey)}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Goal Title */}
              <Text style={styles.inputLabel}>{t('whatIsYourGoal') || 'Hva er målet ditt?'}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('goalPlaceholder') || 'F.eks. Trene 3 ganger i uken'}
                placeholderTextColor={colors.text.tertiary}
                value={newGoalTitle}
                onChangeText={setNewGoalTitle}
              />

              {/* Goal Description */}
              <Text style={styles.inputLabel}>{t('descriptionOptional') || 'Beskrivelse (valgfritt)'}</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder={t('whyIsThisImportant') || 'Hvorfor er dette viktig for deg?'}
                placeholderTextColor={colors.text.tertiary}
                value={newGoalDescription}
                onChangeText={setNewGoalDescription}
                multiline
                numberOfLines={3}
              />

              {/* Duration */}
              <Text style={styles.inputLabel}>Tidsfrist</Text>
              <View style={styles.durationOptions}>
                {QUICK_DURATION_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.durationChip,
                      newGoalDuration === opt.id && styles.durationChipActive
                    ]}
                    onPress={() => setNewGoalDuration(newGoalDuration === opt.id ? null : opt.id)}
                  >
                    <Text style={[
                      styles.durationChipText,
                      newGoalDuration === opt.id && styles.durationChipTextActive
                    ]}>
                      {t(opt.labelKey)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    flex: 1,
  },
  container: {
    flex: 1,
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
    paddingBottom: 100,
  },
  header: {
    padding: spacing.lg,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  trophyButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(245, 176, 65, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  filterScroll: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.sm,
    gap: spacing.xs,
  },
  filterChipActive: {
    backgroundColor: colors.accent.primary,
  },
  filterChipText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: '#FFF',
    fontWeight: '600' as any,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    fontSize: typography.sizes.lg,
    color: colors.accent.primary,
    fontWeight: '600' as any,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  goalCardCompleted: {
    opacity: 0.7,
  },
  goalCheckbox: {
    marginRight: spacing.md,
    paddingTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    borderWidth: 0,
  },
  goalContent: {
    flex: 1,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    gap: 4,
  },
  categoryBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: '500' as any,
  },
  daysRemaining: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  overdue: {
    color: colors.status.error,
  },
  soonDue: {
    color: colors.accent.warm,
  },
  goalTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium as any,
    color: colors.text.primary,
  },
  goalTitleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.text.secondary,
  },
  goalDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  completedDate: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  deleteButton: {
    padding: spacing.sm,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
    paddingTop: spacing['2xl'],
    marginHorizontal: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyStateTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginTop: spacing.md,
  },
  emptyStateText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  emptyStateButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
  },
  emptyStateButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.md,
    gap: 4,
  },
  backButtonText: {
    fontSize: typography.sizes.sm,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium as any,
  },
  addGoalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    backgroundColor: '#FFFFFF',
    borderRadius: borderRadius.xl,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 2,
    borderColor: colors.accent.primary,
  },
  addGoalButtonText: {
    fontSize: typography.sizes.lg,
    color: colors.accent.primary,
    fontWeight: '700' as any,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  saveText: {
    fontSize: typography.sizes.base,
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold as any,
  },
  saveTextDisabled: {
    opacity: 0.5,
  },
  modalScroll: {
    flex: 1,
    padding: spacing.lg,
  },
  inputLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium as any,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryOption: {
    width: '48%',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.ui.border,
    alignItems: 'center',
  },
  categoryIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryOptionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
  },
  suggestionsSection: {
    marginTop: spacing.md,
  },
  suggestionChip: {
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
  },
  suggestionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  inputMultiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  durationOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  durationChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  durationChipActive: {
    backgroundColor: colors.accent.primary,
    borderColor: colors.accent.primary,
  },
  durationChipText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
  },
  durationChipTextActive: {
    color: '#FFF',
    fontWeight: '600' as any,
  },
  floatingAddButton: {
    position: 'absolute',
    bottom: 100,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 999,
  },
  addNewGoalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: colors.accent.primary,
  },
  addNewGoalContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  addNewGoalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${colors.accent.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addNewGoalTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  addNewGoalSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  backButtonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
  },
  backButtonHeaderText: {
    fontSize: typography.sizes.base,
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold as any,
  },
  viewCompletedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
  },
  viewCompletedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  viewCompletedIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewCompletedTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: '#388E3C',
  },
  viewCompletedSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  emptyActiveState: {
    alignItems: 'center',
    padding: spacing.xl,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyActiveTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginTop: spacing.md,
  },
  emptyActiveText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
