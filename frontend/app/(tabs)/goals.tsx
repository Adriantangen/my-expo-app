import React, { useState, useEffect } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

// Goal categories with icons and colors
const GOAL_CATEGORIES = [
  { id: 'health', icon: 'heart', color: '#E07B67' },
  { id: 'personal', icon: 'person', color: '#9B8AC4' },
  { id: 'work', icon: 'briefcase', color: '#5E9EB5' },
  { id: 'relationships', icon: 'people', color: '#FF8FAB' },
];

interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  completed: boolean;
  created_at: string;
}

export default function GoalsScreen() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('personal');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDescription, setNewGoalDescription] = useState('');
  const [filter, setFilter] = useState<string | null>(null);

  useEffect(() => {
    fetchGoals();
  }, []);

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
    }
  };

  const addGoal = async () => {
    if (!newGoalTitle.trim()) return;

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
          category: selectedCategory,
        }),
      });

      if (response.ok) {
        const newGoal = await response.json();
        setGoals([newGoal, ...goals]);
        setShowAddModal(false);
        setNewGoalTitle('');
        setNewGoalDescription('');
        setSelectedCategory('personal');
      }
    } catch (e) {
      console.log('Failed to add goal:', e);
      // Add locally as fallback
      const localGoal: Goal = {
        id: Date.now().toString(),
        title: newGoalTitle.trim(),
        description: newGoalDescription.trim() || undefined,
        category: selectedCategory,
        completed: false,
        created_at: new Date().toISOString(),
      };
      setGoals([localGoal, ...goals]);
      setShowAddModal(false);
      setNewGoalTitle('');
      setNewGoalDescription('');
      setSelectedCategory('personal');
    }
  };

  const toggleGoalComplete = async (goalId: string) => {
    const goal = goals.find(g => g.id === goalId);
    if (!goal) return;

    const updatedGoals = goals.map(g =>
      g.id === goalId ? { ...g, completed: !g.completed } : g
    );
    setGoals(updatedGoals);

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
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('goals')}</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color={colors.text.inverse} />
          </TouchableOpacity>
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
                {t(category.id + 'Goals')}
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
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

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
                      {t(category.id + 'Goals')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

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
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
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
});
