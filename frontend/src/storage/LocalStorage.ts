/**
 * LocalStorage - Håndterer all lokal datalagring for Mindary
 * All brukerdata lagres kun på enheten - ingen server-kommunikasjon
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Storage keys
const KEYS = {
  // Auth
  USER_PROFILE: 'mindary_user_profile',
  PIN_CODE: 'mindary_pin_code',
  BIOMETRIC_ENABLED: 'mindary_biometric_enabled',
  APP_SETUP_COMPLETE: 'mindary_setup_complete',
  AUTO_LOCK_TIMEOUT: 'mindary_auto_lock_timeout',
  
  // Diary
  DIARY_ENTRIES: 'mindary_diary_entries',
  DIARY_SETTINGS: 'mindary_diary_settings',
  
  // Daily Reflections (separate from diary)
  DAILY_REFLECTIONS: 'mindary_daily_reflections',
  
  // Mood History (for tracking 1-10 scale ratings)
  MOOD_HISTORY: 'mindary_mood_history',
  
  // Saved Chat Messages
  SAVED_CHAT_MESSAGES: 'mindary_saved_chat_messages',
  
  // Goals
  GOALS: 'mindary_goals',
  
  // Life events
  LIFE_EVENTS: 'mindary_life_events',
  
  // Game
  GAME_PROGRESS: 'mindary_game_progress',
  TROPHIES: 'mindary_trophies',
  
  // Settings
  APP_SETTINGS: 'mindary_app_settings',
  THEME: 'mindary_theme',
  LANGUAGE: 'mindary_language',
  NOTIFICATIONS: 'mindary_notifications',
};

// ============ SECURE STORAGE (for sensitive data) ============

async function secureSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    // Fallback for web - use localStorage with a warning
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function secureGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return await SecureStore.getItemAsync(key);
}

async function secureDelete(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

// ============ USER PROFILE ============

export interface LocalUserProfile {
  id: string;
  name: string;
  avatar?: string;
  gender?: string;
  age?: number;
  language: string;
  createdAt: string;
}

export async function saveUserProfile(profile: LocalUserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

export async function getUserProfile(): Promise<LocalUserProfile | null> {
  const data = await AsyncStorage.getItem(KEYS.USER_PROFILE);
  return data ? JSON.parse(data) : null;
}

export async function updateUserProfile(updates: Partial<LocalUserProfile>): Promise<LocalUserProfile | null> {
  const current = await getUserProfile();
  if (!current) return null;
  const updated = { ...current, ...updates };
  await saveUserProfile(updated);
  return updated;
}

// ============ PIN & BIOMETRIC ============

export async function setPinCode(pin: string): Promise<void> {
  await secureSet(KEYS.PIN_CODE, pin);
}

export async function verifyPinCode(pin: string): Promise<boolean> {
  const stored = await secureGet(KEYS.PIN_CODE);
  return stored === pin;
}

export async function hasPinCode(): Promise<boolean> {
  const pin = await secureGet(KEYS.PIN_CODE);
  return pin !== null && pin.length > 0;
}

export async function removePinCode(): Promise<void> {
  await secureDelete(KEYS.PIN_CODE);
}

export async function setBiometricEnabled(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.BIOMETRIC_ENABLED, JSON.stringify(enabled));
}

export async function isBiometricEnabled(): Promise<boolean> {
  const data = await AsyncStorage.getItem(KEYS.BIOMETRIC_ENABLED);
  return data ? JSON.parse(data) : false;
}

export async function setAppSetupComplete(complete: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.APP_SETUP_COMPLETE, JSON.stringify(complete));
}

export async function isAppSetupComplete(): Promise<boolean> {
  const data = await AsyncStorage.getItem(KEYS.APP_SETUP_COMPLETE);
  return data ? JSON.parse(data) : false;
}

// ============ DIARY ENTRIES ============

export interface LocalDiaryEntry {
  id: string;
  date: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  mood?: string;
  images?: string[];
  backgroundColor?: string;
  gratitude?: string;
  highlight?: string;
  bodySensations?: string;
  createdAt: string;
  updatedAt: string;
}

export async function saveDiaryEntry(entry: LocalDiaryEntry): Promise<void> {
  const entries = await getDiaryEntries();
  const existingIndex = entries.findIndex(e => e.id === entry.id);
  
  if (existingIndex >= 0) {
    entries[existingIndex] = { ...entry, updatedAt: new Date().toISOString() };
  } else {
    entries.push(entry);
  }
  
  await AsyncStorage.setItem(KEYS.DIARY_ENTRIES, JSON.stringify(entries));
}

export async function getDiaryEntries(): Promise<LocalDiaryEntry[]> {
  const data = await AsyncStorage.getItem(KEYS.DIARY_ENTRIES);
  return data ? JSON.parse(data) : [];
}

export async function getDiaryEntry(id: string): Promise<LocalDiaryEntry | null> {
  const entries = await getDiaryEntries();
  return entries.find(e => e.id === id) || null;
}

export async function deleteDiaryEntry(id: string): Promise<void> {
  const entries = await getDiaryEntries();
  const filtered = entries.filter(e => e.id !== id);
  await AsyncStorage.setItem(KEYS.DIARY_ENTRIES, JSON.stringify(filtered));
}

export async function getDiaryEntriesForDate(date: string): Promise<LocalDiaryEntry[]> {
  const entries = await getDiaryEntries();
  return entries.filter(e => e.date.startsWith(date.substring(0, 10)));
}

export async function clearAllDiaryEntries(): Promise<void> {
  await AsyncStorage.setItem(KEYS.DIARY_ENTRIES, JSON.stringify([]));
}

// ============ DIARY SETTINGS ============

export interface LocalDiarySettings {
  coverColor: string;
  coverDesign: string;
  coverDecoration: string;
  coverFont: string;
  coverFontSize: string;
  coverPattern: string;
}

export async function saveDiarySettings(settings: LocalDiarySettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.DIARY_SETTINGS, JSON.stringify(settings));
}

export async function getDiarySettings(): Promise<LocalDiarySettings | null> {
  const data = await AsyncStorage.getItem(KEYS.DIARY_SETTINGS);
  return data ? JSON.parse(data) : null;
}

// ============ GOALS ============

export interface LocalGoal {
  id: string;
  title: string;
  description?: string;
  category: string;
  targetDate?: string;
  targetDays?: number;
  progress: number;
  milestones: { id: string; title: string; completed: boolean }[];
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export async function saveGoal(goal: LocalGoal): Promise<void> {
  const goals = await getGoals();
  const existingIndex = goals.findIndex(g => g.id === goal.id);
  
  if (existingIndex >= 0) {
    goals[existingIndex] = { ...goal, updatedAt: new Date().toISOString() };
  } else {
    goals.push(goal);
  }
  
  await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(goals));
}

export async function getGoals(): Promise<LocalGoal[]> {
  const data = await AsyncStorage.getItem(KEYS.GOALS);
  return data ? JSON.parse(data) : [];
}

export async function deleteGoal(id: string): Promise<void> {
  const goals = await getGoals();
  const filtered = goals.filter(g => g.id !== id);
  await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(filtered));
}

// ============ LIFE EVENTS ============

export interface LocalLifeEvent {
  id: string;
  title: string;
  description?: string;
  date: string;
  category: string;
  importance: number;
  images?: string[];
  createdAt: string;
}

export async function saveLifeEvent(event: LocalLifeEvent): Promise<void> {
  const events = await getLifeEvents();
  const existingIndex = events.findIndex(e => e.id === event.id);
  
  if (existingIndex >= 0) {
    events[existingIndex] = event;
  } else {
    events.push(event);
  }
  
  await AsyncStorage.setItem(KEYS.LIFE_EVENTS, JSON.stringify(events));
}

export async function getLifeEvents(): Promise<LocalLifeEvent[]> {
  const data = await AsyncStorage.getItem(KEYS.LIFE_EVENTS);
  return data ? JSON.parse(data) : [];
}

export async function deleteLifeEvent(id: string): Promise<void> {
  const events = await getLifeEvents();
  const filtered = events.filter(e => e.id !== id);
  await AsyncStorage.setItem(KEYS.LIFE_EVENTS, JSON.stringify(filtered));
}

// ============ GAME PROGRESS ============

export interface LocalGameProgress {
  totalPoints: number;
  gamesPlayed: number;
  correctAnswers: number;
  streak: number;
  lastPlayedAt?: string;
  categoryProgress: Record<string, { played: number; correct: number }>;
}

export async function saveGameProgress(progress: LocalGameProgress): Promise<void> {
  await AsyncStorage.setItem(KEYS.GAME_PROGRESS, JSON.stringify(progress));
}

export async function getGameProgress(): Promise<LocalGameProgress> {
  const data = await AsyncStorage.getItem(KEYS.GAME_PROGRESS);
  return data ? JSON.parse(data) : {
    totalPoints: 0,
    gamesPlayed: 0,
    correctAnswers: 0,
    streak: 0,
    categoryProgress: {},
  };
}

// ============ TROPHIES ============

export interface LocalTrophy {
  id: string;
  unlockedAt: string;
}

export async function saveTrophy(trophy: LocalTrophy): Promise<void> {
  const trophies = await getTrophies();
  if (!trophies.find(t => t.id === trophy.id)) {
    trophies.push(trophy);
    await AsyncStorage.setItem(KEYS.TROPHIES, JSON.stringify(trophies));
  }
}

export async function getTrophies(): Promise<LocalTrophy[]> {
  const data = await AsyncStorage.getItem(KEYS.TROPHIES);
  return data ? JSON.parse(data) : [];
}

// ============ APP SETTINGS ============

export interface LocalAppSettings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  notificationsEnabled: boolean;
  reminderTime?: string;
  autoLockTimeout: number; // minutes, 0 = disabled
}

export async function saveAppSettings(settings: LocalAppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.APP_SETTINGS, JSON.stringify(settings));
}

export async function getAppSettings(): Promise<LocalAppSettings> {
  const data = await AsyncStorage.getItem(KEYS.APP_SETTINGS);
  return data ? JSON.parse(data) : {
    theme: 'light',
    language: 'no',
    notificationsEnabled: false,
    autoLockTimeout: 5,
  };
}

// ============ CLEAR ALL DATA ============

export async function clearAllData(): Promise<void> {
  const allKeys = Object.values(KEYS);
  await AsyncStorage.multiRemove(allKeys);
  
  // Also clear secure storage
  await secureDelete(KEYS.PIN_CODE);
}

// ============ EXPORT / BACKUP ============

// Old export function - kept for backward compatibility
export async function exportData(): Promise<object> {
  return {
    profile: await getUserProfile(),
    diaryEntries: await getDiaryEntries(),
    diarySettings: await getDiarySettings(),
    goals: await getGoals(),
    lifeEvents: await getLifeEvents(),
    gameProgress: await getGameProgress(),
    trophies: await getTrophies(),
    settings: await getAppSettings(),
    exportedAt: new Date().toISOString(),
  };
}

export async function importData(data: any): Promise<void> {
  if (data.profile) await saveUserProfile(data.profile);
  if (data.diaryEntries) await AsyncStorage.setItem(KEYS.DIARY_ENTRIES, JSON.stringify(data.diaryEntries));
  if (data.diarySettings) await saveDiarySettings(data.diarySettings);
  if (data.goals) await AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(data.goals));
  if (data.lifeEvents) await AsyncStorage.setItem(KEYS.LIFE_EVENTS, JSON.stringify(data.lifeEvents));
  if (data.gameProgress) await saveGameProgress(data.gameProgress);
  if (data.trophies) await AsyncStorage.setItem(KEYS.TROPHIES, JSON.stringify(data.trophies));
  if (data.settings) await saveAppSettings(data.settings);
}

// Generate unique ID
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ============ DAILY REFLECTIONS ============

export interface DailyReflection {
  id: string;
  date: string;
  category: string;
  gratitude?: string;
  highlight?: string;
  learning?: string;
  responses: Record<string, string>;
  createdAt: string;
  aiSummary?: {
    validation: string;
    support: string;
    exerciseTitle: string;
    exerciseDescription: string;
  };
}

export async function getDailyReflections(): Promise<DailyReflection[]> {
  const data = await AsyncStorage.getItem(KEYS.DAILY_REFLECTIONS);
  return data ? JSON.parse(data) : [];
}

export async function saveDailyReflection(reflection: DailyReflection): Promise<void> {
  const reflections = await getDailyReflections();
  reflections.unshift(reflection); // Add to beginning
  await AsyncStorage.setItem(KEYS.DAILY_REFLECTIONS, JSON.stringify(reflections));
}

export async function deleteDailyReflection(id: string): Promise<void> {
  const reflections = await getDailyReflections();
  const filtered = reflections.filter(r => r.id !== id);
  await AsyncStorage.setItem(KEYS.DAILY_REFLECTIONS, JSON.stringify(filtered));
}

// ============ SAVED CHAT MESSAGES ============

export interface SavedChatMessage {
  id: string;
  message: string;
  savedAt: string;
  note?: string;
}

export async function getSavedChatMessages(): Promise<SavedChatMessage[]> {
  const data = await AsyncStorage.getItem(KEYS.SAVED_CHAT_MESSAGES);
  return data ? JSON.parse(data) : [];
}

export async function saveChatMessage(message: SavedChatMessage): Promise<void> {
  const messages = await getSavedChatMessages();
  messages.unshift(message); // Add to beginning
  await AsyncStorage.setItem(KEYS.SAVED_CHAT_MESSAGES, JSON.stringify(messages));
}

export async function deleteSavedChatMessage(id: string): Promise<void> {
  const messages = await getSavedChatMessages();
  const filtered = messages.filter(m => m.id !== id);
  await AsyncStorage.setItem(KEYS.SAVED_CHAT_MESSAGES, JSON.stringify(filtered));
}


// ============ MOOD HISTORY (1-10 Scale Tracking) ============

export interface MoodEntry {
  id: string;
  date: string;
  rating: number; // 1-10 scale
  createdAt: string;
}

export async function getMoodHistory(): Promise<MoodEntry[]> {
  const data = await AsyncStorage.getItem(KEYS.MOOD_HISTORY);
  return data ? JSON.parse(data) : [];
}

export async function saveMoodEntry(entry: MoodEntry): Promise<void> {
  const history = await getMoodHistory();
  history.unshift(entry); // Add to beginning (most recent first)
  // Keep last 30 days of entries
  const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
  const filtered = history.filter(h => new Date(h.createdAt).getTime() > thirtyDaysAgo);
  await AsyncStorage.setItem(KEYS.MOOD_HISTORY, JSON.stringify(filtered));
}

export async function getMoodHistoryForChart(): Promise<{ date: string; rating: number }[]> {
  const history = await getMoodHistory();
  // Get last 7 entries, reversed for chronological order (oldest first)
  return history
    .slice(0, 7)
    .reverse()
    .map(h => ({
      date: new Date(h.createdAt).toLocaleDateString('no-NO', { weekday: 'short' }),
      rating: h.rating,
    }));
}


// ============ BACKUP & RESTORE ============

export interface BackupData {
  version: string;
  createdAt: string;
  userProfile: any;
  diaryEntries: LocalDiaryEntry[];
  dailyReflections: DailyReflection[];
  moodHistory: MoodEntry[];
  savedChatMessages: SavedChatMessage[];
  goals: any[];
  lifeEvents: any[];
  settings: {
    theme: string | null;
    language: string | null;
    notifications: any;
    diarySettings: any;
  };
}

/**
 * Eksporterer all brukerdata til en JSON-streng
 * Inkluderer ikke PIN-kode eller biometriske innstillinger av sikkerhetsgrunner
 */
export async function exportAllData(): Promise<string> {
  try {
    const [
      userProfile,
      diaryEntries,
      dailyReflections,
      moodHistory,
      savedChatMessages,
      goals,
      lifeEvents,
      theme,
      language,
      notifications,
      diarySettings,
    ] = await Promise.all([
      getUserProfile(),
      getDiaryEntries(),
      getDailyReflections(),
      getMoodHistory(),
      getSavedChatMessages(),
      getGoals(),
      getLifeEvents(),
      AsyncStorage.getItem(KEYS.THEME),
      AsyncStorage.getItem(KEYS.LANGUAGE),
      AsyncStorage.getItem(KEYS.NOTIFICATIONS),
      AsyncStorage.getItem(KEYS.DIARY_SETTINGS),
    ]);

    const backupData: BackupData = {
      version: '1.0',
      createdAt: new Date().toISOString(),
      userProfile,
      diaryEntries,
      dailyReflections,
      moodHistory,
      savedChatMessages,
      goals,
      lifeEvents,
      settings: {
        theme,
        language,
        notifications: notifications ? JSON.parse(notifications) : null,
        diarySettings: diarySettings ? JSON.parse(diarySettings) : null,
      },
    };

    return JSON.stringify(backupData, null, 2);
  } catch (error) {
    console.error('Error exporting data:', error);
    throw new Error('Kunne ikke eksportere data');
  }
}

/**
 * Importerer brukerdata fra en backup-fil
 * Overskriver eksisterende data
 */
export async function importAllData(jsonString: string): Promise<{ success: boolean; message: string }> {
  try {
    const backupData: BackupData = JSON.parse(jsonString);

    // Valider at det er en gyldig backup
    if (!backupData.version || !backupData.createdAt) {
      return { success: false, message: 'Ugyldig backup-fil' };
    }

    // Importer all data
    await Promise.all([
      // User profile (uten å overskrive PIN)
      backupData.userProfile && saveUserProfile(backupData.userProfile),
      
      // Diary entries
      backupData.diaryEntries && AsyncStorage.setItem(KEYS.DIARY_ENTRIES, JSON.stringify(backupData.diaryEntries)),
      
      // Daily reflections
      backupData.dailyReflections && AsyncStorage.setItem(KEYS.DAILY_REFLECTIONS, JSON.stringify(backupData.dailyReflections)),
      
      // Mood history
      backupData.moodHistory && AsyncStorage.setItem(KEYS.MOOD_HISTORY, JSON.stringify(backupData.moodHistory)),
      
      // Saved chat messages
      backupData.savedChatMessages && AsyncStorage.setItem(KEYS.SAVED_CHAT_MESSAGES, JSON.stringify(backupData.savedChatMessages)),
      
      // Goals
      backupData.goals && AsyncStorage.setItem(KEYS.GOALS, JSON.stringify(backupData.goals)),
      
      // Life events
      backupData.lifeEvents && AsyncStorage.setItem(KEYS.LIFE_EVENTS, JSON.stringify(backupData.lifeEvents)),
      
      // Settings
      backupData.settings?.theme && AsyncStorage.setItem(KEYS.THEME, backupData.settings.theme),
      backupData.settings?.language && AsyncStorage.setItem(KEYS.LANGUAGE, backupData.settings.language),
      backupData.settings?.notifications && AsyncStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(backupData.settings.notifications)),
      backupData.settings?.diarySettings && AsyncStorage.setItem(KEYS.DIARY_SETTINGS, JSON.stringify(backupData.settings.diarySettings)),
    ]);

    const backupDate = new Date(backupData.createdAt).toLocaleDateString('no-NO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return { 
      success: true, 
      message: `Data gjenopprettet fra backup (${backupDate})` 
    };
  } catch (error) {
    console.error('Error importing data:', error);
    return { success: false, message: 'Kunne ikke lese backup-filen. Sjekk at filen er gyldig.' };
  }
}

/**
 * Henter statistikk om lagret data for visning til bruker
 */
export async function getDataStatistics(): Promise<{
  diaryCount: number;
  reflectionCount: number;
  moodCount: number;
  goalsCount: number;
  lastBackup: string | null;
}> {
  const [diary, reflections, mood, goals, lastBackup] = await Promise.all([
    getDiaryEntries(),
    getDailyReflections(),
    getMoodHistory(),
    getGoals(),
    AsyncStorage.getItem('mindary_last_backup'),
  ]);

  return {
    diaryCount: diary.length,
    reflectionCount: reflections.length,
    moodCount: mood.length,
    goalsCount: goals.length,
    lastBackup,
  };
}

/**
 * Lagrer tidspunkt for siste backup
 */
export async function setLastBackupTime(): Promise<void> {
  await AsyncStorage.setItem('mindary_last_backup', new Date().toISOString());
}
