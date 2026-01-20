import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  RefreshControl,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { colors, typography, spacing, borderRadius } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface LifeAreaQuestion {
  id: string;
  type: 'select' | 'text' | 'yesno' | 'conditional-text';
  label: string;
  options?: string[];
  placeholder?: string;
  dependsOn?: string; // For conditional questions
  dependsOnValue?: string;
}

interface LifeArea {
  id: string;
  key: string;
  icon: string;
  color: string;
  questions: LifeAreaQuestion[];
}

const LIFE_AREAS: LifeArea[] = [
  { 
    id: 'work', 
    key: 'work', 
    icon: 'briefcase-outline', 
    color: colors.accent.primary,
    questions: [
      { id: 'status', type: 'select', label: 'Status', options: ['Fast ansatt', 'Deltidsansatt', 'Frilanser', 'Student', 'Arbeidssøkende', 'Permittert', 'Pensjonist', 'Annet'] },
      { id: 'workplace', type: 'text', label: 'Hvor jobber du?', placeholder: 'Skriv arbeidssted...' },
      { id: 'satisfied', type: 'yesno', label: 'Er du fornøyd med din karrieresituasjon?' },
      { id: 'goals', type: 'conditional-text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...', dependsOn: 'satisfied' },
    ]
  },
  { 
    id: 'relationships', 
    key: 'relationships', 
    icon: 'heart-outline', 
    color: colors.feelings.anxious,
    questions: [
      { id: 'status', type: 'select', label: 'Samlivsstatus', options: ['Singel', 'I et forhold', 'Samboer', 'Gift', 'Forlovet', 'Skilt', 'Enke/Enkemann', 'Det er komplisert'] },
      { id: 'living', type: 'select', label: 'Bosituasjon', options: ['Bor alene', 'Bor med partner', 'Bor med familie', 'Bor med venner', 'Bor med foreldre', 'Annet'] },
      { id: 'satisfied', type: 'yesno', label: 'Er du fornøyd med dine nære relasjoner?' },
      { id: 'goals', type: 'conditional-text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...', dependsOn: 'satisfied' },
    ]
  },
  { 
    id: 'health', 
    key: 'health', 
    icon: 'fitness-outline', 
    color: colors.feelings.grateful,
    questions: [
      { id: 'physical', type: 'select', label: 'Fysisk helse', options: ['Veldig god', 'God', 'Middels', 'Kunne vært bedre', 'Sliter'] },
      { id: 'exercise', type: 'select', label: 'Treningsvaner', options: ['Trener daglig', 'Trener flere ganger i uken', 'Trener ukentlig', 'Trener av og til', 'Trener sjelden', 'Trener ikke'] },
      { id: 'sleep', type: 'select', label: 'Søvnkvalitet', options: ['Sover veldig godt', 'Sover godt', 'Sover ok', 'Sover dårlig', 'Sliter med søvn'] },
      { id: 'goals', type: 'text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...' },
    ]
  },
  { 
    id: 'finances', 
    key: 'finances', 
    icon: 'wallet-outline', 
    color: colors.accent.warm,
    questions: [
      { id: 'situation', type: 'select', label: 'Økonomisk situasjon', options: ['Veldig god', 'God', 'Stabil', 'Stramt', 'Vanskelig'] },
      { id: 'saving', type: 'yesno', label: 'Sparer du penger regelmessig?' },
      { id: 'debt', type: 'select', label: 'Gjeldssituasjon', options: ['Ingen gjeld', 'Kun boliglån', 'Har noe gjeld', 'Jobber med å betale ned', 'Sliter med gjeld'] },
      { id: 'goals', type: 'text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...' },
    ]
  },
  { 
    id: 'social', 
    key: 'social', 
    icon: 'people-outline', 
    color: colors.feelings.overwhelmed,
    questions: [
      { id: 'frequency', type: 'select', label: 'Hvor ofte møter du venner?', options: ['Flere ganger i uken', 'Ukentlig', 'Et par ganger i måneden', 'Månedlig', 'Sjelden'] },
      { id: 'quality', type: 'select', label: 'Kvalitet på vennskap', options: ['Har mange nære venner', 'Har noen gode venner', 'Har få men gode venner', 'Ønsker flere venner', 'Føler meg ensom'] },
      { id: 'satisfied', type: 'yesno', label: 'Er du fornøyd med ditt sosiale liv?' },
      { id: 'goals', type: 'conditional-text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...', dependsOn: 'satisfied' },
    ]
  },
  { 
    id: 'hobbies', 
    key: 'hobbies', 
    icon: 'game-controller-outline', 
    color: colors.feelings.happy,
    questions: [
      { id: 'time', type: 'select', label: 'Tid til hobbyer', options: ['Masse tid', 'Nok tid', 'Kunne hatt mer tid', 'Lite tid', 'Ingen tid'] },
      { id: 'activities', type: 'text', label: 'Hva liker du å gjøre på fritiden?', placeholder: 'F.eks. lese, trene, spille...' },
      { id: 'satisfied', type: 'yesno', label: 'Bruker du nok tid på ting du liker?' },
      { id: 'goals', type: 'text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...' },
    ]
  },
  { 
    id: 'spirituality', 
    key: 'spirituality', 
    icon: 'leaf-outline', 
    color: colors.feelings.content,
    questions: [
      { id: 'practice', type: 'select', label: 'Åndelig/meningsfull praksis', options: ['Meditasjon', 'Religion/tro', 'Yoga', 'Naturen', 'Kunst/kreativitet', 'Ingen spesiell', 'Annet'] },
      { id: 'frequency', type: 'select', label: 'Hvor ofte?', options: ['Daglig', 'Flere ganger i uken', 'Ukentlig', 'Av og til', 'Sjelden'] },
      { id: 'meaning', type: 'yesno', label: 'Føler du at livet har mening?' },
      { id: 'goals', type: 'text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...' },
    ]
  },
  { 
    id: 'personalGrowth', 
    key: 'personalGrowth', 
    icon: 'trending-up-outline', 
    color: colors.feelings.sad,
    questions: [
      { id: 'learning', type: 'select', label: 'Lærer du nye ting?', options: ['Ja, hele tiden', 'Ja, ofte', 'Av og til', 'Sjelden', 'Nei'] },
      { id: 'therapy', type: 'yesno', label: 'Går du i terapi eller coaching?' },
      { id: 'reading', type: 'select', label: 'Leser du bøker/artikler for selvutvikling?', options: ['Ja, regelmessig', 'Ja, av og til', 'Sjelden', 'Nei'] },
      { id: 'goals', type: 'text', label: 'Hvordan ser det ut på dette området i livet ditt om 5 år?', placeholder: 'Beskriv fremtiden din...' },
    ]
  },
];

export default function LifeScreen() {
  const { t } = useTranslation();
  const { user } = useLocalAuth();
  
  const [lifeEntries, setLifeEntries] = useState<Record<string, { entry: string; updated_at: string }>>({});
  const [selectedArea, setSelectedArea] = useState<LifeArea | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchLifeEntries();
    }, [token])
  );

  const fetchLifeEntries = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/life`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        const entriesMap: Record<string, { entry: string; updated_at: string }> = {};
        data.forEach((item: { area: string; entry: string; updated_at: string }) => {
          entriesMap[item.area] = { entry: item.entry, updated_at: item.updated_at };
        });
        setLifeEntries(entriesMap);
      }
    } catch (error) {
      console.log('Failed to fetch life entries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLifeEntries();
  };

  const openAreaModal = (area: LifeArea) => {
    setSelectedArea(area);
    // Parse existing entry to get answers
    const existingEntry = lifeEntries[area.id]?.entry || '';
    try {
      const parsed = JSON.parse(existingEntry);
      setAnswers(parsed);
    } catch {
      setAnswers({});
    }
    setModalVisible(true);
  };

  const updateAnswer = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const saveEntry = async () => {
    if (!selectedArea) return;
    
    const entryText = JSON.stringify(answers);
    
    setSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/life`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          area_id: selectedArea.id,
          entry: entryText,
        }),
      });
      
      if (response.ok) {
        setLifeEntries((prev) => ({
          ...prev,
          [selectedArea.id]: {
            entry: entryText,
            updated_at: new Date().toISOString(),
          },
        }));
        setModalVisible(false);
      }
    } catch (error) {
      console.log('Failed to save life entry:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
  };

  const getEntrySummary = (areaId: string) => {
    const entry = lifeEntries[areaId]?.entry;
    if (!entry) return null;
    
    try {
      const parsed = JSON.parse(entry);
      // Get first non-empty answer for summary
      const firstAnswer = Object.values(parsed).find(v => v && typeof v === 'string') as string;
      return firstAnswer || null;
    } catch {
      return entry.substring(0, 50);
    }
  };

  const renderQuestion = (question: LifeAreaQuestion) => {
    // Check if this question depends on another
    if (question.dependsOn) {
      const dependentValue = answers[question.dependsOn];
      if (dependentValue !== 'Nei' && question.dependsOnValue !== dependentValue) {
        // Only show conditional text when parent is "Nei" (not satisfied)
        if (question.type === 'conditional-text' && dependentValue !== 'Nei') {
          return null;
        }
      }
    }

    switch (question.type) {
      case 'select':
        return (
          <View key={question.id} style={styles.questionContainer}>
            <Text style={styles.questionLabel}>{question.label}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.optionsRow}>
                {question.options?.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionButton,
                      answers[question.id] === option && { 
                        backgroundColor: selectedArea?.color,
                        borderColor: selectedArea?.color,
                      }
                    ]}
                    onPress={() => {
                      // Toggle off if already selected, otherwise select
                      if (answers[question.id] === option) {
                        updateAnswer(question.id, '');
                      } else {
                        updateAnswer(question.id, option);
                      }
                    }}
                  >
                    <Text style={[
                      styles.optionText,
                      answers[question.id] === option && styles.optionTextSelected
                    ]}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        );

      case 'yesno':
        return (
          <View key={question.id} style={styles.questionContainer}>
            <Text style={styles.questionLabel}>{question.label}</Text>
            <View style={styles.yesNoRow}>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  answers[question.id] === 'Ja' && { 
                    backgroundColor: '#4CAF50',
                    borderColor: '#4CAF50',
                  }
                ]}
                onPress={() => {
                  // Toggle off if already selected
                  if (answers[question.id] === 'Ja') {
                    updateAnswer(question.id, '');
                  } else {
                    updateAnswer(question.id, 'Ja');
                  }
                }}
              >
                <Ionicons 
                  name="checkmark" 
                  size={20} 
                  color={answers[question.id] === 'Ja' ? '#FFF' : '#666'} 
                />
                <Text style={[
                  styles.yesNoText,
                  answers[question.id] === 'Ja' && styles.yesNoTextSelected
                ]}>Ja</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  answers[question.id] === 'Nei' && { 
                    backgroundColor: '#F44336',
                    borderColor: '#F44336',
                  }
                ]}
                onPress={() => {
                  // Toggle off if already selected
                  if (answers[question.id] === 'Nei') {
                    updateAnswer(question.id, '');
                  } else {
                    updateAnswer(question.id, 'Nei');
                  }
                }}
              >
                <Ionicons 
                  name="close" 
                  size={20} 
                  color={answers[question.id] === 'Nei' ? '#FFF' : '#666'} 
                />
                <Text style={[
                  styles.yesNoText,
                  answers[question.id] === 'Nei' && styles.yesNoTextSelected
                ]}>Nei</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'text':
      case 'conditional-text':
        return (
          <View key={question.id} style={styles.questionContainer}>
            <Text style={styles.questionLabel}>{question.label}</Text>
            <TextInput
              style={styles.textInput}
              placeholder={question.placeholder}
              placeholderTextColor="#999"
              value={answers[question.id] || ''}
              onChangeText={(text) => updateAnswer(question.id, text)}
              multiline
            />
          </View>
        );

      default:
        return null;
    }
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
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('lifeOverview')}</Text>
          <Text style={styles.subtitle}>{t('lifeSubtitle')}</Text>
        </View>

        {/* Life Areas Grid */}
        <View style={styles.areasGrid}>
          {LIFE_AREAS.map((area) => {
            const hasEntry = !!lifeEntries[area.id];
            const summary = getEntrySummary(area.id);
            return (
              <TouchableOpacity
                key={area.id}
                style={[styles.areaCard, hasEntry && styles.areaCardActive]}
                onPress={() => openAreaModal(area)}
                activeOpacity={0.9}
              >
                <View style={[styles.areaIcon, { backgroundColor: `${area.color}20` }]}>
                  <Ionicons name={area.icon as any} size={26} color={area.color} />
                </View>
                <Text style={styles.areaName}>{t(area.key)}</Text>
                {hasEntry ? (
                  <>
                    {summary && (
                      <Text style={styles.entrySummary} numberOfLines={1}>
                        {summary}
                      </Text>
                    )}
                    <Text style={styles.lastUpdated}>
                      {formatDate(lifeEntries[area.id].updated_at)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.notAnswered}>{t('notYetAnswered')}</Text>
                )}
                <View style={styles.updateButton}>
                  <Text style={[styles.updateButtonText, { color: area.color }]}>
                    {t('edit')}
                  </Text>
                  <Ionicons name="chevron-forward" size={14} color={area.color} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <SafeAreaView style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <View style={styles.modalTitleContainer}>
                {selectedArea && (
                  <View style={[styles.modalIcon, { backgroundColor: `${selectedArea.color}20` }]}>
                    <Ionicons
                      name={selectedArea.icon as any}
                      size={22}
                      color={selectedArea.color}
                    />
                  </View>
                )}
                <Text style={styles.modalTitle}>
                  {selectedArea ? t(selectedArea.key) : ''}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={saveEntry}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.saveButtonText}>{t('save')}</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Questions */}
            <ScrollView 
              style={styles.questionsScroll}
              contentContainerStyle={styles.questionsContent}
              showsVerticalScrollIndicator={false}
            >
              {selectedArea?.questions.map(renderQuestion)}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: 100,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
  },
  areasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  areaCard: {
    width: '48%',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  areaCardActive: {
    borderColor: colors.accent.primary,
    borderWidth: 2,
  },
  areaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  areaName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  entrySummary: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  lastUpdated: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginBottom: spacing.md,
  },
  notAnswered: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.md,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  updateButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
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
    fontWeight: typography.weights.semibold,
  },
  
  // Questions
  questionsScroll: {
    flex: 1,
  },
  questionsContent: {
    padding: spacing.base,
    paddingBottom: spacing.xl,
  },
  questionContainer: {
    marginBottom: spacing.lg,
  },
  questionLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  optionButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1.5,
    borderColor: colors.ui.border,
    backgroundColor: colors.background.secondary,
  },
  optionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
  },
  optionTextSelected: {
    color: '#FFF',
    fontWeight: typography.weights.semibold,
  },
  yesNoRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  yesNoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.base,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.ui.border,
    backgroundColor: colors.background.secondary,
    gap: spacing.xs,
  },
  yesNoText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
  },
  yesNoTextSelected: {
    color: '#FFF',
  },
  textInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.ui.border,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    minHeight: 80,
    textAlignVertical: 'top',
  },
});
