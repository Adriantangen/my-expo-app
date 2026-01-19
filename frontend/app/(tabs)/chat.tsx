import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Linking,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { useLanguage } from '../../src/context/LanguageContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  isCrisisResponse?: boolean;
}

interface ChatSession {
  date: string;
  message_count: number;
  first_message: string | null;
  last_message: string;
}

// Crisis helplines by country/language
const CRISIS_HELPLINES: Record<string, { name: string; phone: string; website?: string; description?: string }[]> = {
  no: [
    { name: 'Mental Helse Hjelpetelefonen', phone: '116 123', website: 'https://mentalhelse.no', description: 'Døgnåpen, gratis' },
    { name: 'Kirkens SOS', phone: '22 40 00 40', website: 'https://kirkens-sos.no', description: 'Døgnåpen samtaletjeneste' },
    { name: 'Røde Kors', phone: '800 33 321', description: 'Gratis samtale' },
    { name: 'Nødtelefon', phone: '113', description: 'Ved akutt fare' },
  ],
  en: [
    { name: 'International Crisis Line', phone: '', website: 'https://www.iasp.info/resources/Crisis_Centres/', description: 'Find your local helpline' },
    { name: 'Crisis Text Line', phone: 'Text HOME to 741741', description: 'Text-based support' },
    { name: 'Samaritans (UK)', phone: '116 123', description: '24/7 free support' },
    { name: 'Emergency Services', phone: '911 / 112', description: 'Immediate danger' },
  ],
  sv: [
    { name: 'Mind Självmordslinjen', phone: '90101', website: 'https://mind.se', description: 'Dygnet runt, gratis' },
    { name: 'Jourhavande medmänniska', phone: '08-702 16 80', description: 'Kvällar och nätter' },
    { name: 'SOS Alarm', phone: '112', description: 'Vid akut fara' },
  ],
  da: [
    { name: 'Livslinien', phone: '70 201 201', website: 'https://livslinien.dk', description: 'Døgnåben' },
    { name: 'Børnetelefonen', phone: '116 111', description: 'For børn og unge' },
    { name: 'Alarmcentralen', phone: '112', description: 'Ved akut fare' },
  ],
  de: [
    { name: 'Telefonseelsorge', phone: '0800 111 0 111', description: 'Kostenlos, 24/7' },
    { name: 'Telefonseelsorge (Alt)', phone: '0800 111 0 222', description: 'Kostenlos, 24/7' },
    { name: 'Notruf', phone: '112', description: 'Bei akuter Gefahr' },
  ],
  fi: [
    { name: 'Mieli Kriisipuhelin', phone: '09 2525 0111', website: 'https://mieli.fi', description: 'Ympäri vuorokauden' },
    { name: 'Hätänumero', phone: '112', description: 'Hätätilanteessa' },
  ],
  es: [
    { name: 'Teléfono de la Esperanza', phone: '717 003 717', description: '24 horas, gratuito' },
    { name: 'Emergencias', phone: '112', description: 'Peligro inmediato' },
  ],
  fr: [
    { name: 'SOS Amitié', phone: '09 72 39 40 50', website: 'https://www.sos-amitie.com', description: '24h/24, gratuit' },
    { name: 'Fil Santé Jeunes', phone: '0 800 235 236', description: 'Pour les jeunes' },
    { name: 'SAMU', phone: '15', description: 'Urgence médicale' },
  ],
  nl: [
    { name: '113 Zelfmoordpreventie', phone: '113', website: 'https://www.113.nl', description: '24/7, gratis' },
    { name: 'Alarmnummer', phone: '112', description: 'Bij direct gevaar' },
  ],
  pl: [
    { name: 'Telefon Zaufania dla Dzieci', phone: '116 111', description: 'Bezpłatny' },
    { name: 'Centrum Wsparcia', phone: '800 70 2222', description: 'Bezpłatnie' },
    { name: 'Pogotowie', phone: '112', description: 'Nagły przypadek' },
  ],
};

// Comprehensive crisis keywords in multiple languages
const CRISIS_KEYWORDS = [
  // Norwegian - expanded
  'selvmord', 'ta livet mitt', 'ta livet av meg', 'vil dø', 'vil ikke leve', 
  'orker ikke mer', 'orker ikke leve', 'orker ikke å leve', 'ingen vits', 
  'avslutte livet', 'ende mitt liv', 'skade meg selv', 'gjøre slutt på alt',
  'kutte meg', 'henge meg', 'hoppe', 'piller', 'overdose', 'gi opp',
  'ikke verdt å leve', 'ferdig med livet', 'vil forsvinne', 'vil bort',
  'ingen grunn til å leve', 'bedre uten meg', 'alle hadde hatt det bedre',
  'vil ikke våkne', 'håper jeg ikke våkner', 'slutte å eksistere',
  'tar livet mitt', 'ender livet', 'livstrøtt', 'lei av livet',
  'ingen ser meg', 'ingen bryr seg', 'helt alene', 'ingen vits å fortsette',
  // English
  'suicide', 'kill myself', 'end my life', 'want to die', 'dont want to live',
  "don't want to live", 'no point in living', 'hopeless', 'end it all', 
  'self harm', 'cut myself', 'hang myself', 'jump off', 'overdose', 
  'take my life', 'better off dead', 'wish i was dead', 'rather be dead',
  'no reason to live', 'cant go on', "can't go on", 'give up',
  // Swedish
  'självmord', 'ta mitt liv', 'vill dö', 'orkar inte mer', 'orkar inte leva',
  'ingen mening', 'avsluta livet', 'skada mig själv',
  // Danish
  'selvmord', 'tage mit liv', 'vil dø', 'orker ikke mere', 'orker ikke leve',
  'ingen mening', 'afslutte livet', 'skade mig selv',
  // German
  'selbstmord', 'suizid', 'mich umbringen', 'sterben wollen', 'nicht mehr leben',
  'keinen sinn', 'mich verletzen', 'aufhören zu leben',
  // Finnish
  'itsemurha', 'haluan kuolla', 'en jaksa enää', 'ei ole mitään järkeä',
  // Spanish
  'suicidio', 'quitarme la vida', 'quiero morir', 'no quiero vivir',
  'sin sentido', 'acabar con todo',
  // French
  'suicide', 'me tuer', 'envie de mourir', 'ne veux plus vivre',
  'plus aucun sens', 'en finir',
  // Dutch
  'zelfmoord', 'mezelf doden', 'wil dood', 'geen zin meer',
  'een einde maken',
  // Polish
  'samobójstwo', 'zabić się', 'chcę umrzeć', 'nie chcę żyć',
  'bez sensu', 'skończyć z tym',
];

export default function ChatScreen() {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const { language } = useLanguage();
  const scrollViewRef = useRef<ScrollView>(null);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  
  // Chat history states
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [sessionMessages, setSessionMessages] = useState<Message[]>([]);
  const [viewingHistory, setViewingHistory] = useState(false);

  // Chat suggestions
  const SUGGESTIONS = [
    t('chatSuggestion1'),
    t('chatSuggestion2'),
    t('chatSuggestion3'),
  ];

  const handleSuggestionPress = (suggestion: string) => {
    setInputText(suggestion);
    setShowSuggestions(false);
  };

  // Fetch chat sessions
  const fetchChatSessions = async () => {
    setLoadingHistory(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/chat/sessions`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setChatSessions(data.sessions || []);
      }
    } catch (error) {
      console.log('Failed to fetch chat sessions:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Fetch messages for a specific session/date
  const fetchSessionMessages = async (date: string) => {
    setLoadingHistory(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/chat/history/${date}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        const formattedMessages = (data.messages || []).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        }));
        setSessionMessages(formattedMessages);
        setSelectedSession(date);
        setViewingHistory(true);
      }
    } catch (error) {
      console.log('Failed to fetch session messages:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Format date for display
  const formatSessionDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return t('today') || 'I dag';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t('yesterday') || 'I går';
    } else {
      return date.toLocaleDateString(language === 'no' ? 'nb-NO' : language, {
        day: 'numeric',
        month: 'short',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  // Open history modal
  const openHistoryModal = () => {
    setShowHistoryModal(true);
    fetchChatSessions();
  };

  // Close history view and return to current chat
  const closeHistoryView = () => {
    setViewingHistory(false);
    setSelectedSession(null);
    setSessionMessages([]);
    setShowHistoryModal(false);
  };

  const clearChat = () => {
    const welcomeMessage: Message = {
      id: '0',
      text: t('chatWelcomeAI'),
      sender: 'ai',
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
    setShowSuggestions(true);
  };

  // Initial welcome message
  useEffect(() => {
    const welcomeMessage: Message = {
      id: '0',
      text: t('chatWelcomeAI'),
      sender: 'ai',
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  }, []);

  const detectCrisis = (text: string): boolean => {
    const lowerText = text.toLowerCase();
    return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
  };

  const getCrisisResponse = (): string => {
    const helplines = CRISIS_HELPLINES[language] || CRISIS_HELPLINES['en'];
    let response = t('crisisResponse') + '\n\n';
    
    helplines.forEach(line => {
      response += `📞 ${line.name}`;
      if (line.phone) response += `: ${line.phone}`;
      response += '\n';
    });
    
    response += '\n' + t('crisisReminder');
    return response;
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageText = inputText.trim();
    setInputText('');
    setIsLoading(true);
    setShowSuggestions(false);

    // Check for crisis keywords
    if (detectCrisis(messageText)) {
      setShowCrisisModal(true);
      const crisisMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: getCrisisResponse(),
        sender: 'ai',
        timestamp: new Date(),
        isCrisisResponse: true,
      };
      setMessages((prev) => [...prev, crisisMessage]);
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: messageText, language: language }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response,
          sender: 'ai',
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);
      }
    } catch (error) {
      console.log('Failed to send message:', error);
      const fallbackMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: t('chatAIFallback'),
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const scrollToBottom = () => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('no-NO', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const callHelpline = (phone: string) => {
    if (phone && !phone.includes('Text')) {
      Linking.openURL(`tel:${phone.replace(/\s/g, '')}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name="sparkles" size={24} color={colors.background.card} />
          </View>
          <View>
            <Text style={styles.headerTitle}>{t('aiChat')}</Text>
            <Text style={styles.headerSubtitle}>{t('guidanceAndReflection')}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.headerButton} onPress={openHistoryModal}>
          <Ionicons name="time-outline" size={24} color={colors.accent.primary} />
        </TouchableOpacity>
      </View>

      {/* Disclaimer Banner */}
      <View style={styles.disclaimerBanner}>
        <Ionicons name="information-circle" size={18} color={colors.accent.warm} />
        <Text style={styles.disclaimerText}>{t('notHealthcare')}</Text>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageRow,
                message.sender === 'user' && styles.messageRowUser,
              ]}
            >
              {message.sender === 'ai' && (
                <View style={[
                  styles.senderBadge,
                  message.isCrisisResponse ? styles.crisisBadge : styles.aiBadge,
                ]}>
                  <Ionicons
                    name={message.isCrisisResponse ? 'heart' : 'sparkles'}
                    size={14}
                    color={colors.background.card}
                  />
                </View>
              )}
              <View style={[
                styles.messageBubble,
                message.sender === 'user' && styles.userBubble,
                message.sender === 'ai' && styles.aiBubble,
                message.isCrisisResponse && styles.crisisBubble,
              ]}>
                {message.sender === 'ai' && (
                  <Text style={[
                    styles.senderName,
                    message.isCrisisResponse && styles.crisisName,
                  ]}>
                    {message.isCrisisResponse ? t('importantInfo') : 'AI Veileder'}
                  </Text>
                )}
                <Text style={[
                  styles.messageText,
                  message.sender === 'user' && styles.userMessageText,
                  message.isCrisisResponse && styles.crisisText,
                ]}>
                  {message.text}
                </Text>
                <Text style={[
                  styles.messageTime,
                  message.sender === 'user' && styles.userMessageTime,
                ]}>
                  {formatTime(message.timestamp)}
                </Text>
              </View>
            </View>
          ))}
          
          {/* Suggestions */}
          {showSuggestions && messages.length === 1 && (
            <View style={styles.suggestionsContainer}>
              <Text style={styles.suggestionsTitle}>{t('chatSuggestions')}</Text>
              <View style={styles.suggestionsRow}>
                {SUGGESTIONS.map((suggestion, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.suggestionChip}
                    onPress={() => handleSuggestionPress(suggestion)}
                  >
                    <Text style={styles.suggestionText}>{suggestion}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
          
          {isLoading && (
            <View style={styles.loadingRow}>
              <View style={styles.aiBadge}>
                <Ionicons name="sparkles" size={14} color={colors.background.card} />
              </View>
              <View style={styles.loadingBubble}>
                <ActivityIndicator size="small" color={colors.accent.primary} />
                <Text style={styles.loadingText}>{t('typing')}</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder={t('typeMessage')}
            placeholderTextColor={colors.text.tertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            onSubmitEditing={() => {
              if (inputText.trim() && !isLoading) {
                sendMessage();
              }
            }}
            returnKeyType="send"
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[
              styles.sendButton, 
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
            onPress={() => {
              if (inputText.trim() && !isLoading) {
                sendMessage();
              }
            }}
            activeOpacity={0.7}
            disabled={!inputText.trim() || isLoading}
          >
            <Ionicons
              name="send"
              size={20}
              color={inputText.trim() && !isLoading ? colors.background.card : colors.text.tertiary}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Crisis Modal */}
      <Modal
        visible={showCrisisModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCrisisModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.crisisModal}>
            <View style={styles.crisisModalHeader}>
              <View style={styles.crisisIconContainer}>
                <Ionicons name="heart" size={36} color="#FFF" />
              </View>
              <Text style={styles.crisisModalTitle}>{t('weCarAboutYou')}</Text>
            </View>
            
            <Text style={styles.crisisModalText}>{t('crisisModalText')}</Text>
            
            <View style={styles.helplineList}>
              {(CRISIS_HELPLINES[language] || CRISIS_HELPLINES['en']).map((line, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.helplineButton}
                  onPress={() => {
                    if (line.phone && !line.phone.includes('Text')) {
                      callHelpline(line.phone);
                    } else if (line.website) {
                      Linking.openURL(line.website);
                    }
                  }}
                >
                  <View style={styles.helplineIconContainer}>
                    <Ionicons 
                      name={line.phone?.includes('112') || line.phone?.includes('113') || line.phone?.includes('911') || line.phone?.includes('15') 
                        ? "warning" 
                        : "call"} 
                      size={22} 
                      color="#FFF" 
                    />
                  </View>
                  <View style={styles.helplineInfo}>
                    <Text style={styles.helplineName}>{line.name}</Text>
                    {line.phone && <Text style={styles.helplinePhone}>{line.phone}</Text>}
                    {line.description && <Text style={styles.helplineDescription}>{line.description}</Text>}
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#999" />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.crisisReminder}>{t('crisisReminder')}</Text>
            
            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setShowCrisisModal(false)}
            >
              <Text style={styles.closeModalText}>{t('iUnderstand')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Chat History Modal */}
      <Modal
        visible={showHistoryModal}
        transparent
        animationType="slide"
        onRequestClose={closeHistoryView}
      >
        <View style={styles.historyModalOverlay}>
          <View style={styles.historyModal}>
            {/* History Header */}
            <View style={styles.historyHeader}>
              {viewingHistory ? (
                <>
                  <TouchableOpacity 
                    style={styles.historyBackButton}
                    onPress={() => {
                      setViewingHistory(false);
                      setSelectedSession(null);
                      setSessionMessages([]);
                    }}
                  >
                    <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
                  </TouchableOpacity>
                  <Text style={styles.historyTitle}>
                    {selectedSession && formatSessionDate(selectedSession)}
                  </Text>
                </>
              ) : (
                <Text style={styles.historyTitle}>{t('chatHistory') || 'Chathistorikk'}</Text>
              )}
              <TouchableOpacity 
                style={styles.historyCloseButton}
                onPress={closeHistoryView}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            {/* History Content */}
            {loadingHistory ? (
              <View style={styles.historyLoading}>
                <ActivityIndicator size="large" color={colors.accent.primary} />
              </View>
            ) : viewingHistory ? (
              /* Session Messages View */
              <ScrollView style={styles.historyMessages}>
                {sessionMessages.map((message) => (
                  <View
                    key={message.id}
                    style={[
                      styles.historyMessageRow,
                      message.sender === 'user' && styles.historyMessageRowUser,
                    ]}
                  >
                    {message.sender === 'ai' && (
                      <View style={styles.historyAiBadge}>
                        <Ionicons name="sparkles" size={12} color={colors.background.card} />
                      </View>
                    )}
                    <View style={[
                      styles.historyMessageBubble,
                      message.sender === 'user' && styles.historyUserBubble,
                    ]}>
                      <Text style={[
                        styles.historyMessageText,
                        message.sender === 'user' && styles.historyUserMessageText,
                      ]}>
                        {message.text}
                      </Text>
                      <Text style={[
                        styles.historyMessageTime,
                        message.sender === 'user' && styles.historyUserMessageTime,
                      ]}>
                        {formatTime(message.timestamp)}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            ) : (
              /* Sessions List View */
              <ScrollView style={styles.sessionsList}>
                {chatSessions.length === 0 ? (
                  <View style={styles.noHistoryContainer}>
                    <Ionicons name="chatbubbles-outline" size={48} color={colors.text.tertiary} />
                    <Text style={styles.noHistoryText}>
                      {t('noChatHistory') || 'Ingen chathistorikk ennå'}
                    </Text>
                    <Text style={styles.noHistorySubtext}>
                      {t('startChattingToSeeHistory') || 'Start en samtale for å se historikken her'}
                    </Text>
                  </View>
                ) : (
                  chatSessions.map((session, index) => (
                    <TouchableOpacity
                      key={session.date}
                      style={[
                        styles.sessionItem,
                        index === 0 && styles.sessionItemFirst,
                      ]}
                      onPress={() => fetchSessionMessages(session.date)}
                    >
                      <View style={styles.sessionIcon}>
                        <Ionicons name="chatbubble-ellipses" size={20} color={colors.accent.primary} />
                      </View>
                      <View style={styles.sessionInfo}>
                        <Text style={styles.sessionDate}>
                          {formatSessionDate(session.date)}
                        </Text>
                        {session.first_message && (
                          <Text style={styles.sessionPreview} numberOfLines={1}>
                            {session.first_message}
                          </Text>
                        )}
                      </View>
                      <View style={styles.sessionMeta}>
                        <View style={styles.sessionBadge}>
                          <Text style={styles.sessionCount}>{session.message_count}</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    backgroundColor: colors.background.card,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: '#5DADE2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  headerButton: {
    padding: spacing.sm,
  },
  newChatButton: {
    padding: spacing.sm,
  },
  disclaimerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.warmLight,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  disclaimerText: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.xs,
    color: colors.text.primary,
    fontWeight: typography.weights.medium,
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.base,
    paddingBottom: spacing.lg,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-end',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  senderBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
  },
  aiBadge: {
    backgroundColor: '#5DADE2',
  },
  crisisBadge: {
    backgroundColor: '#E57373',
  },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  userBubble: {
    backgroundColor: colors.accent.primary,
    borderBottomRightRadius: spacing.xs,
  },
  aiBubble: {
    backgroundColor: colors.background.card,
    borderBottomLeftRadius: spacing.xs,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  crisisBubble: {
    backgroundColor: '#FFF5F5',
    borderColor: '#E57373',
    borderWidth: 1,
  },
  senderName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: '#5DADE2',
    marginBottom: spacing.xs,
  },
  crisisName: {
    color: '#E57373',
  },
  messageText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
  },
  userMessageText: {
    color: colors.text.inverse,
  },
  crisisText: {
    color: colors.text.primary,
  },
  messageTime: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    alignSelf: 'flex-end',
  },
  userMessageTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.md,
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  loadingText: {
    marginLeft: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: spacing.base,
    backgroundColor: colors.background.card,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
  sendButtonDisabled: {
    backgroundColor: colors.background.secondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  crisisModal: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 360,
  },
  crisisModalHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  crisisIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E57373',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  crisisModalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    textAlign: 'center',
  },
  crisisModalText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
  helplineList: {
    marginBottom: spacing.md,
  },
  helplineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  helplineIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helplineInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  helplineName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  helplinePhone: {
    fontSize: typography.sizes.base,
    color: colors.accent.primary,
    fontWeight: typography.weights.bold,
    marginTop: 2,
  },
  helplineDescription: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  crisisReminder: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: spacing.md,
    lineHeight: typography.sizes.sm * 1.5,
  },
  closeModalButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  closeModalText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
  },
  suggestionsContainer: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  suggestionsTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.text.tertiary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  suggestionChip: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  suggestionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
  },
  // Chat History Modal Styles
  historyModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  historyModal: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    maxHeight: '85%',
    minHeight: '60%',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  historyBackButton: {
    padding: spacing.xs,
    marginRight: spacing.sm,
  },
  historyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    flex: 1,
  },
  historyCloseButton: {
    padding: spacing.xs,
  },
  historyLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  sessionsList: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  noHistoryContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    marginTop: spacing.xl,
  },
  noHistoryText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
    marginTop: spacing.base,
  },
  noHistorySubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  sessionItemFirst: {
    borderTopWidth: 0,
  },
  sessionIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accent.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionDate: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  sessionPreview: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  sessionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sessionBadge: {
    backgroundColor: colors.accent.primaryLight,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  sessionCount: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.accent.primary,
  },
  historyMessages: {
    flex: 1,
    padding: spacing.base,
  },
  historyMessageRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-end',
  },
  historyMessageRowUser: {
    justifyContent: 'flex-end',
  },
  historyAiBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#5DADE2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
  },
  historyMessageBubble: {
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    borderBottomLeftRadius: 4,
    padding: spacing.md,
    maxWidth: '80%',
  },
  historyUserBubble: {
    backgroundColor: colors.accent.primary,
    borderBottomLeftRadius: borderRadius.lg,
    borderBottomRightRadius: 4,
  },
  historyMessageText: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: 20,
  },
  historyUserMessageText: {
    color: colors.text.inverse,
  },
  historyMessageTime: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  historyUserMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
});
