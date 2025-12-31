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

// Avatar data - diverse avatars without categories
// Includes: light skin, dark skin, younger, older
// Black/white avatars at the bottom
const AVATAR_STYLES = [
  // Light skin - younger
  { id: 'ls_y_1', seed: 'sophia', style: 'adventurer' },
  { id: 'ls_y_2', seed: 'emma', style: 'adventurer' },
  { id: 'ls_y_3', seed: 'oliver', style: 'adventurer' },
  { id: 'ls_y_4', seed: 'felix', style: 'adventurer' },
  { id: 'ls_y_5', seed: 'julia', style: 'lorelei' },
  { id: 'ls_y_6', seed: 'anna', style: 'lorelei' },
  { id: 'ls_y_7', seed: 'max', style: 'lorelei' },
  { id: 'ls_y_8', seed: 'erik', style: 'lorelei' },
  { id: 'ls_y_9', seed: 'claire', style: 'adventurer' },
  { id: 'ls_y_10', seed: 'lisa', style: 'adventurer' },
  
  // Light skin - older
  { id: 'ls_o_1', seed: 'margaret', style: 'adventurer' },
  { id: 'ls_o_2', seed: 'elizabeth', style: 'adventurer' },
  { id: 'ls_o_3', seed: 'robert', style: 'adventurer' },
  { id: 'ls_o_4', seed: 'william', style: 'adventurer' },
  { id: 'ls_o_5', seed: 'helen', style: 'lorelei' },
  { id: 'ls_o_6', seed: 'dorothy', style: 'lorelei' },
  { id: 'ls_o_7', seed: 'george', style: 'lorelei' },
  { id: 'ls_o_8', seed: 'edward', style: 'lorelei' },
  { id: 'ls_o_9', seed: 'ruth', style: 'adventurer' },
  { id: 'ls_o_10', seed: 'harold', style: 'adventurer' },
  
  // Dark skin - younger (women)
  { id: 'ds_y_1', seed: 'amara', style: 'adventurer' },
  { id: 'ds_y_2', seed: 'zara', style: 'adventurer' },
  { id: 'ds_y_5', seed: 'aisha', style: 'lorelei' },
  { id: 'ds_y_6', seed: 'nadia', style: 'lorelei' },
  { id: 'ds_y_9', seed: 'aaliyah', style: 'adventurer' },
  { id: 'ds_y_11', seed: 'fatima', style: 'adventurer' },
  { id: 'ds_y_12', seed: 'keisha', style: 'lorelei' },
  { id: 'ds_y_13', seed: 'imani', style: 'adventurer' },
  { id: 'ds_y_14', seed: 'jasmine', style: 'lorelei' },
  { id: 'ds_y_15', seed: 'ebony', style: 'adventurer' },
  
  // Dark skin - younger (men)
  { id: 'ds_y_3', seed: 'malik', style: 'adventurer' },
  { id: 'ds_y_4', seed: 'jaylen', style: 'adventurer' },
  { id: 'ds_y_7', seed: 'devon', style: 'lorelei' },
  { id: 'ds_y_8', seed: 'kwame', style: 'lorelei' },
  { id: 'ds_y_10', seed: 'rashid', style: 'adventurer' },
  { id: 'ds_y_16', seed: 'darius', style: 'adventurer' },
  { id: 'ds_y_17', seed: 'jamal', style: 'lorelei' },
  { id: 'ds_y_18', seed: 'tyrone', style: 'adventurer' },
  { id: 'ds_y_19', seed: 'marcus', style: 'lorelei' },
  { id: 'ds_y_20', seed: 'kofi', style: 'adventurer' },
  
  // Dark skin - older (women)
  { id: 'ds_o_1', seed: 'beatrice', style: 'adventurer' },
  { id: 'ds_o_2', seed: 'esther', style: 'adventurer' },
  { id: 'ds_o_5', seed: 'grace', style: 'lorelei' },
  { id: 'ds_o_6', seed: 'faith', style: 'lorelei' },
  { id: 'ds_o_9', seed: 'pearl', style: 'adventurer' },
  { id: 'ds_o_11', seed: 'gladys', style: 'adventurer' },
  { id: 'ds_o_12', seed: 'mildred', style: 'lorelei' },
  { id: 'ds_o_13', seed: 'constance', style: 'adventurer' },
  { id: 'ds_o_14', seed: 'henrietta', style: 'lorelei' },
  { id: 'ds_o_15', seed: 'ernestine', style: 'adventurer' },
  
  // Dark skin - older (men)
  { id: 'ds_o_3', seed: 'moses', style: 'adventurer' },
  { id: 'ds_o_4', seed: 'solomon', style: 'adventurer' },
  { id: 'ds_o_7', seed: 'charles', style: 'lorelei' },
  { id: 'ds_o_8', seed: 'james', style: 'lorelei' },
  { id: 'ds_o_10', seed: 'samuel', style: 'adventurer' },
  { id: 'ds_o_16', seed: 'winston', style: 'adventurer' },
  { id: 'ds_o_17', seed: 'clarence', style: 'lorelei' },
  { id: 'ds_o_18', seed: 'theodore', style: 'adventurer' },
  { id: 'ds_o_19', seed: 'reginald', style: 'lorelei' },
  { id: 'ds_o_20', seed: 'leroy', style: 'adventurer' },
  
  // Black & White avatars (at the bottom)
  { id: 'bw_1', seed: 'person1', style: 'notionists-neutral' },
  { id: 'bw_2', seed: 'person2', style: 'notionists-neutral' },
  { id: 'bw_3', seed: 'person3', style: 'notionists-neutral' },
  { id: 'bw_4', seed: 'person4', style: 'notionists-neutral' },
  { id: 'bw_5', seed: 'person5', style: 'notionists-neutral' },
  { id: 'bw_6', seed: 'person6', style: 'notionists-neutral' },
  { id: 'bw_7', seed: 'person7', style: 'notionists-neutral' },
  { id: 'bw_8', seed: 'person8', style: 'notionists-neutral' },
  { id: 'bw_9', seed: 'person9', style: 'notionists-neutral' },
  { id: 'bw_10', seed: 'person10', style: 'notionists-neutral' },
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

        {/* Avatar Grid - No Categories */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.avatarGrid}>
            {AVATAR_STYLES.map((avatar) => (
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
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: spacing.md,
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
