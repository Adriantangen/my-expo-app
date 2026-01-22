/**
 * Lokal refleksjonschat
 * En trygg plass å skrive fritt - alle meldinger slettes når du forlater
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  saved?: boolean;
}

interface ResponsePattern {
  keywords: string[];
  responses: string[];
  reflectionQuestions: string[];
}

// KRISE-nøkkelord som trigger hjelpetelefon-popup
const CRISIS_KEYWORDS = [
  'vil ikke leve',
  'vil dø',
  'ta livet mitt',
  'ta mitt eget liv',
  'hater livet',
  'vil ikke være her',
  'vil forsvinne',
  'selvmord',
  'suicid',
  'ende livet',
  'orker ikke mer',
  'ingen vits',
  'gir opp',
  'vil bare sove for alltid',
  'ingen savner meg',
  'bedre uten meg',
  'vil skade meg selv',
  'kutte meg',
  'skade meg',
];

// Nøkkelord og svar-mønstre
const RESPONSE_PATTERNS: ResponsePattern[] = [
  {
    keywords: ['trist', 'lei meg', 'nedfor', 'deprimert', 'ulykkelig', 'gråter', 'gråt', 'sorg', 'miste'],
    responses: [
      'Det høres ut som du har det vanskelig akkurat nå. Det er helt greit å føle seg trist.',
      'Følelser av tristhet er en naturlig del av livet. Du er ikke alene om å føle dette.',
      'Det tar mot å dele at du føler deg nedfor. Jeg er her for å lytte.',
      'Tristhet kan være tungt å bære. Husk at alle følelser er midlertidige.',
    ],
    reflectionQuestions: [
      'Hva tror du utløste denne følelsen?',
      'Har du noen du kan snakke med om dette?',
      'Hva pleier å hjelpe deg når du føler deg slik?',
      'Kan du beskrive hvor i kroppen du kjenner denne følelsen?',
      'Hva ville du sagt til en venn som følte det samme?',
    ],
  },
  {
    keywords: ['stress', 'presset', 'overveldet', 'mye å gjøre', 'sliten', 'utmattet', 'utbrent', 'kaos'],
    responses: [
      'Det høres ut som du har mye på tallerkenen akkurat nå.',
      'Stress kan være veldig overveldende. Det er viktig å ta pauser.',
      'Kroppen din forteller deg kanskje at du trenger å roe ned litt.',
      'Det er forståelig at du føler deg presset. La oss ta det ett steg om gangen.',
    ],
    reflectionQuestions: [
      'Hva er den viktigste tingen du kan gjøre akkurat nå?',
      'Kan noe av det du stresser over vente til i morgen?',
      'Når tok du sist en ordentlig pause?',
      'Hva ville hjulpet deg å føle deg litt lettere akkurat nå?',
      'Er det noe du kan si nei til eller delegere?',
    ],
  },
  {
    keywords: ['redd', 'engstelig', 'nervøs', 'angst', 'bekymret', 'urolig', 'panikk', 'frykt'],
    responses: [
      'Det er helt normalt å føle seg engstelig noen ganger.',
      'Angst kan føles overveldende, men den går alltid over.',
      'Du er modig som deler dette. Frykt er en naturlig følelse.',
      'Kroppen din prøver å beskytte deg, selv om det kan føles ubehagelig.',
    ],
    reflectionQuestions: [
      'Hva er det verste som kan skje, og hvor sannsynlig er det?',
      'Kan du ta tre dype pust akkurat nå?',
      'Hva har hjulpet deg med angst tidligere?',
      'Er det noe konkret du kan gjøre for å føle deg tryggere?',
      'Hva ville du fortalt deg selv om 5 år ser tilbake på dette?',
    ],
  },
  {
    keywords: ['sint', 'irritert', 'frustrert', 'rasende', 'forbannet', 'oppgitt', 'lei'],
    responses: [
      'Sinne er en naturlig følelse. Det er greit å være frustrert.',
      'Det høres ut som noe virkelig har provosert deg.',
      'Å føle seg sint betyr ofte at noe viktig for deg er truet.',
      'Det tar styrke å erkjenne sinne i stedet for å undertrykke det.',
    ],
    reflectionQuestions: [
      'Hva tror du ligger bak dette sinnet?',
      'Hva trenger du akkurat nå for å føle deg bedre?',
      'Er det noe du kan gjøre for å slippe ut litt av frustrasjonen?',
      'Hva ville vært en konstruktiv måte å håndtere dette på?',
      'Når du er roligere, hva tror du du vil tenke om situasjonen?',
    ],
  },
  {
    keywords: ['ensom', 'alene', 'isolert', 'ingen venner', 'utenfor', 'savner'],
    responses: [
      'Ensomhet kan være veldig smertefullt. Du fortjener å føle tilhørighet.',
      'Det er vanligere å føle seg ensom enn mange tror.',
      'Å føle seg alene betyr ikke at du er alene i verden.',
      'Det tar mot å innrømme at man føler seg ensom.',
    ],
    reflectionQuestions: [
      'Er det noen du har lyst til å ta kontakt med?',
      'Hva slags forbindelse savner du mest?',
      'Hva er én liten ting du kan gjøre for å føle mer tilhørighet?',
      'Hvilke aktiviteter gir deg følelse av fellesskap?',
      'Hvordan kan du være en god venn for deg selv akkurat nå?',
    ],
  },
  {
    keywords: ['glad', 'lykkelig', 'fornøyd', 'takknemlig', 'bra', 'fantastisk', 'kjempe', 'super'],
    responses: [
      'Så fint å høre! Det er viktig å feire de gode stundene.',
      'Glede er verdifull. Ta deg tid til å virkelig kjenne på den.',
      'Det varmer å høre at du har det bra!',
      'Fantastisk! Positive følelser fortjener oppmerksomhet.',
    ],
    reflectionQuestions: [
      'Hva er det som gjør deg glad akkurat nå?',
      'Hvordan kan du ta vare på denne følelsen?',
      'Hvem har du lyst til å dele denne gleden med?',
      'Hva kan du gjøre for å ha flere slike øyeblikk?',
      'Hva er du mest takknemlig for i dag?',
    ],
  },
  {
    keywords: ['søvn', 'sover', 'våken', 'insomni', 'trøtt', 'hvile', 'natt'],
    responses: [
      'Søvnproblemer kan påvirke hele livet. Det er viktig å ta det på alvor.',
      'Kroppen trenger hvile for å fungere optimalt.',
      'Mange sliter med søvn. Du er ikke alene om dette.',
      'God søvnhygiene kan gjøre stor forskjell.',
    ],
    reflectionQuestions: [
      'Har du en fast leggetidsrutine?',
      'Hva holder deg våken om natten - tanker eller fysisk uro?',
      'Hvordan er skjermbruken din før sengetid?',
      'Hva hjelper deg vanligvis med å roe ned?',
      'Har du prøvd avslapningsøvelser før du legger deg?',
    ],
  },
  {
    keywords: ['jobb', 'arbeid', 'kollega', 'sjef', 'karriere', 'skole', 'studier', 'eksamen'],
    responses: [
      'Jobb og studier kan være krevende. Det er viktig å finne balanse.',
      'Det er normalt å ha utfordringer på jobb eller skole.',
      'Husk at du er mer enn jobben eller studiene dine.',
      'Alle har perioder med utfordringer i arbeidslivet.',
    ],
    reflectionQuestions: [
      'Hva er den største utfordringen du står overfor?',
      'Hva gir deg energi i arbeidet/studiene dine?',
      'Har du satt grenser mellom jobb/studier og fritid?',
      'Hva ville hjulpet deg å føle mer mestring?',
      'Er det noen du kan snakke med om dette på jobb/skole?',
    ],
  },
  {
    keywords: ['forhold', 'kjæreste', 'partner', 'ektefelle', 'familie', 'foreldre', 'barn', 'venn'],
    responses: [
      'Relasjoner kan være både givende og utfordrende.',
      'Det er normalt å ha oppturer og nedturer i forhold.',
      'Alle relasjoner krever arbeid og kommunikasjon.',
      'Det høres ut som dette er viktig for deg.',
    ],
    reflectionQuestions: [
      'Hva trenger du mest fra denne relasjonen akkurat nå?',
      'Har du fortalt den andre personen hvordan du føler deg?',
      'Hva verdsetter du mest ved denne relasjonen?',
      'Er det noe du ønsker var annerledes?',
      'Hvordan kan du ta vare på deg selv i denne situasjonen?',
    ],
  },
  {
    keywords: ['selvfølelse', 'verdiløs', 'dårlig', 'flink nok', 'mislykket', 'skam', 'flau'],
    responses: [
      'Dine følelser om deg selv er viktige, men de definerer ikke hvem du er.',
      'Alle har perioder med dårlig selvfølelse. Du er ikke alene.',
      'Du fortjener å behandle deg selv med vennlighet.',
      'Det vi forteller oss selv påvirker hvordan vi har det. Hva sier du til deg selv?',
    ],
    reflectionQuestions: [
      'Hva ville du sagt til en venn som følte det samme?',
      'Kan du nevne tre ting du liker ved deg selv?',
      'Hvor kommer disse tankene fra?',
      'Hva har du oppnådd som du er stolt av?',
      'Hvordan kan du være snillere mot deg selv i dag?',
    ],
  },
];

// Standardsvar når ingen nøkkelord matches
const DEFAULT_RESPONSES = [
  'Takk for at du deler. Kan du fortelle meg mer?',
  'Jeg hører deg. Hvordan føler du deg med dette?',
  'Det høres ut som det er mye på hjertet ditt.',
  'Kan du utdype litt mer om hva du tenker på?',
  'Jeg er her for å lytte. Ta den tiden du trenger.',
];

const DEFAULT_QUESTIONS = [
  'Hva er det viktigste for deg akkurat nå?',
  'Hvordan har du det egentlig?',
  'Hva ville hjulpet deg å føle deg bedre?',
  'Er det noe spesielt du vil snakke om?',
  'Hva trenger du mest akkurat nå?',
];

// Velkomstmelding
const WELCOME_MESSAGE: Message = {
  id: 'welcome',
  text: 'Hei! 👋 Jeg er her for å lytte og stille refleksjonsspørsmål. Du kan skrive fritt om det som er på hjertet ditt. Alt du skriver her slettes når du forlater chatten - dette er et trygt rom bare for deg.',
  isUser: false,
  timestamp: new Date(),
};

export default function ChatScreen() {
  const { t } = useTranslation();
  const scrollViewRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);

  // Auto-scroll til bunnen når nye meldinger kommer
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // Sjekk om teksten inneholder krise-nøkkelord
  const checkForCrisis = (text: string): boolean => {
    const lowerText = text.toLowerCase();
    return CRISIS_KEYWORDS.some(keyword => lowerText.includes(keyword));
  };

  const findMatchingPattern = (text: string): ResponsePattern | null => {
    const lowerText = text.toLowerCase();
    
    for (const pattern of RESPONSE_PATTERNS) {
      for (const keyword of pattern.keywords) {
        if (lowerText.includes(keyword)) {
          return pattern;
        }
      }
    }
    return null;
  };

  const getRandomItem = <T,>(array: T[]): T => {
    return array[Math.floor(Math.random() * array.length)];
  };

  const generateResponse = (userText: string): string => {
    const pattern = findMatchingPattern(userText);
    
    if (pattern) {
      const response = getRandomItem(pattern.responses);
      const question = getRandomItem(pattern.reflectionQuestions);
      return `${response}\n\n💭 ${question}`;
    } else {
      const response = getRandomItem(DEFAULT_RESPONSES);
      const question = getRandomItem(DEFAULT_QUESTIONS);
      return `${response}\n\n💭 ${question}`;
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Sjekk for krise-innhold FØR vi tømmer input
    const isCrisis = checkForCrisis(inputText);
    
    setInputText('');
    setIsTyping(true);

    // Vis krise-modal hvis nødvendig
    if (isCrisis) {
      setTimeout(() => {
        setShowCrisisModal(true);
        setIsTyping(false);
        
        // Legg til en støttende melding
        const crisisResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Jeg ser at du har det veldig vanskelig akkurat nå. Det er modige av deg å dele dette. Du fortjener hjelp og støtte. Vennligst snakk med noen som kan hjelpe deg. ❤️',
          isUser: false,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, crisisResponse]);
      }, 500);
    } else {
      // Normal respons
      setTimeout(() => {
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          text: generateResponse(userMessage.text),
          isUser: false,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, botResponse]);
        setIsTyping(false);
      }, 1000 + Math.random() * 1000);
    }
  };

  const handleClearChat = () => {
    Alert.alert(
      'Slett samtale',
      'Er du sikker på at du vil slette hele samtalen?',
      [
        { text: 'Avbryt', style: 'cancel' },
        { 
          text: 'Slett', 
          style: 'destructive',
          onPress: () => setMessages([WELCOME_MESSAGE])
        },
      ]
    );
  };

  const handleSaveMessage = async (message: Message) => {
    try {
      const savedMessage: LocalStorage.SavedChatMessage = {
        id: LocalStorage.generateId(),
        message: message.text,
        savedAt: new Date().toISOString(),
      };
      await LocalStorage.saveChatMessage(savedMessage);
      
      // Oppdater meldingen til å vise at den er lagret
      setMessages(prev => prev.map(m => 
        m.id === message.id ? { ...m, saved: true } : m
      ));
      
      Alert.alert('Lagret!', 'Meldingen er lagret i "Daglige refleksjoner".');
    } catch (error) {
      Alert.alert('Feil', 'Kunne ikke lagre meldingen.');
    }
  };

  const handleCallHelpline = () => {
    Linking.openURL('tel:116123');
  };

  // Krise-modal med hjelpetelefon
  const renderCrisisModal = () => (
    <Modal
      visible={showCrisisModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowCrisisModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.crisisModal}>
          <View style={styles.crisisHeader}>
            <Ionicons name="heart" size={40} color="#E53935" />
            <Text style={styles.crisisTitle}>Du er ikke alene</Text>
          </View>
          
          <Text style={styles.crisisText}>
            Det høres ut som du har det veldig vanskelig akkurat nå. Det finnes mennesker som ønsker å hjelpe deg.
          </Text>
          
          <View style={styles.helplineBox}>
            <Text style={styles.helplineLabel}>Mental Helse Hjelpetelefonen</Text>
            <Text style={styles.helplineNumber}>116 123</Text>
            <Text style={styles.helplineInfo}>Åpent 24 timer, hele året</Text>
          </View>
          
          <TouchableOpacity 
            style={styles.callButton}
            onPress={handleCallHelpline}
          >
            <Ionicons name="call" size={24} color="#FFF" />
            <Text style={styles.callButtonText}>Ring nå</Text>
          </TouchableOpacity>
          
          <Text style={styles.otherResources}>Andre ressurser:</Text>
          <Text style={styles.resourceItem}>• Kirkens SOS: 22 40 00 40</Text>
          <Text style={styles.resourceItem}>• Røde Kors: 800 33 321</Text>
          <Text style={styles.resourceItem}>• Alarmtelefonen for barn: 116 111</Text>
          
          <TouchableOpacity 
            style={styles.closeModalButton}
            onPress={() => setShowCrisisModal(false)}
          >
            <Text style={styles.closeModalText}>Lukk</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Refleksjonschat</Text>
          <Text style={styles.headerSubtitle}>Trygt og privat</Text>
        </View>
        <TouchableOpacity onPress={handleClearChat} style={styles.clearButton}>
          <Ionicons name="trash-outline" size={22} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Privacy notice */}
      <View style={styles.privacyNotice}>
        <Ionicons name="shield-checkmark" size={16} color="#4A7C59" />
        <Text style={styles.privacyText}>Meldingene dine lagres ikke og slettes når du forlater</Text>
      </View>

      {/* Messages */}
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
          {messages.map((message) => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.isUser ? styles.userBubble : styles.botBubble,
              ]}
            >
              {!message.isUser && (
                <View style={styles.botAvatar}>
                  <Ionicons name="leaf" size={20} color="#4A7C59" />
                </View>
              )}
              <View style={styles.messageWrapper}>
                <View style={[
                  styles.messageContent,
                  message.isUser ? styles.userContent : styles.botContent,
                ]}>
                  <Text style={[
                    styles.messageText,
                    message.isUser ? styles.userText : styles.botText,
                  ]}>
                    {message.text}
                  </Text>
                </View>
                {/* Lagre-knapp - vises ikke på velkomstmeldingen */}
                {message.id !== 'welcome' && (
                  <TouchableOpacity 
                    style={[
                      styles.saveButton,
                      message.saved && styles.saveButtonSaved,
                    ]}
                    onPress={() => !message.saved && handleSaveMessage(message)}
                    disabled={message.saved}
                  >
                    <Ionicons 
                      name={message.saved ? "bookmark" : "bookmark-outline"} 
                      size={16} 
                      color={message.saved ? "#4A7C59" : colors.text.tertiary} 
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
          
          {isTyping && (
            <View style={[styles.messageBubble, styles.botBubble]}>
              <View style={styles.botAvatar}>
                <Ionicons name="leaf" size={20} color="#4A7C59" />
              </View>
              <View style={[styles.messageContent, styles.botContent]}>
                <Text style={styles.typingText}>Skriver...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Skriv det som er på hjertet ditt..."
            placeholderTextColor={colors.text.tertiary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity 
            onPress={handleSend}
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            disabled={!inputText.trim()}
          >
            <Ionicons 
              name="send" 
              size={22} 
              color={inputText.trim() ? '#FFF' : colors.text.tertiary} 
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Crisis Modal */}
      {renderCrisisModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  clearButton: {
    padding: spacing.xs,
  },
  privacyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(74, 124, 89, 0.1)',
    gap: spacing.xs,
  },
  privacyText: {
    fontSize: typography.sizes.xs,
    color: '#4A7C59',
  },
  chatContainer: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  messageBubble: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    alignItems: 'flex-end',
  },
  userBubble: {
    justifyContent: 'flex-end',
  },
  botBubble: {
    justifyContent: 'flex-start',
  },
  botAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.xs,
  },
  messageContent: {
    maxWidth: '80%',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
  },
  userContent: {
    backgroundColor: '#4A7C59',
    borderBottomRightRadius: 4,
    marginLeft: 'auto',
  },
  botContent: {
    backgroundColor: colors.background.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  messageText: {
    fontSize: typography.sizes.md,
    lineHeight: 22,
  },
  userText: {
    color: '#FFF',
  },
  botText: {
    color: colors.text.primary,
  },
  typingText: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    backgroundColor: colors.background.primary,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: typography.sizes.md,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4A7C59',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.ui.border,
  },
  // Crisis modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  crisisModal: {
    backgroundColor: '#FFF',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  crisisHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  crisisTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold as any,
    color: colors.text.primary,
    marginTop: spacing.sm,
  },
  crisisText: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.lg,
  },
  helplineBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: '#4A7C59',
  },
  helplineLabel: {
    fontSize: typography.sizes.sm,
    color: '#4A7C59',
    fontWeight: typography.weights.medium as any,
  },
  helplineNumber: {
    fontSize: 36,
    fontWeight: typography.weights.bold as any,
    color: '#2E7D32',
    marginVertical: spacing.xs,
  },
  helplineInfo: {
    fontSize: typography.sizes.sm,
    color: '#4A7C59',
  },
  callButton: {
    flexDirection: 'row',
    backgroundColor: '#4A7C59',
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    width: '100%',
    justifyContent: 'center',
  },
  callButtonText: {
    color: '#FFF',
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
  },
  otherResources: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    fontWeight: typography.weights.semibold as any,
    alignSelf: 'flex-start',
    marginBottom: spacing.xs,
  },
  resourceItem: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  closeModalButton: {
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  closeModalText: {
    fontSize: typography.sizes.md,
    color: colors.text.tertiary,
  },
  messageWrapper: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  saveButton: {
    padding: spacing.xs,
    marginTop: 4,
    opacity: 0.7,
  },
  saveButtonSaved: {
    opacity: 1,
  },
});
