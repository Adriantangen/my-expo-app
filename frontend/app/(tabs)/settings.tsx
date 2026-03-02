import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  FlatList,
  Alert,
  TextInput,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { LANGUAGES } from '../../src/i18n/translations';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import AvatarSelector from '../../src/components/AvatarSelector';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GENDER_OPTIONS = [
  { value: 'male', labelKey: 'male' },
  { value: 'female', labelKey: 'female' },
  { value: 'other', labelKey: 'other' },
  { value: 'prefer_not_to_say', labelKey: 'preferNotToSay' },
];

export default function SettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, updateProfile, resetAllData, lockApp, biometricAvailable, biometricEnabled, toggleBiometric } = useLocalAuth();
  const { language, setLanguage } = useLanguage();
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showAgeInput, setShowAgeInput] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [newName, setNewName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [gender, setGender] = useState<string | null>(null);
  const [age, setAge] = useState<string>('');
  const [showBackgroundPicker, setShowBackgroundPicker] = useState(false);
  const [selectedBackground, setSelectedBackground] = useState<string>('summer');
  
  // Delete all data confirmation - 3 steps
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSecondDeleteConfirm, setShowSecondDeleteConfirm] = useState(false);
  const [showFinalDeleteConfirm, setShowFinalDeleteConfirm] = useState(false);

  const BACKGROUND_OPTIONS = [
    { value: 'summer', labelKey: 'backgroundSummer', icon: '☀️' },
    { value: 'autumn', labelKey: 'backgroundAutumn', icon: '🍂' },
    { value: 'winter', labelKey: 'backgroundWinter', icon: '❄️' },
    { value: 'spring', labelKey: 'backgroundSpring', icon: '🌸' },
    { value: 'mountains', labelKey: 'backgroundMountains', icon: '🏔️' },
    { value: 'forest', labelKey: 'backgroundForest', icon: '🌲' },
    { value: 'ocean', labelKey: 'backgroundOcean', icon: '🌊' },
    { value: 'sunset', labelKey: 'backgroundSunset', icon: '🌅' },
    { value: 'night', labelKey: 'backgroundNight', icon: '🌙' },
    { value: 'meadow', labelKey: 'backgroundMeadow', icon: '🌿' },
    { value: 'lake', labelKey: 'backgroundLake', icon: '🏞️' },
    { value: 'clouds', labelKey: 'backgroundClouds', icon: '☁️' },
  ];

  const selectedLang = LANGUAGES.find((l) => l.code === language);

  useEffect(() => {
    loadAvatar();
    loadProfileData();
    loadBackgroundPreference();
  }, [user]);

  const loadBackgroundPreference = async () => {
    try {
      const saved = await AsyncStorage.getItem('backgroundSeason');
      if (saved) {
        setSelectedBackground(saved);
      }
    } catch (e) {
      console.log('Failed to load background preference:', e);
    }
  };

  const saveBackgroundPreference = async (value: string) => {
    setSelectedBackground(value);
    try {
      await AsyncStorage.setItem('backgroundSeason', value);
    } catch (e) {
      console.log('Failed to save background preference:', e);
    }
    setShowBackgroundPicker(false);
  };

  const loadProfileData = () => {
    if (user) {
      setGender(user.gender || null);
      setAge(user.age?.toString() || '');
    }
  };

  const loadAvatar = async () => {
    if (!user?.id) return;
    try {
      const savedAvatarUrl = await AsyncStorage.getItem(`avatar_url_${user.id}`);
      if (savedAvatarUrl) {
        setAvatarUrl(savedAvatarUrl);
      } else if (user.avatar) {
        setAvatarUrl(user.avatar);
      }
    } catch (e) {
      console.log('Failed to load avatar:', e);
    }
  };

  const handleAvatarSelect = async (newAvatarUrl: string, newAvatarId: string) => {
    if (!user?.id) return;
    setAvatarUrl(newAvatarUrl);
    try {
      await AsyncStorage.setItem(`avatar_id_${user.id}`, newAvatarId);
      await AsyncStorage.setItem(`avatar_url_${user.id}`, newAvatarUrl);
      await updateProfile({ avatar: newAvatarUrl });
    } catch (e) {
      console.log('Failed to save avatar:', e);
    }
  };

  const handleSelectGender = async (selectedGender: string) => {
    setGender(selectedGender);
    setShowGenderPicker(false);
    try {
      await updateProfile({ gender: selectedGender });
    } catch (e) {
      console.log('Failed to save gender:', e);
    }
  };

  const handleSaveAge = async () => {
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 150) {
      Alert.alert(t('commonError'), t('invalidAge'));
      return;
    }
    setShowAgeInput(false);
    try {
      await updateProfile({ age: ageNum });
    } catch (e) {
      console.log('Failed to save age:', e);
    }
  };

  const getGenderLabel = (genderValue: string | null) => {
    if (!genderValue) return t('selectGender') || 'Velg kjønn';
    const option = GENDER_OPTIONS.find(o => o.value === genderValue);
    return option ? t(option.labelKey) : genderValue;
  };

  const handleLock = () => {
    lockApp();
    router.replace('/local-auth/lock');
  };

  const handleResetData = () => {
    setShowDeleteConfirm(true);
  };
  
  const executeDeleteAllData = async () => {
    await resetAllData();
    setShowFinalDeleteConfirm(false);
    router.replace('/local-auth/setup');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('settings') || 'Innstillinger'}</Text>
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile') || 'Profil'}</Text>
          <TouchableOpacity 
            style={styles.profileCard}
            onPress={() => setShowAvatarPicker(true)}
            activeOpacity={0.8}
          >
            <View style={styles.avatar}>
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>
                  {user?.name?.charAt(0).toUpperCase() || '👤'}
                </Text>
              )}
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'Bruker'}</Text>
              <Text style={styles.profileEmail}>{t('localUser') || 'Lokal bruker'}</Text>
            </View>
            <View style={styles.editAvatarBadge}>
              <Ionicons name="pencil" size={12} color={colors.text.inverse} />
            </View>
          </TouchableOpacity>

          <View style={{ height: spacing.md }} />
          
          {/* Endre navn */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => {
              setNewName(user?.name || '');
              setShowNameInput(true);
            }}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="text" size={20} color="#4A7C59" />
              </View>
              <Text style={styles.settingLabel}>{t('name') || 'Navn'}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>{user?.name || '-'}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </View>
          </TouchableOpacity>

          <View style={{ height: spacing.sm }} />
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowGenderPicker(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#F0E8F5' }]}>
                <Ionicons name="person" size={20} color="#9B8AC4" />
              </View>
              <Text style={styles.settingLabel}>{t('gender') || 'Kjønn'}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>{getGenderLabel(gender)}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </View>
          </TouchableOpacity>

          <View style={{ height: spacing.sm }} />
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowAgeInput(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E6F0FE' }]}>
                <Ionicons name="calendar" size={20} color="#5DADE2" />
              </View>
              <Text style={styles.settingLabel}>{t('age') || 'Alder'}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>
                {age ? `${age} ${t('years')}` : t('setAge')}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Language Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('language') || 'Språk'}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowLanguagePicker(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8F0EB' }]}>
                <Ionicons name="language" size={20} color={colors.accent.primary} />
              </View>
              <Text style={styles.settingLabel}>{t('language') || 'Språk'}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>
                {selectedLang?.flag} {selectedLang?.name}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('appearance')}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowBackgroundPicker(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8F4FF' }]}>
                <Ionicons name="image" size={20} color="#4A90D9" />
              </View>
              <Text style={styles.settingLabel}>{t('backgroundImage')}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>
                {BACKGROUND_OPTIONS.find(b => b.value === selectedBackground)?.icon} {t(BACKGROUND_OPTIONS.find(b => b.value === selectedBackground)?.labelKey || '')}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('notifications') || 'Varsler'}</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEF3E6' }]}>
                <Ionicons name="notifications" size={20} color={colors.accent.warm} />
              </View>
              <Text style={styles.settingLabel}>{t('dailyReminder') || 'Daglig påminnelse'}</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.ui.border, true: colors.accent.primary }}
              thumbColor={colors.background.card}
            />
          </View>
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('security')}</Text>
          
          {/* Biometric Login Toggle - only show on mobile */}
          {Platform.OS !== 'web' && biometricAvailable && (
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="finger-print" size={20} color="#2196F3" />
                </View>
                <View>
                  <Text style={styles.settingLabel}>{t('biometricLogin') || 'Biometrisk innlogging'}</Text>
                  <Text style={styles.settingSubLabel}>{t('biometricLoginDesc') || 'Face ID / Touch ID'}</Text>
                </View>
              </View>
              <Switch
                value={biometricEnabled}
                onValueChange={async (value) => {
                  try {
                    await toggleBiometric(value);
                  } catch (e: any) {
                    Alert.alert(t('commonError') || 'Feil', e.message);
                  }
                }}
                trackColor={{ false: colors.ui.border, true: colors.accent.primary }}
                thumbColor={colors.background.card}
              />
            </View>
          )}
          
          {Platform.OS !== 'web' && biometricAvailable && <View style={{ height: spacing.sm }} />}
          
          <TouchableOpacity
            style={styles.settingRow}
            onPress={handleLock}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="lock-closed" size={20} color="#4CAF50" />
              </View>
              <Text style={styles.settingLabel}>{t('lockApp')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy')}</Text>
          <View style={styles.privacyCard}>
            <Ionicons name="shield-checkmark" size={24} color={colors.accent.primary} />
            <Text style={styles.privacyText}>
              {t('privacyMessage')}
            </Text>
          </View>
        </View>

        {/* Backup Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('backup')}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => router.push('/backup')}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="cloud-upload-outline" size={20} color="#2196F3" />
              </View>
              <View>
                <Text style={styles.settingLabel}>{t('backupRestore')}</Text>
                <Text style={styles.settingSubLabel}>{t('backupSubtext')}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Reset Data */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleResetData}>
          <Ionicons name="trash-outline" size={22} color={colors.status.error} />
          <Text style={styles.logoutText}>{t('deleteAllData')}</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Mindary v1.0.0</Text>
      </ScrollView>

      {/* Language Picker Modal */}
      <Modal
        visible={showLanguagePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLanguagePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('language') || 'Språk'}</Text>
              <TouchableOpacity onPress={() => setShowLanguagePicker(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={LANGUAGES}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.languageItem,
                    language === item.code && styles.languageItemSelected,
                  ]}
                  onPress={() => {
                    setLanguage(item.code);
                    setShowLanguagePicker(false);
                  }}
                >
                  <Text style={styles.languageItemText}>
                    {item.flag} {item.name}
                  </Text>
                  {language === item.code && (
                    <Ionicons name="checkmark" size={20} color={colors.accent.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Background Picker Modal */}
      <Modal
        visible={showBackgroundPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBackgroundPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('selectBackground')}</Text>
              <TouchableOpacity onPress={() => setShowBackgroundPicker(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={BACKGROUND_OPTIONS}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.languageItem,
                    selectedBackground === item.value && styles.languageItemSelected,
                  ]}
                  onPress={() => saveBackgroundPreference(item.value)}
                >
                  <Text style={styles.languageItemText}>
                    {item.icon} {t(item.labelKey)}
                  </Text>
                  {selectedBackground === item.value && (
                    <Ionicons name="checkmark" size={20} color={colors.accent.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Gender Picker Modal */}
      <Modal
        visible={showGenderPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowGenderPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('gender') || 'Kjønn'}</Text>
              <TouchableOpacity onPress={() => setShowGenderPicker(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={GENDER_OPTIONS}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.languageItem,
                    gender === item.value && styles.languageItemSelected,
                  ]}
                  onPress={() => handleSelectGender(item.value)}
                >
                  <Text style={styles.languageItemText}>{t(item.labelKey)}</Text>
                  {gender === item.value && (
                    <Ionicons name="checkmark" size={20} color={colors.accent.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Name Input Modal */}
      <Modal
        visible={showNameInput}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNameInput(false)}
      >
        <TouchableOpacity 
          style={styles.centeredModalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowNameInput(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View style={styles.centeredAgeModalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('name') || 'Navn'}</Text>
                <TouchableOpacity onPress={() => setShowNameInput(false)}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <View style={styles.ageInputContainer}>
                <TextInput
                  style={[styles.ageInput, { flex: 1, textAlign: 'left' }]}
                  placeholder={t('enterName') || 'Skriv inn navn'}
                  placeholderTextColor={colors.text.tertiary}
                  value={newName}
                  onChangeText={setNewName}
                  autoFocus
                  maxLength={50}
                />
              </View>
              <TouchableOpacity
                style={[styles.saveAgeButton, !newName.trim() && styles.sendButtonDisabled]}
                onPress={async () => {
                  if (newName.trim()) {
                    await updateProfile({ name: newName.trim() });
                    setShowNameInput(false);
                    Alert.alert(t('success') || 'Suksess', t('nameUpdated') || 'Navnet er oppdatert!');
                  }
                }}
                disabled={!newName.trim()}
              >
                <Text style={styles.sendButtonText}>{t('save') || 'Lagre'}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* Age Input Modal */}
      <Modal
        visible={showAgeInput}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAgeInput(false)}
      >
        <TouchableOpacity 
          style={styles.centeredModalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowAgeInput(false)}
        >
          <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <View style={styles.centeredAgeModalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{t('age') || 'Alder'}</Text>
                <TouchableOpacity onPress={() => setShowAgeInput(false)}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <View style={styles.ageInputContainer}>
                <TextInput
                  style={styles.ageInput}
                  placeholder={t('age')}
                  placeholderTextColor={colors.text.tertiary}
                  value={age}
                  onChangeText={setAge}
                  keyboardType="number-pad"
                  autoFocus
                  maxLength={3}
                />
                <Text style={styles.ageLabel}>{t('years')}</Text>
              </View>
              <TouchableOpacity
                style={[styles.saveAgeButton, !age && styles.sendButtonDisabled]}
                onPress={handleSaveAge}
                disabled={!age}
              >
                <Text style={styles.sendButtonText}>{t('save')}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* First Delete Confirmation Modal */}
      <Modal
        visible={showDeleteConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowDeleteConfirm(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 24, width: '100%', maxWidth: 340 }}>
            <View style={{ alignItems: 'center', marginBottom: 16 }}>
              <View style={{ backgroundColor: '#FFF3E0', padding: 16, borderRadius: 50, marginBottom: 12 }}>
                <Ionicons name="warning" size={40} color="#FF9800" />
              </View>
              <Text style={{ fontSize: 20, fontWeight: '700', color: '#333', textAlign: 'center' }}>
                {t('deleteConfirmTitle') || 'Er du sikker?'}
              </Text>
            </View>
            <Text style={{ fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 24 }}>
              {t('deleteAllDataConfirm') || 'Dette vil slette all data permanent.'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#F5F5F5', padding: 14, borderRadius: 12, alignItems: 'center' }}
                onPress={() => setShowDeleteConfirm(false)}
              >
                <Text style={{ color: '#666', fontWeight: '600', fontSize: 16 }}>{t('cancel') || 'Avbryt'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#FF9800', padding: 14, borderRadius: 12, alignItems: 'center' }}
                onPress={() => {
                  setShowDeleteConfirm(false);
                  setShowSecondDeleteConfirm(true);
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>{t('continue') || 'Fortsett'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Second Delete Confirmation Modal */}
      <Modal
        visible={showSecondDeleteConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSecondDeleteConfirm(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 24, width: '100%', maxWidth: 340 }}>
            <View style={{ alignItems: 'center', marginBottom: 16 }}>
              <View style={{ backgroundColor: '#FFF3E0', padding: 16, borderRadius: 50, marginBottom: 12 }}>
                <Ionicons name="alert" size={40} color="#E65100" />
              </View>
              <Text style={{ fontSize: 20, fontWeight: '700', color: '#E65100', textAlign: 'center' }}>
                {t('secondDeleteTitle') || 'Er du helt sikker?'}
              </Text>
            </View>
            <Text style={{ fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 24 }}>
              {t('secondDeleteMessage') || 'All data vil bli slettet. Vil du fortsette?'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#F5F5F5', padding: 14, borderRadius: 12, alignItems: 'center' }}
                onPress={() => setShowSecondDeleteConfirm(false)}
              >
                <Text style={{ color: '#666', fontWeight: '600', fontSize: 16 }}>{t('cancel') || 'Avbryt'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#E65100', padding: 14, borderRadius: 12, alignItems: 'center' }}
                onPress={() => {
                  setShowSecondDeleteConfirm(false);
                  setShowFinalDeleteConfirm(true);
                }}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>{t('continue') || 'Fortsett'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Final Delete Confirmation Modal */}
      <Modal
        visible={showFinalDeleteConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFinalDeleteConfirm(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 24, width: '100%', maxWidth: 340 }}>
            <View style={{ alignItems: 'center', marginBottom: 16 }}>
              <View style={{ backgroundColor: '#FFEBEE', padding: 16, borderRadius: 50, marginBottom: 12 }}>
                <Ionicons name="trash" size={40} color="#D32F2F" />
              </View>
              <Text style={{ fontSize: 20, fontWeight: '700', color: '#D32F2F', textAlign: 'center' }}>
                {t('finalDeleteTitle') || 'Siste advarsel!'}
              </Text>
            </View>
            <Text style={{ fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 8 }}>
              {t('finalDeleteMessage') || 'Sletting av data er ikke reversibelt.'}
            </Text>
            <Text style={{ fontSize: 15, color: '#D32F2F', textAlign: 'center', lineHeight: 22, marginBottom: 24, fontWeight: '600' }}>
              {t('dataCannotBeRecovered') || 'Data kan ikke gjenopprettes.'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#F5F5F5', padding: 14, borderRadius: 12, alignItems: 'center' }}
                onPress={() => setShowFinalDeleteConfirm(false)}
              >
                <Text style={{ color: '#666', fontWeight: '600', fontSize: 16 }}>{t('cancel') || 'Avbryt'}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, backgroundColor: '#D32F2F', padding: 14, borderRadius: 12, alignItems: 'center' }}
                onPress={executeDeleteAllData}
              >
                <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>{t('deleteAll') || 'Slett alt'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Avatar Selector Modal */}
      <AvatarSelector
        visible={showAvatarPicker}
        onClose={() => setShowAvatarPicker(false)}
        onSelectAvatar={handleAvatarSelect}
        currentAvatarId={undefined}
      />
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.sm,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.semibold as any,
    color: colors.text.inverse,
  },
  profileInfo: {
    marginLeft: spacing.base,
    flex: 1,
  },
  profileName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  profileEmail: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: spacing.base,
    left: spacing.base + 40,
    backgroundColor: colors.accent.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingLabel: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
  },
  settingSubLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginRight: spacing.sm,
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
  },
  privacyText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginLeft: spacing.md,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    paddingVertical: spacing.base,
    backgroundColor: `${colors.status.error}15`,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: `${colors.status.error}30`,
  },
  logoutText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.status.error,
    marginLeft: spacing.sm,
  },
  version: {
    textAlign: 'center',
    color: colors.text.tertiary,
    fontSize: typography.sizes.xs,
    marginTop: spacing.xl,
    marginBottom: spacing['2xl'],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.ui.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  languageItemSelected: {
    backgroundColor: colors.accent.tertiary,
  },
  languageItemText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
  },
  centeredModalOverlay: {
    flex: 1,
    backgroundColor: colors.ui.overlay,
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 120,
    paddingHorizontal: spacing.lg,
  },
  centeredAgeModalContent: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    width: 300,
    maxWidth: '100%',
  },
  ageInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xl,
  },
  ageInput: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
    textAlign: 'center',
    minWidth: 80,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent.primary,
    paddingVertical: spacing.sm,
  },
  ageLabel: {
    fontSize: typography.sizes.lg,
    color: colors.text.secondary,
    marginLeft: spacing.md,
  },
  saveAgeButton: {
    backgroundColor: colors.accent.primary,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
  },
});
