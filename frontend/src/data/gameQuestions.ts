// ============================================
// GAME QUESTIONS - Re-export from refactored modules
// ============================================
// This file is kept for backward compatibility.
// Questions have been refactored into separate files in ./questions/
// 
// New structure:
// - ./questions/types.ts - Interfaces and utility functions
// - ./questions/selfEsteem.ts - Self-esteem questions
// - ./questions/coping.ts - Coping questions
// - ./questions/thoughtPatterns.ts - Thought patterns questions
// - ./questions/stress.ts - Stress questions
// - ./questions/anxiety.ts - Anxiety questions
// - ./questions/depression.ts - Depression questions
// - ./questions/mindfulness.ts - Mindfulness questions
// - ./questions/selfCare.ts - Self-care questions
// - ./questions/gratitude.ts - Gratitude questions
// - ./questions/boundaries.ts - Boundaries questions
// - ./questions/index.ts - Central export

export {
  // Types
  type GameQuestion,
  type GameCategory,
  
  // Utility functions
  shuffleArray,
  getRandomQuestions,
  getQuestionsForLanguage,
  
  // Individual question sets
  selfEsteemQuestions,
  copingQuestions,
  thoughtPatternsQuestions,
  stressQuestions,
  anxietyQuestions,
  depressionQuestions,
  mindfulnessQuestions,
  selfCareQuestions,
  gratitudeQuestions,
  boundariesQuestions,
  
  // Main categories export
  GAME_CATEGORIES,
} from './questions';

export { default } from './questions';
