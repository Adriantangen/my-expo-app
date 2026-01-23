import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ==================== TYPES ====================

export interface TempleRoom {
  id: string;
  name: string;
  nameKey: string; // i18n key
  description: string;
  descriptionKey: string;
  icon: string;
  requiredPoints: number;
  unlocked: boolean;
  decorations: Decoration[];
  maxDecorations: number;
  category: 'room' | 'garden' | 'special';
}

export interface Decoration {
  id: string;
  name: string;
  nameKey: string;
  icon: string;
  category: string;
  requiredPoints: number;
  owned: boolean;
  placed: boolean;
  roomId?: string;
  position?: { x: number; y: number };
}

export interface TempleProgress {
  totalPoints: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  reflectionsCompleted: number;
  diaryEntriesWritten: number;
  chatSessionsHeld: number;
  exercisesCompleted: number;
  achievements: Achievement[];
}

export interface Achievement {
  id: string;
  name: string;
  nameKey: string;
  description: string;
  descriptionKey: string;
  icon: string;
  unlockedAt: string | null;
  requirement: number;
  type: 'reflections' | 'diary' | 'chat' | 'exercises' | 'streak' | 'points' | 'rooms';
}

export interface TempleState {
  rooms: TempleRoom[];
  decorations: Decoration[];
  progress: TempleProgress;
  selectedTheme: string;
}

// ==================== INITIAL DATA ====================

const INITIAL_ROOMS: TempleRoom[] = [
  {
    id: 'main-temple',
    name: 'Hovedtempelet',
    nameKey: 'temple.rooms.mainTemple',
    description: 'Ditt hellige tilfluktssted for refleksjon og ro',
    descriptionKey: 'temple.rooms.mainTempleDesc',
    icon: '🏛️',
    requiredPoints: 0,
    unlocked: true,
    decorations: [],
    maxDecorations: 5,
    category: 'room',
  },
  {
    id: 'starter-garden',
    name: 'Den lille hagen',
    nameKey: 'temple.rooms.starterGarden',
    description: 'En fredelig hage der tankene kan blomstre',
    descriptionKey: 'temple.rooms.starterGardenDesc',
    icon: '🌿',
    requiredPoints: 0,
    unlocked: true,
    decorations: [],
    maxDecorations: 4,
    category: 'garden',
  },
  {
    id: 'meditation-room',
    name: 'Meditasjonsrommet',
    nameKey: 'temple.rooms.meditationRoom',
    description: 'Et stille rom for dyp meditasjon og pusteøvelser',
    descriptionKey: 'temple.rooms.meditationRoomDesc',
    icon: '🧘',
    requiredPoints: 100,
    unlocked: false,
    decorations: [],
    maxDecorations: 4,
    category: 'room',
  },
  {
    id: 'wisdom-library',
    name: 'Visdomsbiblioteket',
    nameKey: 'temple.rooms.wisdomLibrary',
    description: 'Samle visdom og innsikt fra din reise',
    descriptionKey: 'temple.rooms.wisdomLibraryDesc',
    icon: '📚',
    requiredPoints: 200,
    unlocked: false,
    decorations: [],
    maxDecorations: 5,
    category: 'room',
  },
  {
    id: 'flower-garden',
    name: 'Blomsterhagen',
    nameKey: 'temple.rooms.flowerGarden',
    description: 'En frodig hage full av farger og liv',
    descriptionKey: 'temple.rooms.flowerGardenDesc',
    icon: '🌸',
    requiredPoints: 300,
    unlocked: false,
    decorations: [],
    maxDecorations: 6,
    category: 'garden',
  },
  {
    id: 'fountain-area',
    name: 'Fonteneområdet',
    nameKey: 'temple.rooms.fountainArea',
    description: 'Lyden av rennende vann bringer ro til sinnet',
    descriptionKey: 'temple.rooms.fountainAreaDesc',
    icon: '⛲',
    requiredPoints: 400,
    unlocked: false,
    decorations: [],
    maxDecorations: 4,
    category: 'garden',
  },
  {
    id: 'star-tower',
    name: 'Stjernetårnet',
    nameKey: 'temple.rooms.starTower',
    description: 'Se utover og drøm om fremtiden',
    descriptionKey: 'temple.rooms.starTowerDesc',
    icon: '🌙',
    requiredPoints: 500,
    unlocked: false,
    decorations: [],
    maxDecorations: 3,
    category: 'special',
  },
  {
    id: 'creative-workshop',
    name: 'Kreativt verksted',
    nameKey: 'temple.rooms.creativeWorkshop',
    description: 'Et sted for kreativ utfoldelse og selvuttrykk',
    descriptionKey: 'temple.rooms.creativeWorkshopDesc',
    icon: '🎨',
    requiredPoints: 600,
    unlocked: false,
    decorations: [],
    maxDecorations: 5,
    category: 'room',
  },
  {
    id: 'zen-garden',
    name: 'Zen-hagen',
    nameKey: 'temple.rooms.zenGarden',
    description: 'En minimalistisk hage for dyp kontemplasjon',
    descriptionKey: 'temple.rooms.zenGardenDesc',
    icon: '🪨',
    requiredPoints: 750,
    unlocked: false,
    decorations: [],
    maxDecorations: 4,
    category: 'garden',
  },
  {
    id: 'sanctuary',
    name: 'Det indre sanktuariet',
    nameKey: 'temple.rooms.sanctuary',
    description: 'Det helligste rommet - ditt innerste selv',
    descriptionKey: 'temple.rooms.sanctuaryDesc',
    icon: '✨',
    requiredPoints: 1000,
    unlocked: false,
    decorations: [],
    maxDecorations: 7,
    category: 'special',
  },
];

const INITIAL_DECORATIONS: Decoration[] = [
  // Starter decorations (free)
  { id: 'candle-1', name: 'Stearinlys', nameKey: 'temple.decorations.candle', icon: '🕯️', category: 'lighting', requiredPoints: 0, owned: true, placed: false },
  { id: 'plant-1', name: 'Grønn plante', nameKey: 'temple.decorations.plant', icon: '🪴', category: 'plants', requiredPoints: 0, owned: true, placed: false },
  { id: 'cushion-1', name: 'Meditasjonspute', nameKey: 'temple.decorations.cushion', icon: '🧘', category: 'furniture', requiredPoints: 0, owned: true, placed: false },
  
  // Unlockable decorations
  { id: 'flower-1', name: 'Blomster', nameKey: 'temple.decorations.flowers', icon: '💐', category: 'plants', requiredPoints: 25, owned: false, placed: false },
  { id: 'crystal-1', name: 'Krystall', nameKey: 'temple.decorations.crystal', icon: '💎', category: 'special', requiredPoints: 50, owned: false, placed: false },
  { id: 'incense-1', name: 'Røkelse', nameKey: 'temple.decorations.incense', icon: '🌬️', category: 'aromatherapy', requiredPoints: 50, owned: false, placed: false },
  { id: 'lantern-1', name: 'Lykt', nameKey: 'temple.decorations.lantern', icon: '🏮', category: 'lighting', requiredPoints: 75, owned: false, placed: false },
  { id: 'butterfly-1', name: 'Sommerfugl', nameKey: 'temple.decorations.butterfly', icon: '🦋', category: 'nature', requiredPoints: 100, owned: false, placed: false },
  { id: 'bonsai-1', name: 'Bonsai-tre', nameKey: 'temple.decorations.bonsai', icon: '🌳', category: 'plants', requiredPoints: 125, owned: false, placed: false },
  { id: 'wind-chime-1', name: 'Vindspill', nameKey: 'temple.decorations.windChime', icon: '🎐', category: 'sound', requiredPoints: 150, owned: false, placed: false },
  { id: 'lotus-1', name: 'Lotusblomst', nameKey: 'temple.decorations.lotus', icon: '🪷', category: 'plants', requiredPoints: 175, owned: false, placed: false },
  { id: 'book-1', name: 'Visdomsbok', nameKey: 'temple.decorations.book', icon: '📖', category: 'wisdom', requiredPoints: 200, owned: false, placed: false },
  { id: 'statue-1', name: 'Fredstatue', nameKey: 'temple.decorations.statue', icon: '🗿', category: 'art', requiredPoints: 250, owned: false, placed: false },
  { id: 'rainbow-1', name: 'Regnbue', nameKey: 'temple.decorations.rainbow', icon: '🌈', category: 'special', requiredPoints: 300, owned: false, placed: false },
  { id: 'moon-1', name: 'Måne', nameKey: 'temple.decorations.moon', icon: '🌙', category: 'celestial', requiredPoints: 350, owned: false, placed: false },
  { id: 'star-1', name: 'Stjerne', nameKey: 'temple.decorations.star', icon: '⭐', category: 'celestial', requiredPoints: 400, owned: false, placed: false },
  { id: 'heart-1', name: 'Kjærlighetssymbol', nameKey: 'temple.decorations.heart', icon: '💖', category: 'special', requiredPoints: 500, owned: false, placed: false },
  { id: 'fountain-1', name: 'Mini-fontene', nameKey: 'temple.decorations.fountain', icon: '⛲', category: 'water', requiredPoints: 600, owned: false, placed: false },
  { id: 'aurora-1', name: 'Nordlys', nameKey: 'temple.decorations.aurora', icon: '🌌', category: 'celestial', requiredPoints: 750, owned: false, placed: false },
  { id: 'phoenix-1', name: 'Føniks', nameKey: 'temple.decorations.phoenix', icon: '🔥', category: 'mythical', requiredPoints: 1000, owned: false, placed: false },
];

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  // Reflection achievements
  { id: 'first-reflection', name: 'Første steg', nameKey: 'temple.achievements.firstReflection', description: 'Fullfør din første refleksjon', descriptionKey: 'temple.achievements.firstReflectionDesc', icon: '🌱', unlockedAt: null, requirement: 1, type: 'reflections' },
  { id: 'reflection-10', name: 'Reflektert sjel', nameKey: 'temple.achievements.reflection10', description: 'Fullfør 10 refleksjoner', descriptionKey: 'temple.achievements.reflection10Desc', icon: '🌿', unlockedAt: null, requirement: 10, type: 'reflections' },
  { id: 'reflection-50', name: 'Indre visdom', nameKey: 'temple.achievements.reflection50', description: 'Fullfør 50 refleksjoner', descriptionKey: 'temple.achievements.reflection50Desc', icon: '🌳', unlockedAt: null, requirement: 50, type: 'reflections' },
  { id: 'reflection-100', name: 'Mester av refleksjon', nameKey: 'temple.achievements.reflection100', description: 'Fullfør 100 refleksjoner', descriptionKey: 'temple.achievements.reflection100Desc', icon: '🏆', unlockedAt: null, requirement: 100, type: 'reflections' },
  
  // Streak achievements
  { id: 'streak-3', name: '3 dager på rad', nameKey: 'temple.achievements.streak3', description: 'Bruk appen 3 dager på rad', descriptionKey: 'temple.achievements.streak3Desc', icon: '🔥', unlockedAt: null, requirement: 3, type: 'streak' },
  { id: 'streak-7', name: 'En hel uke', nameKey: 'temple.achievements.streak7', description: 'Bruk appen 7 dager på rad', descriptionKey: 'temple.achievements.streak7Desc', icon: '🌟', unlockedAt: null, requirement: 7, type: 'streak' },
  { id: 'streak-30', name: 'Månedens dedikasjon', nameKey: 'temple.achievements.streak30', description: 'Bruk appen 30 dager på rad', descriptionKey: 'temple.achievements.streak30Desc', icon: '👑', unlockedAt: null, requirement: 30, type: 'streak' },
  
  // Points achievements
  { id: 'points-100', name: 'Første milepæl', nameKey: 'temple.achievements.points100', description: 'Oppnå 100 poeng', descriptionKey: 'temple.achievements.points100Desc', icon: '💫', unlockedAt: null, requirement: 100, type: 'points' },
  { id: 'points-500', name: 'Halvveis til toppen', nameKey: 'temple.achievements.points500', description: 'Oppnå 500 poeng', descriptionKey: 'temple.achievements.points500Desc', icon: '🌠', unlockedAt: null, requirement: 500, type: 'points' },
  { id: 'points-1000', name: 'Tusen poeng!', nameKey: 'temple.achievements.points1000', description: 'Oppnå 1000 poeng', descriptionKey: 'temple.achievements.points1000Desc', icon: '🎆', unlockedAt: null, requirement: 1000, type: 'points' },
  
  // Room achievements
  { id: 'rooms-3', name: 'Tempelbygger', nameKey: 'temple.achievements.rooms3', description: 'Lås opp 3 rom', descriptionKey: 'temple.achievements.rooms3Desc', icon: '🏗️', unlockedAt: null, requirement: 3, type: 'rooms' },
  { id: 'rooms-all', name: 'Fullført tempel', nameKey: 'temple.achievements.roomsAll', description: 'Lås opp alle rom', descriptionKey: 'temple.achievements.roomsAllDesc', icon: '🏰', unlockedAt: null, requirement: 10, type: 'rooms' },
];

const INITIAL_PROGRESS: TempleProgress = {
  totalPoints: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  reflectionsCompleted: 0,
  diaryEntriesWritten: 0,
  chatSessionsHeld: 0,
  exercisesCompleted: 0,
  achievements: INITIAL_ACHIEVEMENTS,
};

const INITIAL_STATE: TempleState = {
  rooms: INITIAL_ROOMS,
  decorations: INITIAL_DECORATIONS,
  progress: INITIAL_PROGRESS,
  selectedTheme: 'default',
};

// ==================== CONTEXT ====================

interface TempleContextType {
  state: TempleState;
  isLoading: boolean;
  
  // Points & Progress
  addPoints: (activity: 'reflection' | 'diary' | 'chat' | 'exercise', customPoints?: number) => Promise<void>;
  updateStreak: () => Promise<void>;
  
  // Rooms
  unlockRoom: (roomId: string) => Promise<boolean>;
  getUnlockedRooms: () => TempleRoom[];
  getLockedRooms: () => TempleRoom[];
  getNextRoom: () => TempleRoom | null;
  
  // Decorations
  unlockDecoration: (decorationId: string) => Promise<boolean>;
  placeDecoration: (decorationId: string, roomId: string, position?: { x: number; y: number }) => Promise<void>;
  removeDecoration: (decorationId: string) => Promise<void>;
  getOwnedDecorations: () => Decoration[];
  getAvailableDecorations: () => Decoration[];
  
  // Achievements
  checkAchievements: () => Promise<Achievement[]>;
  getUnlockedAchievements: () => Achievement[];
  
  // Utilities
  calculateLevel: (points: number) => number;
  getPointsForNextLevel: () => number;
  resetTemple: () => Promise<void>;
}

const TempleContext = createContext<TempleContextType | undefined>(undefined);

const STORAGE_KEY = 'temple_state';

// Point values for activities
const POINT_VALUES = {
  reflection: 10,
  diary: 5,
  chat: 3,
  exercise: 5,
  streak: 2,
};

// ==================== PROVIDER ====================

export function TempleProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TempleState>(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(true);

  // Load state from storage on mount
  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Merge with initial state to handle new rooms/decorations added in updates
        setState({
          ...INITIAL_STATE,
          ...parsed,
          rooms: INITIAL_ROOMS.map(room => {
            const savedRoom = parsed.rooms?.find((r: TempleRoom) => r.id === room.id);
            return savedRoom ? { ...room, ...savedRoom } : room;
          }),
          decorations: INITIAL_DECORATIONS.map(dec => {
            const savedDec = parsed.decorations?.find((d: Decoration) => d.id === dec.id);
            return savedDec ? { ...dec, ...savedDec } : dec;
          }),
          progress: {
            ...INITIAL_PROGRESS,
            ...parsed.progress,
            achievements: INITIAL_ACHIEVEMENTS.map(ach => {
              const savedAch = parsed.progress?.achievements?.find((a: Achievement) => a.id === ach.id);
              return savedAch ? { ...ach, ...savedAch } : ach;
            }),
          },
        });
      }
    } catch (error) {
      console.error('Error loading temple state:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveState = async (newState: TempleState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
    } catch (error) {
      console.error('Error saving temple state:', error);
    }
  };

  const calculateLevel = (points: number): number => {
    // Levels: 1-10, with increasing point requirements
    // Level 1: 0-49, Level 2: 50-149, Level 3: 150-299, etc.
    if (points < 50) return 1;
    if (points < 150) return 2;
    if (points < 300) return 3;
    if (points < 500) return 4;
    if (points < 750) return 5;
    if (points < 1000) return 6;
    if (points < 1500) return 7;
    if (points < 2000) return 8;
    if (points < 3000) return 9;
    return 10;
  };

  const getPointsForNextLevel = (): number => {
    const thresholds = [50, 150, 300, 500, 750, 1000, 1500, 2000, 3000];
    const currentLevel = calculateLevel(state.progress.totalPoints);
    if (currentLevel >= 10) return state.progress.totalPoints;
    return thresholds[currentLevel - 1];
  };

  const addPoints = async (activity: 'reflection' | 'diary' | 'chat' | 'exercise', customPoints?: number) => {
    const points = customPoints ?? POINT_VALUES[activity];
    
    const newProgress = { ...state.progress };
    newProgress.totalPoints += points;
    newProgress.level = calculateLevel(newProgress.totalPoints);
    
    // Track activity type
    switch (activity) {
      case 'reflection':
        newProgress.reflectionsCompleted += 1;
        break;
      case 'diary':
        newProgress.diaryEntriesWritten += 1;
        break;
      case 'chat':
        newProgress.chatSessionsHeld += 1;
        break;
      case 'exercise':
        newProgress.exercisesCompleted += 1;
        break;
    }

    // Auto-unlock rooms and decorations based on new points
    const newRooms = state.rooms.map(room => ({
      ...room,
      unlocked: room.unlocked || newProgress.totalPoints >= room.requiredPoints,
    }));

    const newDecorations = state.decorations.map(dec => ({
      ...dec,
      owned: dec.owned || newProgress.totalPoints >= dec.requiredPoints,
    }));

    const newState = {
      ...state,
      rooms: newRooms,
      decorations: newDecorations,
      progress: newProgress,
    };

    setState(newState);
    await saveState(newState);
    await checkAchievements();
  };

  const updateStreak = async () => {
    const today = new Date().toDateString();
    const newProgress = { ...state.progress };

    if (newProgress.lastActiveDate) {
      const lastDate = new Date(newProgress.lastActiveDate);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      if (lastDate.toDateString() === yesterday.toDateString()) {
        // Consecutive day - increment streak
        newProgress.currentStreak += 1;
        newProgress.totalPoints += POINT_VALUES.streak * newProgress.currentStreak;
      } else if (lastDate.toDateString() !== today) {
        // Streak broken
        newProgress.currentStreak = 1;
      }
      // If same day, don't change streak
    } else {
      // First time using
      newProgress.currentStreak = 1;
    }

    newProgress.longestStreak = Math.max(newProgress.longestStreak, newProgress.currentStreak);
    newProgress.lastActiveDate = today;

    const newState = { ...state, progress: newProgress };
    setState(newState);
    await saveState(newState);
  };

  const unlockRoom = async (roomId: string): Promise<boolean> => {
    const room = state.rooms.find(r => r.id === roomId);
    if (!room || room.unlocked) return false;
    if (state.progress.totalPoints < room.requiredPoints) return false;

    const newRooms = state.rooms.map(r =>
      r.id === roomId ? { ...r, unlocked: true } : r
    );

    const newState = { ...state, rooms: newRooms };
    setState(newState);
    await saveState(newState);
    return true;
  };

  const getUnlockedRooms = () => state.rooms.filter(r => r.unlocked);
  const getLockedRooms = () => state.rooms.filter(r => !r.unlocked);
  
  const getNextRoom = () => {
    const locked = getLockedRooms().sort((a, b) => a.requiredPoints - b.requiredPoints);
    return locked[0] || null;
  };

  const unlockDecoration = async (decorationId: string): Promise<boolean> => {
    const decoration = state.decorations.find(d => d.id === decorationId);
    if (!decoration || decoration.owned) return false;
    if (state.progress.totalPoints < decoration.requiredPoints) return false;

    const newDecorations = state.decorations.map(d =>
      d.id === decorationId ? { ...d, owned: true } : d
    );

    const newState = { ...state, decorations: newDecorations };
    setState(newState);
    await saveState(newState);
    return true;
  };

  const placeDecoration = async (decorationId: string, roomId: string, position?: { x: number; y: number }) => {
    const decoration = state.decorations.find(d => d.id === decorationId);
    const room = state.rooms.find(r => r.id === roomId);
    
    if (!decoration || !room || !decoration.owned || !room.unlocked) return;

    const newDecorations = state.decorations.map(d =>
      d.id === decorationId ? { ...d, placed: true, roomId, position } : d
    );

    const newRooms = state.rooms.map(r =>
      r.id === roomId
        ? { ...r, decorations: [...r.decorations.filter(d => d.id !== decorationId), { ...decoration, placed: true, roomId, position }] }
        : { ...r, decorations: r.decorations.filter(d => d.id !== decorationId) }
    );

    const newState = { ...state, decorations: newDecorations, rooms: newRooms };
    setState(newState);
    await saveState(newState);
  };

  const removeDecoration = async (decorationId: string) => {
    const newDecorations = state.decorations.map(d =>
      d.id === decorationId ? { ...d, placed: false, roomId: undefined, position: undefined } : d
    );

    const newRooms = state.rooms.map(r => ({
      ...r,
      decorations: r.decorations.filter(d => d.id !== decorationId),
    }));

    const newState = { ...state, decorations: newDecorations, rooms: newRooms };
    setState(newState);
    await saveState(newState);
  };

  const getOwnedDecorations = () => state.decorations.filter(d => d.owned);
  const getAvailableDecorations = () => state.decorations.filter(d => d.owned && !d.placed);

  const checkAchievements = async (): Promise<Achievement[]> => {
    const newlyUnlocked: Achievement[] = [];
    const now = new Date().toISOString();
    
    const updatedAchievements = state.progress.achievements.map(ach => {
      if (ach.unlockedAt) return ach; // Already unlocked
      
      let shouldUnlock = false;
      
      switch (ach.type) {
        case 'reflections':
          shouldUnlock = state.progress.reflectionsCompleted >= ach.requirement;
          break;
        case 'diary':
          shouldUnlock = state.progress.diaryEntriesWritten >= ach.requirement;
          break;
        case 'chat':
          shouldUnlock = state.progress.chatSessionsHeld >= ach.requirement;
          break;
        case 'exercises':
          shouldUnlock = state.progress.exercisesCompleted >= ach.requirement;
          break;
        case 'streak':
          shouldUnlock = state.progress.currentStreak >= ach.requirement;
          break;
        case 'points':
          shouldUnlock = state.progress.totalPoints >= ach.requirement;
          break;
        case 'rooms':
          shouldUnlock = getUnlockedRooms().length >= ach.requirement;
          break;
      }
      
      if (shouldUnlock) {
        const unlockedAch = { ...ach, unlockedAt: now };
        newlyUnlocked.push(unlockedAch);
        return unlockedAch;
      }
      
      return ach;
    });

    if (newlyUnlocked.length > 0) {
      const newProgress = { ...state.progress, achievements: updatedAchievements };
      const newState = { ...state, progress: newProgress };
      setState(newState);
      await saveState(newState);
    }

    return newlyUnlocked;
  };

  const getUnlockedAchievements = () => 
    state.progress.achievements.filter(a => a.unlockedAt !== null);

  const resetTemple = async () => {
    setState(INITIAL_STATE);
    await saveState(INITIAL_STATE);
  };

  return (
    <TempleContext.Provider
      value={{
        state,
        isLoading,
        addPoints,
        updateStreak,
        unlockRoom,
        getUnlockedRooms,
        getLockedRooms,
        getNextRoom,
        unlockDecoration,
        placeDecoration,
        removeDecoration,
        getOwnedDecorations,
        getAvailableDecorations,
        checkAchievements,
        getUnlockedAchievements,
        calculateLevel,
        getPointsForNextLevel,
        resetTemple,
      }}
    >
      {children}
    </TempleContext.Provider>
  );
}

// ==================== HOOK ====================

export function useTemple() {
  const context = useContext(TempleContext);
  if (!context) {
    throw new Error('useTemple must be used within a TempleProvider');
  }
  return context;
}
