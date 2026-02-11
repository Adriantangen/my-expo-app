import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import { GAME_CATEGORIES, getQuestionsForLanguage, GameQuestion } from '../../src/data/gameQuestions';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Number of questions per game session
const QUESTIONS_PER_SESSION = 10;

interface GameProgressData {
  categoryId: string;
  questionsAnswered: string[];
  totalCorrect: number;
  totalAnswered: number;
  bestScore: number;
  sessionsPlayed: number;
}

const GAME_PROGRESS_KEY = 'mindary_game_progress';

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

  // Function to shuffle options and track the new correct answer index
  const shuffleOptionsWithCorrect = (options: string[], correctIndex: number): { shuffledOptions: string[]; shuffledCorrect: number } => {
    const optionObjects = options.map((opt, idx) => ({ text: opt, isCorrect: idx === correctIndex }));
    
    for (let i = optionObjects.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [optionObjects[i], optionObjects[j]] = [optionObjects[j], optionObjects[i]];
    }
    
    const shuffledCorrect = optionObjects.findIndex(opt => opt.isCorrect);
    const shuffledOptions = optionObjects.map(opt => opt.text);
    
    return { shuffledOptions, shuffledCorrect };
  };

  // Fetch user progress on mount
  useEffect(() => {
    fetchAllProgress();
  }, []);

  const fetchAllProgress = async () => {
    try {
      const stored = await AsyncStorage.getItem(GAME_PROGRESS_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        setProgressData(data);
      }
    } catch (error) {
      console.log('Failed to fetch progress:', error);
    } finally {
      setLoadingProgress(false);
    }
  };

  const saveProgress = async (categoryId: string, answeredIds: string[], correct: number, total: number) => {
    try {
      const existingProgress = progressData[categoryId] || {
        categoryId,
        questionsAnswered: [],
        totalCorrect: 0,
        totalAnswered: 0,
        bestScore: 0,
        sessionsPlayed: 0,
      };

      // Merge new answered questions with existing
      const allAnswered = [...new Set([...existingProgress.questionsAnswered, ...answeredIds])];
      
      const updated: GameProgressData = {
        categoryId,
        questionsAnswered: allAnswered,
        totalCorrect: existingProgress.totalCorrect + correct,
        totalAnswered: existingProgress.totalAnswered + total,
        bestScore: Math.max(existingProgress.bestScore, correct),
        sessionsPlayed: existingProgress.sessionsPlayed + 1,
      };

      const newProgressData = {
        ...progressData,
        [categoryId]: updated,
      };

      setProgressData(newProgressData);
      await AsyncStorage.setItem(GAME_PROGRESS_KEY, JSON.stringify(newProgressData));
    } catch (error) {
      console.log('Failed to save progress:', error);
    }
  };

  const startGame = (category: typeof GAME_CATEGORIES[0]) => {
    const categoryProgress = progressData[category.id];
    const answeredIds = new Set(categoryProgress?.questionsAnswered || []);
    
    // Get questions for current language
    const languageQuestions = getQuestionsForLanguage(category.questions, currentLanguage);
    
    // Add IDs to questions for tracking
    const questionsWithIds = languageQuestions.map((q, i) => ({
      ...q,
      id: `${category.id}_q${i}`,
    }));
    
    // Prioritize unanswered questions, but include some answered if needed
    const unanswered = questionsWithIds.filter(q => !answeredIds.has(q.id));
    const answered = questionsWithIds.filter(q => answeredIds.has(q.id));
    
    // Shuffle both pools
    const shuffleArray = <T,>(arr: T[]): T[] => {
      const newArr = [...arr];
      for (let i = newArr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
      }
      return newArr;
    };
    
    const shuffledUnanswered = shuffleArray(unanswered);
    const shuffledAnswered = shuffleArray(answered);
    
    // Take unanswered first, then fill with answered
    let selectedQuestions = [
      ...shuffledUnanswered.slice(0, QUESTIONS_PER_SESSION),
    ];
    
    if (selectedQuestions.length < QUESTIONS_PER_SESSION) {
      const needed = QUESTIONS_PER_SESSION - selectedQuestions.length;
      selectedQuestions = [...selectedQuestions, ...shuffledAnswered.slice(0, needed)];
    }
    
    // Final shuffle
    selectedQuestions = shuffleArray(selectedQuestions).slice(0, QUESTIONS_PER_SESSION);
    
    // Shuffle options for each question
    const questionsWithShuffledOptions = selectedQuestions.map(q => {
      const { shuffledOptions, shuffledCorrect } = shuffleOptionsWithCorrect(q.options, q.correct);
      return { ...q, shuffledOptions, shuffledCorrect };
    });
    
    setSelectedCategory(category);
    setSessionQuestions(questionsWithShuffledOptions);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setGameComplete(false);
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    
    setSelectedAnswer(index);
    
    const question = sessionQuestions[currentQuestion];
    const isCorrect = index === question.shuffledCorrect;
    
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentQuestion < sessionQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      // Game complete
      setGameComplete(true);
      if (selectedCategory) {
        const answeredIds = sessionQuestions.map(q => q.id);
        saveProgress(selectedCategory.id, answeredIds, score, sessionQuestions.length);
      }
    }
  };

  const exitGame = () => {
    setSelectedCategory(null);
    setSessionQuestions([]);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setGameComplete(false);
  };

  const getCategoryProgress = (categoryId: string) => {
    const progress = progressData[categoryId];
    if (!progress) return { answered: 0, total: 0, percentage: 0 };
    
    const category = GAME_CATEGORIES.find(c => c.id === categoryId);
    const languageQuestions = category ? getQuestionsForLanguage(category.questions, currentLanguage) : [];
    const total = languageQuestions.length;
    const answered = progress.questionsAnswered.length;
    
    return {
      answered,
      total,
      percentage: total > 0 ? Math.round((answered / total) * 100) : 0,
    };
  };

  if (loadingProgress) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
          <Text style={styles.loadingText}>{t('gamesLoading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Game in progress
  if (selectedCategory && sessionQuestions.length > 0) {
    if (gameComplete) {
      // Show results
      const percentage = Math.round((score / sessionQuestions.length) * 100);
      let message = '';
      let emoji = '';
      
      if (percentage === 100) {
        message = t('gamesPerfect');
        emoji = '🏆';
      } else if (percentage >= 80) {
        message = t('gamesVeryGood');
        emoji = '🌟';
      } else if (percentage >= 60) {
        message = t('gamesGood');
        emoji = '👍';
      } else if (percentage >= 40) {
        message = t('gamesNotBad');
        emoji = '💪';
      } else {
        message = t('gamesPractice');
        emoji = '📚';
      }
      
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsEmoji}>{emoji}</Text>
            <Text style={styles.resultsTitle}>{t('gamesComplete')}</Text>
            <Text style={styles.resultsScore}>{score} {t('gamesOf')} {sessionQuestions.length}</Text>
            <Text style={styles.resultsPercentage}>{percentage}% {t('gamesCorrect')}</Text>
            <Text style={styles.resultsMessage}>{message}</Text>
            
            <View style={styles.resultsButtons}>
              <TouchableOpacity style={styles.playAgainButton} onPress={() => startGame(selectedCategory)}>
                <Ionicons name="refresh" size={20} color="#FFF" />
                <Text style={styles.playAgainText}>{t('gamesPlayAgain')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.exitButton} onPress={exitGame}>
                <Text style={styles.exitButtonText}>{t('gamesBackToCategories')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      );
    }

    const question = sessionQuestions[currentQuestion];
    
    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.gameHeader}>
          <TouchableOpacity onPress={exitGame} style={styles.exitGameButton}>
            <Ionicons name="close" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>
              {t('gamesQuestion')} {currentQuestion + 1} {t('gamesOf')} {sessionQuestions.length}
            </Text>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${((currentQuestion + 1) / sessionQuestions.length) * 100}%` }
                ]} 
              />
            </View>
          </View>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreText}>{score}</Text>
          </View>
        </View>

        {/* Question */}
        <ScrollView style={styles.gameContent} contentContainerStyle={styles.gameContentContainer}>
          <View style={[styles.categoryBadge, { backgroundColor: `${selectedCategory.color}20` }]}>
            <Ionicons name={selectedCategory.icon as any} size={20} color={selectedCategory.color} />
            <Text style={[styles.categoryBadgeText, { color: selectedCategory.color }]}>
              {selectedCategory.name}
            </Text>
          </View>
          
          <Text style={styles.questionText}>{question.question}</Text>
          
          {/* Options */}
          <View style={styles.optionsContainer}>
            {question.shuffledOptions.map((option, index) => {
              let optionStyle = styles.optionButton;
              let textStyle = styles.optionText;
              
              if (selectedAnswer !== null) {
                if (index === question.shuffledCorrect) {
                  optionStyle = { ...styles.optionButton, ...styles.optionCorrect };
                  textStyle = { ...styles.optionText, ...styles.optionTextCorrect };
                } else if (index === selectedAnswer) {
                  optionStyle = { ...styles.optionButton, ...styles.optionWrong };
                  textStyle = { ...styles.optionText, ...styles.optionTextWrong };
                }
              }
              
              return (
                <TouchableOpacity
                  key={index}
                  style={optionStyle}
                  onPress={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                >
                  <Text style={textStyle}>{option}</Text>
                  {selectedAnswer !== null && index === question.shuffledCorrect && (
                    <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                  )}
                  {selectedAnswer !== null && index === selectedAnswer && index !== question.shuffledCorrect && (
                    <Ionicons name="close-circle" size={24} color="#F44336" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
          
          {/* Explanation */}
          {showExplanation && question.explanation && (
            <View style={styles.explanationCard}>
              <Text style={styles.explanationTitle}>{t('gamesExplanation')}</Text>
              <Text style={styles.explanationText}>{question.explanation}</Text>
            </View>
          )}
        </ScrollView>

        {/* Next Button */}
        {showExplanation && (
          <View style={styles.gameFooter}>
            <TouchableOpacity style={styles.nextButton} onPress={nextQuestion}>
              <Text style={styles.nextButtonText}>
                {currentQuestion < sessionQuestions.length - 1 ? t('gamesNextQuestion') : t('gamesSeeResults')}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    );
  }

  // Category selection screen
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('gamesTitle')}</Text>
        </View>

        <Text style={styles.subtitle}>{t('gamesSubtitle')}</Text>

        {/* Categories */}
        <View style={styles.categoriesGrid}>
          {GAME_CATEGORIES.map((category) => {
            const progress = getCategoryProgress(category.id);
            const languageQuestions = getQuestionsForLanguage(category.questions, currentLanguage);
            
            // Get translated title and description
            const categoryTitle = t(category.titleKey);
            const categoryDesc = t(category.descKey);
            
            return (
              <TouchableOpacity
                key={category.id}
                style={[styles.categoryCard, { borderColor: category.color }]}
                onPress={() => startGame(category)}
              >
                <View style={[styles.categoryIcon, { backgroundColor: `${category.color}20` }]}>
                  <Ionicons name={category.icon as any} size={32} color={category.color} />
                </View>
                <Text style={styles.categoryName}>{categoryTitle}</Text>
                <Text style={styles.categoryDescription}>{categoryDesc}</Text>
                
                {/* Progress */}
                <View style={styles.categoryProgress}>
                  <View style={styles.categoryProgressBar}>
                    <View 
                      style={[
                        styles.categoryProgressFill, 
                        { width: `${progress.percentage}%`, backgroundColor: category.color }
                      ]} 
                    />
                  </View>
                  <Text style={styles.categoryProgressText}>
                    {progress.answered}/{progress.total} {t('gamesQuestions')}
                  </Text>
                </View>
                
                {/* Play button */}
                <View style={[styles.playButton, { backgroundColor: category.color }]}>
                  <Ionicons name="play" size={20} color="#FFF" />
                  <Text style={styles.playButtonText}>{t('gamesPlay')}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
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
    color: colors.text.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  backButton: {
    marginRight: spacing.md,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  categoriesGrid: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  categoryCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 2,
    ...shadows.md,
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  categoryName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  categoryDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  categoryProgress: {
    marginBottom: spacing.md,
  },
  categoryProgressBar: {
    height: 6,
    backgroundColor: colors.ui.border,
    borderRadius: 3,
    marginBottom: spacing.xs,
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  categoryProgressText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  playButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
  },
  // Game screens
  gameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  exitGameButton: {
    padding: spacing.sm,
  },
  progressInfo: {
    flex: 1,
    marginHorizontal: spacing.md,
  },
  progressText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.ui.border,
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accent.primary,
    borderRadius: 2,
  },
  scoreContainer: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  scoreText: {
    color: '#FFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold as any,
  },
  gameContent: {
    flex: 1,
  },
  gameContentContainer: {
    padding: spacing.lg,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  categoryBadgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium as any,
  },
  questionText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.xl,
    lineHeight: typography.sizes.xl * 1.4,
  },
  optionsContainer: {
    gap: spacing.sm,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.card,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.ui.border,
  },
  optionCorrect: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  optionWrong: {
    borderColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  optionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
  },
  optionTextCorrect: {
    color: '#2E7D32',
  },
  optionTextWrong: {
    color: '#C62828',
  },
  explanationCard: {
    backgroundColor: colors.accent.tertiary,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginTop: spacing.lg,
  },
  explanationTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
    color: colors.accent.primary,
    marginBottom: spacing.xs,
  },
  explanationText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: typography.sizes.sm * 1.5,
  },
  gameFooter: {
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  nextButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
  },
  // Results
  resultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  resultsEmoji: {
    fontSize: 80,
    marginBottom: spacing.lg,
  },
  resultsTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  resultsScore: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.accent.primary,
  },
  resultsPercentage: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  resultsMessage: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  resultsButtons: {
    width: '100%',
    gap: spacing.md,
  },
  playAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  playAgainText: {
    color: '#FFF',
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
  },
  exitButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  exitButtonText: {
    color: colors.text.secondary,
    fontSize: typography.sizes.base,
  },
});
