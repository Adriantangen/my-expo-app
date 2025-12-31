import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface PromoCode {
  code: string;
  description: string;
  type: string;
  duration_days: number | null;
  max_uses: number | null;
  current_uses: number;
  is_active: boolean;
  created_at: string;
  expires_at: string | null;
}

export default function AdminPromoCodesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { token } = useAuth();
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  
  // Form state
  const [newCode, setNewCode] = useState('');
  const [description, setDescription] = useState('');
  const [codeType, setCodeType] = useState<'free_period' | 'lifetime_free'>('free_period');
  const [durationDays, setDurationDays] = useState('30');
  const [maxUses, setMaxUses] = useState('');

  useEffect(() => {
    loadPromoCodes();
  }, []);

  const loadPromoCodes = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/promo-codes`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setPromoCodes(data);
      } else if (response.status === 403) {
        Alert.alert('Feil', 'Du har ikke admin-tilgang');
        router.back();
      }
    } catch (e) {
      console.log('Failed to load promo codes:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePromoCode = async () => {
    if (!newCode.trim() || !description.trim()) {
      Alert.alert('Feil', 'Vennligst fyll ut alle felt');
      return;
    }

    setCreating(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/promo-codes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: newCode.trim().toUpperCase(),
          description: description.trim(),
          type: codeType,
          duration_days: codeType === 'free_period' ? parseInt(durationDays) || 30 : null,
          max_uses: maxUses ? parseInt(maxUses) : null,
        }),
      });

      if (response.ok) {
        Alert.alert('Suksess', 'Promokoden er opprettet');
        setShowCreateModal(false);
        resetForm();
        loadPromoCodes();
      } else {
        const data = await response.json();
        Alert.alert('Feil', data.detail || 'Kunne ikke opprette promokode');
      }
    } catch (e) {
      Alert.alert('Feil', 'Noe gikk galt');
    } finally {
      setCreating(false);
    }
  };

  const togglePromoCodeStatus = async (code: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/admin/promo-codes/${code}?is_active=${!currentStatus}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.ok) {
        loadPromoCodes();
      }
    } catch (e) {
      console.log('Failed to toggle promo code:', e);
    }
  };

  const deletePromoCode = async (code: string) => {
    Alert.alert(
      'Slett promokode',
      `Er du sikker på at du vil slette "${code}"?`,
      [
        { text: 'Avbryt', style: 'cancel' },
        {
          text: 'Slett',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${BACKEND_URL}/api/admin/promo-codes/${code}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
              });
              if (response.ok) {
                loadPromoCodes();
              }
            } catch (e) {
              console.log('Failed to delete promo code:', e);
            }
          },
        },
      ]
    );
  };

  const resetForm = () => {
    setNewCode('');
    setDescription('');
    setCodeType('free_period');
    setDurationDays('30');
    setMaxUses('');
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Ingen utløp';
    const date = new Date(dateStr);
    return date.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short', year: 'numeric' });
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('managePromoCodes')}</Text>
        <TouchableOpacity onPress={() => setShowCreateModal(true)} style={styles.addButton}>
          <Ionicons name="add" size={24} color={colors.text.inverse} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {promoCodes.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="pricetag-outline" size={48} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>Ingen promokoder ennå</Text>
            <TouchableOpacity
              style={styles.createFirstButton}
              onPress={() => setShowCreateModal(true)}
            >
              <Text style={styles.createFirstButtonText}>Opprett din første</Text>
            </TouchableOpacity>
          </View>
        ) : (
          promoCodes.map((promo) => (
            <View key={promo.code} style={styles.promoCard}>
              <View style={styles.promoHeader}>
                <Text style={styles.promoCode}>{promo.code}</Text>
                <Switch
                  value={promo.is_active}
                  onValueChange={() => togglePromoCodeStatus(promo.code, promo.is_active)}
                  trackColor={{ false: colors.ui.border, true: colors.accent.primary }}
                  thumbColor={colors.background.card}
                />
              </View>
              <Text style={styles.promoDescription}>{promo.description}</Text>
              <View style={styles.promoDetails}>
                <View style={styles.promoDetail}>
                  <Ionicons name="pricetag" size={16} color={colors.text.tertiary} />
                  <Text style={styles.promoDetailText}>
                    {promo.type === 'lifetime_free' ? 'Livstidsgratis' : `${promo.duration_days} dager`}
                  </Text>
                </View>
                <View style={styles.promoDetail}>
                  <Ionicons name="people" size={16} color={colors.text.tertiary} />
                  <Text style={styles.promoDetailText}>
                    {promo.current_uses}/{promo.max_uses || '∞'} brukt
                  </Text>
                </View>
                <View style={styles.promoDetail}>
                  <Ionicons name="calendar" size={16} color={colors.text.tertiary} />
                  <Text style={styles.promoDetailText}>
                    {formatDate(promo.expires_at)}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deletePromoCode(promo.code)}
              >
                <Ionicons name="trash-outline" size={18} color={colors.accent.error} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Create Modal */}
      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('createPromoCode')}</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.formScroll}>
              <Text style={styles.inputLabel}>Kode</Text>
              <TextInput
                style={styles.input}
                value={newCode}
                onChangeText={setNewCode}
                placeholder="F.eks. VELKOMST2025"
                placeholderTextColor={colors.text.tertiary}
                autoCapitalize="characters"
              />

              <Text style={styles.inputLabel}>Beskrivelse</Text>
              <TextInput
                style={styles.input}
                value={description}
                onChangeText={setDescription}
                placeholder="F.eks. Velkomstkampanje januar"
                placeholderTextColor={colors.text.tertiary}
              />

              <Text style={styles.inputLabel}>Type</Text>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[styles.typeOption, codeType === 'free_period' && styles.typeOptionSelected]}
                  onPress={() => setCodeType('free_period')}
                >
                  <Ionicons name="time" size={20} color={codeType === 'free_period' ? colors.accent.primary : colors.text.secondary} />
                  <Text style={[styles.typeOptionText, codeType === 'free_period' && styles.typeOptionTextSelected]}>
                    {t('freePeriod')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeOption, codeType === 'lifetime_free' && styles.typeOptionSelected]}
                  onPress={() => setCodeType('lifetime_free')}
                >
                  <Ionicons name="infinite" size={20} color={codeType === 'lifetime_free' ? colors.accent.primary : colors.text.secondary} />
                  <Text style={[styles.typeOptionText, codeType === 'lifetime_free' && styles.typeOptionTextSelected]}>
                    {t('lifetimeFree')}
                  </Text>
                </TouchableOpacity>
              </View>

              {codeType === 'free_period' && (
                <>
                  <Text style={styles.inputLabel}>{t('durationDays')}</Text>
                  <TextInput
                    style={styles.input}
                    value={durationDays}
                    onChangeText={setDurationDays}
                    placeholder="30"
                    placeholderTextColor={colors.text.tertiary}
                    keyboardType="number-pad"
                  />
                </>
              )}

              <Text style={styles.inputLabel}>{t('maxUses')} (valgfritt)</Text>
              <TextInput
                style={styles.input}
                value={maxUses}
                onChangeText={setMaxUses}
                placeholder={t('unlimited')}
                placeholderTextColor={colors.text.tertiary}
                keyboardType="number-pad"
              />
            </ScrollView>

            <TouchableOpacity
              style={[styles.createButton, (!newCode.trim() || !description.trim()) && styles.buttonDisabled]}
              onPress={handleCreatePromoCode}
              disabled={!newCode.trim() || !description.trim() || creating}
            >
              {creating ? (
                <ActivityIndicator size="small" color={colors.text.inverse} />
              ) : (
                <Text style={styles.createButtonText}>{t('createPromoCode')}</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  backButton: {
    padding: spacing.xs,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  addButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.full,
    padding: spacing.sm,
  },
  scrollView: {
    flex: 1,
    padding: spacing.lg,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: spacing['2xl'],
  },
  emptyText: {
    fontSize: typography.sizes.base,
    color: colors.text.tertiary,
    marginTop: spacing.md,
  },
  createFirstButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.lg,
    marginTop: spacing.lg,
  },
  createFirstButtonText: {
    color: colors.text.inverse,
    fontWeight: typography.weights.semibold,
  },
  promoCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.ui.border,
    position: 'relative',
  },
  promoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  promoCode: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
    letterSpacing: 1,
  },
  promoDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  promoDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  promoDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  promoDetailText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
  },
  deleteButton: {
    position: 'absolute',
    bottom: spacing.base,
    right: spacing.base,
    padding: spacing.xs,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.card,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary,
  },
  formScroll: {
    maxHeight: 400,
  },
  inputLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.background.primary,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.ui.border,
  },
  typeOptionSelected: {
    borderColor: colors.accent.primary,
    backgroundColor: colors.accent.tertiary,
  },
  typeOptionText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
  },
  typeOptionTextSelected: {
    color: colors.accent.primary,
    fontWeight: typography.weights.semibold,
  },
  createButton: {
    backgroundColor: colors.accent.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
  },
});
