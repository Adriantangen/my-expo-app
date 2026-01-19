import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Modal,
  FlatList,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useAuth } from '../../src/context/AuthContext';
import { LANGUAGES } from '../../src/i18n/translations';
import { colors, typography, spacing, borderRadius } from '../../src/theme';

export default function RegisterScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { register, loginWithGoogle, loginWithApple } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('no');
  const [showPassword, setShowPassword] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);

  // Check if Apple Sign-In is available
  React.useEffect(() => {
    AppleAuthentication.isAvailableAsync().then(setIsAppleAvailable);
  }, []);

  const selectedLang = LANGUAGES.find((l) => l.code === selectedLanguage);

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword) {
      setError(t('fillAllFields'));
      return;
    }

    if (!acceptedTerms || !acceptedPrivacy) {
      setError(t('mustAcceptTerms'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('passwordsDoNotMatch'));
      return;
    }

    if (password.length < 6) {
      setError(t('passwordTooShort'));
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await register(email, password, name, selectedLanguage);
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e.message || t('registrationFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!acceptedTerms || !acceptedPrivacy) {
      setError(t('mustAcceptTerms'));
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      await loginWithGoogle();
    } catch (e: any) {
      setError(e.message || t('googleLoginFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    if (!acceptedTerms || !acceptedPrivacy) {
      setError(t('mustAcceptTerms'));
      return;
    }
    
    setIsLoading(true);
    setError('');

    try {
      await loginWithApple();
      router.replace('/(tabs)');
    } catch (e: any) {
      if (e.code !== 'ERR_REQUEST_CANCELED') {
        setError(e.message || t('loginFailed'));
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#e8eaf6" />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image 
                source={require('../../assets/images/icon.png')} 
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.title}>{t('appName')}</Text>
            <Text style={styles.subtitle}>{t('signUp')}</Text>
          </View>

          <View style={styles.form}>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color="#8b9dc3" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('name')}
                placeholderTextColor="#6b7a99"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#8b9dc3" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('email')}
                placeholderTextColor="#6b7a99"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#8b9dc3" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('password')}
                placeholderTextColor="#6b7a99"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="#8b9dc3"
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color="#8b9dc3" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder={t('confirmPassword')}
                placeholderTextColor="#6b7a99"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPassword}
              />
            </View>

            <TouchableOpacity
              style={styles.languageSelector}
              onPress={() => setShowLanguagePicker(true)}
            >
              <Ionicons name="language-outline" size={20} color="#8b9dc3" style={styles.inputIcon} />
              <Text style={styles.languageText}>
                {selectedLang?.flag} {selectedLang?.name}
              </Text>
              <Ionicons name="chevron-down" size={20} color="#8b9dc3" />
            </TouchableOpacity>

            {/* Terms and Privacy Checkboxes */}
            <View style={styles.termsContainer}>
              <View style={styles.checkboxRow}>
                <TouchableOpacity 
                  onPress={() => setAcceptedTerms(!acceptedTerms)}
                  style={styles.checkboxTouchable}
                >
                  <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
                    {acceptedTerms && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                  <Text style={styles.checkboxLabel}>{t('iAccept')} </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/legal/terms')}>
                  <Text style={styles.linkText}>{t('termsOfUse')}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.checkboxRow}>
                <TouchableOpacity 
                  onPress={() => setAcceptedPrivacy(!acceptedPrivacy)}
                  style={styles.checkboxTouchable}
                >
                  <View style={[styles.checkbox, acceptedPrivacy && styles.checkboxChecked]}>
                    {acceptedPrivacy && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                  <Text style={styles.checkboxLabel}>{t('iAccept')} </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/legal/privacy')}>
                  <Text style={styles.linkText}>{t('privacyPolicy')}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.registerButton, 
                isLoading && styles.buttonDisabled,
                (!acceptedTerms || !acceptedPrivacy) && styles.buttonDisabled
              ]}
              onPress={handleRegister}
              disabled={isLoading || !acceptedTerms || !acceptedPrivacy}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.registerButtonText}>{t('signUp')}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{t('orContinueWith')}</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={[styles.googleButton, (!acceptedTerms || !acceptedPrivacy) && styles.buttonDisabled]}
              onPress={handleGoogleLogin}
              disabled={isLoading || !acceptedTerms || !acceptedPrivacy}
            >
              <Ionicons name="logo-google" size={20} color="#fff" />
              <Text style={styles.googleButtonText}>{t('continueWithGoogle')}</Text>
            </TouchableOpacity>

            {/* Apple Sign-In Button */}
            {isAppleAvailable && (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={12}
                style={[styles.appleButton, (!acceptedTerms || !acceptedPrivacy) && styles.buttonDisabled]}
                onPress={handleAppleLogin}
              />
            )}

            {/* Fallback Apple button for web/Android */}
            {!isAppleAvailable && Platform.OS !== 'ios' && (
              <TouchableOpacity
                style={[styles.appleButtonFallback, (!acceptedTerms || !acceptedPrivacy) && styles.buttonDisabled]}
                onPress={handleAppleLogin}
                disabled={isLoading || !acceptedTerms || !acceptedPrivacy}
              >
                <Ionicons name="logo-apple" size={20} color="#fff" />
                <Text style={styles.appleButtonText}>{t('continueWithApple')}</Text>
              </TouchableOpacity>
            )}

            <View style={styles.footer}>
              <Text style={styles.footerText}>{t('alreadyHaveAccount')}</Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.footerLink}>{t('signIn')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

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
                <Ionicons name="close" size={24} color="#e8eaf6" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={LANGUAGES}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.languageItem,
                    selectedLanguage === item.code && styles.languageItemSelected,
                  ]}
                  onPress={() => {
                    setSelectedLanguage(item.code);
                    setShowLanguagePicker(false);
                  }}
                >
                  <Text style={styles.languageItemText}>
                    {item.flag} {item.name}
                  </Text>
                  {selectedLanguage === item.code && (
                    <Ionicons name="checkmark" size={20} color="#7c9a92" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1f2e',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    marginBottom: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(124, 154, 146, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e8eaf6',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8b9dc3',
  },
  form: {
    marginBottom: 24,
  },
  errorText: {
    color: '#e57373',
    textAlign: 'center',
    marginBottom: 16,
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252b3d',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#e8eaf6',
  },
  languageSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252b3d',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#363f5a',
  },
  languageText: {
    flex: 1,
    fontSize: 16,
    color: '#e8eaf6',
  },
  registerButton: {
    backgroundColor: '#7c9a92',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#363f5a',
  },
  dividerText: {
    color: '#8b9dc3',
    marginHorizontal: 16,
    fontSize: 14,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4285f4',
    borderRadius: 12,
    paddingVertical: 16,
  },
  googleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  termsContainer: {
    marginBottom: 20,
    marginTop: 12,
    paddingHorizontal: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  checkboxTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#8b9dc3',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#7c9a92',
    borderColor: '#7c9a92',
  },
  checkboxLabel: {
    color: '#8b9dc3',
    fontSize: 14,
    lineHeight: 20,
  },
  linkText: {
    color: '#7c9a92',
    fontWeight: '600',
    textDecorationLine: 'underline',
    fontSize: 14,
  },
  appleButton: {
    width: '100%',
    height: 50,
    marginTop: 12,
  },
  appleButtonFallback: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 12,
  },
  appleButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    color: '#8b9dc3',
    fontSize: 14,
  },
  footerLink: {
    color: '#7c9a92',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#252b3d',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#363f5a',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e8eaf6',
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#363f5a',
  },
  languageItemSelected: {
    backgroundColor: 'rgba(124, 154, 146, 0.1)',
  },
  languageItemText: {
    fontSize: 16,
    color: '#e8eaf6',
  },
});
