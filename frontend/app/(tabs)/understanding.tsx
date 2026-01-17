import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';

interface Topic {
  id: string;
  key: string;
  icon: string;
  color: string;
}

interface TopicContent {
  title: string;
  sections: {
    heading: string;
    text: string;
  }[];
}

// Topic definitions (visual only - content comes from translations)
const TOPICS: Topic[] = [
  { id: 'selfEsteem', key: 'selfEsteem', icon: 'star', color: '#F5B041' },
  { id: 'coping', key: 'coping', icon: 'shield-checkmark', color: '#7B9E87' },
  { id: 'thoughtPatterns', key: 'thoughtPatterns', icon: 'git-branch', color: '#9B7EBD' },
  { id: 'stress', key: 'stress', icon: 'flash', color: '#CD853F' },
  { id: 'anxiety', key: 'anxiety', icon: 'pulse', color: '#C97B84' },
  { id: 'depression', key: 'depression', icon: 'rainy', color: '#6B8E9F' },
];

export default function UnderstandingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  // Get topic content from translations
  const getTopicContent = (topicId: string): TopicContent => {
    const content = t(`${topicId}Content`, { returnObjects: true });
    
    // Fallback if translation not found
    if (typeof content === 'string' || !content) {
      return {
        title: t(topicId),
        sections: [{ heading: '', text: '' }]
      };
    }
    
    return content as TopicContent;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Compact Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('understanding')}</Text>
        </View>

        {/* Games Banner - More compact */}
        <TouchableOpacity 
          style={styles.gamesBanner}
          onPress={() => router.push('/games')}
          activeOpacity={0.8}
        >
          <Text style={styles.gamesEmoji}>🎮</Text>
          <View style={styles.gamesContent}>
            <Text style={styles.gamesTitle}>{t('learningGames')}</Text>
            <Text style={styles.gamesDescription}>{t('learningGamesDesc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.accent.primary} />
        </TouchableOpacity>

        {/* Section Title */}
        <Text style={styles.sectionTitle}>📚 Temaer</Text>

        {/* Topics List - Clean vertical list */}
        <View style={styles.topicsList}>
          {TOPICS.map((topic, index) => (
            <TouchableOpacity
              key={topic.id}
              style={[
                styles.topicRow,
                index === TOPICS.length - 1 && styles.topicRowLast
              ]}
              onPress={() => setSelectedTopic(topic)}
              activeOpacity={0.7}
            >
              <View style={[styles.topicIcon, { backgroundColor: `${topic.color}15` }]}>
                <Ionicons name={topic.icon as any} size={22} color={topic.color} />
              </View>
              <Text style={styles.topicName}>{t(topic.key)}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Info Box - More subtle */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={16} color={colors.text.tertiary} />
          <Text style={styles.infoText}>{t('understandingDisclaimer')}</Text>
        </View>
      </ScrollView>

      {/* Topic Detail Modal */}
      <Modal
        visible={selectedTopic !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedTopic(null)}
      >
        <SafeAreaView style={styles.modalContainer}>
          {selectedTopic && (
            <>
              {/* Modal Header - Cleaner */}
              <View style={styles.modalHeader}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelectedTopic(null)}
                >
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <View style={styles.modalHeaderContent}>
                  <View style={[styles.modalIcon, { backgroundColor: `${selectedTopic.color}15` }]}>
                    <Ionicons name={selectedTopic.icon as any} size={20} color={selectedTopic.color} />
                  </View>
                  <Text style={styles.modalTitle}>{getTopicContent(selectedTopic.id).title}</Text>
                </View>
                <View style={{ width: 44 }} />
              </View>

              {/* Modal Content */}
              <ScrollView
                style={styles.modalScroll}
                contentContainerStyle={styles.modalContent}
                showsVerticalScrollIndicator={false}
              >
                {getTopicContent(selectedTopic.id).sections.map((section, index) => (
                  <View key={index} style={styles.section}>
                    {section.heading && (
                      <Text style={styles.sectionHeading}>{section.heading}</Text>
                    )}
                    <Text style={styles.sectionText}>{section.text}</Text>
                  </View>
                ))}

                {/* Seek Help Reminder */}
                <View style={styles.helpReminder}>
                  <Ionicons name="heart" size={18} color="#E57373" />
                  <Text style={styles.helpReminderText}>{t('seekHelpIfNeeded')}</Text>
                </View>
              </ScrollView>
            </>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  header: {
    marginBottom: spacing.base,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    color: colors.text.primary,
  },
  gamesBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  gamesEmoji: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  gamesContent: {
    flex: 1,
  },
  gamesTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  gamesDescription: {
    fontSize: typography.sizes.xs,
    color: colors.text.secondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  topicsList: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.sm,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  topicRowLast: {
    borderBottomWidth: 0,
  },
  topicIcon: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  topicName: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  infoText: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    lineHeight: typography.sizes.xs * 1.5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeading: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  sectionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * 1.6,
  },
  helpReminder: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  helpReminderText: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: typography.sizes.sm * 1.5,
  },
});
