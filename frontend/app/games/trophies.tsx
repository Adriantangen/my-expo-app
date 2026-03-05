/**
 * Trophy Collection - View all trophies you've earned
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import { TROPHIES } from '../../src/data/trophies';

interface EarnedTrophy {
  id: string;
  earnedAt: string;
}

export default function TrophiesScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [earnedTrophies, setEarnedTrophies] = useState<EarnedTrophy[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadTrophies();
    }, [])
  );

  const loadTrophies = async () => {
    try {
      const trophies = await LocalStorage.getTrophies();
      setEarnedTrophies(trophies);
    } catch (e) {
      console.error('Failed to load trophies:', e);
    }
  };

  const getTrophyInfo = (trophyId: string) => {
    return TROPHIES.find(t => t.id === trophyId);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('nb-NO', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Trophy definitions using i18n keys
  const trophyDefinitions: Record<string, { titleKey: string; descKey: string; icon: string; color: string }> = {
    first_goal: { titleKey: 'trophyFirstGoalTitle', descKey: 'trophyFirstGoalDesc', icon: 'flag', color: '#4A7C59' },
    five_goals: { titleKey: 'trophyFiveGoalsTitle', descKey: 'trophyFiveGoalsDesc', icon: 'ribbon', color: '#5DADE2' },
    ten_goals: { titleKey: 'trophyTenGoalsTitle', descKey: 'trophyTenGoalsDesc', icon: 'medal', color: '#9B59B6' },
    twenty_goals: { titleKey: 'trophyTwentyGoalsTitle', descKey: 'trophyTwentyGoalsDesc', icon: 'trophy', color: '#F5B041' },
    first_reflection: { titleKey: 'trophyFirstReflectionTitle', descKey: 'trophyFirstReflectionDesc', icon: 'leaf', color: '#66BB6A' },
    streak_7: { titleKey: 'trophyStreak7Title', descKey: 'trophyStreak7Desc', icon: 'flame', color: '#E74C3C' },
    streak_30: { titleKey: 'trophyStreak30Title', descKey: 'trophyStreak30Desc', icon: 'flame', color: '#E67E22' },
    first_diary: { titleKey: 'trophyFirstDiaryTitle', descKey: 'trophyFirstDiaryDesc', icon: 'book', color: '#3498DB' },
    quiz_master: { titleKey: 'trophyQuizMasterTitle', descKey: 'trophyQuizMasterDesc', icon: 'school', color: '#1ABC9C' },
  };

  const allTrophies = Object.entries(trophyDefinitions).map(([id, info]) => ({
    id,
    title: t(info.titleKey),
    description: t(info.descKey),
    icon: info.icon,
    color: info.color,
    earned: earnedTrophies.some(t => t.id === id),
    earnedAt: earnedTrophies.find(t => t.id === id)?.earnedAt,
  }));

  const earnedCount = allTrophies.filter(t => t.earned).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('trophyCollection') || 'Trophy Collection'}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Stats */}
      <View style={styles.statsCard}>
        <Ionicons name="trophy" size={40} color="#F5B041" />
        <View style={styles.statsText}>
          <Text style={styles.statsNumber}>{earnedCount} / {allTrophies.length}</Text>
          <Text style={styles.statsLabel}>{t('trophiesEarned') || 'trophies earned'}</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Earned Trophies */}
        {earnedCount > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏆 {t('yourTrophies') || 'Your trophies'}</Text>
            {allTrophies.filter(t => t.earned).map((trophy) => (
              <View key={trophy.id} style={styles.trophyCard}>
                <View style={[styles.trophyIcon, { backgroundColor: `${trophy.color}20` }]}>
                  <Ionicons name={trophy.icon as any} size={28} color={trophy.color} />
                </View>
                <View style={styles.trophyInfo}>
                  <Text style={styles.trophyTitle}>{trophy.title}</Text>
                  <Text style={styles.trophyDescription}>{trophy.description}</Text>
                  {trophy.earnedAt && (
                    <Text style={styles.trophyDate}>Opptjent {formatDate(trophy.earnedAt)}</Text>
                  )}
                </View>
                <Ionicons name="checkmark-circle" size={24} color={trophy.color} />
              </View>
            ))}
          </View>
        )}

        {/* Locked Trophies */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔒 {t('lockedTrophies') || 'Locked trophies'}</Text>
          {allTrophies.filter(t => !t.earned).map((trophy) => (
            <View key={trophy.id} style={[styles.trophyCard, styles.trophyCardLocked]}>
              <View style={[styles.trophyIcon, styles.trophyIconLocked]}>
                <Ionicons name={trophy.icon as any} size={28} color="#CCC" />
              </View>
              <View style={styles.trophyInfo}>
                <Text style={[styles.trophyTitle, styles.trophyTitleLocked]}>{trophy.title}</Text>
                <Text style={[styles.trophyDescription, styles.trophyDescriptionLocked]}>
                  {trophy.description}
                </Text>
              </View>
              <Ionicons name="lock-closed" size={20} color="#CCC" />
            </View>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 176, 65, 0.1)',
    margin: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.md,
  },
  statsText: {
    flex: 1,
  },
  statsNumber: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  statsLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  trophyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  trophyCardLocked: {
    opacity: 0.7,
  },
  trophyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trophyIconLocked: {
    backgroundColor: '#F0F0F0',
  },
  trophyInfo: {
    flex: 1,
  },
  trophyTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: 2,
  },
  trophyTitleLocked: {
    color: colors.text.tertiary,
  },
  trophyDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  trophyDescriptionLocked: {
    color: colors.text.tertiary,
  },
  trophyDate: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 4,
  },
});
