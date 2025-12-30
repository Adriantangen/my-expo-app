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
import { colors, typography, spacing, borderRadius, shadows, fontFamilies } from '../theme';
import { useTranslation } from 'react-i18next';

// Avatar data - organized by gender, hair color, and skin tone
// Main categories: Female, Male, then Neutral at the bottom
const AVATAR_STYLES = [
  // === FEMALES ===
  // Blonde females
  { id: 'f_blonde_1', seed: 'anna', style: 'adventurer', category: 'female', hair: 'blonde' },
  { id: 'f_blonde_2', seed: 'emma', style: 'adventurer', category: 'female', hair: 'blonde' },
  { id: 'f_blonde_3', seed: 'sophia', style: 'lorelei', category: 'female', hair: 'blonde' },
  { id: 'f_blonde_4', seed: 'claire', style: 'lorelei', category: 'female', hair: 'blonde' },
  // Brown hair females
  { id: 'f_brown_1', seed: 'lisa', style: 'adventurer', category: 'female', hair: 'brown' },
  { id: 'f_brown_2', seed: 'maria', style: 'adventurer', category: 'female', hair: 'brown' },
  { id: 'f_brown_3', seed: 'julia', style: 'lorelei', category: 'female', hair: 'brown' },
  { id: 'f_brown_4', seed: 'nina', style: 'lorelei', category: 'female', hair: 'brown' },
  // Black hair females
  { id: 'f_black_1', seed: 'sara', style: 'adventurer', category: 'female', hair: 'black' },
  { id: 'f_black_2', seed: 'mia', style: 'adventurer', category: 'female', hair: 'black' },
  { id: 'f_black_3', seed: 'luna', style: 'lorelei', category: 'female', hair: 'black' },
  { id: 'f_black_4', seed: 'rosa', style: 'lorelei', category: 'female', hair: 'black' },
  
  // === MALES ===
  // Blonde males
  { id: 'm_blonde_1', seed: 'felix', style: 'adventurer', category: 'male', hair: 'blonde' },
  { id: 'm_blonde_2', seed: 'oliver', style: 'adventurer', category: 'male', hair: 'blonde' },
  { id: 'm_blonde_3', seed: 'erik', style: 'lorelei', category: 'male', hair: 'blonde' },
  { id: 'm_blonde_4', seed: 'adam', style: 'lorelei', category: 'male', hair: 'blonde' },
  // Brown hair males
  { id: 'm_brown_1', seed: 'william', style: 'adventurer', category: 'male', hair: 'brown' },
  { id: 'm_brown_2', seed: 'james', style: 'adventurer', category: 'male', hair: 'brown' },
  { id: 'm_brown_3', seed: 'max', style: 'lorelei', category: 'male', hair: 'brown' },
  { id: 'm_brown_4', seed: 'leo', style: 'lorelei', category: 'male', hair: 'brown' },
  // Black hair males
  { id: 'm_black_1', seed: 'mike', style: 'adventurer', category: 'male', hair: 'black' },
  { id: 'm_black_2', seed: 'david', style: 'adventurer', category: 'male', hair: 'black' },
  { id: 'm_black_3', seed: 'alex', style: 'lorelei', category: 'male', hair: 'black' },
  { id: 'm_black_4', seed: 'noah', style: 'lorelei', category: 'male', hair: 'black' },
  
  // === NEUTRAL (at bottom) ===
  { id: 'n_1', seed: 'neutral1', style: 'bottts', category: 'neutral', hair: 'none' },
  { id: 'n_2', seed: 'neutral2', style: 'bottts', category: 'neutral', hair: 'none' },
  { id: 'n_3', seed: 'neutral3', style: 'shapes', category: 'neutral', hair: 'none' },
  { id: 'n_4', seed: 'neutral4', style: 'shapes', category: 'neutral', hair: 'none' },
  { id: 'n_5', seed: 'abstract1', style: 'identicon', category: 'neutral', hair: 'none' },
  { id: 'n_6', seed: 'abstract2', style: 'identicon', category: 'neutral', hair: 'none' },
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
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState<string | null>(currentAvatarId || null);
  const [loadingStates, setLoadingStates] = useState<Record<string, boolean>>({});

  // Group avatars by category
  const femaleAvatars = AVATAR_STYLES.filter(a => a.category === 'female');
  const maleAvatars = AVATAR_STYLES.filter(a => a.category === 'male');
  const neutralAvatars = AVATAR_STYLES.filter(a => a.category === 'neutral');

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

  const renderAvatarGrid = (avatars: typeof AVATAR_STYLES) => (
    <View style={styles.avatarGrid}>
      {avatars.map((avatar) => (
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
  );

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
          <Text style={styles.title}>{t('chooseAvatar') || 'Velg avatar'}</Text>
          <TouchableOpacity 
            onPress={handleConfirm} 
            style={[styles.confirmButton, !selectedId && styles.confirmButtonDisabled]}
            disabled={!selectedId}
          >
            <Text style={[styles.confirmText, !selectedId && styles.confirmTextDisabled]}>
              {t('choose') || 'Velg'}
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
              <Text style={styles.previewText}>{t('selectAvatarBelow') || 'Velg en avatar nedenfor'}</Text>
            </View>
          )}
        </View>

        {/* Avatar Grid with Categories */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {/* Female Avatars */}
          <Text style={styles.categoryTitle}>👩 {t('female') || 'Kvinne'}</Text>
          {renderAvatarGrid(femaleAvatars)}
          
          {/* Male Avatars */}
          <Text style={styles.categoryTitle}>👨 {t('male') || 'Mann'}</Text>
          {renderAvatarGrid(maleAvatars)}
          
          {/* Neutral Avatars - at bottom */}
          <Text style={styles.categoryTitle}>🔲 {t('neutral') || 'Nøytral'}</Text>
          {renderAvatarGrid(neutralAvatars)}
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
  categoryTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    fontFamily: fontFamilies.headingMedium,
    color: colors.text.primary,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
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
