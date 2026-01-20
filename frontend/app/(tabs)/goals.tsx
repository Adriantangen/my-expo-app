import React, { useState, useEffect, useCallback } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';
import { TROPHIES, TROPHY_CATEGORIES, RARITY_COLORS, Trophy } from '../../src/data/trophies';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

// Goal categories matching Life areas with icons and colors
const GOAL_CATEGORIES = [
  { id: 'work', key: 'work', icon: 'briefcase-outline', color: '#4A7C59' },
  { id: 'relationships', key: 'relationships', icon: 'heart-outline', color: '#E07B67' },
  { id: 'health', key: 'health', icon: 'fitness-outline', color: '#7CB342' },
  { id: 'finances', key: 'finances', icon: 'wallet-outline', color: '#D47F4A' },
  { id: 'social', key: 'social', icon: 'people-outline', color: '#9B8AC4' },
  { id: 'hobbies', key: 'hobbies', icon: 'game-controller-outline', color: '#5E9EB5' },
  { id: 'spirituality', key: 'spirituality', icon: 'leaf-outline', color: '#66BB6A' },
  { id: 'personalGrowth', key: 'personalGrowth', icon: 'trending-up-outline', color: '#FF8FAB' },
];

// Suggested goals for each category - these will be translated
const SUGGESTED_GOALS: Record<string, string[]> = {
  work: ['workGoal1', 'workGoal2', 'workGoal3', 'workGoal4'],
  relationships: ['relationshipsGoal1', 'relationshipsGoal2', 'relationshipsGoal3', 'relationshipsGoal4'],
  health: ['healthGoal1', 'healthGoal2', 'healthGoal3', 'healthGoal4'],
  finances: ['financesGoal1', 'financesGoal2', 'financesGoal3', 'financesGoal4'],
  social: ['socialGoal1', 'socialGoal2', 'socialGoal3', 'socialGoal4'],
  hobbies: ['hobbiesGoal1', 'hobbiesGoal2', 'hobbiesGoal3', 'hobbiesGoal4'],
  spirituality: ['spiritualityGoal1', 'spiritualityGoal2', 'spiritualityGoal3', 'spiritualityGoal4'],
  personalGrowth: ['personalGrowthGoal1', 'personalGrowthGoal2', 'personalGrowthGoal3', 'personalGrowthGoal4'],
};

// Quick duration options for goals
const QUICK_DURATION_OPTIONS = [
  { id: 'week', days: 7, label: '1 uke' },
  { id: 'month', days: 30, label: '1 måned' },
  { id: 'quarter', days: 90, label: '3 måneder' },
  { id: 'halfyear', days: 180, label: '6 måneder' },
];

interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  completed: boolean;
  created_at: string;
  duration_days?: number;
  target_date?: string;
  progress_logs?: string[];
  frequency?: string;
  frequency_target?: number;
  completed_at?: string;
  reminder_sent_3_months?: boolean;
}

interface GoalReminder {
  id: string;
  title: string;
  category: string;
  completed_at: string;
}

interface Badge {
  id: string;
  earned_at: string;
}

export default function GoalsScreen() {
  const { t } = useTranslation();
  const { user } = useLocalAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBadgesModal, setShowBadgesModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [goalReminders, setGoalReminders] = useState<GoalReminder[]>([]);
  const [currentReminder, setCurrentReminder] = useState<GoalReminder | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDescription, setNewGoalDescription] = useState('');
  const [newGoalDuration, setNewGoalDuration] = useState<string | null>(null);
  const [customDuration, setCustomDuration] = useState('');
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [newGoalFrequency, setNewGoalFrequency] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationBadge, setCelebrationBadge] = useState<Trophy | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [trophyFilter, setTrophyFilter] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Use useFocusEffect to refetch when screen gains focus or token changes
  useFocusEffect(
    useCallback(() => {
      if (token) {
        fetchGoals();
        fetchBadges();
        fetchGoalReminders();
      }
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchGoals();
    fetchBadges();
    fetchGoalReminders();
  };

  const fetchBadges = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/badges`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setEarnedBadges(data.badges?.map((b: any) => ({
          id: b.badge_type,
          earned_at: b.earned_at,
        })) || []);
      }
    } catch (e) {
      console.log('Failed to fetch badges:', e);
    }
  };

  const fetchGoals = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/goals`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setGoals(data);
      }
    } catch (e) {
      console.log('Failed to fetch goals:', e);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const fetchGoalReminders = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/goals/reminders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setGoalReminders(data);
        // Show first reminder if any
        if (data.length > 0) {
          setCurrentReminder(data[0]);
          setShowReminderModal(true);
        }
      }
    } catch (e) {
      console.log('Failed to fetch goal reminders:', e);
    }
  };

  const dismissReminder = async (goalId: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/goals/${goalId}/dismiss-reminder`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      // Remove from list and show next if any
      const remaining = goalReminders.filter(r => r.id !== goalId);
      setGoalReminders(remaining);
      
      if (remaining.length > 0) {
        setCurrentReminder(remaining[0]);
      } else {
        setShowReminderModal(false);
        setCurrentReminder(null);
      }
    } catch (e) {
      console.log('Failed to dismiss reminder:', e);
    }
  };

  const checkAndAwardBadges = async (updatedGoals: Goal[]) => {
    try {
      // Call backend to check and award badges
      const response = await fetch(`${BACKEND_URL}/api/badges/check-and-award`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Show celebration for newly awarded badges
        if (data.awarded_badges && data.awarded_badges.length > 0) {
          const newBadge = data.awarded_badges[0];
          const badge = BADGES.find(b => b.id === newBadge.badge_type);
          if (badge) {
            setCelebrationBadge(badge);
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
          }
        }
        
        // Refresh badges list
        fetchBadges();
      }
    } catch (e) {
      console.log('Failed to check badges:', e);
    }
  };

  const addGoal = async () => {
    if (!newGoalTitle.trim()) return;

    // Calculate duration days - either from quick option or custom input
    let durationDays: number | undefined;
    
    if (useCustomDuration && customDuration.trim()) {
      // Parse custom duration - user enters text like "2 uker", "45 dager", etc.
      durationDays = parseInt(customDuration.trim(), 10);
      if (isNaN(durationDays) || durationDays <= 0) {
        durationDays = undefined;
      }
    } else if (newGoalDuration) {
      durationDays = QUICK_DURATION_OPTIONS.find(d => d.id === newGoalDuration)?.days;
    }
    
    const targetDate = durationDays 
      ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString()
      : undefined;

    try {
      const response = await fetch(`${BACKEND_URL}/api/goals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newGoalTitle.trim(),
          description: newGoalDescription.trim() || null,
          category: selectedCategory || 'personal',
          duration_days: durationDays,
          target_date: targetDate,
          frequency: newGoalFrequency,
        }),
      });

      if (response.ok) {
        const newGoal = await response.json();
        const updatedGoals = [newGoal, ...goals];
        setGoals(updatedGoals);
        
        // Check for first goal trophy
        if (goals.length === 0 && !earnedBadges.find(b => b.id === 'first_goal')) {
          const trophy = TROPHIES.find(t => t.id === 'first_goal');
          if (trophy) {
            setEarnedBadges([...earnedBadges, { id: 'first_goal', earned_at: new Date().toISOString() }]);
            setCelebrationBadge(trophy);
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 3000);
          }
        }
        
        resetModalState();
      }
    } catch (e) {
      console.log('Failed to add goal:', e);
      // Add locally as fallback
      const localGoal: Goal = {
        id: Date.now().toString(),
        title: newGoalTitle.trim(),
        description: newGoalDescription.trim() || undefined,
        category: selectedCategory || 'personal',
        completed: false,
        created_at: new Date().toISOString(),
        duration_days: durationDays,
        target_date: targetDate,
      };
      setGoals([localGoal, ...goals]);
      resetModalState();
    }
  };

  const resetModalState = () => {
    setShowAddModal(false);
    setNewGoalTitle('');
    setNewGoalDescription('');
    setSelectedCategory('personal');
    setNewGoalDuration(null);
    setCustomDuration('');
    setUseCustomDuration(false);
    setNewGoalFrequency(null);
  };

  const toggleGoalComplete = async (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const updatedGoals = goals.map(g =>
      g.id === goalId ? { ...g, completed: !g.completed } : g
    );
    setGoals(updatedGoals);
    
    // Check for new badges when completing a goal
    if (!goal.completed) {
      checkAndAwardBadges(updatedGoals);
    }

    try {
      await fetch(`${BACKEND_URL}/api/goals/${goalId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: !goal.completed }),
      });
    } catch (e) {
      console.log('Failed to update goal:', e);
    }
  };

  const deleteGoal = (goalId: string) => {
    Alert.alert(
      t('deleteGoal'),
      t('confirmDelete'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            setGoals(goals.filter(g => g.id !== goalId));
            try {
              await fetch(`${BACKEND_URL}/api/goals/${goalId}`, {
                method: 'DELETE',
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });
            } catch (e) {
              console.log('Failed to delete goal:', e);
            }
          },
        },
      ]
    );
  };

  const getDaysRemaining = (targetDate?: string) => {
    if (!targetDate) return null;
    const target = new Date(targetDate);
    const now = new Date();
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const filteredGoals = filter
    ? goals.filter(g => g.category === filter)
    : goals;

  const completedCount = goals.filter(g => g.completed).length;
  const progress = goals.length > 0 ? (completedCount / goals.length) * 100 : 0;

  const getCategoryInfo = (categoryId: string) => {
    return GOAL_CATEGORIES.find(c => c.id === categoryId) || GOAL_CATEGORIES[1];
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Celebration Overlay */}
      {showCelebration && celebrationBadge && (
        <View style={styles.celebrationOverlay}>
          <View style={styles.celebrationCard}>
            <Text style={styles.celebrationEmoji}>🎉</Text>
            <View style={[styles.celebrationBadge, { backgroundColor: celebrationBadge.color }]}>
              <Ionicons name={celebrationBadge.icon as any} size={40} color="#FFF" />
            </View>
            <Text style={styles.celebrationTitle}>{t('newBadge') || 'Ny badge!'}</Text>
            <Text style={styles.celebrationBadgeName}>{celebrationBadge.title}</Text>
            <Text style={styles.celebrationDescription}>{celebrationBadge.description}</Text>
          </View>
        </View>
      )}

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('goals')}</Text>
          <View style={styles.headerButtons}>
            <TouchableOpacity
              style={styles.badgeButton}
              onPress={() => setShowBadgesModal(true)}
            >
              <Ionicons name="trophy" size={20} color={colors.accent.warm} />
              <Text style={styles.badgeCount}>{earnedBadges.length}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add" size={24} color={colors.text.inverse} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>{t('goalProgress')}</Text>
            <Text style={styles.progressCount}>
              {completedCount}/{goals.length}
            </Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {progress.toFixed(0)}% {t('goalCompleted').toLowerCase()}
          </Text>
        </View>

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
          contentContainerStyle={styles.categoriesContent}
        >
          <TouchableOpacity
            style={[
              styles.categoryChip,
              !filter && styles.categoryChipActive,
            ]}
            onPress={() => setFilter(null)}
          >
            <Text style={[
              styles.categoryChipText,
              !filter && styles.categoryChipTextActive,
            ]}>
              {t('seeAll')}
            </Text>
          </TouchableOpacity>
          {GOAL_CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryChip,
                filter === category.id && { backgroundColor: category.color },
              ]}
              onPress={() => setFilter(filter === category.id ? null : category.id)}
            >
              <Ionicons
                name={category.icon as any}
                size={16}
                color={filter === category.id ? colors.text.inverse : category.color}
              />
              <Text style={[
                styles.categoryChipText,
                filter === category.id && styles.categoryChipTextActive,
              ]}>
                {t(category.key)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Goals List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.accent.primary} />
          </View>
        ) : filteredGoals.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="flag-outline" size={48} color={colors.text.tertiary} />
            </View>
            <Text style={styles.emptyTitle}>{t('noGoalsYet')}</Text>
            <Text style={styles.emptySubtitle}>{t('startSettingGoals')}</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add" size={20} color={colors.text.inverse} />
              <Text style={styles.emptyButtonText}>{t('addGoal')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.goalsList}>
            {filteredGoals.map((goal) => {
              const categoryInfo = getCategoryInfo(goal.category);
              const daysRemaining = getDaysRemaining(goal.target_date);
              return (
                <TouchableOpacity
                  key={goal.id}
                  style={[
                    styles.goalCard,
                    goal.completed && styles.goalCardCompleted,
                  ]}
                  onPress={() => toggleGoalComplete(goal.id)}
                  onLongPress={() => deleteGoal(goal.id)}
                >
                  <View style={styles.goalCheckbox}>
                    <View style={[
                      styles.checkbox,
                      goal.completed && { backgroundColor: categoryInfo.color, borderColor: categoryInfo.color },
                    ]}>
                      {goal.completed && (
                        <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                      )}
                    </View>
                  </View>
                  <View style={styles.goalContent}>
                    <Text style={[
                      styles.goalTitle,
                      goal.completed && styles.goalTitleCompleted,
                    ]}>
                      {goal.title}
                    </Text>
                    {goal.description && (
                      <Text style={styles.goalDescription} numberOfLines={2}>
                        {goal.description}
                      </Text>
                    )}
                    <View style={styles.goalMeta}>
                      <View style={[styles.categoryBadge, { backgroundColor: `${categoryInfo.color}20` }]}>
                        <Ionicons name={categoryInfo.icon as any} size={12} color={categoryInfo.color} />
                        <Text style={[styles.categoryBadgeText, { color: categoryInfo.color }]}>
                          {t(goal.category + 'Goals')}
                        </Text>
                      </View>
                      {daysRemaining !== null && !goal.completed && (
                        <View style={[
                          styles.timeBadge,
                          daysRemaining <= 7 && styles.timeBadgeUrgent,
                        ]}>
                          <Ionicons 
                            name="time-outline" 
                            size={12} 
                            color={daysRemaining <= 7 ? '#E07B67' : colors.text.tertiary} 
                          />
                          <Text style={[
                            styles.timeBadgeText,
                            daysRemaining <= 7 && styles.timeBadgeTextUrgent,
                          ]}>
                            {daysRemaining > 0 ? `${daysRemaining}d` : t('today')}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Trophies Modal */}
      <Modal
        visible={showBadgesModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowBadgesModal(false)}
      >
        <SafeAreaView style={styles.badgesModalContainer}>
          <View style={styles.badgesModalHeader}>
            <TouchableOpacity onPress={() => setShowBadgesModal(false)}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.badgesModalTitle}>{t('yourTrophies')}</Text>
            <View style={{ width: 24 }} />
          </View>
          
          {/* Trophy stats - Redesigned */}
          <View style={styles.trophyStatsCard}>
            <View style={styles.trophyProgressRing}>
              <Text style={styles.trophyProgressPercent}>{Math.round((earnedBadges.length / TROPHIES.length) * 100)}%</Text>
            </View>
            <View style={styles.trophyStatsText}>
              <Text style={styles.trophyStatsTitle}>{earnedBadges.length} av {TROPHIES.length} trofeer</Text>
              <Text style={styles.trophyStatsSubtitle}>Fortsett å jobbe for å låse opp flere!</Text>
            </View>
          </View>

          {/* Category filter - Redesigned */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.trophyCategoryScroll}
            contentContainerStyle={styles.trophyCategoryContent}
          >
            <TouchableOpacity
              style={[
                styles.trophyCategoryChip,
                !trophyFilter && styles.trophyCategoryChipActive,
              ]}
              onPress={() => setTrophyFilter(null)}
            >
              <Text style={[
                styles.trophyCategoryChipText,
                !trophyFilter && styles.trophyCategoryChipTextActive,
              ]}>
                {t('seeAll')}
              </Text>
            </TouchableOpacity>
            {TROPHY_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.trophyCategoryChip,
                  trophyFilter === cat.id && { backgroundColor: cat.color },
                ]}
                onPress={() => setTrophyFilter(trophyFilter === cat.id ? null : cat.id)}
              >
                <Ionicons 
                  name={cat.icon as any} 
                  size={14} 
                  color={trophyFilter === cat.id ? '#FFF' : cat.color} 
                />
                <Text style={[
                  styles.trophyCategoryChipText,
                  trophyFilter === cat.id && styles.trophyCategoryChipTextActive,
                ]}>
                  {t(`trophyCategory_${cat.id}`)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <ScrollView style={styles.badgesGrid} showsVerticalScrollIndicator={false}>
            {/* Earned trophies section */}
            {TROPHIES
              .filter(trophy => !trophyFilter || trophy.category === trophyFilter)
              .filter(trophy => earnedBadges.find(b => b.id === trophy.id)).length > 0 && (
              <>
                <Text style={styles.badgesSectionTitle}>{t('earnedTrophies')}</Text>
                <View style={styles.trophyGrid}>
                  {TROPHIES
                    .filter(trophy => !trophyFilter || trophy.category === trophyFilter)
                    .filter(trophy => earnedBadges.find(b => b.id === trophy.id))
                    .map((trophy) => (
                      <View key={trophy.id} style={styles.trophyCard}>
                        <View style={[styles.trophyIconContainer, { backgroundColor: trophy.color }]}>
                          <Ionicons name={trophy.icon as any} size={32} color="#FFF" />
                        </View>
                        <View style={styles.trophyCardContent}>
                          <View style={styles.trophyCardHeader}>
                            <Text style={styles.trophyCardTitle} numberOfLines={1}>{t(`trophy_${trophy.id}_title`)}</Text>
                            <View style={[styles.rarityDot, { backgroundColor: RARITY_COLORS[trophy.rarity] }]} />
                          </View>
                          <Text style={styles.trophyCardDesc} numberOfLines={2}>{t(`trophy_${trophy.id}_desc`)}</Text>
                        </View>
                      </View>
                    ))
                  }
                </View>
              </>
            )}

            {/* Locked trophies section - visible so users can see what to work towards */}
            {TROPHIES
              .filter(trophy => !trophyFilter || trophy.category === trophyFilter)
              .filter(trophy => !earnedBadges.find(b => b.id === trophy.id)).length > 0 && (
              <>
                <Text style={styles.badgesSectionTitle}>{t('lockedTrophies')}</Text>
                <View style={styles.trophyGrid}>
                  {TROPHIES
                    .filter(trophy => !trophyFilter || trophy.category === trophyFilter)
                    .filter(trophy => !earnedBadges.find(b => b.id === trophy.id))
                    .map((trophy) => (
                      <View key={trophy.id} style={[styles.trophyCard, styles.trophyCardLocked]}>
                        <View style={[styles.trophyIconContainer, styles.trophyIconLocked]}>
                          <Ionicons name={trophy.icon as any} size={32} color={colors.text.tertiary} />
                        </View>
                        <View style={styles.trophyCardContent}>
                          <View style={styles.trophyCardHeader}>
                            <Text style={[styles.trophyCardTitle, styles.trophyCardTitleLocked]} numberOfLines={1}>
                              {t(`trophy_${trophy.id}_title`)}
                            </Text>
                            <View style={[styles.rarityDot, { backgroundColor: RARITY_COLORS[trophy.rarity], opacity: 0.5 }]} />
                          </View>
                          <Text style={styles.trophyCardHowTo} numberOfLines={2}>
                            <Ionicons name="bulb-outline" size={11} color={colors.accent.primary} /> {t(`trophy_${trophy.id}_howTo`)}
                          </Text>
                        </View>
                      </View>
                    ))
                  }
                </View>
              </>
            )}
            <View style={{ height: 40 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Add Goal Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAddModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <SafeAreaView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('createNewGoal')}</Text>
              <TouchableOpacity
                style={[styles.saveButton, !newGoalTitle.trim() && styles.saveButtonDisabled]}
                onPress={addGoal}
                disabled={!newGoalTitle.trim()}
              >
                <Text style={styles.saveButtonText}>{t('save')}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Category Selection */}
              <Text style={styles.inputLabel}>{t('goalCategories')}</Text>
              <View style={styles.categorySelector}>
                {GOAL_CATEGORIES.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categorySelectorItem,
                      selectedCategory === category.id && { borderColor: category.color, backgroundColor: `${category.color}15` },
                    ]}
                    onPress={() => setSelectedCategory(category.id)}
                  >
                    <View style={[styles.categorySelectorIcon, { backgroundColor: category.color }]}>
                      <Ionicons name={category.icon as any} size={20} color={colors.text.inverse} />
                    </View>
                    <Text style={[
                      styles.categorySelectorText,
                      selectedCategory === category.id && { color: category.color, fontWeight: typography.weights.semibold },
                    ]}>
                      {t(category.key)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Suggested Goals - Now shows all categories when none selected */}
              <TouchableOpacity 
                style={styles.suggestionsToggle}
                onPress={() => setShowSuggestions(!showSuggestions)}
              >
                <View style={styles.suggestionsToggleLeft}>
                  <Ionicons name="bulb-outline" size={20} color={colors.accent.primary} />
                  <Text style={styles.suggestionsToggleText}>{t('suggestedGoals')}</Text>
                </View>
                <Ionicons 
                  name={showSuggestions ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color={colors.text.secondary} 
                />
              </TouchableOpacity>
              
              {showSuggestions && (
                <ScrollView style={styles.suggestionsBox} nestedScrollEnabled={true} showsVerticalScrollIndicator={true}>
                  {selectedCategory ? (
                    // Show suggestions for selected category
                    SUGGESTED_GOALS[selectedCategory]?.map((goalKey, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.suggestionItem}
                        onPress={() => {
                          setNewGoalTitle(t(goalKey));
                          setShowSuggestions(false);
                        }}
                      >
                        <Ionicons name="add-circle-outline" size={18} color={colors.accent.primary} />
                        <Text style={styles.suggestionText}>{t(goalKey)}</Text>
                      </TouchableOpacity>
                    ))
                  ) : (
                    // Show suggestions from all categories when none selected
                    GOAL_CATEGORIES.map((category) => (
                      <View key={category.id}>
                        <View style={styles.suggestionCategoryHeader}>
                          <View style={[styles.suggestionCategoryIcon, { backgroundColor: category.color }]}>
                            <Ionicons name={category.icon as any} size={14} color="#FFF" />
                          </View>
                          <Text style={[styles.suggestionCategoryTitle, { color: category.color }]}>
                            {t(category.key)}
                          </Text>
                        </View>
                        {SUGGESTED_GOALS[category.id]?.slice(0, 2).map((goalKey, index) => (
                          <TouchableOpacity
                            key={`${category.id}-${index}`}
                            style={styles.suggestionItem}
                            onPress={() => {
                              setSelectedCategory(category.id);
                              setNewGoalTitle(t(goalKey));
                              setShowSuggestions(false);
                            }}
                          >
                            <Ionicons name="add-circle-outline" size={18} color={category.color} />
                            <Text style={styles.suggestionText}>{t(goalKey)}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    ))
                  )}
                </ScrollView>
              )}

              {/* Goal Title */}
              <Text style={styles.inputLabel}>{t('goalTitle')}</Text>
              <TextInput
                style={styles.input}
                placeholder={t('goalTitle')}
                placeholderTextColor={colors.text.tertiary}
                value={newGoalTitle}
                onChangeText={setNewGoalTitle}
              />

              {/* Goal Description */}
              <Text style={styles.inputLabel}>{t('goalDescription')}</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder={t('goalDescription')}
                placeholderTextColor={colors.text.tertiary}
                value={newGoalDescription}
                onChangeText={setNewGoalDescription}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />

              {/* Duration Selection */}
              <Text style={styles.inputLabel}>{t('goalDuration') || 'Varighet (valgfritt)'}</Text>
              
              {/* Toggle between quick options and custom */}
              <View style={styles.durationToggle}>
                <TouchableOpacity
                  style={[
                    styles.durationToggleOption,
                    !useCustomDuration && styles.durationToggleOptionActive,
                  ]}
                  onPress={() => {
                    setUseCustomDuration(false);
                    setCustomDuration('');
                  }}
                >
                  <Text style={[
                    styles.durationToggleText,
                    !useCustomDuration && styles.durationToggleTextActive,
                  ]}>
                    {t('quickOptions') || 'Hurtigvalg'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.durationToggleOption,
                    useCustomDuration && styles.durationToggleOptionActive,
                  ]}
                  onPress={() => {
                    setUseCustomDuration(true);
                    setNewGoalDuration(null);
                  }}
                >
                  <Text style={[
                    styles.durationToggleText,
                    useCustomDuration && styles.durationToggleTextActive,
                  ]}>
                    {t('customDuration') || 'Egendefinert'}
                  </Text>
                </TouchableOpacity>
              </View>

              {!useCustomDuration ? (
                <View style={styles.durationSelector}>
                  {QUICK_DURATION_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option.id}
                      style={[
                        styles.durationOption,
                        newGoalDuration === option.id && styles.durationOptionActive,
                      ]}
                      onPress={() => setNewGoalDuration(newGoalDuration === option.id ? null : option.id)}
                    >
                      <Text style={[
                        styles.durationOptionText,
                        newGoalDuration === option.id && styles.durationOptionTextActive,
                      ]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : (
                <View style={styles.customDurationContainer}>
                  <View style={styles.customDurationInputRow}>
                    <TextInput
                      style={styles.customDurationInput}
                      placeholder={t('enterDays') || 'Antall dager'}
                      placeholderTextColor={colors.text.tertiary}
                      value={customDuration}
                      onChangeText={setCustomDuration}
                      keyboardType="numeric"
                      maxLength={4}
                    />
                    <Text style={styles.customDurationLabel}>{t('days') || 'dager'}</Text>
                  </View>
                  <Text style={styles.customDurationHint}>
                    {t('customDurationHint') || 'Skriv inn antall dager du ønsker å jobbe mot dette målet'}
                  </Text>
                </View>
              )}

              {/* Flexibility note */}
              <View style={styles.flexibilityNote}>
                <Ionicons name="information-circle-outline" size={18} color={colors.accent.primary} />
                <Text style={styles.flexibilityNoteText}>
                  {t('goalFlexibilityNote') || 'Husk: Du kan alltid justere eller pause målet ditt. Fokuser på fremgang, ikke perfeksjon!'}
                </Text>
              </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Goal Reminder Modal */}
      <Modal
        visible={showReminderModal}
        transparent
        animationType="fade"
        onRequestClose={() => dismissReminder(currentReminder?.id || '')}
      >
        <View style={styles.reminderOverlay}>
          <View style={styles.reminderCard}>
            <View style={styles.reminderIconContainer}>
              <Ionicons name="trophy" size={40} color="#FFD700" />
            </View>
            <Text style={styles.reminderTitle}>{t('goalReminderTitle')}</Text>
            <Text style={styles.reminderGoalTitle}>{currentReminder?.title}</Text>
            <Text style={styles.reminderMessage}>{t('goalReminderMessage')}</Text>
            
            <View style={styles.reminderButtons}>
              <TouchableOpacity
                style={styles.reminderButtonPositive}
                onPress={() => dismissReminder(currentReminder?.id || '')}
              >
                <Ionicons name="checkmark-circle" size={20} color={colors.text.inverse} />
                <Text style={styles.reminderButtonText}>{t('stillMaintaining')}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.reminderButtonNeutral}
                onPress={() => dismissReminder(currentReminder?.id || '')}
              >
                <Ionicons name="refresh" size={20} color={colors.accent.primary} />
                <Text style={styles.reminderButtonTextNeutral}>{t('needsWork')}</Text>
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity
              style={styles.reminderDismiss}
              onPress={() => dismissReminder(currentReminder?.id || '')}
            >
              <Text style={styles.reminderDismissText}>{t('dismiss')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  // Celebration overlay
  celebrationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  celebrationCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    margin: spacing.xl,
    ...shadows.lg,
  },
  celebrationEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  celebrationBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  celebrationTitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  celebrationBadgeName: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  celebrationDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.md,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF0E6',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  badgeCount: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.accent.warm,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    color: colors.text.primary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  // Badges Modal
  badgesModalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  badgesModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  badgesModalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    fontFamily: fontFamilies.headingMedium,
    color: colors.text.primary,
  },
  badgesGrid: {
    flex: 1,
    padding: spacing.lg,
  },
  badgesSectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  badgeItem: {
    width: '30%',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  badgeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  badgeIconLocked: {
    opacity: 0.5,
  },
  badgeTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  badgeTitleLocked: {
    color: colors.text.tertiary,
  },
  badgeDescription: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  // Time badge for goals
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.secondary,
    gap: spacing.xs,
    marginLeft: spacing.sm,
  },
  timeBadgeUrgent: {
    backgroundColor: '#FEE8E5',
  },
  timeBadgeText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  timeBadgeTextUrgent: {
    color: '#E07B67',
    fontWeight: typography.weights.medium,
  },
  // Duration selector
  durationSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  durationOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  durationOptionActive: {
    backgroundColor: colors.accent.tertiary,
    borderColor: colors.accent.primary,
  },
  durationOptionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  durationOptionTextActive: {
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold,
  },
  // Duration toggle
  durationToggle: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    padding: 4,
    marginBottom: spacing.md,
  },
  durationToggleOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  durationToggleOptionActive: {
    backgroundColor: colors.background.card,
    ...shadows.sm,
  },
  durationToggleText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  durationToggleTextActive: {
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold,
  },
  // Custom duration
  customDurationContainer: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  customDurationInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  customDurationInput: {
    flex: 1,
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    fontSize: typography.sizes.lg,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
    textAlign: 'center',
  },
  customDurationLabel: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },
  customDurationHint: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  // Flexibility note
  flexibilityNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  flexibilityNoteText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  progressCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  progressTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  progressCount: {
    fontSize: typography.sizes.base,
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    marginBottom: spacing.sm,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  categoriesScroll: {
    marginBottom: spacing.lg,
  },
  categoriesContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.card,
    gap: spacing.xs,
    marginRight: spacing.sm,
    ...shadows.sm,
  },
  categoryChipActive: {
    backgroundColor: colors.accent.primary,
  },
  categoryChipText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },
  categoryChipTextActive: {
    color: colors.text.inverse,
  },
  loadingContainer: {
    padding: spacing['3xl'],
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
    paddingHorizontal: spacing.lg,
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
    marginBottom: spacing.xl,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  emptyButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  goalsList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  goalCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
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
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.ui.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  goalTitleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.text.tertiary,
  },
  goalDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  goalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
  },
  categoryBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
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
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  saveButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  modalBody: {
    flex: 1,
    padding: spacing.lg,
  },
  inputLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    marginTop: spacing.base,
  },
  categorySelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categorySelectorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.ui.border,
    gap: spacing.sm,
  },
  categorySelectorIcon: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categorySelectorText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  input: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  // Suggestions styles
  suggestionsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.accent.tertiary,
  },
  suggestionsToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  suggestionsToggleText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.accent.primary,
  },
  suggestionsBox: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginTop: spacing.sm,
    gap: spacing.xs,
    maxHeight: 280,
  },
  suggestionCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
    marginTop: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
    marginBottom: spacing.xs,
  },
  suggestionCategoryIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestionCategoryTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  suggestionText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    flexWrap: 'wrap',
  },
  // Trophy modal styles
  trophyStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
  },
  trophyStat: {
    alignItems: 'center',
  },
  trophyStatNumber: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
  },
  trophyStatLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  trophyStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.ui.border,
  },
  trophyCategoryScroll: {
    maxHeight: 50,
    marginBottom: spacing.md,
  },
  trophyCategoryContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  trophyCategoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.card,
    gap: spacing.xs,
    marginRight: spacing.sm,
  },
  trophyCategoryChipActive: {
    backgroundColor: colors.accent.primary,
  },
  trophyCategoryChipText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium as any,
  },
  trophyCategoryChipTextActive: {
    color: colors.text.inverse,
  },
  // New trophy card styles
  trophyStatsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.tertiary,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.xl,
    gap: spacing.lg,
  },
  trophyProgressRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trophyProgressPercent: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold as any,
    color: '#FFF',
  },
  trophyStatsText: {
    flex: 1,
  },
  trophyStatsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  trophyStatsSubtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  trophyGrid: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  trophyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
  },
  trophyCardLocked: {
    backgroundColor: colors.background.secondary,
    opacity: 0.85,
  },
  trophyIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trophyIconLocked: {
    backgroundColor: colors.ui.border,
  },
  trophyCardContent: {
    flex: 1,
  },
  trophyCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  trophyCardTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    flex: 1,
  },
  trophyCardTitleLocked: {
    color: colors.text.tertiary,
  },
  trophyCardDesc: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  trophyCardHowTo: {
    fontSize: typography.sizes.sm,
    color: colors.accent.primary,
    lineHeight: 18,
  },
  rarityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: spacing.sm,
  },
  rarityBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    zIndex: 1,
  },
  rarityText: {
    fontSize: 9,
    fontWeight: typography.weights.bold as any,
    color: '#FFF',
    textTransform: 'uppercase',
  },
  howToEarnBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  howToEarnText: {
    flex: 1,
    fontSize: typography.sizes.xs,
    color: colors.accent.primary,
    fontStyle: 'italic',
  },
  // Reminder modal styles
  reminderOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  reminderCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
  },
  reminderIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF8E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  reminderTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  reminderGoalTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.accent.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  reminderMessage: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  reminderButtons: {
    width: '100%',
    gap: spacing.sm,
  },
  reminderButtonPositive: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.success,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    gap: spacing.sm,
  },
  reminderButtonNeutral: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.accent.primary,
  },
  reminderButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.inverse,
  },
  reminderButtonTextNeutral: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.accent.primary,
  },
  reminderDismiss: {
    marginTop: spacing.md,
    padding: spacing.sm,
  },
  reminderDismissText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
});
