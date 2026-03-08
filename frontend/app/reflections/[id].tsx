/**
 * Reflection Detail Page - Viser en enkelt refleksjon med AI-oppsummering
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';

export default function ReflectionDetailScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reflection, setReflection] = useState<LocalStorage.DailyReflection | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReflection();
  }, [id]);

  const loadReflection = async () => {
    try {
      const reflections = await LocalStorage.getDailyReflections();
      const found = reflections.find(r => r.id === id);
      setReflection(found || null);
    } catch (error) {
      console.log('Failed to load reflection:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (Platform.OS === 'web') {
      if (window.confirm(t('deleteReflectionConfirm') || 'Er du sikker på at du vil slette denne refleksjonen?')) {
        deleteReflection();
      }
    } else {
      Alert.alert(
        t('deleteReflection') || 'Slett refleksjon',
        t('deleteReflectionConfirm') || 'Er du sikker på at du vil slette denne refleksjonen?',
        [
          { text: t('cancel') || 'Avbryt', style: 'cancel' },
          {
            text: t('delete') || 'Slett',
            style: 'destructive',
            onPress: deleteReflection,
          },
        ]
      );
    }
  };

  const deleteReflection = async () => {
    if (!id) return;
    await LocalStorage.deleteDailyReflection(id);
    router.back();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('no-NO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('no-NO', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMoodEmoji = (rating: number) => {
    if (rating <= 2) return '😢';
    if (rating <= 4) return '😕';
    if (rating <= 6) return '😐';
    if (rating <= 8) return '🙂';
    return '😊';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('loading') || 'Laster...'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!reflection) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('reflectionNotFound') || 'Refleksjon ikke funnet'}</Text>
          <View style={{ width: 40 }} />
        </View>
      </SafeAreaView>
    );
  }

  const moodRating = parseInt(reflection.responses?.moodRating || '5');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('dailyReflection') || 'Daglig refleksjon'}</Text>
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={22} color="#E57373" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Date and Time */}
        <View style={styles.dateCard}>
          <Ionicons name="calendar" size={20} color={colors.accent.primary} />
          <View style={styles.dateTextContainer}>
            <Text style={styles.dateText}>{formatDate(reflection.date)}</Text>
            <Text style={styles.timeText}>kl. {formatTime(reflection.date)}</Text>
          </View>
        </View>

        {/* Mood Rating */}
        <View style={styles.moodCard}>
          <Text style={styles.moodEmoji}>{getMoodEmoji(moodRating)}</Text>
          <View style={styles.moodInfo}>
            <Text style={styles.moodLabel}>{t('moodRating') || 'Humør'}</Text>
            <Text style={styles.moodValue}>{moodRating}/10</Text>
          </View>
          <View style={styles.moodBar}>
            <View style={[styles.moodBarFill, { width: `${moodRating * 10}%` }]} />
          </View>
        </View>

        {/* Feelings */}
        {reflection.responses?.feelings && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="happy" size={20} color="#9B7EBD" />
              <Text style={styles.sectionTitle}>{t('feelings') || 'Følelser'}</Text>
            </View>
            <View style={styles.feelingsContainer}>
              {reflection.responses.feelings.split(', ').map((feeling, index) => (
                <View key={index} style={styles.feelingTag}>
                  <Text style={styles.feelingText}>{t(feeling.trim()) || feeling.trim()}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Thoughts */}
        {reflection.responses?.thoughts && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="bulb" size={20} color="#F5B041" />
              <Text style={styles.sectionTitle}>{t('thoughts') || 'Tanker'}</Text>
            </View>
            <Text style={styles.sectionContent}>{reflection.responses.thoughts}</Text>
          </View>
        )}

        {/* Body Sensations */}
        {reflection.responses?.bodySensations && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="body" size={20} color="#7B9E87" />
              <Text style={styles.sectionTitle}>{t('bodySensations') || 'Kroppslige følelser'}</Text>
            </View>
            <Text style={styles.sectionContent}>{reflection.responses.bodySensations}</Text>
          </View>
        )}

        {/* Why Feel This Way */}
        {reflection.responses?.whyFeelThisWay && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="help-circle" size={20} color="#64B5F6" />
              <Text style={styles.sectionTitle}>{t('whyFeelThisWay') || 'Hvorfor jeg føler dette'}</Text>
            </View>
            <Text style={styles.sectionContent}>{reflection.responses.whyFeelThisWay}</Text>
          </View>
        )}

        {/* Gratitude */}
        {reflection.gratitude && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="heart" size={20} color="#E57373" />
              <Text style={styles.sectionTitle}>{t('gratefulFor') || 'Takknemlig for'}</Text>
            </View>
            <Text style={styles.sectionContent}>{reflection.gratitude}</Text>
          </View>
        )}

        {/* AI Summary */}
        {reflection.aiSummary && (
          <View style={styles.aiSection}>
            <View style={styles.aiHeader}>
              <Ionicons name="sparkles" size={24} color={colors.accent.primary} />
              <Text style={styles.aiTitle}>{t('aiSummary') || 'Mindarys oppsummering'}</Text>
            </View>

            {/* Validation & Support */}
            <View style={styles.aiCard}>
              <View style={styles.aiCardHeader}>
                <Ionicons name="heart" size={18} color="#E57373" />
                <Text style={styles.aiCardTitle}>{t('forYou') || 'Til deg'}</Text>
              </View>
              <Text style={styles.aiCardText}>{reflection.aiSummary.validation}</Text>
              <Text style={[styles.aiCardText, { marginTop: 12 }]}>{reflection.aiSummary.support}</Text>
            </View>

            {/* Exercise */}
            <View style={styles.aiCard}>
              <View style={styles.aiCardHeader}>
                <Ionicons name="fitness" size={18} color={colors.accent.primary} />
                <Text style={styles.aiCardTitle}>{t('tryExercise') || 'Prøv denne øvelsen'}</Text>
              </View>
              <Text style={styles.exerciseTitle}>{reflection.aiSummary.exerciseTitle}</Text>
              <Text style={styles.aiCardText}>{reflection.aiSummary.exerciseDescription}</Text>
            </View>
          </View>
        )}

        {/* No AI Summary Message */}
        {!reflection.aiSummary && (
          <View style={styles.noAiSection}>
            <Ionicons name="information-circle-outline" size={24} color={colors.text.tertiary} />
            <Text style={styles.noAiText}>
              {t('noAiSummary') || 'Ingen AI-oppsummering tilgjengelig for denne refleksjonen'}
            </Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.text.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text.primary,
  },
  deleteButton: {
    padding: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  dateTextContainer: {
    marginLeft: spacing.sm,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    textTransform: 'capitalize',
  },
  timeText: {
    fontSize: 14,
    color: colors.text.secondary,
    marginTop: 2,
  },
  moodCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  moodInfo: {
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  moodLabel: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  moodValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text.primary,
  },
  moodBar: {
    width: '100%',
    height: 8,
    backgroundColor: colors.border.light,
    borderRadius: 4,
    overflow: 'hidden',
  },
  moodBarFill: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: 4,
  },
  section: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginLeft: spacing.sm,
  },
  sectionContent: {
    fontSize: 15,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  feelingsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  feelingTag: {
    backgroundColor: 'rgba(155, 126, 189, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  feelingText: {
    fontSize: 14,
    color: '#9B7EBD',
    fontWeight: '500',
  },
  aiSection: {
    marginTop: spacing.md,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  aiTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.primary,
    marginLeft: spacing.sm,
  },
  aiCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent.primary,
  },
  aiCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  aiCardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text.primary,
    marginLeft: spacing.xs,
  },
  aiCardText: {
    fontSize: 15,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  exerciseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.accent.primary,
    marginBottom: spacing.xs,
  },
  noAiSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginTop: spacing.md,
  },
  noAiText: {
    fontSize: 14,
    color: colors.text.tertiary,
    marginLeft: spacing.sm,
    flex: 1,
  },
});
