/**
 * Setup Screen - Første gang brukeren åpner appen
 * Oppretter lokal konto med navn, PIN og biometri
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts, AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { useTranslation } from 'react-i18next';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SetupScreen() {
  const { setupAccount, biometricAvailable: contextBiometricAvailable } = useLocalAuth();
  const router = useRouter();
  const { t } = useTranslation();
  
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [enableBiometric, setEnableBiometric] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [localBiometricAvailable, setLocalBiometricAvailable] = useState(false);
  
  // Kun ETT sikkerhetsspørsmål
  const [customQuestion, setCustomQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  // Sjekk biometri tilgjengelighet direkte ved mount
  useEffect(() => {
    const checkBiometric = async () => {
      if (Platform.OS === 'web') {
        console.log('Setup: Web platform detected - biometric not available');
        setLocalBiometricAvailable(false);
        return;
      }
      try {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
        
        console.log('Setup Biometric check:');
        console.log('  - Platform:', Platform.OS);
        console.log('  - hasHardware:', compatible);
        console.log('  - isEnrolled:', enrolled);
        console.log('  - supportedTypes:', supportedTypes);
        
        const isAvailable = compatible && enrolled;
        console.log('  - Final result:', isAvailable);
        
        setLocalBiometricAvailable(isAvailable);
        
        // If hardware exists but not enrolled, show helpful message
        if (compatible && !enrolled) {
          console.log('Setup: Biometric hardware exists but user has not enrolled biometrics in device settings');
        }
      } catch (error) {
        console.error('Setup Biometric check error:', error);
        setLocalBiometricAvailable(false);
      }
    };
    checkBiometric();
  }, []);

  // Bruk lokal sjekk eller context
  const biometricAvailable = localBiometricAvailable || contextBiometricAvailable;
  const [fontsLoaded] = useFonts({
    AmaticSC_700Bold,
  });

  const handleNext = () => {
    if (step === 1) {
      if (!name.trim()) {
        Alert.alert(t('commonError'), t('setupErrorEnterName'));
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (pin.length !== 6) {
        Alert.alert(t('commonError'), t('setupErrorPin6Digits'));
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (pin !== confirmPin) {
        Alert.alert(t('commonError'), t('setupErrorPinMismatch'));
        setConfirmPin('');
        return;
      }
      setStep(4);
    } else if (step === 4) {
      // Gå til sikkerhetsspørsmål
      setStep(5);
    }
  };

  const handleComplete = async () => {
    // Valider sikkerhetsspørsmål - kun ett spørsmål nå
    if (!customQuestion.trim() || !answer.trim()) {
      Alert.alert(t('commonError'), 'Fyll inn sikkerhetsspørsmål og svar');
      return;
    }
    
    try {
      setLoading(true);
      console.log('Starting setup...', { name: name.trim(), pin: pin.length });
      
      // Lagre sikkerhetsspørsmål (kun ett nå)
      const securityData = {
        q1: customQuestion.trim(),
        a1: answer.trim().toLowerCase(),
        q2: '', // Tom - brukes ikke lenger
        a2: '',
      };
      
      await setupAccount(name.trim(), pin, enableBiometric && biometricAvailable, securityData);
      console.log('Setup complete! Navigating to main app...');
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Setup failed:', error);
      setLoading(false);
      if (Platform.OS === 'web') {
        window.alert(t('setupErrorGeneric'));
      } else {
        Alert.alert(t('commonError'), t('setupErrorGeneric'));
      }
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>{t('setupWhatIsYourName')}</Text>
      <Text style={styles.stepSubtitle}>{t('setupNameUsedLocally')}</Text>
      
      <TextInput
        style={styles.nameInput}
        placeholder={t('setupYourName')}
        placeholderTextColor="#999"
        value={name}
        onChangeText={setName}
        autoFocus
        autoCapitalize="words"
      />
      
      <TouchableOpacity 
        style={[styles.nextButton, !name.trim() && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={!name.trim()}
      >
        <Text style={styles.nextButtonText}>{t('commonNext')}</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>{t('setupChoosePin')}</Text>
      <Text style={styles.stepSubtitle}>{t('setupChoose6DigitPin')}</Text>
      
      <View style={styles.pinContainerWithEye}>
        <View style={styles.pinInputWrapperWithEye}>
          <TextInput
            style={styles.pinInputWithEye}
            placeholder="• • • • • •"
            placeholderTextColor="#999"
            value={pin}
            onChangeText={(text) => setPin(text.replace(/[^0-9]/g, '').slice(0, 6))}
            keyboardType="numeric"
            secureTextEntry={!showPin}
            maxLength={6}
            autoFocus
            textAlign="center"
          />
        </View>
        <TouchableOpacity onPress={() => setShowPin(!showPin)} style={styles.eyeButtonOutside}>
          <Ionicons name={showPin ? 'eye-off' : 'eye'} size={24} color="#666" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.pinHint}>{pin.length}/6 {t('setupDigits')}</Text>
      
      <TouchableOpacity 
        style={[styles.nextButton, pin.length !== 6 && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={pin.length !== 6}
      >
        <Text style={styles.nextButtonText}>{t('commonNext')}</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>{t('setupConfirmPin')}</Text>
      <Text style={styles.stepSubtitle}>{t('setupEnterPinAgain')}</Text>
      
      <View style={styles.pinInputWrapperCentered}>
        <TextInput
          style={styles.pinInputCentered}
          placeholder="• • • • • •"
          placeholderTextColor="#999"
          value={confirmPin}
          onChangeText={(text) => setConfirmPin(text.replace(/[^0-9]/g, '').slice(0, 6))}
          keyboardType="numeric"
          secureTextEntry
          maxLength={6}
          autoFocus
          textAlign="center"
        />
      </View>

      <Text style={styles.pinHint}>{confirmPin.length}/6 {t('setupDigits')}</Text>
      
      <TouchableOpacity 
        style={[styles.nextButton, confirmPin.length !== 6 && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={confirmPin.length !== 6}
      >
        <Text style={styles.nextButtonText}>{t('commonNext')}</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>{t('setupBiometricLogin')}</Text>
      <Text style={styles.stepSubtitle}>
        {biometricAvailable 
          ? t('setupBiometricAvailable')
          : t('setupBiometricNotAvailable')}
      </Text>
      
      {biometricAvailable ? (
        <View style={styles.biometricOption}>
          <View style={styles.biometricIconContainer}>
            <Ionicons name="finger-print" size={48} color="#4A7C59" />
          </View>
          
          <View style={styles.biometricToggle}>
            <Text style={styles.biometricLabel}>{t('setupEnableBiometric')}</Text>
            <Switch
              value={enableBiometric}
              onValueChange={setEnableBiometric}
              trackColor={{ false: '#ddd', true: '#4A7C59' }}
              thumbColor="#fff"
            />
          </View>
        </View>
      ) : (
        <View style={styles.biometricNotAvailableContainer}>
          <Ionicons name="finger-print-outline" size={48} color="#999" />
          <Text style={styles.biometricNotAvailableText}>
            {Platform.OS === 'ios' 
              ? 'For å bruke Face ID/Touch ID, må du først aktivere det i telefonens Innstillinger → Face ID og kode'
              : 'For å bruke fingeravtrykk, må du først aktivere det i telefonens Innstillinger → Sikkerhet → Fingeravtrykk'}
          </Text>
          <Text style={styles.biometricSkipText}>
            Du kan aktivere dette senere i Innstillinger
          </Text>
        </View>
      )}
      
      <TouchableOpacity 
        style={styles.nextButton}
        onPress={handleNext}
      >
        <Text style={styles.nextButtonText}>{t('commonNext')}</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep5 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Sikkerhetsspørsmål</Text>
      <Text style={styles.stepSubtitle}>
        Lag et spørsmål du kan svare på hvis du glemmer PIN-koden
      </Text>
      
      {/* Kun ETT spørsmål */}
      <View style={styles.securityQuestionContainer}>
        <Text style={styles.questionLabel}>Ditt sikkerhetsspørsmål</Text>
        <TextInput
          style={styles.questionInput}
          placeholder="F.eks: Hva heter katten min?"
          placeholderTextColor="#999"
          value={customQuestion}
          onChangeText={setCustomQuestion}
        />
        <TextInput
          style={styles.answerInput}
          placeholder="Ditt svar"
          placeholderTextColor="#999"
          value={answer}
          onChangeText={setAnswer}
          autoCapitalize="none"
        />
      </View>
      
      <Pressable 
        style={({ pressed }) => [
          styles.completeButton,
          pressed && styles.completeButtonPressed,
          loading && styles.completeButtonDisabled,
          (!customQuestion.trim() || !answer.trim()) && styles.completeButtonDisabled,
        ]}
        onPress={handleComplete}
        disabled={loading || !customQuestion.trim() || !answer.trim()}
      >
        {loading ? (
          <Text style={styles.completeButtonText}>{t('setupSettingUp')}</Text>
        ) : (
          <>
            <Text style={styles.completeButtonText}>{t('setupComplete')}</Text>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
          </>
        )}
      </Pressable>
    </View>
  );

  return (
    <LinearGradient
      colors={['#E8F5E9', '#C8E6C9', '#A5D6A7']}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo - Same as original app */}
            <View style={styles.logoContainer}>
              <Image 
                source={require('../../assets/images/icon.png')} 
                style={styles.logoImage}
                resizeMode="contain"
              />
              <Text style={[styles.appName, fontsLoaded && { fontFamily: 'AmaticSC_700Bold' }]}>
                Mindary
              </Text>
            </View>
            
            {/* Progress dots */}
            <View style={styles.progressContainer}>
              {[1, 2, 3, 4, 5].map((s) => (
                <View 
                  key={s} 
                  style={[
                    styles.progressDot,
                    s === step && styles.progressDotActive,
                    s < step && styles.progressDotCompleted,
                  ]} 
                />
              ))}
            </View>
            
            {/* Step content */}
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
            {step === 4 && renderStep4()}
            {step === 5 && renderStep5()}
            
            {/* Back button */}
            {step > 1 && (
              <TouchableOpacity 
                style={styles.backButton}
                onPress={() => setStep(step - 1)}
              >
                <Ionicons name="arrow-back" size={20} color="#666" />
                <Text style={styles.backButtonText}>Tilbake</Text>
              </TouchableOpacity>
            )}
            
            {/* Privacy note */}
            <View style={styles.privacyNote}>
              <Ionicons name="shield-checkmark" size={16} color="#4A7C59" />
              <Text style={styles.privacyText}>
                All data lagres kun på din enhet. Ingen informasjon sendes til servere.
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoImage: {
    width: 100,
    height: 100,
    marginBottom: 8,
  },
  appName: {
    fontSize: 48,
    color: '#2E7D32',
    letterSpacing: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 32,
  },
  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ddd',
  },
  progressDotActive: {
    backgroundColor: '#4A7C59',
    width: 24,
  },
  progressDotCompleted: {
    backgroundColor: '#81C784',
  },
  stepContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: SCREEN_WIDTH - 48,
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    alignItems: 'center',
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  nameInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 24,
    width: '100%',
    borderWidth: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : {}),
  },
  pinInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginBottom: 8,
    width: '100%',
    maxWidth: 280,
    alignSelf: 'center',
  },
  pinInput: {
    flex: 1,
    padding: 16,
    fontSize: 28,
    letterSpacing: 8,
    textAlign: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : {}),
  },
  pinInputWrapperCentered: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginBottom: 8,
    width: '100%',
    maxWidth: 280,
    alignSelf: 'center',
  },
  pinInputCentered: {
    width: '100%',
    padding: 16,
    fontSize: 28,
    letterSpacing: 8,
    textAlign: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : {}),
  },
  pinContainerWithEye: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 340,
    marginBottom: 8,
  },
  pinInputWrapperWithEye: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    maxWidth: 280,
  },
  pinInputWithEye: {
    width: '100%',
    padding: 16,
    fontSize: 28,
    letterSpacing: 8,
    textAlign: 'center',
    backgroundColor: 'transparent',
    borderWidth: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : {}),
  },
  eyeButtonOutside: {
    padding: 12,
    marginLeft: 8,
  },
  eyeButton: {
    padding: 16,
  },
  pinHint: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },
  nextButton: {
    backgroundColor: '#4A7C59',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  nextButtonDisabled: {
    backgroundColor: '#ccc',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  biometricOption: {
    alignItems: 'center',
    marginBottom: 24,
  },
  biometricIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  biometricToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  biometricLabel: {
    fontSize: 16,
    color: '#333',
  },
  biometricNotAvailableContainer: {
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
  },
  biometricNotAvailableText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  biometricSkipText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  completeButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    cursor: 'pointer',
  },
  completeButtonPressed: {
    backgroundColor: '#1B5E20',
    transform: [{ scale: 0.98 }],
  },
  completeButtonDisabled: {
    backgroundColor: '#ccc',
  },
  completeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Security question styles
  securityQuestionContainer: {
    marginBottom: 20,
    width: '100%',
  },
  questionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  questionInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  answerInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#333',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 16,
    padding: 12,
  },
  backButtonText: {
    color: '#666',
    fontSize: 14,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 12,
    width: '100%',
    maxWidth: 400,
  },
  privacyText: {
    fontSize: 12,
    color: '#4A7C59',
    flex: 1,
  },
});
