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
  Alert,
  Platform,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { translations } from '../../src/i18n/translations';

// Background options - same as home screen
const SEASONAL_BACKGROUNDS: Record<string, string> = {
  summer: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  spring: 'https://images.unsplash.com/photo-1617836250803-24873f080562?w=800&q=80',
  autumn: 'https://images.pexels.com/photos/34341456/pexels-photo-34341456.jpeg?w=800',
  winter: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  mountains: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
  forest: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
  ocean: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80',
  sunset: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&q=80',
  night: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?w=800&q=80',
  meadow: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80',
  lake: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80',
  clouds: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=800&q=80',
};

interface LifeAreaQuestion {
  id: string;
  type: 'select' | 'text' | 'yesno' | 'conditional-text';
  label: string;
  options?: string[];
  placeholder?: string;
  dependsOn?: string;
  dependsOnValue?: string;
}

interface LifeArea {
  id: string;
  key: string;
  icon: string;
  color: string;
  questions: LifeAreaQuestion[];
}

// Using translation keys instead of hardcoded strings
const LIFE_AREAS: LifeArea[] = [
  { 
    id: 'work', 
    key: 'work', 
    icon: 'briefcase-outline', 
    color: colors.accent.primary,
    questions: [
      { id: 'status', type: 'select', label: 'lifeStatus', options: ['workFullTime', 'workPartTime', 'workFreelance', 'workStudent', 'workJobSeeking', 'workFurloughed', 'workRetired', 'workOther'] },
      { id: 'workplace', type: 'text', label: 'lifeWorkplace', placeholder: 'lifeWorkplacePlaceholder' },
      { id: 'satisfied', type: 'yesno', label: 'workSatisfiedQuestion' },
      { id: 'goals', type: 'conditional-text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder', dependsOn: 'satisfied' },
    ]
  },
  { 
    id: 'relationships', 
    key: 'relationships', 
    icon: 'heart-outline', 
    color: colors.feelings.anxious,
    questions: [
      { id: 'status', type: 'select', label: 'relationStatusLabel', options: ['relationSingle', 'relationInRelationship', 'relationCohabiting', 'relationMarried', 'relationEngaged', 'relationDivorced', 'relationWidowed', 'relationComplicated'] },
      { id: 'living', type: 'select', label: 'livingSituationLabel', options: ['livingAlone', 'livingPartner', 'livingFamily', 'livingFriends', 'livingParents', 'workOther'] },
      { id: 'satisfied', type: 'yesno', label: 'relationSatisfiedQuestion' },
      { id: 'goals', type: 'conditional-text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder', dependsOn: 'satisfied' },
    ]
  },
  { 
    id: 'health', 
    key: 'health', 
    icon: 'fitness-outline', 
    color: colors.feelings.grateful,
    questions: [
      { id: 'physical', type: 'select', label: 'healthPhysicalLabel', options: ['healthVeryGood', 'healthGood', 'healthMedium', 'healthCouldBeBetter', 'healthStruggling'] },
      { id: 'exercise', type: 'select', label: 'healthExerciseLabel', options: ['exerciseDaily', 'exerciseMultipleWeek', 'exerciseWeekly', 'exerciseSometimes', 'exerciseRarely', 'exerciseNever'] },
      { id: 'sleep', type: 'select', label: 'healthSleepLabel', options: ['sleepVeryWell', 'sleepWell', 'sleepOk', 'sleepBadly', 'sleepStruggling'] },
      { id: 'goals', type: 'text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder' },
    ]
  },
  { 
    id: 'finances', 
    key: 'finances', 
    icon: 'wallet-outline', 
    color: colors.accent.warm,
    questions: [
      { id: 'situation', type: 'select', label: 'financeSituationLabel', options: ['financeVeryGood', 'financeGood', 'financeStable', 'financeTight', 'financeDifficult'] },
      { id: 'saving', type: 'yesno', label: 'financeSavingQuestion' },
      { id: 'debt', type: 'select', label: 'financeDebtLabel', options: ['debtNone', 'debtMortgageOnly', 'debtSome', 'debtPayingOff', 'debtStruggling'] },
      { id: 'goals', type: 'text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder' },
    ]
  },
  { 
    id: 'social', 
    key: 'social', 
    icon: 'people-outline', 
    color: colors.feelings.overwhelmed,
    questions: [
      { id: 'frequency', type: 'select', label: 'socialFrequencyLabel', options: ['socialMultipleWeek', 'socialWeekly', 'socialFewTimesMonth', 'socialMonthly', 'socialRarely'] },
      { id: 'quality', type: 'select', label: 'socialQualityLabel', options: ['friendsManyClose', 'friendsSomeGood', 'friendsFewGood', 'friendsWantMore', 'friendsLonely'] },
      { id: 'satisfied', type: 'yesno', label: 'socialSatisfiedQuestion' },
      { id: 'goals', type: 'conditional-text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder', dependsOn: 'satisfied' },
    ]
  },
  { 
    id: 'hobbies', 
    key: 'hobbies', 
    icon: 'game-controller-outline', 
    color: colors.feelings.happy,
    questions: [
      { id: 'time', type: 'select', label: 'hobbyTimeLabel', options: ['hobbyLotsTime', 'hobbyEnoughTime', 'hobbyMoreTime', 'hobbyLittleTime', 'hobbyNoTime'] },
      { id: 'activities', type: 'text', label: 'hobbyActivitiesQuestion', placeholder: 'hobbyActivitiesPlaceholder' },
      { id: 'satisfied', type: 'yesno', label: 'hobbyEnoughTimeQuestion' },
      { id: 'goals', type: 'text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder' },
    ]
  },
  { 
    id: 'spirituality', 
    key: 'spirituality', 
    icon: 'leaf-outline', 
    color: colors.feelings.content,
    questions: [
      { id: 'practice', type: 'select', label: 'spiritPracticeLabel', options: ['spiritMeditation', 'spiritReligion', 'spiritYoga', 'spiritNature', 'spiritArt', 'spiritNone', 'workOther'] },
      { id: 'frequency', type: 'select', label: 'spiritFrequencyQuestion', options: ['spiritDaily', 'spiritMultipleWeek', 'spiritWeekly', 'spiritSometimes', 'spiritRarely'] },
      { id: 'meaning', type: 'yesno', label: 'spiritMeaningQuestion' },
      { id: 'goals', type: 'text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder' },
    ]
  },
  { 
    id: 'personalGrowth', 
    key: 'personalGrowth', 
    icon: 'trending-up-outline', 
    color: colors.feelings.sad,
    questions: [
      { id: 'learning', type: 'select', label: 'growthLearningQuestion', options: ['growthAlways', 'growthOften', 'growthSometimes', 'growthRarely', 'growthNo'] },
      { id: 'therapy', type: 'yesno', label: 'growthTherapyQuestion' },
      { id: 'reading', type: 'select', label: 'growthReadingQuestion', options: ['growthReadRegularly', 'growthReadSometimes', 'growthRarely', 'growthNo'] },
      { id: 'goals', type: 'text', label: 'lifeFutureGoals', placeholder: 'lifeFuturePlaceholder' },
    ]
  },
];

// Local storage key for life entries
const LIFE_ENTRIES_KEY = 'mindary_life_entries';

export default function LifeScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { user } = useLocalAuth();

  // Helper function to get translation directly from translations object
  const getDirectTranslation = (key: string): string | undefined => {
    console.log('[getDirectTranslation] language:', language, 'key:', key);
    const langTranslations = translations[language as keyof typeof translations] || translations.no;
    const result = (langTranslations as any)[key];
    console.log('[getDirectTranslation] result:', result);
    return result;
  };
  
  const [lifeEntries, setLifeEntries] = useState<Record<string, { entry: string; updated_at: string }>>({});
  const [selectedArea, setSelectedArea] = useState<LifeArea | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<string>('summer');

  // Load background preference when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadBackgroundPreference = async () => {
        try {
          const saved = await AsyncStorage.getItem('backgroundSeason');
          if (saved) {
            setSelectedSeason(saved);
          }
        } catch (error) {
          console.log('Error loading background preference');
        }
      };
      loadBackgroundPreference();
      fetchLifeEntries();
    }, [])
  );

  // Get current background URL
  const currentBackground = SEASONAL_BACKGROUNDS[selectedSeason] || SEASONAL_BACKGROUNDS.summer;

  const fetchLifeEntries = async () => {
    try {
      const events = await LocalStorage.getLifeEvents();
      const entriesMap: Record<string, { entry: string; updated_at: string }> = {};
      events.forEach((item) => {
        entriesMap[item.category] = { entry: item.description || '', updated_at: item.date };
      });
      setLifeEntries(entriesMap);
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
      // Save to local storage
      const event: LocalStorage.LocalLifeEvent = {
        id: selectedArea.id,
        title: t(selectedArea.key) || selectedArea.key,
        description: entryText,
        date: new Date().toISOString(),
        category: selectedArea.id,
        importance: 5,
        createdAt: new Date().toISOString(),
      };
      
      await LocalStorage.saveLifeEvent(event);
      
      setLifeEntries((prev) => ({
        ...prev,
        [selectedArea.id]: {
          entry: entryText,
          updated_at: new Date().toISOString(),
        },
      }));
      setModalVisible(false);
      
      if (Platform.OS === 'web') {
        // Silent save on web
      } else {
        // Could show a brief toast
      }
    } catch (error) {
      console.log('Failed to save life entry:', error);
      Alert.alert('Feil', 'Kunne ikke lagre. Prøv igjen.');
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
      
      // Get the first question's answer
      const entries = Object.entries(parsed);
      if (entries.length === 0) return null;
      
      const [questionId, answerKey] = entries[0];
      if (!answerKey || typeof answerKey !== 'string') return null;
      
      // Get translation directly from translations object
      const translated = getDirectTranslation(answerKey);
      
      if (translated) {
        return translated;
      }
      
      // Fallback - make the key readable
      return answerKey
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/^./, str => str.toUpperCase())
        .trim();
    } catch (e) {
      return entry.substring(0, 50);
    }
  };

  const renderQuestion = (question: LifeAreaQuestion) => {
    // Use translated 'yes' and 'no' values for comparison
    const yesValue = t('lifeYes') || 'Yes';
    const noValue = t('lifeNo') || 'No';
    
    if (question.dependsOn) {
      const dependentValue = answers[question.dependsOn];
      if (dependentValue !== noValue && question.dependsOnValue !== dependentValue) {
        if (question.type === 'conditional-text' && dependentValue !== noValue) {
          return null;
        }
      }
    }

    switch (question.type) {
      case 'select':
        return (
          <View key={question.id} style={styles.questionContainer}>
            <Text style={styles.questionLabel}>{t(question.label) || question.label}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.optionsRow}>
                {question.options?.map((optionKey) => {
                  const optionLabel = t(optionKey) || optionKey;
                  return (
                    <TouchableOpacity
                      key={optionKey}
                      style={[
                        styles.optionButton,
                        answers[question.id] === optionKey && { 
                          backgroundColor: selectedArea?.color,
                          borderColor: selectedArea?.color,
                        }
                      ]}
                      onPress={() => {
                        if (answers[question.id] === optionKey) {
                          updateAnswer(question.id, '');
                        } else {
                          updateAnswer(question.id, optionKey);
                        }
                      }}
                    >
                      <Text style={[
                        styles.optionText,
                        answers[question.id] === optionKey && styles.optionTextSelected
                      ]}>
                        {optionLabel}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        );

      case 'yesno':
        return (
          <View key={question.id} style={styles.questionContainer}>
            <Text style={styles.questionLabel}>{t(question.label) || question.label}</Text>
            <View style={styles.yesNoRow}>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  answers[question.id] === 'yes' && { 
                    backgroundColor: '#4CAF50',
                    borderColor: '#4CAF50',
                  }
                ]}
                onPress={() => {
                  if (answers[question.id] === 'yes') {
                    updateAnswer(question.id, '');
                  } else {
                    updateAnswer(question.id, 'yes');
                  }
                }}
              >
                <Ionicons 
                  name="checkmark" 
                  size={20} 
                  color={answers[question.id] === 'yes' ? '#FFF' : '#666'} 
                />
                <Text style={[
                  styles.yesNoText,
                  answers[question.id] === 'yes' && styles.yesNoTextSelected
                ]}>{yesValue}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.yesNoButton,
                  answers[question.id] === 'no' && { 
                    backgroundColor: '#F44336',
                    borderColor: '#F44336',
                  }
                ]}
                onPress={() => {
                  if (answers[question.id] === 'no') {
                    updateAnswer(question.id, '');
                  } else {
                    updateAnswer(question.id, 'no');
                  }
                }}
              >
                <Ionicons 
                  name="close" 
                  size={20} 
                  color={answers[question.id] === 'no' ? '#FFF' : '#666'} 
                />
                <Text style={[
                  styles.yesNoText,
                  answers[question.id] === 'no' && styles.yesNoTextSelected
                ]}>{noValue}</Text>
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'text':
      case 'conditional-text':
        return (
          <View key={question.id} style={styles.questionContainer}>
            <Text style={styles.questionLabel}>{t(question.label) || question.label}</Text>
            <TextInput
              style={styles.textInput}
              placeholder={t(question.placeholder || '') || question.placeholder}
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
    <ImageBackground
      source={{ uri: currentBackground }}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <LinearGradient
        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.2)', 'rgba(255,255,255,0.6)']}
        locations={[0, 0.6, 1]}
        style={styles.gradientOverlay}
      >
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
              <Text style={styles.title}>{t('lifeOverview') || 'Livsområder'}</Text>
              <Text style={styles.subtitle}>{t('lifeSubtitle') || 'Hold oversikt over ulike områder i livet ditt'}</Text>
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
                    <Text style={styles.areaName}>{t(area.key) || area.key}</Text>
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
                      <Text style={styles.notAnswered}>{t('notYetAnswered') || 'Ikke besvart'}</Text>
                    )}
                    <View style={styles.updateButton}>
                      <Text style={[styles.updateButtonText, { color: area.color }]}>
                        {t('edit') || 'Rediger'}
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
                  {selectedArea ? (t(selectedArea.key) || selectedArea.key) : ''}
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
                  <Text style={styles.saveButtonText}>{t('save') || 'Lagre'}</Text>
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
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    flex: 1,
  },
  container: {
    flex: 1,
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
    fontWeight: typography.weights.bold as any,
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
    fontWeight: typography.weights.semibold as any,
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
    fontWeight: typography.weights.medium as any,
  },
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
    fontWeight: typography.weights.semibold as any,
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
    fontWeight: typography.weights.semibold as any,
  },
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
    fontWeight: typography.weights.medium as any,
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
    fontWeight: typography.weights.semibold as any,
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
    fontWeight: typography.weights.semibold as any,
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
