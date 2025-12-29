import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface Plan {
  id: string;
  name: string;
  price_nok: number;
  interval: string;
  description: string;
  savings?: string;
}

export default function SubscriptionScreen() {
  const router = useRouter();
  const { token, user } = useAuth();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>('yearly');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<any>(null);

  useEffect(() => {
    fetchPlans();
    fetchSubscriptionStatus();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/subscription/plans`);
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans);
      }
    } catch (e) {
      console.log('Failed to fetch plans:', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptionStatus = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/subscription/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setSubscriptionStatus(data);
      }
    } catch (e) {
      console.log('Failed to fetch subscription status:', e);
    }
  };

  const handleSubscribe = async () => {
    setProcessing(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/subscription/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan_type: selectedPlan }),
      });

      if (response.ok) {
        const data = await response.json();
        // Navigate to payment screen with client secret
        router.push({
          pathname: '/subscription/payment',
          params: {
            clientSecret: data.client_secret,
            subscriptionId: data.subscription_id,
            planType: data.plan_type,
            amountNok: data.amount_nok,
          },
        });
      } else {
        const error = await response.json();
        Alert.alert('Feil', error.detail || 'Kunne ikke opprette abonnement');
      }
    } catch (e) {
      Alert.alert('Feil', 'Noe gikk galt. Prøv igjen.');
    } finally {
      setProcessing(false);
    }
  };

  const handleCancelSubscription = async () => {
    Alert.alert(
      'Avslutt abonnement',
      'Er du sikker på at du vil avslutte abonnementet? Du vil beholde tilgang til slutten av perioden.',
      [
        { text: 'Avbryt', style: 'cancel' },
        {
          text: 'Avslutt',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${BACKEND_URL}/api/subscription/cancel`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
              });
              if (response.ok) {
                Alert.alert('Suksess', 'Abonnementet vil avsluttes ved slutten av perioden.');
                fetchSubscriptionStatus();
              }
            } catch (e) {
              Alert.alert('Feil', 'Kunne ikke avslutte abonnement');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
        </View>
      </SafeAreaView>
    );
  }

  // If user already has subscription
  if (subscriptionStatus?.has_subscription) {
    const expiresAt = subscriptionStatus.expires_at 
      ? new Date(subscriptionStatus.expires_at).toLocaleDateString('no-NO', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : null;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Ditt abonnement</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.activeSubscriptionCard}>
            <View style={styles.activeHeader}>
              <Ionicons name="checkmark-circle" size={48} color={colors.accent.primary} />
              <Text style={styles.activeTitle}>Aktivt abonnement</Text>
            </View>
            <Text style={styles.activePlan}>
              {subscriptionStatus.plan === 'yearly' ? 'Årlig' : 'Månedlig'} abonnement
            </Text>
            {expiresAt && (
              <Text style={styles.expiresText}>Fornyes: {expiresAt}</Text>
            )}
          </View>

          <View style={styles.benefitsCard}>
            <Text style={styles.benefitsTitle}>Dine fordeler</Text>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark" size={20} color={colors.accent.primary} />
              <Text style={styles.benefitText}>Ubegrenset tilgang til alle funksjoner</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark" size={20} color={colors.accent.primary} />
              <Text style={styles.benefitText}>AI-veileder uten begrensninger</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark" size={20} color={colors.accent.primary} />
              <Text style={styles.benefitText}>Lagring av alle refleksjoner</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark" size={20} color={colors.accent.primary} />
              <Text style={styles.benefitText}>Prioritert support</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancelSubscription}
          >
            <Text style={styles.cancelButtonText}>Avslutt abonnement</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Velg abonnement</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Free trial banner */}
        <View style={styles.trialBanner}>
          <Ionicons name="gift" size={24} color={colors.accent.warm} />
          <Text style={styles.trialText}>Start med 7 dagers gratis prøveperiode!</Text>
        </View>

        {/* Plan cards */}
        {plans.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={[
              styles.planCard,
              selectedPlan === plan.id && styles.planCardSelected,
            ]}
            onPress={() => setSelectedPlan(plan.id)}
          >
            {plan.savings && (
              <View style={styles.savingsBadge}>
                <Text style={styles.savingsText}>{plan.savings}</Text>
              </View>
            )}
            <View style={styles.planHeader}>
              <View style={[
                styles.radioButton,
                selectedPlan === plan.id && styles.radioButtonSelected,
              ]}>
                {selectedPlan === plan.id && (
                  <View style={styles.radioButtonInner} />
                )}
              </View>
              <View style={styles.planInfo}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planDescription}>{plan.description}</Text>
              </View>
            </View>
            <View style={styles.planPricing}>
              <Text style={styles.planPrice}>{plan.price_nok} kr</Text>
              <Text style={styles.planInterval}>/{plan.interval}</Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Benefits */}
        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>Hva du får</Text>
          <View style={styles.benefitItem}>
            <Ionicons name="journal" size={20} color={colors.accent.primary} />
            <Text style={styles.benefitText}>Veiledet refleksjon hver dag</Text>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="chatbubbles" size={20} color={colors.accent.primary} />
            <Text style={styles.benefitText}>Ubegrenset AI-veileder</Text>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="flag" size={20} color={colors.accent.primary} />
            <Text style={styles.benefitText}>Personlige mål og sporing</Text>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="lock-closed" size={20} color={colors.accent.primary} />
            <Text style={styles.benefitText}>Sikker og privat lagring</Text>
          </View>
          <View style={styles.benefitItem}>
            <Ionicons name="book" size={20} color={colors.accent.primary} />
            <Text style={styles.benefitText}>Læringsressurser om mental helse</Text>
          </View>
        </View>

        {/* Subscribe button */}
        <TouchableOpacity
          style={[styles.subscribeButton, processing && styles.buttonDisabled]}
          onPress={handleSubscribe}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.subscribeButtonText}>
                Start gratis prøveperiode
              </Text>
              <Text style={styles.subscribeSubtext}>
                Deretter {selectedPlan === 'yearly' ? '499 kr/år' : '79 kr/mnd'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Du kan avbryte når som helst. Ingen binding.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  backButton: {
    padding: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  trialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent.warmLight,
    padding: spacing.base,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  trialText: {
    flex: 1,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.accent.warm,
  },
  planCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 2,
    borderColor: colors.ui.border,
    ...shadows.sm,
  },
  planCardSelected: {
    borderColor: colors.accent.primary,
    backgroundColor: colors.accent.tertiary,
  },
  savingsBadge: {
    position: 'absolute',
    top: -10,
    right: spacing.base,
    backgroundColor: colors.accent.warm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  savingsText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.ui.border,
    marginRight: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: colors.accent.primary,
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.accent.primary,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  planDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  planPricing: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planPrice: {
    fontSize: typography.sizes['2xl'],
    fontWeight: typography.weights.bold,
    color: colors.accent.primary,
  },
  planInterval: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  benefitsCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  benefitsTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  benefitText: {
    fontSize: typography.sizes.base,
    color: colors.text.secondary,
    flex: 1,
  },
  subscribeButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
    ...shadows.md,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  subscribeButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  subscribeSubtext: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    opacity: 0.8,
    marginTop: spacing.xs,
  },
  disclaimer: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginBottom: spacing['3xl'],
  },
  activeSubscriptionCard: {
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  activeHeader: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  activeTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.accent.primary,
    marginTop: spacing.md,
  },
  activePlan: {
    fontSize: typography.sizes.lg,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  expiresText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  cancelButton: {
    padding: spacing.base,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  cancelButtonText: {
    fontSize: typography.sizes.base,
    color: colors.status.error,
    fontWeight: typography.weights.medium,
  },
});
