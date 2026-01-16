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
// Using DiceBear skinColor and hairColor parameters for diversity

interface AvatarStyle {
  id: string;
  seed: string;
  style: string;
  skinColor?: string;
  hairColor?: string;
}

const AVATAR_STYLES: AvatarStyle[] = [
  // Light skin - varied hair colors (20 avatars)
  { id: 'ls_1', seed: 'sophia', style: 'adventurer', skinColor: 'f8d9c0' },
  { id: 'ls_2', seed: 'emma', style: 'adventurer', skinColor: 'fce0c4', hairColor: 'c9b075' },
  { id: 'ls_3', seed: 'oliver', style: 'adventurer', skinColor: 'f5d4b8', hairColor: '4a3728' },
  { id: 'ls_4', seed: 'felix', style: 'adventurer', skinColor: 'fce5cd', hairColor: '2c1810' },
  { id: 'ls_5', seed: 'julia', style: 'lorelei', skinColor: 'f8d9c0' },
  { id: 'ls_6', seed: 'anna', style: 'lorelei', skinColor: 'fce0c4' },
  { id: 'ls_7', seed: 'max', style: 'lorelei', skinColor: 'f5d4b8' },
  { id: 'ls_8', seed: 'erik', style: 'lorelei', skinColor: 'fce5cd' },
  { id: 'ls_9', seed: 'claire', style: 'adventurer', skinColor: 'f8d9c0', hairColor: 'e8c47c' },
  { id: 'ls_10', seed: 'lisa', style: 'adventurer', skinColor: 'fce0c4', hairColor: 'c9a86a' },
  { id: 'ls_11', seed: 'margaret', style: 'adventurer', skinColor: 'f5d4b8' },
  { id: 'ls_12', seed: 'elizabeth', style: 'adventurer', skinColor: 'fce5cd' },
  { id: 'ls_13', seed: 'robert', style: 'adventurer', skinColor: 'f8d9c0', hairColor: '6a4e3a' },
  { id: 'ls_14', seed: 'william', style: 'adventurer', skinColor: 'fce0c4', hairColor: '8b6914' },
  { id: 'ls_15', seed: 'helen', style: 'lorelei', skinColor: 'f5d4b8' },
  { id: 'ls_16', seed: 'dorothy', style: 'lorelei', skinColor: 'fce5cd' },
  { id: 'ls_17', seed: 'george', style: 'lorelei', skinColor: 'f8d9c0' },
  { id: 'ls_18', seed: 'edward', style: 'lorelei', skinColor: 'fce0c4' },
  { id: 'ls_19', seed: 'ruth', style: 'adventurer', skinColor: 'f5d4b8' },
  { id: 'ls_20', seed: 'harold', style: 'adventurer', skinColor: 'fce5cd' },
  
  // Scandinavian look - Long blonde hair (2 avatars)
  { id: 'scand_blonde1', seed: 'astrid_nordic', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'f5deb3' },
  { id: 'scand_blonde2', seed: 'freya_swedish', style: 'lorelei', skinColor: 'ffefd5', hairColor: 'daa520' },

  // Scandinavian look - Light brown skin, dark long hair (2 avatars)  
  { id: 'scand_brunette1', seed: 'ingrid_elegant', style: 'lorelei', skinColor: 'ffe4c4', hairColor: '2c1810' },
  { id: 'scand_brunette2', seed: 'sigrid_beauty', style: 'lorelei', skinColor: 'ffdab9', hairColor: '1a1a1a' },

  // Medium/olive skin tones (10 avatars)
  { id: 'ms_1', seed: 'maria', style: 'adventurer', skinColor: 'd4a574', hairColor: '2c1810' },
  { id: 'ms_2', seed: 'carlos', style: 'adventurer', skinColor: 'c9a57a', hairColor: '1a1a1a' },
  { id: 'ms_3', seed: 'sofia', style: 'lorelei', skinColor: 'deb887', hairColor: '2c1810' },
  { id: 'ms_4', seed: 'miguel', style: 'lorelei', skinColor: 'd2b48c', hairColor: '1a1a1a' },
  { id: 'ms_5', seed: 'lucia', style: 'adventurer', skinColor: 'c9a57a', hairColor: '3d2314' },
  { id: 'ms_6', seed: 'antonio', style: 'adventurer', skinColor: 'd4a574', hairColor: '1c1008' },
  { id: 'ms_7', seed: 'elena', style: 'lorelei', skinColor: 'deb887' },
  { id: 'ms_8', seed: 'diego', style: 'lorelei', skinColor: 'd2b48c' },
  { id: 'ms_9', seed: 'camila', style: 'adventurer', skinColor: 'c9a57a' },
  { id: 'ms_10', seed: 'alejandro', style: 'adventurer', skinColor: 'd4a574' },
  
  // Dark skin - women (20 avatars with dark hair)
  { id: 'ds_w1', seed: 'amara', style: 'adventurer', skinColor: '8d5524', hairColor: '1a1a1a' },
  { id: 'ds_w2', seed: 'zara', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'ds_w3', seed: 'aisha', style: 'lorelei', skinColor: '8b4513', hairColor: '1c1008' },
  { id: 'ds_w4', seed: 'nadia', style: 'lorelei', skinColor: 'a0522d', hairColor: '2c1810' },
  { id: 'ds_w5', seed: 'aaliyah', style: 'adventurer', skinColor: '704214', hairColor: '1a1a1a' },
  { id: 'ds_w6', seed: 'fatima', style: 'adventurer', skinColor: '8d5524', hairColor: '0a0a0a' },
  { id: 'ds_w7', seed: 'keisha', style: 'lorelei', skinColor: '6f4e37', hairColor: '1c1008' },
  { id: 'ds_w8', seed: 'imani', style: 'adventurer', skinColor: '8b4513', hairColor: '1a1a1a' },
  { id: 'ds_w9', seed: 'jasmine', style: 'lorelei', skinColor: 'a0522d', hairColor: '0a0a0a' },
  { id: 'ds_w10', seed: 'ebony', style: 'adventurer', skinColor: '704214', hairColor: '2c1810' },
  { id: 'ds_w11', seed: 'latoya', style: 'lorelei', skinColor: '8d5524', hairColor: '1a1a1a' },
  { id: 'ds_w12', seed: 'shaniqua', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'ds_w13', seed: 'tamika', style: 'lorelei', skinColor: '8b4513', hairColor: '1c1008' },
  { id: 'ds_w14', seed: 'nia', style: 'adventurer', skinColor: 'a0522d', hairColor: '1a1a1a' },
  { id: 'ds_w15', seed: 'sade', style: 'lorelei', skinColor: '704214', hairColor: '0a0a0a' },
  { id: 'ds_w16', seed: 'makeda', style: 'adventurer', skinColor: '8d5524', hairColor: '2c1810' },
  { id: 'ds_w17', seed: 'anaya', style: 'lorelei', skinColor: '6f4e37', hairColor: '1a1a1a' },
  { id: 'ds_w18', seed: 'zuri', style: 'adventurer', skinColor: '8b4513', hairColor: '0a0a0a' },
  { id: 'ds_w19', seed: 'kaya', style: 'lorelei', skinColor: 'a0522d', hairColor: '1c1008' },
  { id: 'ds_w20', seed: 'amina', style: 'adventurer', skinColor: '704214', hairColor: '1a1a1a' },
  
  // Dark skin - men (20 avatars with dark hair)
  { id: 'ds_m1', seed: 'malik', style: 'adventurer', skinColor: '8d5524', hairColor: '1a1a1a' },
  { id: 'ds_m2', seed: 'jaylen', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'ds_m3', seed: 'devon', style: 'lorelei', skinColor: '8b4513', hairColor: '1c1008' },
  { id: 'ds_m4', seed: 'kwame', style: 'lorelei', skinColor: 'a0522d', hairColor: '2c1810' },
  { id: 'ds_m5', seed: 'rashid', style: 'adventurer', skinColor: '704214', hairColor: '1a1a1a' },
  { id: 'ds_m6', seed: 'darius', style: 'adventurer', skinColor: '8d5524', hairColor: '0a0a0a' },
  { id: 'ds_m7', seed: 'jamal', style: 'lorelei', skinColor: '6f4e37', hairColor: '1c1008' },
  { id: 'ds_m8', seed: 'tyrone', style: 'adventurer', skinColor: '8b4513', hairColor: '1a1a1a' },
  { id: 'ds_m9', seed: 'marcus', style: 'lorelei', skinColor: 'a0522d', hairColor: '0a0a0a' },
  { id: 'ds_m10', seed: 'kofi', style: 'adventurer', skinColor: '704214', hairColor: '2c1810' },
  { id: 'ds_m11', seed: 'deshawn', style: 'lorelei', skinColor: '8d5524', hairColor: '1a1a1a' },
  { id: 'ds_m12', seed: 'terrell', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'ds_m13', seed: 'xavier', style: 'lorelei', skinColor: '8b4513', hairColor: '1c1008' },
  { id: 'ds_m14', seed: 'jermaine', style: 'adventurer', skinColor: 'a0522d', hairColor: '1a1a1a' },
  { id: 'ds_m15', seed: 'lamar', style: 'lorelei', skinColor: '704214', hairColor: '0a0a0a' },
  { id: 'ds_m16', seed: 'kendrick', style: 'adventurer', skinColor: '8d5524', hairColor: '2c1810' },
  { id: 'ds_m17', seed: 'deandre', style: 'lorelei', skinColor: '6f4e37', hairColor: '1a1a1a' },
  { id: 'ds_m18', seed: 'trayvon', style: 'adventurer', skinColor: '8b4513', hairColor: '0a0a0a' },
  { id: 'ds_m19', seed: 'javon', style: 'lorelei', skinColor: 'a0522d', hairColor: '1c1008' },
  { id: 'ds_m20', seed: 'kareem', style: 'adventurer', skinColor: '704214', hairColor: '1a1a1a' },
  
  // Elderly/older avatars with gray/white hair (20 avatars)
  // Light skin elderly
  { id: 'elder_1', seed: 'grandma_marie', style: 'adventurer', skinColor: 'f8d9c0', hairColor: 'c0c0c0' },
  { id: 'elder_2', seed: 'grandpa_john', style: 'adventurer', skinColor: 'fce0c4', hairColor: 'd3d3d3' },
  { id: 'elder_3', seed: 'elder_helen', style: 'lorelei', skinColor: 'f5d4b8', hairColor: 'silver' },
  { id: 'elder_4', seed: 'elder_george', style: 'lorelei', skinColor: 'fce5cd', hairColor: 'e8e8e8' },
  { id: 'elder_5', seed: 'senior_ruth', style: 'adventurer', skinColor: 'f8d9c0', hairColor: 'ffffff' },
  { id: 'elder_6', seed: 'senior_walter', style: 'adventurer', skinColor: 'fce0c4', hairColor: 'c0c0c0' },
  { id: 'elder_7', seed: 'elderly_martha', style: 'lorelei', skinColor: 'f5d4b8', hairColor: 'd3d3d3' },
  { id: 'elder_8', seed: 'elderly_frank', style: 'lorelei', skinColor: 'fce5cd', hairColor: 'silver' },
  // Medium skin elderly
  { id: 'elder_9', seed: 'grandma_rosa', style: 'adventurer', skinColor: 'd4a574', hairColor: 'c0c0c0' },
  { id: 'elder_10', seed: 'grandpa_jose', style: 'adventurer', skinColor: 'c9a57a', hairColor: 'd3d3d3' },
  { id: 'elder_11', seed: 'elder_carmen', style: 'lorelei', skinColor: 'deb887', hairColor: 'e8e8e8' },
  { id: 'elder_12', seed: 'elder_pedro', style: 'lorelei', skinColor: 'd2b48c', hairColor: 'ffffff' },
  // Dark skin elderly
  { id: 'elder_13', seed: 'grandma_grace', style: 'adventurer', skinColor: '8d5524', hairColor: 'c0c0c0' },
  { id: 'elder_14', seed: 'grandpa_james', style: 'adventurer', skinColor: '6f4e37', hairColor: 'd3d3d3' },
  { id: 'elder_15', seed: 'elder_dorothy', style: 'lorelei', skinColor: '8b4513', hairColor: 'e8e8e8' },
  { id: 'elder_16', seed: 'elder_samuel', style: 'lorelei', skinColor: 'a0522d', hairColor: 'ffffff' },
  { id: 'elder_17', seed: 'senior_bessie', style: 'adventurer', skinColor: '704214', hairColor: 'silver' },
  { id: 'elder_18', seed: 'senior_willie', style: 'adventurer', skinColor: '8d5524', hairColor: 'c0c0c0' },
  { id: 'elder_19', seed: 'elderly_ethel', style: 'lorelei', skinColor: '6f4e37', hairColor: 'd3d3d3' },
  { id: 'elder_20', seed: 'elderly_clarence', style: 'lorelei', skinColor: '8b4513', hairColor: 'e8e8e8' },
  
  // Black & White avatars (at the bottom) - 10 avatars
  { id: 'bw_1', seed: 'sketch1', style: 'notionists' },
  { id: 'bw_2', seed: 'sketch2', style: 'notionists' },
  { id: 'bw_3', seed: 'sketch3', style: 'notionists' },
  { id: 'bw_4', seed: 'sketch4', style: 'notionists' },
  { id: 'bw_5', seed: 'sketch5', style: 'notionists' },
  { id: 'bw_6', seed: 'sketch6', style: 'notionists' },
  { id: 'bw_7', seed: 'sketch7', style: 'notionists' },
  { id: 'bw_8', seed: 'sketch8', style: 'notionists' },
  { id: 'bw_9', seed: 'sketch9', style: 'notionists' },
  { id: 'bw_10', seed: 'sketch10', style: 'notionists' },
];

const getAvatarUrl = (avatar: AvatarStyle, size: number = 64) => {
  // Use SVG format for much faster loading (smaller file size than PNG)
  let url = `https://api.dicebear.com/7.x/${avatar.style}/svg?seed=${avatar.seed}&size=${size}&backgroundColor=transparent`;
  
  if (avatar.skinColor) {
    url += `&skinColor=${avatar.skinColor}`;
  }
  if (avatar.hairColor) {
    url += `&hairColor=${avatar.hairColor}`;
  }
  
  return url;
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
  const [visibleCount, setVisibleCount] = useState(15); // Start with only 15 avatars for fast loading
  const [loadingMore, setLoadingMore] = useState(false);

  const handleSelect = (avatar: typeof AVATAR_STYLES[0]) => {
    setSelectedId(avatar.id);
  };

  const handleConfirm = () => {
    if (selectedId) {
      const avatar = AVATAR_STYLES.find(a => a.id === selectedId);
      if (avatar) {
        const avatarUrl = getAvatarUrl({ ...avatar }, 256);
        onSelectAvatar(selectedId, avatarUrl);
      }
    }
    onClose();
  };

  const loadMore = () => {
    if (visibleCount < AVATAR_STYLES.length && !loadingMore) {
      setLoadingMore(true);
      setTimeout(() => {
        setVisibleCount(prev => Math.min(prev + 30, AVATAR_STYLES.length));
        setLoadingMore(false);
      }, 100);
    }
  };

  // Reset visible count when modal opens
  React.useEffect(() => {
    if (visible) {
      setVisibleCount(15);
    }
  }, [visible]);

  const visibleAvatars = AVATAR_STYLES.slice(0, visibleCount);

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
                source={{ uri: (() => {
                  const avatar = AVATAR_STYLES.find(a => a.id === selectedId);
                  return avatar ? getAvatarUrl({ ...avatar }, 200) : '';
                })()}}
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
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            const paddingToBottom = 50;
            if (layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom) {
              loadMore();
            }
          }}
          scrollEventThrottle={400}
        >
          <View style={styles.avatarGrid}>
            {visibleAvatars.map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedId === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelect(avatar)}
              >
                <Image
                  source={{ uri: getAvatarUrl(avatar, 80) }}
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
          {visibleCount < AVATAR_STYLES.length && (
            <TouchableOpacity 
              style={styles.loadMoreButton}
              onPress={loadMore}
            >
              <Text style={styles.loadMoreText}>
                {loadingMore ? 'Laster...' : `Vis flere (${AVATAR_STYLES.length - visibleCount} igjen)`}
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

// Helper function to get avatar URL by ID
export const getAvatarById = (avatarId: string): string | null => {
  const avatar = AVATAR_STYLES.find(a => a.id === avatarId);
  if (avatar) {
    return getAvatarUrl({ ...avatar }, 256);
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
  loadMoreButton: {
    backgroundColor: colors.accent.tertiary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginVertical: spacing.lg,
    marginHorizontal: spacing.xl,
  },
  loadMoreText: {
    color: colors.accent.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});
