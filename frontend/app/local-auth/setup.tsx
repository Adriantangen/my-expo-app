/**
 * Setup Screen - Første gang brukeren åpner appen
 * Oppretter lokal konto med navn, PIN og biometri
 */

import React, { useState } from 'react';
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Sikkerhetsspørsmål for å gjenopprette PIN
const SECURITY_QUESTIONS = [
  { id: 'pet', question: 'Hva het ditt første kjæledyr?' },
  { id: 'city', question: 'Hvilken by ble du født i?' },
  { id: 'school', question: 'Hva het din barneskole?' },
  { id: 'friend', question: 'Hva heter din beste barndomsvenn?' },
  { id: 'movie', question: 'Hva er din favorittfilm?' },
  { id: 'food', question: 'Hva er din favorittmat?' },
];

export default function SetupScreen() {
  const { setupAccount, biometricAvailable } = useLocalAuth();
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [enableBiometric, setEnableBiometric] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPin, setShowPin] = useState(false);
  
  // Sikkerhetsspørsmål
  const [selectedQuestion1, setSelectedQuestion1] = useState(SECURITY_QUESTIONS[0].id);
  const [answer1, setAnswer1] = useState('');
  const [selectedQuestion2, setSelectedQuestion2] = useState(SECURITY_QUESTIONS[1].id);
  const [answer2, setAnswer2] = useState('');

  const [fontsLoaded] = useFonts({
    AmaticSC_700Bold,
  });

  const handleNext = () => {
    if (step === 1) {
      if (!name.trim()) {
        Alert.alert('Feil', 'Vennligst skriv inn navnet ditt');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (pin.length !== 6) {
        Alert.alert('Feil', 'PIN-koden må være nøyaktig 6 siffer');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (pin !== confirmPin) {
        Alert.alert('Feil', 'PIN-kodene stemmer ikke overens');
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
    // Valider sikkerhetsspørsmål
    if (!answer1.trim() || !answer2.trim()) {
      Alert.alert('Feil', 'Vennligst svar på begge sikkerhetsspørsmålene');
      return;
    }
    
    if (selectedQuestion1 === selectedQuestion2) {
      Alert.alert('Feil', 'Vennligst velg to forskjellige spørsmål');
      return;
    }
    
    try {
      setLoading(true);
      console.log('Starting setup...', { name: name.trim(), pin: pin.length });
      
      // Lagre sikkerhetsspørsmål
      const securityData = {
        q1: selectedQuestion1,
        a1: answer1.trim().toLowerCase(),
        q2: selectedQuestion2,
        a2: answer2.trim().toLowerCase(),
      };
      
      await setupAccount(name.trim(), pin, enableBiometric && biometricAvailable, securityData);
      console.log('Setup complete! Navigating to main app...');
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Setup failed:', error);
      setLoading(false);
      if (Platform.OS === 'web') {
        window.alert('Kunne ikke opprette kontoen. Prøv igjen.');
      } else {
        Alert.alert('Feil', 'Kunne ikke opprette kontoen. Prøv igjen.');
      }
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Hva heter du?</Text>
      <Text style={styles.stepSubtitle}>Dette brukes kun lokalt på din enhet</Text>
      
      <TextInput
        style={styles.nameInput}
        placeholder="Ditt navn"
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
        <Text style={styles.nextButtonText}>Neste</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Velg PIN-kode</Text>
      <Text style={styles.stepSubtitle}>Velg en 6-sifret kode</Text>
      
      <View style={styles.pinInputWrapper}>
        <TextInput
          style={styles.pinInput}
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
        <TouchableOpacity onPress={() => setShowPin(!showPin)} style={styles.eyeButton}>
          <Ionicons name={showPin ? 'eye-off' : 'eye'} size={24} color="#666" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.pinHint}>{pin.length}/6 siffer</Text>
      
      <TouchableOpacity 
        style={[styles.nextButton, pin.length !== 6 && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={pin.length !== 6}
      >
        <Text style={styles.nextButtonText}>Neste</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Bekreft PIN-kode</Text>
      <Text style={styles.stepSubtitle}>Skriv inn PIN-koden igjen</Text>
      
      <View style={styles.pinInputWrapper}>
        <TextInput
          style={styles.pinInput}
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

      <Text style={styles.pinHint}>{confirmPin.length}/6 siffer</Text>
      
      <TouchableOpacity 
        style={[styles.nextButton, confirmPin.length !== 6 && styles.nextButtonDisabled]}
        onPress={handleNext}
        disabled={confirmPin.length !== 6}
      >
        <Text style={styles.nextButtonText}>Neste</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Biometrisk innlogging</Text>
      <Text style={styles.stepSubtitle}>
        {biometricAvailable 
          ? 'Bruk Face ID eller fingeravtrykk for raskere tilgang'
          : 'Biometri er ikke tilgjengelig på denne enheten'}
      </Text>
      
      {biometricAvailable && (
        <View style={styles.biometricOption}>
          <View style={styles.biometricIconContainer}>
            <Ionicons name="finger-print" size={48} color="#4A7C59" />
          </View>
          
          <View style={styles.biometricToggle}>
            <Text style={styles.biometricLabel}>Aktiver biometrisk innlogging</Text>
            <Switch
              value={enableBiometric}
              onValueChange={setEnableBiometric}
              trackColor={{ false: '#ddd', true: '#4A7C59' }}
              thumbColor="#fff"
            />
          </View>
        </View>
      )}
      
      <TouchableOpacity 
        style={styles.nextButton}
        onPress={handleNext}
      >
        <Text style={styles.nextButtonText}>Neste</Text>
        <Ionicons name="arrow-forward" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const getQuestionText = (questionId: string) => {
    return SECURITY_QUESTIONS.find(q => q.id === questionId)?.question || '';
  };

  const getAvailableQuestions = (excludeId: string) => {
    return SECURITY_QUESTIONS.filter(q => q.id !== excludeId);
  };

  const renderStep5 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Sikkerhetsspørsmål</Text>
      <Text style={styles.stepSubtitle}>
        Disse brukes hvis du glemmer PIN-koden din
      </Text>
      
      {/* Spørsmål 1 */}
      <View style={styles.securityQuestionContainer}>
        <Text style={styles.questionLabel}>Spørsmål 1</Text>
        <View style={styles.questionPicker}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {SECURITY_QUESTIONS.filter(q => q.id !== selectedQuestion2).map((q) => (
              <TouchableOpacity
                key={q.id}
                style={[
                  styles.questionOption,
                  selectedQuestion1 === q.id && styles.questionOptionSelected
                ]}
                onPress={() => setSelectedQuestion1(q.id)}
              >
                <Text style={[
                  styles.questionOptionText,
                  selectedQuestion1 === q.id && styles.questionOptionTextSelected
                ]} numberOfLines={2}>
                  {q.question}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <TextInput
          style={styles.answerInput}
          placeholder="Ditt svar..."
          placeholderTextColor="#999"
          value={answer1}
          onChangeText={setAnswer1}
          autoCapitalize="none"
        />
      </View>

      {/* Spørsmål 2 */}
      <View style={styles.securityQuestionContainer}>
        <Text style={styles.questionLabel}>Spørsmål 2</Text>
        <View style={styles.questionPicker}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {SECURITY_QUESTIONS.filter(q => q.id !== selectedQuestion1).map((q) => (
              <TouchableOpacity
                key={q.id}
                style={[
                  styles.questionOption,
                  selectedQuestion2 === q.id && styles.questionOptionSelected
                ]}
                onPress={() => setSelectedQuestion2(q.id)}
              >
                <Text style={[
                  styles.questionOptionText,
                  selectedQuestion2 === q.id && styles.questionOptionTextSelected
                ]} numberOfLines={2}>
                  {q.question}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <TextInput
          style={styles.answerInput}
          placeholder="Ditt svar..."
          placeholderTextColor="#999"
          value={answer2}
          onChangeText={setAnswer2}
          autoCapitalize="none"
        />
      </View>
      
      <Pressable 
        style={({ pressed }) => [
          styles.completeButton,
          pressed && styles.completeButtonPressed,
          loading && styles.completeButtonDisabled,
          (!answer1.trim() || !answer2.trim()) && styles.completeButtonDisabled,
        ]}
        onPress={handleComplete}
        disabled={loading || !answer1.trim() || !answer2.trim()}
      >
        {loading ? (
          <Text style={styles.completeButtonText}>Setter opp...</Text>
        ) : (
          <>
            <Text style={styles.completeButtonText}>Fullfør oppsett</Text>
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
  questionPicker: {
    marginBottom: 10,
  },
  questionOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
    maxWidth: 150,
  },
  questionOptionSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4A7C59',
  },
  questionOptionText: {
    fontSize: 12,
    color: '#666',
  },
  questionOptionTextSelected: {
    color: '#2E7D32',
    fontWeight: '600',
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
