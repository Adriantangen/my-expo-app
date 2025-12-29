import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

interface FAQItem {
  titleKey: string;
  answerKey: string;
}

const FAQ_ITEMS: FAQItem[] = [
  { titleKey: 'faqReflectionTitle', answerKey: 'faqReflectionAnswer' },
  { titleKey: 'faqDataTitle', answerKey: 'faqDataAnswer' },
  { titleKey: 'faqAITitle', answerKey: 'faqAIAnswer' },
];

export default function HelpScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setExpandedFAQ(expandedFAQ === index ? null : index);
  };

  const openEmail = () => {
    Linking.openURL('mailto:support@terapidagboken.no?subject=Tilbakemelding');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header with back button */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('help')}</Text>
          <View style={styles.placeholder} />
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <View style={styles.aboutCard}>
            <View style={styles.aboutIcon}>
              <Ionicons name="leaf" size={40} color={colors.accent.primary} />
            </View>
            <Text style={styles.appName}>Terapidagboken</Text>
            <Text style={styles.appVersion}>{t('version')} 1.0.0</Text>
            <Text style={styles.aboutDescription}>
              {t('aboutAppDescription')}
            </Text>
            <View style={styles.madeWithRow}>
              <Text style={styles.madeWith}>{t('madeWith')}</Text>
              <Ionicons name="heart" size={16} color="#E07B67" />
              <Text style={styles.madeWith}>{t('forYourWellbeing')}</Text>
            </View>
          </View>
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('faq')}</Text>
          {FAQ_ITEMS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.faqItem}
              onPress={() => toggleFAQ(index)}
              activeOpacity={0.8}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{t(item.titleKey)}</Text>
                <Ionicons
                  name={expandedFAQ === index ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text.tertiary}
                />
              </View>
              {expandedFAQ === index && (
                <Text style={styles.faqAnswer}>{t(item.answerKey)}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Quick Tips Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('howToUse')}</Text>
          
          <View style={styles.tipCard}>
            <View style={[styles.tipIcon, { backgroundColor: '#E3F0E8' }]}>
              <Ionicons name="journal" size={24} color={colors.accent.primary} />
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>{t('onboardingStep1Title')}</Text>
              <Text style={styles.tipText}>{t('onboardingStep1Text')}</Text>
            </View>
          </View>

          <View style={styles.tipCard}>
            <View style={[styles.tipIcon, { backgroundColor: '#FEF0E6' }]}>
              <Ionicons name="analytics" size={24} color={colors.accent.warm} />
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>{t('onboardingStep2Title')}</Text>
              <Text style={styles.tipText}>{t('onboardingStep2Text')}</Text>
            </View>
          </View>

          <View style={styles.tipCard}>
            <View style={[styles.tipIcon, { backgroundColor: '#E8F4F8' }]}>
              <Ionicons name="sparkles" size={24} color="#5DADE2" />
            </View>
            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>{t('onboardingStep3Title')}</Text>
              <Text style={styles.tipText}>{t('onboardingStep3Text')}</Text>
            </View>
          </View>
        </View>

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('contactUs')}</Text>
          <TouchableOpacity style={styles.contactCard} onPress={openEmail}>
            <View style={styles.contactIcon}>
              <Ionicons name="mail" size={24} color={colors.accent.primary} />
            </View>
            <View style={styles.contactContent}>
              <Text style={styles.contactTitle}>{t('sendFeedback')}</Text>
              <Text style={styles.contactEmail}>support@terapidagboken.no</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        </View>

        {/* Legal Links */}
        <View style={styles.legalSection}>
          <TouchableOpacity
            style={styles.legalLink}
            onPress={() => router.push('/legal/privacy')}
          >
            <Text style={styles.legalLinkText}>{t('privacyPolicy')}</Text>
          </TouchableOpacity>
          <Text style={styles.legalSeparator}>•</Text>
          <TouchableOpacity
            style={styles.legalLink}
            onPress={() => router.push('/legal/terms')}
          >
            <Text style={styles.legalLinkText}>{t('termsOfUse')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
    marginLeft: -spacing.sm,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  placeholder: {
    width: 40,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  aboutCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.md,
  },
  aboutIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  appName: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  appVersion: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.md,
  },
  aboutDescription: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    marginBottom: spacing.md,
  },
  madeWithRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  madeWith: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  faqItem: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    marginRight: spacing.md,
  },
  faqAnswer: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: spacing.md,
    lineHeight: typography.sizes.sm * typography.lineHeights.relaxed,
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  tipIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  tipText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * typography.lineHeights.normal,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    ...shadows.sm,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accent.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  contactContent: {
    flex: 1,
  },
  contactTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  contactEmail: {
    fontSize: typography.sizes.sm,
    color: colors.accent.primary,
  },
  legalSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  legalLink: {
    padding: spacing.xs,
  },
  legalLinkText: {
    fontSize: typography.sizes.sm,
    color: colors.text.accent,
  },
  legalSeparator: {
    color: colors.text.tertiary,
  },
  bottomSpacing: {
    height: spacing['2xl'],
  },
});
