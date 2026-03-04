// Central export for all quiz questions and categories
// Refactored from the original 7675-line gameQuestions.ts

// Export types and utility functions
export { 
  type GameQuestion, 
  type GameCategory, 
  shuffleArray, 
  getRandomQuestions, 
  getQuestionsForLanguage 
} from './types';

// Import all question categories
import { selfEsteemQuestions } from './selfEsteem';
import { copingQuestions } from './coping';
import { thoughtPatternsQuestions } from './thoughtPatterns';
import { stressQuestions } from './stress';
import { anxietyQuestions } from './anxiety';
import { depressionQuestions } from './depression';
import { mindfulnessQuestions } from './mindfulness';
import { selfCareQuestions } from './selfCare';
import { gratitudeQuestions } from './gratitude';
import { boundariesQuestions } from './boundaries';

import { GameCategory } from './types';

// Re-export individual question sets for direct access if needed
export {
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
};

// ============================================
// GAME CATEGORIES - matching Forståelse section
// ============================================

export const GAME_CATEGORIES: GameCategory[] = [
  {
    id: 'selfEsteem',
    titleKey: 'gameCategory_selfEsteem_title',
    descKey: 'gameCategory_selfEsteem_desc',
    icon: 'star',
    color: '#F5B041',
    questions: selfEsteemQuestions,
  },
  {
    id: 'thoughtPatterns',
    titleKey: 'gameCategory_thoughtPatterns_title',
    descKey: 'gameCategory_thoughtPatterns_desc',
    icon: 'git-branch',
    color: '#9B7EBD',
    questions: thoughtPatternsQuestions,
  },
  {
    id: 'stress',
    titleKey: 'gameCategory_stress_title',
    descKey: 'gameCategory_stress_desc',
    icon: 'flash',
    color: '#CD853F',
    questions: stressQuestions,
  },
  {
    id: 'coping',
    titleKey: 'gameCategory_coping_title',
    descKey: 'gameCategory_coping_desc',
    icon: 'shield-checkmark',
    color: '#7B9E87',
    questions: copingQuestions,
  },
  {
    id: 'mindfulness',
    titleKey: 'gameCategory_mindfulness_title',
    descKey: 'gameCategory_mindfulness_desc',
    icon: 'leaf',
    color: '#66BB6A',
    questions: mindfulnessQuestions,
  },
  {
    id: 'selfCare',
    titleKey: 'gameCategory_selfCare_title',
    descKey: 'gameCategory_selfCare_desc',
    icon: 'heart',
    color: '#E57373',
    questions: selfCareQuestions,
  },
  {
    id: 'gratitude',
    titleKey: 'gameCategory_gratitude_title',
    descKey: 'gameCategory_gratitude_desc',
    icon: 'sunny',
    color: '#FFD54F',
    questions: gratitudeQuestions,
  },
  {
    id: 'boundaries',
    titleKey: 'gameCategory_boundaries_title',
    descKey: 'gameCategory_boundaries_desc',
    icon: 'hand-left',
    color: '#4DB6AC',
    questions: boundariesQuestions,
  },
];

export default GAME_CATEGORIES;
