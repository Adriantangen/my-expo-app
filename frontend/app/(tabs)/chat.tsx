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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai' | 'therapist';
  timestamp: Date;
  senderName?: string;
}

export default function ChatScreen() {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const scrollViewRef = useRef<ScrollView>(null);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [therapistOnline, setTherapistOnline] = useState(false);

  // Initial welcome message
  useEffect(() => {
    const welcomeMessage: Message = {
      id: '0',
      text: t('chatWelcome'),
      sender: 'ai',
      timestamp: new Date(),
      senderName: 'AI Assistent',
    };
    setMessages([welcomeMessage]);
    checkTherapistStatus();
  }, []);

  const checkTherapistStatus = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/chat/therapist-status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setTherapistOnline(data.online);
      }
    } catch (error) {
      console.log('Failed to check therapist status');
    }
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
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: inputText.trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response,
          sender: data.from_therapist ? 'therapist' : 'ai',
          timestamp: new Date(),
          senderName: data.from_therapist ? data.therapist_name : 'AI Assistent',
        };
        setMessages((prev) => [...prev, aiMessage]);
      }
    } catch (error) {
      console.log('Failed to send message:', error);
      // Show AI fallback response
      const fallbackMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: t('chatAIFallback'),
        sender: 'ai',
        timestamp: new Date(),
        senderName: 'AI Assistent',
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Ionicons name="chatbubbles" size={24} color={colors.background.card} />
          </View>
          <View>
            <Text style={styles.headerTitle}>{t('supportChat')}</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, therapistOnline ? styles.statusOnline : styles.statusOffline]} />
              <Text style={styles.statusText}>
                {therapistOnline ? t('therapistOnline') : t('aiAssistantActive')}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Info Banner */}
      <View style={styles.infoBanner}>
        <Ionicons name="information-circle" size={18} color={colors.accent.primary} />
        <Text style={styles.infoBannerText}>{t('chatDisclaimer')}</Text>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.chatContainer}
        keyboardVerticalOffset={100}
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
              {message.sender !== 'user' && (
                <View style={[
                  styles.senderBadge,
                  message.sender === 'therapist' ? styles.therapistBadge : styles.aiBadge,
                ]}>
                  <Ionicons
                    name={message.sender === 'therapist' ? 'person' : 'sparkles'}
                    size={14}
                    color={colors.background.card}
                  />
                </View>
              )}
              <View style={[
                styles.messageBubble,
                message.sender === 'user' && styles.userBubble,
                message.sender === 'therapist' && styles.therapistBubble,
                message.sender === 'ai' && styles.aiBubble,
              ]}>
                {message.sender !== 'user' && (
                  <Text style={[
                    styles.senderName,
                    message.sender === 'therapist' && styles.therapistName,
                  ]}>
                    {message.senderName}
                  </Text>
                )}
                <Text style={[
                  styles.messageText,
                  message.sender === 'user' && styles.userMessageText,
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
          />
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <Ionicons
              name="send"
              size={20}
              color={inputText.trim() ? colors.background.card : colors.text.tertiary}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: '#8BA8B9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusOnline: {
    backgroundColor: '#7B9E87',
  },
  statusOffline: {
    backgroundColor: colors.text.tertiary,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.tertiary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  infoBannerText: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    lineHeight: typography.sizes.xs * typography.lineHeights.relaxed,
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
    backgroundColor: '#8BA8B9',
  },
  therapistBadge: {
    backgroundColor: '#7B9E87',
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
  therapistBubble: {
    backgroundColor: '#E8F0EB',
    borderBottomLeftRadius: spacing.xs,
    borderWidth: 1,
    borderColor: '#7B9E87',
  },
  senderName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: '#8BA8B9',
    marginBottom: spacing.xs,
  },
  therapistName: {
    color: '#5D7A67',
  },
  messageText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: typography.sizes.base * typography.lineHeights.normal,
  },
  userMessageText: {
    color: colors.text.inverse,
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
});
