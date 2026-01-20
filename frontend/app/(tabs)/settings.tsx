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
  ActivityIndicator,
  KeyboardAvoidingView,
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

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const GENDER_OPTIONS = [
  { value: 'male', labelKey: 'male' },
  { value: 'female', labelKey: 'female' },
  { value: 'other', labelKey: 'other' },
  { value: 'prefer_not_to_say', labelKey: 'preferNotToSay' },
];

interface PremiumStatus {
  is_premium: boolean;
  premium_expires_at: string | null;
  is_admin: boolean;
}

export default function SettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, token, logout, updateProfile } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [showGenderPicker, setShowGenderPicker] = useState(false);
  const [showAgeInput, setShowAgeInput] = useState(false);
  const [showPromoCodeModal, setShowPromoCodeModal] = useState(false);
  const [avatarId, setAvatarId] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [sendingFeedback, setSendingFeedback] = useState(false);
  const [gender, setGender] = useState<string | null>(null);
  const [age, setAge] = useState<string>('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [redeemingCode, setRedeemingCode] = useState(false);
  const [premiumStatus, setPremiumStatus] = useState<PremiumStatus | null>(null);
  const [adminModeEnabled, setAdminModeEnabled] = useState(true);
  const [showBackgroundPicker, setShowBackgroundPicker] = useState(false);
  const [selectedBackground, setSelectedBackground] = useState<string>('summer');

  const BACKGROUND_OPTIONS = [
    { value: 'summer', label: 'Sommer', icon: '☀️' },
    { value: 'autumn', label: 'Høst', icon: '🍂' },
    { value: 'winter', label: 'Vinter', icon: '❄️' },
    { value: 'spring', label: 'Vår', icon: '🌸' },
  ];

  const selectedLang = LANGUAGES.find((l) => l.code === language);

  // Load saved avatar and profile data on mount
  useEffect(() => {
    loadAvatar();
    loadProfileData();
    loadPremiumStatus();
    loadAdminMode();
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

  const loadAdminMode = async () => {
    try {
      const savedMode = await AsyncStorage.getItem('adminModeEnabled');
      if (savedMode !== null) {
        setAdminModeEnabled(savedMode === 'true');
      }
    } catch (e) {
      console.log('Failed to load admin mode:', e);
    }
  };

  const toggleAdminMode = async () => {
    const newValue = !adminModeEnabled;
    setAdminModeEnabled(newValue);
    try {
      await AsyncStorage.setItem('adminModeEnabled', newValue.toString());
    } catch (e) {
      console.log('Failed to save admin mode:', e);
    }
  };

  const loadPremiumStatus = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/user/premium-status`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPremiumStatus(data);
      }
    } catch (e) {
      console.log('Failed to load premium status:', e);
    }
  };

  const loadProfileData = () => {
    if (user) {
      setGender(user.gender || null);
      setAge(user.age?.toString() || '');
    }
  };

  const loadAvatar = async () => {
    if (!user?.user_id) return;
    try {
      // Try to load avatar ID and URL
      const savedAvatarId = await AsyncStorage.getItem(`avatar_id_${user.user_id}`);
      const savedAvatarUrl = await AsyncStorage.getItem(`avatar_url_${user.user_id}`);
      
      if (savedAvatarId && savedAvatarUrl) {
        setAvatarId(savedAvatarId);
        setAvatarUrl(savedAvatarUrl);
      } else if (user.picture) {
        // Fallback to user picture from backend
        setAvatarUrl(user.picture);
      }
    } catch (e) {
      console.log('Failed to load avatar:', e);
    }
  };

  const handleAvatarSelect = async (newAvatarUrl: string, newAvatarId: string) => {
    if (!user?.user_id) return;
    setAvatarUrl(newAvatarUrl);
    setAvatarId(newAvatarId);
    try {
      // Save locally
      await AsyncStorage.setItem(`avatar_id_${user.user_id}`, newAvatarId);
      await AsyncStorage.setItem(`avatar_url_${user.user_id}`, newAvatarUrl);
      
      // Save to backend
      const response = await fetch(`${BACKEND_URL}/api/user/avatar`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar_url: newAvatarUrl }),
      });
      
      if (response.ok) {
        // Update user in AuthContext
        await updateProfile({ picture: newAvatarUrl } as any);
      }
    } catch (e) {
      console.log('Failed to save avatar:', e);
    }
  };

  const handleSelectGender = async (selectedGender: string) => {
    setGender(selectedGender);
    setShowGenderPicker(false);
    await saveProfileField({ gender: selectedGender });
  };

  const handleSaveAge = async () => {
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 1 || ageNum > 150) {
      Alert.alert(t('error'), 'Vennligst skriv inn en gyldig alder');
      return;
    }
    setShowAgeInput(false);
    await saveProfileField({ age: ageNum });
  };

  const saveProfileField = async (data: { gender?: string; age?: number }) => {
    setSavingProfile(true);
    try {
      await updateProfile(data as any);
    } catch (e) {
      console.log('Failed to save profile:', e);
    } finally {
      setSavingProfile(false);
    }
  };

  const getGenderLabel = (genderValue: string | null) => {
    if (!genderValue) return t('selectGender');
    const option = GENDER_OPTIONS.find(o => o.value === genderValue);
    return option ? t(option.labelKey) : genderValue;
  };

  const handleRedeemPromoCode = async () => {
    if (!promoCode.trim()) return;
    
    setRedeemingCode(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/promo-codes/redeem`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ code: promoCode.trim() }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        Alert.alert(t('promoCodeSuccess'), data.message);
        setPromoCode('');
        setShowPromoCodeModal(false);
        loadPremiumStatus();
      } else {
        Alert.alert(t('promoCodeError'), data.message);
      }
    } catch (e) {
      Alert.alert(t('error'), t('promoCodeError'));
    } finally {
      setRedeemingCode(false);
    }
  };

  const formatExpiryDate = (dateStr: string | null) => {
    if (!dateStr) return t('noExpiry');
    const date = new Date(dateStr);
    if (date.getFullYear() >= 2099) return 'Livstid';
    return date.toLocaleDateString('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handleLogout = async () => {
    if (Platform.OS === 'web') {
      // Web doesn't support Alert.alert well, use confirm instead
      const confirmed = window.confirm(t('logoutConfirm') || 'Er du sikker på at du vil logge ut?');
      if (confirmed) {
        await logout();
        router.replace('/auth/login');
      }
    } else {
      Alert.alert(
        t('logout'),
        t('logoutConfirm'),
        [
          { text: t('cancel'), style: 'cancel' },
          {
            text: t('logout'),
            style: 'destructive',
            onPress: async () => {
              await logout();
              router.replace('/auth/login');
            },
          },
        ]
      );
    }
  };

  const handleSendFeedback = async () => {
    if (!feedbackText.trim()) return;
    
    setSendingFeedback(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: feedbackText.trim() }),
      });
      
      if (response.ok) {
        Alert.alert(
          t('feedbackSent'),
          t('feedbackThanks'),
          [{ text: 'OK', onPress: () => setShowFeedbackModal(false) }]
        );
        setFeedbackText('');
      }
    } catch (error) {
      Alert.alert(t('error'), t('feedbackError'));
    } finally {
      setSendingFeedback(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('settings')}</Text>
        </View>

        {/* Profile Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile')}</Text>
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
              <Text style={styles.profileName}>{user?.name || 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email}</Text>
            </View>
            <View style={styles.editAvatarBadge}>
              <Ionicons name="pencil" size={12} color={colors.text.inverse} />
            </View>
          </TouchableOpacity>

          {/* Gender and Age */}
          <View style={{ height: spacing.md }} />
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowGenderPicker(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#F0E8F5' }]}>
                <Ionicons name="person" size={20} color="#9B8AC4" />
              </View>
              <Text style={styles.settingLabel}>{t('gender')}</Text>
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
              <Text style={styles.settingLabel}>{t('age')}</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>
                {age ? `${age} ${t('years')}` : t('enterAge')}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Language Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('language')}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowLanguagePicker(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8F0EB' }]}>
                <Ionicons name="language" size={20} color={colors.accent.primary} />
              </View>
              <Text style={styles.settingLabel}>{t('language')}</Text>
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
          <Text style={styles.sectionTitle}>Utseende</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowBackgroundPicker(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8F4FF' }]}>
                <Ionicons name="image" size={20} color="#4A90D9" />
              </View>
              <Text style={styles.settingLabel}>Bakgrunnsbilde</Text>
            </View>
            <View style={styles.settingRight}>
              <Text style={styles.settingValue}>
                {BACKGROUND_OPTIONS.find(b => b.value === selectedBackground)?.icon} {BACKGROUND_OPTIONS.find(b => b.value === selectedBackground)?.label}
              </Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Premium & Promo Code Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('subscription')}</Text>
          
          {/* Premium Status */}
          <View style={styles.premiumStatusCard}>
            <View style={styles.premiumStatusHeader}>
              <Ionicons 
                name={premiumStatus?.is_premium ? "star" : "star-outline"} 
                size={24} 
                color={premiumStatus?.is_premium ? "#FFD700" : colors.text.tertiary} 
              />
              <Text style={styles.premiumStatusTitle}>
                {premiumStatus?.is_premium ? t('premiumActive') : t('notPremium')}
              </Text>
            </View>
            {premiumStatus?.is_premium && premiumStatus.premium_expires_at && (
              <Text style={styles.premiumExpiryText}>
                {t('premiumExpires')}: {formatExpiryDate(premiumStatus.premium_expires_at)}
              </Text>
            )}
          </View>

          <View style={{ height: spacing.md }} />
          
          {/* Promo Code Button */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowPromoCodeModal(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#F5E6FE' }]}>
                <Ionicons name="gift" size={20} color="#9B59B6" />
              </View>
              <Text style={styles.settingLabel}>{t('promoCode')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>

          {/* Admin Panel Link (only for admins when admin mode is enabled) */}
          {premiumStatus?.is_admin && adminModeEnabled && (
            <>
              <View style={{ height: spacing.sm }} />
              <TouchableOpacity
                style={styles.settingRow}
                onPress={() => router.push('/admin/promo-codes')}
              >
                <View style={styles.settingLeft}>
                  <View style={[styles.settingIcon, { backgroundColor: '#FCE6E6' }]}>
                    <Ionicons name="settings" size={20} color="#E74C3C" />
                  </View>
                  <Text style={styles.settingLabel}>{t('adminPanel')}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
              </TouchableOpacity>
            </>
          )}

          {/* Admin Mode Toggle (only for admins) */}
          {premiumStatus?.is_admin && (
            <>
              <View style={{ height: spacing.sm }} />
              <View style={styles.adminModeContainer}>
                <View style={styles.settingRow}>
                  <View style={styles.settingLeft}>
                    <View style={[styles.settingIcon, { backgroundColor: adminModeEnabled ? '#E8F5E9' : '#F5F5F5' }]}>
                      <Ionicons 
                        name={adminModeEnabled ? "eye" : "eye-off"} 
                        size={20} 
                        color={adminModeEnabled ? "#4CAF50" : "#9E9E9E"} 
                      />
                    </View>
                    <View>
                      <Text style={styles.settingLabel}>{t('adminMode')}</Text>
                      <Text style={styles.adminModeHint}>
                        {adminModeEnabled ? t('adminModeOnHint') : t('adminModeOffHint')}
                      </Text>
                    </View>
                  </View>
                  <Switch
                    value={adminModeEnabled}
                    onValueChange={toggleAdminMode}
                    trackColor={{ false: colors.ui.border, true: '#4CAF50' }}
                    thumbColor={colors.background.card}
                  />
                </View>
              </View>
            </>
          )}
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('notifications')}</Text>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEF3E6' }]}>
                <Ionicons name="notifications" size={20} color={colors.accent.warm} />
              </View>
              <Text style={styles.settingLabel}>{t('dailyReminder')}</Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.ui.border, true: colors.accent.primary }}
              thumbColor={colors.background.card}
            />
          </View>
        </View>

        {/* Security Section - 2FA */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('security') || 'Sikkerhet'}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => router.push('/settings/security')}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
              </View>
              <View>
                <Text style={styles.settingLabel}>{t('twoFactorAuth') || 'Tofaktorautentisering'}</Text>
                <Text style={styles.securityHint}>
                  {user?.two_fa_enabled 
                    ? (t('twoFAEnabled') || 'Aktivert') 
                    : (t('twoFADisabled') || 'Ikke aktivert')
                  }
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('support')}</Text>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => router.push('/help')}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#E8EDF5' }]}>
                <Ionicons name="help-circle" size={20} color="#5DADE2" />
              </View>
              <Text style={styles.settingLabel}>{t('help')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
          <View style={{ height: spacing.sm }} />
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowFeedbackModal(true)}
          >
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: '#FEF0E6' }]}>
                <Ionicons name="chatbox-ellipses" size={20} color={colors.accent.warm} />
              </View>
              <Text style={styles.settingLabel}>{t('sendFeedback')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('privacy')}</Text>
          <View style={styles.privacyCard}>
            <Ionicons name="shield-checkmark" size={24} color={colors.accent.primary} />
            <Text style={styles.privacyText}>{t('privacyNote')}</Text>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={colors.status.error} />
          <Text style={styles.logoutText}>{t('logout')}</Text>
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
              <Text style={styles.modalTitle}>{t('language')}</Text>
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
              <Text style={styles.modalTitle}>Velg bakgrunn</Text>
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
                    {item.icon} {item.label}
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

      {/* Feedback Modal */}
      <Modal
        visible={showFeedbackModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowFeedbackModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.feedbackContainer}
        >
          <SafeAreaView style={styles.feedbackContent}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowFeedbackModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>{t('sendFeedback')}</Text>
              <TouchableOpacity
                style={[styles.sendButton, !feedbackText.trim() && styles.sendButtonDisabled]}
                onPress={handleSendFeedback}
                disabled={!feedbackText.trim() || sendingFeedback}
              >
                {sendingFeedback ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.sendButtonText}>{t('send')}</Text>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.feedbackDescription}>
              {t('feedbackDescription')}
            </Text>

            <TextInput
              style={styles.feedbackInput}
              placeholder={t('feedbackPlaceholder')}
              placeholderTextColor={colors.text.tertiary}
              value={feedbackText}
              onChangeText={setFeedbackText}
              multiline
              textAlignVertical="top"
              autoFocus
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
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
              <Text style={styles.modalTitle}>{t('gender')}</Text>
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
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
          >
            <TouchableOpacity activeOpacity={1} onPress={(e) => e.stopPropagation()}>
              <View style={styles.centeredAgeModalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{t('age')}</Text>
                  <TouchableOpacity onPress={() => setShowAgeInput(false)}>
                    <Ionicons name="close" size={24} color={colors.text.primary} />
                  </TouchableOpacity>
                </View>
                <View style={styles.ageInputContainer}>
                  <TextInput
                    style={styles.ageInput}
                    placeholder={t('enterAge')}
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
                  disabled={!age || savingProfile}
                >
                  {savingProfile ? (
                    <ActivityIndicator size="small" color={colors.text.inverse} />
                  ) : (
                    <Text style={styles.sendButtonText}>{t('saveProfile')}</Text>
                  )}
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>

      {/* Promo Code Modal */}
      <Modal
        visible={showPromoCodeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPromoCodeModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.promoModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('promoCode')}</Text>
              <TouchableOpacity onPress={() => setShowPromoCodeModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.promoDescription}>
              {t('enterPromoCode')}
            </Text>
            <TextInput
              style={styles.promoInput}
              placeholder={t('promoCodePlaceholder')}
              placeholderTextColor={colors.text.tertiary}
              value={promoCode}
              onChangeText={setPromoCode}
              autoCapitalize="characters"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={[styles.redeemButton, !promoCode.trim() && styles.sendButtonDisabled]}
              onPress={handleRedeemPromoCode}
              disabled={!promoCode.trim() || redeemingCode}
            >
              {redeemingCode ? (
                <ActivityIndicator size="small" color={colors.text.inverse} />
              ) : (
                <Text style={styles.redeemButtonText}>{t('redeemCode')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Avatar Selector Modal */}
      <AvatarSelector
        visible={showAvatarPicker}
        onClose={() => setShowAvatarPicker(false)}
        onSelectAvatar={handleAvatarSelect}
        currentAvatarId={avatarId || undefined}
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
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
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
    fontWeight: typography.weights.semibold,
    color: colors.text.inverse,
  },
  profileInfo: {
    marginLeft: spacing.base,
    flex: 1,
  },
  profileName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  profileEmail: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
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
    fontWeight: typography.weights.semibold,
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
  modalDismissArea: {
    flex: 1,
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
    fontWeight: typography.weights.semibold,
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
  feedbackContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  feedbackContent: {
    flex: 1,
    padding: spacing.lg,
  },
  feedbackDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    marginBottom: spacing.base,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  feedbackInput: {
    flex: 1,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
    textAlignVertical: 'top',
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  sendButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    minWidth: 70,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  ageModalContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
  },
  ageInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.xl,
  },
  ageInput: {
    fontSize: typography.sizes['4xl'],
    fontWeight: typography.weights.bold,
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
  premiumStatusCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  premiumStatusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  premiumStatusTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  premiumExpiryText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    marginLeft: 32,
  },
  adminModeContainer: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.ui.border,
    borderStyle: 'dashed',
  },
  adminModeHint: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  securityHint: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  promoModalContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
  },
  promoDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    marginTop: spacing.sm,
  },
  promoInput: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    textAlign: 'center',
    letterSpacing: 2,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  redeemButton: {
    backgroundColor: colors.accent.primary,
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  redeemButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
});
