// Trophy definitions for Terapidagboken
// Each trophy has an id, icon, color, and translation keys for title/description/howToEarn

export interface Trophy {
  id: string;
  icon: string;
  color: string;
  category: 'goals' | 'streaks' | 'reflections' | 'learning' | 'wellness' | 'social' | 'milestones' | 'special';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

// 56 trophies organized by category
export const TROPHIES: Trophy[] = [
  // === GOALS CATEGORY (10 trophies) ===
  { id: 'first_goal', icon: 'flag', color: '#4A7C59', category: 'goals', rarity: 'common' },
  { id: 'five_goals', icon: 'ribbon', color: '#5E9EB5', category: 'goals', rarity: 'common' },
  { id: 'ten_goals', icon: 'medal', color: '#9B8AC4', category: 'goals', rarity: 'uncommon' },
  { id: 'twenty_goals', icon: 'trophy', color: '#F5B041', category: 'goals', rarity: 'rare' },
  { id: 'fifty_goals', icon: 'diamond', color: '#E74C3C', category: 'goals', rarity: 'epic' },
  { id: 'hundred_goals', icon: 'crown', color: '#9B59B6', category: 'goals', rarity: 'legendary' },
  { id: 'speed_demon', icon: 'flash', color: '#F39C12', category: 'goals', rarity: 'uncommon' },
  { id: 'early_bird', icon: 'sunny', color: '#F1C40F', category: 'goals', rarity: 'common' },
  { id: 'night_owl', icon: 'moon', color: '#34495E', category: 'goals', rarity: 'common' },
  { id: 'perfectionist', icon: 'checkmark-done', color: '#27AE60', category: 'goals', rarity: 'rare' },

  // === STREAKS CATEGORY (8 trophies) ===
  { id: 'streak_3', icon: 'flame', color: '#E67E22', category: 'streaks', rarity: 'common' },
  { id: 'streak_7', icon: 'flame', color: '#FF6B35', category: 'streaks', rarity: 'common' },
  { id: 'streak_14', icon: 'flame', color: '#E74C3C', category: 'streaks', rarity: 'uncommon' },
  { id: 'streak_30', icon: 'flame', color: '#C0392B', category: 'streaks', rarity: 'rare' },
  { id: 'streak_60', icon: 'bonfire', color: '#8E44AD', category: 'streaks', rarity: 'epic' },
  { id: 'streak_90', icon: 'bonfire', color: '#9B59B6', category: 'streaks', rarity: 'epic' },
  { id: 'streak_180', icon: 'star', color: '#F1C40F', category: 'streaks', rarity: 'legendary' },
  { id: 'streak_365', icon: 'trophy', color: '#FFD700', category: 'streaks', rarity: 'legendary' },

  // === REFLECTIONS/DIARY CATEGORY (8 trophies) ===
  { id: 'diary_starter', icon: 'book', color: '#3498DB', category: 'reflections', rarity: 'common' },
  { id: 'reflection_10', icon: 'journal', color: '#2980B9', category: 'reflections', rarity: 'common' },
  { id: 'reflection_50', icon: 'library', color: '#1ABC9C', category: 'reflections', rarity: 'uncommon' },
  { id: 'reflection_100', icon: 'albums', color: '#16A085', category: 'reflections', rarity: 'rare' },
  { id: 'deep_thinker', icon: 'bulb', color: '#F39C12', category: 'reflections', rarity: 'uncommon' },
  { id: 'emotion_explorer', icon: 'heart-circle', color: '#E91E63', category: 'reflections', rarity: 'uncommon' },
  { id: 'storyteller', icon: 'chatbubbles', color: '#9C27B0', category: 'reflections', rarity: 'rare' },
  { id: 'self_aware', icon: 'eye', color: '#673AB7', category: 'reflections', rarity: 'epic' },

  // === LEARNING/QUIZ CATEGORY (8 trophies) ===
  { id: 'quiz_beginner', icon: 'school', color: '#3498DB', category: 'learning', rarity: 'common' },
  { id: 'quiz_10', icon: 'checkbox', color: '#2ECC71', category: 'learning', rarity: 'common' },
  { id: 'quiz_50', icon: 'ribbon', color: '#9B59B6', category: 'learning', rarity: 'uncommon' },
  { id: 'quiz_master', icon: 'school', color: '#E74C3C', category: 'learning', rarity: 'rare' },
  { id: 'perfect_score', icon: 'star', color: '#F1C40F', category: 'learning', rarity: 'rare' },
  { id: 'knowledge_seeker', icon: 'search', color: '#1ABC9C', category: 'learning', rarity: 'uncommon' },
  { id: 'category_master', icon: 'grid', color: '#E67E22', category: 'learning', rarity: 'epic' },
  { id: 'scholar', icon: 'school', color: '#8E44AD', category: 'learning', rarity: 'legendary' },

  // === WELLNESS/HEALTH CATEGORY (8 trophies) ===
  { id: 'health_starter', icon: 'fitness', color: '#27AE60', category: 'wellness', rarity: 'common' },
  { id: 'health_hero', icon: 'heart', color: '#E07B67', category: 'wellness', rarity: 'uncommon' },
  { id: 'mindful_moment', icon: 'leaf', color: '#2ECC71', category: 'wellness', rarity: 'common' },
  { id: 'zen_master', icon: 'flower', color: '#1ABC9C', category: 'wellness', rarity: 'rare' },
  { id: 'sleep_champion', icon: 'bed', color: '#3498DB', category: 'wellness', rarity: 'uncommon' },
  { id: 'energy_boost', icon: 'flash', color: '#F39C12', category: 'wellness', rarity: 'common' },
  { id: 'balance_keeper', icon: 'scale', color: '#9B59B6', category: 'wellness', rarity: 'rare' },
  { id: 'wellness_warrior', icon: 'shield-checkmark', color: '#E74C3C', category: 'wellness', rarity: 'epic' },

  // === SOCIAL/RELATIONSHIPS CATEGORY (6 trophies) ===
  { id: 'social_butterfly', icon: 'people', color: '#E91E63', category: 'social', rarity: 'uncommon' },
  { id: 'relationship_builder', icon: 'heart-half', color: '#FF5722', category: 'social', rarity: 'uncommon' },
  { id: 'family_first', icon: 'home', color: '#4CAF50', category: 'social', rarity: 'rare' },
  { id: 'friend_maker', icon: 'person-add', color: '#2196F3', category: 'social', rarity: 'common' },
  { id: 'communicator', icon: 'chatbubble-ellipses', color: '#00BCD4', category: 'social', rarity: 'uncommon' },
  { id: 'empathy_expert', icon: 'hand-left', color: '#9C27B0', category: 'social', rarity: 'epic' },

  // === MILESTONES CATEGORY (5 trophies) ===
  { id: 'one_week', icon: 'calendar', color: '#3498DB', category: 'milestones', rarity: 'common' },
  { id: 'one_month', icon: 'calendar', color: '#9B59B6', category: 'milestones', rarity: 'uncommon' },
  { id: 'three_months', icon: 'calendar', color: '#E67E22', category: 'milestones', rarity: 'rare' },
  { id: 'six_months', icon: 'calendar', color: '#E74C3C', category: 'milestones', rarity: 'epic' },
  { id: 'one_year', icon: 'trophy', color: '#FFD700', category: 'milestones', rarity: 'legendary' },

  // === SPECIAL CATEGORY (3 trophies) ===
  { id: 'first_steps', icon: 'footsteps', color: '#4A7C59', category: 'special', rarity: 'common' },
  { id: 'comeback_kid', icon: 'refresh', color: '#2ECC71', category: 'special', rarity: 'uncommon' },
  { id: 'all_rounder', icon: 'infinite', color: '#9B59B6', category: 'special', rarity: 'legendary' },
];

// Get trophy by ID
export const getTrophyById = (id: string): Trophy | undefined => {
  return TROPHIES.find(t => t.id === id);
};

// Get trophies by category
export const getTrophiesByCategory = (category: Trophy['category']): Trophy[] => {
  return TROPHIES.filter(t => t.category === category);
};

// Get trophies by rarity
export const getTrophiesByRarity = (rarity: Trophy['rarity']): Trophy[] => {
  return TROPHIES.filter(t => t.rarity === rarity);
};

// Category display info
export const TROPHY_CATEGORIES = [
  { id: 'goals', icon: 'flag', color: '#4A7C59' },
  { id: 'streaks', icon: 'flame', color: '#FF6B35' },
  { id: 'reflections', icon: 'book', color: '#3498DB' },
  { id: 'learning', icon: 'school', color: '#9B59B6' },
  { id: 'wellness', icon: 'fitness', color: '#27AE60' },
  { id: 'social', icon: 'people', color: '#E91E63' },
  { id: 'milestones', icon: 'calendar', color: '#E67E22' },
  { id: 'special', icon: 'star', color: '#F1C40F' },
];

// Rarity colors
export const RARITY_COLORS = {
  common: '#95A5A6',
  uncommon: '#27AE60',
  rare: '#3498DB',
  epic: '#9B59B6',
  legendary: '#F1C40F',
};
