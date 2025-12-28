import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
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

const FEELING_COLORS: Record<string, string> = {
  happy: '#FFD93D', sad: '#6B8E9F', anxious: '#C97B84', angry: '#E85D5D',
  calm: '#7c9a92', frustrated: '#D4A574', grateful: '#98D8AA', lonely: '#A394B8',
  hopeful: '#F9C784', overwhelmed: '#9B7EBD', content: '#88C9A1', confused: '#B4A5C9',
  excited: '#FFB347', proud: '#DDA0DD', loved: '#FFB6C1', relieved: '#98FB98',
  peaceful: '#B0E0E6', afraid: '#DEB887', guilty: '#BC8F8F', ashamed: '#C9A0DC',
  tired: '#A9A9A9', stressed: '#CD853F', bored: '#D3D3D3', restless: '#DAA520',
  numb: '#B0B0B0', uncertain: '#C0C0C0',
};

export default function DiaryScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { token } = useAuth();
  
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEntries = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setEntries(data);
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
      fetchEntries();
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString('no-NO', { month: 'short' }),
      time: date.toLocaleTimeString('no-NO', { hour: '2-digit', minute: '2-digit' }),
      full: date.toLocaleDateString('no-NO', { weekday: 'long', day: 'numeric', month: 'long' }),
    };
  };

  const groupEntriesByDate = () => {
    const groups: { [key: string]: DiaryEntry[] } = {};
    entries.forEach((entry) => {
      const date = new Date(entry.created_at).toDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(entry);
    });
    return Object.entries(groups).map(([date, items]) => ({
      date,
      formattedDate: formatDate(items[0].created_at).full,
      entries: items,
    }));
  };

  const renderEntry = ({ item }: { item: DiaryEntry }) => {
    const dateInfo = formatDate(item.created_at);
    return (
      <TouchableOpacity
        style={styles.entryCard}
        onPress={() => router.push(`/entry/${item.entry_id}`)}
        activeOpacity={0.8}
      >
        <View style={styles.entryLeft}>
          <View style={styles.dateBox}>
            <Text style={styles.dateDay}>{dateInfo.day}</Text>
            <Text style={styles.dateMonth}>{dateInfo.month}</Text>
          </View>
        </View>
        <View style={styles.entryContent}>
          <View style={styles.entryHeader}>
            <Text style={styles.entryTime}>{dateInfo.time}</Text>
            {item.ai_reflection && (
              <View style={styles.aiTag}>
                <Ionicons name="sparkles" size={12} color={colors.accent.warm} />
                <Text style={styles.aiTagText}>AI</Text>
              </View>
            )}
          </View>
          <Text style={styles.entrySituation} numberOfLines={2}>
            {item.situation}
          </Text>
          <View style={styles.feelingsRow}>
            {item.feelings.slice(0, 4).map((feeling, index) => (
              <View
                key={index}
                style={[styles.feelingChip, { backgroundColor: FEELING_COLORS[feeling] || colors.accent.secondary }]}
              >
                <Text style={styles.feelingText}>{t(feeling)}</Text>
              </View>
            ))}
            {item.feelings.length > 4 && (
              <Text style={styles.moreText}>+{item.feelings.length - 4}</Text>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
      </TouchableOpacity>
    );
  };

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
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('diary')}</Text>
        <Text style={styles.subtitle}>{t('allYourReflections')}</Text>
      </View>

      {entries.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="journal-outline" size={48} color={colors.text.tertiary} />
          </View>
          <Text style={styles.emptyTitle}>{t('noDiaryEntries')}</Text>
          <Text style={styles.emptySubtitle}>{t('startFirstReflection')}</Text>
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => router.push('/(tabs)/session')}
          >
            <Text style={styles.startButtonText}>{t('startReflection')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.entry_id}
          renderItem={renderEntry}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent.primary}
            />
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(tabs)/session')}
        activeOpacity={0.9}
      >
        <Ionicons name="add" size={28} color={colors.text.inverse} />
      </TouchableOpacity>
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
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.lg,
    backgroundColor: colors.background.card,
    borderBottomLeftRadius: borderRadius.xl,
    borderBottomRightRadius: borderRadius.xl,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  entryLeft: {
    marginRight: spacing.md,
  },
  dateBox: {
    width: 48,
    height: 48,
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateDay: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.accent.primary,
  },
  dateMonth: {
    fontSize: typography.sizes.xs,
    color: colors.accent.primary,
    textTransform: 'uppercase',
  },
  entryContent: {
    flex: 1,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  entryTime: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  aiTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.warmLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginLeft: spacing.sm,
  },
  aiTagText: {
    fontSize: 10,
    fontWeight: typography.weights.semibold,
    color: colors.accent.warm,
    marginLeft: 2,
  },
  entrySituation: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
  },
  feelingsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  feelingChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginRight: spacing.xs,
    marginBottom: spacing.xs,
  },
  feelingText: {
    fontSize: 10,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  moreText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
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
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
});
