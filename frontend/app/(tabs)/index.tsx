import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { useLanguage } from '../../src/context/LanguageContext';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  created_at: string;
}

export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, token } = useAuth();
  const { language } = useLanguage();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, []);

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
      }
    } catch (e) {
      console.log('Failed to fetch entries:', e);
    }
  };

  const onRefresh = async () => {
    setIsRefreshing(true);
    await fetchEntries();
    setIsRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'no' ? 'nb-NO' : language, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getFeelingEmoji = (feeling: string) => {
    const emojis: Record<string, string> = {
      happy: '☀️',
      sad: '😢',
      anxious: '😰',
      angry: '😠',
      calm: '😌',
      frustrated: '😤',
      grateful: '🙏',
      lonely: '😔',
      hopeful: '✨',
      overwhelmed: '😵',
      content: '😊',
      confused: '🤔',
    };
    return emojis[feeling] || '💭';
  };

  const firstName = user?.name?.split(' ')[0] || 'User';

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
            tintColor="#7c9a92"
          />
        }
      >
        {/* Header with greeting */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {t('hi')}, {firstName}
            </Text>
          </View>
          <View style={styles.logoContainer}>
            <Ionicons name="leaf" size={28} color="#7c9a92" />
          </View>
        </View>

        {/* Start Reflection Card */}
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => router.push('/(tabs)/today')}
        >
          <View style={styles.startButtonContent}>
            <View style={styles.startButtonIcon}>
              <Ionicons name="add" size={28} color="#fff" />
            </View>
            <View style={styles.startButtonText}>
              <Text style={styles.startButtonTitle}>{t('startReflection')}</Text>
              <Text style={styles.startButtonSubtitle}>
                {t('howAreYou')}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#7c9a92" />
        </TouchableOpacity>

        {/* Recent Entries Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('recentEntries')}</Text>
            {entries.length > 0 && (
              <TouchableOpacity onPress={() => router.push('/(tabs)/notes')}>
                <Text style={styles.seeAll}>{t('myNotes')}</Text>
              </TouchableOpacity>
            )}
          </View>

          {entries.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="book-outline" size={48} color="#6b7a99" />
              <Text style={styles.emptyText}>{t('noEntriesYet')}</Text>
              <Text style={styles.emptySubtext}>{t('startFirstEntry')}</Text>
            </View>
          ) : (
            entries.map((entry) => (
              <TouchableOpacity
                key={entry.entry_id}
                style={styles.entryCard}
                onPress={() => router.push(`/entry/${entry.entry_id}`)}
              >
                <View style={styles.entryHeader}>
                  <Text style={styles.entryDate}>{formatDate(entry.created_at)}</Text>
                  <View style={styles.entryFeelings}>
                    {entry.feelings.slice(0, 3).map((f, i) => (
                      <Text key={i} style={styles.feelingEmoji}>
                        {getFeelingEmoji(f)}
                      </Text>
                    ))}
                  </View>
                </View>
                <Text style={styles.entrySituation} numberOfLines={2}>
                  {entry.situation}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerContainer}>
          <Ionicons name="information-circle-outline" size={16} color="#6b7a99" />
          <Text style={styles.disclaimerText}>{t('disclaimer')}</Text>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e8eaf6',
  },
  logoContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(124, 154, 146, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#252b3d',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
    borderWidth: 1,
    borderColor: 'rgba(124, 154, 146, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  startButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  startButtonIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#7c9a92',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  startButtonText: {
    flex: 1,
  },
  startButtonTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e8eaf6',
    marginBottom: 4,
  },
  startButtonSubtitle: {
    fontSize: 14,
    color: '#8b9dc3',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e8eaf6',
  },
  seeAll: {
    fontSize: 14,
    color: '#7c9a92',
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    backgroundColor: '#252b3d',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  emptyText: {
    fontSize: 16,
    color: '#8b9dc3',
    marginTop: 16,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6b7a99',
  },
  entryCard: {
    backgroundColor: '#252b3d',
    borderRadius: 16,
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
  entryDate: {
    fontSize: 12,
    color: '#7c9a92',
    fontWeight: '500',
  },
  entryFeelings: {
    flexDirection: 'row',
  },
  feelingEmoji: {
    fontSize: 16,
    marginLeft: 4,
  },
  entrySituation: {
    fontSize: 14,
    color: '#c5cae9',
    lineHeight: 20,
  },
  disclaimerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(107, 122, 153, 0.1)',
    borderRadius: 12,
    marginTop: 8,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#6b7a99',
    marginLeft: 8,
    textAlign: 'center',
    flex: 1,
  },
});
