/**
 * Lock Screen - Låseskjerm for appen
 * Krever biometri eller PIN for å låse opp
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  Vibration,
  Image,
  Dimensions,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalAuth } from '../../src/context/LocalAuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts, AmaticSC_700Bold } from '@expo-google-fonts/amatic-sc';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSequence, 
  withTiming,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Security questions mapping
const SECURITY_QUESTIONS_MAP: Record<string, string> = {
  pet: 'Hva het ditt første kjæledyr?',
  city: 'Hvilken by ble du født i?',
  school: 'Hva het din barneskole?',
  friend: 'Hva heter din beste barndomsvenn?',
  movie: 'Hva er din favorittfilm?',
  food: 'Hva er din favorittmat?',
};

export default function LockScreen() {
  const { 
    user, 
    biometricAvailable, 
    biometricEnabled,
    authenticateWithBiometric, 
    authenticateWithPin,
    resetAllData,
    verifySecurityAnswers,
    getSecurityQuestions,
    resetPinWithSecurity,
  } = useLocalAuth();
  const router = useRouter();
  
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [biometricType, setBiometricType] = useState<'face' | 'fingerprint' | 'none'>('none');
  const [localBiometricAvailable, setLocalBiometricAvailable] = useState(false);
  
  // Stay logged in state
  const [stayLoggedIn, setStayLoggedIn] = useState(false);
  
  // Forgot PIN state
  const [showForgotPin, setShowForgotPin] = useState(false);
  const [securityQuestions, setSecurityQuestions] = useState<{ q1: string; q2: string } | null>(null);
  const [securityAnswer1, setSecurityAnswer1] = useState('');
  const [securityAnswer2, setSecurityAnswer2] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [forgotPinStep, setForgotPinStep] = useState(1); // 1=questions, 2=new pin
  const [forgotPinError, setForgotPinError] = useState('');

  const [fontsLoaded] = useFonts({
    AmaticSC_700Bold,
  });

  // Check biometric type and availability on mount
  useEffect(() => {
    const checkBiometrics = async () => {
      try {
        // Check if device has biometric hardware
        const compatible = await LocalAuthentication.hasHardwareAsync();
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        
        console.log('Biometric check - Compatible:', compatible, 'Enrolled:', enrolled);
        
        if (compatible && enrolled) {
          setLocalBiometricAvailable(true);
          
          // Check which type
          const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
          console.log('Supported auth types:', types);
          
          if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
            setBiometricType('face');
            console.log('Face ID detected');
          } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
            setBiometricType('fingerprint');
            console.log('Touch ID/Fingerprint detected');
          }
        } else {
          console.log('Biometrics not available');
        }
      } catch (e) {
        console.log('Failed to check biometrics:', e);
      }
    };
    checkBiometrics();
  }, []);

  // Shake animation for wrong PIN
  const shakeX = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  // Try biometric on mount if available
  useEffect(() => {
    if (biometricEnabled && biometricAvailable) {
      handleBiometric();
    }
  }, []);

  // Countdown timer for lockout
  useEffect(() => {
    if (lockTimer > 0) {
      const timer = setTimeout(() => {
        setLockTimer(lockTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (lockTimer === 0 && locked) {
      setLocked(false);
      setAttempts(0);
    }
  }, [lockTimer, locked]);

  const handleBiometric = async () => {
    try {
      // Call LocalAuthentication directly to ensure it works
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: biometricType === 'face' ? 'Logg inn med Face ID' : 'Logg inn med fingeravtrykk',
        cancelLabel: 'Bruk PIN',
        disableDeviceFallback: true,
      });
      
      if (result.success) {
        // If stay logged in is checked, save the preference
        if (stayLoggedIn) {
          await AsyncStorage.setItem('@stay_logged_in', 'true');
        }
        router.replace('/(tabs)');
      }
    } catch (error) {
      console.log('Biometric failed:', error);
    }
  };

  const handlePinSubmit = async () => {
    if (locked) return;
    
    if (pin.length !== 6) {
      setError('PIN-koden må være 6 siffer');
      return;
    }

    const success = await authenticateWithPin(pin);
    
    if (success) {
      // If stay logged in is checked, save the preference
      if (stayLoggedIn) {
        await AsyncStorage.setItem('@stay_logged_in', 'true');
      }
      setPin('');
      setError('');
      setAttempts(0);
      router.replace('/(tabs)');
    } else {
      // Wrong PIN
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setPin('');
      
      // Shake animation
      shakeX.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      
      // Vibrate
      if (Platform.OS !== 'web') {
        Vibration.vibrate(200);
      }
      
      // Lock after 5 failed attempts
      if (newAttempts >= 5) {
        setLocked(true);
        setLockTimer(30); // 30 seconds lockout
        setError('For mange forsøk. Prøv igjen om 30 sekunder.');
      } else {
        setError(`Feil PIN-kode. ${5 - newAttempts} forsøk igjen.`);
      }
    }
  };

  const handleNumberPress = (num: string) => {
    if (locked || pin.length >= 6) return;
    const newPin = pin + num;
    setPin(newPin);
    setError('');
    
    // Auto-submit when 6 digits entered
    if (newPin.length === 6) {
      setTimeout(() => {
        handlePinSubmitAuto(newPin);
      }, 200);
    }
  };

  const handlePinSubmitAuto = async (pinCode: string) => {
    if (locked) return;
    
    const success = await authenticateWithPin(pinCode);
    
    if (success) {
      // If stay logged in is checked, save the preference
      if (stayLoggedIn) {
        await AsyncStorage.setItem('@stay_logged_in', 'true');
      }
      setPin('');
      setError('');
      setAttempts(0);
      router.replace('/(tabs)');
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setPin('');
      
      shakeX.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      
      if (Platform.OS !== 'web') {
        Vibration.vibrate(200);
      }
      
      if (newAttempts >= 5) {
        setLocked(true);
        setLockTimer(30);
        setError('For mange forsøk. Prøv igjen om 30 sekunder.');
      } else {
        setError(`Feil PIN-kode. ${5 - newAttempts} forsøk igjen.`);
      }
    }
  };

  const handleDelete = () => {
    if (pin.length > 0) {
      setPin(pin.slice(0, -1));
    }
  };

  const handleForgotPin = async () => {
    // Check if security questions exist
    const questions = await getSecurityQuestions();
    if (questions) {
      setSecurityQuestions(questions);
      setShowForgotPin(true);
      setForgotPinStep(1);
      setForgotPinError('');
    } else {
      // No security questions - fall back to reset
      if (Platform.OS === 'web') {
        if (window.confirm('Ingen sikkerhetsspørsmål er satt opp. Dette vil slette all data. Er du sikker?')) {
          localStorage.clear();
          window.location.reload();
        }
      } else {
        Alert.alert(
          'Tilbakestill app',
          'Ingen sikkerhetsspørsmål er satt opp. Dette vil slette all data og la deg starte på nytt. Er du sikker?',
          [
            { text: 'Avbryt', style: 'cancel' },
            { 
              text: 'Tilbakestill', 
              style: 'destructive',
              onPress: async () => {
                await resetAllData();
              }
            },
          ]
        );
      }
    }
  };

  const handleVerifySecurityAnswers = async () => {
    setForgotPinError('');
    const isValid = await verifySecurityAnswers(securityAnswer1, securityAnswer2);
    if (isValid) {
      setForgotPinStep(2);
    } else {
      setForgotPinError('Svarene er ikke riktige. Prøv igjen.');
    }
  };

  const handleSetNewPin = async () => {
    if (newPin.length !== 6) {
      setForgotPinError('PIN-koden må være 6 siffer');
      return;
    }
    if (newPin !== confirmNewPin) {
      setForgotPinError('PIN-kodene stemmer ikke overens');
      return;
    }
    
    try {
      await resetPinWithSecurity(newPin);
      setShowForgotPin(false);
      setSecurityAnswer1('');
      setSecurityAnswer2('');
      setNewPin('');
      setConfirmNewPin('');
      Alert.alert('Suksess', 'Din PIN-kode er nå oppdatert!');
    } catch (error) {
      setForgotPinError('Kunne ikke oppdatere PIN-koden. Prøv igjen.');
    }
  };

  const renderPinDots = () => {
    const dots = [];
    for (let i = 0; i < 6; i++) {
      dots.push(
        <View 
          key={i} 
          style={[
            styles.pinDot,
            i < pin.length && styles.pinDotFilled,
            error && i < pin.length && styles.pinDotError,
          ]} 
        />
      );
    }
    return dots;
  };

  const renderNumberPad = () => {
    const numbers = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['bio', '0', 'del'],
    ];

    return numbers.map((row, rowIndex) => (
      <View key={rowIndex} style={styles.numberRow}>
        {row.map((item) => {
          if (item === 'bio') {
            // Show biometric button on mobile devices
            if (Platform.OS === 'web') {
              return <View key={item} style={styles.numberButtonEmpty} />;
            }
            
            return (
              <TouchableOpacity
                key={item}
                style={styles.numberButton}
                onPress={handleBiometric}
              >
                <Ionicons 
                  name={biometricType === 'face' ? 'scan' : 'finger-print'} 
                  size={32} 
                  color="#4A7C59" 
                />
                <Text style={styles.biometricLabel}>
                  {biometricType === 'face' ? 'Face ID' : 'Biometri'}
                </Text>
              </TouchableOpacity>
            );
          }
          if (item === 'del') {
            return (
              <TouchableOpacity
                key={item}
                style={styles.numberButton}
                onPress={handleDelete}
                onLongPress={() => setPin('')}
              >
                <Ionicons name="backspace-outline" size={28} color="#666" />
              </TouchableOpacity>
            );
          }
          return (
            <TouchableOpacity
              key={item}
              style={styles.numberButton}
              onPress={() => handleNumberPress(item)}
              disabled={locked}
            >
              <Text style={styles.numberText}>{item}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    ));
  };

  const renderForgotPinModal = () => (
    <Modal
      visible={showForgotPin}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowForgotPin(false)}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowForgotPin(false)}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {forgotPinStep === 1 ? 'Gjenopprett PIN' : 'Ny PIN-kode'}
          </Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView style={styles.modalContent} contentContainerStyle={styles.modalContentInner}>
          {forgotPinStep === 1 ? (
            <>
              <Text style={styles.modalDescription}>
                Svar på sikkerhetsspørsmålene dine for å tilbakestille PIN-koden.
              </Text>
              
              {securityQuestions && (
                <>
                  <View style={styles.securityQuestionBlock}>
                    <Text style={styles.securityQuestionLabel}>
                      {SECURITY_QUESTIONS_MAP[securityQuestions.q1]}
                    </Text>
                    <TextInput
                      style={styles.securityAnswerInput}
                      placeholder="Ditt svar"
                      placeholderTextColor="#999"
                      value={securityAnswer1}
                      onChangeText={setSecurityAnswer1}
                      autoCapitalize="none"
                    />
                  </View>

                  <View style={styles.securityQuestionBlock}>
                    <Text style={styles.securityQuestionLabel}>
                      {SECURITY_QUESTIONS_MAP[securityQuestions.q2]}
                    </Text>
                    <TextInput
                      style={styles.securityAnswerInput}
                      placeholder="Ditt svar"
                      placeholderTextColor="#999"
                      value={securityAnswer2}
                      onChangeText={setSecurityAnswer2}
                      autoCapitalize="none"
                    />
                  </View>
                </>
              )}

              {forgotPinError ? (
                <Text style={styles.forgotPinErrorText}>{forgotPinError}</Text>
              ) : null}

              <TouchableOpacity 
                style={[styles.verifyButton, (!securityAnswer1 || !securityAnswer2) && styles.verifyButtonDisabled]}
                onPress={handleVerifySecurityAnswers}
                disabled={!securityAnswer1 || !securityAnswer2}
              >
                <Text style={styles.verifyButtonText}>Bekreft svar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.modalDescription}>
                Flott! Nå kan du sette en ny 6-sifret PIN-kode.
              </Text>
              
              <View style={styles.securityQuestionBlock}>
                <Text style={styles.securityQuestionLabel}>Ny PIN-kode</Text>
                <TextInput
                  style={styles.securityAnswerInput}
                  placeholder="6 siffer"
                  placeholderTextColor="#999"
                  value={newPin}
                  onChangeText={(text) => setNewPin(text.replace(/[^0-9]/g, '').slice(0, 6))}
                  keyboardType="number-pad"
                  maxLength={6}
                  secureTextEntry
                />
              </View>

              <View style={styles.securityQuestionBlock}>
                <Text style={styles.securityQuestionLabel}>Bekreft PIN-kode</Text>
                <TextInput
                  style={styles.securityAnswerInput}
                  placeholder="Gjenta PIN-koden"
                  placeholderTextColor="#999"
                  value={confirmNewPin}
                  onChangeText={(text) => setConfirmNewPin(text.replace(/[^0-9]/g, '').slice(0, 6))}
                  keyboardType="number-pad"
                  maxLength={6}
                  secureTextEntry
                />
              </View>

              {forgotPinError ? (
                <Text style={styles.forgotPinErrorText}>{forgotPinError}</Text>
              ) : null}

              <TouchableOpacity 
                style={[styles.verifyButton, (newPin.length !== 6 || confirmNewPin.length !== 6) && styles.verifyButtonDisabled]}
                onPress={handleSetNewPin}
                disabled={newPin.length !== 6 || confirmNewPin.length !== 6}
              >
                <Text style={styles.verifyButtonText}>Lagre ny PIN</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  return (
    <LinearGradient
      colors={['#E8F5E9', '#C8E6C9', '#A5D6A7']}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        {/* Header with same logo as original app */}
        <View style={styles.header}>
          <Image 
            source={require('../../assets/images/icon.png')} 
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={[styles.appName, fontsLoaded && { fontFamily: 'AmaticSC_700Bold' }]}>
            Mindary
          </Text>
          {user && (
            <Text style={styles.greeting}>Hei, {user.name}!</Text>
          )}
        </View>

        {/* PIN Display */}
        <Animated.View style={[styles.pinContainer, animatedStyle]}>
          <Text style={styles.pinLabel}>
            {locked 
              ? `Låst i ${lockTimer} sekunder` 
              : 'Skriv inn PIN-kode'}
          </Text>
          <View style={styles.pinDots}>
            {renderPinDots()}
          </View>
          {error ? (
            <Text style={styles.errorText}>{error}</Text>
          ) : null}
        </Animated.View>

        {/* Number Pad */}
        <View style={styles.numberPad}>
          {renderNumberPad()}
        </View>

        {/* Stay logged in checkbox */}
        <TouchableOpacity 
          style={styles.stayLoggedInContainer}
          onPress={() => setStayLoggedIn(!stayLoggedIn)}
        >
          <View style={[styles.checkbox, stayLoggedIn && styles.checkboxChecked]}>
            {stayLoggedIn && (
              <Ionicons name="checkmark" size={16} color="#fff" />
            )}
          </View>
          <Text style={styles.stayLoggedInText}>Forbli pålogget</Text>
        </TouchableOpacity>

        {/* Biometric prompt - show on mobile */}
        {Platform.OS !== 'web' && (
          <TouchableOpacity 
            style={styles.biometricHint}
            onPress={handleBiometric}
          >
            <Ionicons name={biometricType === 'face' ? 'scan' : 'finger-print'} size={24} color="#4A7C59" />
            <Text style={styles.biometricHintText}>
              Trykk for å bruke {biometricType === 'face' ? 'Face ID' : 'biometri'}
            </Text>
          </TouchableOpacity>
        )}

        {/* Forgot PIN option */}
        <TouchableOpacity 
          style={styles.forgotPin}
          onPress={handleForgotPin}
        >
          <Text style={styles.forgotPinText}>Glemt PIN-kode?</Text>
        </TouchableOpacity>

        {/* Forgot PIN Modal */}
        {renderForgotPinModal()}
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
    padding: 24,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  logoImage: {
    width: 80,
    height: 80,
    marginBottom: 8,
  },
  appName: {
    fontSize: 36,
    color: '#2E7D32',
    letterSpacing: 2,
  },
  greeting: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  pinContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  pinLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
  },
  pinDots: {
    flexDirection: 'row',
    gap: 12,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#4A7C59',
    backgroundColor: 'transparent',
  },
  pinDotFilled: {
    backgroundColor: '#4A7C59',
  },
  pinDotError: {
    borderColor: '#E53935',
    backgroundColor: '#E53935',
  },
  errorText: {
    color: '#E53935',
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  numberPad: {
    justifyContent: 'center',
    maxWidth: 300,
    width: '100%',
  },
  numberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  numberButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  numberButtonEmpty: {
    width: 72,
    height: 72,
  },
  numberText: {
    fontSize: 28,
    fontWeight: '600',
    color: '#333',
  },
  biometricLabel: {
    fontSize: 9,
    color: '#4A7C59',
    marginTop: 2,
    fontWeight: '500',
  },
  stayLoggedInContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#4A7C59',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4A7C59',
  },
  stayLoggedInText: {
    fontSize: 15,
    color: '#4A7C59',
    fontWeight: '500',
  },
  biometricHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 16,
    marginTop: 16,
    marginHorizontal: 40,
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(74, 124, 89, 0.3)',
  },
  biometricHintText: {
    color: '#4A7C59',
    fontSize: 15,
    fontWeight: '600',
  },
  forgotPin: {
    marginTop: 16,
    padding: 12,
  },
  forgotPinText: {
    color: '#999',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalContent: {
    flex: 1,
  },
  modalContentInner: {
    padding: 24,
  },
  modalDescription: {
    fontSize: 15,
    color: '#666',
    marginBottom: 24,
    lineHeight: 22,
  },
  securityQuestionBlock: {
    marginBottom: 20,
  },
  securityQuestionLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  securityAnswerInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  forgotPinErrorText: {
    color: '#E53935',
    fontSize: 14,
    marginTop: 8,
    marginBottom: 16,
    textAlign: 'center',
  },
  verifyButton: {
    backgroundColor: '#4A7C59',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  verifyButtonDisabled: {
    backgroundColor: '#ccc',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
