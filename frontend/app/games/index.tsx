import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';
import { GAME_CATEGORIES, getRandomQuestions, GameQuestion, GameCategory, shuffleArray, getQuestionsForLanguage } from '../../src/data/gameQuestions';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import Constants from 'expo-constants';

const EXPO_BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || '';

// Number of questions per game session
const QUESTIONS_PER_SESSION = 10;

interface GameProgressData {
  category_id: string;
  question_ids_answered: string[];
  total_correct: number;
  total_answered: number;
  best_score: number;
  best_score_total: number;
  sessions_played: number;
}

export default function GamesScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { user } = useLocalAuth();
  
  const currentLanguage = i18n.language || 'no';
  
  const [selectedCategory, setSelectedCategory] = useState<typeof GAME_CATEGORIES[0] | null>(null);
  const [sessionQuestions, setSessionQuestions] = useState<(GameQuestion & { id: string; shuffledOptions: string[]; shuffledCorrect: number })[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [progressData, setProgressData] = useState<Record<string, GameProgressData>>({});
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [savingProgress, setSavingProgress] = useState(false);

  // Function to shuffle options and track the new correct answer index
  const shuffleOptionsWithCorrect = (options: string[], correctIndex: number): { shuffledOptions: string[]; shuffledCorrect: number } => {
    // Create array of option objects with original index
    const optionObjects = options.map((opt, idx) => ({ text: opt, isCorrect: idx === correctIndex }));
    
    // Shuffle the options
    for (let i = optionObjects.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [optionObjects[i], optionObjects[j]] = [optionObjects[j], optionObjects[i]];
    }
    
    // Find new correct index
    const shuffledCorrect = optionObjects.findIndex(opt => opt.isCorrect);
    const shuffledOptions = optionObjects.map(opt => opt.text);
    
    return { shuffledOptions, shuffledCorrect };
  };

  // Fetch user progress on mount
  useEffect(() => {
    fetchAllProgress();
  }, [token]);

  const fetchAllProgress = async () => {
    if (!token) {
      setLoadingProgress(false);
      return;
    }
    
    try {
      const response = await fetch(`${EXPO_BACKEND_URL}/api/game/progress`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        const progressMap: Record<string, GameProgressData> = {};
        (data.progress || []).forEach((p: GameProgressData) => {
          progressMap[p.category_id] = p;
        });
        setProgressData(progressMap);
      }
    } catch (error) {
      console.error('Failed to fetch progress:', error);
    } finally {
      setLoadingProgress(false);
    }
  };

  const saveProgress = async (categoryId: string, answeredIds: string[], correct: number, total: number) => {
    if (!token) return;
    
    setSavingProgress(true);
    try {
      const response = await fetch(`${EXPO_BACKEND_URL}/api/game/progress`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category_id: categoryId,
          question_ids_answered: answeredIds,
          correct_count: correct,
          total_count: total,
        }),
      });
      
      if (response.ok) {
        const updated = await response.json();
        setProgressData(prev => ({
          ...prev,
          [categoryId]: updated,
        }));
      }
    } catch (error) {
      console.error('Failed to save progress:', error);
    } finally {
      setSavingProgress(false);
    }
  };

  const startGame = (category: typeof GAME_CATEGORIES[0]) => {
    const categoryProgress = progressData[category.id];
    const answeredIds = new Set(categoryProgress?.question_ids_answered || []);
    
    // Get questions for current language
    const languageQuestions = getQuestionsForLanguage(category.questions, currentLanguage);
    
    // Add IDs to questions for tracking
    const questionsWithIds = languageQuestions.map((q, i) => ({
      ...q,
      id: `${category.id}_q${i}`,
    }));
    
    // Separate unanswered and answered questions
    const unanswered = questionsWithIds.filter(q => !answeredIds.has(q.id));
    const answered = questionsWithIds.filter(q => answeredIds.has(q.id));
    
    // Shuffle both arrays
    const shuffledUnanswered = shuffleArray(unanswered);
    const shuffledAnswered = shuffleArray(answered);
    
    // Prioritize unanswered, then fill with answered if needed
    let selectedQuestions: (GameQuestion & { id: string })[];
    if (shuffledUnanswered.length >= QUESTIONS_PER_SESSION) {
      selectedQuestions = shuffledUnanswered.slice(0, QUESTIONS_PER_SESSION);
    } else {
      // Take all unanswered + some answered to fill
      const needed = QUESTIONS_PER_SESSION - shuffledUnanswered.length;
      selectedQuestions = [...shuffledUnanswered, ...shuffledAnswered.slice(0, needed)];
    }
    
    // Final shuffle for variety
    selectedQuestions = shuffleArray(selectedQuestions);
    
    // Shuffle answer options for each question so correct answer isn't always in same position
    const questionsWithShuffledOptions = selectedQuestions.map(q => {
      const { shuffledOptions, shuffledCorrect } = shuffleOptionsWithCorrect(q.options, q.correct);
      return {
        ...q,
        shuffledOptions,
        shuffledCorrect,
      };
    });
    
    setSelectedCategory(category);
    setSessionQuestions(questionsWithShuffledOptions);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setGameComplete(false);
  };


  const handleAnswer = (answerIndex: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(answerIndex);
    
    if (sessionQuestions[currentQuestion] && answerIndex === sessionQuestions[currentQuestion].shuffledCorrect) {
      setScore(score + 1);
    }
    
    setShowExplanation(true);
  };

  const nextQuestion = async () => {
    if (!selectedCategory) return;
    
    if (currentQuestion < sessionQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      // Game complete - save progress
      // Note: score is already updated in handleAnswer, so we use it directly
      const answeredIds = sessionQuestions.map(q => q.id);
      
      await saveProgress(
        selectedCategory.id,
        answeredIds,
        score,
        sessionQuestions.length
      );
      
      setGameComplete(true);
    }
  };

  const closeGame = () => {
    setSelectedCategory(null);
    setSessionQuestions([]);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setGameComplete(false);
  };

  const getScoreEmoji = () => {
    if (sessionQuestions.length === 0) return '🎯';
    const percentage = (score / sessionQuestions.length) * 100;
    if (percentage === 100) return '🏆';
    if (percentage >= 80) return '🌟';
    if (percentage >= 60) return '⭐';
    if (percentage >= 40) return '👍';
    return '💪';
  };

  const getProgressPercentage = (categoryId: string) => {
    const category = GAME_CATEGORIES.find(c => c.id === categoryId);
    const progress = progressData[categoryId];
    if (!category || !progress) return 0;
    const questions = getQuestionsForLanguage(category.questions, currentLanguage);
    return Math.round((progress.question_ids_answered.length / questions.length) * 100);
  };

  const getProgressText = (categoryId: string) => {
    const category = GAME_CATEGORIES.find(c => c.id === categoryId);
    const progress = progressData[categoryId];
    if (!category) return '';
    const questions = getQuestionsForLanguage(category.questions, currentLanguage);
    const answered = progress?.question_ids_answered?.length || 0;
    return `${answered}/${questions.length} ${t('completed') || 'fullført'}`;
  };

  if (loadingProgress) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
          <Text style={styles.loadingText}>{t('loadingProgress') || 'Laster fremgang...'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('learningGames') || 'Lær og lek'}</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Intro */}
        <View style={styles.introCard}>
          <Text style={styles.introText}>
            🎮 {t('gamesIntro') || 'Lær om psykisk helse gjennom morsomme quizer! Velg en kategori og test kunnskapen din. Progresjonen din lagres automatisk.'}
          </Text>
        </View>

        {/* Game Categories */}
        <View style={styles.categoriesSection}>
          {GAME_CATEGORIES.map((category) => {
            const progressPct = getProgressPercentage(category.id);
            const progressText = getProgressText(category.id);
            const progress = progressData[category.id];
            
            // Use translated title and description from titleKey and descKey
            const translatedTitle = t(category.titleKey);
            const translatedDescription = t(category.descKey);
            
            return (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryCard}
                onPress={() => startGame(category)}
                activeOpacity={0.8}
              >
                <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                  <Ionicons name={category.icon as any} size={28} color="#FFF" />
                </View>
                <View style={styles.categoryContent}>
                  <Text style={styles.categoryTitle}>{translatedTitle}</Text>
                  <Text style={styles.categoryDescription}>{translatedDescription}</Text>
                  
                  {/* Progress bar - only show the bar, not the count */}
                  <View style={styles.progressBarContainer}>
                    <View style={styles.progressBarBg}>
                      <View 
                        style={[
                          styles.progressBarFill, 
                          { 
                            width: `${progressPct}%`,
                            backgroundColor: category.color,
                          }
                        ]} 
                      />
                    </View>
                  </View>
                  
                  {/* Best score */}
                  {progress && progress.best_score > 0 && (
                    <View style={styles.bestScoreContainer}>
                      <Ionicons name="trophy" size={12} color={colors.accent.warm} />
                      <Text style={styles.bestScoreText}>
                        Beste: {progress.best_score}/{progress.best_score_total}
                      </Text>
                    </View>
                  )}
                </View>
                <Ionicons name="play-circle" size={32} color={category.color} />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tips section */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsSectionTitle}>💡 {t('didYouKnow') || 'Visste du at...'}</Text>
          <Text style={styles.tipsText}>
            {t('gamesTip') || 'Å lære om psykisk helse gjør det lettere å forstå både deg selv og andre. Spillet prioriterer spørsmål du ikke har svart på enda!'}
          </Text>
        </View>
      </ScrollView>

      {/* Game Modal */}
      <Modal
        visible={selectedCategory !== null}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={closeGame}
      >
        <SafeAreaView style={styles.gameContainer}>
          {selectedCategory && !gameComplete && sessionQuestions.length > 0 && (
            <>
              {/* Game Header */}
              <View style={styles.gameHeader}>
                <TouchableOpacity onPress={closeGame} style={styles.headerButton}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <View style={styles.progressIndicator}>
                  <Text style={styles.progressTextGame}>
                    {currentQuestion + 1} / {sessionQuestions.length}
                  </Text>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          width: `${((currentQuestion + 1) / sessionQuestions.length) * 100}%`,
                          backgroundColor: selectedCategory.color,
                        }
                      ]} 
                    />
                  </View>
                </View>
                <TouchableOpacity 
                  onPress={() => {
                    if (currentQuestion > 0 && selectedAnswer === null) {
                      setCurrentQuestion(currentQuestion - 1);
                    }
                  }}
                  style={[styles.headerButton, { opacity: currentQuestion > 0 && selectedAnswer === null ? 1 : 0.3 }]}
                  disabled={currentQuestion === 0 || selectedAnswer !== null}
                >
                  <Ionicons name="arrow-back" size={22} color={colors.text.primary} />
                </TouchableOpacity>
              </View>

              {/* Question */}
              <ScrollView style={styles.questionScroll} contentContainerStyle={styles.questionContent}>
                <View style={[styles.questionCard, { borderTopColor: selectedCategory.color }]}>
                  <Text style={styles.questionText}>
                    {sessionQuestions[currentQuestion].question}
                  </Text>
                </View>

                {/* Options */}
                <View style={styles.optionsContainer}>
                  {sessionQuestions[currentQuestion].shuffledOptions.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrect = index === sessionQuestions[currentQuestion].shuffledCorrect;
                    const showResult = selectedAnswer !== null;
                    
                    let optionStyle = styles.optionButton;
                    let textStyle = styles.optionText;
                    
                    if (showResult) {
                      if (isCorrect) {
                        optionStyle = { ...styles.optionButton, ...styles.optionCorrect };
                        textStyle = { ...styles.optionText, ...styles.optionTextCorrect };
                      } else if (isSelected && !isCorrect) {
                        optionStyle = { ...styles.optionButton, ...styles.optionWrong };
                        textStyle = { ...styles.optionText, ...styles.optionTextWrong };
                      }
                    } else if (isSelected) {
                      optionStyle = { ...styles.optionButton, ...styles.optionSelected };
                    }
                    
                    return (
                      <TouchableOpacity
                        key={index}
                        style={optionStyle}
                        onPress={() => handleAnswer(index)}
                        disabled={selectedAnswer !== null}
                      >
                        <Text style={textStyle}>{option}</Text>
                        {showResult && isCorrect && (
                          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                        )}
                        {showResult && isSelected && !isCorrect && (
                          <Ionicons name="close-circle" size={24} color="#E57373" />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Explanation */}
                {showExplanation && (
                  <View style={styles.explanationCard}>
                    <View style={styles.explanationHeader}>
                      <Ionicons 
                        name={selectedAnswer === sessionQuestions[currentQuestion].shuffledCorrect ? "checkmark-circle" : "information-circle"} 
                        size={24} 
                        color={selectedAnswer === sessionQuestions[currentQuestion].shuffledCorrect ? "#4CAF50" : "#5DADE2"} 
                      />
                      <Text style={styles.explanationTitle}>
                        {selectedAnswer === sessionQuestions[currentQuestion].shuffledCorrect ? (t('correct') || 'Riktig!') : (t('learnMore') || 'Lær mer')}
                      </Text>
                    </View>
                    <Text style={styles.explanationText}>
                      {sessionQuestions[currentQuestion].explanation}
                    </Text>
                    <TouchableOpacity style={styles.nextButton} onPress={nextQuestion}>
                      <Text style={styles.nextButtonText}>
                        {currentQuestion < sessionQuestions.length - 1 ? (t('nextQuestion') || 'Neste spørsmål') : (t('seeResult') || 'Se resultat')}
                      </Text>
                      <Ionicons name="arrow-forward" size={20} color="#FFF" />
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </>
          )}

          {/* Game Complete */}
          {gameComplete && selectedCategory && (
            <View style={styles.completeContainer}>
              {savingProgress && (
                <ActivityIndicator size="small" color={colors.accent.primary} style={{ marginBottom: spacing.md }} />
              )}
              <Text style={styles.completeEmoji}>{getScoreEmoji()}</Text>
              <Text style={styles.completeTitle}>{t('quizComplete') || 'Quiz fullført!'}</Text>
              <Text style={styles.completeScore}>
                {t('youGot') || 'Du fikk'} {score} {t('of') || 'av'} {sessionQuestions.length} {t('correctAnswers') || 'riktige'}
              </Text>
              <View style={styles.completeScoreBar}>
                <View 
                  style={[
                    styles.completeScoreFill,
                    { width: `${(score / sessionQuestions.length) * 100}%` }
                  ]} 
                />
              </View>
              <Text style={styles.completeMessage}>
                {score === sessionQuestions.length 
                  ? (t('perfectScore') || 'Fantastisk! Du mestrer dette temaet! 🌟')
                  : score >= sessionQuestions.length * 0.8
                    ? (t('greatScore') || 'Imponerende! Du har god kunnskap! 🎯')
                    : score >= sessionQuestions.length * 0.5
                      ? (t('goodScore') || 'Bra jobbet! Du er på god vei! 💪')
                      : (t('keepTrying') || 'Øvelse gjør mester! Prøv gjerne igjen 📚')}
              </Text>
              
              {/* Progress summary - removed detailed count */}
              
              <View style={styles.completeButtons}>
                <TouchableOpacity 
                  style={styles.retryButton}
                  onPress={() => startGame(selectedCategory)}
                >
                  <Ionicons name="refresh" size={20} color={colors.accent.primary} />
                  <Text style={styles.retryButtonText}>{t('playAgain') || 'Spill igjen'}</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.doneButton}
                  onPress={closeGame}
                >
                  <Text style={styles.doneButtonText}>{t('done') || 'Ferdig'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </SafeAreaView>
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
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    color: colors.text.primary,
  },
  introCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.xl,
  },
  introText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  categoriesSection: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  categoryContent: {
    flex: 1,
  },
  categoryTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  categoryDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  progressBarContainer: {
    marginBottom: spacing.xs,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: colors.background.secondary,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  bestScoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  bestScoreText: {
    fontSize: typography.sizes.xs,
    color: colors.accent.warm,
    fontWeight: typography.weights.medium,
  },
  tipsSection: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    marginBottom: spacing['3xl'],
    backgroundColor: '#FEF9E7',
    borderRadius: borderRadius.lg,
    padding: spacing.base,
  },
  tipsSectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  tipsText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  // Game Modal Styles
  gameContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  gameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  progressIndicator: {
    flex: 1,
    marginHorizontal: spacing.md,
  },
  progressTextGame: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.background.secondary,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  scoreDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  scoreText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.accent.warm,
  },
  headerButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionScroll: {
    flex: 1,
  },
  questionContent: {
    padding: spacing.lg,
  },
  questionCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    borderTopWidth: 4,
    ...shadows.md,
  },
  questionText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    lineHeight: typography.sizes.lg * typography.lineHeights.relaxed,
  },
  optionsContainer: {
    gap: spacing.md,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderWidth: 2,
    borderColor: colors.ui.border,
  },
  optionSelected: {
    borderColor: colors.accent.primary,
    backgroundColor: colors.accent.tertiary,
  },
  optionCorrect: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  optionWrong: {
    borderColor: '#E57373',
    backgroundColor: '#FFEBEE',
  },
  optionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    marginRight: spacing.sm,
  },
  optionTextCorrect: {
    color: '#2E7D32',
    fontWeight: typography.weights.medium,
  },
  optionTextWrong: {
    color: '#C62828',
  },
  explanationCard: {
    backgroundColor: '#F0F8FF',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.xl,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  explanationTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  explanationText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    marginBottom: spacing.lg,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  nextButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: '#FFF',
  },
  // Complete screen
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  completeEmoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  completeTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  completeScore: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  completeScoreBar: {
    width: '80%',
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  completeScoreFill: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: 4,
  },
  completeMessage: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  progressSummary: {
    backgroundColor: colors.accent.tertiary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xl,
  },
  progressSummaryText: {
    fontSize: typography.sizes.sm,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium,
  },
  completeButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.accent.primary,
    gap: spacing.sm,
  },
  retryButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.accent.primary,
  },
  doneButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accent.primary,
  },
  doneButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: '#FFF',
  },
});
