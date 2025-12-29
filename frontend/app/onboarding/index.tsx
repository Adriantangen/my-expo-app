import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, typography, spacing, borderRadius } from '../../src/theme';

const { width } = Dimensions.get('window');

interface OnboardingStep {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  bgColor: string;
  titleKey: string;
  textKey: string;
}

const STEPS: OnboardingStep[] = [
  {
    icon: 'journal',
    iconColor: colors.accent.primary,
    bgColor: '#E3F0E8',
    titleKey: 'onboardingStep1Title',
    textKey: 'onboardingStep1Text',
  },
  {
    icon: 'analytics',
    iconColor: colors.accent.warm,
    bgColor: '#FEF0E6',
    titleKey: 'onboardingStep2Title',
    textKey: 'onboardingStep2Text',
  },
  {
    icon: 'sparkles',
    iconColor: '#5DADE2',
    bgColor: '#E8F4F8',
    titleKey: 'onboardingStep3Title',
    textKey: 'onboardingStep3Text',
  },
];

export default function OnboardingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  const completeOnboarding = async () => {
    await AsyncStorage.setItem('onboarding_completed', 'true');
    router.replace('/');
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const step = STEPS[currentStep];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={styles.skipText}>{t('skipOnboarding')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Welcome Title */}
        {currentStep === 0 && (
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>{t('welcomeTitle')}</Text>
            <Text style={styles.welcomeSubtitle}>{t('welcomeSubtitle')}</Text>
          </View>
        )}

        {/* Step Icon */}
        <View style={[styles.iconContainer, { backgroundColor: step.bgColor }]}>
          <Ionicons name={step.icon} size={80} color={step.iconColor} />
        </View>

        {/* Step Content */}
        <View style={styles.textContent}>
          <Text style={styles.stepTitle}>{t(step.titleKey)}</Text>
          <Text style={styles.stepText}>{t(step.textKey)}</Text>
        </View>

        {/* Progress Dots */}
        <View style={styles.dotsContainer}>
          {STEPS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentStep && styles.activeDot,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Bottom Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>
            {currentStep === STEPS.length - 1 ? t('getStarted') : t('next')}
          </Text>
          <Ionicons name="arrow-forward" size={20} color={colors.text.inverse} />
        </TouchableOpacity>
      </View>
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
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  skipButton: {
    padding: spacing.sm,
  },
  skipText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  welcomeSection: {
    marginBottom: spacing['2xl'],
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: typography.sizes['3xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  welcomeSubtitle: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  iconContainer: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  textContent: {
    alignItems: 'center',
    marginBottom: spacing['2xl'],
  },
  stepTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  stepText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
    paddingHorizontal: spacing.lg,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.ui.border,
  },
  activeDot: {
    backgroundColor: colors.accent.primary,
    width: 24,
  },
  footer: {
    padding: spacing.xl,
    paddingBottom: spacing['2xl'],
  },
  nextButton: {
    backgroundColor: colors.accent.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.base,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  nextButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
});
