import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';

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
  happy: '#FFD93D',
  sad: '#6B8E9F',
  anxious: '#C97B84',
  angry: '#E85D5D',
  calm: '#7c9a92',
  frustrated: '#D4A574',
  grateful: '#98D8AA',
  lonely: '#A394B8',
  hopeful: '#F9C784',
  overwhelmed: '#9B7EBD',
  content: '#88C9A1',
  confused: '#B4A5C9',
};

export default function TodayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { token, user } = useAuth();
  
  const [todaysEntries, setTodaysEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTodaysEntries = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const entries: DiaryEntry[] = await response.json();
        
        // Filter for today's entries
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const todayEntries = entries.filter((entry) => {
          const entryDate = new Date(entry.created_at);
          entryDate.setHours(0, 0, 0, 0);
          return entryDate.getTime() === today.getTime();
        });
        
        setTodaysEntries(todayEntries);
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
      fetchTodaysEntries();
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchTodaysEntries();
  };

  const getMoodSummary = () => {
    if (todaysEntries.length === 0) return null;
    
    const allFeelings: string[] = [];
    todaysEntries.forEach((entry) => {
      allFeelings.push(...entry.feelings);
    });
    
    // Count feelings
    const feelingCounts: Record<string, number> = {};
    allFeelings.forEach((feeling) => {
      feelingCounts[feeling] = (feelingCounts[feeling] || 0) + 1;
    });
    
    // Sort by count
    const sortedFeelings = Object.entries(feelingCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    
    return sortedFeelings;
  };

  const moodSummary = getMoodSummary();
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'God morgen' : currentHour < 18 ? 'God ettermiddag' : 'God kveld';

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7c9a92" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#7c9a92"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>{greeting}, {user?.name?.split(' ')[0]}!</Text>
          <Text style={styles.dateText}>
            {new Date().toLocaleDateString('no-NO', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </Text>
        </View>

        {/* Quick Action */}
        <TouchableOpacity
          style={styles.quickAction}
          onPress={() => router.push('/(tabs)/session')}
        >
          <View style={styles.quickActionContent}>
            <Ionicons name="add-circle" size={32} color="#7c9a92" />
            <View style={styles.quickActionText}>
              <Text style={styles.quickActionTitle}>{t('howAreYou')}</Text>
              <Text style={styles.quickActionSubtitle}>{t('startReflection')}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#6b7a99" />
        </TouchableOpacity>

        {/* Mood Summary */}
        {moodSummary && moodSummary.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('todaysReflections')}</Text>
            <View style={styles.moodSummary}>
              <Text style={styles.moodLabel}>Dagens følelser:</Text>
              <View style={styles.moodChips}>
                {moodSummary.map(([feeling, count]) => (
                  <View
                    key={feeling}
                    style={[
                      styles.moodChip,
                      { backgroundColor: FEELING_COLORS[feeling] || '#7c9a92' },
                    ]}
                  >
                    <Text style={styles.moodChipText}>
                      {t(feeling)} ({count})
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {/* Today's Entries */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {t('todaysReflections')} ({todaysEntries.length})
          </Text>
          
          {todaysEntries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="sunny-outline" size={48} color="#6b7a99" />
              <Text style={styles.emptyText}>{t('noReflectionsToday')}</Text>
              <TouchableOpacity
                style={styles.startButton}
                onPress={() => router.push('/(tabs)/session')}
              >
                <Text style={styles.startButtonText}>{t('startReflection')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            todaysEntries.map((entry) => (
              <TouchableOpacity
                key={entry.entry_id}
                style={styles.entryCard}
                onPress={() => router.push(`/entry/${entry.entry_id}`)}
              >
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTime}>
                    {new Date(entry.created_at).toLocaleTimeString('no-NO', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                  <View style={styles.entryFeelings}>
                    {entry.feelings.slice(0, 3).map((feeling) => (
                      <View
                        key={feeling}
                        style={[
                          styles.feelingDot,
                          { backgroundColor: FEELING_COLORS[feeling] || '#7c9a92' },
                        ]}
                      />
                    ))}
                  </View>
                </View>
                <Text style={styles.entrySituation} numberOfLines={2}>
                  {entry.situation}
                </Text>
                {entry.ai_reflection && (
                  <View style={styles.hasReflection}>
                    <Ionicons name="sparkles" size={14} color="#F9C784" />
                    <Text style={styles.hasReflectionText}>AI-refleksjon</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1f2e',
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
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e8eaf6',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 16,
    color: '#8b9dc3',
    textTransform: 'capitalize',
  },
  quickAction: {
    backgroundColor: '#252b3d',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  quickActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionText: {
    marginLeft: 16,
  },
  quickActionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e8eaf6',
  },
  quickActionSubtitle: {
    fontSize: 14,
    color: '#8b9dc3',
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e8eaf6',
    marginBottom: 12,
  },
  moodSummary: {
    backgroundColor: '#252b3d',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  moodLabel: {
    fontSize: 14,
    color: '#8b9dc3',
    marginBottom: 12,
  },
  moodChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  moodChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  moodChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a1f2e',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#252b3d',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  emptyText: {
    fontSize: 16,
    color: '#8b9dc3',
    marginTop: 12,
    marginBottom: 20,
  },
  startButton: {
    backgroundColor: '#7c9a92',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  entryCard: {
    backgroundColor: '#252b3d',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryTime: {
    fontSize: 14,
    color: '#8b9dc3',
    fontWeight: '500',
  },
  entryFeelings: {
    flexDirection: 'row',
  },
  feelingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginLeft: 4,
  },
  entrySituation: {
    fontSize: 15,
    color: '#c5cae9',
    lineHeight: 22,
  },
  hasReflection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#363f5a',
  },
  hasReflectionText: {
    fontSize: 12,
    color: '#F9C784',
    marginLeft: 6,
  },
});
