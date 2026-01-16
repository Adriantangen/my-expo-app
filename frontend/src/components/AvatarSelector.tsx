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
  // ===== USER'S FAVORITE - Light brown hair with flowers =====
  { id: 'flowers1', seed: 'Jasmine', style: 'lorelei', hairColor: '8b6914' },
  { id: 'flowers2', seed: 'Rose', style: 'lorelei', hairColor: '9a7b4f' },
  { id: 'flowers3', seed: 'Violet', style: 'lorelei', hairColor: 'a67b5b' },
  { id: 'flowers4', seed: 'Lily', style: 'lorelei', hairColor: '8b7355' },
  { id: 'flowers5', seed: 'Daisy', style: 'lorelei', hairColor: '9e8b6e' },
  { id: 'flowers6', seed: 'Poppy', style: 'lorelei', hairColor: 'a08060' },
  { id: 'flowers7', seed: 'Iris', style: 'lorelei', hairColor: '87704e' },
  { id: 'flowers8', seed: 'Flora', style: 'lorelei', hairColor: '8b6c42' },

  // ===== ORIGINAL FUN AVATARS (adventurer style) =====
  { id: 'fun_orig1', seed: 'Felix', style: 'adventurer' },
  { id: 'fun_orig2', seed: 'Bella', style: 'adventurer' },
  { id: 'fun_orig3', seed: 'Charlie', style: 'adventurer' },
  { id: 'fun_orig4', seed: 'Luna', style: 'adventurer' },
  { id: 'fun_orig5', seed: 'Max', style: 'adventurer' },
  { id: 'fun_orig6', seed: 'Lily', style: 'adventurer' },
  { id: 'fun_orig7', seed: 'Oscar', style: 'adventurer' },
  { id: 'fun_orig8', seed: 'Chloe', style: 'adventurer' },
  { id: 'fun_orig9', seed: 'Bubba', style: 'adventurer' },
  { id: 'fun_orig10', seed: 'Dusty', style: 'adventurer' },
  { id: 'fun_orig11', seed: 'Sammy', style: 'adventurer' },
  { id: 'fun_orig12', seed: 'Tigger', style: 'adventurer' },
  { id: 'fun_orig13', seed: 'Lucky', style: 'adventurer' },
  { id: 'fun_orig14', seed: 'Milo', style: 'adventurer' },
  { id: 'fun_orig15', seed: 'Buddy', style: 'adventurer' },
  { id: 'fun_orig16', seed: 'Rocky', style: 'adventurer' },
  { id: 'fun_orig17', seed: 'Ginger', style: 'adventurer' },
  { id: 'fun_orig18', seed: 'Sophie', style: 'adventurer' },
  { id: 'fun_orig19', seed: 'Daisy', style: 'adventurer' },
  { id: 'fun_orig20', seed: 'Jack', style: 'adventurer' },

  // ===== FEMININE AVATARS WITH LONG HAIR (Lorelei style - makeup look) =====
  
  // Scandinavian blonde women - long hair, makeup
  { id: 'fem_scand1', seed: 'victoria_glam', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'f5deb3' },
  { id: 'fem_scand2', seed: 'isabella_beauty', style: 'lorelei', skinColor: 'ffefd5', hairColor: 'daa520' },
  { id: 'fem_scand3', seed: 'anna_swedish', style: 'lorelei', skinColor: 'fff0f5', hairColor: 'ffd700' },
  { id: 'fem_scand4', seed: 'stella_star', style: 'lorelei', skinColor: 'fffafa', hairColor: 'f0e68c' },
  { id: 'fem_scand5', seed: 'nina_nordic', style: 'lorelei', skinColor: 'fff5ee', hairColor: '4a3728' },
  { id: 'fem_scand6', seed: 'alva_swedish', style: 'lorelei', skinColor: 'ffefd5', hairColor: 'eee8aa' },
  { id: 'fem_scand7', seed: 'hedda_norwegian', style: 'lorelei', skinColor: 'fff0f5', hairColor: 'f4a460' },
  { id: 'fem_scand8', seed: 'thea_danish', style: 'lorelei', skinColor: 'fffafa', hairColor: 'deb887' },
  
  // Scandinavian brunette women - long dark hair, makeup
  { id: 'fem_scand_br1', seed: 'elin_elegant', style: 'lorelei', skinColor: 'ffe4c4', hairColor: '2c1810' },
  { id: 'fem_scand_br2', seed: 'freya_beautiful', style: 'lorelei', skinColor: 'ffdab9', hairColor: '1a1a1a' },
  { id: 'fem_scand_br3', seed: 'silje_stunning', style: 'lorelei', skinColor: 'fff5ee', hairColor: '3d2314' },
  { id: 'fem_scand_br4', seed: 'ida_icelandic', style: 'lorelei', skinColor: 'ffefd5', hairColor: '4a3728' },
  
  // Extra feminine avatars - various styles
  { id: 'fem_extra1', seed: 'aurora_princess', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'ffd700' },
  { id: 'fem_extra2', seed: 'bella_swan', style: 'lorelei', skinColor: 'ffefd5', hairColor: '3d2314' },
  { id: 'fem_extra3', seed: 'clara_sunshine', style: 'lorelei', skinColor: 'fff0f5', hairColor: 'daa520' },
  { id: 'fem_extra4', seed: 'diana_moon', style: 'lorelei', skinColor: 'fffafa', hairColor: '1a1a1a' },
  { id: 'fem_extra5', seed: 'elena_rose', style: 'lorelei', skinColor: 'f8d9c0', hairColor: 'c9b075' },
  { id: 'fem_extra6', seed: 'fiona_green', style: 'lorelei', skinColor: 'fce0c4', hairColor: '8b4513' },
  { id: 'fem_extra7', seed: 'greta_nordic', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'f5deb3' },
  { id: 'fem_extra8', seed: 'hannah_sweet', style: 'lorelei', skinColor: 'ffefd5', hairColor: '6a4e3a' },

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

  // ===== MASCULINE AVATARS (Adventurer style) =====
  
  // Norwegian/Scandinavian men
  { id: 'masc_nor1', seed: 'erik_nordic', style: 'adventurer', skinColor: 'f5d4b8', hairColor: 'f5deb3' },
  { id: 'masc_nor2', seed: 'lars_swedish', style: 'adventurer', skinColor: 'fce5cd', hairColor: 'daa520' },
  { id: 'masc_nor3', seed: 'magnus_strong', style: 'adventurer', skinColor: 'f8d9c0', hairColor: '4a3728' },
  { id: 'masc_nor4', seed: 'jonas_cool', style: 'adventurer', skinColor: 'fce0c4', hairColor: '2c1810' },
  { id: 'masc_nor5', seed: 'ole_norwegian', style: 'adventurer', skinColor: 'fff5ee', hairColor: 'f5deb3' },
  { id: 'masc_nor6', seed: 'sven_viking', style: 'adventurer', skinColor: 'ffefd5', hairColor: 'daa520' },

  // Swedish/Danish/Finnish men
  { id: 'masc_swe1', seed: 'axel_swedish', style: 'adventurer', skinColor: 'fff0f5', hairColor: 'c9b075' },
  { id: 'masc_swe2', seed: 'oskar_danish', style: 'adventurer', skinColor: 'fffafa', hairColor: '8b4513' },
  { id: 'masc_fin1', seed: 'mikko_finnish', style: 'adventurer', skinColor: 'f8d9c0', hairColor: 'f0e68c' },
  { id: 'masc_fin2', seed: 'jukka_finland', style: 'adventurer', skinColor: 'fce0c4', hairColor: '6a4e3a' },

  // Arabic/Middle Eastern men
  { id: 'masc_arab1', seed: 'ahmed_strong', style: 'adventurer', skinColor: 'd4a574', hairColor: '0a0a0a' },
  { id: 'masc_arab2', seed: 'omar_handsome', style: 'adventurer', skinColor: 'deb887', hairColor: '1a1a1a' },
  { id: 'masc_arab3', seed: 'khalid_brave', style: 'adventurer', skinColor: 'c9a57a', hairColor: '2c1810' },
  { id: 'masc_arab4', seed: 'yusuf_wise', style: 'adventurer', skinColor: 'd2b48c', hairColor: '0a0a0a' },
  { id: 'masc_arab5', seed: 'tariq_noble', style: 'adventurer', skinColor: 'deb887', hairColor: '1c1008' },

  // Spanish/Italian/Portuguese men
  { id: 'masc_esp1', seed: 'carlos_handsome', style: 'adventurer', skinColor: 'c9a57a', hairColor: '1a1a1a' },
  { id: 'masc_esp2', seed: 'marco_cool', style: 'adventurer', skinColor: 'deb887', hairColor: '2c1810' },
  { id: 'masc_ita1', seed: 'giovanni_italian', style: 'adventurer', skinColor: 'd4a574', hairColor: '0a0a0a' },
  { id: 'masc_por1', seed: 'pedro_portuguese', style: 'adventurer', skinColor: 'c9a57a', hairColor: '3d2314' },

  // French/German/Dutch men
  { id: 'masc_fra1', seed: 'pierre_french', style: 'adventurer', skinColor: 'f8d9c0', hairColor: '4a3728' },
  { id: 'masc_ger1', seed: 'hans_german', style: 'adventurer', skinColor: 'fce5cd', hairColor: 'daa520' },
  { id: 'masc_ned1', seed: 'jan_dutch', style: 'adventurer', skinColor: 'fff5ee', hairColor: 'f5deb3' },

  // Polish/Russian/Ukrainian men
  { id: 'masc_pol1', seed: 'jakub_polish', style: 'adventurer', skinColor: 'ffefd5', hairColor: '6a4e3a' },
  { id: 'masc_rus1', seed: 'ivan_russian', style: 'adventurer', skinColor: 'f8d9c0', hairColor: '2c1810' },
  { id: 'masc_ukr1', seed: 'oleksandr_ukrainian', style: 'adventurer', skinColor: 'fce0c4', hairColor: '4a3728' },

  // African men
  { id: 'masc_afr1', seed: 'jaylen_cool', style: 'adventurer', skinColor: '8d5524', hairColor: '1a1a1a' },
  { id: 'masc_afr2', seed: 'malik_strong', style: 'adventurer', skinColor: '6f4e37', hairColor: '0a0a0a' },
  { id: 'masc_afr3', seed: 'kofi_handsome', style: 'adventurer', skinColor: '704214', hairColor: '2c1810' },
  { id: 'masc_afr4', seed: 'kwame_ghana', style: 'adventurer', skinColor: '8b4513', hairColor: '0a0a0a' },
  { id: 'masc_afr5', seed: 'amara_nigeria', style: 'adventurer', skinColor: 'a0522d', hairColor: '1a1a1a' },

  // Asian men
  { id: 'masc_asia1', seed: 'takeshi_japan', style: 'adventurer', skinColor: 'f5deb3', hairColor: '0a0a0a' },
  { id: 'masc_asia2', seed: 'wei_china', style: 'adventurer', skinColor: 'ffe4c4', hairColor: '1a1a1a' },
  { id: 'masc_asia3', seed: 'minwoo_korea', style: 'adventurer', skinColor: 'ffdab9', hairColor: '2c1810' },
  { id: 'masc_asia4', seed: 'raj_india', style: 'adventurer', skinColor: 'c9a57a', hairColor: '0a0a0a' },
  { id: 'masc_asia5', seed: 'arjun_india', style: 'adventurer', skinColor: 'd4a574', hairColor: '1a1a1a' },

  // ===== DARK SKIN WOMEN =====
  { id: 'fem_dark1', seed: 'aaliyah_beautiful', style: 'lorelei', skinColor: '8d5524', hairColor: '0a0a0a' },
  { id: 'fem_dark2', seed: 'imani_gorgeous', style: 'lorelei', skinColor: '6f4e37', hairColor: '1a1a1a' },
  { id: 'fem_dark3', seed: 'zara_stunning', style: 'lorelei', skinColor: '8b4513', hairColor: '1c1008' },
  { id: 'fem_dark4', seed: 'aisha_elegant', style: 'lorelei', skinColor: 'a0522d', hairColor: '0a0a0a' },
  { id: 'fem_dark5', seed: 'nia_beauty', style: 'lorelei', skinColor: '704214', hairColor: '1a1a1a' },

  // ===== ASIAN WOMEN =====
  { id: 'fem_asia1', seed: 'yuki_japan', style: 'lorelei', skinColor: 'f5deb3', hairColor: '0a0a0a' },
  { id: 'fem_asia2', seed: 'mei_china', style: 'lorelei', skinColor: 'ffe4c4', hairColor: '1a1a1a' },
  { id: 'fem_asia3', seed: 'soo_korea', style: 'lorelei', skinColor: 'ffdab9', hairColor: '2c1810' },
  { id: 'fem_asia4', seed: 'priya_india', style: 'lorelei', skinColor: 'c9a57a', hairColor: '0a0a0a' },
  { id: 'fem_asia5', seed: 'ananya_india', style: 'lorelei', skinColor: 'd4a574', hairColor: '1a1a1a' },

  // ===== EASTERN EUROPEAN WOMEN =====
  { id: 'fem_east1', seed: 'natasha_russian', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'f5deb3' },
  { id: 'fem_east2', seed: 'katya_ukraine', style: 'lorelei', skinColor: 'ffefd5', hairColor: 'daa520' },
  { id: 'fem_east3', seed: 'anya_polish', style: 'lorelei', skinColor: 'fff0f5', hairColor: '4a3728' },
  { id: 'fem_east4', seed: 'mila_czech', style: 'lorelei', skinColor: 'fffafa', hairColor: '6a4e3a' },

  // ===== FRENCH/GERMAN/DUTCH WOMEN =====
  { id: 'fem_west1', seed: 'amelie_french', style: 'lorelei', skinColor: 'f8d9c0', hairColor: '2c1810' },
  { id: 'fem_west2', seed: 'giselle_french', style: 'lorelei', skinColor: 'fce0c4', hairColor: 'c9b075' },
  { id: 'fem_west3', seed: 'anna_german', style: 'lorelei', skinColor: 'fce5cd', hairColor: 'f5deb3' },
  { id: 'fem_west4', seed: 'sophie_dutch', style: 'lorelei', skinColor: 'fff5ee', hairColor: 'daa520' },

  // ===== NEUTRAL/SKETCH STYLE =====
  { id: 'sketch1', seed: 'artistic1', style: 'notionists' },
  { id: 'sketch2', seed: 'artistic2', style: 'notionists' },
  { id: 'sketch3', seed: 'artistic3', style: 'notionists' },
  { id: 'sketch4', seed: 'artistic4', style: 'notionists' },
  
  // ===== ADDITIONAL DIVERSE AVATARS =====
  { id: 'extra_brit1', seed: 'james_british', style: 'adventurer', skinColor: 'f8d9c0', hairColor: '4a3728' },
  { id: 'extra_brit2', seed: 'emily_british', style: 'lorelei', skinColor: 'fff5ee', hairColor: '8b4513' },
  { id: 'extra_turk1', seed: 'emre_turkish', style: 'adventurer', skinColor: 'd4a574', hairColor: '1a1a1a' },
  { id: 'extra_turk2', seed: 'elif_turkish', style: 'lorelei', skinColor: 'deb887', hairColor: '2c1810' },
  { id: 'sketch5', seed: 'artistic5', style: 'notionists' },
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
