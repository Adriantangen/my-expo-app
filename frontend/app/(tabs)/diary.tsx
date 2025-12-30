import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';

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

// Cozy mood icons with warm colors
const MOOD_OPTIONS = [
  { id: 'great', emoji: '😊', color: '#98D8AA', label: 'great' },
  { id: 'good', emoji: '🙂', color: '#A8D8EA', label: 'good' },
  { id: 'okay', emoji: '😐', color: '#F9E79F', label: 'okay' },
  { id: 'notGreat', emoji: '😔', color: '#D4A5A5', label: 'notGreat' },
  { id: 'difficult', emoji: '😢', color: '#B8B8D1', label: 'difficult' },
];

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
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { token } = useAuth();
  
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showQuickEntry, setShowQuickEntry] = useState(false);
  const [quickText, setQuickText] = useState('');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
    const lang = i18n.language || 'no';
    const locale = lang === 'no' ? 'no-NO' : lang;
    return {
      day: date.getDate(),
      weekday: date.toLocaleDateString(locale, { weekday: 'short' }),
      month: date.toLocaleDateString(locale, { month: 'short' }),
      year: date.getFullYear(),
      time: date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }),
      full: date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' }),
    };
  };

  const getMoodEmoji = (feelings: string[]) => {
    if (feelings.includes('happy') || feelings.includes('excited') || feelings.includes('grateful')) return '😊';
    if (feelings.includes('calm') || feelings.includes('content') || feelings.includes('peaceful')) return '🙂';
    if (feelings.includes('sad') || feelings.includes('lonely')) return '😔';
    if (feelings.includes('anxious') || feelings.includes('stressed') || feelings.includes('overwhelmed')) return '😰';
    if (feelings.includes('angry') || feelings.includes('frustrated')) return '😤';
    return '📝';
  };

  const saveQuickEntry = async () => {
    if (!quickText.trim()) return;
    
    setSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          situation: quickText.trim(),
          feelings: selectedMood ? [selectedMood] : ['content'],
          thoughts: '',
          body_sensations: '',
        }),
      });
      
      if (response.ok) {
        setQuickText('');
        setSelectedMood(null);
        setShowQuickEntry(false);
        fetchEntries();
      }
    } catch (error) {
      console.log('Failed to save entry:', error);
    } finally {
      setSaving(false);
    }
  };

  const groupEntriesByMonth = () => {
    const groups: { [key: string]: DiaryEntry[] } = {};
    entries.forEach((entry) => {
      const date = new Date(entry.created_at);
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
      if (!groups[monthKey]) groups[monthKey] = [];
      groups[monthKey].push(entry);
    });
    return Object.entries(groups).map(([key, items]) => {
      const date = new Date(items[0].created_at);
      const lang = i18n.language || 'no';
      const locale = lang === 'no' ? 'no-NO' : lang;
      return {
        key,
        monthName: date.toLocaleDateString(locale, { month: 'long', year: 'numeric' }),
        entries: items,
      };
    });
  };

  const renderEntry = ({ item }: { item: DiaryEntry }) => {
    const dateInfo = formatDate(item.created_at);
    const moodEmoji = getMoodEmoji(item.feelings);
    
    return (
      <TouchableOpacity
        style={styles.entryCard}
        onPress={() => router.push(`/entry/${item.entry_id}`)}
        activeOpacity={0.7}
      >
        {/* Date ribbon */}
        <View style={styles.dateRibbon}>
          <Text style={styles.dateRibbonDay}>{dateInfo.day}</Text>
          <Text style={styles.dateRibbonWeekday}>{dateInfo.weekday}</Text>
        </View>
        
        {/* Entry content */}
        <View style={styles.entryBody}>
          <View style={styles.entryHeader}>
            <Text style={styles.moodEmoji}>{moodEmoji}</Text>
            <Text style={styles.entryTime}>{dateInfo.time}</Text>
            {item.ai_reflection && (
              <View style={styles.aiIndicator}>
                <Ionicons name="sparkles" size={12} color={colors.accent.warm} />
              </View>
            )}
          </View>
          
          <Text style={styles.entryText} numberOfLines={3}>
            {item.situation}
          </Text>
          
          {item.feelings.length > 0 && (
            <View style={styles.feelingsPreview}>
              {item.feelings.slice(0, 3).map((feeling, index) => (
                <View
                  key={index}
                  style={[styles.feelingDot, { backgroundColor: FEELING_COLORS[feeling] || colors.accent.secondary }]}
                />
              ))}
            </View>
          )}
        </View>
        
        <View style={styles.entryArrow}>
          <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
        </View>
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

  const groupedEntries = groupEntriesByMonth();

  return (
    <SafeAreaView style={styles.container}>
      {/* Cozy Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>📔 {t('diary')}</Text>
            <Text style={styles.subtitle}>{t('diarySubtitle') || 'Dine tanker og refleksjoner'}</Text>
          </View>
          <View style={styles.headerStats}>
            <Text style={styles.statsNumber}>{entries.length}</Text>
            <Text style={styles.statsLabel}>{t('entries') || 'innlegg'}</Text>
          </View>
        </View>
      </View>

      {entries.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyEmoji}>📖</Text>
          </View>
          <Text style={styles.emptyTitle}>{t('noDiaryEntries')}</Text>
          <Text style={styles.emptySubtitle}>{t('startWritingToday') || 'Begynn å skrive i dag'}</Text>
          <TouchableOpacity
            style={styles.startButton}
            onPress={() => setShowQuickEntry(true)}
          >
            <Ionicons name="pencil" size={20} color={colors.text.inverse} />
            <Text style={styles.startButtonText}>{t('writeNow') || 'Skriv nå'}</Text>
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
          ListHeaderComponent={
            <TouchableOpacity
              style={styles.quickWritePrompt}
              onPress={() => setShowQuickEntry(true)}
            >
              <Text style={styles.quickWriteEmoji}>✨</Text>
              <Text style={styles.quickWriteText}>{t('howAreYouToday') || 'Hvordan har du det i dag?'}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.accent.primary} />
            </TouchableOpacity>
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowQuickEntry(true)}
        activeOpacity={0.9}
      >
        <Ionicons name="pencil" size={24} color={colors.text.inverse} />
      </TouchableOpacity>

      {/* Quick Entry Modal */}
      <Modal
        visible={showQuickEntry}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowQuickEntry(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <SafeAreaView style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowQuickEntry(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('newEntry') || 'Nytt innlegg'}</Text>
              <TouchableOpacity 
                onPress={saveQuickEntry}
                disabled={!quickText.trim() || saving}
                style={[styles.saveButton, (!quickText.trim() || saving) && styles.saveButtonDisabled]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.saveButtonText}>{t('save') || 'Lagre'}</Text>
                )}
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Date display */}
              <View style={styles.todayHeader}>
                <Text style={styles.todayEmoji}>📅</Text>
                <Text style={styles.todayText}>
                  {new Date().toLocaleDateString(i18n.language === 'no' ? 'no-NO' : i18n.language, { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'long' 
                  })}
                </Text>
              </View>

              {/* Mood selector */}
              <Text style={styles.sectionLabel}>{t('howDoYouFeel') || 'Hvordan føler du deg?'}</Text>
              <View style={styles.moodSelector}>
                {MOOD_OPTIONS.map((mood) => (
                  <TouchableOpacity
                    key={mood.id}
                    style={[
                      styles.moodOption,
                      selectedMood === mood.id && { backgroundColor: mood.color },
                    ]}
                    onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                  >
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                    <Text style={[
                      styles.moodLabel,
                      selectedMood === mood.id && styles.moodLabelSelected,
                    ]}>
                      {t(mood.label) || mood.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Text input */}
              <Text style={styles.sectionLabel}>{t('writeYourThoughts') || 'Skriv dine tanker'}</Text>
              <View style={styles.textInputContainer}>
                <TextInput
                  style={styles.diaryInput}
                  placeholder={t('whatOnYourMind') || 'Hva tenker du på i dag?'}
                  placeholderTextColor={colors.text.tertiary}
                  multiline
                  value={quickText}
                  onChangeText={setQuickText}
                  textAlignVertical="top"
                />
              </View>

              {/* Deep reflection option */}
              <TouchableOpacity
                style={styles.deepReflectionButton}
                onPress={() => {
                  setShowQuickEntry(false);
                  router.push('/(tabs)/session');
                }}
              >
                <Ionicons name="sparkles-outline" size={20} color={colors.accent.primary} />
                <View style={styles.deepReflectionText}>
                  <Text style={styles.deepReflectionTitle}>{t('wantDeeper') || 'Ønsker du en dypere refleksjon?'}</Text>
                  <Text style={styles.deepReflectionSubtitle}>{t('guidedSession') || 'Start en veiledet økt'}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
              </TouchableOpacity>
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
    backgroundColor: '#FDF8F3', // Warm paper-like background
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.md,
    backgroundColor: '#FDF8F3',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    fontFamily: fontFamilies.headingBold,
    color: '#5D4E37', // Warm brown
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: '#8B7355',
    fontFamily: fontFamilies.bodyRegular,
  },
  headerStats: {
    alignItems: 'center',
    backgroundColor: '#F5EDE4',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
  },
  statsNumber: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: '#5D4E37',
  },
  statsLabel: {
    fontSize: typography.sizes.xs,
    color: '#8B7355',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  quickWritePrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9F0',
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#E8DFD5',
    borderStyle: 'dashed',
  },
  quickWriteEmoji: {
    fontSize: 24,
    marginRight: spacing.sm,
  },
  quickWriteText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: '#8B7355',
    fontStyle: 'italic',
  },
  entryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFDFB',
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F0E6DC',
    ...shadows.sm,
  },
  dateRibbon: {
    width: 50,
    backgroundColor: '#E8DFD5',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  dateRibbonDay: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: '#5D4E37',
  },
  dateRibbonWeekday: {
    fontSize: typography.sizes.xs,
    color: '#8B7355',
    textTransform: 'uppercase',
  },
  entryBody: {
    flex: 1,
    padding: spacing.md,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  moodEmoji: {
    fontSize: 18,
    marginRight: spacing.sm,
  },
  entryTime: {
    fontSize: typography.sizes.xs,
    color: '#8B7355',
    flex: 1,
  },
  aiIndicator: {
    backgroundColor: '#FFF3E0',
    padding: spacing.xs,
    borderRadius: borderRadius.full,
  },
  entryText: {
    fontSize: typography.sizes.sm,
    color: '#5D4E37',
    lineHeight: 20,
    fontFamily: fontFamilies.bodyRegular,
  },
  feelingsPreview: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  feelingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  entryArrow: {
    justifyContent: 'center',
    paddingRight: spacing.md,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyIcon: {
    marginBottom: spacing.lg,
  },
  emptyEmoji: {
    fontSize: 64,
  },
  emptyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: '#5D4E37',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: typography.sizes.sm,
    color: '#8B7355',
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    gap: spacing.sm,
    ...shadows.md,
  },
  startButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#C4A77D', // Warm golden brown
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#FDF8F3',
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD5',
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: '#5D4E37',
  },
  saveButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    minWidth: 70,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: colors.text.inverse,
    fontWeight: typography.weights.semibold as any,
    fontSize: typography.sizes.sm,
  },
  modalScroll: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  todayEmoji: {
    fontSize: 24,
  },
  todayText: {
    fontSize: typography.sizes.base,
    color: '#5D4E37',
    fontWeight: typography.weights.medium as any,
    textTransform: 'capitalize',
  },
  sectionLabel: {
    fontSize: typography.sizes.sm,
    color: '#8B7355',
    marginBottom: spacing.sm,
    fontWeight: typography.weights.medium as any,
  },
  moodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  moodOption: {
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.lg,
    backgroundColor: '#F5EDE4',
    flex: 1,
  },
  moodLabel: {
    fontSize: typography.sizes.xs,
    color: '#8B7355',
    marginTop: spacing.xs,
  },
  moodLabelSelected: {
    color: '#5D4E37',
    fontWeight: typography.weights.semibold as any,
  },
  textInputContainer: {
    backgroundColor: '#FFFDFB',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: '#E8DFD5',
    marginBottom: spacing.xl,
  },
  diaryInput: {
    minHeight: 200,
    padding: spacing.md,
    fontSize: typography.sizes.base,
    color: '#5D4E37',
    fontFamily: fontFamilies.bodyRegular,
    lineHeight: 24,
  },
  deepReflectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5EDE4',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  deepReflectionText: {
    flex: 1,
  },
  deepReflectionTitle: {
    fontSize: typography.sizes.sm,
    color: '#5D4E37',
    fontWeight: typography.weights.medium as any,
  },
  deepReflectionSubtitle: {
    fontSize: typography.sizes.xs,
    color: '#8B7355',
  },
});
