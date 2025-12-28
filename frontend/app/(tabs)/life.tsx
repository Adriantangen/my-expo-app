import React, { useState, useEffect, useCallback } from 'react';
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

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

interface LifeArea {
  id: string;
  key: string;
  icon: string;
  color: string;
  lastEntry?: string;
  lastUpdated?: string;
}

const LIFE_AREAS: LifeArea[] = [
  { id: 'work', key: 'work', icon: 'briefcase', color: '#7c9a92' },
  { id: 'relationships', key: 'relationships', icon: 'heart', color: '#C97B84' },
  { id: 'health', key: 'health', icon: 'fitness', color: '#98D8AA' },
  { id: 'finances', key: 'finances', icon: 'wallet', color: '#F9C784' },
  { id: 'social', key: 'social', icon: 'people', color: '#9B7EBD' },
  { id: 'hobbies', key: 'hobbies', icon: 'game-controller', color: '#FFD93D' },
  { id: 'spirituality', key: 'spirituality', icon: 'leaf', color: '#88C9A1' },
  { id: 'personalGrowth', key: 'personalGrowth', icon: 'trending-up', color: '#6B8E9F' },
];

export default function LifeScreen() {
  const { t } = useTranslation();
  const { token } = useAuth();
  
  const [lifeEntries, setLifeEntries] = useState<Record<string, { entry: string; updated_at: string }>>({});
  const [selectedArea, setSelectedArea] = useState<LifeArea | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [entryText, setEntryText] = useState('');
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
    setEntryText(lifeEntries[area.id]?.entry || '');
    setModalVisible(true);
  };

  const saveEntry = async () => {
    if (!selectedArea) return;
    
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
          <ActivityIndicator size="large" color="#7c9a92" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#7c9a92"
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('lifeOverview')}</Text>
          <Text style={styles.subtitle}>
            Reflekter over ulike områder av livet ditt
          </Text>
        </View>

        {/* Life Areas Grid */}
        <View style={styles.areasGrid}>
          {LIFE_AREAS.map((area) => {
            const hasEntry = !!lifeEntries[area.id];
            return (
              <TouchableOpacity
                key={area.id}
                style={[styles.areaCard, hasEntry && { borderColor: area.color }]}
                onPress={() => openAreaModal(area)}
              >
                <View style={[styles.areaIcon, { backgroundColor: `${area.color}20` }]}>
                  <Ionicons name={area.icon as any} size={28} color={area.color} />
                </View>
                <Text style={styles.areaName}>{t(area.key)}</Text>
                {hasEntry ? (
                  <Text style={styles.lastUpdated}>
                    {t('lastUpdated')}: {formatDate(lifeEntries[area.id].updated_at)}
                  </Text>
                ) : (
                  <Text style={styles.notAnswered}>{t('notYetAnswered')}</Text>
                )}
                <View style={styles.updateButton}>
                  <Text style={[styles.updateButtonText, { color: area.color }]}>
                    {t('updateLifeArea')}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={area.color} />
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
                <Ionicons name="close" size={24} color="#e8eaf6" />
              </TouchableOpacity>
              <View style={styles.modalTitleContainer}>
                {selectedArea && (
                  <View style={[styles.modalIcon, { backgroundColor: `${selectedArea.color}20` }]}>
                    <Ionicons
                      name={selectedArea.icon as any}
                      size={24}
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
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>{t('saveEntry')}</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Question */}
            <Text style={styles.questionText}>{t('howIsThisArea')}</Text>

            {/* Text Input */}
            <TextInput
              style={styles.entryInput}
              placeholder="Skriv fritt om dette området av livet ditt..."
              placeholderTextColor="#6b7a99"
              value={entryText}
              onChangeText={setEntryText}
              multiline
              textAlignVertical="top"
              autoFocus
            />
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1f2e',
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
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#e8eaf6',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#8b9dc3',
  },
  areasGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  areaCard: {
    width: '48%',
    backgroundColor: '#252b3d',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#363f5a',
  },
  areaIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  areaName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e8eaf6',
    marginBottom: 4,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#8b9dc3',
    marginBottom: 12,
  },
  notAnswered: {
    fontSize: 12,
    color: '#6b7a99',
    marginBottom: 12,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  updateButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#1a1f2e',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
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
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#e8eaf6',
  },
  saveButton: {
    backgroundColor: '#7c9a92',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  questionText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#e8eaf6',
    marginBottom: 16,
  },
  entryInput: {
    flex: 1,
    backgroundColor: '#252b3d',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#e8eaf6',
    borderWidth: 1,
    borderColor: '#363f5a',
    textAlignVertical: 'top',
  },
});
