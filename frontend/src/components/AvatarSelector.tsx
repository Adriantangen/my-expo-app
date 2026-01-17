import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing, borderRadius, shadows } from '../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const AVATAR_SIZE = (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm * 3) / 4;
const AVATARS_PER_PAGE = 20;

interface Avatar {
  id: string;
  url: string;
}

// Using DiceBear Lorelei style WITH COLORS
const getAvatarUrl = (seed: string, skinColor: string, hairColor: string, backgroundColor: string = 'e8f4f8') => {
  return `https://api.dicebear.com/9.x/lorelei/svg?seed=${encodeURIComponent(seed)}&size=80&backgroundColor=${backgroundColor}&skinColor=${skinColor}&hairColor=${hairColor}`;
};

// Skin colors
const LIGHT_SKIN = ['f8d9c4', 'eac393', 'd5a87c', 'f5d0c5'];
const DARK_SKIN = ['8d5524', 'a56b3a', 'c68642', '6b4423'];

// Hair colors
const BLONDE_HAIR = ['f2d388', 'e8c36a', 'd4a843'];
const BROWN_HAIR = ['5a3825', '6b4423', '8b4513'];
const BLACK_HAIR = ['1a1a1a', '2c1810'];
const RED_HAIR = ['b55239', 'a24936'];
const GRAY_HAIR = ['9e9e9e', 'b0b0b0', 'c4c4c4'];
const FASHION_HAIR = ['ff69b4', 'ff1493', '9370db', '00ced1'];

// Common background
const BACKGROUND_COLOR = 'e8f4f8';

// Generate all avatars - Total 150
const generateAvatars = (): Avatar[] => {
  const avatars: Avatar[] = [];
  let idCounter = 1;

  // ============================================
  // GLAM WOMEN (25) - Fashionable with fashion hair colors
  // ============================================
  const glamSeeds = [
    'isabella_fashion', 'sofia_chic', 'olivia_style', 'emma_glam', 'ava_beauty',
    'mia_trendy', 'luna_elegant', 'camila_gorgeous', 'aria_stunning', 'scarlett_fab',
    'penelope_pretty', 'layla_lovely', 'chloe_cute', 'victoria_queen', 'madison_star',
    'elena_shine', 'hannah_glow', 'addison_sparkle', 'eleanor_grace', 'natalie_charm',
    'zoe_radiant', 'lily_flower', 'aurora_dawn', 'violet_bloom', 'stella_bright'
  ];
  
  glamSeeds.forEach((seed, i) => {
    const skinArr = i < 15 ? LIGHT_SKIN : DARK_SKIN;
    const hairArr = i < 8 ? BLACK_HAIR : (i < 16 ? BROWN_HAIR : FASHION_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, skinArr[i % skinArr.length], hairArr[i % hairArr.length], BACKGROUND_COLOR),
    });
  });

  // ============================================
  // WOMEN - LIGHT SKIN (30) - Blonde and brown hair
  // ============================================
  const womenLightSeeds = [
    'anna_woman', 'bella_lady', 'clara_girl', 'diana_female', 'eva_she',
    'fiona_her', 'grace_miss', 'heidi_dame', 'iris_maiden', 'julia_lass',
    'karen_gal', 'linda_woman2', 'maria_lady2', 'nina_girl2', 'olga_female2',
    'petra_she2', 'quinn_her2', 'rosa_miss2', 'sara_dame2', 'tina_maiden2',
    'uma_woman3', 'vera_lady3', 'wendy_girl3', 'xena_warrior', 'yara_princess',
    'zara_model', 'alice_wonder', 'beth_sweet', 'carol_joy', 'dawn_morning'
  ];
  
  womenLightSeeds.forEach((seed, i) => {
    const hairArr = i < 10 ? BLONDE_HAIR : (i < 20 ? BROWN_HAIR : BLACK_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, LIGHT_SKIN[i % LIGHT_SKIN.length], hairArr[i % hairArr.length], BACKGROUND_COLOR),
    });
  });

  // ============================================
  // WOMEN - DARK SKIN (25) - Black and brown hair
  // ============================================
  const womenDarkSeeds = [
    'amara_queen', 'binta_beauty', 'chiamaka_star', 'dalia_shine', 'ebony_grace',
    'fatima_light', 'grace_divine', 'halima_moon', 'imani_faith', 'jasmine_flower',
    'keisha_joy', 'lila_night', 'makeda_royal', 'nia_purpose', 'oni_spirit',
    'penda_love', 'queen_crown', 'rashida_wise', 'sade_honor', 'tanika_sweet',
    'uma_light2', 'violet_purple', 'wanda_magic', 'xaria_unique', 'yara_water'
  ];
  
  womenDarkSeeds.forEach((seed, i) => {
    const hairArr = i < 18 ? BLACK_HAIR : BROWN_HAIR;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, DARK_SKIN[i % DARK_SKIN.length], hairArr[i % hairArr.length], BACKGROUND_COLOR),
    });
  });

  // ============================================
  // MEN - LIGHT SKIN (30)
  // ============================================
  const menLightSeeds = [
    'anders_guy', 'bjorn_dude', 'carl_man', 'david_male', 'erik_he',
    'fredrik_him', 'gustav_mr', 'henrik_sir', 'ivar_fellow', 'johan_chap',
    'karl_gent', 'lars_lad', 'magnus_great', 'nils_guy2', 'olav_king',
    'per_man2', 'quentin_cool', 'ragnar_viking', 'sven_nord', 'tor_thunder',
    'ulf_wolf', 'viktor_winner', 'william_will', 'xavier_x', 'yngve_young',
    'zander_hero', 'aksel_axe', 'bernt_bear', 'christian_chris', 'daniel_dan'
  ];
  
  menLightSeeds.forEach((seed, i) => {
    const hairArr = i < 8 ? BLONDE_HAIR : (i < 20 ? BROWN_HAIR : BLACK_HAIR);
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, LIGHT_SKIN[i % LIGHT_SKIN.length], hairArr[i % hairArr.length], BACKGROUND_COLOR),
    });
  });

  // ============================================
  // MEN - DARK SKIN (20)
  // ============================================
  const menDarkSeeds = [
    'abdul_king', 'bakari_blessed', 'chioke_gift', 'darius_wealth', 'emmanuel_god',
    'frank_free', 'gerald_spear', 'hakeem_wise', 'isaiah_salvation', 'jamal_handsome',
    'kwame_born', 'leron_lion', 'malik_king2', 'nelson_champion', 'omar_life',
    'prince_royal', 'quincy_estate', 'raheem_mercy', 'samuel_heard', 'terrence_smooth'
  ];
  
  menDarkSeeds.forEach((seed, i) => {
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, DARK_SKIN[i % DARK_SKIN.length], BLACK_HAIR[i % BLACK_HAIR.length], BACKGROUND_COLOR),
    });
  });

  // ============================================
  // ELDERLY (20) - Gray hair
  // ============================================
  const elderlySeeds = [
    'grandma_wise', 'grandpa_kind', 'nana_sweet', 'papa_gentle', 'granny_love',
    'granddad_strong', 'memaw_caring', 'pops_funny', 'grandmother_grace', 'grandfather_noble',
    'elder_woman', 'elder_man', 'senior_lady', 'senior_gent', 'wise_woman',
    'wise_man', 'golden_lady', 'golden_gent', 'silver_woman', 'silver_man'
  ];
  
  elderlySeeds.forEach((seed, i) => {
    const skinArr = i < 14 ? LIGHT_SKIN : DARK_SKIN;
    avatars.push({
      id: `avatar_${idCounter++}`,
      url: getAvatarUrl(seed, skinArr[i % skinArr.length], GRAY_HAIR[i % GRAY_HAIR.length], BACKGROUND_COLOR),
    });
  });

  return avatars;
};

// Pre-generate all avatars
const ALL_AVATARS = generateAvatars();

interface AvatarSelectorProps {
  visible: boolean;
  onClose: () => void;
  onSelectAvatar: (avatarUrl: string, avatarId: string) => void;
  currentAvatarId?: string;
}

export default function AvatarSelector({ 
  visible, 
  onClose, 
  onSelectAvatar,
  currentAvatarId 
}: AvatarSelectorProps) {
  const [selectedAvatar, setSelectedAvatar] = useState<string | null>(currentAvatarId || null);
  const [visibleCount, setVisibleCount] = useState(AVATARS_PER_PAGE);

  const visibleAvatars = ALL_AVATARS.slice(0, visibleCount);
  const hasMore = visibleCount < ALL_AVATARS.length;

  const handleSelectAvatar = (avatar: Avatar) => {
    setSelectedAvatar(avatar.id);
  };

  const handleLoadMore = () => {
    setVisibleCount(prev => Math.min(prev + AVATARS_PER_PAGE, ALL_AVATARS.length));
  };

  const handleSave = () => {
    if (selectedAvatar) {
      const avatar = ALL_AVATARS.find(a => a.id === selectedAvatar);
      if (avatar) {
        onSelectAvatar(avatar.url, avatar.id);
        onClose();
      }
    }
  };

  // Reset visible count when modal opens
  React.useEffect(() => {
    if (visible) {
      setVisibleCount(AVATARS_PER_PAGE);
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Velg avatar</Text>
          <TouchableOpacity 
            onPress={handleSave} 
            style={[styles.saveButton, !selectedAvatar && styles.saveButtonDisabled]}
            disabled={!selectedAvatar}
          >
            <Text style={styles.saveText}>Lagre</Text>
          </TouchableOpacity>
        </View>

        {/* Avatar Grid */}
        <ScrollView 
          style={styles.avatarGrid}
          contentContainerStyle={styles.avatarGridContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.gridContainer}>
            {visibleAvatars.map((avatar) => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  selectedAvatar === avatar.id && styles.avatarItemSelected,
                ]}
                onPress={() => handleSelectAvatar(avatar)}
              >
                <Image
                  source={{ uri: avatar.url }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
                {selectedAvatar === avatar.id && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-circle" size={24} color={colors.accent.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Load More Button */}
          {hasMore && (
            <TouchableOpacity style={styles.loadMoreButton} onPress={handleLoadMore}>
              <Text style={styles.loadMoreText}>
                Vis flere ({ALL_AVATARS.length - visibleCount} igjen)
              </Text>
              <Ionicons name="chevron-down" size={20} color={colors.accent.primary} />
            </TouchableOpacity>
          )}

          {/* End message */}
          {!hasMore && (
            <Text style={styles.endMessage}>
              Alle {ALL_AVATARS.length} avatarer vist
            </Text>
          )}
        </ScrollView>

        {/* Preview */}
        {selectedAvatar && (
          <View style={styles.previewBar}>
            <Image
              source={{ uri: ALL_AVATARS.find(a => a.id === selectedAvatar)?.url }}
              style={styles.previewImage}
            />
            <Text style={styles.previewText}>Valgt avatar</Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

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
    fontWeight: typography.weights.semibold as any,
    color: colors.text.primary,
  },
  saveButton: {
    backgroundColor: colors.accent.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveText: {
    color: colors.text.inverse,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
  },
  avatarGrid: {
    flex: 1,
  },
  avatarGridContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: spacing.sm,
  },
  avatarItem: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: 'transparent',
    backgroundColor: colors.background.card,
    ...shadows.sm,
  },
  avatarItemSelected: {
    borderColor: colors.accent.primary,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  checkmark: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.background.card,
    borderRadius: 12,
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.accent.tertiary,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  loadMoreText: {
    fontSize: typography.sizes.base,
    color: colors.accent.primary,
    fontWeight: typography.weights.medium as any,
  },
  endMessage: {
    textAlign: 'center',
    marginTop: spacing.xl,
    fontSize: typography.sizes.sm,
    color: colors.text.tertiary,
  },
  previewBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.ui.border,
    ...shadows.lg,
  },
  previewImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: spacing.md,
  },
  previewText: {
    fontSize: typography.sizes.base,
    color: colors.text.primary,
    fontWeight: typography.weights.medium as any,
  },
});
