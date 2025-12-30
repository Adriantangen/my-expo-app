import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';
import { GAME_CATEGORIES, getRandomQuestions, GameQuestion, GameCategory } from '../../src/data/gameQuestions';

// Number of questions per game session
const QUESTIONS_PER_SESSION = 10;

export default function GamesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<typeof GAME_CATEGORIES[0] | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);

  const startGame = (category: typeof GAME_CATEGORIES[0]) => {
    setSelectedCategory(category);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setGameComplete(false);
  };

  const handleAnswer = (answerIndex: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(answerIndex);
    
    if (selectedCategory && answerIndex === selectedCategory.questions[currentQuestion].correct) {
      setScore(score + 1);
    }
    
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (!selectedCategory) return;
    
    if (currentQuestion < selectedCategory.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setGameComplete(true);
    }
  };

  const closeGame = () => {
    setSelectedCategory(null);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setGameComplete(false);
  };

  const getScoreEmoji = () => {
    if (!selectedCategory) return '🎯';
    const percentage = (score / selectedCategory.questions.length) * 100;
    if (percentage === 100) return '🏆';
    if (percentage >= 66) return '⭐';
    if (percentage >= 33) return '👍';
    return '💪';
  };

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
            🎮 Lær om psykisk helse gjennom morsomme quizer! Velg en kategori og test kunnskapen din.
          </Text>
        </View>

        {/* Game Categories */}
        <View style={styles.categoriesSection}>
          {GAME_CATEGORIES.map((category) => (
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
                <Text style={styles.categoryTitle}>{category.title}</Text>
                <Text style={styles.categoryDescription}>{category.description}</Text>
                <View style={styles.categoryMeta}>
                  <Ionicons name="help-circle-outline" size={14} color={colors.text.tertiary} />
                  <Text style={styles.categoryQuestionCount}>
                    {category.questions.length} spørsmål
                  </Text>
                </View>
              </View>
              <Ionicons name="play-circle" size={32} color={category.color} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Tips section */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsSectionTitle}>💡 Visste du at...</Text>
          <Text style={styles.tipsText}>
            Å lære om psykisk helse gjør det lettere å forstå både deg selv og andre. 
            Du trenger ikke huske alt - det viktigste er å være nysgjerrig!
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
          {selectedCategory && !gameComplete && (
            <>
              {/* Game Header */}
              <View style={styles.gameHeader}>
                <TouchableOpacity onPress={closeGame}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <View style={styles.progressIndicator}>
                  <Text style={styles.progressText}>
                    {currentQuestion + 1} / {selectedCategory.questions.length}
                  </Text>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { 
                          width: `${((currentQuestion + 1) / selectedCategory.questions.length) * 100}%`,
                          backgroundColor: selectedCategory.color,
                        }
                      ]} 
                    />
                  </View>
                </View>
                <View style={styles.scoreDisplay}>
                  <Ionicons name="star" size={18} color={colors.accent.warm} />
                  <Text style={styles.scoreText}>{score}</Text>
                </View>
              </View>

              {/* Question */}
              <ScrollView style={styles.questionScroll} contentContainerStyle={styles.questionContent}>
                <View style={[styles.questionCard, { borderTopColor: selectedCategory.color }]}>
                  <Text style={styles.questionText}>
                    {selectedCategory.questions[currentQuestion].question}
                  </Text>
                </View>

                {/* Options */}
                <View style={styles.optionsContainer}>
                  {selectedCategory.questions[currentQuestion].options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrect = index === selectedCategory.questions[currentQuestion].correct;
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
                        name={selectedAnswer === selectedCategory.questions[currentQuestion].correct ? "checkmark-circle" : "information-circle"} 
                        size={24} 
                        color={selectedAnswer === selectedCategory.questions[currentQuestion].correct ? "#4CAF50" : "#5DADE2"} 
                      />
                      <Text style={styles.explanationTitle}>
                        {selectedAnswer === selectedCategory.questions[currentQuestion].correct ? "Riktig!" : "Lær mer"}
                      </Text>
                    </View>
                    <Text style={styles.explanationText}>
                      {selectedCategory.questions[currentQuestion].explanation}
                    </Text>
                    <TouchableOpacity style={styles.nextButton} onPress={nextQuestion}>
                      <Text style={styles.nextButtonText}>
                        {currentQuestion < selectedCategory.questions.length - 1 ? "Neste spørsmål" : "Se resultat"}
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
              <Text style={styles.completeEmoji}>{getScoreEmoji()}</Text>
              <Text style={styles.completeTitle}>Quiz fullført!</Text>
              <Text style={styles.completeScore}>
                Du fikk {score} av {selectedCategory.questions.length} riktige
              </Text>
              <View style={styles.completeScoreBar}>
                <View 
                  style={[
                    styles.completeScoreFill,
                    { width: `${(score / selectedCategory.questions.length) * 100}%` }
                  ]} 
                />
              </View>
              <Text style={styles.completeMessage}>
                {score === selectedCategory.questions.length 
                  ? "Fantastisk! Du mestrer dette temaet! 🌟"
                  : score >= selectedCategory.questions.length / 2
                    ? "Bra jobbet! Du er på god vei! 💪"
                    : "Øvelse gjør mester! Prøv gjerne igjen 📚"}
              </Text>
              <View style={styles.completeButtons}>
                <TouchableOpacity 
                  style={styles.retryButton}
                  onPress={() => startGame(selectedCategory)}
                >
                  <Ionicons name="refresh" size={20} color={colors.accent.primary} />
                  <Text style={styles.retryButtonText}>Prøv igjen</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.doneButton}
                  onPress={closeGame}
                >
                  <Text style={styles.doneButtonText}>Ferdig</Text>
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
    marginBottom: spacing.xs,
  },
  categoryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  categoryQuestionCount: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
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
  progressText: {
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
    marginBottom: spacing.xl,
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
