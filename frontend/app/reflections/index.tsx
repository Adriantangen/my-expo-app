/**
 * Daglige Refleksjoner - Viser lagrede refleksjoner
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';

const screenWidth = Dimensions.get('window').width;

export default function ReflectionsScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const [reflections, setReflections] = useState<LocalStorage.DailyReflection[]>([]);
  const [savedMessages, setSavedMessages] = useState<LocalStorage.SavedChatMessage[]>([]);
  const [moodHistory, setMoodHistory] = useState<{ date: string; rating: number }[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'reflections' | 'chat'>('reflections');

  const loadData = async () => {
    const [r, m, mood] = await Promise.all([
      LocalStorage.getDailyReflections(),
      LocalStorage.getSavedChatMessages(),
      LocalStorage.getMoodHistoryForChart(),
    ]);
    setReflections(r);
    setSavedMessages(m);
    setMoodHistory(mood);
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const handleDeleteReflection = (id: string) => {
    Alert.alert(
      'Slett refleksjon',
      'Er du sikker på at du vil slette denne refleksjonen?',
      [
        { text: 'Avbryt', style: 'cancel' },
        {
          text: 'Slett',
          style: 'destructive',
          onPress: async () => {
            await LocalStorage.deleteDailyReflection(id);
            loadData();
          },
        },
      ]
    );
  };

  const handleDeleteMessage = (id: string) => {
    Alert.alert(
      'Slett melding',
      'Er du sikker på at du vil slette denne meldingen?',
      [
        { text: 'Avbryt', style: 'cancel' },
        {
          text: 'Slett',
          style: 'destructive',
          onPress: async () => {
            await LocalStorage.deleteSavedChatMessage(id);
            loadData();
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('no-NO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('no-NO', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderReflectionCard = (reflection: LocalStorage.DailyReflection) => (
    <View key={reflection.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.dateContainer}>
          <Ionicons name="calendar-outline" size={16} color={colors.text.tertiary} />
          <Text style={styles.dateText}>{formatDate(reflection.date)}</Text>
        </View>
        <TouchableOpacity 
          onPress={() => handleDeleteReflection(reflection.id)}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={18} color="#E57373" />
        </TouchableOpacity>
      </View>

      {reflection.gratitude && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="heart" size={16} color="#E57373" />
            <Text style={styles.sectionTitle}>Takknemlig for</Text>
          </View>
          <Text style={styles.sectionContent}>{reflection.gratitude}</Text>
        </View>
      )}

      {reflection.highlight && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="star" size={16} color="#FFD54F" />
            <Text style={styles.sectionTitle}>Dagens høydepunkt</Text>
          </View>
          <Text style={styles.sectionContent}>{reflection.highlight}</Text>
        </View>
      )}

      {reflection.responses?.howAreYou && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="chatbubble" size={16} color="#7B9E87" />
            <Text style={styles.sectionTitle}>Hvordan jeg hadde det</Text>
          </View>
          <Text style={styles.sectionContent}>{reflection.responses.howAreYou}</Text>
        </View>
      )}

      {reflection.responses?.feelings && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="happy" size={16} color="#9B7EBD" />
            <Text style={styles.sectionTitle}>Følelser</Text>
          </View>
          <Text style={styles.sectionContent}>
            {reflection.responses.feelings
              .split(', ')
              .map((feeling: string) => t(feeling.trim()) || feeling.trim())
              .join(', ')}
          </Text>
        </View>
      )}

      {reflection.responses?.thoughts && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bulb" size={16} color="#F5B041" />
            <Text style={styles.sectionTitle}>Tanker</Text>
          </View>
          <Text style={styles.sectionContent}>{reflection.responses.thoughts}</Text>
        </View>
      )}
    </View>
  );

  const renderChatMessageCard = (message: LocalStorage.SavedChatMessage) => (
    <View key={message.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.dateContainer}>
          <Ionicons name="time-outline" size={16} color={colors.text.tertiary} />
          <Text style={styles.dateText}>
            {formatDate(message.savedAt)} kl. {formatTime(message.savedAt)}
          </Text>
        </View>
        <TouchableOpacity 
          onPress={() => handleDeleteMessage(message.id)}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={18} color="#E57373" />
        </TouchableOpacity>
      </View>

      <View style={styles.chatMessageContent}>
        <Ionicons name="chatbubble-ellipses" size={20} color="#7B9E87" />
        <Text style={styles.chatMessageText}>{message.message}</Text>
      </View>

      {message.note && (
        <View style={styles.noteContainer}>
          <Text style={styles.noteLabel}>Notat:</Text>
          <Text style={styles.noteText}>{message.note}</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daglige refleksjoner</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'reflections' && styles.tabActive]}
          onPress={() => setActiveTab('reflections')}
        >
          <Ionicons 
            name="journal" 
            size={20} 
            color={activeTab === 'reflections' ? '#4A7C59' : colors.text.tertiary} 
          />
          <Text style={[styles.tabText, activeTab === 'reflections' && styles.tabTextActive]}>
            Refleksjoner ({reflections.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'chat' && styles.tabActive]}
          onPress={() => setActiveTab('chat')}
        >
          <Ionicons 
            name="bookmark" 
            size={20} 
            color={activeTab === 'chat' ? '#4A7C59' : colors.text.tertiary} 
          />
          <Text style={[styles.tabText, activeTab === 'chat' && styles.tabTextActive]}>
            Lagrede ({savedMessages.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Mood History Chart */}
        <View style={styles.chartSection}>
          <Text style={styles.chartTitle}>Hvordan du har hatt det i det siste</Text>
          <View style={styles.chartContainer}>
            {moodHistory.length >= 2 ? (
              <>
                <LineChart
                  data={{
                    labels: moodHistory.map(h => h.date),
                    datasets: [{
                      data: moodHistory.map(h => h.rating),
                      color: (opacity = 1) => `rgba(74, 124, 89, ${opacity})`,
                      strokeWidth: 3,
                    }],
                  }}
                  width={screenWidth - 48}
                  height={180}
                  yAxisSuffix=""
                  yAxisInterval={1}
                  chartConfig={{
                    backgroundColor: '#ffffff',
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#f5f5f0',
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(74, 124, 89, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
                    style: {
                      borderRadius: 16,
                    },
                    propsForDots: {
                      r: '6',
                      strokeWidth: '2',
                      stroke: '#4A7C59',
                    },
                    propsForBackgroundLines: {
                      strokeDasharray: '',
                      stroke: '#e0e0e0',
                    },
                  }}
                  bezier
                  style={{
                    marginVertical: 8,
                    borderRadius: 16,
                  }}
                  fromZero={false}
                  segments={5}
                />
                <Text style={styles.chartSubtext}>Siste {moodHistory.length} refleksjoner</Text>
              </>
            ) : (
              <View style={styles.chartPlaceholder}>
                <Ionicons name="analytics-outline" size={40} color={colors.text.tertiary} />
                <Text style={styles.chartPlaceholderText}>
                  Etter din andre refleksjon vil du se en graf over hvordan du har det
                </Text>
              </View>
            )}
          </View>
        </View>

        {activeTab === 'reflections' ? (
          reflections.length > 0 ? (
            reflections.map(renderReflectionCard)
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="journal-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.emptyTitle}>Ingen refleksjoner ennå</Text>
              <Text style={styles.emptyText}>
                Start en daglig refleksjon fra hjemskjermen for å lagre dine tanker her.
              </Text>
              <TouchableOpacity
                style={styles.startButton}
                onPress={() => router.push('/(tabs)/session')}
              >
                <Text style={styles.startButtonText}>Start refleksjon</Text>
              </TouchableOpacity>
            </View>
          )
        ) : (
          savedMessages.length > 0 ? (
            savedMessages.map(renderChatMessageCard)
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="bookmark-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.emptyTitle}>Ingen lagrede meldinger</Text>
              <Text style={styles.emptyText}>
                Når du er i chatten, kan du trykke på bokmerke-ikonet for å lagre viktige tanker.
              </Text>
              <TouchableOpacity
                style={styles.startButton}
                onPress={() => router.push('/(tabs)/chat')}
              >
                <Text style={styles.startButtonText}>Gå til chat</Text>
              </TouchableOpacity>
            </View>
          )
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
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  // Chart styles
  chartSection: {
    marginBottom: spacing.lg,
  },
  chartTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  chartContainer: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    ...shadows.sm,
  },
  chartSubtext: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  chartPlaceholder: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  chartPlaceholderText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: typography.sizes.sm * 1.5,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background.card,
    gap: spacing.xs,
  },
  tabActive: {
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
  },
  tabText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  tabTextActive: {
    color: '#4A7C59',
    fontWeight: typography.weights.medium as any,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dateText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  deleteButton: {
    padding: spacing.xs,
  },
  section: {
    marginBottom: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium as any,
    color: colors.text.secondary,
  },
  sectionContent: {
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    lineHeight: 22,
    paddingLeft: 20,
  },
  chatMessageContent: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  chatMessageText: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    lineHeight: 22,
  },
  noteContainer: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
  },
  noteLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginBottom: 4,
  },
  noteText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginTop: spacing.md,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    lineHeight: 22,
  },
  startButton: {
    marginTop: spacing.lg,
    backgroundColor: '#4A7C59',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.lg,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium as any,
  },
});
