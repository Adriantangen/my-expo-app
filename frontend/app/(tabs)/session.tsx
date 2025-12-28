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
    backgroundColor: '#1a1f2e',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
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
  progress: {
    flex: 1,
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: '#8b9dc3',
    marginBottom: 8,
  },
  progressBar: {
    width: '80%',
    height: 4,
    backgroundColor: '#2a3142',
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7c9a92',
    borderRadius: 2,
  },
  placeholder: {
    width: 44,
  },
  stepContent: {
    flex: 1,
    padding: 20,
  },
  stepQuestion: {
    fontSize: 22,
    fontWeight: '600',
    color: '#e8eaf6',
    marginBottom: 8,
  },
  stepSubtext: {
    fontSize: 14,
    color: '#8b9dc3',
    marginBottom: 20,
  },
  textArea: {
    backgroundColor: '#252b3d',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#e8eaf6',
    borderWidth: 1,
    borderColor: '#363f5a',
    minHeight: 150,
    textAlignVertical: 'top',
  },
  feelingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  feelingChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#252b3d',
    borderWidth: 1,
    borderColor: '#363f5a',
    marginRight: 8,
    marginBottom: 12,
  },
  feelingText: {
    fontSize: 14,
    color: '#c5cae9',
  },
  feelingTextSelected: {
    color: '#1a1f2e',
    fontWeight: '600',
  },
  reflectionScroll: {
    flex: 1,
  },
  reflectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e8eaf6',
    marginBottom: 12,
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
