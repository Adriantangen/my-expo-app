import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

export default function SecuritySettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { 
    user, 
    biometricAvailable,
    get2FAStatus,
    enable2FA,
    disable2FA,
    enableBiometric,
    disableBiometric,
    send2FACode,
  } = useAuth();
  
  const [isLoading, setIsLoading] = useState(true);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadSecurityStatus();
  }, []);

  const loadSecurityStatus = async () => {
    setIsLoading(true);
    try {
      const status = await get2FAStatus();
      setTwoFAEnabled(status.two_fa_enabled);
      setBiometricEnabled(status.biometric_enabled);
    } catch (e) {
      console.log('Failed to load 2FA status:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle2FA = async () => {
    if (twoFAEnabled) {
      // Disable 2FA - confirm first
      Alert.alert(
        t('disable2FA') || 'Deaktiver 2FA',
        t('disable2FAConfirm') || 'Er du sikker på at du vil deaktivere tofaktorautentisering? Dette gjør kontoen din mindre sikker.',
        [
          { text: t('cancel') || 'Avbryt', style: 'cancel' },
          {
            text: t('disable') || 'Deaktiver',
            style: 'destructive',
            onPress: async () => {
              setIsProcessing(true);
              try {
                await disable2FA();
                setTwoFAEnabled(false);
                setBiometricEnabled(false);
                Alert.alert(
                  t('success') || 'Suksess',
                  t('twoFADisabled') || 'Tofaktorautentisering er deaktivert'
                );
              } catch (e: any) {
                Alert.alert(t('error') || 'Feil', e.message);
              } finally {
                setIsProcessing(false);
              }
            },
          },
        ]
      );
    } else {
      // Enable 2FA - send verification code
      setIsProcessing(true);
      try {
        await send2FACode();
        router.push('/auth/verify-2fa');
      } catch (e: any) {
        Alert.alert(t('error') || 'Feil', e.message);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const handleToggleBiometric = async () => {
    if (!twoFAEnabled) {
      Alert.alert(
        t('enable2FAFirst') || 'Aktiver 2FA først',
        t('enable2FAFirstMessage') || 'Du må aktivere tofaktorautentisering før du kan bruke biometrisk innlogging.'
      );
      return;
    }

    setIsProcessing(true);
    try {
      if (biometricEnabled) {
        await disableBiometric();
        setBiometricEnabled(false);
        Alert.alert(
          t('success') || 'Suksess',
          t('biometricDisabled') || 'Biometrisk innlogging er deaktivert'
        );
      } else {
        await enableBiometric();
        setBiometricEnabled(true);
        Alert.alert(
          t('success') || 'Suksess',
          t('biometricEnabled') || 'Biometrisk innlogging er aktivert'
        );
      }
    } catch (e: any) {
      Alert.alert(t('error') || 'Feil', e.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('security') || 'Sikkerhet'}</Text>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={colors.accent.primary} />
          <Text style={styles.infoText}>
            {t('securityInfo') || 'Tofaktorautentisering gir et ekstra lag med sikkerhet for kontoen din ved å kreve en kode i tillegg til passordet.'}
          </Text>
        </View>

        {/* 2FA Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('twoFactorAuth') || 'Tofaktorautentisering'}</Text>
          
          <View style={styles.settingCard}>
            <View style={styles.settingRow}>
              <View style={styles.settingLeft}>
                <View style={[styles.settingIcon, { backgroundColor: '#E8F5E9' }]}>
                  <Ionicons name="mail" size={22} color="#4CAF50" />
                </View>
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>{t('emailVerification') || 'E-postverifisering'}</Text>
                  <Text style={styles.settingDescription}>
                    {t('emailVerificationDesc') || 'Motta en kode på e-post ved innlogging'}
                  </Text>
                </View>
              </View>
              <Switch
                value={twoFAEnabled}
                onValueChange={handleToggle2FA}
                disabled={isProcessing}
                trackColor={{ false: colors.ui.border, true: colors.accent.primary }}
                thumbColor={colors.background.card}
              />
            </View>
          </View>
        </View>

        {/* Biometric Section */}
        {biometricAvailable && Platform.OS !== 'web' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('biometricLogin') || 'Biometrisk innlogging'}</Text>
            
            <View style={styles.settingCard}>
              <View style={styles.settingRow}>
                <View style={styles.settingLeft}>
                  <View style={[styles.settingIcon, { backgroundColor: '#E3F2FD' }]}>
                    <Ionicons name="finger-print" size={22} color="#2196F3" />
                  </View>
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingLabel}>
                      {Platform.OS === 'ios' 
                        ? (t('faceIdTouchId') || 'Face ID / Touch ID')
                        : (t('fingerprint') || 'Fingeravtrykk')
                      }
                    </Text>
                    <Text style={styles.settingDescription}>
                      {t('biometricDesc') || 'Logg inn raskt med biometri etter første 2FA-verifisering'}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleToggleBiometric}
                  disabled={isProcessing || !twoFAEnabled}
                  trackColor={{ false: colors.ui.border, true: colors.accent.primary }}
                  thumbColor={colors.background.card}
                />
              </View>
              
              {!twoFAEnabled && (
                <View style={styles.warningBox}>
                  <Ionicons name="warning" size={16} color={colors.accent.warm} />
                  <Text style={styles.warningText}>
                    {t('enable2FAForBiometric') || 'Aktiver tofaktorautentisering først for å bruke biometrisk innlogging'}
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}

        {/* Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('currentStatus') || 'Nåværende status'}</Text>
          
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>{t('twoFactorAuth') || 'Tofaktorautentisering'}</Text>
              <View style={[styles.statusBadge, twoFAEnabled ? styles.statusActive : styles.statusInactive]}>
                <Text style={[styles.statusText, twoFAEnabled ? styles.statusTextActive : styles.statusTextInactive]}>
                  {twoFAEnabled ? (t('active') || 'Aktiv') : (t('inactive') || 'Inaktiv')}
                </Text>
              </View>
            </View>
            
            {biometricAvailable && Platform.OS !== 'web' && (
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>{t('biometricLogin') || 'Biometrisk innlogging'}</Text>
                <View style={[styles.statusBadge, biometricEnabled ? styles.statusActive : styles.statusInactive]}>
                  <Text style={[styles.statusText, biometricEnabled ? styles.statusTextActive : styles.statusTextInactive]}>
                    {biometricEnabled ? (t('active') || 'Aktiv') : (t('inactive') || 'Inaktiv')}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {isProcessing && (
          <View style={styles.processingOverlay}>
            <ActivityIndicator size="large" color={colors.accent.primary} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    ...shadows.sm,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: `${colors.accent.primary}10`,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.base,
    borderRadius: borderRadius.lg,
  },
  infoText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginLeft: spacing.md,
    lineHeight: typography.sizes.sm * 1.5,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  settingCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  settingTextContainer: {
    flex: 1,
    paddingRight: spacing.md,
  },
  settingLabel: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  settingDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * 1.4,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.accent.warm}15`,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  warningText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: colors.accent.warm,
    marginLeft: spacing.sm,
  },
  statusCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  statusLabel: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  statusActive: {
    backgroundColor: '#E8F5E9',
  },
  statusInactive: {
    backgroundColor: colors.background.secondary,
  },
  statusText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  statusTextActive: {
    color: '#4CAF50',
  },
  statusTextInactive: {
    color: colors.text.tertiary,
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
