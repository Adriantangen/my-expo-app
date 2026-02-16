/**
 * Guidet refleksjonschat
 * En strukturert samtale med knapper - trygg og veiledende
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Linking,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

interface ChatOption {
  id: string;
  label: string;
  value: string;
  mood?: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive';
}

type ConversationStep = 
  | 'idle' 
  | 'greeting' 
  | 'mood_check' 
  | 'mood_followup' 
  | 'deeper_question'
  | 'reflection'
  | 'closing';

// Samtaleflyt med oversettelser
const getConversationData = (t: (key: string) => string, lang: string) => ({
  greeting: {
    message: t('chatGreeting') || 'Hei! 👋 Så fint å se deg! Hvordan har du det i dag?',
  },
  moodOptions: [
    { id: 'terrible', label: t('moodTerrible') || 'Forferdelig', value: 'terrible', mood: 'very_negative' as const },
    { id: 'not_good', label: t('moodNotGood') || 'Ikke så bra', value: 'not_good', mood: 'negative' as const },
    { id: 'okay', label: t('moodOkay') || 'Helt greit', value: 'okay', mood: 'neutral' as const },
    { id: 'good', label: t('moodGood') || 'Bra', value: 'good', mood: 'positive' as const },
    { id: 'quite_good', label: t('moodQuiteGood') || 'Ganske bra', value: 'quite_good', mood: 'positive' as const },
    { id: 'very_good', label: t('moodVeryGood') || 'Veldig bra', value: 'very_good', mood: 'very_positive' as const },
    { id: 'fantastic', label: t('moodFantastic') || 'Fantastisk', value: 'fantastic', mood: 'very_positive' as const },
  ],
  moodResponses: {
    very_negative: {
      messages: [
        t('moodResponseVeryNegative1') || 'Jeg er lei for at du har det så vanskelig. 💙 Det tar mot å innrømme det.',
        t('moodResponseVeryNegative2') || 'Takk for at du er ærlig med meg. Du fortjener støtte akkurat nå.',
      ],
      followUpQuestion: t('moodFollowUpVeryNegative') || 'Vil du fortelle mer om hva som gjør at du har det slik?',
      followUpOptions: [
        { id: 'stress', label: t('reasonStress') || 'Stress og press', value: 'stress' },
        { id: 'lonely', label: t('reasonLonely') || 'Føler meg ensom', value: 'lonely' },
        { id: 'anxiety', label: t('reasonAnxiety') || 'Angst eller bekymring', value: 'anxiety' },
        { id: 'sad', label: t('reasonSad') || 'Trist eller nedstemt', value: 'sad' },
        { id: 'tired', label: t('reasonTired') || 'Utmattet og sliten', value: 'tired' },
        { id: 'other', label: t('reasonOther') || 'Noe annet', value: 'other' },
        { id: 'not_share', label: t('reasonNotShare') || 'Vil ikke dele', value: 'not_share' },
      ],
    },
    negative: {
      messages: [
        t('moodResponseNegative1') || 'Det høres ut som du har en tung dag. 💙 Det er helt greit å ikke ha det bra.',
        t('moodResponseNegative2') || 'Noen dager er bare vanskeligere enn andre. Du gjør så godt du kan.',
      ],
      followUpQuestion: t('moodFollowUpNegative') || 'Er det noe spesielt som tynger deg?',
      followUpOptions: [
        { id: 'work', label: t('reasonWork') || 'Jobb eller skole', value: 'work' },
        { id: 'relationships', label: t('reasonRelationships') || 'Relasjoner', value: 'relationships' },
        { id: 'health', label: t('reasonHealth') || 'Helse', value: 'health' },
        { id: 'sleep', label: t('reasonSleep') || 'Dårlig søvn', value: 'sleep' },
        { id: 'general', label: t('reasonGeneral') || 'Bare en dårlig dag', value: 'general' },
        { id: 'not_share', label: t('reasonNotShare') || 'Vil ikke dele', value: 'not_share' },
      ],
    },
    neutral: {
      messages: [
        t('moodResponseNeutral1') || 'Helt greit er også helt greit! 🌿 Ikke alle dager trenger å være fantastiske.',
        t('moodResponseNeutral2') || 'Noen ganger er "okay" akkurat det vi trenger. Balanse er viktig.',
      ],
      followUpQuestion: t('moodFollowUpNeutral') || 'Er det noe du har lyst til å snakke om?',
      followUpOptions: [
        { id: 'reflect', label: t('optionReflect') || 'Vil reflektere litt', value: 'reflect' },
        { id: 'gratitude', label: t('optionGratitude') || 'Tenke på det positive', value: 'gratitude' },
        { id: 'goals', label: t('optionGoals') || 'Snakke om mål', value: 'goals' },
        { id: 'just_chat', label: t('optionJustChat') || 'Bare slappe av her', value: 'just_chat' },
        { id: 'end', label: t('optionEnd') || 'Det var godt å sjekke inn', value: 'end' },
      ],
    },
    positive: {
      messages: [
        t('moodResponsePositive1') || 'Så fint å høre! 😊 Det varmer å vite at du har det bra.',
        t('moodResponsePositive2') || 'Flott! Gode dager fortjener å bli lagt merke til. 🌟',
      ],
      followUpQuestion: t('moodFollowUpPositive') || 'Hva har bidratt til den gode følelsen?',
      followUpOptions: [
        { id: 'people', label: t('positiveReasonPeople') || 'Gode mennesker rundt meg', value: 'people' },
        { id: 'achievement', label: t('positiveReasonAchievement') || 'Fikk til noe bra', value: 'achievement' },
        { id: 'rest', label: t('positiveReasonRest') || 'Fikk hvilt godt', value: 'rest' },
        { id: 'nature', label: t('positiveReasonNature') || 'Tid i naturen', value: 'nature' },
        { id: 'general', label: t('positiveReasonGeneral') || 'Bare en fin dag', value: 'general' },
      ],
    },
    very_positive: {
      messages: [
        t('moodResponseVeryPositive1') || 'Fantastisk! 🎉 Det er herlig å høre at du har det så bra!',
        t('moodResponseVeryPositive2') || 'Wow! Det lyser av deg! ✨ Slike dager er verdifulle.',
      ],
      followUpQuestion: t('moodFollowUpVeryPositive') || 'Hva gjør denne dagen så spesiell?',
      followUpOptions: [
        { id: 'celebration', label: t('positiveReasonCelebration') || 'Noe å feire', value: 'celebration' },
        { id: 'love', label: t('positiveReasonLove') || 'Kjærlighet og varme', value: 'love' },
        { id: 'success', label: t('positiveReasonSuccess') || 'Oppnådd et mål', value: 'success' },
        { id: 'grateful', label: t('positiveReasonGrateful') || 'Føler meg takknemlig', value: 'grateful' },
        { id: 'life', label: t('positiveReasonLife') || 'Livet er bare bra', value: 'life' },
      ],
    },
  },
  deeperResponses: {
    // Negative reasons
    stress: {
      message: t('deeperStress') || 'Stress kan være så utmattende. 💙 Kroppen og sinnet trenger pauser. Hva tror du ville hjulpet deg mest akkurat nå?',
      options: [
        { id: 'rest', label: t('needRest') || 'Hvile og ro', value: 'rest' },
        { id: 'talk', label: t('needTalk') || 'Noen å snakke med', value: 'talk' },
        { id: 'break', label: t('needBreak') || 'En pause fra det hele', value: 'break' },
        { id: 'unclear', label: t('needUnclear') || 'Vet ikke helt', value: 'unclear' },
      ],
    },
    lonely: {
      message: t('deeperLonely') || 'Ensomhet er en av de tyngste følelsene. 💙 Du fortjener å føle tilhørighet. Er det noen du kunne tatt kontakt med?',
      options: [
        { id: 'yes_someone', label: t('yesSomeone') || 'Ja, kanskje', value: 'yes_someone' },
        { id: 'hard_to', label: t('hardTo') || 'Det er vanskelig', value: 'hard_to' },
        { id: 'no_one', label: t('noOne') || 'Føler jeg ikke har noen', value: 'no_one' },
        { id: 'prefer_alone', label: t('preferAlone') || 'Trenger egentlig alenetid', value: 'prefer_alone' },
      ],
    },
    anxiety: {
      message: t('deeperAnxiety') || 'Angst kan føles overveldende. 💙 Husk at du har kommet gjennom vanskelige ting før. Hva hjelper deg vanligvis når du er engstelig?',
      options: [
        { id: 'breathing', label: t('helpBreathing') || 'Puste dypt', value: 'breathing' },
        { id: 'distraction', label: t('helpDistraction') || 'Avledning', value: 'distraction' },
        { id: 'talking', label: t('helpTalking') || 'Snakke om det', value: 'talking' },
        { id: 'nothing', label: t('helpNothing') || 'Vet ikke hva som hjelper', value: 'nothing' },
      ],
    },
    sad: {
      message: t('deeperSad') || 'Tristhet er tungt å bære. 💙 Det er ok å være lei seg - følelser kommer og går. Vil du gi deg selv lov til å kjenne på det?',
      options: [
        { id: 'yes_feel', label: t('yesFeel') || 'Ja, det hjelper å kjenne på det', value: 'yes_feel' },
        { id: 'want_distraction', label: t('wantDistraction') || 'Vil heller tenke på noe annet', value: 'want_distraction' },
        { id: 'need_comfort', label: t('needComfort') || 'Trenger trøst', value: 'need_comfort' },
      ],
    },
    tired: {
      message: t('deeperTired') || 'Utmattelse påvirker alt - humør, tanker, energi. 💙 Kroppen din forteller deg noe viktig. Får du nok hvile?',
      options: [
        { id: 'no_sleep', label: t('noSleep') || 'Sover for lite', value: 'no_sleep' },
        { id: 'bad_sleep', label: t('badSleep') || 'Sover dårlig', value: 'bad_sleep' },
        { id: 'mental_tired', label: t('mentalTired') || 'Mentalt utslitt', value: 'mental_tired' },
        { id: 'both', label: t('bothTired') || 'Alt på en gang', value: 'both' },
      ],
    },
    // Positive reasons
    people: {
      message: t('deeperPeople') || 'Gode relasjoner er noe av det viktigste vi har! 💛 Hvem har gjort dagen din bedre?',
      options: [
        { id: 'family', label: t('peoplFamily') || 'Familie', value: 'family' },
        { id: 'friends', label: t('peopleFriends') || 'Venner', value: 'friends' },
        { id: 'partner', label: t('peoplePartner') || 'Partner', value: 'partner' },
        { id: 'colleagues', label: t('peopleColleagues') || 'Kolleger', value: 'colleagues' },
      ],
    },
    achievement: {
      message: t('deeperAchievement') || 'Så flott at du fikk til noe! 🎉 Det er viktig å feire fremskrittene sine. Hva mestret du?',
      options: [
        { id: 'work_task', label: t('achieveWork') || 'Noe på jobb/skole', value: 'work_task' },
        { id: 'personal', label: t('achievePersonal') || 'Personlig mål', value: 'personal' },
        { id: 'challenge', label: t('achieveChallenge') || 'Overvant en utfordring', value: 'challenge' },
        { id: 'small_win', label: t('achieveSmall') || 'En liten seier', value: 'small_win' },
      ],
    },
  },
  reflectionMessages: {
    comfort: t('reflectionComfort') || 'Du fortjener omsorg og støtte. 💙 Husk at det å be om hjelp er en styrke, ikke en svakhet.',
    encouragement: t('reflectionEncouragement') || 'Du gjør så godt du kan, og det er nok. 💙 En dag av gangen.',
    gratitude: t('reflectionGratitude') || 'Å legge merke til det gode i livet er en superkraft. 💛 Takk for at du delte det med meg!',
    closing: t('reflectionClosing') || 'Takk for denne samtalen. 💙 Husk at du alltid kan komme tilbake hit for å sjekke inn med deg selv.',
  },
  closingOptions: [
    { id: 'thanks', label: t('closingThanks') || 'Takk, det var godt å prate', value: 'thanks' },
    { id: 'continue', label: t('closingContinue') || 'Vil snakke mer', value: 'continue' },
    { id: 'restart', label: t('closingRestart') || 'Start på nytt', value: 'restart' },
  ],
});

export default function ChatScreen() {
  const { t, i18n } = useTranslation();
  const scrollViewRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState<ConversationStep>('idle');
  const [currentOptions, setCurrentOptions] = useState<ChatOption[]>([]);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Get conversation data for current language
  const conversationData = useMemo(() => {
    return getConversationData(t, i18n.language);
  }, [t, i18n.language]);

  // Reset when language changes
  useEffect(() => {
    setMessages([]);
    setCurrentStep('idle');
    setCurrentOptions([]);
    setSelectedMood(null);
    setMessageCount(0);
  }, [i18n.language]);

  // Auto-scroll
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // Animate options appearing
  useEffect(() => {
    if (currentOptions.length > 0) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [currentOptions]);

  const addBotMessage = (text: string, delay: number = 500) => {
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text,
        isUser: false,
        timestamp: new Date(),
      }]);
    }, delay);
  };

  const addUserMessage = (text: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      text,
      isUser: true,
      timestamp: new Date(),
    }]);
    setMessageCount(prev => prev + 1);
  };

  const startChat = () => {
    setCurrentStep('greeting');
    addBotMessage(conversationData.greeting.message, 300);
    setTimeout(() => {
      setCurrentStep('mood_check');
      setCurrentOptions(conversationData.moodOptions);
    }, 1000);
  };

  const handleMoodSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setSelectedMood(option.mood || 'neutral');
    setCurrentOptions([]);

    const moodData = conversationData.moodResponses[option.mood as keyof typeof conversationData.moodResponses];
    if (moodData) {
      const randomMessage = moodData.messages[Math.floor(Math.random() * moodData.messages.length)];
      addBotMessage(randomMessage, 500);
      
      setTimeout(() => {
        addBotMessage(moodData.followUpQuestion, 1500);
        setCurrentStep('mood_followup');
        setCurrentOptions(moodData.followUpOptions);
      }, 500);
    }
  };

  const handleFollowUpSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    if (option.value === 'not_share' || option.value === 'end') {
      // User doesn't want to share more
      addBotMessage(conversationData.reflectionMessages.comfort, 500);
      setTimeout(() => {
        setCurrentStep('closing');
        setCurrentOptions(conversationData.closingOptions);
      }, 2000);
      return;
    }

    // Check if we have a deeper response for this option
    const deeperData = conversationData.deeperResponses[option.value as keyof typeof conversationData.deeperResponses];
    if (deeperData) {
      addBotMessage(deeperData.message, 500);
      setTimeout(() => {
        setCurrentStep('deeper_question');
        setCurrentOptions(deeperData.options);
      }, 1500);
    } else {
      // Generic supportive response
      const isPositive = selectedMood === 'positive' || selectedMood === 'very_positive';
      const message = isPositive 
        ? conversationData.reflectionMessages.gratitude
        : conversationData.reflectionMessages.encouragement;
      
      addBotMessage(message, 500);
      setTimeout(() => {
        setCurrentStep('closing');
        setCurrentOptions(conversationData.closingOptions);
      }, 2000);
    }
  };

  const handleDeeperSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    // Supportive closing message
    const isPositive = selectedMood === 'positive' || selectedMood === 'very_positive';
    const message = isPositive 
      ? conversationData.reflectionMessages.gratitude
      : conversationData.reflectionMessages.comfort;
    
    addBotMessage(message, 500);
    
    setTimeout(() => {
      addBotMessage(conversationData.reflectionMessages.closing, 2000);
      setCurrentStep('closing');
      setCurrentOptions(conversationData.closingOptions);
    }, 1000);
  };

  const handleClosingSelection = (option: ChatOption) => {
    addUserMessage(option.label);
    setCurrentOptions([]);

    if (option.value === 'continue') {
      // Continue conversation
      addBotMessage(t('chatContinueMessage') || 'Selvfølgelig! Hva vil du snakke om?', 500);
      setTimeout(() => {
        setCurrentStep('mood_check');
        setCurrentOptions(conversationData.moodOptions);
      }, 1000);
    } else if (option.value === 'restart') {
      // Restart
      setMessages([]);
      setCurrentStep('idle');
      setSelectedMood(null);
      setMessageCount(0);
    } else {
      // Thanks - end conversation
      addBotMessage(t('chatGoodbye') || 'Ha det bra! 💙 Kom gjerne tilbake når du trenger en prat.', 500);
      setTimeout(() => {
        setCurrentStep('idle');
      }, 2000);
    }
  };

  const handleOptionPress = (option: ChatOption) => {
    switch (currentStep) {
      case 'mood_check':
        handleMoodSelection(option);
        break;
      case 'mood_followup':
        handleFollowUpSelection(option);
        break;
      case 'deeper_question':
        handleDeeperSelection(option);
        break;
      case 'closing':
        handleClosingSelection(option);
        break;
    }
  };

  const clearChat = () => {
    setMessages([]);
    setCurrentStep('idle');
    setCurrentOptions([]);
    setSelectedMood(null);
    setMessageCount(0);
  };

  const getMoodColor = (mood?: string) => {
    switch (mood) {
      case 'very_negative': return '#E57373';
      case 'negative': return '#FFB74D';
      case 'neutral': return '#90CAF9';
      case 'positive': return '#81C784';
      case 'very_positive': return '#4CAF50';
      default: return colors.primary;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="chatbubbles" size={24} color={colors.primary} />
          <Text style={styles.headerTitle}>{t('reflectionChat') || 'Refleksjon'}</Text>
        </View>
        {messages.length > 0 && (
          <TouchableOpacity onPress={clearChat} style={styles.clearButton}>
            <Ionicons name="refresh" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Chat Area */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Idle State - Start Button */}
        {currentStep === 'idle' && messages.length === 0 && (
          <View style={styles.idleContainer}>
            <View style={styles.welcomeCard}>
              <Ionicons name="heart" size={48} color={colors.primary} style={styles.welcomeIcon} />
              <Text style={styles.welcomeTitle}>{t('chatWelcomeTitle') || 'Hei der! 👋'}</Text>
              <Text style={styles.welcomeText}>
                {t('chatWelcomeText') || 'Dette er et trygt sted for refleksjon og å sjekke inn med deg selv.'}
              </Text>
              <TouchableOpacity style={styles.startButton} onPress={startChat}>
                <Ionicons name="chatbubble-ellipses" size={20} color="#fff" />
                <Text style={styles.startButtonText}>{t('startChat') || 'Start samtale'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Messages */}
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.isUser ? styles.userBubble : styles.botBubble,
            ]}
          >
            <Text style={[
              styles.messageText,
              message.isUser ? styles.userText : styles.botText,
            ]}>
              {message.text}
            </Text>
          </View>
        ))}

        {/* Option Buttons */}
        {currentOptions.length > 0 && (
          <Animated.View style={[styles.optionsContainer, { opacity: fadeAnim }]}>
            {currentOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionButton,
                  option.mood && { borderColor: getMoodColor(option.mood) }
                ]}
                onPress={() => handleOptionPress(option)}
              >
                <Text style={[
                  styles.optionText,
                  option.mood && { color: getMoodColor(option.mood) }
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        )}

        {/* Conversation ended - restart option */}
        {currentStep === 'idle' && messages.length > 0 && currentOptions.length === 0 && (
          <View style={styles.restartContainer}>
            <TouchableOpacity style={styles.restartButton} onPress={startChat}>
              <Ionicons name="refresh" size={18} color={colors.primary} />
              <Text style={styles.restartText}>{t('startNewChat') || 'Start ny samtale'}</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Crisis Modal */}
      <Modal
        visible={showCrisisModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCrisisModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="heart" size={40} color={colors.primary} />
            <Text style={styles.modalTitle}>{t('crisisTitle') || 'Du er ikke alene'}</Text>
            <Text style={styles.modalText}>
              {t('crisisText') || 'Hvis du har det veldig vanskelig, er det hjelp å få.'}
            </Text>
            <TouchableOpacity 
              style={styles.crisisButton}
              onPress={() => Linking.openURL('tel:116123')}
            >
              <Ionicons name="call" size={20} color="#fff" />
              <Text style={styles.crisisButtonText}>{t('callHelpline') || 'Ring Mental Helse: 116 123'}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.closeModalButton}
              onPress={() => setShowCrisisModal(false)}
            >
              <Text style={styles.closeModalText}>{t('close') || 'Lukk'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text,
  },
  clearButton: {
    padding: spacing.sm,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  idleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  welcomeCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    maxWidth: 320,
  },
  welcomeIcon: {
    marginBottom: spacing.md,
  },
  welcomeTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
  },
  startButtonText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: '600',
  },
  messageBubble: {
    maxWidth: '85%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  messageText: {
    fontSize: typography.sizes.md,
    lineHeight: 22,
  },
  userText: {
    color: '#fff',
  },
  botText: {
    color: colors.text,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
    justifyContent: 'center',
  },
  optionButton: {
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 100,
    alignItems: 'center',
  },
  optionText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  restartContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  restartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  restartText: {
    color: colors.primary,
    fontSize: typography.sizes.md,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    maxWidth: 340,
    width: '100%',
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  modalText: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  crisisButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#E53935',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    marginBottom: spacing.md,
  },
  crisisButtonText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: '600',
  },
  closeModalButton: {
    paddingVertical: spacing.sm,
  },
  closeModalText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
  },
});
