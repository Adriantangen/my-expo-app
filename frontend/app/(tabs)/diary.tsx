import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  images?: string[];
  ai_reflection?: string;
  ai_exercise?: string;
  created_at: string;
}

// Writing prompts to inspire
const WRITING_PROMPTS = [
  'writingPrompt1',
  'writingPrompt2', 
  'writingPrompt3',
  'writingPrompt4',
  'writingPrompt5',
  'writingPrompt6',
  'writingPrompt7',
  'writingPrompt8',
];

// Mood options with emojis
const MOODS = [
  { id: 'amazing', emoji: '🌟', color: '#FFD700' },
  { id: 'happy', emoji: '😊', color: '#98D8AA' },
  { id: 'good', emoji: '🙂', color: '#A8D8EA' },
  { id: 'okay', emoji: '😐', color: '#F9E79F' },
  { id: 'sad', emoji: '😔', color: '#D4A5A5' },
  { id: 'anxious', emoji: '😰', color: '#C9B1FF' },
  { id: 'angry', emoji: '😤', color: '#FFB4B4' },
];

export default function DiaryScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { token } = useAuth();
  
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [diaryText, setDiaryText] = useState('');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        t('permissionRequired') || 'Tillatelse kreves',
        t('photoPermissionMessage') || 'Vi trenger tilgang til bildene dine for å legge til bilder i dagboken.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 4,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets) {
      const newImages = result.assets
        .filter(asset => asset.base64)
        .map(asset => `data:image/jpeg;base64,${asset.base64}`);
      
      setSelectedImages(prev => [...prev, ...newImages].slice(0, 4));
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert(
        t('permissionRequired') || 'Tillatelse kreves',
        t('cameraPermissionMessage') || 'Vi trenger tilgang til kameraet for å ta bilder.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0]?.base64) {
      const newImage = `data:image/jpeg;base64,${result.assets[0].base64}`;
      setSelectedImages(prev => [...prev, newImage].slice(0, 4));
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const fetchEntries = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setEntries(data);
      }
    } catch (error) {
      console.log('Failed to fetch entries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchEntries();
      // Random prompt each time
      setCurrentPromptIndex(Math.floor(Math.random() * WRITING_PROMPTS.length));
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchEntries();
  };

  const getLocale = () => {
    const lang = i18n.language || 'no';
    return lang === 'no' ? 'nb-NO' : lang;
  };

  const formatDate = (date: Date) => {
    return {
      dayName: date.toLocaleDateString(getLocale(), { weekday: 'long' }),
      day: date.getDate(),
      month: date.toLocaleDateString(getLocale(), { month: 'long' }),
      year: date.getFullYear(),
    };
  };

  const getEntriesForDate = (date: Date) => {
    return entries.filter(entry => {
      const entryDate = new Date(entry.created_at);
      return entryDate.toDateString() === date.toDateString();
    });
  };

  const getCalendarDays = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    // Add empty days for padding
    for (let i = 0; i < (startingDay === 0 ? 6 : startingDay - 1); i++) {
      days.push(null);
    }
    // Add actual days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const hasEntryOnDate = (date: Date | null) => {
    if (!date) return false;
    return entries.some(entry => {
      const entryDate = new Date(entry.created_at);
      return entryDate.toDateString() === date.toDateString();
    });
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    return date.toDateString() === new Date().toDateString();
  };

  const isSelected = (date: Date | null) => {
    if (!date) return false;
    return date.toDateString() === selectedDate.toDateString();
  };

  const saveEntry = async () => {
    if (!diaryText.trim() && selectedImages.length === 0) return;
    
    setSaving(true);
    try {
      const feelings = selectedMood ? [selectedMood] : ['content'];
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          situation: diaryText.trim(),
          feelings: feelings,
          thoughts: '',
          body_sensations: '',
          images: selectedImages,
        }),
      });
      
      if (response.ok) {
        setDiaryText('');
        setSelectedMood(null);
        setSelectedImages([]);
        setShowWriteModal(false);
        fetchEntries();
      }
    } catch (error) {
      console.log('Failed to save entry:', error);
    } finally {
      setSaving(false);
    }
  };

  const navigateMonth = (direction: number) => {
    const newDate = new Date(selectedDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setSelectedDate(newDate);
  };

  const getMoodEmoji = (feelings: string[]) => {
    const mood = MOODS.find(m => feelings.includes(m.id));
    if (mood) return mood.emoji;
    if (feelings.includes('grateful') || feelings.includes('excited')) return '🌟';
    if (feelings.includes('calm') || feelings.includes('peaceful')) return '😌';
    if (feelings.includes('lonely')) return '😔';
    if (feelings.includes('stressed') || feelings.includes('overwhelmed')) return '😰';
    return '📝';
  };

  const todaysEntries = getEntriesForDate(new Date());
  const selectedDateEntries = getEntriesForDate(selectedDate);
  const dateInfo = formatDate(selectedDate);
  const totalEntries = entries.length;
  const streakDays = calculateStreak();

  function calculateStreak() {
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      if (hasEntryOnDate(checkDate)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B7355" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B7355" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.diaryIcon}>📔</Text>
            <View>
              <Text style={styles.title}>{t('myDiary') || 'Min dagbok'}</Text>
              <Text style={styles.subtitle}>{t('diaryWelcome') || 'Dine tanker, dine øyeblikk'}</Text>
            </View>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statEmoji}>📖</Text>
            <Text style={styles.statNumber}>{totalEntries}</Text>
            <Text style={styles.statLabel}>{t('entries') || 'innlegg'}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statNumber}>{streakDays}</Text>
            <Text style={styles.statLabel}>{t('dayStreak') || 'dager på rad'}</Text>
          </View>
        </View>

        {/* Today's Writing Card */}
        <TouchableOpacity 
          style={styles.writeCard}
          onPress={() => setShowWriteModal(true)}
          activeOpacity={0.9}
        >
          <View style={styles.writeCardHeader}>
            <Text style={styles.writeCardDate}>
              {new Date().toLocaleDateString(getLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}
            </Text>
            {todaysEntries.length > 0 && (
              <View style={styles.writtenBadge}>
                <Ionicons name="checkmark" size={12} color="#FFF" />
                <Text style={styles.writtenBadgeText}>{t('written') || 'Skrevet'}</Text>
              </View>
            )}
          </View>
          
          <Text style={styles.writePrompt}>
            {t(WRITING_PROMPTS[currentPromptIndex]) || 'Hva tenker du på i dag?'}
          </Text>
          
          <View style={styles.writeCardFooter}>
            <Ionicons name="pencil" size={18} color="#8B7355" />
            <Text style={styles.writeCardAction}>
              {todaysEntries.length > 0 
                ? (t('writeMore') || 'Skriv mer...') 
                : (t('startWriting') || 'Begynn å skrive...')}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Mini Calendar */}
        <View style={styles.calendarSection}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => navigateMonth(-1)} style={styles.calendarNav}>
              <Ionicons name="chevron-back" size={20} color="#8B7355" />
            </TouchableOpacity>
            <Text style={styles.calendarMonth}>
              {selectedDate.toLocaleDateString(getLocale(), { month: 'long', year: 'numeric' })}
            </Text>
            <TouchableOpacity onPress={() => navigateMonth(1)} style={styles.calendarNav}>
              <Ionicons name="chevron-forward" size={20} color="#8B7355" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.calendarWeekdays}>
            {['M', 'T', 'O', 'T', 'F', 'L', 'S'].map((day, i) => (
              <Text key={i} style={styles.calendarWeekday}>{day}</Text>
            ))}
          </View>
          
          <View style={styles.calendarGrid}>
            {getCalendarDays().map((date, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.calendarDay,
                  isToday(date) && styles.calendarDayToday,
                  isSelected(date) && styles.calendarDaySelected,
                ]}
                onPress={() => date && setSelectedDate(date)}
                disabled={!date}
              >
                {date && (
                  <>
                    <Text style={[
                      styles.calendarDayText,
                      isToday(date) && styles.calendarDayTextToday,
                      isSelected(date) && styles.calendarDayTextSelected,
                    ]}>
                      {date.getDate()}
                    </Text>
                    {hasEntryOnDate(date) && (
                      <View style={[
                        styles.calendarDot,
                        isSelected(date) && styles.calendarDotSelected,
                      ]} />
                    )}
                  </>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Selected Date Entries */}
        {selectedDateEntries.length > 0 && (
          <View style={styles.entriesSection}>
            <Text style={styles.entriesSectionTitle}>
              {isToday(selectedDate) 
                ? (t('todaysEntries') || 'Dagens innlegg')
                : dateInfo.dayName + ' ' + dateInfo.day + '. ' + dateInfo.month
              }
            </Text>
            {selectedDateEntries.map((entry) => (
              <TouchableOpacity
                key={entry.entry_id}
                style={styles.entryCard}
                onPress={() => router.push(`/entry/${entry.entry_id}`)}
                activeOpacity={0.8}
              >
                <View style={styles.entryCardLeft}>
                  <Text style={styles.entryMood}>{getMoodEmoji(entry.feelings)}</Text>
                </View>
                <View style={styles.entryCardContent}>
                  <Text style={styles.entryTime}>
                    {new Date(entry.created_at).toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                  <Text style={styles.entryText} numberOfLines={3}>
                    {entry.situation}
                  </Text>
                  {entry.images && entry.images.length > 0 && (
                    <View style={styles.entryImagesRow}>
                      {entry.images.slice(0, 3).map((img, idx) => (
                        <Image key={idx} source={{ uri: img }} style={styles.entryImageThumb} />
                      ))}
                      {entry.images.length > 3 && (
                        <View style={styles.moreImagesIndicator}>
                          <Text style={styles.moreImagesText}>+{entry.images.length - 3}</Text>
                        </View>
                      )}
                    </View>
                  )}
                </View>
                <Ionicons name="chevron-forward" size={18} color="#C4A77D" />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Entries */}
        {entries.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={styles.recentTitle}>{t('recentEntries') || 'Nylige innlegg'}</Text>
            {entries.slice(0, 5).map((entry) => {
              const entryDate = new Date(entry.created_at);
              return (
                <TouchableOpacity
                  key={entry.entry_id}
                  style={styles.recentEntry}
                  onPress={() => router.push(`/entry/${entry.entry_id}`)}
                  activeOpacity={0.8}
                >
                  <View style={styles.recentEntryDate}>
                    <Text style={styles.recentEntryDay}>{entryDate.getDate()}</Text>
                    <Text style={styles.recentEntryMonth}>
                      {entryDate.toLocaleDateString(getLocale(), { month: 'short' })}
                    </Text>
                  </View>
                  <View style={styles.recentEntryContent}>
                    <Text style={styles.recentEntryText} numberOfLines={2}>
                      {entry.situation}
                    </Text>
                  </View>
                  <Text style={styles.recentEntryMood}>{getMoodEmoji(entry.feelings)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Empty state */}
        {entries.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>✨</Text>
            <Text style={styles.emptyTitle}>{t('startYourJourney') || 'Start din reise'}</Text>
            <Text style={styles.emptySubtitle}>
              {t('firstEntryMessage') || 'Skriv ditt første innlegg og begynn å dokumentere dine tanker'}
            </Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Write Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowWriteModal(true)}
        activeOpacity={0.9}
      >
        <Ionicons name="pencil" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* Write Modal */}
      <Modal
        visible={showWriteModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowWriteModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <SafeAreaView style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowWriteModal(false)} style={styles.modalClose}>
                <Ionicons name="close" size={24} color="#5D4E37" />
              </TouchableOpacity>
              <View style={styles.modalTitleContainer}>
                <Text style={styles.modalDate}>
                  {new Date().toLocaleDateString(getLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}
                </Text>
              </View>
              <TouchableOpacity 
                onPress={saveEntry}
                disabled={(!diaryText.trim() && selectedImages.length === 0) || saving}
                style={[styles.saveButton, ((!diaryText.trim() && selectedImages.length === 0) || saving) && styles.saveButtonDisabled]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.saveButtonText}>{t('save') || 'Lagre'}</Text>
                )}
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
              {/* Mood Selection */}
              <View style={styles.moodSection}>
                <Text style={styles.moodLabel}>{t('howDoYouFeel') || 'Hvordan føler du deg?'}</Text>
                <View style={styles.moodRow}>
                  {MOODS.map((mood) => (
                    <TouchableOpacity
                      key={mood.id}
                      style={[
                        styles.moodButton,
                        selectedMood === mood.id && { backgroundColor: mood.color + '40', borderColor: mood.color },
                      ]}
                      onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                    >
                      <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Image Section */}
              <View style={styles.imageSection}>
                <Text style={styles.moodLabel}>{t('addPhotos') || 'Legg til bilder'}</Text>
                <View style={styles.imageActions}>
                  <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                    <Ionicons name="images-outline" size={22} color="#8B7355" />
                    <Text style={styles.imageButtonText}>{t('gallery') || 'Galleri'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
                    <Ionicons name="camera-outline" size={22} color="#8B7355" />
                    <Text style={styles.imageButtonText}>{t('camera') || 'Kamera'}</Text>
                  </TouchableOpacity>
                </View>
                
                {selectedImages.length > 0 && (
                  <View style={styles.imagePreviewContainer}>
                    {selectedImages.map((image, index) => (
                      <View key={index} style={styles.imagePreviewWrapper}>
                        <Image source={{ uri: image }} style={styles.imagePreview} />
                        <TouchableOpacity 
                          style={styles.removeImageButton}
                          onPress={() => removeImage(index)}
                        >
                          <Ionicons name="close-circle" size={24} color="#E74C3C" />
                        </TouchableOpacity>
                      </View>
                    ))}
                    {selectedImages.length < 4 && (
                      <TouchableOpacity style={styles.addMoreImageButton} onPress={pickImage}>
                        <Ionicons name="add" size={28} color="#8B7355" />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>

              {/* Writing Area */}
              <View style={styles.writeSection}>
                <TextInput
                  style={styles.textArea}
                  placeholder={t('writeHere') || 'Skriv her...'}
                  placeholderTextColor="#B8A88A"
                  multiline
                  value={diaryText}
                  onChangeText={setDiaryText}
                  textAlignVertical="top"
                  autoFocus
                />
              </View>

              {/* Prompt Suggestions */}
              <View style={styles.promptsSection}>
                <Text style={styles.promptsLabel}>{t('needInspiration') || 'Trenger du inspirasjon?'}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {WRITING_PROMPTS.slice(0, 4).map((prompt, index) => (
                    <TouchableOpacity
                      key={index}
                      style={styles.promptChip}
                      onPress={() => setDiaryText(t(prompt) + '\n\n')}
                    >
                      <Text style={styles.promptChipText}>{t(prompt)}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Deep Reflection Option */}
              <TouchableOpacity
                style={styles.deepReflectionCard}
                onPress={() => {
                  setShowWriteModal(false);
                  router.push('/(tabs)/session');
                }}
              >
                <View style={styles.deepReflectionIcon}>
                  <Ionicons name="sparkles" size={24} color="#C4A77D" />
                </View>
                <View style={styles.deepReflectionContent}>
                  <Text style={styles.deepReflectionTitle}>
                    {t('guidedReflection') || 'Veiledet refleksjon'}
                  </Text>
                  <Text style={styles.deepReflectionSubtitle}>
                    {t('guidedReflectionDesc') || 'Få hjelp til å utforske tankene dine dypere'}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#C4A77D" />
              </TouchableOpacity>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF6F1',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  diaryIcon: {
    fontSize: 36,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#5D4E37',
    fontFamily: fontFamilies.headingBold,
  },
  subtitle: {
    fontSize: 14,
    color: '#8B7355',
    marginTop: 2,
  },
  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#5D4E37',
  },
  statLabel: {
    fontSize: 12,
    color: '#8B7355',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: '#E8DFD5',
    marginHorizontal: 20,
  },
  // Write Card
  writeCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
    borderWidth: 2,
    borderColor: '#E8DFD5',
    borderStyle: 'dashed',
  },
  writeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  writeCardDate: {
    fontSize: 14,
    color: '#8B7355',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  writtenBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#98D8AA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  writtenBadgeText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '600',
  },
  writePrompt: {
    fontSize: 18,
    color: '#5D4E37',
    fontWeight: '500',
    lineHeight: 26,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  writeCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  writeCardAction: {
    fontSize: 15,
    color: '#8B7355',
  },
  // Calendar
  calendarSection: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
    ...shadows.sm,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  calendarNav: {
    padding: 8,
  },
  calendarMonth: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5D4E37',
    textTransform: 'capitalize',
  },
  calendarWeekdays: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  calendarWeekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    color: '#8B7355',
    fontWeight: '500',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: (SCREEN_WIDTH - 72) / 7,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  calendarDayToday: {
    backgroundColor: '#F5EDE4',
  },
  calendarDaySelected: {
    backgroundColor: '#C4A77D',
  },
  calendarDayText: {
    fontSize: 14,
    color: '#5D4E37',
  },
  calendarDayTextToday: {
    fontWeight: '700',
  },
  calendarDayTextSelected: {
    color: '#FFF',
    fontWeight: '600',
  },
  calendarDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#C4A77D',
    position: 'absolute',
    bottom: 6,
  },
  calendarDotSelected: {
    backgroundColor: '#FFF',
  },
  // Entries Section
  entriesSection: {
    marginTop: 24,
  },
  entriesSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  entryCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    ...shadows.sm,
  },
  entryCardLeft: {
    marginRight: 14,
    marginTop: 4,
  },
  entryMood: {
    fontSize: 28,
  },
  entryCardContent: {
    flex: 1,
  },
  entryTime: {
    fontSize: 12,
    color: '#8B7355',
    marginBottom: 4,
  },
  entryText: {
    fontSize: 15,
    color: '#5D4E37',
    lineHeight: 22,
  },
  entryImagesRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 6,
  },
  entryImageThumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E8DFD5',
  },
  moreImagesIndicator: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E8DFD5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreImagesText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B7355',
  },
  // Recent Section
  recentSection: {
    marginTop: 24,
  },
  recentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 12,
  },
  recentEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    ...shadows.sm,
  },
  recentEntryDate: {
    width: 44,
    alignItems: 'center',
    marginRight: 12,
  },
  recentEntryDay: {
    fontSize: 20,
    fontWeight: '700',
    color: '#5D4E37',
  },
  recentEntryMonth: {
    fontSize: 11,
    color: '#8B7355',
    textTransform: 'uppercase',
  },
  recentEntryContent: {
    flex: 1,
  },
  recentEntryText: {
    fontSize: 14,
    color: '#5D4E37',
    lineHeight: 20,
  },
  recentEntryMood: {
    fontSize: 20,
    marginLeft: 8,
  },
  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#8B7355',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  // FAB
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#C4A77D',
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
  },
  // Modal
  modalContainer: {
    flex: 1,
    backgroundColor: '#FAF6F1',
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD5',
  },
  modalClose: {
    padding: 8,
  },
  modalTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  modalDate: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5D4E37',
    textTransform: 'capitalize',
  },
  saveButton: {
    backgroundColor: '#C4A77D',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 15,
  },
  modalScroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  // Mood Section
  moodSection: {
    paddingTop: 20,
    paddingBottom: 16,
  },
  moodLabel: {
    fontSize: 15,
    color: '#8B7355',
    marginBottom: 12,
    fontWeight: '500',
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8DFD5',
  },
  moodEmoji: {
    fontSize: 22,
  },
  // Image Section
  imageSection: {
    marginBottom: 20,
  },
  imageActions: {
    flexDirection: 'row',
    gap: 12,
  },
  imageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8DFD5',
    gap: 8,
  },
  imageButtonText: {
    fontSize: 14,
    color: '#8B7355',
    fontWeight: '500',
  },
  imagePreviewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 14,
  },
  imagePreviewWrapper: {
    position: 'relative',
  },
  imagePreview: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#E8DFD5',
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  addMoreImageButton: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#E8DFD5',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Write Section
  writeSection: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    minHeight: 200,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E8DFD5',
  },
  textArea: {
    flex: 1,
    padding: 20,
    fontSize: 17,
    color: '#5D4E37',
    lineHeight: 26,
    minHeight: 200,
  },
  // Prompts
  promptsSection: {
    marginBottom: 20,
  },
  promptsLabel: {
    fontSize: 14,
    color: '#8B7355',
    marginBottom: 10,
    fontWeight: '500',
  },
  promptChip: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E8DFD5',
  },
  promptChipText: {
    fontSize: 13,
    color: '#5D4E37',
  },
  // Deep Reflection
  deepReflectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9F0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#E8DFD5',
  },
  deepReflectionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  deepReflectionContent: {
    flex: 1,
  },
  deepReflectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 2,
  },
  deepReflectionSubtitle: {
    fontSize: 13,
    color: '#8B7355',
  },
});
