/**
 * AI Chat med Claude Sonnet
 * En empatisk AI-samtalepartner for mental helse og refleksjon
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Keyboard,
  Modal,
  Linking,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import { useTranslation } from 'react-i18next';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Background options - same as other pages
const SEASONAL_BACKGROUNDS: Record<string, string> = {
  summer: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
  spring: 'https://images.unsplash.com/photo-1617836250803-24873f080562?w=800&q=80',
  autumn: 'https://images.pexels.com/photos/34341456/pexels-photo-34341456.jpeg?w=800',
  winter: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
  mountains: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
  forest: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=80',
  ocean: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80',
  sunset: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&q=80',
  night: 'https://images.unsplash.com/photo-1475274047050-1d0c0975c63e?w=800&q=80',
  meadow: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80',
  lake: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=80',
  clouds: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=800&q=80',
};

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

// Crisis keywords detection
// Crisis keywords in multiple languages - including subtle variations
const CRISIS_KEYWORDS = [
  // Norwegian - direct and subtle (inkludert variasjoner)
  'vil dø', 'vil bare dø', 'egentlig dø', 'bare dø', 'ønsker å dø',
  'vil ikke leve', 'ta livet mitt', 'ta mitt liv', 'ta livet av meg',
  'selvmord', 'suicid', 'ende livet', 'forlate livet', 'gi opp livet',
  'ikke orker mer', 'orker ikke mer', 'vil bare forsvinne', 'vil ikke være her',
  'ingen vits å leve', 'bedre uten meg', 'vil skade meg selv', 'kutte meg',
  'ønsker jeg var død', 'skulle ønske jeg var død', 'vil ikke våkne',
  'vil sovne for alltid', 'hater livet mitt', 'ser ingen utvei',
  'ingen grunn til å leve', 'vil forsvinne', 'vil ikke eksistere',
  'ikke verdt å leve', 'vil avslutte alt', 'vil gi opp',
  
  // English - direct and subtle variations
  'want to die', 'wanna die', 'kill myself', 'end my life', 'suicide', 'self harm',
  'take my life', 'dont want to live', "don't want to live", 'better off dead',
  'no reason to live', 'hurt myself', 'cut myself', 'suicidal',
  'wish i was dead', 'wish i were dead', 'wished i was dead',
  'dont want to live anymore', "don't want to live anymore",
  'want to disappear', 'want to end it', 'end it all', 'no point in living',
  'rather be dead', 'better if i was dead', 'better if i were dead',
  'dont want to be here', "don't want to be here", 'cant go on', "can't go on",
  'want to sleep forever', 'never wake up', 'dont want to wake up',
  "don't want to wake up", 'hate my life', 'no way out', 'give up on life',
  'tired of living', 'cant take it anymore', "can't take it anymore",
  'life is not worth', 'not worth living', 'world without me',
  'everyone would be better', 'no one would miss me', 'nobody would care',
  'jump off', 'hang myself', 'overdose', 'slit my wrists', 'pills',
  
  // German - direct and subtle
  'will sterben', 'will nicht mehr leben', 'mich umbringen', 'selbstmord',
  'suizid', 'mein leben beenden', 'nicht mehr leben', 'mich selbst verletzen',
  'mir selbst schaden', 'ritzen', 'aufgeben', 'wünschte ich wäre tot',
  'will einfach verschwinden', 'keinen sinn mehr', 'will nicht aufwachen',
  'hasse mein leben', 'kein ausweg', 'will für immer schlafen',
  
  // French - direct and subtle
  'veux mourir', 'me suicider', 'suicide', 'mettre fin à ma vie', 'en finir',
  'ne veux plus vivre', 'me faire du mal', 'me blesser', 'me tuer',
  'souhaite être mort', 'voudrais être mort', 'disparaître', 'plus envie de vivre',
  'ne veux pas me réveiller', 'déteste ma vie', 'aucune raison de vivre',
  
  // Spanish - direct and subtle
  'quiero morir', 'matarme', 'suicidarme', 'suicidio', 'acabar con mi vida',
  'no quiero vivir', 'hacerme daño', 'cortarme', 'quitarme la vida',
  'desearía estar muerto', 'ojalá estuviera muerto', 'desaparecer',
  'no quiero despertar', 'odio mi vida', 'sin razón para vivir',
  'no aguanto más', 'no puedo más', 'mejor si no existiera',
  
  // Swedish - direct and subtle
  'vill dö', 'ta mitt liv', 'självmord', 'inte vill leva', 'avsluta mitt liv',
  'skada mig själv', 'skära mig', 'inte orkar mer', 'önskar jag var död',
  'vill försvinna', 'vill inte vakna', 'hatar mitt liv', 'ingen mening',
  
  // Danish - direct and subtle
  'vil dø', 'tage mit liv', 'selvmord', 'ikke vil leve', 'ende mit liv',
  'skade mig selv', 'skære mig', 'orker ikke mere', 'ønsker jeg var død',
  'vil forsvinde', 'vil ikke vågne', 'hader mit liv', 'ingen mening',
  
  // Italian - direct and subtle
  'voglio morire', 'uccidermi', 'suicidio', 'togliermi la vita', 'farla finita',
  'non voglio vivere', 'farmi del male', 'tagliarmi', 'vorrei essere morto',
  'sparire', 'non voglio svegliarmi', 'odio la mia vita',
  
  // Dutch - direct and subtle
  'wil dood', 'mezelf doden', 'zelfmoord', 'een eind maken', 'niet meer leven',
  'mezelf pijn doen', 'mezelf snijden', 'wou dat ik dood was',
  'wil verdwijnen', 'wil niet wakker worden', 'haat mijn leven',
  
  // Finnish - direct and subtle
  'haluan kuolla', 'tappaa itseni', 'itsemurha', 'lopettaa elämäni',
  'en halua elää', 'satuttaa itseäni', 'toivoisin olevani kuollut',
  'haluan kadota', 'en halua herätä', 'vihaan elämääni',
  
  // Polish - direct and subtle
  'chcę umrzeć', 'zabić się', 'samobójstwo', 'skończyć z życiem',
  'nie chcę żyć', 'skrzywdzić się', 'żałuję że żyję', 'chcę zniknąć',
  'nie chcę się budzić', 'nienawidzę życia',
  
  // Russian - direct and subtle
  'хочу умереть', 'покончить с собой', 'суицид', 'самоубийство',
  'не хочу жить', 'причинить себе боль', 'хотел бы быть мертвым',
  'хочу исчезнуть', 'не хочу просыпаться', 'ненавижу свою жизнь',
  
  // Arabic - direct and subtle
  'اريد الموت', 'انتحار', 'قتل نفسي', 'انهاء حياتي', 'لا اريد العيش',
  'اتمنى لو كنت ميت', 'اريد الاختفاء', 'اكره حياتي'
];

const containsCrisisKeywords = (text: string): boolean => {
  const lowerText = text.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
};

// Get API URL - check multiple sources
const getApiBaseUrl = () => {
  // Try expo config first
  if (Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL) {
    return Constants.expoConfig.extra.EXPO_PUBLIC_BACKEND_URL;
  }
  // Try process.env
  if (process.env.EXPO_PUBLIC_BACKEND_URL) {
    return process.env.EXPO_PUBLIC_BACKEND_URL;
  }
  // Fallback to preview URL
  return 'https://mindary-quiz-update.preview.emergentagent.com';
};

const API_BASE_URL = getApiBaseUrl();

export default function ChatScreen() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState<string>('summer');
  const scrollViewRef = useRef<ScrollView>(null);

  // Check connection status on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/health`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });
        setIsOnline(response.ok);
      } catch (error) {
        console.log('Connection check failed, trying chat endpoint...');
        // Try the chat endpoint as fallback
        try {
          const response = await fetch(`${API_BASE_URL}/api/chat/anonymous`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: 'ping', language: 'no', conversation_history: [] }),
          });
          setIsOnline(response.ok);
        } catch (e) {
          setIsOnline(false);
        }
      }
    };
    checkConnection();
  }, []);

  // Load background preference when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadBackgroundPreference = async () => {
        try {
          const saved = await AsyncStorage.getItem('backgroundSeason');
          if (saved) {
            setSelectedSeason(saved);
          }
        } catch (error) {
          console.log('Error loading background preference');
        }
      };
      loadBackgroundPreference();
    }, [])
  );

  // Get current background URL
  const currentBackground = SEASONAL_BACKGROUNDS[selectedSeason] || SEASONAL_BACKGROUNDS.summer;

  // Scroll til bunnen ved nye meldinger
  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const trimmedInput = inputText.trim();
    
    // Check for crisis keywords before sending
    if (containsCrisisKeywords(trimmedInput)) {
      setShowCrisisModal(true);
      // Don't return - still allow the message to be sent after user sees modal
    }

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      text: trimmedInput,
      isUser: true,
      timestamp: new Date(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInputText('');
    Keyboard.dismiss();
    setIsLoading(true);

    try {
      // Bygg conversation history for kontekst (siste 20 meldinger for bedre telling)
      const recentHistory = newMessages.slice(-20).map(m => ({
        role: m.isUser ? 'user' : 'assistant',
        content: m.text
      }));

      console.log('Sending chat message to API...');
      console.log('History length:', recentHistory.length);

      const response = await fetch(`${API_BASE_URL}/api/chat/anonymous`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.text,
          language: i18n.language || 'no',
          conversation_history: recentHistory.slice(0, -1), // Ekskluder siste melding
        }),
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API error:', errorData);
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      const aiMessage: Message = {
        id: `ai_${Date.now()}`,
        text: data.response,
        isUser: false,
        timestamp: new Date(),
      };

      const updatedMessages = [...newMessages, aiMessage];
      setMessages(updatedMessages);
      setIsOnline(true);

    } catch (error: any) {
      console.error('Error sending message:', error);
      setIsOnline(false);
      
      // Bestem feilmelding basert på type feil
      let errorMessage = t('chatOfflineMessage') || 'Beklager, jeg kunne ikke koble til akkurat nå. Prøv igjen om litt. 💙';
      
      if (error.message?.includes('Not authenticated') || error.message?.includes('401')) {
        errorMessage = t('chatAuthError') || 'Du må være logget inn for å chatte. 💙';
      }
      
      const fallbackMessage: Message = {
        id: `ai_${Date.now()}`,
        text: errorMessage,
        isUser: false,
        timestamp: new Date(),
      };

      const updatedMessages = [...newMessages, fallbackMessage];
      setMessages(updatedMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(i18n.language || 'no', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderMessage = (message: Message) => (
    <View
      key={message.id}
      style={[
        styles.messageBubble,
        message.isUser ? styles.userMessage : styles.aiMessage,
      ]}
    >
      {!message.isUser && (
        <View style={styles.aiAvatar}>
          <Text style={styles.aiAvatarText}>M</Text>
        </View>
      )}
      <View style={[
        styles.messageContent,
        message.isUser ? styles.userMessageContent : styles.aiMessageContent,
      ]}>
        <Text style={[
          styles.messageText,
          message.isUser ? styles.userMessageText : styles.aiMessageText,
        ]}>
          {message.text}
        </Text>
        <Text style={[
          styles.timestamp,
          message.isUser ? styles.userTimestamp : styles.aiTimestamp,
        ]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateWrapper}>
      <View style={styles.emptyState}>
        <View style={styles.welcomeIcon}>
          <Ionicons name="chatbubbles-outline" size={48} color={colors.accent.primary} />
        </View>
        <Text style={styles.welcomeTitle}>
          {t('chatWelcomeTitle') || 'Hei der! 👋'}
        </Text>
        <Text style={styles.welcomeText}>
          {t('chatWelcomeAI') || 'Jeg er Mindary, din samtalepartner. Del det som er på hjertet ditt - jeg er her for å lytte og støtte deg.'}
        </Text>
        <View style={styles.suggestionContainer}>
          <Text style={styles.suggestionTitle}>
            {t('chatSuggestionTitle') || 'Du kan for eksempel si:'}
          </Text>
          {[
            t('chatSuggestion1') || '"Jeg føler meg stresset i dag"',
            t('chatSuggestion2') || '"Kan vi snakke om noe som plager meg?"',
            t('chatSuggestion3') || '"Jeg trenger noen å snakke med"',
          ].map((suggestion, index) => (
            <TouchableOpacity
              key={index}
              style={styles.suggestionChip}
              onPress={() => setInputText(suggestion.replace(/"/g, ''))}
            >
              <Text style={styles.suggestionChipText}>{suggestion}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <ImageBackground
      source={{ uri: currentBackground }}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <LinearGradient
        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.1)', 'rgba(255,255,255,0.3)']}
        locations={[0, 0.5, 1]}
        style={styles.gradientOverlay}
      >
        <SafeAreaView style={styles.container} edges={['top']}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerAvatar}>
                <Text style={styles.headerAvatarText}>M</Text>
              </View>
              <View>
                <Text style={styles.headerTitle}>Mindary</Text>
                <View style={styles.statusContainer}>
                  <View style={[styles.statusDot, isOnline ? styles.online : styles.offline]} />
                  <Text style={styles.statusText}>
                    {isOnline ? (t('chatOnline') || 'Online') : (t('chatOffline') || 'Frakoblet')}
                  </Text>
                </View>
              </View>
            </View>
            {messages.length > 0 && (
              <TouchableOpacity onPress={clearChat} style={styles.clearButton}>
                <Ionicons name="trash-outline" size={20} color={colors.text.secondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Chat Area */}
          <KeyboardAvoidingView
            style={styles.chatContainer}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
          >
            <ScrollView
              ref={scrollViewRef}
              style={styles.messagesContainer}
              contentContainerStyle={styles.messagesContent}
              showsVerticalScrollIndicator={false}
            >
              {messages.length === 0 ? (
                renderEmptyState()
              ) : (
                messages.map(renderMessage)
              )}
              {isLoading && (
                <View style={styles.loadingContainer}>
                  <View style={styles.aiAvatar}>
                    <Text style={styles.aiAvatarText}>M</Text>
                  </View>
                  <View style={styles.typingIndicator}>
                    <ActivityIndicator size="small" color={colors.accent.primary} />
                    <Text style={styles.typingText}>
                      {t('chatTyping') || 'Skriver...'}
                    </Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Input Area */}
            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.textInput}
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder={t('chatPlaceholder') || 'Skriv en melding...'}
                  placeholderTextColor={colors.text.tertiary}
                  multiline
                  maxLength={1000}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  style={[
                    styles.sendButton,
                    (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
                  ]}
                  onPress={sendMessage}
                  disabled={!inputText.trim() || isLoading}
                >
                  <Ionicons
                    name="send"
                    size={20}
                    color={inputText.trim() && !isLoading ? colors.background.primary : colors.text.tertiary}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.disclaimer}>
                {t('chatDisclaimer') || 'Mindary er en AI-samtalepartner og erstatter ikke profesjonell hjelp.'}
              </Text>
            </View>
          </KeyboardAvoidingView>

          {/* Crisis Support Modal */}
          <Modal
            visible={showCrisisModal}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowCrisisModal(false)}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.crisisModalContent}>
                <View style={styles.crisisModalHeader}>
                  <Ionicons name="heart" size={32} color={colors.status.error} />
                  <Text style={styles.crisisModalTitle}>
                    {t('crisisTitle') || 'Du er ikke alene'}
                  </Text>
                </View>
                
                <Text style={styles.crisisModalText}>
                  {t('crisisMessage') || 'Det høres ut som du har det veldig vanskelig akkurat nå. Det finnes mennesker som ønsker å hjelpe deg.'}
                </Text>
                
                <View style={styles.helplineContainer}>
                  <Text style={styles.helplineTitle}>
                    {t('crisisHelpline') || 'Mental Helse Hjelpetelefonen'}
                  </Text>
                  <TouchableOpacity 
                    style={styles.phoneButton}
                    onPress={() => Linking.openURL('tel:116123')}
                    data-testid="crisis-call-button"
                  >
                    <Ionicons name="call" size={20} color={colors.text.inverse} />
                    <Text style={styles.phoneButtonText}>
                      {t('crisisHelplineNumber') || '116 123'}
                    </Text>
                  </TouchableOpacity>
                  <Text style={styles.helplineHours}>
                    {t('crisisHelplineHours') || 'Åpent 24 timer, hele året'}
                  </Text>
                </View>
                
                <View style={styles.otherResourcesContainer}>
                  <Text style={styles.otherResourcesTitle}>
                    {t('crisisOtherResources') || 'Andre ressurser:'}
                  </Text>
                  <Text style={styles.otherResourceText}>
                    {t('crisisResource1') || t('crisisKirkensSOS') || 'Kirkens SOS: 22 40 00 40'}
                  </Text>
                  <Text style={styles.otherResourceText}>
                    {t('crisisResource2') || t('crisisRodeKors') || 'Røde Kors: 800 33 321'}
                  </Text>
                  <Text style={styles.otherResourceText}>
                    {t('crisisResource3') || t('crisisBarnetelefon') || 'Alarmtelefonen for barn: 116 111'}
                  </Text>
                </View>
                
                <TouchableOpacity 
                  style={styles.closeModalButton}
                  onPress={() => setShowCrisisModal(false)}
                  data-testid="crisis-modal-close"
                >
                  <Text style={styles.closeModalButtonText}>
                    {t('crisisClose') || 'Lukk'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </SafeAreaView>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text.inverse,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.primary,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  online: {
    backgroundColor: colors.status.success,
  },
  offline: {
    backgroundColor: colors.text.tertiary,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  clearButton: {
    padding: spacing.sm,
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.md,
    paddingBottom: spacing.lg,
    flexGrow: 1,
  },
  emptyStateWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xl,
    marginHorizontal: spacing.md,
    marginTop: spacing.xl,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: borderRadius.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  welcomeIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(139, 195, 156, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  welcomeTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.text.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  suggestionContainer: {
    width: '100%',
    alignItems: 'center',
  },
  suggestionTitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.sm,
  },
  suggestionChip: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    marginVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  suggestionChipText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    fontStyle: 'italic',
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    justifyContent: 'flex-end',
  },
  aiMessage: {
    alignSelf: 'flex-start',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  aiAvatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text.inverse,
  },
  messageContent: {
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    maxWidth: '100%',
  },
  userMessageContent: {
    backgroundColor: colors.accent.primary,
    borderBottomRightRadius: 4,
  },
  aiMessageContent: {
    backgroundColor: colors.background.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  messageText: {
    fontSize: typography.sizes.base,
    lineHeight: 22,
  },
  userMessageText: {
    color: colors.text.inverse,
  },
  aiMessageText: {
    color: colors.text.primary,
  },
  timestamp: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.xs,
  },
  userTimestamp: {
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'right',
  },
  aiTimestamp: {
    color: colors.text.tertiary,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    padding: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.ui.border,
    gap: spacing.xs,
  },
  typingText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  inputContainer: {
    padding: spacing.md,
    paddingBottom: Platform.OS === 'ios' ? spacing.md : spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.ui.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  textInput: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    maxHeight: 100,
    paddingVertical: spacing.sm,
    outlineStyle: 'none',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
    marginBottom: spacing.xs,
  },
  sendButtonDisabled: {
    backgroundColor: colors.ui.divider,
    opacity: 0.5,
  },
  disclaimer: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  // Crisis Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  crisisModalContent: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  crisisModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  crisisModalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    color: colors.text.primary,
  },
  crisisModalText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  helplineContainer: {
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  helplineTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  phoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.status.success,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  phoneButtonText: {
    fontSize: typography.sizes.lg,
    fontWeight: '700',
    color: colors.text.inverse,
  },
  helplineHours: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  otherResourcesContainer: {
    marginBottom: spacing.lg,
  },
  otherResourcesTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  otherResourceText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  closeModalButton: {
    backgroundColor: colors.background.card,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  closeModalButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.primary,
  },
});
