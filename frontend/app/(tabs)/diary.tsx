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
  ai_reflection?: string;
  ai_exercise?: string;
  images?: string[];
  created_at: string;
}

// Mood options
const MOODS = [
  { id: 'amazing', emoji: '🌟', label: 'Fantastisk' },
  { id: 'happy', emoji: '😊', label: 'Glad' },
  { id: 'good', emoji: '🙂', label: 'Bra' },
  { id: 'okay', emoji: '😐', label: 'Greit' },
  { id: 'sad', emoji: '😔', label: 'Trist' },
  { id: 'anxious', emoji: '😰', label: 'Urolig' },
];

export default function DiaryScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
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
      Alert.alert(t('permissionRequired') || 'Tillatelse kreves', t('photoPermissionMessage') || 'Vi trenger tilgang til bildene dine.');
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
      Alert.alert(t('permissionRequired') || 'Tillatelse kreves', t('cameraPermissionMessage') || 'Vi trenger tilgang til kameraet.');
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

  const todayStr = new Date().toLocaleDateString(getLocale(), { weekday: 'long', day: 'numeric', month: 'long' });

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
      {/* Diary Cover Header */}
      <View style={styles.coverHeader}>
        <View style={styles.coverDecoration}>
          <View style={styles.coverLine} />
          <Text style={styles.coverIcon}>📔</Text>
          <View style={styles.coverLine} />
        </View>
        <Text style={styles.coverTitle}>{t('myDiary') || 'Min Dagbok'}</Text>
        <Text style={styles.coverSubtitle}>{todayStr}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B7355" />
        }
      >
        {/* Write Today Card */}
        <TouchableOpacity style={styles.writeTodayCard} onPress={() => setShowWriteModal(true)} activeOpacity={0.9}>
          <View style={styles.writeTodayLeft}>
            <Text style={styles.writeTodayEmoji}>✍️</Text>
          </View>
          <View style={styles.writeTodayContent}>
            <Text style={styles.writeTodayTitle}>{t('writeToday') || 'Skriv i dag'}</Text>
            <Text style={styles.writeTodaySubtitle}>{t('captureYourThoughts') || 'Fang tankene dine...'}</Text>
          </View>
          <Ionicons name="add-circle" size={32} color="#C4A77D" />
        </TouchableOpacity>

        {/* Diary Entries */}
        {entries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📖</Text>
            <Text style={styles.emptyTitle}>{t('emptyDiary') || 'Din dagbok venter'}</Text>
            <Text style={styles.emptySubtitle}>{t('startWriting') || 'Skriv ditt første innlegg og start reisen'}</Text>
          </View>
        ) : (
          <View style={styles.entriesContainer}>
            {entries.map((entry, index) => {
              const dateInfo = formatDate(entry.created_at);
              const isFirst = index === 0;
              
              return (
                <TouchableOpacity
                  key={entry.entry_id}
                  style={[styles.pageCard, isFirst && styles.pageCardFirst]}
                  onPress={() => openEntry(entry)}
                  activeOpacity={0.9}
                >
                  {/* Page corner fold effect */}
                  <View style={styles.pageCorner} />
                  
                  {/* Date header like a diary page */}
                  <View style={styles.pageHeader}>
                    <Text style={styles.pageDate}>{dateInfo.weekday}, {dateInfo.day}. {dateInfo.month}</Text>
                    <Text style={styles.pageMood}>{getMoodEmoji(entry.feelings)}</Text>
                  </View>
                  
                  {/* Lined paper effect */}
                  <View style={styles.linedArea}>
                    <Text style={styles.pageText} numberOfLines={4}>
                      {entry.situation}
                    </Text>
                  </View>
                  
                  {/* Images preview */}
                  {entry.images && entry.images.length > 0 && (
                    <View style={styles.pageImages}>
                      {entry.images.slice(0, 3).map((img, idx) => (
                        <View key={idx} style={styles.pageImageWrapper}>
                          <Image source={{ uri: img }} style={styles.pageImage} />
                        </View>
                      ))}
                      {entry.images.length > 3 && (
                        <View style={styles.moreImages}>
                          <Text style={styles.moreImagesText}>+{entry.images.length - 3}</Text>
                        </View>
                      )}
                    </View>
                  )}
                  
                  {/* Time stamp */}
                  <Text style={styles.pageTime}>{dateInfo.time}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Write Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowWriteModal(true)} activeOpacity={0.9}>
        <Ionicons name="pencil" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* Write Modal */}
      <Modal visible={showWriteModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={resetWriteModal}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
          <SafeAreaView style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={resetWriteModal} style={styles.modalClose}>
                <Text style={styles.modalCloseText}>{t('cancel') || 'Avbryt'}</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>📝</Text>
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

            <ScrollView style={styles.writeScroll} keyboardShouldPersistTaps="handled">
              {/* Date display */}
              <View style={styles.writeDateHeader}>
                <Text style={styles.writeDate}>{todayStr}</Text>
              </View>

              {/* Mood row */}
              <View style={styles.moodSection}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {MOODS.map((mood) => (
                    <TouchableOpacity
                      key={mood.id}
                      style={[styles.moodChip, selectedMood === mood.id && styles.moodChipSelected]}
                      onPress={() => setSelectedMood(selectedMood === mood.id ? null : mood.id)}
                    >
                      <Text style={styles.moodChipEmoji}>{mood.emoji}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Writing area - notebook style */}
              <View style={styles.notebookPage}>
                <View style={styles.notebookMargin} />
                <TextInput
                  style={styles.notebookInput}
                  placeholder={t('dearDiary') || 'Kjære dagbok...'}
                  placeholderTextColor="#C4B896"
                  multiline
                  value={diaryText}
                  onChangeText={setDiaryText}
                  textAlignVertical="top"
                />
              </View>

              {/* Image section */}
              <View style={styles.imageSection}>
                <View style={styles.imageButtons}>
                  <TouchableOpacity style={styles.imageBtn} onPress={pickImage}>
                    <Ionicons name="images" size={20} color="#8B7355" />
                    <Text style={styles.imageBtnText}>{t('photos') || 'Bilder'}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.imageBtn} onPress={takePhoto}>
                    <Ionicons name="camera" size={20} color="#8B7355" />
                    <Text style={styles.imageBtnText}>{t('camera') || 'Kamera'}</Text>
                  </TouchableOpacity>
                </View>

                {selectedImages.length > 0 && (
                  <View style={styles.selectedImagesGrid}>
                    {selectedImages.map((img, idx) => (
                      <View key={idx} style={styles.selectedImageWrapper}>
                        <Image source={{ uri: img }} style={styles.selectedImage} />
                        <TouchableOpacity style={styles.removeImageBtn} onPress={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}>
                          <Ionicons name="close-circle" size={22} color="#E74C3C" />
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

      {/* Entry Detail Modal */}
      <Modal visible={showEntryModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowEntryModal(false)}>
        <SafeAreaView style={styles.entryModalContainer}>
          <View style={styles.entryModalHeader}>
            <TouchableOpacity onPress={() => setShowEntryModal(false)}>
              <Ionicons name="close" size={28} color="#5D4E37" />
            </TouchableOpacity>
            <Text style={styles.entryModalTitle}>📖</Text>
            <View style={{ width: 28 }} />
          </View>

          {selectedEntry && (
            <ScrollView style={styles.entryModalScroll} showsVerticalScrollIndicator={false}>
              {/* Entry date header */}
              <View style={styles.entryDateHeader}>
                <Text style={styles.entryDateText}>{formatDate(selectedEntry.created_at).full}</Text>
                <Text style={styles.entryMoodLarge}>{getMoodEmoji(selectedEntry.feelings)}</Text>
              </View>

              {/* Entry content on "paper" */}
              <View style={styles.entryPaper}>
                <View style={styles.paperLines}>
                  <Text style={styles.entryContent}>{selectedEntry.situation}</Text>
                </View>
              </View>

              {/* Entry images */}
              {selectedEntry.images && selectedEntry.images.length > 0 && (
                <View style={styles.entryImagesSection}>
                  <Text style={styles.entryImagesSectionTitle}>{t('photos') || 'Bilder'}</Text>
                  <View style={styles.entryImagesGrid}>
                    {selectedEntry.images.map((img, idx) => (
                      <TouchableOpacity key={idx} style={styles.entryImageTouchable} onPress={() => openImage(img)}>
                        <Image source={{ uri: img }} style={styles.entryImageLarge} />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {/* Time */}
              <Text style={styles.entryTimeStamp}>
                {t('writtenAt') || 'Skrevet kl.'} {formatDate(selectedEntry.created_at).time}
              </Text>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      {/* Image Viewer Modal */}
      <Modal visible={showImageViewer} animationType="fade" transparent onRequestClose={() => setShowImageViewer(false)}>
        <View style={styles.imageViewerContainer}>
          <TouchableOpacity style={styles.imageViewerClose} onPress={() => setShowImageViewer(false)}>
            <Ionicons name="close-circle" size={36} color="#FFF" />
          </TouchableOpacity>
          {viewingImage && (
            <Image source={{ uri: viewingImage }} style={styles.imageViewerImage} resizeMode="contain" />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EDE4',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Cover Header
  coverHeader: {
    backgroundColor: '#E8D5C4',
    paddingTop: 12,
    paddingBottom: 20,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  coverDecoration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  coverLine: {
    height: 2,
    width: 40,
    backgroundColor: '#C4A77D',
    borderRadius: 1,
  },
  coverIcon: {
    fontSize: 32,
    marginHorizontal: 12,
  },
  coverTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#5D4E37',
    textAlign: 'center',
    fontFamily: fontFamilies.headingBold,
  },
  coverSubtitle: {
    fontSize: 15,
    color: '#8B7355',
    textAlign: 'center',
    marginTop: 4,
    textTransform: 'capitalize',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  // Write Today Card
  writeTodayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#E8D5C4',
    borderStyle: 'dashed',
  },
  writeTodayLeft: {
    marginRight: 14,
  },
  writeTodayEmoji: {
    fontSize: 28,
  },
  writeTodayContent: {
    flex: 1,
  },
  writeTodayTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#5D4E37',
  },
  writeTodaySubtitle: {
    fontSize: 14,
    color: '#8B7355',
    marginTop: 2,
  },
  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#5D4E37',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#8B7355',
    textAlign: 'center',
    lineHeight: 22,
  },
  // Entries Container
  entriesContainer: {
    gap: 16,
  },
  // Page Card - diary page style
  pageCard: {
    backgroundColor: '#FFFEF9',
    borderRadius: 4,
    padding: 20,
    paddingTop: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#E8D5C4',
    position: 'relative',
    ...shadows.sm,
  },
  pageCardFirst: {
    borderLeftColor: '#C4A77D',
  },
  pageCorner: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderLeftWidth: 20,
    borderTopWidth: 20,
    borderLeftColor: 'transparent',
    borderTopColor: '#E8D5C4',
  },
  pageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6DC',
  },
  pageDate: {
    fontSize: 14,
    color: '#8B7355',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  pageMood: {
    fontSize: 24,
  },
  linedArea: {
    minHeight: 80,
  },
  pageText: {
    fontSize: 16,
    color: '#5D4E37',
    lineHeight: 28,
    fontFamily: fontFamilies.bodyRegular,
  },
  pageImages: {
    flexDirection: 'row',
    marginTop: 14,
    gap: 8,
  },
  pageImageWrapper: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#FFF',
    ...shadows.sm,
  },
  pageImage: {
    width: 56,
    height: 56,
  },
  moreImages: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: '#E8D5C4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreImagesText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B7355',
  },
  pageTime: {
    fontSize: 12,
    color: '#B8A88A',
    marginTop: 12,
    textAlign: 'right',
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
    backgroundColor: '#FFFEF9',
  },
  modalContent: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E8D5C4',
  },
  modalClose: {
    paddingVertical: 4,
  },
  modalCloseText: {
    fontSize: 16,
    color: '#8B7355',
  },
  modalTitle: {
    fontSize: 28,
  },
  saveButton: {
    backgroundColor: '#C4A77D',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 15,
  },
  writeScroll: {
    flex: 1,
  },
  writeDateHeader: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  writeDate: {
    fontSize: 16,
    color: '#8B7355',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  moodSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  moodChip: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5EDE4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  moodChipSelected: {
    backgroundColor: '#E8D5C4',
    borderWidth: 2,
    borderColor: '#C4A77D',
  },
  moodChipEmoji: {
    fontSize: 26,
  },
  // Notebook page style
  notebookPage: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    borderRadius: 4,
    minHeight: 250,
    borderWidth: 1,
    borderColor: '#E8D5C4',
  },
  notebookMargin: {
    width: 40,
    backgroundColor: '#FEF3E8',
    borderRightWidth: 2,
    borderRightColor: '#E8B4B4',
  },
  notebookInput: {
    flex: 1,
    padding: 16,
    fontSize: 17,
    color: '#5D4E37',
    lineHeight: 28,
    fontFamily: fontFamilies.bodyRegular,
  },
  imageSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  imageButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  imageBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5EDE4',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  imageBtnText: {
    fontSize: 14,
    color: '#8B7355',
    fontWeight: '500',
  },
  selectedImagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  selectedImageWrapper: {
    position: 'relative',
  },
  selectedImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  removeImageBtn: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#FFF',
    borderRadius: 12,
  },
  // Entry Modal
  entryModalContainer: {
    flex: 1,
    backgroundColor: '#F5EDE4',
  },
  entryModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  entryModalTitle: {
    fontSize: 28,
  },
  entryModalScroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  entryDateHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E8D5C4',
    marginBottom: 20,
  },
  entryDateText: {
    fontSize: 18,
    color: '#5D4E37',
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  entryMoodLarge: {
    fontSize: 40,
  },
  entryPaper: {
    backgroundColor: '#FFFEF9',
    borderRadius: 4,
    padding: 20,
    minHeight: 200,
    borderLeftWidth: 4,
    borderLeftColor: '#C4A77D',
    ...shadows.sm,
  },
  paperLines: {
    // Could add background lines here
  },
  entryContent: {
    fontSize: 17,
    color: '#5D4E37',
    lineHeight: 30,
    fontFamily: fontFamilies.bodyRegular,
  },
  entryImagesSection: {
    marginTop: 24,
  },
  entryImagesSectionTitle: {
    fontSize: 14,
    color: '#8B7355',
    marginBottom: 12,
    fontWeight: '500',
  },
  entryImagesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  entryImageTouchable: {
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.md,
  },
  entryImageLarge: {
    width: (SCREEN_WIDTH - 64) / 2,
    height: (SCREEN_WIDTH - 64) / 2,
    borderRadius: 12,
  },
  entryTimeStamp: {
    fontSize: 13,
    color: '#B8A88A',
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 40,
  },
  // Image Viewer
  imageViewerContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
  },
  imageViewerImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
  },
});
