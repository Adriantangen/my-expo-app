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
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../src/context/AuthContext';
import { fontFamilies } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface DiaryEntry {
  entry_id: string;
  situation: string;
  feelings: string[];
  thoughts: string;
  ai_reflection?: string;
  ai_exercise?: string;
  images?: string[];
  created_at: string;
}

// Mood options with warm colors
const MOODS = [
  { id: 'amazing', emoji: '🌟', label: 'Fantastisk', color: '#FFD700' },
  { id: 'happy', emoji: '😊', label: 'Glad', color: '#F9C74F' },
  { id: 'good', emoji: '🙂', label: 'Bra', color: '#90BE6D' },
  { id: 'okay', emoji: '😐', label: 'Greit', color: '#ADB5BD' },
  { id: 'sad', emoji: '😔', label: 'Trist', color: '#577590' },
  { id: 'anxious', emoji: '😰', label: 'Urolig', color: '#9D8189' },
];

// Daily writing prompts
const PROMPTS = [
  "Hva er du takknemlig for i dag?",
  "Hva var det beste som skjedde i dag?",
  "Hvordan føler du deg akkurat nå?",
  "Hva ønsker du å oppnå denne uken?",
  "Hva har du lært om deg selv nylig?",
  "Hvilke tanker har du på hjertet?",
  "Hva drømte du om i natt?",
  "Hva ville gjort dagen din bedre?",
];

export default function DiaryScreen() {
  const { t, i18n } = useTranslation();
  const { token } = useAuth();
  
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showWriteModal, setShowWriteModal] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [diaryText, setDiaryText] = useState('');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Get a random daily prompt
  const dailyPrompt = PROMPTS[new Date().getDate() % PROMPTS.length];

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      weekday: date.toLocaleDateString(getLocale(), { weekday: 'long' }),
      month: date.toLocaleDateString(getLocale(), { month: 'long' }),
      year: date.getFullYear(),
      time: date.toLocaleTimeString(getLocale(), { hour: '2-digit', minute: '2-digit' }),
      full: date.toLocaleDateString(getLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    };
  };

  const getMoodEmoji = (feelings: string[]) => {
    const mood = MOODS.find(m => feelings.includes(m.id));
    if (mood) return mood.emoji;
    if (feelings.includes('grateful') || feelings.includes('excited')) return '🌟';
    if (feelings.includes('calm') || feelings.includes('peaceful') || feelings.includes('content')) return '😌';
    if (feelings.includes('lonely')) return '😔';
    if (feelings.includes('stressed') || feelings.includes('overwhelmed')) return '😰';
    if (feelings.includes('angry') || feelings.includes('frustrated')) return '😤';
    return '📝';
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('permissionRequired') || 'Tillatelse kreves', 
        t('photoPermissionMessage') || 'Vi trenger tilgang til bildene dine.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 4 - selectedImages.length,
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
        t('cameraPermissionMessage') || 'Vi trenger tilgang til kameraet.'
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

  const saveEntry = async () => {
    if (!diaryText.trim() && selectedImages.length === 0) return;
    
    setSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/diary`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          situation: diaryText.trim(),
          feelings: selectedMood ? [selectedMood] : ['content'],
          thoughts: '',
          body_sensations: '',
          images: selectedImages,
        }),
      });
      
      if (response.ok) {
        resetWriteModal();
        fetchEntries();
      }
    } catch (error) {
      console.log('Failed to save entry:', error);
    } finally {
      setSaving(false);
    }
  };

  const resetWriteModal = () => {
    setDiaryText('');
    setSelectedMood(null);
    setSelectedImages([]);
    setShowWriteModal(false);
  };

  const openEntry = (entry: DiaryEntry) => {
    setSelectedEntry(entry);
    setShowEntryModal(true);
  };

  const openImage = (imageUri: string) => {
    setViewingImage(imageUri);
    setShowImageViewer(true);
  };

  const todayStr = new Date().toLocaleDateString(getLocale(), { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long' 
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#B8860B" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Beautiful Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.diaryIcon}>📔</Text>
          <View>
            <Text style={styles.headerTitle}>{t('myDiary') || 'Min dagbok'}</Text>
            <Text style={styles.headerDate}>{todayStr}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#B8860B" />
        }
      >
        {/* Write Card - Main CTA */}
        <TouchableOpacity 
          style={styles.writeCard} 
          onPress={() => setShowWriteModal(true)} 
          activeOpacity={0.9}
        >
          <View style={styles.writeCardInner}>
            <View style={styles.writeCardLeft}>
              <View style={styles.penCircle}>
                <Text style={styles.penEmoji}>✍️</Text>
              </View>
            </View>
            <View style={styles.writeCardContent}>
              <Text style={styles.writeCardTitle}>{t('writeToday') || 'Skriv i dag'}</Text>
              <Text style={styles.writeCardPrompt}>{dailyPrompt}</Text>
            </View>
            <View style={styles.writeCardArrow}>
              <Ionicons name="arrow-forward-circle" size={32} color="#D4A574" />
            </View>
          </View>
        </TouchableOpacity>

        {/* Diary Entries */}
        {entries.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyBook}>
              <Text style={styles.emptyEmoji}>📖</Text>
            </View>
            <Text style={styles.emptyTitle}>{t('emptyDiary') || 'Din dagbok venter'}</Text>
            <Text style={styles.emptySubtitle}>
              {t('startWriting') || 'Begynn å skrive og start din reise'}
            </Text>
            <TouchableOpacity 
              style={styles.emptyButton} 
              onPress={() => setShowWriteModal(true)}
            >
              <Text style={styles.emptyButtonText}>Skriv ditt første innlegg</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.entriesSection}>
            <Text style={styles.sectionTitle}>Dine innlegg</Text>
            <View style={styles.entriesList}>
              {entries.map((entry, index) => {
                const dateInfo = formatDate(entry.created_at);
                const hasImages = entry.images && entry.images.length > 0;
                
                return (
                  <TouchableOpacity
                    key={entry.entry_id}
                    style={styles.entryCard}
                    onPress={() => openEntry(entry)}
                    activeOpacity={0.85}
                  >
                    {/* Date Badge */}
                    <View style={styles.entryDateBadge}>
                      <Text style={styles.entryDateDay}>{dateInfo.day}</Text>
                      <Text style={styles.entryDateMonth}>{dateInfo.month.slice(0, 3)}</Text>
                    </View>
                    
                    {/* Content */}
                    <View style={styles.entryContent}>
                      <View style={styles.entryHeader}>
                        <Text style={styles.entryWeekday}>{dateInfo.weekday}</Text>
                        <Text style={styles.entryMood}>{getMoodEmoji(entry.feelings)}</Text>
                      </View>
                      
                      <Text style={styles.entryText} numberOfLines={3}>
                        {entry.situation}
                      </Text>
                      
                      {/* Images Preview */}
                      {hasImages && (
                        <View style={styles.entryImagesRow}>
                          {entry.images!.slice(0, 3).map((img, idx) => (
                            <View key={idx} style={styles.entryImageThumb}>
                              <Image source={{ uri: img }} style={styles.entryThumbImage} />
                            </View>
                          ))}
                          {entry.images!.length > 3 && (
                            <View style={styles.entryImageMore}>
                              <Text style={styles.entryImageMoreText}>+{entry.images!.length - 3}</Text>
                            </View>
                          )}
                          <View style={styles.imageIndicator}>
                            <Ionicons name="images" size={14} color="#B8860B" />
                          </View>
                        </View>
                      )}
                      
                      <Text style={styles.entryTime}>kl. {dateInfo.time}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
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
        <Ionicons name="pencil" size={26} color="#FFF" />
      </TouchableOpacity>

      {/* Write Modal - Cozy Notebook Style */}
      <Modal 
        visible={showWriteModal} 
        animationType="slide" 
        presentationStyle="fullScreen" 
        onRequestClose={resetWriteModal}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
          style={styles.writeModalContainer}
        >
          <SafeAreaView style={styles.writeModalContent}>
            {/* Modal Header */}
            <View style={styles.writeModalHeader}>
              <TouchableOpacity onPress={resetWriteModal} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={24} color="#8B7355" />
              </TouchableOpacity>
              <View style={styles.modalTitleArea}>
                <Text style={styles.modalTitle}>📝 Nytt innlegg</Text>
                <Text style={styles.modalSubtitle}>{todayStr}</Text>
              </View>
              <TouchableOpacity 
                onPress={saveEntry}
                disabled={(!diaryText.trim() && selectedImages.length === 0) || saving}
                style={[
                  styles.saveBtn, 
                  ((!diaryText.trim() && selectedImages.length === 0) || saving) && styles.saveBtnDisabled
                ]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.saveBtnText}>{t('save') || 'Lagre'}</Text>
                )}
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.writeScrollView} 
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Mood Selection */}
              <View style={styles.moodSection}>
                <Text style={styles.moodLabel}>Hvordan føler du deg?</Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.moodList}
                >
                  {MOODS.map((mood) => (
                    <TouchableOpacity
                      key={mood.id}
                      style={[
                        styles.moodOption,
                        selectedMood === mood.id && styles.moodOptionSelected,
                        selectedMood === mood.id && { borderColor: mood.color }
                      ]}
                      onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                    >
                      <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                      <Text style={[
                        styles.moodText,
                        selectedMood === mood.id && styles.moodTextSelected
                      ]}>{mood.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Writing Prompt */}
              <View style={styles.promptBanner}>
                <Ionicons name="bulb-outline" size={18} color="#B8860B" />
                <Text style={styles.promptText}>{dailyPrompt}</Text>
              </View>

              {/* Writing Area - Beautiful notebook style */}
              <View style={styles.notebookContainer}>
                <View style={styles.notebookBinding} />
                <View style={styles.notebookPage}>
                  <TextInput
                    style={styles.notebookTextInput}
                    placeholder={t('dearDiary') || 'Kjære dagbok...'}
                    placeholderTextColor="#C4B896"
                    multiline
                    value={diaryText}
                    onChangeText={setDiaryText}
                    textAlignVertical="top"
                  />
                </View>
              </View>

              {/* Photo Section */}
              <View style={styles.photoSection}>
                <Text style={styles.photoLabel}>Legg til minner</Text>
                <View style={styles.photoButtons}>
                  <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
                    <Ionicons name="images-outline" size={22} color="#8B7355" />
                    <Text style={styles.photoBtnText}>{t('gallery') || 'Galleri'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
                    <Ionicons name="camera-outline" size={22} color="#8B7355" />
                    <Text style={styles.photoBtnText}>{t('camera') || 'Kamera'}</Text>
                  </TouchableOpacity>
                </View>

                {/* Selected Images */}
                {selectedImages.length > 0 && (
                  <View style={styles.selectedImagesContainer}>
                    {selectedImages.map((img, idx) => (
                      <View key={idx} style={styles.selectedImageItem}>
                        <Image source={{ uri: img }} style={styles.selectedImagePreview} />
                        <TouchableOpacity 
                          style={styles.removeImageButton} 
                          onPress={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                        >
                          <Ionicons name="close-circle" size={24} color="#E74C3C" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>

      {/* Entry Detail Overlay - Using View instead of Modal for better web compatibility */}
      {showEntryModal && selectedEntry && (
        <View style={styles.entryDetailOverlay}>
          <SafeAreaView style={styles.entryDetailContainer} edges={['top', 'bottom']}>
            {/* Header */}
            <View style={styles.entryDetailHeader}>
              <TouchableOpacity 
                onPress={() => setShowEntryModal(false)}
                style={styles.entryDetailCloseBtn}
              >
                <Ionicons name="chevron-down" size={28} color="#5D4E37" />
              </TouchableOpacity>
              <Text style={styles.entryDetailIcon}>📖</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView 
              style={styles.entryDetailScroll} 
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.entryDetailScrollContent}
            >
              {/* Date & Mood Header */}
              <View style={styles.entryDetailDateSection}>
                <Text style={styles.entryDetailDate}>
                  {formatDate(selectedEntry.created_at).full}
                </Text>
                <View style={styles.entryDetailMoodBadge}>
                  <Text style={styles.entryDetailMoodEmoji}>
                    {getMoodEmoji(selectedEntry.feelings)}
                  </Text>
                </View>
              </View>

              {/* Entry Content - Beautiful paper style */}
              <View style={styles.entryDetailPaper}>
                <View style={styles.entryDetailPaperLine} />
                <Text style={styles.entryDetailText}>
                  {selectedEntry.situation}
                </Text>
              </View>

              {/* Images Section */}
              {selectedEntry.images && selectedEntry.images.length > 0 && (
                <View style={styles.entryDetailImages}>
                  <View style={styles.entryDetailImagesHeader}>
                    <Ionicons name="images" size={18} color="#B8860B" />
                    <Text style={styles.entryDetailImagesTitle}>
                      {t('photos') || 'Bilder'} ({selectedEntry.images.length})
                    </Text>
                  </View>
                  <Text style={styles.tapToView}>Trykk på et bilde for å forstørre</Text>
                  <View style={styles.entryDetailImagesGrid}>
                    {selectedEntry.images.map((img, idx) => (
                      <TouchableOpacity 
                        key={idx} 
                        style={styles.entryDetailImageCard}
                        onPress={() => openImage(img)}
                        activeOpacity={0.9}
                      >
                        <Image 
                          source={{ uri: img }} 
                          style={styles.entryDetailImage}
                          resizeMode="cover"
                        />
                        <View style={styles.imageOverlay}>
                          <Ionicons name="expand-outline" size={20} color="#FFF" />
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Time Footer */}
              <View style={styles.entryDetailFooter}>
                <Ionicons name="time-outline" size={14} color="#B8A88A" />
                <Text style={styles.entryDetailTime}>
                  {t('writtenAt') || 'Skrevet kl.'} {formatDate(selectedEntry.created_at).time}
                </Text>
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      )}

      {/* Full Screen Image Viewer */}
      <Modal 
        visible={showImageViewer} 
        animationType="fade" 
        transparent 
        onRequestClose={() => setShowImageViewer(false)}
      >
        <View style={styles.imageViewerOverlay}>
          <TouchableOpacity 
            style={styles.imageViewerCloseBtn} 
            onPress={() => setShowImageViewer(false)}
          >
            <Ionicons name="close-circle" size={40} color="#FFF" />
          </TouchableOpacity>
          {viewingImage && (
            <Image 
              source={{ uri: viewingImage }} 
              style={styles.imageViewerFullImage} 
              resizeMode="contain" 
            />
          )}
          <Text style={styles.imageViewerHint}>Trykk på X for å lukke</Text>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF8F3',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Header
  header: {
    backgroundColor: '#F5EBE0',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  diaryIcon: {
    fontSize: 36,
    marginRight: 14,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#5D4E37',
    fontFamily: fontFamilies.headingBold,
  },
  headerDate: {
    fontSize: 14,
    color: '#8B7355',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  
  // Scroll
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  
  // Write Card
  writeCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    marginBottom: 24,
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  writeCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  writeCardLeft: {
    marginRight: 14,
  },
  penCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FEF3E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  penEmoji: {
    fontSize: 26,
  },
  writeCardContent: {
    flex: 1,
  },
  writeCardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 4,
  },
  writeCardPrompt: {
    fontSize: 14,
    color: '#8B7355',
    lineHeight: 20,
  },
  writeCardArrow: {
    marginLeft: 8,
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 30,
  },
  emptyBook: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FEF3E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyEmoji: {
    fontSize: 50,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#8B7355',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#D4A574',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 25,
  },
  emptyButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Entries Section
  entriesSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 16,
    paddingLeft: 4,
  },
  entriesList: {
    gap: 14,
  },
  
  // Entry Card
  entryCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  entryDateBadge: {
    width: 60,
    backgroundColor: '#F5EBE0',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
  },
  entryDateDay: {
    fontSize: 24,
    fontWeight: '700',
    color: '#5D4E37',
  },
  entryDateMonth: {
    fontSize: 12,
    color: '#8B7355',
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  entryContent: {
    flex: 1,
    padding: 14,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  entryWeekday: {
    fontSize: 14,
    color: '#8B7355',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  entryMood: {
    fontSize: 22,
  },
  entryText: {
    fontSize: 15,
    color: '#5D4E37',
    lineHeight: 22,
    marginBottom: 10,
  },
  entryImagesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  entryImageThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
  },
  entryThumbImage: {
    width: '100%',
    height: '100%',
  },
  entryImageMore: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F5EBE0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryImageMoreText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8B7355',
  },
  imageIndicator: {
    marginLeft: 'auto',
  },
  entryTime: {
    fontSize: 12,
    color: '#B8A88A',
  },
  
  // FAB
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#D4A574',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  
  // Write Modal
  writeModalContainer: {
    flex: 1,
    backgroundColor: '#FDF8F3',
  },
  writeModalContent: {
    flex: 1,
  },
  writeModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6DC',
  },
  modalCloseBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitleArea: {
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5D4E37',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#8B7355',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  saveBtn: {
    backgroundColor: '#D4A574',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 80,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 15,
  },
  writeScrollView: {
    flex: 1,
  },
  
  // Mood Section
  moodSection: {
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  moodLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 14,
  },
  moodList: {
    paddingRight: 16,
  },
  moodOption: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginRight: 10,
    borderRadius: 16,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#F0E6DC',
    minWidth: 70,
  },
  moodOptionSelected: {
    backgroundColor: '#FEF3E2',
    borderWidth: 2,
  },
  moodEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  moodText: {
    fontSize: 12,
    color: '#8B7355',
  },
  moodTextSelected: {
    color: '#5D4E37',
    fontWeight: '600',
  },
  
  // Prompt Banner
  promptBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3E2',
    marginHorizontal: 16,
    marginTop: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 10,
  },
  promptText: {
    flex: 1,
    fontSize: 14,
    color: '#8B7355',
    fontStyle: 'italic',
  },
  
  // Notebook
  notebookContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 20,
    minHeight: 200,
  },
  notebookBinding: {
    width: 8,
    backgroundColor: '#D4A574',
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  notebookPage: {
    flex: 1,
    backgroundColor: '#FFFEF9',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderColor: '#E8DED3',
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    padding: 16,
  },
  notebookTextInput: {
    flex: 1,
    fontSize: 16,
    color: '#5D4E37',
    lineHeight: 28,
    minHeight: 160,
    fontFamily: fontFamilies.bodyRegular,
  },
  
  // Photo Section
  photoSection: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  photoLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5D4E37',
    marginBottom: 14,
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E8DED3',
  },
  photoBtnText: {
    fontSize: 15,
    color: '#5D4E37',
    fontWeight: '500',
  },
  selectedImagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  selectedImageItem: {
    position: 'relative',
  },
  selectedImagePreview: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  
  // Entry Detail Modal
  entryDetailContainer: {
    flex: 1,
    backgroundColor: '#FDF8F3',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: '#FDF8F3',
  },
  entryDetailOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FDF8F3',
    zIndex: 9999,
    elevation: 9999,
  },
  entryDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  entryDetailCloseBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryDetailIcon: {
    fontSize: 28,
  },
  entryDetailScroll: {
    flex: 1,
  },
  entryDetailScrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  entryDetailDateSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  entryDetailDate: {
    fontSize: 18,
    fontWeight: '600',
    color: '#5D4E37',
    textTransform: 'capitalize',
    marginBottom: 12,
  },
  entryDetailMoodBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FEF3E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  entryDetailMoodEmoji: {
    fontSize: 36,
  },
  
  // Entry Detail Paper
  entryDetailPaper: {
    backgroundColor: '#FFFEF9',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#D4A574',
    shadowColor: '#8B7355',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  entryDetailPaperLine: {
    height: 1,
    backgroundColor: '#F0E6DC',
    marginBottom: 16,
  },
  entryDetailText: {
    fontSize: 17,
    color: '#5D4E37',
    lineHeight: 30,
    fontFamily: fontFamilies.bodyRegular,
  },
  
  // Entry Detail Images
  entryDetailImages: {
    marginTop: 24,
  },
  entryDetailImagesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  entryDetailImagesTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#5D4E37',
  },
  tapToView: {
    fontSize: 13,
    color: '#8B7355',
    marginBottom: 14,
  },
  entryDetailImagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  entryDetailImageCard: {
    borderRadius: 14,
    overflow: 'hidden',
    position: 'relative',
  },
  entryDetailImage: {
    width: (SCREEN_WIDTH - 56) / 2,
    height: (SCREEN_WIDTH - 56) / 2,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Entry Detail Footer
  entryDetailFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 30,
    gap: 6,
  },
  entryDetailTime: {
    fontSize: 14,
    color: '#B8A88A',
  },
  
  // Image Viewer
  imageViewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerCloseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  imageViewerFullImage: {
    width: SCREEN_WIDTH - 40,
    height: SCREEN_WIDTH - 40,
  },
  imageViewerHint: {
    position: 'absolute',
    bottom: 50,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
});
