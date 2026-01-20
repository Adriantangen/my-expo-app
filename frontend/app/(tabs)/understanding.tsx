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

const TOPICS: Topic[] = [
  { id: 'selfEsteem', key: 'selfEsteem', icon: 'star', color: '#F5B041' },
  { id: 'coping', key: 'coping', icon: 'shield-checkmark', color: '#7B9E87' },
  { id: 'thoughtPatterns', key: 'thoughtPatterns', icon: 'git-branch', color: '#9B7EBD' },
  { id: 'stress', key: 'stress', icon: 'flash', color: '#CD853F' },
  { id: 'mindfulness', key: 'mindfulness', icon: 'leaf', color: '#66BB6A' },
  { id: 'resilience', key: 'resilience', icon: 'fitness', color: '#5DADE2' },
  { id: 'relationships', key: 'healthyRelationships', icon: 'people', color: '#FF8FAB' },
  { id: 'selfCare', key: 'selfCare', icon: 'heart', color: '#E57373' },
  { id: 'gratitude', key: 'gratitudePractice', icon: 'sunny', color: '#FFD54F' },
  { id: 'boundaries', key: 'boundaries', icon: 'hand-left', color: '#4DB6AC' },
];

export default function UnderstandingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

  const getTopicContent = (topicId: string): TopicContent => {
    const content = t(`${topicId}Content`, { returnObjects: true });
    if (typeof content === 'string' || !content) {
      return { title: t(topicId), sections: [{ heading: '', text: '' }] };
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
        <View style={styles.header}>
          <Text style={styles.title}>{t('understanding')}</Text>
          <Text style={styles.subtitle}>{t('learnAboutMentalHealth')}</Text>
        </View>

        <TouchableOpacity 
          style={styles.gamesBanner}
          onPress={() => router.push('/games')}
          activeOpacity={0.8}
        >
          <View style={styles.gamesIcon}>
            <Ionicons name="game-controller" size={24} color="#4A90D9" />
          </View>
          <View style={styles.gamesContent}>
            <Text style={styles.gamesTitle}>{t('learningGames')}</Text>
            <Text style={styles.gamesDescription}>{t('learningGamesDesc')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color={colors.accent.primary} />
        </TouchableOpacity>

        <View style={styles.topicsGrid}>
          {TOPICS.map((topic) => (
            <TouchableOpacity
              key={topic.id}
              style={styles.topicCard}
              onPress={() => setSelectedTopic(topic)}
              activeOpacity={0.8}
            >
              <View style={[styles.topicIcon, { backgroundColor: `${topic.color}20` }]}>
                <Ionicons name={topic.icon as any} size={28} color={topic.color} />
              </View>
              <Text style={styles.topicName}>{t(topic.key)}</Text>
              <View style={styles.readMore}>
                <Text style={[styles.readMoreText, { color: topic.color }]}>{t('readMore')}</Text>
                <Ionicons name="chevron-forward" size={14} color={topic.color} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color={colors.accent.primary} />
          <Text style={styles.infoText}>{t('understandingDisclaimer')}</Text>
        </View>
      </ScrollView>

      {/* Modal with subtle cards */}
      <Modal
        visible={selectedTopic !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedTopic(null)}
      >
        <SafeAreaView style={styles.modalContainer}>
          {selectedTopic && (
            <>
              <View style={styles.modalHeader}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelectedTopic(null)}
                >
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <View style={styles.modalTitleRow}>
                  <View style={[styles.modalTitleIcon, { backgroundColor: `${selectedTopic.color}20` }]}>
                    <Ionicons name={selectedTopic.icon as any} size={20} color={selectedTopic.color} />
                  </View>
                  <Text style={styles.modalTitle}>{getTopicContent(selectedTopic.id).title}</Text>
                </View>
                <View style={{ width: 44 }} />
              </View>

              <ScrollView
                style={styles.modalScroll}
                contentContainerStyle={styles.modalContent}
                showsVerticalScrollIndicator={false}
              >
                {getTopicContent(selectedTopic.id).sections.map((section, index) => (
                  <View key={index} style={styles.sectionCard}>
                    {section.heading && (
                      <Text style={styles.sectionHeading}>{section.heading}</Text>
                    )}
                    <Text style={styles.sectionText}>{section.text}</Text>
                  </View>
                ))}

                <View style={styles.helpReminder}>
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
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    fontFamily: fontFamilies.heading,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
  },
  gamesBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F6FF',
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: '#B3E0FF',
  },
  gamesIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: '#B3E0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  gamesContent: {
    flex: 1,
  },
  gamesTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  gamesDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  topicCard: {
    width: '48%',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.base,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  topicIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  topicName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMoreText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginTop: spacing.md,
  },
  infoText: {
    flex: 1,
    marginLeft: spacing.sm,
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  // Modal Styles - Subtle cards
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalTitleIcon: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    padding: spacing.md,
    paddingBottom: spacing['3xl'],
  },
  // Subtle section cards
  sectionCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  sectionHeading: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  sectionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * 1.65,
  },
  helpReminder: {
    backgroundColor: '#FFF8F8',
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: '#F0E0E0',
  },
  helpReminderText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * 1.5,
  },
});
