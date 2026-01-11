// Multilingual Question bank for learning games
// 100 questions per category, matching the Forståelse (Understanding) section
// Supports: no, en, de, fr, es, ru, ar, pl, sv, da

export interface GameQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export interface GameCategory {
  id: string;
  titleKey: string;
  descKey: string;
  icon: string;
  color: string;
  questions: Record<string, GameQuestion[]>;
}

// Helper function to shuffle array
export const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Get random questions from a category for a specific language
export const getRandomQuestions = (questions: GameQuestion[], count: number = 10): GameQuestion[] => {
  const shuffled = shuffleArray(questions);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

// Get questions for a specific language, fallback to Norwegian if not available
export const getQuestionsForLanguage = (
  questionsMap: Record<string, GameQuestion[]>,
  language: string
): GameQuestion[] => {
  return questionsMap[language] || questionsMap['no'] || [];
};

