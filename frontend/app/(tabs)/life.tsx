import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  RefreshControl,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../../src/theme';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface LifeArea {
  id: string;
  key: string;
  icon: string;
  color: string;
  suggestions: string[];
}

const LIFE_AREAS: LifeArea[] = [
  { 
    id: 'work', 
    key: 'work', 
    icon: 'briefcase-outline', 
    color: colors.accent.primary,
    suggestions: [
      'Jeg trives godt på jobb for tiden',
      'Jeg jobber mot en forfremmelse',
      'Jeg ønsker bedre balanse mellom jobb og fritid',
      'Jeg vurderer å bytte jobb',
      'Jeg har et godt forhold til kollegene mine',
      'Jeg føler meg stresset på jobb',
    ]
  },
  { 
    id: 'relationships', 
    key: 'relationships', 
    icon: 'heart-outline', 
    color: colors.feelings.anxious,
    suggestions: [
      'Forholdet mitt er stabilt og godt',
      'Jeg har nære bånd til familien min',
      'Jeg ønsker å tilbringe mer tid med mine nærmeste',
      'Jeg jobber med å forbedre kommunikasjonen',
      'Jeg savner noen som står meg nær',
      'Jeg er takknemlig for menneskene i livet mitt',
    ]
  },
  { 
    id: 'health', 
    key: 'health', 
    icon: 'fitness-outline', 
    color: colors.feelings.grateful,
    suggestions: [
      'Jeg trener regelmessig',
      'Jeg sover godt om natten',
      'Jeg prøver å spise sunnere',
      'Jeg har mer energi enn før',
      'Jeg ønsker å komme i bedre form',
      'Jeg prioriterer min mentale helse',
    ]
  },
  { 
    id: 'finances', 
    key: 'finances', 
    icon: 'wallet-outline', 
    color: colors.accent.warm,
    suggestions: [
      'Økonomien min er under kontroll',
      'Jeg sparer til fremtiden',
      'Jeg jobber med å betale ned gjeld',
      'Jeg har laget et budsjett',
      'Jeg ønsker bedre oversikt over utgiftene',
      'Jeg investerer i meg selv',
    ]
  },
  { 
    id: 'social', 
    key: 'social', 
    icon: 'people-outline', 
    color: colors.feelings.overwhelmed,
    suggestions: [
      'Jeg har gode venner rundt meg',
      'Jeg prøver å være mer sosial',
      'Jeg trives med å møte nye mennesker',
      'Jeg savner mer sosial kontakt',
      'Jeg prioriterer kvalitetstid med venner',
      'Jeg er komfortabel med meg selv',
    ]
  },
  { 
    id: 'hobbies', 
    key: 'hobbies', 
    icon: 'game-controller-outline', 
    color: colors.feelings.happy,
    suggestions: [
      'Jeg bruker tid på hobbyer jeg elsker',
      'Jeg vil prøve noe nytt',
      'Jeg leser mer enn før',
      'Jeg liker å være kreativ',
      'Jeg tilbringer tid i naturen',
      'Jeg ønsker mer fritid',
    ]
  },
  { 
    id: 'spirituality', 
    key: 'spirituality', 
    icon: 'leaf-outline', 
    color: colors.feelings.content,
    suggestions: [
      'Jeg føler meg i balanse',
      'Jeg praktiserer mindfulness',
      'Jeg er takknemlig for det jeg har',
      'Jeg søker mening i hverdagen',
      'Jeg mediterer regelmessig',
      'Jeg føler meg koblet til noe større',
    ]
  },
  { 
    id: 'personalGrowth', 
    key: 'personalGrowth', 
    icon: 'trending-up-outline', 
    color: colors.feelings.sad,
    suggestions: [
      'Jeg jobber med personlig utvikling',
      'Jeg leser selvhjelpsbøker',
      'Jeg går i terapi',
      'Jeg lærer nye ferdigheter',
      'Jeg utfordrer meg selv',
      'Jeg blir bedre kjent med meg selv',
    ]
  },
];

export default function LifeScreen() {
  const { t } = useTranslation();
  const { token } = useAuth();
  
  const [lifeEntries, setLifeEntries] = useState<Record<string, { entry: string; updated_at: string }>>({});
  const [selectedArea, setSelectedArea] = useState<LifeArea | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchLifeEntries = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/life`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        const entriesMap: Record<string, { entry: string; updated_at: string }> = {};
        data.forEach((item: any) => {
          entriesMap[item.area_id] = {
            entry: item.entry,
            updated_at: item.updated_at,
          };
        });
        setLifeEntries(entriesMap);
      }
    } catch (error) {
      console.log('Failed to fetch life entries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchLifeEntries();
    }, [token])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchLifeEntries();
  };

  const openAreaModal = (area: LifeArea) => {
    setSelectedArea(area);
    // Parse existing entry to get selected options
    const existingEntry = lifeEntries[area.id]?.entry || '';
    const existingOptions = existingEntry ? existingEntry.split('\n').filter(o => o.trim()) : [];
    setSelectedOptions(existingOptions);
    setModalVisible(true);
  };

  const toggleOption = (option: string) => {
    setSelectedOptions(prev => {
      if (prev.includes(option)) {
        return prev.filter(o => o !== option);
      } else {
        return [...prev, option];
      }
    });
  };

  const saveEntry = async () => {
    if (!selectedArea || selectedOptions.length === 0) return;
    
    const entryText = selectedOptions.join('\n');
    
    setSaving(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/life`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          area_id: selectedArea.id,
          entry: entryText,
        }),
      });
      
      if (response.ok) {
        setLifeEntries((prev) => ({
          ...prev,
          [selectedArea.id]: {
            entry: entryText,
            updated_at: new Date().toISOString(),
          },
        }));
        setModalVisible(false);
      }
    } catch (error) {
      console.log('Failed to save life entry:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('no-NO', {
      day: 'numeric',
      month: 'short',
    });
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
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('lifeOverview')}</Text>
          <Text style={styles.subtitle}>
            {t('lifeSubtitle')}
          </Text>
        </View>

        {/* Life Areas Grid */}
        <View style={styles.areasGrid}>
          {LIFE_AREAS.map((area) => {
            const hasEntry = !!lifeEntries[area.id];
            const entryText = hasEntry ? lifeEntries[area.id].entry : null;
            return (
              <TouchableOpacity
                key={area.id}
                style={[styles.areaCard, hasEntry && styles.areaCardActive]}
                onPress={() => openAreaModal(area)}
                activeOpacity={0.9}
              >
                <View style={[styles.areaIcon, { backgroundColor: `${area.color}20` }]}>
                  <Ionicons name={area.icon as any} size={26} color={area.color} />
                </View>
                <Text style={styles.areaName}>{t(area.key)}</Text>
                {hasEntry ? (
                  <>
                    <Text style={styles.entryPreview} numberOfLines={2}>
                      {entryText}
                    </Text>
                    <Text style={styles.lastUpdated}>
                      {formatDate(lifeEntries[area.id].updated_at)}
                    </Text>
                  </>
                ) : (
                  <Text style={styles.notAnswered}>{t('notYetAnswered')}</Text>
                )}
                <View style={styles.updateButton}>
                  <Text style={[styles.updateButtonText, { color: area.color }]}>
                    {t('edit')}
                  </Text>
                  <Ionicons name="chevron-forward" size={14} color={area.color} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Entry Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <SafeAreaView style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
              <View style={styles.modalTitleContainer}>
                {selectedArea && (
                  <View style={[styles.modalIcon, { backgroundColor: `${selectedArea.color}20` }]}>
                    <Ionicons
                      name={selectedArea.icon as any}
                      size={22}
                      color={selectedArea.color}
                    />
                  </View>
                )}
                <Text style={styles.modalTitle}>
                  {selectedArea ? t(selectedArea.key) : ''}
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={saveEntry}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.saveButtonText}>{t('save')}</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Question */}
            <Text style={styles.questionText}>Velg det som passer for deg:</Text>

            {/* Selectable Options */}
            {selectedArea && (
              <ScrollView 
                style={styles.optionsScrollView}
                contentContainerStyle={styles.optionsContainer}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.optionsHint}>Du kan velge flere alternativer</Text>
                {selectedArea.suggestions.map((option, index) => {
                  const isSelected = selectedOptions.includes(option);
                  return (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.optionCard,
                        isSelected && { borderColor: selectedArea.color, backgroundColor: `${selectedArea.color}15` }
                      ]}
                      onPress={() => toggleOption(option)}
                      activeOpacity={0.7}
                    >
                      <View style={[
                        styles.optionCheckbox,
                        isSelected && { backgroundColor: selectedArea.color, borderColor: selectedArea.color }
                      ]}>
                        {isSelected && (
                          <Ionicons name="checkmark" size={16} color="#FFF" />
                        )}
                      </View>
                      <Text style={[
                        styles.optionText,
                        isSelected && { color: selectedArea.color, fontWeight: '600' }
                      ]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                
                {/* Selected count */}
                {selectedOptions.length > 0 && (
                  <View style={styles.selectedCount}>
                    <Ionicons name="checkmark-circle" size={18} color={selectedArea.color} />
                    <Text style={[styles.selectedCountText, { color: selectedArea.color }]}>
                      {selectedOptions.length} valgt
                    </Text>
                  </View>
                )}
              </ScrollView>
            )}
          </SafeAreaView>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  header: {
    marginBottom: spacing.lg,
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
  // Badges section
  badgesSection: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.base,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  badgesSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  badgesTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badgesSectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  badgesCount: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.accent.warm,
    backgroundColor: '#FEF0E6',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  badgesScroll: {
    marginHorizontal: -spacing.xs,
  },
  badgeItem: {
    alignItems: 'center',
    marginHorizontal: spacing.sm,
    width: 70,
  },
  badgeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  badgeTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  areasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  areaCard: {
    width: '48%',
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.xl,
    padding: spacing.base,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  areaCardActive: {
    borderWidth: 2,
    borderColor: colors.accent.tertiary,
  },
  areaIcon: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  areaName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  entryPreview: {
    fontSize: typography.sizes.sm,
    color: colors.text.primary,
    lineHeight: 20,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  lastUpdated: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginBottom: spacing.md,
  },
  notAnswered: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginBottom: spacing.md,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  updateButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalContent: {
    flex: 1,
    padding: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalIcon: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  saveButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    minWidth: 70,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  questionText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  optionsScrollView: {
    flex: 1,
  },
  optionsContainer: {
    paddingBottom: spacing.xl,
  },
  optionsHint: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.base,
    textAlign: 'center',
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCheckbox: {
    width: 24,
    height: 24,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.ui.border,
    marginRight: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionText: {
    flex: 1,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    lineHeight: 22,
  },
  selectedCount: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.base,
    gap: spacing.xs,
  },
  selectedCountText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  entryInput: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.ui.border,
    textAlignVertical: 'top',
    lineHeight: typography.sizes.base * typography.lineHeights.relaxed,
  },
});
