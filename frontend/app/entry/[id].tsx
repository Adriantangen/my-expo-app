import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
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
  body_sensations?: string;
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

export default function EntryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const { token } = useAuth();
  const { language } = useLanguage();
  const [entry, setEntry] = useState<DiaryEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchEntry();
  }, [id]);

  const fetchEntry = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setEntry(data);
      }
    } catch (e) {
      console.log('Failed to fetch entry:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteEntry = () => {
    Alert.alert(
      t('deleteEntry'),
      t('confirmDelete'),
      [
        { text: t('cancel'), style: 'cancel' },
        {
          text: t('delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${BACKEND_URL}/api/diary/${id}`, {
                method: 'DELETE',
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });
              if (response.ok) {
                router.back();
              }
            } catch (e) {
              console.log('Failed to delete entry:', e);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'no' ? 'nb-NO' : language, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7c9a92" />
        </View>
      </SafeAreaView>
    );
  }

  if (!entry) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#e8eaf6" />
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Entry not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#e8eaf6" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={deleteEntry}>
          <Ionicons name="trash-outline" size={22} color="#e57373" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.date}>{formatDate(entry.created_at)}</Text>

        <View style={styles.feelingsContainer}>
          {entry.feelings.map((feeling, index) => (
            <View
              key={index}
              style={[styles.feelingChip, { backgroundColor: FEELING_COLORS[feeling] || '#7c9a92' }]}
            >
              <Text style={styles.feelingText}>{t(feeling)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('whatHappened')}</Text>
          <Text style={styles.sectionContent}>{entry.situation}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('whatThoughts')}</Text>
          <Text style={styles.sectionContent}>{entry.thoughts}</Text>
        </View>

        {entry.body_sensations && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('bodyFeeling')}</Text>
            <Text style={styles.sectionContent}>{entry.body_sensations}</Text>
          </View>
        )}

        {entry.ai_reflection && (
          <View style={styles.reflectionSection}>
            <View style={styles.reflectionHeader}>
              <Ionicons name="sparkles" size={20} color="#7c9a92" />
              <Text style={styles.reflectionTitle}>{t('yourReflection')}</Text>
            </View>
            <Text style={styles.reflectionContent}>{entry.ai_reflection}</Text>
          </View>
        )}

        {entry.ai_exercise && (
          <View style={styles.exerciseSection}>
            <View style={styles.exerciseHeader}>
              <Ionicons name="bulb" size={20} color="#F9C784" />
              <Text style={styles.exerciseTitle}>{t('suggestedExercise')}</Text>
            </View>
            <Text style={styles.exerciseContent}>{entry.ai_exercise}</Text>
          </View>
        )}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#8b9dc3',
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2a3142',
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  date: {
    fontSize: 14,
    color: '#7c9a92',
    fontWeight: '500',
    textTransform: 'capitalize',
    marginBottom: 16,
  },
  feelingsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  feelingChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  feelingText: {
    fontSize: 14,
    color: '#1a1f2e',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8b9dc3',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 16,
    color: '#e8eaf6',
    lineHeight: 24,
  },
  reflectionSection: {
    backgroundColor: '#252b3d',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  reflectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reflectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e8eaf6',
    marginLeft: 8,
  },
  reflectionContent: {
    fontSize: 15,
    color: '#c5cae9',
    lineHeight: 24,
  },
  exerciseSection: {
    backgroundColor: 'rgba(249, 199, 132, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(249, 199, 132, 0.3)',
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F9C784',
    marginLeft: 8,
  },
  exerciseContent: {
    fontSize: 15,
    color: '#e8eaf6',
    lineHeight: 22,
  },
});
