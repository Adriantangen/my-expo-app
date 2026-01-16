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
  // ===== FEMININE AVATARS WITH LONG HAIR (Lorelei style - makeup look) =====
  
  // Scandinavian blonde women - long hair, makeup
  { id: 'fem_scand1', seed: 'victoria_glam', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'f5deb3' },
  { id: 'fem_scand2', seed: 'isabella_beauty', style: 'lorelei', skinColor: 'ffefd5', hairColor: 'daa520' },
  { id: 'fem_scand3', seed: 'aurora_princess', style: 'lorelei', skinColor: 'fff0f5', hairColor: 'ffd700' },
  { id: 'fem_scand4', seed: 'stella_star', style: 'lorelei', skinColor: 'fffafa', hairColor: 'f0e68c' },
  { id: 'fem_scand5', seed: 'nina_nordic', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'fffacd' },
  { id: 'fem_scand6', seed: 'alva_swedish', style: 'lorelei', skinColor: 'ffefd5', hairColor: 'eee8aa' },
  { id: 'fem_scand7', seed: 'hedda_norwegian', style: 'lorelei', skinColor: 'fff0f5', hairColor: 'f4a460' },
  { id: 'fem_scand8', seed: 'thea_danish', style: 'lorelei', skinColor: 'fffafa', hairColor: 'deb887' },
  
  // Scandinavian brunette women - long dark hair, makeup
  { id: 'fem_scand_br1', seed: 'elin_elegant', style: 'lorelei', skinColor: 'ffe4c4', hairColor: '2c1810' },
  { id: 'fem_scand_br2', seed: 'maren_model', style: 'lorelei', skinColor: 'ffdab9', hairColor: '1a1a1a' },
  { id: 'fem_scand_br3', seed: 'silje_stunning', style: 'lorelei', skinColor: 'fff5ee', hairColor: '3d2314' },
  { id: 'fem_scand_br4', seed: 'ida_icelandic', style: 'lorelei', skinColor: 'ffefd5', hairColor: '4a3728' },

  // Arabic/Middle Eastern women - long dark hair, makeup
  { id: 'fem_arab1', seed: 'layla_luxe', style: 'lorelei', skinColor: 'd4a574', hairColor: '0a0a0a' },
  { id: 'fem_arab2', seed: 'fatima_fashion', style: 'lorelei', skinColor: 'deb887', hairColor: '1a1a1a' },
  { id: 'fem_arab3', seed: 'amira_glamour', style: 'lorelei', skinColor: 'c9a57a', hairColor: '1c1008' },
  { id: 'fem_arab4', seed: 'yasmin_elegant', style: 'lorelei', skinColor: 'd2b48c', hairColor: '2c1810' },
  { id: 'fem_arab5', seed: 'nadia_beauty', style: 'lorelei', skinColor: 'deb887', hairColor: '0a0a0a' },
  { id: 'fem_arab6', seed: 'salma_stunning', style: 'lorelei', skinColor: 'd4a574', hairColor: '1a1a1a' },
  { id: 'fem_arab7', seed: 'hana_gorgeous', style: 'lorelei', skinColor: 'c9a57a', hairColor: '1c1008' },
  { id: 'fem_arab8', seed: 'rania_royal', style: 'lorelei', skinColor: 'd2b48c', hairColor: '2c1810' },

  // Light skin women - various hair colors, makeup
  { id: 'fem_light1', seed: 'sophie_chic', style: 'lorelei', skinColor: 'f8d9c0', hairColor: 'c9b075' },
  { id: 'fem_light2', seed: 'emma_elegant', style: 'lorelei', skinColor: 'fce0c4', hairColor: 'daa520' },
  { id: 'fem_light3', seed: 'olivia_glamour', style: 'lorelei', skinColor: 'f5d4b8', hairColor: 'e8c47c' },
  { id: 'fem_light4', seed: 'chloe_cute', style: 'lorelei', skinColor: 'fce5cd', hairColor: 'f5deb3' },
  { id: 'fem_light5', seed: 'grace_gorgeous', style: 'lorelei', skinColor: 'f8d9c0', hairColor: '8b4513' },
  { id: 'fem_light6', seed: 'lily_lovely', style: 'lorelei', skinColor: 'fce0c4', hairColor: '6a4e3a' },

  // Mediterranean/Latina women - long hair, makeup
  { id: 'fem_med1', seed: 'lucia_latina', style: 'lorelei', skinColor: 'deb887', hairColor: '1a1a1a' },
  { id: 'fem_med2', seed: 'carmen_chic', style: 'lorelei', skinColor: 'd4a574', hairColor: '2c1810' },
  { id: 'fem_med3', seed: 'valentina_vogue', style: 'lorelei', skinColor: 'c9a57a', hairColor: '0a0a0a' },
  { id: 'fem_med4', seed: 'gabriela_glam', style: 'lorelei', skinColor: 'd2b48c', hairColor: '3d2314' },

  // ===== MASCULINE AVATARS (Adventurer style only) =====
  
  // Light skin men
  { id: 'masc_light1', seed: 'erik_nordic', style: 'adventurer', skinColor: 'f5d4b8', hairColor: 'f5deb3' },
  { id: 'masc_light2', seed: 'lars_swedish', style: 'adventurer', skinColor: 'fce5cd', hairColor: 'daa520' },
  { id: 'masc_light3', seed: 'magnus_strong', style: 'adventurer', skinColor: 'f8d9c0', hairColor: '4a3728' },
  { id: 'masc_light4', seed: 'jonas_cool', style: 'adventurer', skinColor: 'fce0c4', hairColor: '2c1810' },

  // Medium skin men  
  { id: 'masc_med1', seed: 'carlos_handsome', style: 'adventurer', skinColor: 'c9a57a', hairColor: '1a1a1a' },
  { id: 'masc_med2', seed: 'ahmed_strong', style: 'adventurer', skinColor: 'd4a574', hairColor: '0a0a0a' },
  { id: 'masc_med3', seed: 'marco_cool', style: 'adventurer', skinColor: 'deb887', hairColor: '2c1810' },

  // Dark skin men
  { id: 'masc_dark1', seed: 'jaylen_cool', style: 'adventurer', skinColor: '8d5524', hairColor: '1a1a1a' },
  { id: 'masc_dark2', seed: 'malik_strong', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'masc_dark3', seed: 'kofi_handsome', style: 'adventurer', skinColor: '704214', hairColor: '2c1810' },

  // ===== DARK SKIN WOMEN =====
  { id: 'fem_dark1', seed: 'aaliyah_beautiful', style: 'lorelei', skinColor: '8d5524', hairColor: '0a0a0a' },
  { id: 'fem_dark2', seed: 'imani_gorgeous', style: 'lorelei', skinColor: '6f4e37', hairColor: '1a1a1a' },
  { id: 'fem_dark3', seed: 'zara_stunning', style: 'lorelei', skinColor: '8b4513', hairColor: '1c1008' },
  { id: 'fem_dark4', seed: 'aisha_elegant', style: 'lorelei', skinColor: 'a0522d', hairColor: '0a0a0a' },
  { id: 'fem_dark5', seed: 'nia_beauty', style: 'lorelei', skinColor: '704214', hairColor: '1a1a1a' },

  // ===== NEUTRAL/SKETCH STYLE =====
  { id: 'sketch1', seed: 'artistic1', style: 'notionists' },
  { id: 'sketch2', seed: 'artistic2', style: 'notionists' },
  { id: 'sketch3', seed: 'artistic3', style: 'notionists' },
  { id: 'sketch4', seed: 'artistic4', style: 'notionists' },
  { id: 'sketch5', seed: 'artistic5', style: 'notionists' },
];
  { id: 'ms_9', seed: 'camila', style: 'adventurer', skinColor: 'c9a57a' },
  
  // Medium/olive skin - men
  { id: 'ms_2', seed: 'carlos', style: 'adventurer', skinColor: 'c9a57a', hairColor: '1a1a1a' },
  { id: 'ms_6', seed: 'antonio', style: 'adventurer', skinColor: 'd4a574', hairColor: '1c1008' },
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
  
  // Dark skin - men (adventurer style only to avoid beard issues)
  { id: 'ds_m1', seed: 'malik', style: 'adventurer', skinColor: '8d5524', hairColor: '1a1a1a' },
  { id: 'ds_m2', seed: 'jaylen', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'ds_m5', seed: 'rashid', style: 'adventurer', skinColor: '704214', hairColor: '1a1a1a' },
  { id: 'ds_m6', seed: 'darius', style: 'adventurer', skinColor: '8d5524', hairColor: '0a0a0a' },
  { id: 'ds_m8', seed: 'tyrone', style: 'adventurer', skinColor: '8b4513', hairColor: '1a1a1a' },
  { id: 'ds_m10', seed: 'kofi', style: 'adventurer', skinColor: '704214', hairColor: '2c1810' },
  { id: 'ds_m12', seed: 'terrell', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'ds_m14', seed: 'jermaine', style: 'adventurer', skinColor: 'a0522d', hairColor: '1a1a1a' },
  { id: 'ds_m16', seed: 'kendrick', style: 'adventurer', skinColor: '8d5524', hairColor: '2c1810' },
  { id: 'ds_m18', seed: 'trayvon', style: 'adventurer', skinColor: '8b4513', hairColor: '0a0a0a' },
  
  // Elderly/older avatars with gray/white hair (adventurer style only)
  // Light skin elderly
  { id: 'elder_1', seed: 'grandma_marie', style: 'adventurer', skinColor: 'f8d9c0', hairColor: 'c0c0c0' },
  { id: 'elder_2', seed: 'grandpa_john', style: 'adventurer', skinColor: 'fce0c4', hairColor: 'd3d3d3' },
  { id: 'elder_5', seed: 'senior_ruth', style: 'adventurer', skinColor: 'f8d9c0', hairColor: 'ffffff' },
  { id: 'elder_6', seed: 'senior_walter', style: 'adventurer', skinColor: 'fce0c4', hairColor: 'c0c0c0' },
  // Medium skin elderly
  { id: 'elder_9', seed: 'grandma_rosa', style: 'adventurer', skinColor: 'd4a574', hairColor: 'c0c0c0' },
  { id: 'elder_10', seed: 'grandpa_jose', style: 'adventurer', skinColor: 'c9a57a', hairColor: 'd3d3d3' },
  // Dark skin elderly
  { id: 'elder_13', seed: 'grandma_grace', style: 'adventurer', skinColor: '8d5524', hairColor: 'c0c0c0' },
  { id: 'elder_14', seed: 'grandpa_james', style: 'adventurer', skinColor: '6f4e37', hairColor: 'd3d3d3' },
  { id: 'elder_17', seed: 'senior_bessie', style: 'adventurer', skinColor: '704214', hairColor: 'silver' },
  { id: 'elder_18', seed: 'senior_willie', style: 'adventurer', skinColor: '8d5524', hairColor: 'c0c0c0' },
  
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
