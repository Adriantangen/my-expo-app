import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const FEELINGS = [
  'happy', 'sad', 'anxious', 'angry', 'calm', 'frustrated',
  'grateful', 'lonely', 'hopeful', 'overwhelmed', 'content', 'confused',
];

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

export default function SessionScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { token } = useAuth();
  const { language } = useLanguage();

  const [step, setStep] = useState(1);
  const [howAreYou, setHowAreYou] = useState('');
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [thoughts, setThoughts] = useState('');
  const [bodySensations, setBodySensations] = useState('');
  const [whyFeelThisWay, setWhyFeelThisWay] = useState('');
  const [reflection, setReflection] = useState('');
  const [exercise, setExercise] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [entryId, setEntryId] = useState<string | null>(null);

  const totalSteps = 6;

  const toggleFeeling = (feeling: string) => {
    setSelectedFeelings((prev) =>
      prev.includes(feeling)
        ? prev.filter((f) => f !== feeling)
        : [...prev, feeling]
    );
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return howAreYou.trim().length > 0;
      case 2:
        return selectedFeelings.length > 0;
      case 3:
        return thoughts.trim().length > 0;
      case 4:
        return true; // Body sensations is optional
      case 5:
        return true; // Why feel this way is optional
      default:
        return true;
    }
  };

  const handleNext = async () => {
    if (step < 5) {
      setStep(step + 1);
    } else if (step === 5) {
      // Generate AI reflection
      setStep(6);
      await generateReflection();
    }
  };

  const generateReflection = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/ai/reflection`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          situation: howAreYou,
          feelings: selectedFeelings,
          thoughts,
          body_sensations: bodySensations || null,
          language,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setReflection(data.reflection);
      }

      // Generate exercise
      const exerciseResponse = await fetch(`${BACKEND_URL}/api/ai/exercise`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          situation: howAreYou,
          feelings: selectedFeelings,
          thoughts,
          language,
        }),
      });

      if (exerciseResponse.ok) {
        const data = await exerciseResponse.json();
        setExercise(data.exercise);
      }
    } catch (e) {
      console.log('Failed to generate reflection:', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Create diary entry
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          situation: howAreYou,
          feelings: selectedFeelings,
          thoughts,
          body_sensations: bodySensations || null,
          language,
        }),
      });

      if (response.ok) {
        const entry = await response.json();
        
        // Save AI content
        if (reflection || exercise) {
          await fetch(`${BACKEND_URL}/api/diary/${entry.entry_id}/ai`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              ai_reflection: reflection,
              ai_exercise: exercise,
            }),
          });
        }

        Alert.alert(t('entrySaved'), '', [
          {
            text: 'OK',
            onPress: () => {
              resetForm();
              router.replace('/(tabs)');
            },
          },
        ]);
      }
    } catch (e) {
      console.log('Failed to save entry:', e);
      Alert.alert(t('errorOccurred'), t('tryAgain'));
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setHowAreYou('');
    setSelectedFeelings([]);
    setThoughts('');
    setBodySensations('');
    setWhyFeelThisWay('');
    setReflection('');
    setExercise('');
    setEntryId(null);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('howAreYouToday')}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('howAreYouPlaceholder')}
              placeholderTextColor="#6b7a99"
              value={howAreYou}
              onChangeText={setHowAreYou}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
        );
      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whatDidYouFeel')}</Text>
            <Text style={styles.stepSubtext}>{t('selectAllThatApply')}</Text>
            <View style={styles.feelingsGrid}>
              {FEELINGS.map((feeling) => (
                <TouchableOpacity
                  key={feeling}
                  style={[
                    styles.feelingChip,
                    selectedFeelings.includes(feeling) && {
                      backgroundColor: FEELING_COLORS[feeling],
                      borderColor: FEELING_COLORS[feeling],
                    },
                  ]}
                  onPress={() => toggleFeeling(feeling)}
                >
                  <Text
                    style={[
                      styles.feelingText,
                      selectedFeelings.includes(feeling) && styles.feelingTextSelected,
                    ]}
                  >
                    {t(feeling)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whatThoughts')}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('whatThoughtsPlaceholder')}
              placeholderTextColor="#6b7a99"
              value={thoughts}
              onChangeText={setThoughts}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
        );
      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('bodyFeeling')}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('bodyFeelingPlaceholder')}
              placeholderTextColor="#6b7a99"
              value={bodySensations}
              onChangeText={setBodySensations}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        );
      case 5:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whyDoYouFeelThisWay')}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('whyDoYouFeelPlaceholder')}
              placeholderTextColor="#6b7a99"
              value={whyFeelThisWay}
              onChangeText={setWhyFeelThisWay}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
        );
      case 6:
        return (
          <ScrollView style={styles.reflectionScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.stepContent}>
              <Text style={styles.reflectionTitle}>{t('summary')}</Text>
              <Text style={styles.reflectionTitle}>{t('yourReflection')}</Text>
              {isGenerating && !reflection ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#7c9a92" />
                  <Text style={styles.loadingText}>{t('generatingReflection')}</Text>
                </View>
              ) : (
                <View style={styles.reflectionCard}>
                  <Text style={styles.reflectionText}>{reflection}</Text>
                </View>
              )}

              <Text style={styles.reflectionTitle}>{t('suggestedExercise')}</Text>
              {isGenerating && !exercise ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#7c9a92" />
                  <Text style={styles.loadingText}>{t('generatingExercise')}</Text>
                </View>
              ) : (
                <View style={styles.exerciseCard}>
                  <Ionicons name="bulb" size={24} color="#F9C784" />
                  <Text style={styles.exerciseText}>{exercise}</Text>
                </View>
              )}
            </View>
          </ScrollView>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => (step > 1 ? setStep(step - 1) : router.back())}
          >
            <Ionicons name="arrow-back" size={24} color="#e8eaf6" />
          </TouchableOpacity>
          <View style={styles.progress}>
            <Text style={styles.progressText}>
              {t('step')} {step} {t('of')} {totalSteps}
            </Text>
            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${(step / totalSteps) * 100}%` }]}
              />
            </View>
          </View>
          <View style={styles.placeholder} />
        </View>

        {renderStep()}

        <View style={styles.footer}>
          {step < 6 ? (
            <>
              {(step === 4 || step === 5) && (
                <TouchableOpacity
                  style={styles.skipButton}
                  onPress={handleNext}
                >
                  <Text style={styles.skipButtonText}>{t('skip')}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[
                  styles.nextButton,
                  !canProceed() && styles.nextButtonDisabled,
                ]}
                onPress={handleNext}
                disabled={!canProceed()}
              >
                <Text style={styles.nextButtonText}>{t('next')}</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.saveButton, (isSaving || isGenerating) && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isSaving || isGenerating}
            >
              {isSaving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={20} color="#fff" />
                  <Text style={styles.saveButtonText}>{t('saveEntry')}</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
    backgroundColor: colors.background.card,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progress: {
    flex: 1,
    alignItems: 'center',
  },
  progressText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  progressBar: {
    width: '80%',
    height: 4,
    backgroundColor: colors.ui.divider,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: 2,
  },
  placeholder: {
    width: 44,
  },
  stepContent: {
    flex: 1,
    padding: spacing.lg,
  },
  stepQuestion: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  stepSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  textArea: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
    minHeight: 150,
    textAlignVertical: 'top',
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    ...shadows.sm,
  },
  feelingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  feelingChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background.card,
    borderWidth: 2,
    borderColor: colors.ui.border,
    ...shadows.sm,
  },
  feelingText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.medium,
  },
  feelingTextSelected: {
    color: colors.text.primary,
    fontWeight: typography.weights.semibold,
  },
  reflectionScroll: {
    flex: 1,
  },
  reflectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.base,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: spacing['2xl'],
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  loadingText: {
    marginTop: spacing.md,
    color: colors.text.secondary,
    fontSize: typography.sizes.sm,
  },
  reflectionCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: colors.accent.primary,
    ...shadows.md,
  },
  reflectionText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  exerciseCard: {
    backgroundColor: colors.accent.warmLight,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.base,
  },
  exerciseText: {
    flex: 1,
    marginLeft: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    backgroundColor: colors.background.card,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    gap: spacing.md,
  },
  skipButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  skipButtonText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
});
    marginTop: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#252b3d',
    borderRadius: 12,
    marginBottom: 20,
  },
  loadingText: {
    marginTop: 12,
    color: '#8b9dc3',
    fontSize: 14,
  },
  reflectionCard: {
    backgroundColor: '#252b3d',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#363f5a',
    marginBottom: 20,
  },
  reflectionText: {
    fontSize: 15,
    color: '#c5cae9',
    lineHeight: 24,
  },
  exerciseCard: {
    backgroundColor: 'rgba(249, 199, 132, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(249, 199, 132, 0.3)',
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  exerciseText: {
    flex: 1,
    fontSize: 15,
    color: '#e8eaf6',
    lineHeight: 22,
    marginLeft: 12,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#2a3142',
  },
  skipButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginRight: 12,
  },
  skipButtonText: {
    color: '#8b9dc3',
    fontSize: 16,
    fontWeight: '500',
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7c9a92',
    borderRadius: 12,
    paddingVertical: 16,
  },
  nextButtonDisabled: {
    backgroundColor: '#4a5568',
    opacity: 0.5,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7c9a92',
    borderRadius: 12,
    paddingVertical: 16,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
