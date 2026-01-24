import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import { 
  getReflectionResponses, 
  getReflectionExercises,
  ReflectionExercise
} from '../../src/data/reflectionData';

// Feelings list (kept locally for display purposes)
// Følelser organisert etter kategorier for god psykisk helse
const FEELINGS = [
  // Positive følelser
  'happy', 'grateful', 'hopeful', 'calm', 'content', 'excited', 'proud', 'loved', 'relieved', 'peaceful',
  'inspired', 'curious', 'energized', 'connected', 'confident',
  // Utfordrende følelser (normale menneskelige følelser)
  'sad', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable',
  // Nøytrale/Kroppslige tilstander  
  'tired', 'restless', 'unfocused', 'drained', 'sensitive', 'reflective',
];

const FEELING_COLORS: Record<string, string> = {
  // Positive - varme og lyse farger
  happy: '#FFD93D', grateful: '#98D8AA', hopeful: '#F9C784', calm: '#7c9a92',
  content: '#88C9A1', excited: '#FFB347', proud: '#DDA0DD', loved: '#FFB6C1',
  relieved: '#98FB98', peaceful: '#B0E0E6', inspired: '#87CEEB', curious: '#DDA0DD',
  energized: '#FF6B6B', connected: '#FF8FAB', confident: '#4ECDC4',
  // Utfordrende - dempede farger
  sad: '#6B8E9F', worried: '#B8A9C9', frustrated: '#D4A574', lonely: '#A394B8', 
  overwhelmed: '#9B7EBD', confused: '#B4A5C9', irritated: '#E8A87C', 
  disappointed: '#BC8F8F', vulnerable: '#D5B4B4',
  // Nøytrale - grå/beige toner
  tired: '#A9A9A9', restless: '#C4B39A', unfocused: '#C0C0C0', 
  drained: '#B0B0B0', sensitive: '#D4C4B0', reflective: '#A8BDB9',
};

// Get reflection based on feelings (with randomness for variety)
// Now uses the large multilingual dataset from reflectionData.ts
// Returns multiple paragraphs for richer, longer reflections
const getReflectionForFeelings = (feelings: string[], lang: string): string => {
  const responses = getReflectionResponses(lang);
  const today = new Date().toDateString();
  const feelingKey = feelings.sort().join('-');
  
  // Get 2-3 different reflections and combine them
  const reflections: string[] = [];
  for (let i = 0; i < 3; i++) {
    const seed = today + feelingKey + i.toString() + Math.random().toString();
    let hash = 0;
    for (let j = 0; j < seed.length; j++) {
      hash = ((hash << 5) - hash) + seed.charCodeAt(j);
      hash = hash & hash;
    }
    const index = Math.abs(hash) % responses.length;
    const reflection = responses[index];
    // Avoid duplicates
    if (!reflections.includes(reflection)) {
      reflections.push(reflection);
    }
  }
  
  // Add a personalized closing based on feelings
  const hasPositive = feelings.some(f => 
    ['happy', 'grateful', 'hopeful', 'calm', 'content', 'excited', 'proud', 'loved', 'relieved', 'peaceful', 'inspired', 'confident'].includes(f)
  );
  const hasChallenging = feelings.some(f => 
    ['sad', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable'].includes(f)
  );
  
  let closing = '';
  if (lang === 'no' || lang === 'nb' || lang === 'nn') {
    if (hasPositive && !hasChallenging) {
      closing = '\n\nDet er fint å se at du har positive følelser i dag. Hold fast ved dem og la dem gi deg styrke videre.';
    } else if (hasChallenging && !hasPositive) {
      closing = '\n\nDet er helt normalt å ha utfordrende følelser. Husk at dette er midlertidig, og at du fortjener omsorg og forståelse - både fra andre og fra deg selv.';
    } else if (hasPositive && hasChallenging) {
      closing = '\n\nDu opplever en blanding av følelser, og det er helt menneskelig. La de positive følelsene gi deg styrke, mens du anerkjenner de utfordrende uten å dømme dem.';
    } else {
      closing = '\n\nTa med deg denne refleksjonen videre i dagen, og vær snill mot deg selv.';
    }
  } else {
    if (hasPositive && !hasChallenging) {
      closing = '\n\nIt\'s wonderful to see you experiencing positive emotions today. Hold onto them and let them give you strength.';
    } else if (hasChallenging && !hasPositive) {
      closing = '\n\nIt\'s completely normal to have challenging feelings. Remember this is temporary, and you deserve care and understanding - from others and from yourself.';
    } else if (hasPositive && hasChallenging) {
      closing = '\n\nYou\'re experiencing a mix of emotions, and that\'s completely human. Let the positive feelings give you strength while acknowledging the challenging ones without judgment.';
    } else {
      closing = '\n\nCarry this reflection with you through the day, and be kind to yourself.';
    }
  }
  
  return reflections.join('\n\n') + closing;
};

// Get exercise based on feelings
// Now uses the large multilingual dataset from reflectionData.ts
const getExerciseForFeelings = (feelings: string[], lang: string): ReflectionExercise => {
  const allExercises = getReflectionExercises(lang);
  const hasChallengingFeelings = feelings.some(f => 
    ['sad', 'worried', 'frustrated', 'lonely', 'overwhelmed', 'confused', 'irritated', 'disappointed', 'vulnerable', 'tired', 'drained'].includes(f)
  );
  
  // Filter exercises based on mood - prefer calming exercises for challenging emotions
  let suitableExercises = allExercises;
  if (hasChallengingFeelings) {
    // Prioritize calming exercises: breathing, grounding, emotional categories
    const calmingCategories = ['pust', 'breathing', 'atmung', 'respiration', 'respiración', 'andning', 'vejrtrækning', 
                               'grounding', 'erdung', 'ancrage', 'anclaje', 'jordning',
                               'emosjonell', 'emotional', 'émotionnel', 'emocional', 'emotionell', 'emotionel'];
    const calmingExercises = allExercises.filter(ex => 
      calmingCategories.some(cat => ex.category?.toLowerCase().includes(cat))
    );
    if (calmingExercises.length > 0) {
      suitableExercises = calmingExercises;
    }
  }
  
  const today = new Date().toDateString();
  const feelingKey = feelings.sort().join('-');
  const seed = today + feelingKey + 'exercise' + Math.random().toString();
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  const index = Math.abs(hash) % suitableExercises.length;
  return suitableExercises[index];
};

export default function SessionScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useLocalAuth();
  const { language } = useLanguage();

  const [step, setStep] = useState(1);
  const [moodRating, setMoodRating] = useState<number>(5); // 1-10 scale
  const [moodHistory, setMoodHistory] = useState<{ date: string; rating: number }[]>([]);
  const [howAreYou, setHowAreYou] = useState('');
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [thoughts, setThoughts] = useState('');
  const [bodySensations, setBodySensations] = useState('');
  const [whyFeelThisWay, setWhyFeelThisWay] = useState('');
  const [gratitude, setGratitude] = useState(''); // Ny: takknemlighet
  const [todayHighlight, setTodayHighlight] = useState(''); // Ny: dagens høydepunkt
  const [reflection, setReflection] = useState('');
  const [exercise, setExercise] = useState<ReflectionExercise | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const totalSteps = 8; // Økt fra 6 til 8 med nye spørsmål
  const screenWidth = Dimensions.get('window').width;

  // Load mood history on mount
  useEffect(() => {
    loadMoodHistory();
  }, []);

  const loadMoodHistory = async () => {
    const history = await LocalStorage.getMoodHistoryForChart();
    setMoodHistory(history);
  };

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
        return moodRating >= 1 && moodRating <= 10; // Mood rating is always valid
      case 2:
        return selectedFeelings.length > 0;
      case 3:
        return thoughts.trim().length > 0;
      case 4:
        return true; // Kropp - valgfritt
      case 5:
        return true; // Hvorfor - valgfritt
      case 6:
        return true; // Takknemlighet - valgfritt
      case 7:
        return true; // Dagens høydepunkt - valgfritt
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (step < 7) {
      setStep(step + 1);
    } else if (step === 7) {
      // Generate local reflection and exercise based on language
      const newReflection = getReflectionForFeelings(selectedFeelings, language);
      const newExercise = getExerciseForFeelings(selectedFeelings, language);
      setReflection(newReflection);
      setExercise(newExercise);
      
      // Reload mood history to include any recent entries before showing chart
      loadMoodHistory();
      
      setStep(8);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Save mood rating to history
      const moodEntry: LocalStorage.MoodEntry = {
        id: LocalStorage.generateId(),
        date: new Date().toISOString(),
        rating: moodRating,
        createdAt: new Date().toISOString(),
      };
      await LocalStorage.saveMoodEntry(moodEntry);

      // Create daily reflection entry (separate from diary)
      const reflectionEntry: LocalStorage.DailyReflection = {
        id: LocalStorage.generateId(),
        date: new Date().toISOString(),
        category: 'daily',
        gratitude: gratitude.trim() || undefined,
        highlight: todayHighlight.trim() || undefined,
        responses: {
          moodRating: moodRating.toString(),
          howAreYou,
          feelings: selectedFeelings.join(', '),
          thoughts,
        },
        createdAt: new Date().toISOString(),
      };

      await LocalStorage.saveDailyReflection(reflectionEntry);

      if (Platform.OS === 'web') {
        window.alert('Refleksjon lagret!');
        resetForm();
        router.replace('/(tabs)');
      } else {
        Alert.alert(
          'Lagret!', 
          'Din daglige refleksjon er nå lagret.',
          [
            {
              text: 'OK',
              onPress: () => {
                resetForm();
                router.replace('/(tabs)');
              },
            },
          ]
        );
      }
    } catch (e) {
      console.log('Failed to save entry:', e);
      Alert.alert('Feil', 'Kunne ikke lagre. Prøv igjen.');
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setMoodRating(5);
    setHowAreYou('');
    setSelectedFeelings([]);
    setThoughts('');
    setBodySensations('');
    setWhyFeelThisWay('');
    setGratitude('');
    setTodayHighlight('');
    setReflection('');
    setExercise(null);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>På en skala fra 1-10, hvordan har du det i dag?</Text>
            <Text style={styles.stepSubtext}>1 = Veldig dårlig • 10 = Fantastisk</Text>
            
            {/* Mood Rating Display */}
            <View style={styles.moodDisplayContainer}>
              <Text style={styles.moodRatingNumber}>{moodRating}</Text>
              <Text style={styles.moodEmoji}>
                {moodRating <= 2 ? '😢' : 
                 moodRating <= 4 ? '😔' : 
                 moodRating <= 6 ? '😐' : 
                 moodRating <= 8 ? '🙂' : '😊'}
              </Text>
            </View>
            
            {/* Rating Buttons */}
            <View style={styles.ratingButtonsContainer}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.ratingButton,
                    moodRating === num && styles.ratingButtonSelected,
                    num <= 2 && styles.ratingButtonLow,
                    num >= 3 && num <= 4 && styles.ratingButtonMedLow,
                    num >= 5 && num <= 6 && styles.ratingButtonMed,
                    num >= 7 && num <= 8 && styles.ratingButtonMedHigh,
                    num >= 9 && styles.ratingButtonHigh,
                  ]}
                  onPress={() => setMoodRating(num)}
                >
                  <Text style={[
                    styles.ratingButtonText,
                    moodRating === num && styles.ratingButtonTextSelected
                  ]}>
                    {num}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            {/* Mood Description */}
            <View style={styles.moodDescriptionContainer}>
              <Text style={styles.moodDescription}>
                {moodRating <= 2 ? 'Det er helt greit å ha det vanskelig. Du er modig som er her.' : 
                 moodRating <= 4 ? 'Du er ikke alene. Små steg teller også.' : 
                 moodRating <= 6 ? 'En helt vanlig dag - det er også verdifullt.' : 
                 moodRating <= 8 ? 'Flott! Du har det bra i dag.' : 
                 'Fantastisk! Nyt denne gode følelsen.'}
              </Text>
            </View>
          </View>
        );
      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whatDidYouFeel') || 'Hva føler du?'}</Text>
            <Text style={styles.stepSubtext}>{t('selectAllThatApply') || 'Velg alle som passer'}</Text>
            <ScrollView style={styles.feelingsScroll} showsVerticalScrollIndicator={false}>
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
                      {t(feeling) || feeling}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        );
      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>{t('whatThoughts') || 'Hvilke tanker har du?'}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('whatThoughtsPlaceholder') || 'Beskriv tankene som går gjennom hodet ditt...'}
              placeholderTextColor={colors.text.tertiary}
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
            <Text style={styles.stepQuestion}>{t('bodyFeeling') || 'Hvordan kjennes kroppen din?'}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('bodyFeelingPlaceholder') || 'F.eks. spent i skuldrene, sommerfugler i magen...'}
              placeholderTextColor={colors.text.tertiary}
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
            <Text style={styles.stepQuestion}>{t('whyDoYouFeelThisWay') || 'Hvorfor tror du at du føler det slik?'}</Text>
            <TextInput
              style={styles.textArea}
              placeholder={t('whyDoYouFeelPlaceholder') || 'Reflekter over hva som kan ha utløst disse følelsene...'}
              placeholderTextColor={colors.text.tertiary}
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
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>🙏 Hva er du takknemlig for i dag?</Text>
            <Text style={styles.stepSubtext}>Selv små ting teller - et smil, en god kopp kaffe, eller bare at du puster.</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Skriv ned 1-3 ting du setter pris på akkurat nå..."
              placeholderTextColor={colors.text.tertiary}
              value={gratitude}
              onChangeText={setGratitude}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>
        );
      case 7:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepQuestion}>✨ Hva var dagens høydepunkt?</Text>
            <Text style={styles.stepSubtext}>Det kan være noe stort eller noe helt vanlig som ga deg glede.</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Beskriv et øyeblikk som gjorde dagen din litt bedre..."
              placeholderTextColor={colors.text.tertiary}
              value={todayHighlight}
              onChangeText={setTodayHighlight}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>
        );
      case 8:
        return (
          <ScrollView style={styles.reflectionScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.stepContent}>
              {/* Today's Mood Rating */}
              <Text style={styles.moodSectionTitle}>Hvordan du har det i dag</Text>
              <View style={styles.moodSummaryCard}>
                <Text style={styles.moodSummaryEmoji}>
                  {moodRating <= 2 ? '😢' : 
                   moodRating <= 4 ? '😔' : 
                   moodRating <= 6 ? '😐' : 
                   moodRating <= 8 ? '🙂' : '😊'}
                </Text>
                <Text style={styles.moodSummaryNumber}>{moodRating}/10</Text>
                <Text style={styles.moodSummaryDescription}>
                  {moodRating <= 2 ? 'Du har det tøft akkurat nå. Det er modig av deg å reflektere.' : 
                   moodRating <= 4 ? 'En utfordrende dag. Husk at det er greit å ikke ha det bra.' : 
                   moodRating <= 6 ? 'En helt ok dag. Det er også verdifullt.' : 
                   moodRating <= 8 ? 'Du har det bra i dag! Flott!' : 
                   'En fantastisk dag! Nyt følelsen.'}
                </Text>
              </View>

              {/* Mood History Chart */}
              <Text style={styles.moodSectionTitle}>Hvordan du har hatt det i det siste</Text>
              <View style={styles.chartContainer}>
                {(() => {
                  // Create chart data: history + current rating
                  const today = new Date().toLocaleDateString('no-NO', { weekday: 'short' });
                  const chartDataWithCurrent = [
                    ...moodHistory,
                    { date: today, rating: moodRating }
                  ];
                  
                  // Need at least 2 data points for a chart
                  if (chartDataWithCurrent.length >= 2) {
                    return (
                      <>
                        <LineChart
                          data={{
                            labels: chartDataWithCurrent.map(h => h.date),
                            datasets: [{
                              data: chartDataWithCurrent.map(h => h.rating),
                              color: (opacity = 1) => `rgba(74, 124, 89, ${opacity})`,
                              strokeWidth: 3,
                            }],
                          }}
                          width={screenWidth - 64}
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
                        <Text style={styles.chartSubtext}>
                          Siste {chartDataWithCurrent.length} refleksjoner
                        </Text>
                      </>
                    );
                  } else {
                    return (
                      <View style={styles.chartPlaceholder}>
                        <Text style={styles.chartPlaceholderText}>
                          Etter din andre refleksjon vil du se en graf over humørutviklingen din her
                        </Text>
                      </View>
                    );
                  }
                })()}
              </View>

              {/* Gratitude */}
              {gratitude.trim() && (
                <>
                  <Text style={styles.reflectionTitle}>🙏 Takknemlighet</Text>
                  <View style={styles.gratitudeCard}>
                    <Text style={styles.gratitudeText}>{gratitude}</Text>
                  </View>
                </>
              )}

              {/* Highlight */}
              {todayHighlight.trim() && (
                <>
                  <Text style={styles.reflectionTitle}>✨ Dagens høydepunkt</Text>
                  <View style={styles.highlightCard}>
                    <Text style={styles.highlightText}>{todayHighlight}</Text>
                  </View>
                </>
              )}

              {/* Reflection */}
              <Text style={styles.reflectionTitle}>💭 Refleksjon</Text>
              <View style={styles.reflectionCard}>
                <Text style={styles.reflectionText}>{reflection}</Text>
              </View>

              {/* Exercise */}
              <Text style={styles.reflectionTitle}>🧘 Foreslått øvelse</Text>
              {exercise && (
                <View style={styles.exerciseCard}>
                  <View style={styles.exerciseHeader}>
                    <Ionicons name={exercise.icon as any} size={28} color={colors.accent.primary} />
                    <View style={styles.exerciseTitleContainer}>
                      <Text style={styles.exerciseTitle}>{exercise.title}</Text>
                      {exercise.duration && (
                        <View style={styles.durationBadge}>
                          <Ionicons name="time-outline" size={12} color={colors.text.secondary} />
                          <Text style={styles.durationText}>{exercise.duration}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <Text style={styles.exerciseText}>{exercise.description}</Text>
                  {exercise.category && (
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryText}>
                        {exercise.category === 'pust' ? '🌬️ Pusteøvelse' : 
                         exercise.category === 'grounding' ? '🌍 Grounding' :
                         exercise.category === 'kropp' ? '🤸 Kroppsøvelse' :
                         exercise.category === 'emosjonell' ? '💝 Emosjonell' :
                         exercise.category === 'kreativ' ? '🎨 Kreativ' : ''}
                      </Text>
                    </View>
                  )}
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
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.progress}>
            <Text style={styles.progressText}>
              Steg {step} av {totalSteps}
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
          {step < 8 ? (
            <>
              {(step === 4 || step === 5 || step === 6 || step === 7) && (
                <TouchableOpacity
                  style={styles.skipButton}
                  onPress={handleNext}
                >
                  <Text style={styles.skipButtonText}>Hopp over</Text>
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
                <Text style={styles.nextButtonText}>Neste</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={[styles.saveButton, isSaving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isSaving}
            >
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Lagrer...' : 'Lagre refleksjon'}
              </Text>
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
    fontWeight: typography.weights.semibold as any,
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
  feelingsScroll: {
    flex: 1,
  },
  feelingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.sm,
    gap: spacing.sm,
    paddingBottom: spacing.xl,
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
    fontWeight: typography.weights.medium as any,
  },
  feelingTextSelected: {
    color: colors.text.primary,
    fontWeight: typography.weights.semibold as any,
  },
  reflectionScroll: {
    flex: 1,
  },
  reflectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.base,
  },
  summaryCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    ...shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginRight: spacing.sm,
  },
  feelingDotsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  feelingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  summaryText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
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
  gratitudeCard: {
    backgroundColor: '#FFF8E1',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB300',
    ...shadows.sm,
  },
  gratitudeText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  highlightCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.base,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
    ...shadows.sm,
  },
  highlightText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  exerciseCard: {
    backgroundColor: '#E8F5E9',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  exerciseTitleContainer: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  exerciseTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.accent.primary,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: 4,
  },
  durationText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  categoryBadge: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  categoryText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  exerciseText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  // Mood Rating Styles (Step 1)
  moodDisplayContainer: {
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  moodRatingNumber: {
    fontSize: 72,
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
  },
  moodEmoji: {
    fontSize: 48,
    marginTop: spacing.sm,
  },
  ratingButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: spacing.lg,
  },
  ratingButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.card,
    borderWidth: 2,
    borderColor: colors.ui.border,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  ratingButtonSelected: {
    borderWidth: 3,
    transform: [{ scale: 1.1 }],
  },
  ratingButtonLow: {
    borderColor: '#E57373',
  },
  ratingButtonMedLow: {
    borderColor: '#FFB74D',
  },
  ratingButtonMed: {
    borderColor: '#FFD54F',
  },
  ratingButtonMedHigh: {
    borderColor: '#AED581',
  },
  ratingButtonHigh: {
    borderColor: '#81C784',
  },
  ratingButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.secondary,
  },
  ratingButtonTextSelected: {
    color: colors.text.primary,
    fontWeight: typography.weights.bold as any,
  },
  moodDescriptionContainer: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    ...shadows.sm,
  },
  moodDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // Mood Summary Styles (Step 8)
  moodSectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.base,
    textAlign: 'center',
  },
  moodSummaryCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: 'center',
    ...shadows.sm,
  },
  moodSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  moodSummaryEmoji: {
    fontSize: 56,
    marginBottom: spacing.sm,
  },
  moodSummaryNumber: {
    fontSize: 48,
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
    marginBottom: spacing.sm,
  },
  moodSummaryDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  // Chart Styles
  chartContainer: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  chartSubtext: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
  },
  chartPlaceholder: {
    padding: spacing.lg,
    alignItems: 'center',
  },
  chartPlaceholderText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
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
    fontWeight: typography.weights.medium as any,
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
    fontWeight: typography.weights.semibold as any,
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
    fontWeight: typography.weights.semibold as any,
  },
});
