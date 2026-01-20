import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { useLanguage } from '../../src/context/LanguageContext';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  ai_reflection?: string;
  created_at: string;
}

export default function NotesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useLocalAuth();
  const { language } = useLanguage();
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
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
        setEntries(data);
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

  const deleteEntry = async (entryId: string) => {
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
              const response = await fetch(`${BACKEND_URL}/api/diary/${entryId}`, {
                method: 'DELETE',
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              });
              if (response.ok) {
                setEntries((prev) => prev.filter((e) => e.entry_id !== entryId));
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

  const filteredEntries = entries.filter(
    (entry) =>
      entry.situation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.thoughts.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderEntry = ({ item }: { item: DiaryEntry }) => (
    <TouchableOpacity
      style={styles.entryCard}
      onPress={() => router.push(`/entry/${item.entry_id}`)}
      onLongPress={() => deleteEntry(item.entry_id)}
    >
      <View style={styles.entryHeader}>
        <Text style={styles.entryDate}>{formatDate(item.created_at)}</Text>
        <View style={styles.entryFeelings}>
          {item.feelings.slice(0, 4).map((f, i) => (
            <Text key={i} style={styles.feelingEmoji}>
              {getFeelingEmoji(f)}
            </Text>
          ))}
        </View>
      </View>
      <Text style={styles.entrySituation} numberOfLines={2}>
        {item.situation}
      </Text>
      <Text style={styles.entryThoughts} numberOfLines={2}>
        {item.thoughts}
      </Text>
      {item.ai_reflection && (
        <View style={styles.hasReflection}>
          <Ionicons name="sparkles" size={12} color="#7c9a92" />
          <Text style={styles.hasReflectionText}>AI Reflection</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('myNotes')}</Text>
        <Text style={styles.subtitle}>
          {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#8b9dc3" />
        <TextInput
          style={styles.searchInput}
          placeholder={t('searchEntries')}
          placeholderTextColor="#6b7a99"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#8b9dc3" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredEntries}
        keyExtractor={(item) => item.entry_id}
        renderItem={renderEntry}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor="#7c9a92"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={48} color="#6b7a99" />
            <Text style={styles.emptyText}>
              {searchQuery ? t('noMatchingEntries') : t('noEntriesYet')}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1f2e',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e8eaf6',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8b9dc3',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252b3d',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#e8eaf6',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
    marginBottom: 12,
  },
  entryDate: {
    fontSize: 12,
    color: '#7c9a92',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  entryFeelings: {
    flexDirection: 'row',
  },
  feelingEmoji: {
    fontSize: 16,
    marginLeft: 4,
  },
  entrySituation: {
    fontSize: 16,
    color: '#e8eaf6',
    fontWeight: '500',
    lineHeight: 22,
    marginBottom: 8,
  },
  entryThoughts: {
    fontSize: 14,
    color: '#8b9dc3',
    lineHeight: 20,
  },
  hasReflection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#363f5a',
  },
  hasReflectionText: {
    fontSize: 12,
    color: '#7c9a92',
    marginLeft: 6,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#8b9dc3',
    marginTop: 16,
  },
});
