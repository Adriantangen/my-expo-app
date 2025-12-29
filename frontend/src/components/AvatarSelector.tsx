import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

// Avatar data - diverse cartoon-style human characters
// Using DiceBear API for illustrated avatars
const AVATAR_STYLES = [
  // Adventurer style - diverse ages and ethnicities
  { id: 'avatar_1', seed: 'felix', style: 'adventurer' },
  { id: 'avatar_2', seed: 'anna', style: 'adventurer' },
  { id: 'avatar_3', seed: 'mike', style: 'adventurer' },
  { id: 'avatar_4', seed: 'sara', style: 'adventurer' },
  { id: 'avatar_5', seed: 'john', style: 'adventurer' },
  { id: 'avatar_6', seed: 'emma', style: 'adventurer' },
  { id: 'avatar_7', seed: 'david', style: 'adventurer' },
  { id: 'avatar_8', seed: 'lisa', style: 'adventurer' },
  // More diverse - light skin
  { id: 'avatar_9', seed: 'oliver', style: 'adventurer' },
  { id: 'avatar_10', seed: 'sophia', style: 'adventurer' },
  { id: 'avatar_11', seed: 'william', style: 'adventurer' },
  { id: 'avatar_12', seed: 'emily', style: 'adventurer' },
  // Older characters
  { id: 'avatar_13', seed: 'grandpa', style: 'adventurer' },
  { id: 'avatar_14', seed: 'grandma', style: 'adventurer' },
  { id: 'avatar_15', seed: 'elder', style: 'adventurer' },
  { id: 'avatar_16', seed: 'senior', style: 'adventurer' },
  // Lorelei style - cute illustrated, diverse
  { id: 'avatar_17', seed: 'alex', style: 'lorelei' },
  { id: 'avatar_18', seed: 'sofia', style: 'lorelei' },
  { id: 'avatar_19', seed: 'max', style: 'lorelei' },
  { id: 'avatar_20', seed: 'nina', style: 'lorelei' },
  { id: 'avatar_21', seed: 'lucas', style: 'lorelei' },
  { id: 'avatar_22', seed: 'eva', style: 'lorelei' },
  { id: 'avatar_23', seed: 'tom', style: 'lorelei' },
  { id: 'avatar_24', seed: 'marie', style: 'lorelei' },
  // More lorelei - light/fair skin seeds
  { id: 'avatar_25', seed: 'snow', style: 'lorelei' },
  { id: 'avatar_26', seed: 'winter', style: 'lorelei' },
  { id: 'avatar_27', seed: 'frost', style: 'lorelei' },
  { id: 'avatar_28', seed: 'pearl', style: 'lorelei' },
  // Personas style - professional, diverse ages
  { id: 'avatar_29', seed: 'peter', style: 'personas' },
  { id: 'avatar_30', seed: 'julia', style: 'personas' },
  { id: 'avatar_31', seed: 'oscar', style: 'personas' },
  { id: 'avatar_32', seed: 'ida', style: 'personas' },
  { id: 'avatar_33', seed: 'mature', style: 'personas' },
  { id: 'avatar_34', seed: 'wise', style: 'personas' },
  { id: 'avatar_35', seed: 'young', style: 'personas' },
  { id: 'avatar_36', seed: 'teen', style: 'personas' },
];

const getAvatarUrl = (seed: string, style: string, size: number = 128) => {
  return `https://api.dicebear.com/7.x/${style}/png?seed=${seed}&size=${size}&backgroundColor=transparent`;
};

interface AvatarSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelectAvatar: (avatarId: string, avatarUrl: string) => void;
  currentAvatarId?: string;
}

export default function AvatarSelector({ 
  visible, 
  onClose, 
  onSelectAvatar, 
  currentAvatarId 
}: AvatarSelectorProps) {
  const [selectedId, setSelectedId] = useState<string | null>(currentAvatarId || null);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  const handleSelect = (avatar: typeof AVATAR_STYLES[0]) => {
    setSelectedId(avatar.id);
  };

  const handleConfirm = () => {
    if (selectedId) {
      const avatar = AVATAR_STYLES.find(a => a.id === selectedId);
      if (avatar) {
        const avatarUrl = getAvatarUrl(avatar.seed, avatar.style, 256);
        onSelectAvatar(selectedId, avatarUrl);
      }
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Velg avatar</Text>
          <TouchableOpacity 
            onPress={handleConfirm} 
            style={[styles.confirmButton, !selectedId && styles.confirmButtonDisabled]}
            disabled={!selectedId}
          >
            <Text style={[styles.confirmText, !selectedId && styles.confirmTextDisabled]}>
              Velg
            </Text>
          </TouchableOpacity>
        </View>

        {/* Preview */}
        <View style={styles.previewSection}>
          {selectedId ? (
            <View style={styles.previewContainer}>
              <Image
                source={{ uri: getAvatarUrl(
                  AVATAR_STYLES.find(a => a.id === selectedId)?.seed || '',
                  AVATAR_STYLES.find(a => a.id === selectedId)?.style || 'adventurer',
                  200
                )}}
                style={styles.previewImage}
              />
            </View>
          ) : (
            <View style={styles.previewPlaceholder}>
              <Ionicons name="person-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.previewText}>Velg en avatar nedenfor</Text>
            </View>
          )}
        </View>

        {/* Avatar Grid */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Unge voksne</Text>
          <View style={styles.row}>
            {AVATAR_STYLES.filter(a => a.style === 'adventurer').slice(0, 4).map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar.seed, avatar.style, 100) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.row}>
            {AVATAR_STYLES.filter(a => a.style === 'adventurer').slice(4, 8).map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar.seed, avatar.style, 100) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.row}>
            {AVATAR_STYLES.filter(a => a.style === 'adventurer').slice(8, 12).map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar.seed, avatar.style, 100) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Eldre karakterer</Text>
          <View style={styles.row}>
            {AVATAR_STYLES.filter(a => a.style === 'adventurer').slice(12, 16).map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar.seed, avatar.style, 100) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Søte illustrasjoner</Text>
          <View style={styles.row}>
            {AVATAR_STYLES.filter(a => a.style === 'lorelei').slice(0, 4).map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar.seed, avatar.style, 100) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.row}>
            {AVATAR_STYLES.filter(a => a.style === 'lorelei').slice(4, 8).map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar.seed, avatar.style, 100) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Profesjonelle</Text>
          <View style={styles.row}>
            {AVATAR_STYLES.filter(a => a.style === 'personas').map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar.seed, avatar.style, 100) }}
                  style={styles.avatarImage}
                />
                {selectedId === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

// Helper function to get avatar URL by ID
export const getAvatarById = (avatarId: string): string | null => {
  const avatar = AVATAR_STYLES.find(a => a.id === avatarId);
  if (avatar) {
    return getAvatarUrl(avatar.seed, avatar.style, 256);
  }
  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ui.border,
  },
  closeButton: {
    padding: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    color: colors.text.primary,
  },
  confirmButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  confirmTextDisabled: {
    color: colors.text.inverse,
  },
  previewSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: colors.background.secondary,
  },
  previewContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.background.card,
    overflow: 'hidden',
    ...shadows.lg,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewText: {
    fontSize: typography.sizes.xs,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    padding: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  sectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.md,
    marginTop: spacing.base,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  avatarItem: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.background.card,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadows.sm,
  },
  avatarItemSelected: {
    borderColor: colors.accent.primary,
    backgroundColor: colors.accent.tertiary,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  checkmark: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: colors.background.card,
    borderRadius: 10,
  },
});
