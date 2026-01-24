/**
 * Backup & Gjenopprett - Sikkerhetskopi av dagboken
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  Share,
  ActivityIndicator,
  Modal,
  TextInput,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { colors, typography, spacing, borderRadius, shadows } from '../../src/theme';
import * as LocalStorage from '../../src/storage/LocalStorage';

export default function BackupScreen() {
  const router = useRouter();
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [stats, setStats] = useState<{
    diaryCount: number;
    reflectionCount: number;
    moodCount: number;
    goalsCount: number;
    lastBackup: string | null;
  } | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const data = await LocalStorage.getDataStatistics();
    setStats(data);
  };

  const handleExport = async () => {
    console.log('Starting backup export...');
    setIsExporting(true);
    try {
      // Eksporter all data
      const jsonData = await LocalStorage.exportAllData();
      console.log('Data exported, length:', jsonData.length);
      
      // Lag filnavn med dato
      const date = new Date().toISOString().split('T')[0];
      const fileName = `mindary_backup_${date}.json`;
      
      // Lagre tidspunkt for backup
      await LocalStorage.setLastBackupTime();
      await loadStats();

      // Bruk React Native Share API som fungerer overalt
      await Share.share({
        message: jsonData,
        title: fileName,
      });
      
    } catch (error: any) {
      console.error('Export error:', error);
      // Hvis Share feiler, vis dataen i en alert som fallback
      if (error?.message?.includes('canceled') || error?.message?.includes('dismiss')) {
        // Bruker avbrøt - ikke vis feil
        return;
      }
      Alert.alert('Feil', `Kunne ikke opprette backup: ${error?.message || 'Ukjent feil'}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleImport = () => {
    // Åpne modal for å lime inn backup-tekst
    setShowImportModal(true);
    setImportText('');
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (text) {
        setImportText(text);
      }
    } catch (error) {
      console.error('Clipboard error:', error);
    }
  };

  const handleConfirmImport = async () => {
    if (!importText.trim()) {
      Alert.alert('Feil', 'Lim inn backup-data først');
      return;
    }

    // Valider at det er gyldig JSON
    try {
      JSON.parse(importText);
    } catch {
      Alert.alert('Feil', 'Ugyldig backup-format. Sjekk at du har limt inn hele backup-teksten.');
      return;
    }

    Alert.alert(
      'Gjenopprett fra backup?',
      'Dette vil erstatte all eksisterende data. Denne handlingen kan ikke angres.',
      [
        { text: 'Avbryt', style: 'cancel' },
        {
          text: 'Gjenopprett',
          style: 'destructive',
          onPress: async () => {
            setIsImporting(true);
            try {
              const result = await LocalStorage.importAllData(importText);

              if (result.success) {
                setShowImportModal(false);
                setImportText('');
                Alert.alert('Suksess! ✅', result.message, [
                  { text: 'OK', onPress: () => loadStats() }
                ]);
              } else {
                Alert.alert('Feil', result.message);
              }
            } catch (error) {
              console.error('Import error:', error);
              Alert.alert('Feil', 'Kunne ikke gjenopprette. Sjekk at backup-dataen er gyldig.');
            } finally {
              setIsImporting(false);
            }
          },
        },
      ]
    );
  };

  const formatLastBackup = (dateString: string | null) => {
    if (!dateString) return 'Aldri';
    const date = new Date(dateString);
    return date.toLocaleDateString('no-NO', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sikkerhetskopi</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconContainer}>
            <Ionicons name="cloud-upload-outline" size={32} color="#4A7C59" />
          </View>
          <Text style={styles.infoTitle}>Sikre dagboken din</Text>
          <Text style={styles.infoText}>
            Ta en sikkerhetskopi av all data og lagre den trygt i iCloud, Google Drive eller en annen skylagringstjeneste.
          </Text>
        </View>

        {/* Statistics */}
        {stats && (
          <View style={styles.statsCard}>
            <Text style={styles.statsTitle}>Din data</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.diaryCount}</Text>
                <Text style={styles.statLabel}>Dagbokinnlegg</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.reflectionCount}</Text>
                <Text style={styles.statLabel}>Refleksjoner</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.moodCount}</Text>
                <Text style={styles.statLabel}>Humør-logg</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.goalsCount}</Text>
                <Text style={styles.statLabel}>Mål</Text>
              </View>
            </View>
            <View style={styles.lastBackupRow}>
              <Ionicons name="time-outline" size={16} color={colors.text.tertiary} />
              <Text style={styles.lastBackupText}>
                Siste backup: {formatLastBackup(stats.lastBackup)}
              </Text>
            </View>
          </View>
        )}

        {/* Export Button */}
        <TouchableOpacity
          style={[styles.actionButton, styles.exportButton]}
          onPress={handleExport}
          disabled={isExporting}
        >
          {isExporting ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Ionicons name="download-outline" size={24} color="#FFF" />
              <View style={styles.actionTextContainer}>
                <Text style={styles.actionButtonText}>Ta sikkerhetskopi</Text>
                <Text style={styles.actionButtonSubtext}>Eksporter all data til en fil</Text>
              </View>
            </>
          )}
        </TouchableOpacity>

        {/* Import Button */}
        <TouchableOpacity
          style={[styles.actionButton, styles.importButton]}
          onPress={handleImport}
          disabled={isImporting}
        >
          {isImporting ? (
            <ActivityIndicator color="#4A7C59" />
          ) : (
            <>
              <Ionicons name="upload-outline" size={24} color="#4A7C59" />
              <View style={styles.actionTextContainer}>
                <Text style={styles.importButtonText}>Gjenopprett fra backup</Text>
                <Text style={styles.importButtonSubtext}>Importer data fra en fil</Text>
              </View>
            </>
          )}
        </TouchableOpacity>

        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>📖 Slik tar du backup</Text>
          
          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Trykk "Ta sikkerhetskopi"</Text>
              <Text style={styles.stepText}>En fil med all din data blir opprettet.</Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Velg hvor du vil lagre</Text>
              <Text style={styles.stepText}>
                Velg "Lagre i Filer" og deretter iCloud Drive, Google Drive, Dropbox eller en annen tjeneste.
              </Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Ferdig!</Text>
              <Text style={styles.stepText}>
                Dataene dine er nå trygt lagret i skyen. Husk å ta ny backup etter viktige endringer.
              </Text>
            </View>
          </View>
        </View>

        {/* Restore Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>🔄 Slik gjenoppretter du</Text>
          
          <View style={styles.step}>
            <View style={[styles.stepNumber, { backgroundColor: '#FEF0E6' }]}>
              <Text style={[styles.stepNumberText, { color: '#E07B67' }]}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Finn backup-teksten</Text>
              <Text style={styles.stepText}>Åpne meldingen/notatet hvor du lagret backup og kopier all teksten.</Text>
            </View>
          </View>

          <View style={styles.step}>
            <View style={[styles.stepNumber, { backgroundColor: '#FEF0E6' }]}>
              <Text style={[styles.stepNumberText, { color: '#E07B67' }]}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Trykk "Gjenopprett fra backup"</Text>
              <Text style={styles.stepText}>Lim inn backup-teksten og trykk gjenopprett.</Text>
            </View>
          </View>
        </View>

        {/* Warning */}
        <View style={styles.warningCard}>
          <Ionicons name="information-circle" size={20} color="#D4A574" />
          <Text style={styles.warningText}>
            PIN-koden din lagres ikke i backup av sikkerhetsgrunner. Du må opprette en ny PIN på ny enhet.
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Import Modal */}
      <Modal
        visible={showImportModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowImportModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowImportModal(false)}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Gjenopprett backup</Text>
            <View style={{ width: 24 }} />
          </View>

          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
          >
            <ScrollView style={styles.modalContent}>
              <Text style={styles.modalDescription}>
                Lim inn backup-teksten du tidligere har lagret. Du kan trykke "Lim inn" for å lime inn fra utklippstavlen.
              </Text>

              <TouchableOpacity 
                style={styles.pasteButton}
                onPress={handlePasteFromClipboard}
              >
                <Ionicons name="clipboard-outline" size={20} color="#4A7C59" />
                <Text style={styles.pasteButtonText}>Lim inn fra utklippstavle</Text>
              </TouchableOpacity>

              <TextInput
                style={styles.importTextInput}
                placeholder='Lim inn backup-data her (starter med {"version"...)'
                placeholderTextColor="#999"
                value={importText}
                onChangeText={setImportText}
                multiline
                numberOfLines={10}
                textAlignVertical="top"
              />

              {importText.length > 0 && (
                <Text style={styles.charCount}>
                  {importText.length} tegn limt inn
                </Text>
              )}

              <TouchableOpacity
                style={[
                  styles.confirmImportButton,
                  (!importText.trim() || isImporting) && styles.confirmImportButtonDisabled
                ]}
                onPress={handleConfirmImport}
                disabled={!importText.trim() || isImporting}
              >
                {isImporting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                    <Text style={styles.confirmImportButtonText}>Gjenopprett data</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  content: {
    flex: 1,
    padding: spacing.md,
  },
  infoCard: {
    backgroundColor: 'rgba(74, 124, 89, 0.1)',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  infoIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  infoTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  infoText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: typography.sizes.sm * 1.5,
  },
  statsCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  statsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: '#4A7C59',
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  lastBackupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
  },
  lastBackupText: {
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  exportButton: {
    backgroundColor: '#4A7C59',
  },
  importButton: {
    backgroundColor: colors.background.card,
    borderWidth: 2,
    borderColor: '#4A7C59',
  },
  actionTextContainer: {
    flex: 1,
  },
  actionButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: '#FFF',
  },
  actionButtonSubtext: {
    fontSize: typography.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  importButtonText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: '#4A7C59',
  },
  importButtonSubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  instructionsCard: {
    backgroundColor: colors.background.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  instructionsTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: spacing.lg,
  },
  step: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(74, 124, 89, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stepNumberText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold as any,
    color: '#4A7C59',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
    marginBottom: 2,
  },
  stepText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    lineHeight: typography.sizes.sm * 1.4,
  },
  warningCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(212, 165, 116, 0.15)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    fontSize: typography.sizes.sm,
    color: '#8B6914',
    lineHeight: typography.sizes.sm * 1.4,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  modalContent: {
    flex: 1,
    padding: spacing.md,
  },
  modalDescription: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    lineHeight: typography.sizes.sm * 1.5,
  },
  pasteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(74, 124, 89, 0.1)',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  pasteButtonText: {
    color: '#4A7C59',
    fontWeight: typography.weights.semibold as any,
    fontSize: typography.sizes.sm,
  },
  importTextInput: {
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.ui.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.sm,
    minHeight: 200,
    color: colors.text.primary,
  },
  charCount: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    textAlign: 'right',
  },
  confirmImportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: '#4A7C59',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginTop: spacing.lg,
  },
  confirmImportButtonDisabled: {
    backgroundColor: '#ccc',
  },
  confirmImportButtonText: {
    color: '#FFF',
    fontWeight: typography.weights.semibold as any,
    fontSize: typography.sizes.base,
  },
});
